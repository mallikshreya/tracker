import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    origin: 'https://youruniquefinance123.loca.lt', // 👈 Set the public tunnel URL here
  },
})
