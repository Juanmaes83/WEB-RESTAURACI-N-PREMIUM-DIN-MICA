/* FS06 · Textos de la tienda de ensayo en español, inglés y árabe (demostración).
   La clave es el texto en español; sin traducción se devuelve el español (nunca una clave).
   El idioma sigue al sitio (ES/EN, `<html lang>`). El árabe es una DEMOSTRACIÓN de la tienda
   (no del sitio) hasta su validación nativa: se activa con `?tiendalang=ar` o desde el
   selector de la tienda y solo cambia la sección de la tienda (lang="ar" dir="rtl").
   Importes y teléfonos se escriben con dígitos latinos dentro de <bdi>. Inglés: aprobado,
   pero cada texto requiere revisión (ver docs/FS06-MOVIL-TEMAS-IDIOMAS.md). */
const W=typeof window!=='undefined'?window:null;
export const LANGS=['es','en','ar'];
export const DEMO_LANGS=['ar'];
const KEY='restaurant.fs06.shop-lang';

const EN={
  'Pide en un momento':'Order in a moment',
  'Busca un plato, filtra por categoría y abre su ficha para elegir opciones.':'Search for a dish, filter by category and open it to choose options.',
  'Demo de tienda · usa la carta del Studio · no cobra ni envía pedidos':'Shop demo · uses the Studio menu · no payment, no orders sent',
  'Vista previa del Studio · sin guardar':'Studio preview · not saved',
  'Buscar en la carta':'Search the menu','Pizza, rúcula, vino…':'Pizza, rocket, wine…','Limpiar':'Clear',
  'Categorías':'Categories','Todo':'All','Agotado':'Sold out','Recomendado':'Recommended',
  'Guardar {name}':'Save {name}','Ver ficha':'View dish','Ver opciones':'See options',
  'Esta carta no se puede publicar: hay platos con el mismo identificador ({ids}). Corrígelo en el Studio.':'This menu cannot be published: several dishes share an identifier ({ids}). Fix it in the Studio.',
  '1 resultado':'1 result','{n} resultados':'{n} results',
  'No hay nada que coincida con «{q}».':'Nothing matches “{q}”.','Esta categoría no tiene platos ahora mismo.':'This category has no dishes right now.',
  'Ver toda la carta':'See the whole menu','Recomendados':'Recommended','Oferta':'Offer','Hasta el {d}':'Until {d}',
  'Menú combinado':'Set menu','Desde {p}':'From {p}','Elegir menú':'Choose menu','Elegir menú: {name}':'Choose menu: {name}',
  'Compón tu plato':'Build your dish','Elige base, acompañamientos y extras paso a paso.':'Choose base, sides and extras step by step.',
  'Empezar a componer':'Start building','Ingredientes':'Ingredients','Recogida y entrega':'Pickup and delivery',
  'Recogida en el local':'Pickup at the restaurant','Entrega a domicilio · zonas y horarios por confirmar':'Home delivery · areas and times to be confirmed',
  'Nuestra historia':'Our story','Conoce la historia':'Read our story','Reservar mesa':'Book a table','Contacto':'Contact',
  'Idioma de la tienda':'Shop language','Árabe · demostración':'Arabic · demo',
  'Demostración en árabe pendiente de revisión nativa':'Arabic demo pending native review',
  'Inicio':'Home','Carta':'Menu','Pedido':'Order','Reservar':'Book','Visita':'Visit','Cómo llegar':'Directions',
  'Pedido: {n}':'Order: {n}','Navegación de la tienda':'Shop navigation'
};
const AR={
  'Pide en un momento':'اطلب في لحظة',
  'Busca un plato, filtra por categoría y abre su ficha para elegir opciones.':'ابحث عن طبق، صفِّ حسب الفئة وافتح بطاقته لاختيار الخيارات.',
  'Demo de tienda · usa la carta del Studio · no cobra ni envía pedidos':'متجر تجريبي · لا دفع ولا إرسال طلبات',
  'Vista previa del Studio · sin guardar':'معاينة الاستوديو · غير محفوظة',
  'Buscar en la carta':'ابحث في القائمة','Pizza, rúcula, vino…':'بيتزا، جرجير، نبيذ…','Limpiar':'مسح',
  'Categorías':'الفئات','Todo':'الكل','Agotado':'نفد','Recomendado':'موصى به',
  'Guardar {name}':'حفظ {name}','Ver ficha':'عرض الطبق','Ver opciones':'عرض الخيارات',
  '1 resultado':'نتيجة واحدة','{n} resultados':'{n} نتائج',
  'No hay nada que coincida con «{q}».':'لا توجد نتائج لـ «{q}».','Esta categoría no tiene platos ahora mismo.':'لا توجد أطباق في هذه الفئة الآن.',
  'Ver toda la carta':'عرض القائمة كاملة','Recomendados':'موصى بها','Oferta':'عرض','Hasta el {d}':'حتى {d}',
  'Menú combinado':'قائمة مجمّعة','Desde {p}':'ابتداءً من {p}','Elegir menú':'اختر القائمة','Elegir menú: {name}':'اختر القائمة: {name}',
  'Compón tu plato':'ركّب طبقك','Empezar a componer':'ابدأ التركيب','Ingredientes':'المكونات','Recogida y entrega':'الاستلام والتوصيل',
  'Recogida en el local':'الاستلام من المطعم','Nuestra historia':'قصتنا','Conoce la historia':'اقرأ قصتنا','Reservar mesa':'احجز طاولة','Contacto':'تواصل',
  'Idioma de la tienda':'لغة المتجر','Árabe · demostración':'العربية · تجريبي',
  'Demostración en árabe pendiente de revisión nativa':'نسخة عربية تجريبية بانتظار مراجعة ناطق أصلي',
  'Inicio':'الرئيسية','Carta':'القائمة','Pedido':'الطلب','Reservar':'احجز','Visita':'الزيارة','Cómo llegar':'الاتجاهات',
  'Pedido: {n}':'الطلب: {n}','Navegación de la tienda':'تنقل المتجر',
  'Esta carta no se puede publicar: hay platos con el mismo identificador ({ids}). Corrígelo en el Studio.':'لا يمكن نشر هذه القائمة: هناك أطباق بنفس المعرّف ({ids}). صحّح ذلك في الاستوديو.',
  'Elige base, acompañamientos y extras paso a paso.':'اختر القاعدة والإضافات خطوة بخطوة.',
  'Entrega a domicilio · zonas y horarios por confirmar':'توصيل إلى المنزل · المناطق والمواعيد قيد التأكيد'
};
const DICT={es:{},en:EN,ar:AR};

