var V="mh-v390",S=["./","index.html","style.css","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(S.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
var IMG=/\.(svg|jpe?g|png|webp|gif|avif|ico|woff2?)(\?|$)/i;
self.addEventListener("fetch",function(e){
 var r=e.request;
 if(r.method!=="GET")return;
 var u=new URL(r.url);
 if(u.origin!==location.origin)return;
 if(/\/cashier\.html$/i.test(u.pathname)){e.respondWith(fetch(r,{cache:"no-store"}).then(function(n){var c=n.clone();caches.open(V).then(function(x){x.put("cashier.html",c)});return n}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("cashier.html")})}));return;}
 var acc=r.headers.get("accept")||"";
 if(r.mode==="navigate"||acc.indexOf("text/html")>=0){
  e.respondWith(fetch(r,{cache:"no-store"}).then(function(n){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)});return n}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("index.html")})}));
  return;
 }
 if(IMG.test(u.pathname)){
  e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(n){if(n&&n.ok){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)})}return n})}));
  return;
 }
 e.respondWith(fetch(r).then(function(n){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)});return n}).catch(function(){return caches.match(r)}));
});
