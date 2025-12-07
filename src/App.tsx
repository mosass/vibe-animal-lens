import { useState, useCallback } from 'react'
import { Camera } from './components/Camera'
import { Results } from './components/Results'
import { Loading } from './components/Loading'
import { useFaceDetector } from './hooks/useFaceDetector'
import { matchAnimal } from './ai/animalMatcher'
import type { AnimalMatch } from './types'

type AppState = 'camera' | 'loading' | 'results'

function App() {
    const [state, setState] = useState<AppState>('camera')
    const [capturedImage, setCapturedImage] = useState<string | null>(null)
    const [matches, setMatches] = useState<AnimalMatch[]>([])
    const [error, setError] = useState<string | null>(null)

    const { detectFace, isModelLoading, loadingProgress } = useFaceDetector()

    const handleCapture = useCallback(async (imageData: string, canvas: HTMLCanvasElement) => {
        setState('loading')
        setCapturedImage(imageData)
        setError(null)

        try {
            const landmarks = await detectFace(canvas)

            if (!landmarks) {
                setError('No face detected. Please try again with better lighting and face the camera directly.')
                setState('camera')
                return
            }

            const animalMatches = matchAnimal(landmarks)
            setMatches(animalMatches)
            setState('results')
        } catch (err) {
            console.error('Detection error:', err)
            setError('Something went wrong. Please try again.')
            setState('camera')
        }
    }, [detectFace])

    const handleRetry = useCallback(() => {
        setState('camera')
        setCapturedImage(null)
        setMatches([])
        setError(null)
    }, [])

    return (
        <div className="app">
            <header className="header">
                <div className="header__logo">🦁</div>
                <h1 className="header__title">AnimalLens</h1>
                <p className="header__subtitle">Discover your animal twin</p>
            </header>

            {state === 'camera' && (
                <Camera
                    onCapture={handleCapture}
                    isLoading={isModelLoading}
                    loadingProgress={loadingProgress}
                    error={error}
                />
            )}

            {state === 'loading' && (
                <Loading message="Analyzing your features..." />
            )}

            {state === 'results' && matches.length > 0 && (
                <Results
                    matches={matches}
                    capturedImage={capturedImage}
                    onRetry={handleRetry}
                />
            )}
        </div>
    )
}

export default App
