import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="main" style={{ margin: '0 auto', minHeight: '100svh', justifyContent: 'center', maxWidth: 720 }}>
          <h1 className="title">Something went wrong.</h1>
          <p className="lede">Reload the page to try again.</p>
          {this.state.error && <pre className="notice" style={{ overflow: 'auto', margin: 0 }}>{this.state.error.message}</pre>}
          <div><button type="button" className="btn" onClick={() => window.location.reload()}>Reload</button></div>
        </main>
      )
    }
    return this.props.children
  }
}
