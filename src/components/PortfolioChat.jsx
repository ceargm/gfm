import { Cat, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { portfolioData as data } from '../data/portfolioData'

const assistantName = 'Mochi'

const welcomeMessage = {
  role: 'model',
  text: 'Hi, I’m Mochi, Grace’s AI portfolio companion, inspired by her beloved grey Persian cat. Ask me about Grace’s projects, skills, or OJT interests.',
}

const suggestions = [
  'What technologies do you work with?',
  'What projects have you worked on?',
]

export default function PortfolioChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([welcomeMessage])
  const [draft, setDraft] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef(null)
  const endOfMessagesRef = useRef(null)

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading])

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  async function sendMessage(text = draft) {
    const trimmedText = text.trim()
    if (!trimmedText || isLoading) return

    const nextMessages = [...messages, { role: 'user', text: trimmedText }]
    setMessages(nextMessages)
    setDraft('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .slice(1)
            .filter((message) => message.role === 'user' || message.role === 'model')
            .slice(-12),
        }),
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'The assistant could not reply. Please try again.')
      }
      if (typeof result.reply !== 'string' || !result.reply.trim()) {
        throw new Error('The assistant returned an empty reply. Please try again.')
      }

      setMessages([...nextMessages, { role: 'model', text: result.reply }])
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'Could not reach the assistant. Check your connection and try again.'
      setMessages([...nextMessages, { role: 'error', text: message }])
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage()
  }

  return (
    <div className="chat-widget">
      {isOpen && (
        <section className="chat-panel" id="portfolio-chat" aria-label={`Chat with ${assistantName}, ${data.name}'s AI portfolio assistant`}>
          <header className="chat-header">
            <div className="chat-avatar"><Cat size={19} aria-hidden="true" /></div>
            <div className="chat-title">
              <strong>{assistantName}</strong>
              <span><i /> AI-powered portfolio chat</span>
            </div>
            <button className="chat-close" type="button" onClick={() => setIsOpen(false)} aria-label="Close chat">
              <X size={18} />
            </button>
          </header>

          <div className="chat-messages" aria-live="polite" aria-relevant="additions text">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'model' && <span className="message-icon"><Sparkles size={13} aria-hidden="true" /></span>}
                <div className="message-content">
                  {message.role === 'model' && <span className="message-author">{assistantName}</span>}
                  <p>{message.text}</p>
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="chat-suggestions">
                {suggestions.map((suggestion) => (
                  <button type="button" key={suggestion} onClick={() => sendMessage(suggestion)}>
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {isLoading && (
              <div className="chat-message model typing" aria-label="Assistant is responding">
                <span className="message-icon"><Sparkles size={13} aria-hidden="true" /></span>
                <div className="message-content">
                  <span className="message-author">{assistantName}</span>
                  <p><i /><i /><i /></p>
                </div>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          <form className="chat-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Message me..."
              maxLength={1200}
              aria-label={`Message ${assistantName}'s AI portfolio chat`}
              disabled={isLoading}
            />
            <button type="submit" disabled={!draft.trim() || isLoading} aria-label="Send message">
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
          <p className="chat-footnote">AI-generated answers may be inaccurate.</p>
        </section>
      )}

      <button
        className={`chat-launcher${isOpen ? ' active' : ''}`}
        type="button"
        aria-label={isOpen ? `Close chat with ${assistantName}` : `Open chat with ${assistantName}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'portfolio-chat' : undefined}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X size={21} /> : <MessageCircle size={21} />}
        {!isOpen && <span>Chat with {assistantName}</span>}
      </button>
    </div>
  )
}
