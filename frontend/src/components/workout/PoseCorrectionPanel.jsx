import { useState, useEffect, useRef } from 'react'

const clean = (cue) => cue.replace(/[^\p{L}\p{N}\p{P}\p{Zs}°]/gu, '').trim()

/**
 * PoseCorrectionPanel
 * Props:
 *   feedbacks: [{joint, status, cue, angle}]
 *   isActive: boolean
 */
export default function PoseCorrectionPanel({ feedbacks = [], isActive }) {
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const lastSpokenCue = useRef(null)
  const speechTimeout = useRef(null)

  // Voice feedback — only speak new BAD/WARN cues when voice is enabled
  useEffect(() => {
    if (!voiceEnabled || !isActive || !window.speechSynthesis) return
    const badCues = feedbacks.filter(f => f.status === 'BAD' || f.status === 'WARN').map(f => f.cue)
    if (badCues.length === 0) return

    const cueToSpeak = badCues[0]
    if (cueToSpeak === lastSpokenCue.current) return

    clearTimeout(speechTimeout.current)
    speechTimeout.current = setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(clean(cueToSpeak))
      utterance.rate = 0.92
      utterance.pitch = 1.05
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
      lastSpokenCue.current = cueToSpeak
    }, 1200)

    return () => clearTimeout(speechTimeout.current)
  }, [feedbacks, voiceEnabled, isActive])

  // Stop voice when session ends
  useEffect(() => {
    if (!isActive && window.speechSynthesis) {
      window.speechSynthesis.cancel()
      lastSpokenCue.current = null
    }
  }, [isActive])

  if (!isActive) return null

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="subhead">Coaching</h2>
        <button type="button" className="btn-text small" aria-pressed={voiceEnabled} onClick={() => setVoiceEnabled((v) => !v)}>
          {voiceEnabled ? 'Turn voice off' : 'Read aloud'}
        </button>
      </div>
      {feedbacks.length === 0 ? (
        <p className="muted small">Cues appear here as you move.</p>
      ) : (
        <ul className="rows">
          {feedbacks.slice(0, 3).map((fb) => (
            <li key={fb.joint}>
              <span className="k">{fb.joint} <span className="num">{fb.angle}°</span></span>
              <span className={`v ${fb.status === 'GOOD' ? '' : 'warn'}`}>{clean(fb.cue)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
