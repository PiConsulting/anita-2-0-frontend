import { defineConfig, type Plugin, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import packageJson from './package.json'

const SUBPATHS = ['/anita', '/anita2', '/anitaia']

const attachSubpathMiddleware = (middlewares: ViteDevServer['middlewares']) => {
  middlewares.use((req, res, next) => {
    const rawUrl = req.url ?? '/'
    const queryIndex = rawUrl.indexOf('?')
    const pathname = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl
    const search = queryIndex >= 0 ? rawUrl.slice(queryIndex) : ''

    if (SUBPATHS.includes(pathname)) {
      res.statusCode = 301
      res.setHeader('Location', `${pathname}/${search}`)
      res.end()
      return
    }

    const matchedPrefix = SUBPATHS.find((prefix) => pathname.startsWith(`${prefix}/`))
    if (matchedPrefix) {
      req.url = `${pathname.slice(matchedPrefix.length)}${search}` || '/'
    }

    next()
  })
}

const anitaSubpathMiddleware = (): Plugin => ({
  name: 'anita-subpath-middleware',
  configureServer(server) {
    attachSubpathMiddleware(server.middlewares)
  },
  configurePreviewServer(server) {
    attachSubpathMiddleware(server.middlewares)
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(packageJson.version),
  },
  plugins: [
    react(),
    tailwindcss(),
    anitaSubpathMiddleware(),
  ],
})

