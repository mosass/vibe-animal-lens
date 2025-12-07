interface LoadingProps {
    message: string
}

export function Loading({ message }: LoadingProps) {
    return (
        <div className="loading glass-card">
            <div className="loading__spinner" />
            <p className="loading__text">{message}</p>
        </div>
    )
}
