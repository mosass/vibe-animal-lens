export interface FaceLandmarks {
    // Key facial feature points extracted from detection
    leftEye: { x: number; y: number }
    rightEye: { x: number; y: number }
    nose: { x: number; y: number }
    mouthLeft: { x: number; y: number }
    mouthRight: { x: number; y: number }
    jawLeft: { x: number; y: number }
    jawRight: { x: number; y: number }
    foreheadTop: { x: number; y: number }
    chinBottom: { x: number; y: number }
}

export interface FaceFeatures {
    eyeDistance: number
    faceWidthHeightRatio: number
    eyeToNoseRatio: number
    mouthWidthRatio: number
    faceRoundness: number
    eyeSize: number
    nosePosition: number
}

export interface AnimalProfile {
    id: string
    name: string
    emoji: string
    traits: string[]
    features: FaceFeatures
    description: string
}

export interface AnimalMatch {
    animal: AnimalProfile
    score: number
    percentage: number
}
