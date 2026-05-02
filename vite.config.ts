import { defineConfig, loadEnv } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      figmaAssetResolver(),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    assetsInclude: ['**/*.svg', '**/*.csv'],
    server: {
      proxy: {
        '/api/naver': {
          target: 'https://openapi.naver.com',
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\/api\/naver/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const id = env.NAVER_CLIENT_ID?.trim()
              const secret = env.NAVER_CLIENT_SECRET?.trim()
              const ascii = /^[\x21-\x7E]+$/
              if (id && ascii.test(id)) proxyReq.setHeader('X-Naver-Client-Id', id)
              if (secret && ascii.test(secret))
                proxyReq.setHeader('X-Naver-Client-Secret', secret)
            })
          },
        },
      },
    },
  }
})
