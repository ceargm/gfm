import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createChatHandler } from './api/chat.js'
import { createContactHandler } from './api/contact.js'

function portfolioApiPlugin(environment) {
  const chatHandler = createChatHandler(environment.GEMINI_API_KEY)
  const contactHandler = createContactHandler({
    apiKey: environment.RESEND_API_KEY,
    from: environment.CONTACT_FROM_EMAIL,
  })

  return {
    name: 'portfolio-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', (request, response, next) => {
        if (request.method !== 'POST') return next()
        return chatHandler(request, response)
      })
      server.middlewares.use('/api/contact', (request, response, next) => {
        if (request.method !== 'POST') return next()
        return contactHandler(request, response)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), portfolioApiPlugin(environment)],
  }
})
