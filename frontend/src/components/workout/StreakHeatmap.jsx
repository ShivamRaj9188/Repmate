import { localDay, plural } from '../../lib/format'

// On narrow screens the grid scrolls, so start at the newest week.
const showLatest = (el) => { if (el) el.scrollLeft = el.scrollWidth }

/** One square per day, one column per week. activeDates are 'YYYY-MM-DD' strings. */
export default function StreakHeatmap({ activeDates = [], weeks = 26 }) {
  const active = new Set(activeDates)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const grid = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = new Date(today)
      date.setDate(today.getDate() - today.getDay() - (weeks - 1 - w) * 7 + d)
      const day = localDay(date)
      return { day, on: active.has(day), today: day === localDay(today), future: date > today }
    })
  )

  return (
    <div ref={showLatest} className="heatmap" role="img" aria-label={`${plural(activeDates.length, 'active day')} in the last ${weeks} weeks`}>
      {grid.map((week) => (
        <div key={week[0].day}>
          {week.map(({ day, on, today: isToday, future }) => (
            <i key={day} title={day} data-on={on || undefined} data-today={isToday || undefined} data-future={future || undefined} />
          ))}
        </div>
      ))}
    </div>
  )
}
