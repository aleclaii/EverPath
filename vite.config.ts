import {defineConfig} from 'vite'

export default defineConfig({
  // Relative asset URLs, so the built site works from any folder on any static host.
  base: './',
  server: {host: '127.0.0.1', port: 5173, strictPort: true},
  preview: {host: '127.0.0.1', port: 4173, strictPort: true},
  build: {
    rolldownOptions: {
      // lucide-react marks its modules "use client", which only matters to server-rendering frameworks.
      onwarn(warning, warn) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
})
