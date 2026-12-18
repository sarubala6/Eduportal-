import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { spawn } from 'child_process'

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

function backendServerPlugin() {
  let started = false;
  return {
    name: 'backend-server-plugin',
    configureServer() {
      if (!started) {
        started = true;
        console.log('🚀 Auto-starting EduPortal API Gateway Server on port 8080...');
        const proc = spawn('node', ['server.js'], { stdio: 'inherit', shell: true });
        process.on('exit', () => proc.kill());
      }
    }
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    backendServerPlugin(),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  },
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
