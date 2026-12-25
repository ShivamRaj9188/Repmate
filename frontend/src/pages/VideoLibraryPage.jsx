import { useState } from 'react'
import AppShell from '../components/layout/AppShell'
import Sheet from '../components/ui/Sheet'
import { EXERCISES, MUSCLE_GROUP_OPTIONS, EQUIPMENT_OPTIONS } from '../lib/exerciseVideos'

const has = (list, text) => list.some((item) => item.toLowerCase().includes(text.toLowerCase()))

export default function VideoLibraryPage() {
  const [search, setSearch] = useState('')
  const [muscle, setMuscle] = useState('All')
  const [equipment, setEquipment] = useState('All')
  const [selected, setSelected] = useState(null)

  const shown = EXERCISES.filter((ex) =>
    has([ex.name, ...ex.muscleGroups], search) &&
    (muscle === 'All' || has(ex.muscleGroups, muscle)) &&
    (equipment === 'All' || has(ex.equipment, equipment)))

  return (
    <AppShell>
      <h1 className="title">Learn the movement.</h1>
      <div className="form-grid">
        <label className="field">Search
          <input type="search" className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="field">Muscle group
          <select className="input" value={muscle} onChange={(e) => setMuscle(e.target.value)}>
            {MUSCLE_GROUP_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="field">Equipment
          <select className="input" value={equipment} onChange={(e) => setEquipment(e.target.value)}>
            {EQUIPMENT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="lede">No exercises match. Try a wider search.</p>
      ) : (
        <div className="exercise-grid">
          {shown.map((ex) => (
            <button key={ex.id} type="button" className="exercise-card" onClick={() => setSelected(ex)}>
              <span className="heading">{ex.name}</span>
              <span className="muted small">{ex.muscleGroups.slice(0, 3).join(', ')}</span>
              <span className="small">{ex.description}</span>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <Sheet label={selected.name} onClose={() => setSelected(null)}>
          <div className="stack-lg">
            <div className="panel-head">
              <h2 className="heading">{selected.name}</h2>
              <button type="button" className="btn-text" onClick={() => setSelected(null)}>Close</button>
            </div>
            <div className="video">
              <iframe src={`https://www.youtube.com/embed/${selected.youtubeId}?rel=0`} title={selected.name} allowFullScreen />
            </div>
            <section>
              <h3 className="subhead">Do this</h3>
              <ul className="rows">{selected.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
            <section>
              <h3 className="subhead">Avoid this</h3>
              <ul className="rows">{selected.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </section>
          </div>
        </Sheet>
      )}
    </AppShell>
  )
}
