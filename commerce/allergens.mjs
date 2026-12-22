/* Los 14 alérgenos de declaración obligatoria en la UE (Reglamento (UE) 1169/2011, anexo II).
   Una sola lista para todo el proyecto: M13 (commerce/configurator.mjs) y M04 (commerce/menu-draft.mjs) la importan.
   Las claves son estables (se guardan en datos del local): no se renombran; si hay que cambiar un texto, se cambia la etiqueta. */

export const ALLERGEN_LIST=Object.freeze([
  ['gluten','Gluten'],['crustaceos','Crustáceos'],['huevos','Huevos'],['pescado','Pescado'],
  ['cacahuetes','Cacahuetes'],['soja','Soja'],['lacteos','Lácteos'],['frutos-secos','Frutos de cáscara'],
  ['apio','Apio'],['mostaza','Mostaza'],['sesamo','Sésamo'],['sulfitos','Sulfitos'],
  ['altramuces','Altramuces'],['moluscos','Moluscos']
].map(p=>Object.freeze(p)));

/* claves en el orden del reglamento */
export const ALLERGEN_KEYS=Object.freeze(ALLERGEN_LIST.map(([k])=>k));
/* clave → etiqueta en español */
export const ALLERGEN_LABELS=Object.freeze(Object.fromEntries(ALLERGEN_LIST));

export const isAllergen=k=>ALLERGEN_KEYS.includes(k);
export const allergenLabel=k=>ALLERGEN_LABELS[k]||'';
