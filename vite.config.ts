import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
            manifest: {
                name: 'AnimalLens',
                short_name: 'AnimalLens',
                description: 'Discover which animal you look like with AI',
                theme_color: '#1a1a2e',
                background_color: '#1a1a2e',
                display: 'standalone',
                orientation: 'portrait',
                icons: [
                    {
                        src: 'pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png'
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png'
                    },
                    {
                        src: 'pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable'
                    }
                ]
            },
            workbox: {
                // Increase max file size to cache large TensorFlow.js bundle
                maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5MB
                globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,json,jpg}'],
                // Enable offline navigation fallback
                navigateFallback: 'index.html',
                navigateFallbackDenylist: [/^\/api/],
                runtimeCaching: [
                    // TensorFlow.js models from tfhub.dev
                    {
                        urlPattern: /^https:\/\/tfhub\.dev\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'tfjs-models-tfhub',
                            expiration: {
                                maxEntries: 20,
                                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200]
                            }
                        }
                    },
                    // TensorFlow.js models from storage.googleapis.com
                    {
                        urlPattern: /^https:\/\/storage\.googleapis\.com\/tfjs-models\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'tfjs-models-gcs',
                            expiration: {
                                maxEntries: 30,
                                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200]
                            }
                        }
                    },
                    // TensorFlow.js models from kagglehub / kaggle
                    {
                        urlPattern: /^https:\/\/.*kaggle.*\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'tfjs-models-kaggle',
                            expiration: {
                                maxEntries: 20,
                                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200]
                            }
                        }
                    },
                    // CDN resources (jsdelivr, unpkg, cdnjs)
                    {
                        urlPattern: /^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'tfjs-cdn-resources',
                            expiration: {
                                maxEntries: 50,
                                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200]
                            }
                        }
                    },
                    // Google Fonts
                    {
                        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'google-fonts',
                            expiration: {
                                maxEntries: 20,
                                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                            },
                            cacheableResponse: {
                                statuses: [0, 200]
                            }
                        }
                    }
                ]
            }
        })
    ]
})

