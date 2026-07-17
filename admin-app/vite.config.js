import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // админка живёт по пути /admin/ от корня сайта StudyMe
  base: '/admin/',
  plugins: [react()],
  build: {
    // собираем прямо в папку admin/ корня репо — деплоится как статика вместе с лендингом
    outDir: '../admin',
    emptyOutDir: true,
  },
})
