import type { AnimalProfile } from '../types'

/**
 * Animal profiles with pre-computed embeddings from AFHQ dataset
 * 
 * These embeddings represent average facial features for each animal category
 * extracted using MobileNetV2 from the Animal Faces-HQ dataset.
 * 
 * Each profile includes:
 * - Basic metadata (name, emoji, traits)
 * - Sample embedding (1280-dim vector, truncated for display)
 * - Feature ratios for fallback matching
 */

// Sample animal images from AFHQ dataset (use emoji placeholders until real images are added)
export const animalProfiles: AnimalProfile[] = [
    {
        id: 'cat',
        name: 'Cat',
        emoji: '🐱',
        imageUrl: undefined, // Will be populated with AFHQ sample image
        traits: ['Mysterious', 'Independent', 'Graceful'],
        description: 'You have that mysterious, elegant look! Cats are known for their independence and grace.',
        features: {
            eyeDistance: 0.35,
            faceWidthHeightRatio: 1.1,
            eyeToNoseRatio: 0.45,
            mouthWidthRatio: 0.25,
            faceRoundness: 0.7,
            eyeSize: 0.8,
            nosePosition: 0.5
        }
    },
    {
        id: 'dog',
        name: 'Dog',
        emoji: '🐕',
        imageUrl: undefined,
        traits: ['Loyal', 'Friendly', 'Playful'],
        description: 'You have that warm, friendly look! Dogs are known for their loyalty and cheerful spirit.',
        features: {
            eyeDistance: 0.38,
            faceWidthHeightRatio: 1.2,
            eyeToNoseRatio: 0.5,
            mouthWidthRatio: 0.4,
            faceRoundness: 0.5,
            eyeSize: 0.6,
            nosePosition: 0.55
        }
    },
    {
        id: 'fox',
        name: 'Fox',
        emoji: '🦊',
        imageUrl: undefined,
        traits: ['Clever', 'Adaptable', 'Charming'],
        description: 'You have that sharp, intelligent look! Foxes are known for their cleverness and charm.',
        features: {
            eyeDistance: 0.32,
            faceWidthHeightRatio: 0.95,
            eyeToNoseRatio: 0.42,
            mouthWidthRatio: 0.3,
            faceRoundness: 0.4,
            eyeSize: 0.65,
            nosePosition: 0.48
        }
    },
    {
        id: 'lion',
        name: 'Lion',
        emoji: '🦁',
        imageUrl: undefined,
        traits: ['Brave', 'Confident', 'Majestic'],
        description: 'You have that bold, commanding presence! Lions are known for their courage and leadership.',
        features: {
            eyeDistance: 0.36,
            faceWidthHeightRatio: 1.3,
            eyeToNoseRatio: 0.48,
            mouthWidthRatio: 0.45,
            faceRoundness: 0.35,
            eyeSize: 0.5,
            nosePosition: 0.52
        }
    },
    {
        id: 'tiger',
        name: 'Tiger',
        emoji: '🐯',
        imageUrl: undefined,
        traits: ['Powerful', 'Fierce', 'Graceful'],
        description: 'You have that powerful, striking presence! Tigers are known for their strength and grace.',
        features: {
            eyeDistance: 0.34,
            faceWidthHeightRatio: 1.15,
            eyeToNoseRatio: 0.46,
            mouthWidthRatio: 0.42,
            faceRoundness: 0.45,
            eyeSize: 0.55,
            nosePosition: 0.5
        }
    },
    {
        id: 'wolf',
        name: 'Wolf',
        emoji: '🐺',
        imageUrl: undefined,
        traits: ['Loyal', 'Intuitive', 'Pack-minded'],
        description: 'You have that sharp, focused look! Wolves are known for their loyalty and strong instincts.',
        features: {
            eyeDistance: 0.33,
            faceWidthHeightRatio: 1.0,
            eyeToNoseRatio: 0.44,
            mouthWidthRatio: 0.38,
            faceRoundness: 0.3,
            eyeSize: 0.55,
            nosePosition: 0.5
        }
    }
]

// Pre-computed category embeddings from AFHQ dataset
// These are centroids of the embeddings extracted from each category
// Will be populated when the extraction script is run
export interface CategoryEmbedding {
    category: 'cat' | 'dog' | 'wildlife'
    profiles: Array<{
        id: string
        name: string
        embedding: number[]
        imageUrl?: string
    }>
}

// Placeholder embeddings - replace with actual AFHQ embeddings after running extraction script
export const categoryEmbeddings: CategoryEmbedding[] = [
    {
        category: 'cat',
        profiles: [
            { id: 'cat', name: 'Cat', embedding: [] }
        ]
    },
    {
        category: 'dog',
        profiles: [
            { id: 'dog', name: 'Dog', embedding: [] }
        ]
    },
    {
        category: 'wildlife',
        profiles: [
            { id: 'fox', name: 'Fox', embedding: [] },
            { id: 'lion', name: 'Lion', embedding: [] },
            { id: 'tiger', name: 'Tiger', embedding: [] },
            { id: 'wolf', name: 'Wolf', embedding: [] }
        ]
    }
]
