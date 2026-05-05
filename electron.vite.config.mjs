import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: resolve('electron/main.js'),
        formats: ['cjs'],
        fileName: () => 'main.js'
      },
      rollupOptions: {
        external: ['better-sqlite3']
      }
    },
    resolve: {
      alias: {
        '@': resolve('src'),
        '@main': resolve('electron')
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      lib: {
        entry: resolve('electron/preload.js'),
        formats: ['cjs'],
        fileName: () => 'preload.js'
      }
    }
  },
  renderer: {
    root: resolve('.'),
    build: {
      rollupOptions: {
        input: {
          index: resolve('index.html')
        },
        external: ['canvas']
      }
    },
    resolve: {
      alias: {
        '@': resolve('src'),
        '@renderer': resolve('src')
      }
    },
    plugins: [react()],
    optimizeDeps: {
      include: ['fabric'],
      exclude: ['canvas']
    }
  }
})
