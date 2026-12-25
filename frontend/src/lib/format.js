const NAMES = { PUSHUP: 'Push-ups', SQUAT: 'Squats', CURL: 'Bicep curls', PULLUP: 'Pull-ups' }

/** 'VERY_ACTIVE' -> 'Very active' */
export const words = (value = '') => {
  const s = String(value).replace(/_/g, ' ').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const exerciseName = (type) => NAMES[type] || words(type)

/** The API returns UTC times without a zone. */
export const fromApi = (time) => new Date(`${time}Z`)

export const formatDateTime = (time) =>
  fromApi(time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

/** Calendar day in the viewer's own timezone. toISOString() would shift it to UTC. */
export const localDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
