import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // QuantumCyberSafe CBOM backend (FastAPI). Override with QuantumCyberSafe_API_TARGET=http://host:port
  const apiTarget = env.QuantumCyberSafe_API_TARGET || 'http://127.0.0.1:8000'
  // Same-origin proxy: the browser calls /api/... on the Vite server, so no CORS setup is needed.
  const proxy = {
    '/api': { target: apiTarget, changeOrigin: true },
    '/health': { target: apiTarget, changeOrigin: true },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
