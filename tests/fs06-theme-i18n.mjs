/* FS06 · tokens de tema y textos de la tienda (sin navegador). node tests/fs06-theme-i18n.mjs */
import assert from 'node:assert/strict';
import {normalizeTheme,tokens,contrast,scheme} from '../commerce/theme.mjs';
import {t,missing,intlLocale,dir,LANGS} from '../commerce/i18n.mjs';
import {formatPrice} from '../commerce/catalog.mjs';

let n=0;const ok=(name,fn)=>{fn();n++;console.log('PASS',name)};

ok('tema por defecto y valores inválidos',()=>{
  assert.deepEqual(normalizeTheme(null),{mode:'auto',accent:'#d8ff4f',radius:16});
  assert.deepEqual(normalizeTheme({mode:'neon',accent:'red',radius:99}),{mode:'auto',accent:'#d8ff4f',radius:28});
  assert.deepEqual(normalizeTheme({mode:'dark',accent:'#FF5A36',radius:-4}),{mode:'dark',accent:'#ff5a36',radius:0});
});
ok('automático sigue la preferencia del dispositivo',()=>{
  assert.equal(scheme('auto',true),'dark');assert.equal(scheme('auto',false),'light');
  assert.equal(scheme('light',true),'light');assert.equal(scheme('dark',false),'dark');
  assert.equal(tokens({mode:'auto'},true).scheme,'dark');
});
ok('contraste AA en claro y oscuro con acentos difíciles',()=>{
  for(const accent of ['#d8ff4f','#ff5a36','#1a1aff','#ffff00','#000080','#777777','#00ff00']){
    for(const dark of [false,true]){
      const v=tokens({mode:dark?'dark':'light',accent},false).vars;
      const at=`${accent} ${dark?'oscuro':'claro'}`;
      assert.ok(contrast(v['--fs-ink'],v['--fs-paper'])>=7,`tinta ${at}`);
      assert.ok(contrast(v['--fs-ink'],v['--fs-cream'])>=7,`tinta sobre superficie ${at}`);
      assert.ok(contrast(v['--fs-muted'],v['--fs-paper'])>=4.5,`secundario ${at}`);
      assert.ok(contrast(v['--fs-on-accent'],v['--fs-accent'])>=4.5,`texto del botón ${at}`);
      assert.ok(contrast(v['--fs-focus'],v['--fs-paper'])>=3,`foco ${at}`);
      assert.ok(contrast(v['--fs-accent-text'],v['--fs-paper'])>=4.5,`acento como texto ${at}`);
    }
  }
});
ok('radio y acento llegan a las variables',()=>{
  const v=tokens({mode:'light',accent:'#ff5a36',radius:8}).vars;
  assert.equal(v['--fs-radius'],'8px');assert.equal(v['--fs-accent'],'#ff5a36');
});
ok('textos: español por defecto, parámetros y nunca una clave',()=>{
  assert.equal(t('Todo',null,'es'),'Todo');
  assert.equal(t('Todo',null,'en'),'All');
  assert.equal(t('{n} resultados',{n:3},'en'),'3 results');
  assert.equal(t('Texto sin traducir',null,'en'),'Texto sin traducir');
  assert.equal(t('Guardar {name}',{name:'Burrata'},'ar'),'حفظ Burrata');
});
ok('inglés y árabe cubren todos los textos de la tienda',()=>{
  assert.deepEqual(missing('en'),[]);assert.deepEqual(missing('ar'),[]);
  assert.deepEqual(LANGS,['es','en','ar']);
});
ok('árabe: dirección RTL e importes con dígitos latinos',()=>{
  assert.equal(dir('ar'),'rtl');assert.equal(dir('es'),'ltr');
  const p=formatPrice({priceMinor:2800},'EUR',intlLocale('ar'));
  assert.match(p,/28/);assert.doesNotMatch(p,/[٠-٩]/);
  assert.match(formatPrice({priceMinor:2800},'EUR',intlLocale('es')),/28,00\s€/);
});
console.log(`PASS FS06 · tema e idiomas (modelo) · ${n}/${n}`);
