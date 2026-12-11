import { readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Các file .js trong public/hoc-lieu chứa đáp án trắc nghiệm và chỉ server.js dùng,
// nên ghi rỗng trong dist để trang web tĩnh không phát ra cho học sinh.
// Không xóa hẳn: Render vẫn phát file của lần triển khai trước nếu bản mới thiếu file đó.
function blankAnswerFiles(): Plugin {
  let dir = ''
  return {
    name: 'blank-answer-files',
    apply: 'build',
    configResolved(config) {
      dir = resolve(config.root, config.build.outDir, 'hoc-lieu')
    },
    closeBundle() {
      for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
        if (file.endsWith('.js')) writeFileSync(resolve(dir, file), '')
      }
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_BACKEND_TARGET || 'http://localhost:5000'

  return {
    plugins: [react(), blankAnswerFiles()],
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
