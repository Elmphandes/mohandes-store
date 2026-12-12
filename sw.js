var V="mh-v236",S=["./","index.html","style.css","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(S)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
var IMG=/\.(svg|jpe?g|png|webp|gif|avif|ico|woff2?)(\?|$)/i;
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
if(IMG.test(new URL(r.url).pathname)){e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(n){if(n&&n.ok){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)})}return n})}));return}
e.respondWith(fetch(r).then(function(n){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)});return n}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("index.html")})}))});
