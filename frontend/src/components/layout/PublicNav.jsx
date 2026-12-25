import { Link } from 'react-router-dom'

export default function PublicNav({ children }) {
  return (
    <nav className="topnav" aria-label="Main">
      <Link to="/" className="brand">RepMate</Link>
      {children}
    </nav>
  )
}
