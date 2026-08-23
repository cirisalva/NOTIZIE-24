const CACHE='notizie-italia-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request)
        .then(r=>{
          const copy=r.clone();
          caches.open(CACHE).then(c=>c.put('./index.html',copy));
          return r;
        })
        .catch(()=>caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const url=(event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
      for(const client of list){
        if('focus' in client) return client.focus();
      }
      if(clients.openWindow) return clients.openWindow(url);
    })
  );
});

self.addEventListener('push',event=>{
  let data={title:'📰 Notizie Italia',body:'Nuova notizia importante',url:'./'};
  try{
    if(event.data) data={...data,...event.data.json()};
  }catch{
    if(event.data) data.body=event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title,{
      body:data.body,
      icon:'./icon-192.png',
      badge:'./icon-192.png',
      tag:data.tag || 'notizie-italia',
      data:{url:data.url || './'}
    })
  );
});
