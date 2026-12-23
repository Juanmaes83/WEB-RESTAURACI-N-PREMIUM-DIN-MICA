// Preview. PostgreSQL verifica al propietario en cada escritura.
/* Dormido (Muse 23/12 14:05): el panel solo se monta si el servidor lo enciende
   (EQUIPO_TEST y nunca en Producción). Ante cualquier duda, no se monta. */
export async function enabled({projectId,fetchImpl=fetch}){
  try{
    const r=await fetchImpl('/api/quotes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'equipo-status',restaurantId:projectId})});
    const d=await r.json().catch(()=>({}));return r.ok&&d.ok===true&&d.enabled===true;
  }catch{return false}
}
export function mount(panel,{request,table,projectId,owner}) {
  if (!owner || !projectId || panel.querySelector('[data-team]')) return;
  const box=document.createElement('details');
  box.dataset.team='';
  box.style.cssText='max-width:100%;overflow-wrap:anywhere;flex-basis:100%;padding:12px 0';
  box.innerHTML=`<summary>Equipo y permisos</summary>
    <p>Comprueba el identificador de la cuenta antes de dar acceso a la carta y sus fotos privadas.</p>
    <label>ID de usuario <input autocomplete="off" placeholder="UUID de la cuenta"></label>
    <label>Permiso <select>
      <option value="editor">Editar sin publicar</option>
      <option value="publisher">Publicar sin editar</option>
      <option value="editor_publisher">Editar y publicar</option>
    </select></label>
    <button type="button" disabled>Asignar permiso</button>
    <p role="status"></p><ul></ul>
    <button type="button">Actualizar</button>
    <h4>Últimas 20 revisiones</h4><ol></ol>`;
  for(const label of box.querySelectorAll('label'))label.style.cssText='display:grid;gap:4px;margin:12px 0';
  for(const control of box.querySelectorAll('input,select,button'))control.style.cssText='font:inherit;min-height:44px;max-width:100%;box-sizing:border-box;padding:6px;border-radius:6px';
  panel.append(box);
  const input=box.querySelector('input'), select=box.querySelector('select');
  const [save,reload]=box.querySelectorAll('button'), status=box.querySelector('[role=status]');
  const list=box.querySelector('ul'), history=box.querySelector('ol');
  let busy=false, ready=false;
  function lock(value){
    busy=value;
    for(const node of box.querySelectorAll('input,select,button'))node.disabled=value;
    save.disabled=value||!ready;
  }
  async function refresh(message=''){
    if(busy)return;
    lock(true);
    ready=false;
    list.replaceChildren();
    history.replaceChildren();
    status.textContent='Consultando permisos…';
    try{
      const filter='project_id=eq.'+encodeURIComponent(projectId);
      const [members,changes]=await Promise.all([
        request(table('restaurant_project_members',filter+'&select=user_id,role&order=added_at.desc')),
        request(table('restaurant_revision_log',filter+'&select=actor_id,version,changed_at,menu_changed,modules_changed&order=version.desc&limit=20'))
      ]);
      for(const row of members){
        const li=document.createElement('li'), remove=document.createElement('button');
        li.textContent=row.user_id+' · '+Array.from(select.options).find(o=>o.value===row.role)?.text+' ';
        remove.style.cssText=save.style.cssText;
        remove.type='button';
        remove.textContent='Retirar acceso';
        remove.onclick=()=>change(row.user_id,null);
        li.append(remove);
        list.append(li);
      }
      for(const row of changes){
        const li=document.createElement('li');
        li.textContent='v'+row.version+' · '+new Date(row.changed_at).toLocaleString('es-ES')+' · '+(row.actor_id||'Sistema')+' · '+[row.menu_changed?'Carta':'',row.modules_changed?'Módulos':''].filter(Boolean).join(' / ');
        history.append(li);
      }
      ready=true;
      status.textContent=message||('Miembros adicionales · '+members.length);
    }catch{status.textContent='No se pudieron consultar los permisos. Comprueba el acceso y actualiza.'}
    finally{lock(false)}
  }
  async function change(id,role){
    if(busy||!ready)return;
    if(!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)||id.toLowerCase()===owner.toLowerCase()){
      status.textContent='Indica el UUID de otra cuenta.';return;
    }
    const action=role?select.selectedOptions[0].text:'Retirar acceso';
    if(!window.confirm(action+' · '+id+'\n¿Confirmas el cambio en este restaurante?'))return;
    lock(true);
    try{
      await request('/rest/v1/rpc/restaurant_set_project_member',{method:'POST',body:{target_id:projectId,target_user_id:id,target_role:role}});
      input.value='';
    }catch{
      ready=false;
      status.textContent='Cambio sin confirmar. Actualiza antes de volver a intentarlo.';
      return;
    }finally{lock(false)}
    await refresh('Permisos actualizados.');
  }
  save.onclick=()=>change(input.value.trim(),select.value);
  reload.onclick=()=>refresh();
  box.ontoggle=()=>{if(box.open)refresh()};
}
