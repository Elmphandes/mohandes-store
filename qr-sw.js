var V="mh-qr-v1",S=["./qr.html","./qr-sw.js"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(S.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
 var r=e.request;if(r.method!=="GET")return;
 var u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(h){
   if(h)return h;
   return fetch(r).then(function(n){if(n&&n.ok){var c=n.clone();caches.open(V).then(function(x){x.put(r,c)})}return n})
     .catch(function(){return caches.match("./qr.html")});
 }));
});
