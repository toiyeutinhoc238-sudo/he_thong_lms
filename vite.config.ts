import { readdirSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Các file .js trong public/hoc-lieu chứa đáp án trắc nghiệm và chỉ server.js dùng,
// nên xóa khỏi dist để trang web tĩnh không phát ra cho học sinh.
function removeAnswerFiles(): Plugin {
  let dir = ''
  return {
    name: 'remove-answer-files',
    apply: 'build',
    configResolved(config) {
      dir = resolve(config.root, config.build.outDir, 'hoc-lieu')
    },
    closeBundle() {
      for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
        if (file.endsWith('.js')) unlinkSync(resolve(dir, file))
      }
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_BACKEND_TARGET || 'http://localhost:5000'

  return {
    plugins: [react(), removeAnswerFiles()],
    build: {
      chunkSizeWarningLimit: 550,
      rollupOptions: {
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-icons': ['lucide-react']
          }
        }
      }
    },
    server: {
      port: 3000,
      open: false,
      host: true,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          secure: false,
          ws: true
        }
      }
    }
  }
})
