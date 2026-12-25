import { useRef, useEffect, useImperativeHandle, forwardRef, useState } from 'react'

const CameraFeed = forwardRef(function CameraFeed(
  { isActive, onReady, displayCanvasRef },
  ref
) {
  const videoRef = useRef(null)
  const captureCanvasRef = useRef(null)
  const streamRef = useRef(null)
  const [cameraError, setCameraError] = useState(null)

  // Expose captureFrame to parent via ref
  useImperativeHandle(ref, () => ({
    captureFrame: () => {
      const video = videoRef.current
      const canvas = captureCanvasRef.current
      if (!video || !canvas || video.readyState < 2) return null

      canvas.width = video.videoWidth || 640
      canvas.height = video.videoHeight || 480
      const ctx = canvas.getContext('2d')
      ctx.drawImage(video, 0, 0)
      return canvas.toDataURL('image/jpeg', 0.7)
    },
  }))

  useEffect(() => {
    if (isActive) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [isActive])

  const startCamera = async () => {
    setCameraError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play()
          onReady?.()
        }
      }
    } catch (err) {
      setCameraError(err.name === 'NotAllowedError' ? 'Camera permission denied.' : 'Could not access camera.')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
  }

  return (
    <div className="camera">
      <canvas ref={captureCanvasRef} hidden />
      <video ref={videoRef} hidden={!isActive} playsInline muted />
      {/* The AI's annotated frames are drawn over the local video */}
      <canvas ref={displayCanvasRef} hidden={!isActive} />
      {!isActive && !cameraError && <p className="camera-note">Your camera turns on when you start.</p>}
      {cameraError && <p className="camera-note" role="alert">{cameraError} Check the browser's camera setting, then start again.</p>}
    </div>
  )
})

export default CameraFeed
