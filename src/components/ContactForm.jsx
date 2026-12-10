import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const emptyForm = { name: '', email: '', message: '', website: '' }

export default function ContactForm({ prefillRequest }) {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const messageRef = useRef(null)

  useEffect(() => {
    if (!prefillRequest) return
    setForm((current) => ({ ...current, message: prefillRequest.message }))
    setStatus(null)
    messageRef.current?.focus()
  }, [prefillRequest])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (status) setStatus(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSending) return

    setIsSending(true)
    setStatus({ type: 'sending', message: 'Sending your message…' })

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Your message could not be sent. Please try again.')
      }

      setForm(emptyForm)
      setStatus({ type: 'success', message: result.message || 'Your message was sent. Thanks for reaching out!' })
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Could not reach the email service. Please try again later.'
      setStatus({ type: 'error', message })
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="contact-form-wrap">
      <h3>Send me a message</h3>
      <p className="contact-form-note">Your message will be sent to my email. I’ll reply to the address you provide.</p>
      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="contact-field-row">
          <label>
            <span>Your name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={updateField}
              autoComplete="name"
              minLength={2}
              maxLength={120}
              placeholder="Jane Smith"
              required
            />
          </label>
          <label>
            <span>Your email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateField}
              autoComplete="email"
              maxLength={254}
              placeholder="jane@example.com"
              required
            />
          </label>
        </div>
        <label>
          <span>Message</span>
          <textarea
            ref={messageRef}
            name="message"
            value={form.message}
            onChange={updateField}
            minLength={10}
            maxLength={5000}
            placeholder="Write your message here..."
            rows={5}
            required
          />
        </label>
        <label className="contact-honeypot" aria-hidden="true">
          Leave this field empty
          <input
            type="text"
            name="website"
            value={form.website}
            onChange={updateField}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
        <div className="contact-form-footer">
          <button className="button button-primary" type="submit" disabled={isSending}>
            <Send size={15} aria-hidden="true" />
            {isSending ? 'Sending…' : 'Send message'}
          </button>
          {status && (
            <p className={`contact-feedback ${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>
              {status.message}
            </p>
          )}
        </div>
      </form>
    </div>
  )
}
