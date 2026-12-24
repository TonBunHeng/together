import { existsSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Vercel runs /api in production. This runs the same file under `npm run dev`. */
const localApi = () => ({
  name: 'local-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/api/wish', async (req, res, next) => {
      if (req.method !== 'POST') return next()
      try {
        // Read every time, so changes to the file work without a restart
        if (existsSync('.env.local')) Object.assign(process.env, parseEnv(readFileSync('.env.local', 'utf8')))

        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const { POST } = await server.ssrLoadModule('/api/wish.js')
        const response = await POST(
          new Request('http://localhost/api/wish', { method: 'POST', body: Buffer.concat(chunks) })
        )
        res.statusCode = response.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await response.text())
      } catch (err) {
        next(err)
      }
    })
  },
})

export default defineConfig({
  plugins: [react(), localApi()],
})
