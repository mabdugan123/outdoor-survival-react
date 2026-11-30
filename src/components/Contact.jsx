import { useState } from 'react'
import { push, ref, serverTimestamp } from 'firebase/database'
import { useAuth } from '../useAuth.js'
import { database } from '../firebase'

const emptyForm = { name: '', email: '', topic: 'general', message: '' }

function Contact() {
  const { user } = useAuth()
  const [form, setForm] = useState(() => ({ ...emptyForm, email: user?.email || '' }))
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [isError, setIsError] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setStatus('Sending your message…')
    setIsError(false)

    try {
      if (!user) throw new Error('Please log in before sending a message.')

      await push(ref(database, `messages/${user.uid}`), {
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        message: form.message.trim(),
        createdAt: serverTimestamp(),
      })

      setForm(emptyForm)
      setStatus('Message saved. We received it!')
    } catch (error) {
      setStatus(error.message?.includes('PERMISSION_DENIED')
        ? 'We could not save your message. Please log in again and retry.'
        : error.message || 'Could not send your message. Please try again.')
      setIsError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <section className="page-heading">
        <h1>Contact Us</h1>
        <p>Have a question or suggestion? Send us a message using the form below.</p>
      </section>

      <section className="contact-box">
        <h2>Send a Message</h2>
        <p>Your message is saved to your account. All fields are required.</p>

        <form onSubmit={handleSubmit} aria-busy={busy}>
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength="80"
            required
            value={form.name}
            onChange={handleChange}
          />

          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={handleChange}
          />

          <label htmlFor="contact-topic">Topic</label>
          <select id="contact-topic" name="topic" value={form.topic} onChange={handleChange}>
            <option value="general">General Question</option>
            <option value="fire">Fire</option>
            <option value="shelter">Shelter</option>
            <option value="water">Water</option>
            <option value="navigation">Navigation</option>
            <option value="feedback">Website Feedback</option>
          </select>

          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            rows="6"
            maxLength="2000"
            required
            value={form.message}
            onChange={handleChange}
          />

          <button type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send Message'}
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

export default Contact
