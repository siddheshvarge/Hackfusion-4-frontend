import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHash } from 'node:crypto'

function offlineShell() {
  return {
    name:'resolve-offline-shell',
    apply:'build',
    generateBundle(_, bundle) {
      const assets=['/',...Object.keys(bundle).filter(name=>name.startsWith('assets/')).map(name=>'/'+name)]
      const version=createHash('sha256').update(assets.join('|')).digest('hex').slice(0,12)
      this.emitFile({type:'asset',fileName:'sw.js',source:`
const CACHE = 'resolve-shell-${version}';
const ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('resolve-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('/', {ignoreVary:true})));
    return;
  }
  event.respondWith(caches.match(event.request.url, {ignoreVary:true}).then(cached => cached || fetch(event.request)));
});
`})
    },
  }
}
export default defineConfig({ plugins: [react(), tailwindcss(), offlineShell()] })
