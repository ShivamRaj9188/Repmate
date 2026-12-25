import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import StreakHeatmap from '../components/workout/StreakHeatmap'
import { useAuth } from '../context/AuthContext'
import { getSessionsByUser, getMetricsBySession } from '../services/workoutService'
import { getStreakHistory } from '../services/profileService'
import { exerciseName, formatDateTime, fromApi, plural } from '../lib/format'

const FILTERS = [['ALL', 'All'], ['COMPLETED', 'Finished'], ['IN_PROGRESS', 'Unfinished']]

function Session({ session }) {
  const [open, setOpen] = useState(false)
  const [metrics, setMetrics] = useState(null)

  const toggle = async () => {
    setOpen((o) => !o)
    if (metrics === null) setMetrics(await getMetricsBySession(session.id).catch(() => []))
  }

  const minutes = session.endTime ? Math.round((fromApi(session.endTime) - fromApi(session.startTime)) / 60000) : null
  const latest = metrics?.at(-1)

  return (
    <li>
      <button type="button" className="disclosure" aria-expanded={open} onClick={toggle}>
        <span>
          {exerciseName(session.exerciseType)}
          <span className="muted small" style={{ display: 'block' }}>
            {formatDateTime(session.startTime)}{minutes !== null && `, ${minutes || 'under 1'} min`}
          </span>
        </span>
        <span className="muted small">{session.status === 'COMPLETED' ? (open ? 'Hide' : 'Details') : 'Unfinished'}</span>
      </button>
      {open && (metrics === null ? (
        <div className="skeleton" style={{ marginBottom: 16 }} />
      ) : !latest ? (
        <p className="muted small" style={{ paddingBottom: 16 }}>No reps were recorded for this workout.</p>
      ) : (
        <dl className="rows" style={{ paddingBottom: 12 }}>
          <div><dt>Reps</dt><dd>{metrics.reduce((sum, m) => sum + (m.reps || 0), 0)}</dd></div>
          {latest.avgSpeed > 0 && <div><dt>Average speed</dt><dd>{Number(latest.avgSpeed).toFixed(1)} s per rep</dd></div>}
          {latest.accuracy > 0 && <div><dt>Time with a straight body</dt><dd>{Number(latest.accuracy).toFixed(0)}%</dd></div>}
        </dl>
      ))}
    </li>
  )
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(!!user?.id)
  const [filter, setFilter] = useState('ALL')
  const [activeDates, setActiveDates] = useState([])

  useEffect(() => {
    if (!user?.id) return
    Promise.all([
      getSessionsByUser(user.id).catch(() => []),
      getStreakHistory().catch(() => []),
    ]).then(([sessionData, dateData]) => {
      setSessions(sessionData)
      setActiveDates(dateData)
    }).finally(() => setLoading(false))
  }, [user?.id])

  const shown = filter === 'ALL' ? sessions : sessions.filter((s) => s.status === filter)

  return (
    <AppShell>
      <header className="page-head">
        <h1 className="title">History</h1>
        <Link to="/workout" className="btn btn-block">Start a workout</Link>
      </header>
      {activeDates.length > 0 && (
        <section className="panel">
          <h2 className="subhead">{plural(activeDates.length, 'active day')} so far</h2>
          <StreakHeatmap activeDates={activeDates} />
        </section>
      )}
      <div className="seg" role="group" aria-label="Show">
        {FILTERS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>
      <section className="panel" aria-label="Workouts" aria-busy={loading}>
        {loading ? (
          <div className="skeleton" style={{ height: 160 }} />
        ) : shown.length === 0 ? (
          <p className="empty">{filter === 'ALL' ? 'Workouts you finish are listed here.' : 'Nothing here.'}</p>
        ) : (
          <ul className="disclosure-list">{shown.map((s) => <Session key={s.id} session={s} />)}</ul>
        )}
      </section>
    </AppShell>
  )
}
