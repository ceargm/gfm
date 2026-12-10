import { portfolioData } from '../src/data/portfolioData.js'
import { readJsonBody, sendJson } from './shared.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function createContactHandler({
  apiKey = process.env.RESEND_API_KEY,
  from = process.env.CONTACT_FROM_EMAIL,
} = {}) {
  return async function handleContact(request, response) {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      return sendJson(response, 405, { error: 'Use POST to send a contact message.' })
    }

    if (!apiKey || !from) {
      return sendJson(response, 503, {
        error: 'Email is not configured yet. Add RESEND_API_KEY and CONTACT_FROM_EMAIL to the server environment.',
      })
    }

    let body
    try {
      body = await readJsonBody(request)
    } catch (error) {
      const tooLarge = error instanceof RangeError
      return sendJson(response, tooLarge ? 413 : 400, {
        error: tooLarge ? 'Your message is too long.' : 'The contact request must contain valid JSON.',
      })
    }

    if (typeof body?.website === 'string' && body.website.trim()) {
      return sendJson(response, 400, { error: 'This submission could not be verified.' })
    }

    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    const message = typeof body?.message === 'string' ? body.message.trim() : ''

    if (name.length < 2 || name.length > 120) {
      return sendJson(response, 400, { error: 'Enter a name between 2 and 120 characters.' })
    }
    if (email.length > 254 || !emailPattern.test(email)) {
      return sendJson(response, 400, { error: 'Enter a valid email address so Grace can reply.' })
    }
    if (message.length < 10 || message.length > 5_000) {
      return sendJson(response, 400, { error: 'Enter a message between 10 and 5,000 characters.' })
    }

    try {
      const upstream = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [portfolioData.email],
          reply_to: email,
          subject: 'New message from your portfolio',
          text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
        signal: AbortSignal.timeout(20_000),
      })

      if (!upstream.ok) {
        console.error(`Resend API returned HTTP ${upstream.status}.`)
        let errorMessage = 'The email service could not send your message. Please try again later.'

        if (upstream.status === 401 || upstream.status === 403) {
          errorMessage = 'The email service rejected its API key or sender address. Please check the server email settings.'
        } else if (upstream.status === 429) {
          errorMessage = 'The email service is temporarily rate-limited. Please try again later.'
        }

        return sendJson(response, 502, { error: errorMessage })
      }

      return sendJson(response, 200, { message: 'Your message was sent. Thanks for reaching out!' })
    } catch (error) {
      console.error('Contact email request failed.', error instanceof Error ? error.message : 'Unknown error.')
      return sendJson(response, 502, {
        error: 'Could not reach the email service. Please try again later.',
      })
    }
  }
}

export default createContactHandler()
