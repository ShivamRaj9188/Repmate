import { Link } from 'react-router-dom'
import PublicNav from '../components/layout/PublicNav'

export default function NotFoundPage() {
  return (
    <>
      <PublicNav />
      <main className="main" style={{ margin: '0 auto', paddingTop: 120 }}>
        <h1 className="title">This page does not exist.</h1>
        <p className="lede">The link may be old, or the address mistyped.</p>
        <div><Link to="/" className="btn">Go to the start</Link></div>
      </main>
    </>
  )
}
