/* Service worker mínimo: solo notificaciones del seguimiento del pedido (FS13). No guarda caché ni datos. */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch{d={title:'Tu pedido',body:e.data?.text?.()||''}}
  e.waitUntil(self.registration.showNotification(d.title||'Tu pedido',{body:d.body||'',tag:d.tag||'pedido',renotify:true,data:{url:d.url||'/'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL(e.notification.data?.url||'/',self.location.origin).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list)if(c.url.split('#')[0]===url.split('#')[0])return c.focus();
    return clients.openWindow(url);
  }));
});
