import type { FaceLandmarks, FaceFeatures, AnimalMatch } from '../types'
import { animalProfiles } from '../data/animalProfiles'

/**
 * Calculate distance between two points
 */
function distance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))
}

/**
 * Extract normalized facial features from landmarks
 */
function extractFeatures(landmarks: FaceLandmarks): FaceFeatures {
    // Calculate face dimensions
    const faceWidth = distance(landmarks.jawLeft, landmarks.jawRight)
    const faceHeight = distance(landmarks.foreheadTop, landmarks.chinBottom)

    // Eye distance (normalized by face width)
    const eyeDistance = distance(landmarks.leftEye, landmarks.rightEye) / faceWidth

    // Face width to height ratio
    const faceWidthHeightRatio = faceWidth / faceHeight

    // Eye to nose distance ratio (how high the eyes are)
    const eyeCenterY = (landmarks.leftEye.y + landmarks.rightEye.y) / 2
    const eyeToNoseDistance = distance(
        { x: (landmarks.leftEye.x + landmarks.rightEye.x) / 2, y: eyeCenterY },
        landmarks.nose
    )
    const eyeToNoseRatio = eyeToNoseDistance / faceHeight

    // Mouth width ratio
    const mouthWidth = distance(landmarks.mouthLeft, landmarks.mouthRight)
    const mouthWidthRatio = mouthWidth / faceWidth

    // Face roundness (approximation based on width/height and jaw width)
    const upperFaceWidth = distance(landmarks.leftEye, landmarks.rightEye)
    const lowerFaceWidth = distance(landmarks.mouthLeft, landmarks.mouthRight)
    const faceRoundness = Math.min(1, Math.max(0,
        (faceWidthHeightRatio - 0.7) / 0.6 * 0.5 +
        (upperFaceWidth / faceWidth) * 0.5
    ))

    // Eye size estimation (based on proportion of face)
    const eyeSize = Math.min(1, eyeDistance * 2.5)

    // Nose position (vertical position relative to face)
    const nosePosition = (landmarks.nose.y - landmarks.foreheadTop.y) / faceHeight

    return {
        eyeDistance: Math.min(1, Math.max(0, eyeDistance)),
        faceWidthHeightRatio: Math.min(1.5, Math.max(0.5, faceWidthHeightRatio)),
        eyeToNoseRatio: Math.min(1, Math.max(0, eyeToNoseRatio)),
        mouthWidthRatio: Math.min(1, Math.max(0, mouthWidthRatio)),
        faceRoundness,
        eyeSize,
        nosePosition: Math.min(1, Math.max(0, nosePosition))
    }
}

/**
 * Calculate cosine similarity between two feature vectors
 */
function cosineSimilarity(features1: FaceFeatures, features2: FaceFeatures): number {
    const keys: (keyof FaceFeatures)[] = [
        'eyeDistance',
        'faceWidthHeightRatio',
        'eyeToNoseRatio',
        'mouthWidthRatio',
        'faceRoundness',
        'eyeSize',
        'nosePosition'
    ]

    // Weights for each feature (adjust importance)
    const weights: Record<keyof FaceFeatures, number> = {
        eyeDistance: 1.2,
        faceWidthHeightRatio: 1.5,
        eyeToNoseRatio: 1.0,
        mouthWidthRatio: 0.8,
        faceRoundness: 1.3,
        eyeSize: 1.2,
        nosePosition: 0.7
    }

    let dotProduct = 0
    let magnitude1 = 0
    let magnitude2 = 0

    for (const key of keys) {
        const w = weights[key]
        const v1 = features1[key] * w
        const v2 = features2[key] * w

        dotProduct += v1 * v2
        magnitude1 += v1 * v1
        magnitude2 += v2 * v2
    }

    if (magnitude1 === 0 || magnitude2 === 0) return 0

    return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2))
}

/**
 * Match face landmarks to animals and return sorted matches
 */
export function matchAnimal(landmarks: FaceLandmarks): AnimalMatch[] {
    const userFeatures = extractFeatures(landmarks)

    // Calculate similarity with each animal
    const matches: AnimalMatch[] = animalProfiles.map(animal => {
        const similarity = cosineSimilarity(userFeatures, animal.features)

        // Convert similarity to percentage (0.8-1.0 range maps to 60-100%)
        const percentage = Math.round(
            Math.min(100, Math.max(60, (similarity - 0.7) / 0.3 * 40 + 60))
        )

        return {
            animal,
            score: similarity,
            percentage
        }
    })

    // Sort by score descending
    matches.sort((a, b) => b.score - a.score)

    // Add some randomness to make it less predictable but keep top match stable
    // Slightly shuffle animals with similar scores
    for (let i = 1; i < matches.length - 1; i++) {
        if (Math.abs(matches[i].score - matches[i + 1].score) < 0.02) {
            if (Math.random() > 0.5) {
                [matches[i], matches[i + 1]] = [matches[i + 1], matches[i]]
            }
        }
    }

    return matches
}
