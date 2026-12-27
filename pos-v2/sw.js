/* خدمة العمل من غير نت لبرنامج الكاشير */
var CACHE='mh-pos-v1';
var CORE=['./latest.html','./version.json','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){return k===CACHE?null:caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u;
  try{u=new URL(req.url)}catch(err){return}
  if(u.origin!==self.location.origin)return;
  e.respondWith(
    fetch(req).then(function(r){
      if(r&&r.status===200&&r.type!=='opaque'){
        var cp=r.clone();
        caches.open(CACHE).then(function(c){c.put(req,cp)}).catch(function(){});
      }
      return r;
    }).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(m){
        if(m)return m;
        if(req.mode==='navigate')return caches.match('./latest.html',{ignoreSearch:true});
        return new Response('',{status:504,statusText:'offline'});
      });
    })
  );
});
