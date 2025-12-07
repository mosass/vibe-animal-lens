import type { FaceLandmarks, FaceFeatures, AnimalMatch } from '../types'
import { animalProfiles } from '../data/animalProfiles'
import type { EmbeddingsData } from '../data/embeddingLoader'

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
    const faceWidth = distance(landmarks.jawLeft, landmarks.jawRight)
    const faceHeight = distance(landmarks.foreheadTop, landmarks.chinBottom)

    const eyeDistance = distance(landmarks.leftEye, landmarks.rightEye) / faceWidth
    const faceWidthHeightRatio = faceWidth / faceHeight

    const eyeCenterY = (landmarks.leftEye.y + landmarks.rightEye.y) / 2
    const eyeToNoseDistance = distance(
        { x: (landmarks.leftEye.x + landmarks.rightEye.x) / 2, y: eyeCenterY },
        landmarks.nose
    )
    const eyeToNoseRatio = eyeToNoseDistance / faceHeight

    const mouthWidth = distance(landmarks.mouthLeft, landmarks.mouthRight)
    const mouthWidthRatio = mouthWidth / faceWidth

    const upperFaceWidth = distance(landmarks.leftEye, landmarks.rightEye)
    const faceRoundness = Math.min(1, Math.max(0,
        (faceWidthHeightRatio - 0.7) / 0.6 * 0.5 +
        (upperFaceWidth / faceWidth) * 0.5
    ))

    const eyeSize = Math.min(1, eyeDistance * 2.5)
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
 * Calculate cosine similarity between two vectors
 */
export function cosineSimilarity(vec1: number[], vec2: number[]): number {
    if (vec1.length !== vec2.length || vec1.length === 0) {
        return 0
    }

    let dotProduct = 0
    let norm1 = 0
    let norm2 = 0

    for (let i = 0; i < vec1.length; i++) {
        dotProduct += vec1[i] * vec2[i]
        norm1 += vec1[i] * vec1[i]
        norm2 += vec2[i] * vec2[i]
    }

    if (norm1 === 0 || norm2 === 0) return 0

    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2))
}

/**
 * Calculate feature-based similarity between face features and animal profile
 */
function featureSimilarity(features1: FaceFeatures, features2: FaceFeatures): number {
    const keys: (keyof FaceFeatures)[] = [
        'eyeDistance',
        'faceWidthHeightRatio',
        'eyeToNoseRatio',
        'mouthWidthRatio',
        'faceRoundness',
        'eyeSize',
        'nosePosition'
    ]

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
 * Match face to animals using feature-based matching (fallback)
 */
export function matchAnimal(faceData: { landmarks: FaceLandmarks; embedding?: number[] } | FaceLandmarks): AnimalMatch[] {
    // Get landmarks (either directly or from FaceEmbedding)
    const landmarks = 'landmarks' in faceData ? faceData.landmarks : faceData
    const userFeatures = extractFeatures(landmarks)

    // Calculate similarity with each animal
    const matches: AnimalMatch[] = animalProfiles.map(animal => {
        const similarity = featureSimilarity(userFeatures, animal.features)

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

    // Add slight randomness to similar scores
    for (let i = 1; i < matches.length - 1; i++) {
        if (Math.abs(matches[i].score - matches[i + 1].score) < 0.02) {
            if (Math.random() > 0.5) {
                [matches[i], matches[i + 1]] = [matches[i + 1], matches[i]]
            }
        }
    }

    return matches
}

/**
 * Match face embedding against AFHQ embeddings
 */
export function matchAnimalWithEmbeddings(
    userEmbedding: number[],
    embeddingsData: EmbeddingsData
): { category: 'cat' | 'dog' | 'wildlife'; similarity: number; sampleIndex: number }[] {
    const results: { category: 'cat' | 'dog' | 'wildlife'; similarity: number; sampleIndex: number }[] = []

    for (const category of ['cat', 'dog', 'wildlife'] as const) {
        const categoryEmbeddings = embeddingsData[category].embeddings
        let maxSimilarity = 0
        let bestIndex = 0

        for (let i = 0; i < categoryEmbeddings.length; i++) {
            const similarity = cosineSimilarity(userEmbedding, categoryEmbeddings[i])
            if (similarity > maxSimilarity) {
                maxSimilarity = similarity
                bestIndex = i
            }
        }

        results.push({
            category,
            similarity: maxSimilarity,
            sampleIndex: bestIndex
        })
    }

    // Sort by similarity descending
    results.sort((a, b) => b.similarity - a.similarity)

    return results
}

/**
 * Get the animal profile that best matches a category
 */
export function getCategoryProfile(category: 'cat' | 'dog' | 'wildlife') {
    const categoryMap: Record<string, string[]> = {
        cat: ['cat'],
        dog: ['dog'],
        wildlife: ['fox', 'lion', 'tiger', 'wolf']
    }

    const matchingIds = categoryMap[category]
    const matchingProfiles = animalProfiles.filter(p => matchingIds.includes(p.id))

    // Return a random matching profile for wildlife, or the specific one for cat/dog
    if (matchingProfiles.length > 0) {
        const randomIndex = Math.floor(Math.random() * matchingProfiles.length)
        return matchingProfiles[randomIndex]
    }

    return animalProfiles[0] // Fallback
}
