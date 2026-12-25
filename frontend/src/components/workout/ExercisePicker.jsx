const EXERCISES = [
  ['PUSHUP', 'Push-ups'],
  ['SQUAT', 'Squats'],
  ['CURL', 'Curls'],
  ['PULLUP', 'Pull-ups'],
]

export default function ExercisePicker({ value, onChange }) {
  return (
    <div className="seg" role="group" aria-label="Exercise">
      {EXERCISES.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  )
}
