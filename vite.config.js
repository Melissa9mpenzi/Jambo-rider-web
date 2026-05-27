import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { writeFileSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

function swEnvPlugin() {
  let env = {}

  return {
    name: 'sw-env-plugin',
    configResolved(config) {
      env = config.env
    },
    buildStart() {
      const swTemplate = readFileSync(
        resolve(__dirname, 'public/firebase-messaging-sw.js'),
        'utf-8',
      )
      const swProcessed = swTemplate
        .replace(/__VITE_SW_API_KEY__/g, env.VITE_FIREBASE_API_KEY ?? '')
        .replace(/__VITE_SW_AUTH_DOMAIN__/g, env.VITE_FIREBASE_AUTH_DOMAIN ?? '')
        .replace(/__VITE_SW_PROJECT_ID__/g, env.VITE_FIREBASE_PROJECT_ID ?? '')
        .replace(/__VITE_SW_STORAGE_BUCKET__/g, env.VITE_FIREBASE_STORAGE_BUCKET ?? '')
        .replace(
          /__VITE_SW_MESSAGING_SENDER_ID__/g,
          env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
        )
        .replace(/__VITE_SW_APP_ID__/g, env.VITE_FIREBASE_APP_ID ?? '')

      writeFileSync(
        resolve(__dirname, 'public/firebase-messaging-sw.processed.js'),
        swProcessed,
      )
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue(), swEnvPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    server: {
      port: 5175,
      proxy: {
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:8000',
          changeOrigin: true,
        },
      },
    },
  }
})
