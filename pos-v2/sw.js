/* قاتل الـservice worker القديم: بيمسح الكاش وبيشيل نفسه — عشان البرنامج يجيب النسخة الجديدة من النت */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var ks = await caches.keys();
      for (var i = 0; i < ks.length; i++) { try { await caches.delete(ks[i]); } catch (e1) {} }
    } catch (e2) {}
    try { await self.registration.unregister(); } catch (e3) {}
    try {
      var cl = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (var j = 0; j < cl.length; j++) { try { cl[j].navigate(cl[j].url); } catch (e4) {} }
    } catch (e5) {}
  })());
});
self.addEventListener('fetch', function (e) { /* network only — مفيش كاش */ });
