import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { auth } from '../firebase'

function getErrorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Incorrect email or password. Please try again.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Your password must be at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'auth/operation-not-allowed': 'Email and password sign-in is disabled for this Firebase project. Enable it in Firebase Authentication settings.',
    'auth/admin-restricted-operation': 'Account creation is restricted in this Firebase project. Check Firebase Authentication settings.',
    'auth/unauthorized-domain': 'This website domain is not authorized in Firebase Authentication settings.',
    'auth/app-not-authorized': 'This app is not authorized to use the Firebase project. Check the Firebase configuration.',
    'auth/invalid-api-key': 'The Firebase API key is invalid. Check the Firebase configuration.',
  }

  return messages[error.code] || `Firebase error: ${error.code || error.message || 'unknown error'}.`
}

function AuthForm() {
  const [isSigningUp, setIsSigningUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setIsError(false)

    try {
      if (isSigningUp) {
        await createUserWithEmailAndPassword(auth, email.trim(), password)
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      }

      navigate('/explorer')
    } catch (error) {
      setMessage(getErrorMessage(error))
      setIsError(true)
    } finally {
      setBusy(false)
    }
  }

  async function handlePasswordReset() {
    setMessage('')
    setIsError(false)

    if (!email.trim()) {
      setMessage('Enter your email address first.')
      setIsError(true)
      return
    }

    setBusy(true)

    try {
      await sendPasswordResetEmail(auth, email.trim())
      setMessage('If an account exists for this email, a reset link will be sent.')
    } catch (error) {
      setMessage(getErrorMessage(error))
      setIsError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="account-section">
      <h2>{isSigningUp ? 'Create an Account' : 'Log In'}</h2>
      <p>Sign in or create an account to access the survival skills.</p>

      <form onSubmit={handleSubmit} aria-busy={busy}>
        <label htmlFor="auth-email">Email</label>
        <input
          id="auth-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <label htmlFor="auth-password">Password</label>
        <input
          id="auth-password"
          type="password"
          autoComplete={isSigningUp ? 'new-password' : 'current-password'}
          minLength="6"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : isSigningUp ? 'Sign Up' : 'Log In'}
        </button>
      </form>

      {!isSigningUp && (
        <button
          className="text-button"
          type="button"
          onClick={handlePasswordReset}
          disabled={busy}
        >
          Forgot Password?
        </button>
      )}

      <p className="form-switch">
        {isSigningUp ? 'Already have an account?' : 'New here?'}{' '}
        <button
          className="text-button"
          type="button"
          onClick={() => {
            setIsSigningUp(!isSigningUp)
            setMessage('')
          }}
          disabled={busy}
        >
          {isSigningUp ? 'Log in' : 'Create an account'}
        </button>
      </p>

      {message && (
        <p className={isError ? 'error' : 'success'} role={isError ? 'alert' : 'status'}>
          {message}
        </p>
      )}
      {busy && <p className="loading" role="status">Working with Firebase…</p>}
    </section>
  )
}

export default AuthForm
