'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { toPng } from 'html-to-image'
import { Button } from './ui/button'

interface AnimationPreviewProps {
  openingLine: string
  mainHeadline: string
  mainImage: string | null
  headlineFont: string
  reactionEmoji: string
  showReactionEmoji: boolean
  coverAnimation: string
  brandLogo: string | null
  captionText: string
  backgroundColor: string
}

export default function AnimationPreview({
  openingLine,
  mainHeadline,
  mainImage,
  headlineFont,
  reactionEmoji,
  showReactionEmoji,
  coverAnimation,
  brandLogo,
  captionText,
  backgroundColor,
}: AnimationPreviewProps) {
  const [currentTime, setCurrentTime] = useState(0)
  const [showOpening, setShowOpening] = useState(true)
  const [showMainScene, setShowMainScene] = useState(false)
  const animationRef = useRef<number | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const confettiInstanceRef = useRef<ReturnType<typeof confetti.create> | null>(null)
  const hasTriggeredAnimationRef = useRef<boolean>(false)
  const previewContainerRef = useRef<HTMLDivElement | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [exportTime, setExportTime] = useState<number | null>(null)

  const TOTAL_DURATION = 7 // seconds
  const OPENING_DURATION = 1.5 // seconds
  const MAIN_SCENE_DURATION = 5.5 // seconds
  const EMOJI_DELAY = 0.6 // seconds after main scene starts
  const COVER_ANIMATION_START = OPENING_DURATION + EMOJI_DELAY // 2.1 seconds - when emoji appears

  // Setup canvas size and confetti instance
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current
      const updateCanvasSize = () => {
        const rect = canvas.getBoundingClientRect()
        const dpr = window.devicePixelRatio || 1
        canvas.width = rect.width * dpr
        canvas.height = rect.height * dpr
        canvas.style.width = `${rect.width}px`
        canvas.style.height = `${rect.height}px`
      }
      
      updateCanvasSize()
      
      // Create confetti instance bound to this canvas (without worker to avoid context conflicts)
      confettiInstanceRef.current = confetti.create(canvas, {
        resize: false, // We'll handle resize manually
        useWorker: false, // Disable worker to avoid rendering context conflicts
      })
      
      // Handle window resize
      const handleResize = () => {
        updateCanvasSize()
        // Update confetti canvas size
        if (confettiInstanceRef.current && canvasRef.current) {
          const rect = canvasRef.current.getBoundingClientRect()
          const dpr = window.devicePixelRatio || 1
          canvasRef.current.width = rect.width * dpr
          canvasRef.current.height = rect.height * dpr
        }
      }
      
      window.addEventListener('resize', handleResize)
      
      return () => {
        window.removeEventListener('resize', handleResize)
        if (confettiInstanceRef.current) {
          confettiInstanceRef.current.reset()
        }
      }
    }
  }, [])

  // Auto-play and loop animation (or use exportTime if exporting)
  useEffect(() => {
    // Pause during export
    if (exportTime !== null) {
      setCurrentTime(exportTime)
      if (exportTime >= OPENING_DURATION) {
        setShowOpening(false)
        setShowMainScene(true)
      } else {
        setShowOpening(true)
        setShowMainScene(false)
      }
      return
    }

    let startTime = performance.now()
    
    const animate = (currentTimestamp: number) => {
      const elapsed = (currentTimestamp - startTime) / 1000 // Convert to seconds
      const loopedTime = elapsed % TOTAL_DURATION // Loop every 7 seconds
      
      setCurrentTime(loopedTime)
      
      // Handle opening scene transition
      if (loopedTime >= OPENING_DURATION) {
        setShowOpening(false)
        setShowMainScene(true)
      } else {
        setShowOpening(true)
        setShowMainScene(false)
      }
      
      animationRef.current = requestAnimationFrame(animate)
    }
    
    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [exportTime])

  // Reset animation trigger flag when animation loops back
  useEffect(() => {
    if (currentTime < OPENING_DURATION) {
      hasTriggeredAnimationRef.current = false
    }
  }, [currentTime])

  // Trigger animation once when emoji appears (2.1 seconds - same time as emoji popup)
  useEffect(() => {
    const myConfetti = confettiInstanceRef.current
    
    // Only trigger once when emoji appears (2.1s) AND not "No Effect"
    if (
      currentTime >= COVER_ANIMATION_START &&
      showMainScene &&
      myConfetti &&
      coverAnimation !== 'No Effect' &&
      !hasTriggeredAnimationRef.current
    ) {
      hasTriggeredAnimationRef.current = true
      
      // Trigger animation once
      switch (coverAnimation) {
        case 'Blast Confetti':
          myConfetti({
            particleCount: 100, // Reduced particle count
            spread: 150, // Much bigger spread
            origin: { y: 0.6, x: 0.5 },
            startVelocity: 35, // Reduced for slower movement
            gravity: 0.5, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            scalar: 2.5, // Reduced particle size
          })
          break
          
        case 'Classic Confetti':
          myConfetti({
            particleCount: 70, // Reduced particle count
            spread: 140, // Much bigger spread
            origin: { y: 0.6, x: 0.5 },
            startVelocity: 30, // Reduced for slower movement
            gravity: 0.5, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            scalar: 2.3, // Reduced particle size
          })
          break
          
        case 'Firework Confetti':
          // Fireworks from left
          myConfetti({
            particleCount: 100, // Reduced particle count
            angle: 60,
            spread: 130, // Much bigger spread
            origin: { x: 0.15, y: 0.5 },
            startVelocity: 35, // Reduced for slower movement
            gravity: 0.5, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'],
            shapes: ['circle', 'square'],
            scalar: 2.8, // Reduced particle size
          })
          // Fireworks from right
          setTimeout(() => {
            myConfetti({
              particleCount: 100, // Reduced particle count
              angle: 120,
              spread: 130, // Much bigger spread
              origin: { x: 0.85, y: 0.5 },
              startVelocity: 35, // Reduced for slower movement
              gravity: 0.5, // Much reduced gravity for slower fall
              ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
              colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'],
              shapes: ['circle', 'square'],
              scalar: 2.8, // Reduced particle size
            })
          }, 50)
          break
          
        case 'Magic Stars':
          myConfetti({
            particleCount: 80, // Reduced particle count
            spread: 145, // Much bigger spread
            origin: { y: 0.5, x: 0.5 },
            startVelocity: 30, // Reduced for slower movement
            gravity: 0.3, // Much reduced gravity for slower fall
            ticks: 1400, // Extended to last ~4.9 seconds at 24fps export
            shapes: ['star'],
            colors: ['#FFD700', '#FFA500', '#FFFF00', '#FF6347'],
            scalar: 3.0, // Reduced particle size
          })
          break
          
        case 'Money Confetti':
          myConfetti({
            particleCount: 50, // Reduced particle count
            spread: 140, // Much bigger spread
            origin: { y: 0.6, x: 0.5 },
            startVelocity: 25, // Reduced for slower movement
            gravity: 0.5, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            shapes: ['square'],
            colors: ['#FFD700', '#FFA500', '#FF6347'],
            scalar: 3.0, // Reduced particle size
          })
          break
          
        case 'Party Pop':
          myConfetti({
            particleCount: 120, // Reduced particle count
            spread: 160, // Much bigger spread
            origin: { y: 0.7, x: 0.5 },
            startVelocity: 40, // Reduced for slower movement
            gravity: 0.6, // Much reduced gravity for slower fall
            ticks: 1300, // Extended to last ~4.9 seconds at 24fps export
            colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FF1493', '#00CED1'],
            scalar: 2.8, // Reduced particle size
          })
          break
          
        case 'Rainbow Confetti':
          myConfetti({
            particleCount: 90, // Reduced particle count
            spread: 150, // Much bigger spread
            origin: { y: 0.6, x: 0.5 },
            startVelocity: 30, // Reduced for slower movement
            gravity: 0.5, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            colors: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'],
            scalar: 2.5, // Reduced particle size
          })
          break
          
        case 'Sparkle Confetti':
          myConfetti({
            particleCount: 75, // Reduced particle count
            spread: 145, // Much bigger spread
            origin: { y: 0.5, x: 0.5 },
            startVelocity: 35, // Reduced for slower movement
            gravity: 0.4, // Much reduced gravity for slower fall
            ticks: 1300, // Extended to last ~4.9 seconds at 24fps export
            shapes: ['circle', 'star'],
            colors: ['#FFFFFF', '#FFD700', '#C0C0C0', '#FFA500'],
            scalar: 3.0, // Reduced particle size
          })
          break
          
        case 'Surprise Confetti':
          myConfetti({
            particleCount: 110, // Reduced particle count
            spread: 155, // Much bigger spread
            origin: { y: 0.5, x: 0.5 },
            startVelocity: 40, // Reduced for slower movement
            gravity: 0.55, // Much reduced gravity for slower fall
            ticks: 1200, // Extended to last ~4.9 seconds at 24fps export
            colors: ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'],
            scalar: 2.6, // Reduced particle size
          })
          break
      }
    }
    
    // Reset confetti when leaving main scene (for next loop)
    if (myConfetti && currentTime < OPENING_DURATION) {
      myConfetti.reset()
    }
  }, [currentTime, showMainScene, coverAnimation])

  const handleExport = async () => {
    if (!previewContainerRef.current || !canvasRef.current || isExporting) return

    setIsExporting(true)
    setExportTime(0) // Pause animation at start
    
    try {
      const fps = 20 // Reduced FPS for faster export
      const frameInterval = 1000 / fps
      const totalFrames = Math.round(TOTAL_DURATION * fps) // 140 frames for 7 seconds at 20fps
      
      // Create recording canvas
      const recordingCanvas = document.createElement('canvas')
      const containerRect = previewContainerRef.current.getBoundingClientRect()
      recordingCanvas.width = containerRect.width
      recordingCanvas.height = containerRect.height
      const ctx = recordingCanvas.getContext('2d')
      if (!ctx) {
        throw new Error('Could not get canvas context')
      }

      // Ensure background color is hex
      let bgColor = backgroundColor || '#1a1a2e'
      if (!bgColor.startsWith('#')) {
        bgColor = '#1a1a2e'
      }

      // Capture all frames with canvas compositing
      const frameImages: HTMLImageElement[] = []
      
      for (let frame = 0; frame < totalFrames; frame++) {
        const targetTime = frame / fps
        setExportTime(targetTime)
        
        // Reset animation trigger flag at the start of each loop
        if (targetTime < OPENING_DURATION) {
          hasTriggeredAnimationRef.current = false
        }
        
        // Wait for render (optimized - single frame wait)
        await new Promise(resolve => requestAnimationFrame(resolve))
        
        // If we just reached the cover animation start time (when emoji appears), wait briefly for confetti to start rendering
        if (targetTime >= COVER_ANIMATION_START && targetTime < COVER_ANIMATION_START + 0.1) {
          await new Promise(resolve => setTimeout(resolve, 30))
        }

        // Capture frame with canvas compositing
        try {
          const element = previewContainerRef.current
          const confettiCanvas = canvasRef.current
          if (!element || !confettiCanvas) {
            throw new Error('Element not found')
          }
          
          // Capture DOM content with optimized settings
          const dataUrl = await toPng(element, {
            backgroundColor: bgColor,
            pixelRatio: 1,
            canvasWidth: containerRect.width,
            canvasHeight: containerRect.height,
            cacheBust: false,
          })
          
          // Create composite frame that includes canvas
          const compositeCanvas = document.createElement('canvas')
          compositeCanvas.width = containerRect.width
          compositeCanvas.height = containerRect.height
          const compositeCtx = compositeCanvas.getContext('2d')
          if (!compositeCtx) {
            throw new Error('Could not get composite context')
          }
          
          // Draw the DOM capture first
          const domImg = new Image()
          domImg.src = dataUrl
          await new Promise(resolve => {
            domImg.onload = resolve
            domImg.onerror = resolve
          })
          compositeCtx.drawImage(domImg, 0, 0, containerRect.width, containerRect.height)
          
          // Draw the confetti canvas on top (if after cover animation starts - same time as emoji)
          // The canvas needs to be scaled to match the container size
          if (targetTime >= COVER_ANIMATION_START && confettiCanvas) {
            const canvasRect = confettiCanvas.getBoundingClientRect()
            compositeCtx.drawImage(
              confettiCanvas, 
              0, 
              0, 
              confettiCanvas.width, 
              confettiCanvas.height,
              0,
              0,
              containerRect.width,
              containerRect.height
            )
          }
          
          const img = new Image()
          img.src = compositeCanvas.toDataURL('image/png')
          await new Promise(resolve => {
            img.onload = resolve
            img.onerror = resolve
          })
          frameImages.push(img)
        } catch (error) {
          console.error(`Frame ${frame} error:`, error)
          // Fallback to blank frame
          const blankCanvas = document.createElement('canvas')
          blankCanvas.width = recordingCanvas.width
          blankCanvas.height = recordingCanvas.height
          const blankCtx = blankCanvas.getContext('2d')
          if (blankCtx) {
            blankCtx.fillStyle = bgColor
            blankCtx.fillRect(0, 0, blankCanvas.width, blankCanvas.height)
          }
          const blankImg = new Image()
          blankImg.src = blankCanvas.toDataURL('image/png')
          await new Promise(resolve => {
            blankImg.onload = resolve
            blankImg.onerror = resolve
          })
          frameImages.push(blankImg)
        }
      }

      // Record frames to video
      const stream = recordingCanvas.captureStream(fps)
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
      })

      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }

      return new Promise<void>((resolve, reject) => {
        mediaRecorder.onstop = async () => {
          try {
            const webmBlob = new Blob(chunks, { type: 'video/webm' })
            const formData = new FormData()
            formData.append('video', webmBlob, 'animation.webm')

            const response = await fetch('/api/convert-to-mp4', {
              method: 'POST',
              body: formData,
            })

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
              throw new Error(errorData.error || 'Conversion failed')
            }

            const videoBlob = await response.blob()
            const contentType = response.headers.get('content-type') || 'video/mp4'
            
            // Always expect MP4 - if we get WebM, something went wrong
            if (contentType.includes('webm')) {
              throw new Error('Received WebM instead of MP4. FFmpeg conversion may have failed.')
            }
            
            const url = URL.createObjectURL(videoBlob)
            const a = document.createElement('a')
            a.href = url
            a.download = 'animation.mp4'
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)

            setIsExporting(false)
            setExportTime(null)
            resolve()
          } catch (error) {
            console.error('Export error:', error)
            setIsExporting(false)
            setExportTime(null)
            alert(`Failed to export MP4: ${error instanceof Error ? error.message : 'Unknown error'}`)
            reject(error)
          }
        }

        mediaRecorder.start()

        // Replay frames to canvas at exact 24fps timing (exactly 7 seconds)
        let frameIndex = 0
        const startTime = performance.now()
        const replayFrame = () => {
          if (frameIndex < frameImages.length) {
            ctx.clearRect(0, 0, recordingCanvas.width, recordingCanvas.height)
            ctx.drawImage(frameImages[frameIndex], 0, 0, recordingCanvas.width, recordingCanvas.height)
            frameIndex++
            
            // Calculate next frame time to maintain exact fps
            const currentTime = performance.now()
            const elapsed = currentTime - startTime
            const expectedTime = frameIndex * frameInterval
            const delay = Math.max(0, expectedTime - elapsed)
            
            if (frameIndex < frameImages.length) {
              setTimeout(replayFrame, delay)
            } else {
              // All frames drawn, stop recorder after exactly 7 seconds total
              const finalDelay = Math.max(0, (TOTAL_DURATION * 1000) - elapsed)
              setTimeout(() => mediaRecorder.stop(), finalDelay)
            }
          }
        }

        // Start replay immediately
        replayFrame()
      })
    } catch (error) {
      console.error('Export error:', error)
      setIsExporting(false)
      setExportTime(null)
      alert(`Failed to export MP4: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Animation builder</h1>
        <Button
          onClick={handleExport}
          disabled={isExporting}
          className="bg-pink-500 hover:bg-pink-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isExporting ? 'Exporting...' : 'Export MP4'}
        </Button>
      </div>

      {/* Animation Preview */}
      <div 
        ref={previewContainerRef}
        className="relative w-full aspect-[16/11.25] rounded-lg overflow-hidden border-2 border-gray-800"
      >
        {/* Canvas for confetti/fireworks - contained within video */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-10"
          style={{ width: '100%', height: '100%' }}
        />
        <div
          className="absolute inset-0"
          style={{ backgroundColor: backgroundColor || '#1a1a2e' }}
        >
          <AnimatePresence mode="wait">
            {showOpening && currentTime < OPENING_DURATION && (
              <motion.div
                key="opening"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="text-white text-center px-8">
                  <p className="text-2xl md:text-4xl font-bold whitespace-pre-line">
                    {openingLine || 'Your opening line'}
                  </p>
                </div>
              </motion.div>
            )}

            {showMainScene && currentTime >= OPENING_DURATION && (
              <motion.div
                key="main"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex flex-col"
              >
                {/* Main Scene Content */}
                <div className="flex-1 flex flex-col items-center p-8 pb-24">
                  {/* Main Headline */}
                  <motion.h2
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-white text-3xl md:text-5xl font-bold mb-4 text-center"
                    style={{ fontFamily: headlineFont }}
                  >
                    {mainHeadline || 'Your main headline'}
                  </motion.h2>

                  {/* Main Image */}
                  {mainImage && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 }}
                      className="relative w-full flex items-center justify-center"
                    >
                      <img
                        src={mainImage}
                        alt="Main content"
                        className="w-full object-contain max-w-2xl"
                        style={{ maxHeight: '50vh' }}
                      />
                    </motion.div>
                  )}

                  {/* Reaction Emoji */}
                  {showReactionEmoji && reactionEmoji && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6, type: 'spring' }}
                      className="text-6xl md:text-8xl absolute bottom-8 right-8 z-30"
                    >
                      {reactionEmoji}
                    </motion.div>
                  )}
                </div>

                {/* Brand Logo and Caption */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent flex items-center gap-2 z-20">
                  {brandLogo && (
                    <div className="w-8 h-8 relative shrink-0">
                      <img
                        src={brandLogo}
                        alt="Brand logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <span className="text-white text-sm md:text-base">
                    {captionText || 'Your caption'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

