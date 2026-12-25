import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const GROUPS = [
  { label: 'Train', links: [['/workout', 'Workout'], ['/videos', 'Videos'], ['/diet', 'Diet']] },
  { label: 'Progress', links: [['/dashboard', 'Dashboard'], ['/history', 'History']] },
]
const TABS = [['/dashboard', 'Home'], ['/workout', 'Workout'], ['/history', 'History'], ['/diet', 'Diet'], ['/videos', 'Videos']]

export default function AppShell({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || user?.email?.split('@')[0] || 'Profile'

  const signOut = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="shell">
      <nav className="side" aria-label="Main">
        <Link to="/dashboard" className="brand">RepMate</Link>
        {GROUPS.map(({ label, links }) => (
          <div key={label} className="side-group">
            <p className="side-label">{label}</p>
            {links.map(([to, text]) => <NavLink key={to} to={to} className="side-link">{text}</NavLink>)}
          </div>
        ))}
        <div className="side-group side-foot">
          <NavLink to="/profile" className="side-link">{firstName}</NavLink>
          <button type="button" className="side-link" onClick={signOut}>Sign out</button>
        </div>
      </nav>
      <div className="mobile-bar">
        <Link to="/dashboard" className="brand">RepMate</Link>
        <span className="row">
          <Link to="/profile">{firstName}</Link>
          <button type="button" className="btn-text" onClick={signOut}>Sign out</button>
        </span>
      </div>
      <main className="main">{children}</main>
      <nav className="tabbar" aria-label="Tabs">
        {TABS.map(([to, text]) => <NavLink key={to} to={to}>{text}</NavLink>)}
      </nav>
    </div>
  )
}
