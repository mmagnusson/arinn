import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Lists every built file, so the service worker can keep the whole app offline.
const offline = (): Plugin => ({
  name: 'offline-list',
  generateBundle(_, bundle) {
    const files = ['./', ...Object.keys(bundle).filter(f => !f.endsWith('.map') && f !== 'index.html')]
    const tag = String(files.length) + '-' + Date.now().toString(36)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const C='arinn-${tag}',F=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{for(let i=0;i<F.length;i+=20)await c.addAll(F.slice(i,i+20))}).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then(r=>r||fetch(e.request)))})` })
  },
})

export default defineConfig({
  base: './',
  plugins: [react(), offline(), { name: 'plain-tags', enforce: 'post', transformIndexHtml: h => h.replace(/ crossorigin(?=[ >])/g, '') }],
  build: {
    assetsInlineLimit: 0,
    modulePreload: false,
    rollupOptions: {
      output: {
        entryFileNames: 'app.js', chunkFileNames: '[name].js',
        assetFileNames: a => /\.mp3$/.test(a.names?.[0] ?? '') ? (/\/steinn\//.test(a.originalFileNames?.[0] ?? '') ? 'audio/man/[name][extname]' : 'audio/[name][extname]') : 'assets/[name][extname]',
      },
    },
  },
})
