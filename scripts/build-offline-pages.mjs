import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { createHash } from 'node:crypto'
if (!process.argv[2]) throw new Error('Pass the isolated static build directory (not docs/)')
const root = resolve(process.argv[2])
if (root === resolve('docs')) throw new Error('Use the isolated static build directory to avoid caching documentation')
async function walk(dir) {
  const entries = await readdir(dir,{withFileTypes:true})
  const paths = await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))
  return paths.flat()
}
const files = (await walk(root)).filter(p=>!['sw.js','.nojekyll'].includes(relative(root,p))&&!p.endsWith('.map')).sort()
const hash = createHash('sha256')
for (const file of files) hash.update(relative(root,file)).update(await readFile(file))
const cache = 'tc-offline-'+hash.digest('hex').slice(0,20)
const manifest = files.map(p=>'./'+relative(root,p).replaceAll('\\','/'))
await writeFile(join(root,'sw.js'),`const PREFIX = 'tc-offline:' + self.registration.scope + ':';\nconst CACHE = PREFIX + ${JSON.stringify(cache)}, ASSETS = ${JSON.stringify(manifest)};
self.addEventListener('install', event => event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS)})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener('fetch', event => {
  const url=new URL(event.request.url), scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);
    if(event.request.mode==='navigate')return await cache.match('./index.html')||Response.error();
    return await cache.match(event.request,{ignoreSearch:false})||Response.error();
  })());
});`)
await writeFile(join(root,'.nojekyll'),'')
console.log('Offline assets:',files.length)
