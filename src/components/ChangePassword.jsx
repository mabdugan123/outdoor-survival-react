import { useState } from 'react'
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth'
import { useAuth } from '../useAuth.js'
import { auth } from '../firebase'

function ChangePassword() {
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setStatus('Changing your password…')
    setIsError(false)

    try {
      if (!user?.email) throw new Error('Please log in again before changing your password.')

      const credential = EmailAuthProvider.credential(user.email, currentPassword)
      await reauthenticateWithCredential(auth.currentUser, credential)
      await updatePassword(auth.currentUser, newPassword)

      setCurrentPassword('')
      setNewPassword('')
      setStatus('Your password was changed successfully.')
    } catch (error) {
      const messages = {
        'auth/invalid-credential': 'Your current password is incorrect.',
        'auth/weak-password': 'The new password must be at least 6 characters.',
        'auth/requires-recent-login': 'Please log out and log in again, then retry.',
        'auth/network-request-failed': 'Network error. Check your connection and try again.',
      }
      setStatus(messages[error.code] || error.message || 'Could not change the password.')
      setIsError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section className="page-heading">
        <h1>Change Password</h1>
        <p>Enter your current password and choose a new one.</p>
      </section>

      <section className="account-section">
        <form onSubmit={handleSubmit} aria-busy={busy}>
          <label htmlFor="current-password">Current password</label>
          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />

          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength="6"
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />

          <button type="submit" disabled={busy}>
            {busy ? 'Changing…' : 'Change Password'}
          </button>
        </form>

        {status && (
          <p className={isError ? 'error' : busy ? 'loading' : 'success'} role={isError ? 'alert' : 'status'}>
            {status}
          </p>
        )}
      </section>
    </>
  )
}

export default ChangePassword
