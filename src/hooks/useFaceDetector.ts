import { useState, useRef, useCallback, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import '@tensorflow/tfjs-backend-webgl'
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection'
import type { FaceLandmarks } from '../types'

// MobileNet feature size
export const EMBEDDING_SIZE = 1280

export interface FaceEmbedding {
    landmarks: FaceLandmarks
    embedding: number[]
}

export function useFaceDetector() {
    const [isModelLoading, setIsModelLoading] = useState(true)
    const [loadingProgress, setLoadingProgress] = useState(0)
    const [loadingStatus, setLoadingStatus] = useState('Initializing...')
    const faceMeshRef = useRef<faceLandmarksDetection.FaceLandmarksDetector | null>(null)
    const mobileNetRef = useRef<tf.GraphModel | null>(null)

    useEffect(() => {
        let cancelled = false

        async function loadModels() {
            try {
                setLoadingStatus('Loading TensorFlow.js...')
                setLoadingProgress(10)
                await tf.ready()

                if (cancelled) return

                // Load FaceMesh for face detection
                setLoadingStatus('Loading face detection model...')
                setLoadingProgress(30)

                const faceMeshModel = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh
                const detectorConfig: faceLandmarksDetection.MediaPipeFaceMeshTfjsModelConfig = {
                    runtime: 'tfjs',
                    refineLandmarks: true,
                    maxFaces: 1,
                }

                const faceMesh = await faceLandmarksDetection.createDetector(faceMeshModel, detectorConfig)

                if (cancelled) return
                faceMeshRef.current = faceMesh

                // Load MobileNetV2 for feature extraction
                setLoadingStatus('Loading feature extraction model...')
                setLoadingProgress(60)

                // Load MobileNetV2 from TF Hub
                const mobileNet = await tf.loadGraphModel(
                    'https://tfhub.dev/google/tfjs-model/imagenet/mobilenet_v2_100_224/feature_vector/3/default/1',
                    { fromTFHub: true }
                )

                if (cancelled) return
                mobileNetRef.current = mobileNet

                // Warm up the model
                setLoadingStatus('Warming up models...')
                setLoadingProgress(90)

                const warmupInput = tf.zeros([1, 224, 224, 3])
                await mobileNet.predict(warmupInput)
                warmupInput.dispose()

                setLoadingProgress(100)
                setLoadingStatus('Ready!')
                setIsModelLoading(false)

            } catch (error) {
                console.error('Failed to load models:', error)
                setLoadingStatus('Failed to load models')
                setIsModelLoading(false)
            }
        }

        loadModels()

        return () => {
            cancelled = true
        }
    }, [])

    const extractFaceRegion = useCallback((
        canvas: HTMLCanvasElement,
        landmarks: FaceLandmarks
    ): tf.Tensor3D | null => {
        // Calculate bounding box from landmarks
        const points = [
            landmarks.leftEye,
            landmarks.rightEye,
            landmarks.nose,
            landmarks.mouthLeft,
            landmarks.mouthRight,
            landmarks.jawLeft,
            landmarks.jawRight,
            landmarks.foreheadTop,
            landmarks.chinBottom
        ]

        const xs = points.map(p => p.x)
        const ys = points.map(p => p.y)

        const minX = Math.max(0, Math.min(...xs) - 50)
        const maxX = Math.min(canvas.width, Math.max(...xs) + 50)
        const minY = Math.max(0, Math.min(...ys) - 50)
        const maxY = Math.min(canvas.height, Math.max(...ys) + 50)

        // Create a cropped tensor
        const imageTensor = tf.browser.fromPixels(canvas)
        const cropped = tf.image.cropAndResize(
            imageTensor.expandDims(0).toFloat() as tf.Tensor4D,
            [[minY / canvas.height, minX / canvas.width, maxY / canvas.height, maxX / canvas.width]],
            [0],
            [224, 224]
        )

        imageTensor.dispose()

        // Normalize for MobileNet (-1 to 1)
        const normalized = cropped.squeeze().div(127.5).sub(1) as tf.Tensor3D
        cropped.dispose()

        return normalized
    }, [])

    const detectFace = useCallback(async (
        canvas: HTMLCanvasElement
    ): Promise<FaceEmbedding | null> => {
        const faceMesh = faceMeshRef.current
        const mobileNet = mobileNetRef.current

        if (!faceMesh || !mobileNet) {
            console.error('Models not loaded')
            return null
        }

        try {
            // Detect face landmarks
            const faces = await faceMesh.estimateFaces(canvas)

            if (faces.length === 0) {
                return null
            }

            const face = faces[0]
            const keypoints = face.keypoints

            const getPoint = (index: number) => ({
                x: keypoints[index].x,
                y: keypoints[index].y
            })

            const landmarks: FaceLandmarks = {
                leftEye: getPoint(33),
                rightEye: getPoint(263),
                nose: getPoint(1),
                mouthLeft: getPoint(61),
                mouthRight: getPoint(291),
                jawLeft: getPoint(234),
                jawRight: getPoint(454),
                foreheadTop: getPoint(10),
                chinBottom: getPoint(152)
            }

            // Extract face region and get embedding
            const faceRegion = extractFaceRegion(canvas, landmarks)
            if (!faceRegion) {
                return { landmarks, embedding: [] }
            }

            // Get embedding from MobileNetV2
            const batchedInput = faceRegion.expandDims(0)
            const embeddingTensor = mobileNet.predict(batchedInput) as tf.Tensor
            const embedding = await embeddingTensor.data()

            // Cleanup tensors
            faceRegion.dispose()
            batchedInput.dispose()
            embeddingTensor.dispose()

            // Normalize embedding (L2 normalization)
            const embeddingArray = Array.from(embedding)
            const norm = Math.sqrt(embeddingArray.reduce((sum, val) => sum + val * val, 0))
            const normalizedEmbedding = embeddingArray.map(val => val / (norm + 1e-10))

            return { landmarks, embedding: normalizedEmbedding }

        } catch (error) {
            console.error('Face detection error:', error)
            return null
        }
    }, [extractFaceRegion])

    return {
        detectFace,
        isModelLoading,
        loadingProgress,
        loadingStatus
    }
}
