import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

/**
 * Writes sw.js, the worker that keeps the whole planner on the device.
 * Every build gets its own cache. The old one serves the open planner until the reader chooses the new edition.
 */
export function offline(shell: string[]): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const hash = createHash('sha256');
      const files = Object.keys(bundle).filter((f) => f !== 'index.html' && !f.endsWith('.woff')).sort();
      for (const f of files) { const x = bundle[f]!; hash.update(f).update(x.type === 'chunk' ? x.code : x.source); }
      const page = bundle['index.html'];
      if (page?.type === 'asset') hash.update(page.source);
      const source = worker.replace('__ID__', hash.digest('hex').slice(0, 10)).replace('__SHELL__', JSON.stringify(['./', ...shell])).replace('__FILES__', JSON.stringify(files));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// ignoreVary: hosts add their own Vary headers, and the copies must be found all the same.
// './' and not './index.html': some hosts redirect the second to the first, and a redirected answer cannot open a page.
const worker = `const MINE = 'edit2027 ' + self.registration.scope + ' ';
const CACHE = MINE + '__ID__';
const SHELL = __SHELL__;
const FILES = __FILES__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...SHELL.map((f) => new Request(f, { cache: 'reload' })), ...FILES]))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith(MINE) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'open-new-edition') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const page = url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html';
  if (e.request.mode === 'navigate' && !page) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(page ? './' : e.request, { ignoreSearch: true, ignoreVary: true })).then((hit) => hit || fetch(e.request)));
});
`;
