import { useState, useRef, useCallback, useEffect } from 'react'
import * as tf from '@tensorflow/tfjs'
import '@tensorflow/tfjs-backend-webgl'
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection'
import type { FaceLandmarks } from '../types'

export function useFaceDetector() {
    const [isModelLoading, setIsModelLoading] = useState(true)
    const [loadingProgress, setLoadingProgress] = useState(0)
    const modelRef = useRef<faceLandmarksDetection.FaceLandmarksDetector | null>(null)

    useEffect(() => {
        let cancelled = false

        async function loadModel() {
            try {
                setLoadingProgress(10)
                await tf.ready()

                if (cancelled) return
                setLoadingProgress(30)

                // Use MediaPipe FaceMesh model
                const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh
                const detectorConfig: faceLandmarksDetection.MediaPipeFaceMeshMediaPipeModelConfig = {
                    runtime: 'tfjs',
                    refineLandmarks: true,
                    maxFaces: 1,
                }

                setLoadingProgress(50)
                const detector = await faceLandmarksDetection.createDetector(model, detectorConfig)

                if (cancelled) return

                modelRef.current = detector
                setLoadingProgress(100)
                setIsModelLoading(false)
            } catch (error) {
                console.error('Failed to load face detection model:', error)
                setIsModelLoading(false)
            }
        }

        loadModel()

        return () => {
            cancelled = true
        }
    }, [])

    const detectFace = useCallback(async (canvas: HTMLCanvasElement): Promise<FaceLandmarks | null> => {
        const detector = modelRef.current
        if (!detector) {
            console.error('Face detector not loaded')
            return null
        }

        try {
            const faces = await detector.estimateFaces(canvas)

            if (faces.length === 0) {
                return null
            }

            const face = faces[0]
            const keypoints = face.keypoints

            // Extract key landmarks from MediaPipe FaceMesh
            // Indices reference: https://github.com/tensorflow/tfjs-models/blob/master/face-landmarks-detection/mesh_map.jpg
            const getPoint = (index: number) => ({
                x: keypoints[index].x,
                y: keypoints[index].y
            })

            const landmarks: FaceLandmarks = {
                // Left eye center (approximately)
                leftEye: getPoint(33),
                // Right eye center (approximately)
                rightEye: getPoint(263),
                // Nose tip
                nose: getPoint(1),
                // Mouth corners
                mouthLeft: getPoint(61),
                mouthRight: getPoint(291),
                // Jaw/face width points
                jawLeft: getPoint(234),
                jawRight: getPoint(454),
                // Forehead top (approximation - upper face)
                foreheadTop: getPoint(10),
                // Chin bottom
                chinBottom: getPoint(152)
            }

            return landmarks
        } catch (error) {
            console.error('Face detection error:', error)
            return null
        }
    }, [])

    return {
        detectFace,
        isModelLoading,
        loadingProgress
    }
}
