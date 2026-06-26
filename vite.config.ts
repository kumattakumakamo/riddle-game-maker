import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  base: '/riddle-game-maker/',
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
