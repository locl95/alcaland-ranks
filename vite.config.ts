import { defineConfig, Plugin } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'
import wowheadItem from './netlify/edge-functions/wowhead-item'

/** Serves /wowhead-item with the Netlify edge function, so dev answers like production. */
const wowheadItemInDev = (): Plugin => ({
  name: 'wowhead-item',
  configureServer(server) {
    server.middlewares.use('/wowhead-item', async (req, res) => {
      const response = await wowheadItem(new Request(new URL(req.originalUrl ?? '', 'http://localhost')))
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    })
  },
})

export default defineConfig({
  plugins: [react(), wowheadItemInDev()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // Wowhead's CDN refuses requests that carry a foreign origin.
      '/modelviewer': {
        target: 'https://wow.zamimg.com',
        changeOrigin: true,
        configure: (proxy) =>
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.removeHeader('origin');
            proxyReq.removeHeader('referer');
          }),
      },
    },
  },
})
