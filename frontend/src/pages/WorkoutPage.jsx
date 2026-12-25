import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import CameraFeed from '../components/workout/CameraFeed'
import ExercisePicker from '../components/workout/ExercisePicker'
import PoseCorrectionPanel from '../components/workout/PoseCorrectionPanel'
import Sheet from '../components/ui/Sheet'
import { useAuth } from '../context/AuthContext'
import { createSession, saveMetrics, completeSession } from '../services/workoutService'
import { EXERCISES } from '../lib/exerciseVideos'
import { exerciseName, plural, words } from '../lib/format'

const CONNECTION = { idle: 'Off', connecting: 'Connecting', connected: 'Connected', error: 'Not connected' }
const TRACKING_ISSUES = ['LOW CONFIDENCE', 'TRACKING LOST', 'NO DETECTION']

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'
const FPS = 12

export default function WorkoutPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [exercise, setExercise] = useState('PUSHUP')
  const [isRunning, setIsRunning] = useState(false)
  const [wsStatus, setWsStatus] = useState('idle')
  const [repCount, setRepCount] = useState(0)
  const [stage, setStage] = useState(null)
  const [posture, setPosture] = useState(null)
  const [speed, setSpeed] = useState(0)
  const [sessionId, setSessionId] = useState(null)
  const [toast, setToast] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [goodPostureCount, setGoodPostureCount] = useState(0)
  const [totalPostureFrames, setTotalPostureFrames] = useState(0)

  // Section 3: Pose correction state
  const [formFeedbacks, setFormFeedbacks] = useState([])
  const [formScore, setFormScore] = useState(0)
  const [mlFormCorrect, setMlFormCorrect] = useState(true)
  const [setHistory, setSetHistory] = useState([])     // [{score, repCount, exercise}]
  const [showSetSummary, setShowSetSummary] = useState(false)
  const [lastSetData, setLastSetData] = useState(null)

  // Section 6: Tutorial modal before start
  const [showTutorial, setShowTutorial] = useState(false)

  const cameraRef = useRef(null)
  const displayCanvasRef = useRef(null)
  const wsRef = useRef(null)
  const frameLoopRef = useRef(null)

  // Refs for closures
  const repCountRef = useRef(0)
  const speedRef = useRef(0)
  const goodPostureRef = useRef(0)
  const totalPostureRef = useRef(0)
  const formScoreRef = useRef(0)
  const formScoreHistoryRef = useRef([])
  const mlScoreHistoryRef = useRef([])

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }, [])

  useEffect(() => { repCountRef.current = repCount }, [repCount])
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { goodPostureRef.current = goodPostureCount }, [goodPostureCount])
  useEffect(() => { totalPostureRef.current = totalPostureFrames }, [totalPostureFrames])
  useEffect(() => { formScoreRef.current = formScore }, [formScore])

  const renderFrame = useCallback((base64Frame) => {
    const canvas = displayCanvasRef.current
    if (!canvas) return
    const img = new Image()
    img.onload = () => {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
    }
    img.src = base64Frame
  }, [])

  const startWorkout = async () => {
    setRepCount(0); setStage(null); setPosture(null); setSpeed(0)
    setGoodPostureCount(0); setTotalPostureFrames(0);
    setFormFeedbacks([]); setFormScore(0); setMlFormCorrect(true);
    repCountRef.current = 0; speedRef.current = 0
    goodPostureRef.current = 0; totalPostureRef.current = 0
    formScoreHistoryRef.current = []
    mlScoreHistoryRef.current = []

    let sid = null
    try {
      const session = await createSession(user.id, exercise)
      sid = session.id
      setSessionId(sid)
    } catch {
      showToast('The server is not responding, so this set will not be saved.')
    }

    setIsRunning(true)
    setWsStatus('connecting')

    const ws = new WebSocket(`${WS_URL}/ws/workout`)
    wsRef.current = ws

    ws.onopen = () => {
      setWsStatus('connected')
      ws.send(JSON.stringify({ type: 'init', exercise }))
      startFrameLoop()
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'ack') return
        if (data.type === 'set_summary') {
          // Post-set summary from AI
          return
        }
        if (data.frame) renderFrame(data.frame)
        if (data.count !== undefined) setRepCount(data.count)
        if (data.stage) setStage(data.stage)
        if (data.posture_status) {
          setPosture(data.posture_status)
          setTotalPostureFrames(p => p + 1)
          if (data.posture_status === 'GOOD') setGoodPostureCount(p => p + 1)
        }
        if (data.speed !== undefined) setSpeed(data.speed)
        // Section 3: form correction
        if (data.form_feedback !== undefined) setFormFeedbacks(data.form_feedback || [])
        if (data.form_score !== undefined) {
          setFormScore(data.form_score)
          if (data.form_score > 0) formScoreHistoryRef.current.push(data.form_score)
        }
        if (data.ml_form_correct !== undefined) setMlFormCorrect(data.ml_form_correct)
        if (data.ml_score !== undefined) {
          if (data.ml_score > 0) mlScoreHistoryRef.current.push(data.ml_score)
        }
      } catch { /* ignore */ }
    }

    ws.onerror = () => setWsStatus('error')
    ws.onclose = () => {
      stopFrameLoop()
      setWsStatus('idle')
    }
  }

  const startFrameLoop = () => {
    const interval = 1000 / FPS
    frameLoopRef.current = setInterval(() => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== WebSocket.OPEN) return
      const frame = cameraRef.current?.captureFrame()
      if (frame) ws.send(frame)
    }, interval)
  }

  const stopFrameLoop = () => {
    if (frameLoopRef.current) {
      clearInterval(frameLoopRef.current)
      frameLoopRef.current = null
    }
  }

  const stopWorkout = async () => {
    // Request set summary from AI before disconnecting
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'set_summary' }))
    }

    stopFrameLoop()
    if (wsRef.current) { wsRef.current.close(); wsRef.current = null }
    setIsRunning(false)
    setWsStatus('idle')

    const finalReps   = repCountRef.current
    const finalSpeed  = speedRef.current
    const finalGood   = goodPostureRef.current
    const finalTotal  = totalPostureRef.current
    const scores      = mlScoreHistoryRef.current.length > 0 ? mlScoreHistoryRef.current : formScoreHistoryRef.current
    const avgFormScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0

    // Build post-set summary
    const prevSet = setHistory[setHistory.length - 1] || null
    const setData = {
      exercise,
      repCount: finalReps,
      formScore: Math.round(avgFormScore),
      prevScore: prevSet?.formScore ?? null,
    }
    setLastSetData(setData)
    setSetHistory(h => [...h, setData])
    if (finalReps > 0) setShowSetSummary(true)

    if (sessionId && finalReps > 0) {
      setIsSaving(true)
      try {
        const accuracy = finalTotal > 0 ? parseFloat(((finalGood / finalTotal) * 100).toFixed(2)) : 0
        await saveMetrics(sessionId, finalReps, finalSpeed || 0, accuracy)
        await completeSession(sessionId)
        showToast('Set saved.')
      } catch {
        showToast('This set could not be saved. Check that the server is running.')
      } finally {
        setIsSaving(false)
      }
    } else {
      showToast('No reps were counted, so nothing was saved.')
    }
  }

  const reset = () => { setRepCount(0); setStage(null); setPosture(null); setSpeed(0); setFormFeedbacks([]); setFormScore(0);; setMlFormCorrect(true); }

  useEffect(() => {
    return () => {
      stopFrameLoop()
      if (wsRef.current) wsRef.current.close()
    }
  }, [])

  const tutorial = EXERCISES.find((e) => e.id === exercise.toLowerCase() || e.name.toLowerCase().includes(exercise.toLowerCase()))

  const verdict = !posture
    ? 'Get into position.'
    : TRACKING_ISSUES.includes(posture) ? 'Step back into frame.' : mlFormCorrect ? 'Good form.' : 'Fix your form.'
  const change = lastSetData?.prevScore != null ? lastSetData.formScore - lastSetData.prevScore : null

  return (
    <AppShell>
      <div className="workout">
        <CameraFeed ref={cameraRef} isActive={isRunning} displayCanvasRef={displayCanvasRef} />

        <div className="stack-lg">
          {isRunning ? (
            <>
              <div className="stack">
                <p className="lede">{exerciseName(exercise)}</p>
                <h1 className="title num" aria-live="polite">{plural(repCount, 'rep')}.<br />{verdict}</h1>
              </div>
              <div className="row">
                <button id="stop-workout" type="button" className="btn btn-block" onClick={stopWorkout}>Finish set</button>
                <button type="button" className="btn-text" onClick={reset}>Reset count</button>
              </div>
              <section className="panel">
                <h2 className="subhead">Form</h2>
                <dl className="rows">
                  <div><dt>Form score</dt><dd>{formFeedbacks.length ? `${Math.round(formScore)}%` : 'Waiting'}</dd></div>
                  <div><dt>Stage</dt><dd>{stage ? words(stage) : 'Waiting'}</dd></div>
                  <div><dt>Speed</dt><dd>{speed > 0 ? `${speed} s per rep` : 'Waiting'}</dd></div>
                  <div><dt>AI coach</dt><dd className={wsStatus === 'connected' ? '' : 'warn'}>{CONNECTION[wsStatus]}</dd></div>
                </dl>
              </section>
              <PoseCorrectionPanel feedbacks={formFeedbacks} isActive={isRunning} />
            </>
          ) : (
            <>
              <h1 className="title">Ready when you are.</h1>
              <ExercisePicker value={exercise} onChange={setExercise} />
              <section className="panel">
                <h2 className="subhead">Set up your camera</h2>
                <ul className="rows">
                  <li>Stand side on, with your whole body in frame.</li>
                  <li>Face a light, not a window behind you.</li>
                  <li>Joints turn yellow or red when your form slips.</li>
                </ul>
              </section>
              <div className="row">
                <button id="start-workout" type="button" className="btn btn-block" onClick={startWorkout} disabled={isSaving}>
                  {isSaving ? 'Saving' : 'Start set'}
                </button>
                {tutorial && <button type="button" className="btn-text" onClick={() => setShowTutorial(true)}>Watch the tutorial</button>}
              </div>
            </>
          )}
        </div>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}

      {showSetSummary && lastSetData && (
        <Sheet label="Set summary" onClose={() => setShowSetSummary(false)}>
          <div className="stack-lg">
            <h2 className="title num">{plural(lastSetData.repCount, 'rep')} done.</h2>
            <dl className="rows">
              <div><dt>Exercise</dt><dd>{exerciseName(lastSetData.exercise)}</dd></div>
              <div><dt>Form score</dt><dd>{lastSetData.formScore}%</dd></div>
              {change !== null && <div><dt>Compared with your last set</dt><dd className={change < 0 ? 'warn' : ''}>{change > 0 ? '+' : ''}{change} points</dd></div>}
            </dl>
            <div className="row">
              <button type="button" className="btn" onClick={() => setShowSetSummary(false)}>Next set</button>
              <button type="button" className="btn-text" onClick={() => navigate('/history')}>See history</button>
            </div>
          </div>
        </Sheet>
      )}

      {showTutorial && tutorial && (
        <Sheet label={`${tutorial.name} tutorial`} onClose={() => setShowTutorial(false)}>
          <div className="stack-lg">
            <h2 className="heading">{tutorial.name}</h2>
            <div className="video">
              <iframe src={`https://www.youtube.com/embed/${tutorial.youtubeId}?rel=0`} title={tutorial.name} allowFullScreen />
            </div>
            <ul className="rows">{tutorial.tips.slice(0, 3).map((tip) => <li key={tip}>{tip}</li>)}</ul>
            <div className="row">
              <button type="button" className="btn" onClick={() => { setShowTutorial(false); startWorkout() }}>Start set</button>
              <button type="button" className="btn-text" onClick={() => setShowTutorial(false)}>Close</button>
            </div>
          </div>
        </Sheet>
      )}
    </AppShell>
  )
}
