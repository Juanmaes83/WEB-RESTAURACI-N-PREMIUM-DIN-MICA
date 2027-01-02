import glob,re
def ed(f,*ps):
    s=open(f,encoding='utf8',newline='').read()
    for a,b in ps:
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s)
ed('studio-acciones-ficha.mjs',("prepararFicha({I,a,f,","prepararFicha({I,a,f,donde=f,"),("campo(f,'Quién la ve',enabled);","campo(donde,'Quién la ve',enabled);"),("toggle();f.append(fields);","toggle();donde.append(fields);"),("f.closest('form')||f","f"))
ed('studio-acciones.mjs',("f:editable?paso('Página para tus clientes'):f,","f,donde:paso('Página para tus clientes'),"),)
for f in glob.glob('studio-acciones*.mjs')+glob.glob('tests/acciones*.mjs'):
    s=open(f,encoding='utf8',newline='').read();o=s
    for a,b in [('la ficha pública','la página para tus clientes'),('La ficha pública','La página para tus clientes'),('ficha pública','página para tus clientes'),
      ('al menos una persona que siga en la sede','al menos una persona que siga en el local'),('Comprueba código, sede y vigencia en la carta publicada.','Revisa el cupón en tu carta publicada: código, local y fechas.'),
      ('No hay más equipo en esta sede.','No hay más equipo en este local.'),("'Activar en ensayo'","'Activar'"),("Una frase que no existe","")][:-1]:s=s.replace(a,b)
    if s!=o:open(f,'w',encoding='utf8',newline='').write(s);print(f)
ed('commerce/cupones-studio.mjs',
 ("'Porcentaje':'Percentage','Importe fijo en céntimos':'Fixed amount in cents',","'Porcentaje (%)':'Percentage (%)','Euros (€)':'Euros (€)','En':'In',"),
 ("'Descuento':'Discount','Valor entero según modalidad':'Whole number in the selected unit',","'Cuánto descuenta':'How much it takes off',"),
 ("'Compra mínima en céntimos':'Minimum subtotal in cents','Desde':'From','Hasta (incluido)':'Through (inclusive)',","'Pedido mínimo, en euros':'Minimum order, in euros','Desde el día':'From','Hasta el día, incluido':'Until, included',"),
 ("'Excluir identificadores de platos, separados por comas':'Exclude dish IDs, comma separated',","'Platos que no entran':'Dishes left out',"),
 ("'Usos totales (0 sin límite)':'Total uses (0 for unlimited)','Añadir al borrador de la web':'Add to website draft',","'Cuántas veces se puede usar en total. 0, sin límite':'How many times it can be used in all. 0, no limit','Crear el cupón':'Create the coupon',"),
 ("'Pendiente de publicar en la web.':'Pending website publication.'","'Cupón creado. Contará cuando publiques tu web.':'Coupon created. It will count once you publish your website.'"),
 ("'Usa de 3 a 24 letras, dígitos o guiones.':'Use 3 to 24 letters, digits or hyphens.'","'Escribe arriba el código: de 3 a 24 letras, números o guiones.':'Type the code above: 3 to 24 letters, numbers or hyphens.'"),
 ("'Revisa sede y fechas.':'Check location and dates.'","'Revisa el local y las fechas.':'Check the location and dates.'"),
 ("codigo:'Usa de 3 a 24 letras, dígitos o guiones.'","codigo:'Escribe arriba el código: de 3 a 24 letras, números o guiones.'"),
 ("fecha:'Revisa sede y fechas.'","fecha:'Revisa el local y las fechas.'"),
 ("details=el('details'),fields={};","details=el('details'),dentro=el('div',{className:'ar-list'}),fields={};"),
 ("details.append(label('summary','Crear cupón'));","details.append(label('summary','Crear cupón'),dentro);\n  pick.setAttribute('aria-label',I.t('Elegir cupón publicado'));"),
 ("    details.append(l);","    dentro.append(l);"),
 ("label('option','Porcentaje',{value:'percent'}),label('option','Importe fijo en céntimos',{value:'fixed'})","label('option','Porcentaje (%)',{value:'percent'}),label('option','Euros (€)',{value:'fixed'})"),
 ("  add('kind','Descuento',kind);\n  for(const [k,title,value] of [['value','Valor entero según modalidad',''],['minSubtotalMinor','Compra mínima en céntimos',0],['maxUses','Usos totales (0 sin límite)',0]])\n    add(k,title,el('input',{type:'number',value}));","  // Se escribe en euros, como en la carta; el cupón guarda céntimos.\n  for(const [k,title,value,step] of [['value','Cuánto descuenta','','any'],['minSubtotalMinor','Pedido mínimo, en euros',0,'any'],['maxUses','Cuántas veces se puede usar en total. 0, sin límite',0,1]]){\n    add(k,title,el('input',{type:'number',min:0,step,value}));\n    if(k==='value')add('kind','En',kind);\n  }"),
 ("add('from','Desde',","add('from','Desde el día',"),("add('until','Hasta (incluido)',","add('until','Hasta el día, incluido',"),
 ("  add('excludeIds','Excluir identificadores de platos, separados por comas',el('input'));\n  details.append(button('Añadir al borrador de la web',()=>{","""  const cena=window.RestaurantStudioConfig?.get?.('dishes'),platos=(Array.isArray(cena)?cena:[]).filter(d=>d?.id&&d.name);
  if(platos.length){
    const caja=el('details'),lista=el('div',{className:'ar-list'});
    lista.style.cssText='max-height:260px;overflow:auto';
    for(const d of platos){
      const l=el('label'),i=el('input',{type:'checkbox',name:'c25-fuera',value:d.id});
      l.style.cssText='display:flex;align-items:center;gap:12px;min-height:44px;font-weight:400;cursor:pointer';
      i.style.cssText='flex:0 0 24px;width:24px;min-width:24px;height:24px;min-height:24px;margin:0 0 0 4px';
      l.append(i,el('span',{textContent:d.name}));
      lista.append(l);
    }
    caja.append(label('summary','Platos que no entran'),lista);
    dentro.append(caja);
  }
  const centimos=n=>Number.isFinite(n)?Math.round(n*100):n;
  dentro.append(button('Crear el cupón',()=>{"""),
 ("      raw.excludeIds=raw.excludeIds.split(',');\n","      if(raw.kind==='fixed')raw.value=centimos(raw.value);\n      raw.minSubtotalMinor=centimos(raw.minSubtotalMinor);\n      raw.excludeIds=[...dentro.querySelectorAll('[name=c25-fuera]:checked')].map(i=>i.value);\n"),
 ("message('Pendiente de publicar en la web.')","message('Cupón creado. Contará cuando publiques tu web.')"))
