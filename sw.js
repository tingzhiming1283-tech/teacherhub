// Teacher Hub 离线缓存。更新 index.html 后，把版本号加一。
const VER='teacherhub-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
const HOSTS=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(VER);await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));await Promise.allSettled(LIBS.map(u=>c.add(u)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('teacherhub-')&&k!==VER)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url),own=url.origin===location.origin;if(!own&&!HOSTS.includes(url.hostname))return;
e.respondWith((async()=>{const c=await caches.open(VER),hit=await c.match(req,{ignoreSearch:own,ignoreVary:true});
// 自己的文件：先给缓存（断网或网络很慢也能马上打开），同时在后台更新，下次打开生效
const net=()=>fetch(own?req:new Request(req.url,{mode:'cors',credentials:'omit'})).then(r=>{if(r.ok)c.put(req,r.clone());return r});
if(hit){if(own)e.waitUntil(net().catch(()=>{}));return hit}
try{return await net()}catch(err){if(req.mode==='navigate'){const home=await c.match('./index.html');if(home)return home}return Response.error()}})())});
