import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PublicNav from '../components/layout/PublicNav'
import { useAuth } from '../context/AuthContext'
import { login as loginApi, register as registerApi } from '../services/authService'

export default function RegisterPage() {
  const [name, setName] = useState('')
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
      await registerApi(name, email, password)
      // Onboarding saves to the profile, which needs a signed-in user.
      const data = await loginApi(email, password)
      login(data.token, { id: data.id, email: data.email, name: data.name })
      navigate('/onboarding')
    } catch (err) {
      setError(err.response?.data?.message || 'Your account could not be created. Try again in a moment.')
      setLoading(false)
    }
  }

  return (
    <>
      <PublicNav><Link to="/login">Sign in</Link></PublicNav>
      <main className="auth">
        <div className="stack">
          <h1 className="title">Train with a coach that watches.</h1>
          <p className="lede">All you need is a webcam and room to move.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <h2 className="heading">Create your account</h2>
          {error && <p className="notice notice-error" role="alert">{error}</p>}
          <label className="field">Name
            <input id="reg-name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)}
              minLength={2} maxLength={50} pattern="[A-Za-z\s.'\-]+" title="Letters, spaces, hyphens, dots and apostrophes" required />
          </label>
          <label className="field">Email
            <input id="reg-email" type="email" className="input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">Password, at least 8 characters
            <input id="reg-password" type="password" className="input" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <div className="row">
            <button id="reg-submit" type="submit" className="btn btn-block" disabled={loading}>{loading ? 'Creating account' : 'Create account'}</button>
            <Link to="/login" className="btn-text">I have an account</Link>
          </div>
        </form>
      </main>
    </>
  )
}
