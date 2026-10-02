import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      vue: 'vue/dist/vue.esm-bundler.js'
    }
  },
  server: {
    port: 8081,
    open: true
  }
});

// export default defineConfig({
//   plugins: [
//     vue(),
//     vueDevTools(),
//   ],
//   server: {
//     host: '0.0.0.0', // Разрешить доступ из локальной сети
//     port: 5173,      // Порт, который использует Vite
//   },
//   resolve: {
//     alias: {
//       '@': fileURLToPath(new URL('./src', import.meta.url)),
//     },
//   },
// })
