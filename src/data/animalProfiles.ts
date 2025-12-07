import type { AnimalProfile } from '../types'

// Animal profiles with distinct facial feature ratios
// Features are normalized values representing facial proportions
export const animalProfiles: AnimalProfile[] = [
    {
        id: 'cat',
        name: 'Cat',
        emoji: '🐱',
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
        id: 'owl',
        name: 'Owl',
        emoji: '🦉',
        traits: ['Wise', 'Observant', 'Thoughtful'],
        description: 'You have those big, wise eyes! Owls are known for their wisdom and keen observation.',
        features: {
            eyeDistance: 0.4,
            faceWidthHeightRatio: 1.0,
            eyeToNoseRatio: 0.55,
            mouthWidthRatio: 0.2,
            faceRoundness: 0.85,
            eyeSize: 0.95,
            nosePosition: 0.45
        }
    },
    {
        id: 'lion',
        name: 'Lion',
        emoji: '🦁',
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
        id: 'rabbit',
        name: 'Rabbit',
        emoji: '🐰',
        traits: ['Gentle', 'Curious', 'Sweet'],
        description: 'You have that soft, gentle look! Rabbits are known for their gentle nature and curiosity.',
        features: {
            eyeDistance: 0.42,
            faceWidthHeightRatio: 0.9,
            eyeToNoseRatio: 0.58,
            mouthWidthRatio: 0.22,
            faceRoundness: 0.75,
            eyeSize: 0.7,
            nosePosition: 0.42
        }
    },
    {
        id: 'bear',
        name: 'Bear',
        emoji: '🐻',
        traits: ['Strong', 'Protective', 'Calm'],
        description: 'You have that strong, dependable look! Bears are known for their strength and calm demeanor.',
        features: {
            eyeDistance: 0.34,
            faceWidthHeightRatio: 1.15,
            eyeToNoseRatio: 0.4,
            mouthWidthRatio: 0.35,
            faceRoundness: 0.6,
            eyeSize: 0.45,
            nosePosition: 0.55
        }
    },
    {
        id: 'wolf',
        name: 'Wolf',
        emoji: '🐺',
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
    },
    // {
    //     id: 'deer',
    //     name: 'Deer',
    //     emoji: '🦌',
    //     traits: ['Gentle', 'Alert', 'Graceful'],
    //     description: 'You have those gentle, expressive eyes! Deer are known for their grace and alertness.',
    //     features: {
    //         eyeDistance: 0.44,
    //         faceWidthHeightRatio: 0.85,
    //         eyeToNoseRatio: 0.52,
    //         mouthWidthRatio: 0.28,
    //         faceRoundness: 0.55,
    //         eyeSize: 0.75,
    //         nosePosition: 0.46
    //     }
    // },
    {
        id: 'panda',
        name: 'Panda',
        emoji: '🐼',
        traits: ['Peaceful', 'Playful', 'Lovable'],
        description: 'You have that adorable, friendly face! Pandas are known for their gentle and playful nature.',
        features: {
            eyeDistance: 0.38,
            faceWidthHeightRatio: 1.05,
            eyeToNoseRatio: 0.5,
            mouthWidthRatio: 0.32,
            faceRoundness: 0.9,
            eyeSize: 0.6,
            nosePosition: 0.48
        }
    },
    {
        id: 'hawk',
        name: 'Hawk',
        emoji: '🦅',
        traits: ['Focused', 'Decisive', 'Sharp'],
        description: 'You have that sharp, piercing gaze! Hawks are known for their focus and keen vision.',
        features: {
            eyeDistance: 0.4,
            faceWidthHeightRatio: 0.8,
            eyeToNoseRatio: 0.48,
            mouthWidthRatio: 0.2,
            faceRoundness: 0.25,
            eyeSize: 0.6,
            nosePosition: 0.45
        }
    },
    {
        id: 'koala',
        name: 'Koala',
        emoji: '🐨',
        traits: ['Calm', 'Easy-going', 'Cuddly'],
        description: 'You have that relaxed, friendly look! Koalas are known for their calm and easy-going nature.',
        features: {
            eyeDistance: 0.36,
            faceWidthHeightRatio: 1.2,
            eyeToNoseRatio: 0.46,
            mouthWidthRatio: 0.25,
            faceRoundness: 0.95,
            eyeSize: 0.5,
            nosePosition: 0.52
        }
    }
]
