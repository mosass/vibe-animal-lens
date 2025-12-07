import type { AnimalMatch } from '../types'

interface ResultsProps {
    matches: AnimalMatch[]
    capturedImage: string | null
    onRetry: () => void
}

export function Results({ matches, capturedImage, onRetry }: ResultsProps) {
    const topMatch = matches[0]
    const otherMatches = matches.slice(1, 4)

    return (
        <section className="results">
            <div className="results__header">
                <p className="results__title">You look like a...</p>
                <h2 className="results__match-text text-gradient">{topMatch.animal.name}!</h2>
            </div>

            {capturedImage && (
                <div className="comparison">
                    <img
                        src={capturedImage}
                        alt="Your photo"
                        className="comparison__photo"
                    />
                    <span className="comparison__arrow">→</span>
                    <div className="comparison__animal">
                        {topMatch.animal.emoji}
                    </div>
                </div>
            )}

            <div className="animal-card glass-card">
                <div className="animal-card__image-container">
                    <div className="animal-card__emoji">
                        {topMatch.animal.emoji}
                    </div>
                    <span className="animal-card__score">{topMatch.percentage}%</span>
                </div>

                <h3 className="animal-card__name">{topMatch.animal.name}</h3>
                <p className="animal-card__description">{topMatch.animal.description}</p>

                <div className="animal-card__traits">
                    {topMatch.animal.traits.map((trait, index) => (
                        <span key={index} className="trait-badge">{trait}</span>
                    ))}
                </div>
            </div>

            {otherMatches.length > 0 && (
                <div className="other-matches">
                    <p className="other-matches__title">Other possible matches</p>
                    <div className="other-matches__list">
                        {otherMatches.map((match) => (
                            <div key={match.animal.id} className="other-match">
                                <span className="other-match__emoji">{match.animal.emoji}</span>
                                <span className="other-match__score">{match.percentage}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="actions">
                <button className="btn btn--primary btn--large" onClick={onRetry}>
                    🔄 Try Again
                </button>
            </div>
        </section>
    )
}
