/**
 * Embedding loader for AFHQ animal dataset
 * Loads pre-computed embeddings from JSON file
 */

export interface AnimalEmbedding {
    category: string
    index: number
    embedding: number[]
    imagePath: string
}

export interface EmbeddingsData {
    cat: {
        embeddings: number[][]
        samples: string[]
    }
    dog: {
        embeddings: number[][]
        samples: string[]
    }
    wildlife: {
        embeddings: number[][]
        samples: string[]
    }
}

let cachedEmbeddings: EmbeddingsData | null = null
let loadingPromise: Promise<EmbeddingsData> | null = null

/**
 * Load embeddings from the JSON file
 * Caches the result for subsequent calls
 */
export async function loadEmbeddings(): Promise<EmbeddingsData> {
    if (cachedEmbeddings) {
        return cachedEmbeddings
    }

    if (loadingPromise) {
        return loadingPromise
    }

    loadingPromise = (async () => {
        try {
            const response = await fetch('/animal_embeddings.json')
            if (!response.ok) {
                throw new Error(`Failed to load embeddings: ${response.status}`)
            }
            const data = await response.json() as EmbeddingsData
            cachedEmbeddings = data
            return data
        } catch (error) {
            console.error('Failed to load embeddings:', error)
            throw error
        } finally {
            loadingPromise = null
        }
    })()

    return loadingPromise
}

/**
 * Get all embeddings as a flat array for similarity comparison
 */
export function getAllEmbeddings(data: EmbeddingsData): AnimalEmbedding[] {
    const result: AnimalEmbedding[] = []

    for (const category of ['cat', 'dog', 'wildlife'] as const) {
        const categoryData = data[category]
        for (let i = 0; i < categoryData.embeddings.length; i++) {
            result.push({
                category,
                index: i,
                embedding: categoryData.embeddings[i],
                imagePath: categoryData.samples[i]
            })
        }
    }

    return result
}

/**
 * Get the sample image URL for a category
 */
export function getSampleImageUrl(category: 'cat' | 'dog' | 'wildlife', index: number = 0): string {
    // Images are stored in /animals/<category>/<filename>
    // We'll use a consistent naming based on the category
    return `/animals/${category}/sample_${index}.jpg`
}
