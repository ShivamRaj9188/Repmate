import { Link } from 'react-router-dom'
import PublicNav from '../components/layout/PublicNav'
import SquatFigure from '../components/ui/SquatFigure'
import { useAuth } from '../context/AuthContext'

const STEPS = [
  ['Set up your camera.', 'Any webcam works. Stand side on with your whole body in frame.'],
  ['Start a set.', 'RepMate tracks your joints, counts each rep and scores your form.'],
  ['Fix it as you go.', 'Joints change colour when you slip, and cues can be read aloud.'],
]
const EXERCISES = [
  ['Push-ups', 'Elbow bend and a straight back'],
  ['Squats', 'Hip depth and chest position'],
  ['Bicep curls', 'Full range without swinging'],
  ['Pull-ups', 'Chin over the bar and a full hang'],
]

export default function LandingPage() {
  const { isAuthenticated } = useAuth()
  const start = isAuthenticated ? '/workout' : '/register'

  return (
    <>
      <PublicNav>
        <a href="#how" className="wide-only">How it works</a>
        <a href="#exercises" className="wide-only">Exercises</a>
        {isAuthenticated ? <Link to="/dashboard">Dashboard</Link> : <Link to="/login">Sign in</Link>}
      </PublicNav>
      <main>
        <section className="hero">
          <div className="stack-lg">
            <h1 className="title title-xl">Your camera counts the reps.</h1>
            <p className="lede">RepMate watches your form and tells you what to fix while you train.</p>
            <div className="row">
              <Link to={start} className="btn">Start training</Link>
              <a href="#how" className="btn-text">See how it works</a>
            </div>
          </div>
          <SquatFigure />
        </section>
        <section id="how" className="band">
          <div className="stack-lg">
            <h2 className="title">One webcam. No wearables.</h2>
            <ol className="steps">
              {STEPS.map(([title, text]) => (
                <li key={title} className="stack"><h3 className="heading">{title}</h3><p className="muted">{text}</p></li>
              ))}
            </ol>
          </div>
        </section>
        <section id="exercises" className="band">
          <div className="split" style={{ gap: 48 }}>
            <h2 className="title">Four movements, checked joint by joint.</h2>
            <dl className="rows">
              {EXERCISES.map(([name, check]) => <div key={name}><dt style={{ color: 'var(--ink)' }}>{name}</dt><dd className="muted">{check}</dd></div>)}
            </dl>
          </div>
        </section>
        <section className="band">
          <div className="stack-lg">
            <h2 className="title">Your video is not kept.</h2>
            <p className="lede" style={{ maxWidth: 680 }}>Frames go to the RepMate server to be analysed and are then dropped. Only your reps, speed and posture score are saved.</p>
            <div><Link to={start} className="btn">Start training</Link></div>
          </div>
        </section>
      </main>
    </>
  )
}
