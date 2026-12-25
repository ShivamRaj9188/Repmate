import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import { getDietPlan, regenerateDietPlan } from '../services/profileService'

const MEALS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snack']]

function Day({ data, startOpen }) {
  const [open, setOpen] = useState(startOpen)
  return (
    <li>
      <button type="button" className="disclosure" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="subhead">{data.day}</span>
        <span className="muted small num">{data.totalCalories} kcal</span>
      </button>
      {open && (
        <ul className="rows" style={{ paddingBottom: 12 }}>
          {MEALS.map(([key, label]) => {
            const meal = Array.isArray(data[key]) ? data[key][0] : data[key]
            return meal && (
              <li key={key}>
                <span>
                  <span className="muted" style={{ display: 'block' }}>{label}</span>
                  {meal.name}
                  <span className="muted small" style={{ display: 'block' }}>
                    {meal.proteinG} g protein, {meal.carbG} g carbs, {meal.fatG} g fat
                  </span>
                </span>
                <span className="muted v" style={{ whiteSpace: 'nowrap' }}>{meal.calories} kcal</span>
              </li>
            )
          })}
        </ul>
      )}
    </li>
  )
}

export default function DietPage() {
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [regenerating, setRegenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getDietPlan().then(setPlan).catch(() => {}).finally(() => setLoading(false))
  }, [])

  const regenerate = async () => {
    setRegenerating(true)
    setError('')
    try {
      setPlan(await regenerateDietPlan())
    } catch {
      setError('A new plan could not be made. Try again in a moment.')
    } finally {
      setRegenerating(false)
    }
  }

  if (loading) {
    return <AppShell><div className="skeleton" style={{ height: 320 }} aria-label="Loading" /></AppShell>
  }
  if (!plan) {
    return (
      <AppShell>
        <h1 className="title">No diet plan yet.</h1>
        <p className="lede">Add your height, weight and goal, and RepMate will plan a week of meals.</p>
        <div><Link to="/profile" className="btn">Complete your profile</Link></div>
      </AppShell>
    )
  }

  const macros = plan.weekPlan?.[0]?.macros

  return (
    <AppShell>
      <header className="page-head">
        <div className="stack">
          <h1 className="title num">{plan.targetCalories?.toLocaleString()} kcal a day.</h1>
          <p className="lede">Seven days of meals, based on your profile.</p>
        </div>
        <button type="button" className="btn-quiet btn-block" onClick={regenerate} disabled={regenerating}>
          {regenerating ? 'Making a new plan' : 'Make a new plan'}
        </button>
      </header>
      {error && <p className="notice notice-error" role="alert">{error}</p>}
      <div className="split">
        <section className="panel">
          <h2 className="subhead">The week</h2>
          <ul className="disclosure-list">
            {plan.weekPlan?.map((day, i) => <Day key={day.day} data={day} startOpen={i === 0} />)}
          </ul>
        </section>
        <section className="panel">
          <h2 className="subhead">Daily target</h2>
          <dl className="rows">
            <div><dt>You burn</dt><dd>{plan.tdee?.toLocaleString()} kcal</dd></div>
            <div><dt>Eat</dt><dd>{plan.targetCalories?.toLocaleString()} kcal</dd></div>
            <div><dt>Protein</dt><dd>{macros?.proteinG} g</dd></div>
            <div><dt>Carbs</dt><dd>{macros?.carbG} g</dd></div>
            <div><dt>Fat</dt><dd>{macros?.fatG} g</dd></div>
          </dl>
        </section>
      </div>
    </AppShell>
  )
}
