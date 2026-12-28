/* خدمة العمل من غير نت لبرنامج الكاشير — الإصدار 4 */
var CACHE='mh-pos-v4';
var CORE=['./latest.html','./version.json','./manifest.json','./icon-192.png','./icon-512.png'];
/* الملفات دي لازم تتجاب من الشبكة كل مرة عشان التحديث يوصل لوحده */
function fresh(u){return /\/version\.json$/.test(u.pathname)||/\/latest\.html$/.test(u.pathname)}
function put(req,r){if(r&&r.status===200&&r.type!=='opaque'){var cp=r.clone();caches.open(CACHE).then(function(c){c.put(req,cp)}).catch(function(){})}return r}
function fromCache(req){
  return caches.match(req,{ignoreSearch:true}).then(function(m){
    if(m)return m;
    if(req.mode==='navigate')return caches.match('./latest.html',{ignoreSearch:true}).then(function(m2){return m2||new Response('',{status:504,statusText:'offline'})});
    return new Response('',{status:504,statusText:'offline'});
  });
}
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(CORE.map(function(u){return c.add(new Request(u,{cache:'no-store'})).catch(function(){})}));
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
  /* صفحات البرنامج (posNN.html) و version.json و latest.html: الشبكة الأول، والكاش لو النت واقف أو بطيء */
  var page=/\.html$/.test(u.pathname)||req.mode==='navigate';
  if(page||fresh(u)){
    e.respondWith(
      Promise.race([
        fetch(req,{cache:'no-store'}).then(function(r){return put(req,r)}),
        new Promise(function(res){setTimeout(function(){res(null)},3500)})
      ]).then(function(r){
        if(r)return r;
        return fromCache(req).then(function(m){return m});
      }).catch(function(){return fromCache(req)})
    );
    return;
  }
  e.respondWith(
    fetch(req).then(function(r){return put(req,r)}).catch(function(){return fromCache(req)})
  );
});