ed('tests/acciones-e2e.mjs',
 ("  await field('tipo').selectOption('sorteo');\n  await field('titulo').fill('Cena para dos');","  const elige=k=>panel.locator('[name=tipo][value='+k+']').check(),version=n=>panel.locator('form[data-version=\"'+n+'\"]').waitFor();\n  await elige('sorteo');\n  await field('titulo').fill('Cena para dos');"),
 ("premio:'Cena',inicio:'2098-01-01T10:00+01:00',fin:'2098-01-02T10:00+01:00'}))","premio:'Cena',inicio:'2098-01-01T10:00',fin:'2098-01-02T10:00'}))"),
 ("  await field('motivo').fill(","  await panel.getByText('Cancelar esta acción',{exact:true}).click();\n  await field('motivo').fill("),
 ("panel.locator('summary').click();","panel.getByText('Crear cupón',{exact:true}).click();"),
 ("click('Añadir al borrador de la web');\n  await panel.getByText('Ya","click('Crear el cupón');\n  await panel.getByText('Ya"),
 ("click('Añadir al borrador de la web');\n  await panel.getByText('Pendiente de publicar en la web.')","click('Crear el cupón');\n  await panel.getByText('Cupón creado. Contará cuando publiques tu web.')"),
 ("await field('tipo').selectOption('promo')","await elige('promo')"),("await field('tipo').selectOption('sorteo')","await elige('sorteo')"),
 ("inicio:'2098-01-01T10:00+01:00',fin:'2098-01-03T00:00+01:00',organizador","inicio:'2098-01-01T10:00',fin:'2098-01-03T00:00',organizador"))
f='tests/acciones-e2e.mjs';s=open(f).read();s=re.sub(r"panel\.getByText\(/Revisión (\d)/\)\.first\(\)\.waitFor\(\)",r"version(\1)",s);open(f,'w').write(s)
