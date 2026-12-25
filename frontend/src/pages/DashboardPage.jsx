import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'
import { getSessionsByUser, getStreak } from '../services/workoutService'
import { exerciseName, formatDateTime, plural, words } from '../lib/format'

export default function DashboardPage() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(!!user?.id)
  const [streak, setStreak] = useState({ currentStreak: 0, longestStreak: 0 })

  useEffect(() => {
    if (!user?.id) return
    Promise.all([
      getSessionsByUser(user.id).catch(() => []),
      getStreak().catch(() => ({ currentStreak: 0, longestStreak: 0 })),
    ]).then(([sessionData, streakData]) => {
      setSessions(sessionData)
      setStreak(streakData)
    }).finally(() => setLoading(false))
  }, [user?.id])

  const completed = sessions.filter((s) => s.status === 'COMPLETED').length
  const recent = sessions.slice(0, 5)

  let headline = 'Time for your first workout.'
  if (streak.currentStreak > 1) headline = `${streak.currentStreak} days in a row.`
  else if (completed > 0) headline = `${plural(completed, 'workout')} done.`

  return (
    <AppShell>
      {loading ? (
        <div className="stack-lg" aria-busy="true" aria-label="Loading">
          <div className="skeleton" style={{ height: 64, maxWidth: 480 }} />
          <div className="skeleton" style={{ height: 240 }} />
        </div>
      ) : (
        <>
          <header className="page-head">
            <div className="stack">
              <h1 className="title">{headline}</h1>
              <p className={`lede ${streak.streakAtRisk && streak.currentStreak > 0 ? 'warn' : ''}`}>
                {streak.streakAtRisk && streak.currentStreak > 0
                  ? 'Train today to keep your streak.'
                  : 'Your camera counts the reps and checks your form.'}
              </p>
            </div>
            <Link to="/workout" className="btn btn-block">Start a workout</Link>
          </header>
          {streak.milestoneBadge && <p className="notice">New milestone: {streak.milestoneBadge}</p>}
          <div className="split">
            <section className="panel">
              <h2 className="subhead">Your training</h2>
              <dl className="rows">
                <div><dt>Workouts finished</dt><dd>{completed}</dd></div>
                <div><dt>Left unfinished</dt><dd>{sessions.filter((s) => s.status === 'IN_PROGRESS').length}</dd></div>
                <div><dt>Current streak</dt><dd>{plural(streak.currentStreak, 'day')}</dd></div>
                <div><dt>Best streak</dt><dd>{plural(streak.longestStreak, 'day')}</dd></div>
              </dl>
            </section>
            <section className="panel">
              <div className="panel-head">
                <h2 className="subhead">Recent workouts</h2>
                {recent.length > 0 && <Link to="/history" className="btn-text small">See all</Link>}
              </div>
              {recent.length === 0 ? (
                <p className="empty">Workouts you finish are listed here.</p>
              ) : (
                <ul className="rows">
                  {recent.map((s) => (
                    <li key={s.id}>
                      <span>{exerciseName(s.exerciseType)}</span>
                      <span className="muted v">{s.status === 'COMPLETED' ? formatDateTime(s.startTime) : words(s.status)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AppShell>
  )
}
