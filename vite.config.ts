import { defineConfig } from 'vite'
import path from 'path'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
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
