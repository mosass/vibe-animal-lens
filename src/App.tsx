import { useState, useCallback, useEffect } from 'react'
import { Camera } from './components/Camera'
import { Results } from './components/Results'
import { Loading } from './components/Loading'
import { useFaceDetector } from './hooks/useFaceDetector'
import { matchAnimal, matchAnimalWithEmbeddings, getCategoryProfile } from './ai/animalMatcher'
import { loadEmbeddings, type EmbeddingsData } from './data/embeddingLoader'
import type { AnimalMatch } from './types'

type AppState = 'camera' | 'loading' | 'results'

function App() {
    const [state, setState] = useState<AppState>('camera')
    const [capturedImage, setCapturedImage] = useState<string | null>(null)
    const [matches, setMatches] = useState<AnimalMatch[]>([])
    const [error, setError] = useState<string | null>(null)
    const [embeddingsData, setEmbeddingsData] = useState<EmbeddingsData | null>(null)
    const [matchedAnimalImage, setMatchedAnimalImage] = useState<string | null>(null)

    const { detectFace, isModelLoading, loadingProgress, loadingStatus } = useFaceDetector()

    // Preload embeddings
    useEffect(() => {
        loadEmbeddings()
            .then(data => {
                setEmbeddingsData(data)
                console.log('Embeddings loaded successfully')
            })
            .catch(err => {
                console.warn('Could not load embeddings, using fallback matching:', err)
            })
    }, [])

    const handleCapture = useCallback(async (imageData: string, canvas: HTMLCanvasElement) => {
        setState('loading')
        setCapturedImage(imageData)
        setError(null)
        setMatchedAnimalImage(null)

        try {
            const faceData = await detectFace(canvas)

            if (!faceData) {
                setError('No face detected. Please try again with better lighting and face the camera directly.')
                setState('camera')
                return
            }

            // Try embedding-based matching first if we have embeddings and face embedding
            if (embeddingsData && faceData.embedding && faceData.embedding.length > 0) {
                const embeddingResults = matchAnimalWithEmbeddings(faceData.embedding, embeddingsData)

                // Get the best matching category
                const topResult = embeddingResults[0]

                // Build matches from embedding results
                const animalMatches: AnimalMatch[] = embeddingResults.map((result, index) => {
                    const matchProfile = getCategoryProfile(result.category)
                    // Convert cosine similarity to percentage (typically 0.5-0.9 range)
                    const percentage = Math.round(
                        Math.min(99, Math.max(60, (result.similarity - 0.3) / 0.5 * 39 + 60))
                    )
                    return {
                        animal: matchProfile,
                        score: result.similarity,
                        percentage: index === 0 ? percentage : Math.max(60, percentage - 5)
                    }
                })

                // Set the matched animal image from the dataset
                // Images are named like cat_000.jpg, dog_001.jpg, etc.
                const paddedIndex = String(topResult.sampleIndex).padStart(3, '0')
                setMatchedAnimalImage(`/animals/${topResult.category}/${topResult.category}_${paddedIndex}.jpg`)

                setMatches(animalMatches)
            } else {
                // Fallback to feature-based matching
                const animalMatches = matchAnimal(faceData)
                setMatches(animalMatches)
            }

            setState('results')
        } catch (err) {
            console.error('Detection error:', err)
            setError('Something went wrong. Please try again.')
            setState('camera')
        }
    }, [detectFace, embeddingsData])

    const handleRetry = useCallback(() => {
        setState('camera')
        setCapturedImage(null)
        setMatches([])
        setError(null)
        setMatchedAnimalImage(null)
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
                    loadingStatus={loadingStatus}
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
                    matchedAnimalImage={matchedAnimalImage}
                    onRetry={handleRetry}
                />
            )}
        </div>
    )
}

export default App