export const siteLang=()=>{const l=(W?.document?.documentElement?.lang||'es').slice(0,2);return l==='en'?'en':'es'};
export function demoLang(){
  if(!W)return '';
  try{const q=new URLSearchParams(W.location.search).get('tiendalang');if(q&&DEMO_LANGS.includes(q)&&W.sessionStorage.getItem(KEY)!=='off')return q;
    const s=W.sessionStorage.getItem(KEY);return DEMO_LANGS.includes(s)?s:''}catch{return ''}
}
export function setDemoLang(l){try{W.sessionStorage.setItem(KEY,l&&DEMO_LANGS.includes(l)?l:'off')}catch{}}
export const lang=()=>demoLang()||siteLang();
export const dir=l=>l==='ar'?'rtl':'ltr';
/* locale de Intl: árabe con dígitos latinos para que importes y teléfonos sigan legibles */
export const intlLocale=l=>({es:'es-ES',en:'en-GB',ar:'ar-u-nu-latn'})[l]||'es-ES';

export function t(es,params,l=lang()){
  let s=(DICT[l]&&DICT[l][es])||es;
  if(params)s=s.replace(/\{(\w+)\}/g,(m,k)=>k in params?String(params[k]):m);
  return s;
}
export const missing=l=>Object.keys(EN).filter(k=>!(DICT[l]||{})[k]);
