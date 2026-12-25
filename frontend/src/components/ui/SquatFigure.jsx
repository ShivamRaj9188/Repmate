export default function SquatFigure() {
  const body = { stroke: '#3a3a3d', strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
  const joints = [[332, 160, 6], [262, 170, 6], [196, 152, 7], [140, 260, 7], [260, 300, 9], [200, 400, 6]]
  return (
    <svg role="img" aria-label="Side view of a squat with the tracked joints marked" viewBox="70 50 320 380">
      <path d="M80 418H380" stroke="#3a3a3d" strokeWidth="2" />
      <circle cx="222" cy="92" r="30" fill="#3a3a3d" />
      <path d="M196 152L140 260" strokeWidth="58" {...body} />
      <path d="M140 260L260 300L200 400" strokeWidth="42" {...body} />
      <path d="M198 404H244" strokeWidth="24" {...body} />
      <path d="M196 152L262 170L332 160" strokeWidth="26" {...body} />
      <path d="M332 160L262 170L196 152L140 260L260 300L200 400" stroke="var(--accent)" strokeWidth="3" fill="none" />
      {joints.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="var(--accent)" />)}
      <text x="288" y="306" fill="var(--ink)" fontSize="19" fontWeight="600">Knee 77°</text>
    </svg>
  )
}
