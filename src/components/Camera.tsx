import { useRef, useState, useEffect, useCallback } from 'react'

interface CameraProps {
    onCapture: (imageData: string, canvas: HTMLCanvasElement) => void
    isLoading: boolean
    loadingProgress: number
    loadingStatus?: string
    error: string | null
}

export function Camera({ onCapture, isLoading, loadingProgress, loadingStatus, error }: CameraProps) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [isVideoReady, setIsVideoReady] = useState(false)
    const [cameraError, setCameraError] = useState<string | null>(null)

    useEffect(() => {
        let stream: MediaStream | null = null
        let cancelled = false

        async function startCamera() {
            try {
                // Check if getUserMedia is available
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    setCameraError('Camera not supported in this browser.')
                    return
                }

                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 640 },
                        height: { ideal: 480 }
                    },
                    audio: false
                })

                if (cancelled) {
                    stream.getTracks().forEach(track => track.stop())
                    return
                }

                if (videoRef.current) {
                    videoRef.current.srcObject = stream
                    setCameraError(null)
                }
            } catch (err) {
                console.error('Camera error:', err)
                if (err instanceof Error) {
                    if (err.name === 'NotAllowedError') {
                        setCameraError('Camera access denied. Please allow camera permission in your browser settings.')
                    } else if (err.name === 'NotFoundError') {
                        setCameraError('No camera found. Please connect a camera and try again.')
                    } else {
                        setCameraError(`Camera error: ${err.message}`)
                    }
                } else {
                    setCameraError('Unable to access camera. Please grant permission and try again.')
                }
            }
        }

        startCamera()

        return () => {
            cancelled = true
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    const handleVideoReady = useCallback(() => {
        setIsVideoReady(true)
    }, [])

    const handleCapture = useCallback(() => {
        const video = videoRef.current
        const canvas = canvasRef.current

        if (!video || !canvas || !isVideoReady) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Set canvas size to match video
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        // Draw video frame to canvas (flipped for selfie)
        ctx.translate(canvas.width, 0)
        ctx.scale(-1, 1)
        ctx.drawImage(video, 0, 0)
        ctx.setTransform(1, 0, 0, 1, 0, 0)

        // Get image data
        const imageData = canvas.toDataURL('image/jpeg', 0.9)

        onCapture(imageData, canvas)
    }, [onCapture, isVideoReady])

    return (
        <section className="camera-section">
            <div className="camera-container">
                {cameraError && (
                    <div className="camera-placeholder">
                        <span className="camera-placeholder__icon">📷</span>
                        <p className="camera-placeholder__text">{cameraError}</p>
                    </div>
                )}

                {!cameraError && !isVideoReady && (
                    <div className="camera-placeholder">
                        <span className="camera-placeholder__icon">📷</span>
                        <p className="camera-placeholder__text">Starting camera...</p>
                    </div>
                )}

                {/* Always render video, but hide it until ready */}
                <video
                    ref={videoRef}
                    className="camera-video"
                    autoPlay
                    playsInline
                    muted
                    onLoadedMetadata={handleVideoReady}
                    onPlay={handleVideoReady}
                    style={{
                        display: isVideoReady && !cameraError ? 'block' : 'none'
                    }}
                />
                <canvas ref={canvasRef} style={{ display: 'none' }} />

                {isVideoReady && !cameraError && (
                    <div className="camera-overlay" />
                )}
            </div>

            {error && (
                <div className="error glass-card">
                    <span className="error__icon">😅</span>
                    <h3 className="error__title">Oops!</h3>
                    <p className="error__message">{error}</p>
                </div>
            )}

            {isLoading && (
                <div className="glass-card loading">
                    <div className="loading__spinner" />
                    <p className="loading__text">{loadingStatus || 'Loading AI...'} {Math.round(loadingProgress)}%</p>
                    <div className="loading__progress">
                        <div
                            className="loading__progress-bar"
                            style={{ width: `${loadingProgress}%`, animation: 'none' }}
                        />
                    </div>
                </div>
            )}

            <div className="controls">
                <button
                    className="btn btn--capture"
                    onClick={handleCapture}
                    disabled={!isVideoReady || isLoading}
                    aria-label="Take photo"
                />
            </div>
        </section>
    )
}

