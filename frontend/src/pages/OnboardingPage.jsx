import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PublicNav from '../components/layout/PublicNav'
import { updateProfile } from '../services/profileService'
import { ACTIVITY, DIETS, EQUIPMENT, GENDERS, GOALS, MEASUREMENTS } from '../lib/profileOptions'
import { plural } from '../lib/format'

const STEPS = [
  { title: 'About your body.', body: true },
  { title: 'What are you training for?', key: 'fitnessGoal', options: GOALS },
  { title: 'How active are you?', key: 'activityLevel', options: ACTIVITY },
  { title: 'What do you eat?', key: 'dietPreference', options: DIETS },
  { title: 'What can you train with?', key: 'equipmentAccess', options: EQUIPMENT },
  { title: 'How often will you train?', days: true },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState({
    age: '', heightCm: '', weightKg: '', gender: '', fitnessGoal: '', activityLevel: '',
    dietPreference: '', equipmentAccess: '', workoutDaysPerWeek: 3,
  })
  const set = (key, value) => setData((d) => ({ ...d, [key]: value }))

  const step = STEPS[index]
  const last = index === STEPS.length - 1
  const ready = step.key ? !!data[step.key] : step.body ? !!data.gender : true

  const next = async (e) => {
    e.preventDefault()
    if (!last) { setIndex((i) => i + 1); return }
    setSaving(true)
    setError('')
    try {
      await updateProfile({
        ...data,
        age: parseInt(data.age),
        heightCm: parseFloat(data.heightCm),
        weightKg: parseFloat(data.weightKg),
      })
      navigate('/dashboard')
    } catch {
      setError('Your answers could not be saved. Try again, or skip and add them in your profile.')
      setSaving(false)
    }
  }

  const choices = (key, options) => (
    <div className="stack" role="group" aria-label={step.title}>
      {options.map(([value, label, detail]) => (
        <button key={value} type="button" className="check-row" aria-pressed={data[key] === value} onClick={() => set(key, value)}>
          <span>{label}</span>
          {detail && <span className="muted small" style={{ textAlign: 'right' }}>{detail}</span>}
        </button>
      ))}
    </div>
  )

  return (
    <>
      <PublicNav>
        <button type="button" className="btn-text" onClick={() => navigate('/dashboard')}>Skip for now</button>
      </PublicNav>
      <main className="main" style={{ maxWidth: 720, margin: '0 auto', paddingTop: 48 }}>
        <div className="stack">
          <p className="muted small">Step {index + 1} of {STEPS.length}</p>
          <div className="bar"><span style={{ width: `${((index + 1) / STEPS.length) * 100}%` }} /></div>
        </div>
        <h1 className="title">{step.title}</h1>
        <form className="stack-lg" onSubmit={next}>
          {step.body && (
            <>
              <div className="form-grid">
                {MEASUREMENTS.map(({ key, label, min, max }) => (
                  <label key={key} className="field">{label}
                    <input type="number" className="input" min={min} max={max} step={key === 'age' ? 1 : 'any'} value={data[key]} onChange={(e) => set(key, e.target.value)} required />
                  </label>
                ))}
              </div>
              {choices('gender', GENDERS)}
            </>
          )}
          {step.key && choices(step.key, step.options)}
          {step.days && (
            <label className="stack">
              <span className="heading num">{plural(data.workoutDaysPerWeek, 'day')} a week</span>
              <input type="range" min={1} max={7} value={data.workoutDaysPerWeek} style={{ width: '100%', accentColor: 'var(--accent)', height: 44 }}
                onChange={(e) => set('workoutDaysPerWeek', parseInt(e.target.value))} />
            </label>
          )}
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <div className="row">
            <button type="submit" className="btn btn-block" disabled={!ready || saving}>{saving ? 'Saving' : last ? 'Finish' : 'Continue'}</button>
            {index > 0 && <button type="button" className="btn-text" onClick={() => setIndex((i) => i - 1)}>Back</button>}
          </div>
        </form>
      </main>
    </>
  )
}
