import { useState } from 'react'
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from './firebase'
import { useAuth } from './useAuth.js'
import AuthForm from './components/AuthForm.jsx'
import Basics from './components/Basics.jsx'
import ChangePassword from './components/ChangePassword.jsx'
import Contact from './components/Contact.jsx'
import Explorer from './components/Explorer.jsx'
import './App.css'
import './ProjectPages.css'

function Header() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setLoggingOut(true)
    setError('')

    try {
      await signOut(auth)
      navigate('/')
    } catch {
      setError('Could not log out. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className="site-header">
      <Link className="logo" to="/">Outdoor Survival</Link>

      <nav aria-label="Main navigation">
        <NavLink to="/">Home</NavLink>
        {!loading && user && (
          <>
            <NavLink to="/explorer">Explorer</NavLink>
            <NavLink to="/basics">Basics</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/change-password">Change Password</NavLink>
            <button type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Logging out…' : 'Log Out'}
            </button>
          </>
        )}
      </nav>

      {error && <p className="error header-error" role="alert">{error}</p>}
    </header>
  )
}

function Home() {
  const { user, loading } = useAuth()

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">BE PREPARED. STAY SAFE.</p>
          <h1>Outdoor Survival Skills</h1>
          <p>
            Learn practical basics for fire, shelter, water, navigation, and
            signaling before your next outdoor trip.
          </p>
          {user && <Link className="button" to="/explorer">Explore Skills</Link>}
        </div>
        <img
          src={`${import.meta.env.BASE_URL}images/hero.jpg`}
          alt="Mountain wilderness with a lake and campsite"
        />
      </section>

      <section className="section home-about">
        <div>
          <p className="eyebrow">OUTDOOR KNOWLEDGE</p>
          <h2>Small skills can make a big difference.</h2>
        </div>
        <p>
          Outdoor activities can become difficult when things do not go as
          planned. Use this guide to review useful skills and prepare before
          hiking, camping, or spending time outside.
        </p>
      </section>

      {loading ? (
        <p className="loading" role="status">Checking your login…</p>
      ) : user ? (
        <section className="account-section signed-in-card">
          <h2>Welcome back</h2>
          <p>You are signed in as {user.email} and can access all pages.</p>
          <Link className="button" to="/explorer">Open the Explorer</Link>
        </section>
      ) : (
        <AuthForm />
      )}
    </>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <p className="loading" role="status">Checking your login…</p>
  }

  if (!user && !auth.currentUser) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  const { pathname } = useLocation()

  return (
    <div className={pathname === '/' ? undefined : 'project-pages'}>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explorer" element={<ProtectedRoute><Explorer /></ProtectedRoute>} />
          <Route path="/basics" element={<ProtectedRoute><Basics /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <p>© 2026 Murodjon Abduganiev</p>
        <p>Outdoor Survival Skills</p>
      </footer>
    </div>
  )
}

export default App
