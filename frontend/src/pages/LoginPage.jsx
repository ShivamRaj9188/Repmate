import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicNav from '../components/layout/PublicNav'
import { useAuth } from '../context/AuthContext'
import { login as loginApi } from '../services/authService'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await loginApi(email, password)
      login(data.token, { id: data.id, email: data.email, name: data.name })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message ||
        (err.response?.status === 401 ? 'That email and password do not match.' : 'The server is not responding. Try again in a moment.'))
      setLoading(false)
    }
  }

  return (
    <>
      <PublicNav><Link to="/register">Create account</Link></PublicNav>
      <main className="auth">
        <div className="stack">
          <h1 className="title">Pick up where you left off.</h1>
          <p className="lede">Your workouts, streak and diet plan are waiting.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <h2 className="heading">Sign in</h2>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <label className="field">Email
            <input id="login-email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">Password
            <input id="login-password" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <div className="row">
            <button id="login-submit" type="submit" className="btn btn-block" disabled={loading}>{loading ? 'Signing in' : 'Sign in'}</button>
            <Link to="/register" className="btn-text">Create an account</Link>
          </div>
        </form>
      </main>
    </>
  )
}
