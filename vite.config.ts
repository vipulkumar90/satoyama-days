import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { cloudflare } from "@cloudflare/vite-plugin";

// https://vite.dev/config/
export default defineConfig({
  base: './', // relative asset paths: works at a domain root, a subpath, and inside OpenGame Studio
  plugins: [react(), cloudflare()],
})
