import { useState, useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { getMyProfile, updateProfile } from '../services/profileService'
import { getStreak } from '../services/workoutService'
import { ACTIVITY, DIETS, EQUIPMENT, GENDERS, GOALS, MEASUREMENTS, labelFor } from '../lib/profileOptions'
import { plural } from '../lib/format'

const CHOICES = [
  ['gender', 'Gender', GENDERS],
  ['fitnessGoal', 'Goal', GOALS],
  ['activityLevel', 'Activity', ACTIVITY],
  ['dietPreference', 'Diet', DIETS],
  ['equipmentAccess', 'Equipment', EQUIPMENT],
]

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [error, setError] = useState('')
  const [profile, setProfile] = useState(null)
  const [streak, setStreak] = useState({ currentStreak: 0, longestStreak: 0, milestoneBadge: '' })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    Promise.all([
      getMyProfile().catch(() => null),
      getStreak().catch(() => ({ currentStreak: 0, longestStreak: 0 })),
    ]).then(([profileData, streakData]) => {
      setProfile(profileData)
      setStreak(streakData)
      if (profileData) setForm({
        name: profileData.name || '',
        age: profileData.age || '',
        heightCm: profileData.heightCm || '',
        weightKg: profileData.weightKg || '',
        gender: profileData.gender || '',
        fitnessGoal: profileData.fitnessGoal || '',
        activityLevel: profileData.activityLevel || '',
        dietPreference: profileData.dietPreference || '',
        equipmentAccess: profileData.equipmentAccess || '',
        workoutDaysPerWeek: profileData.workoutDaysPerWeek || '',
        profilePicture: profileData.profilePicture || '',
      })
      if (profileData && updateUser) {
        updateUser({ 
          name: profileData.name || user?.name, 
          profilePicture: profileData.profilePicture || user?.profilePicture 
        })
      }
    }).finally(() => setLoading(false))
  }, [])

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX_WIDTH = 400
        const MAX_HEIGHT = 400
        let width = img.width
        let height = img.height
        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8)
        setForm(f => ({ ...f, profilePicture: dataUrl }))
        updateProfile({ profilePicture: dataUrl })
          .then(updated => {
            setProfile(updated)
            if (updateUser) updateUser({ profilePicture: dataUrl })
          })
          .catch(() => setError('Your photo could not be saved. Try again in a moment.'))
      }
      img.src = event.target.result
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const updated = await updateProfile({
        name: form.name?.trim() || null,
        age: parseInt(form.age) || null,
        heightCm: parseFloat(form.heightCm) || null,
        weightKg: parseFloat(form.weightKg) || null,
        gender: form.gender || null,
        fitnessGoal: form.fitnessGoal || null,
        activityLevel: form.activityLevel || null,
        dietPreference: form.dietPreference || null,
        equipmentAccess: form.equipmentAccess || null,
        workoutDaysPerWeek: parseInt(form.workoutDaysPerWeek) || null,
        profilePicture: form.profilePicture || null,
      })
      setProfile(updated)
      if (updateUser) {
        updateUser({ 
          name: updated.name, 
          profilePicture: updated.profilePicture 
        })
      }
      setEditing(false)
    } catch {
      setError('Your changes could not be saved. Check the values and try again.')
    } finally {
      setSaving(false)
    }
  }

  const completeness = profile?.profileCompleteness ?? 0
  const name = profile?.name || user?.name || 'Your profile'
  const picture = form.profilePicture || profile?.profilePicture
  const field = (key) => ({ value: form[key] ?? '', onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) })

  if (loading) {
    return <AppShell><div className="skeleton" style={{ height: 320 }} aria-label="Loading" /></AppShell>
  }

  return (
    <AppShell>
      <header className="row">
        <div className="avatar">{picture ? <img src={picture} alt="" /> : name[0].toUpperCase()}</div>
        <div>
          <h1 className="title">{name}</h1>
          <p className="muted">{user?.email}</p>
        </div>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="split">
        <section className="panel">
          <div className="panel-head">
            <h2 className="subhead">Training profile</h2>
            {!editing && <button type="button" className="btn-text small" onClick={() => setEditing(true)}>Edit</button>}
          </div>
          {editing ? (
            <form className="stack-lg" onSubmit={handleSave}>
              <label className="field">Name
                <input className="input" minLength={2} maxLength={50} pattern="[A-Za-z\s.'\-]+" title="Letters, spaces, hyphens, dots and apostrophes" {...field('name')} />
              </label>
              <div className="form-grid">
                {MEASUREMENTS.map(({ key, label, min, max }) => (
                  <label key={key} className="field">{label}
                    <input type="number" className="input" min={min} max={max} step={key === 'age' ? 1 : 'any'} {...field(key)} />
                  </label>
                ))}
                <label className="field">Workout days a week
                  <input type="number" className="input" min={1} max={7} {...field('workoutDaysPerWeek')} />
                </label>
                {CHOICES.map(([key, label, options]) => (
                  <label key={key} className="field">{label}
                    <select className="input" {...field(key)}>
                      <option value="">Not set</option>
                      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <div className="row">
                <button type="submit" className="btn btn-block" disabled={saving}>{saving ? 'Saving' : 'Save'}</button>
                <button type="button" className="btn-text" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </form>
          ) : (
            <dl className="rows">
              {MEASUREMENTS.map(({ key, label }) => <div key={key}><dt>{label}</dt><dd>{profile?.[key] || 'Not set'}</dd></div>)}
              {CHOICES.map(([key, label, options]) => <div key={key}><dt>{label}</dt><dd>{labelFor(options, profile?.[key]) || 'Not set'}</dd></div>)}
              <div><dt>Workout days a week</dt><dd>{profile?.workoutDaysPerWeek || 'Not set'}</dd></div>
            </dl>
          )}
        </section>
        <div className="stack-lg">
          <section className="panel">
            <h2 className="subhead">Streak</h2>
            <dl className="rows">
              <div><dt>Current</dt><dd>{plural(streak.currentStreak, 'day')}</dd></div>
              <div><dt>Best</dt><dd>{plural(streak.longestStreak, 'day')}</dd></div>
              {streak.milestoneBadge && <div><dt>Milestone</dt><dd>{streak.milestoneBadge}</dd></div>}
            </dl>
          </section>
          {completeness < 100 && (
            <section className="panel stack">
              <h2 className="subhead">Profile {completeness}% complete</h2>
              <div className="bar"><span style={{ width: `${completeness}%` }} /></div>
              <p className="muted small">Fill in the rest to get a diet plan made for you.</p>
            </section>
          )}
          <label className="btn-quiet btn-sm" style={{ alignSelf: 'flex-start' }}>
            Change photo
            <input type="file" className="sr-only" accept="image/png, image/jpeg, image/webp" onChange={handleImageUpload} />
          </label>
        </div>
      </div>
    </AppShell>
  )
}
