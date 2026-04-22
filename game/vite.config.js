import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import fs from 'fs'

export default defineConfig({
  plugins: [
    vue(),
    // Serve `assets/icons` directory under /app-icons/ in dev mode
    {
      name: 'icons-dev-server',
      configureServer(server) {
        server.middlewares.use('/app-icons/', (req, res, next) => {
          const fileName = decodeURIComponent(req.url.replace(/^\//, ''))
          const filePath = resolve(__dirname, 'assets', 'icons', fileName)
          if (fs.existsSync(filePath)) {
            res.setHeader('Content-Type', 'image/jpeg')
            res.setHeader('Cache-Control', 'public, max-age=86400')
            fs.createReadStream(filePath).pipe(res)
          } else {
            next()
          }
        })
      },
    },
  ],
  base: './',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
