// EX01. Adaptación local de Rubik-Sota-Director-de-Orquesta @ dcf4b7ac9cd3b52008667effe47b47748b7dd4da
// gesture-lab/magic-card-mentalism/app.js y zoltan/shared/zoltan-selection-engine.js.
// Se conserva el reparto clásico y el motor de preguntas de ZOLTAN, sin globales ni telemetría.
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function dealIntoThreeColumns(deck) {
  const columns = [[], [], []];
  deck.forEach((card, index) => {
    columns[index % 3].push(card);
  });
  return columns;
}

function collectWithSelectedColumnInMiddle(columns, selectedColumnIndex) {
  const safeIndex = clamp(selectedColumnIndex, 0, 2);
  const otherIndexes = [0, 1, 2].filter((index) => index !== safeIndex);
  return [
    ...columns[otherIndexes[0]],
    ...columns[safeIndex],
    ...columns[otherIndexes[1]]
  ];
}

function createClassic21State(deck) {
  if (!Array.isArray(deck) || deck.length !== 21) {
    throw new Error('Classic 21 mode requires exactly 21 cards.');
  }
  return {
    round: 0,
    maxRounds: 3,
    deck: deck.slice(),
    columns: dealIntoThreeColumns(deck),
    selectedColumnHistory: [],
    phase: 'classic-question',
    revealCard: null,
    revealIndex: -1
  };
}

function answerClassic21(classicState, selectedColumnIndex) {
  const safeIndex = clamp(selectedColumnIndex, 0, 2);
  const nextDeck = collectWithSelectedColumnInMiddle(classicState.columns, safeIndex);
  const nextRound = classicState.round + 1;
  const next = {
    ...classicState,
    round: nextRound,
    deck: nextDeck,
    columns: dealIntoThreeColumns(nextDeck),
    selectedColumnHistory: [...classicState.selectedColumnHistory, safeIndex]
  };
  if (nextRound >= classicState.maxRounds) {
    next.phase = 'classic-reveal';
    next.revealCard = nextDeck[10];
    next.revealIndex = 10;
  } else {
    next.phase = 'classic-question';
  }
  return next;
}


const DEFAULTS = { minItems: 8, maxItems: 20 };

function clone(value) {
  return JSON.parse(JSON.stringify(value || null));
}

function normalizeItem(item, index) {
  const source = item || {};
  const id = source.id || `item_${String(index + 1).padStart(2, '0')}`;
  return Object.assign({
    id,
    name: source.name || source.title || `Item ${index + 1}`,
    category: source.category || 'generic',
    title: source.title || source.name || `Item ${index + 1}`,
    subtitle: source.subtitle || '',
    image: source.image || null,
    video: source.video || null,
    color: source.color || '#e8d8a8',
    tags: Array.isArray(source.tags) ? source.tags.slice() : [],
    price: source.price || '',
    cta: Object.assign({ label: 'Ver', href: '#' }, source.cta || {}),
    rewardType: source.rewardType || 'generic_cta',
    metadata: Object.assign({}, source.metadata || {})
  }, clone(source), {
    id,
    index,
    binaryValue: index + 1
  });
}

function validateDeck(deck, options) {
  const opts = Object.assign({}, DEFAULTS, options || {});
  const errors = [];
  const warnings = [];
  const list = Array.isArray(deck) ? deck : [];
  if (!Array.isArray(deck)) errors.push('Deck must be an array.');
  if (list.length < opts.minItems) errors.push(`Deck requires at least ${opts.minItems} items.`);
  if (list.length > opts.maxItems) errors.push(`Deck allows at most ${opts.maxItems} items.`);
  const ids = new Set();
  list.forEach((item, index) => {
    if (!item || typeof item !== 'object') errors.push(`Item ${index} is invalid.`);
    if (!item.id) errors.push(`Item ${index} has no id.`);
    if (ids.has(item.id)) errors.push(`Duplicated id: ${item.id}`);
    ids.add(item.id);
    if (item.binaryValue !== index + 1) errors.push(`Item ${item.id} has invalid binaryValue.`);
    if (!item.name && !item.title) warnings.push(`Item ${item.id} has no visible name.`);
  });
  return { ok: errors.length === 0, errors, warnings };
}

function createDeck(items, options) {
  const opts = Object.assign({}, DEFAULTS, options || {});
  const deck = (Array.isArray(items) ? items : []).map(normalizeItem);
  const validation = validateDeck(deck, opts);
  if (!validation.ok) {
    return { deck, ok: false, errors: validation.errors, warnings: validation.warnings };
  }
  return { deck, ok: true, errors: [], warnings: validation.warnings };
}

function createSession(deck) {
  const validation = validateDeck(deck || []);
  if (!validation.ok) {
    return {
      deck: deck || [],
      currentBit: 0,
      answerBits: 0,
      maxBits: 0,
      phase: 'error',
      history: [],
      errors: validation.errors
    };
  }
  return {
    deck: deck.slice(),
    currentBit: 0,
    answerBits: 0,
    maxBits: Math.ceil(Math.log(deck.length + 1) / Math.log(2)),
    phase: 'question',
    history: []
  };
}

function shuffleDeterministic(items, bit) {
  return items.slice().sort((a, b) => ((a.binaryValue * 11 + bit) % 29) - ((b.binaryValue * 11 + bit) % 29));
}

function getQuestionGroup(session) {
  if (!session || session.phase !== 'question') return [];
  const bit = 1 << session.currentBit;
  return shuffleDeterministic(session.deck.filter((item) => (item.binaryValue & bit) !== 0), bit);
}

function answerCurrentQuestion(session, yes) {
  const next = Object.assign({}, session, {
    history: (session.history || []).slice()
  });
  if (!next || next.phase !== 'question') return next;
  const bit = 1 << next.currentBit;
  next.history.push({ bit: next.currentBit, answer: !!yes, value: yes ? bit : 0 });
  if (yes) next.answerBits += bit;
  next.currentBit += 1;
  if (next.currentBit >= next.maxBits) next.phase = 'reveal';
  return next;
}

function getReveal(session) {
  if (!session) return { ok: false, error: 'Missing session', item: null, index: -1 };
  const index = session.answerBits - 1;
  if (index < 0 || index >= session.deck.length) {
    return { ok: false, error: 'Reveal out of range', item: null, index };
  }
  return { ok: true, error: null, item: session.deck[index], index };
}


// Adaptador puro. Solo admite el ID de la carta y su nombre. Nunca devuelve un premio.
export function game(ids, mode, answers = []) {
  if (!Array.isArray(ids) || !ids.every(x=>typeof x==='string' && x.trim()) ||
      new Set(ids).size!==ids.length || !['quick','classic'].includes(mode) || !Array.isArray(answers))
    throw new TypeError('Invalid deck');
  const classic=mode==='classic';
  if(classic){
    let state=createClassic21State(ids);
    if(answers.length>3)throw new RangeError('Too many rounds');
    let possible=ids;
    for(const column of answers){
      if(![0,1,2].includes(column))throw new RangeError('Invalid column');
      possible=possible.filter(id=>state.columns[column].includes(id));
      state=answerClassic21(state,column);
    }
    return {round:state.round,total:3,columns:state.columns,done:state.round===3,
      result:possible.includes(state.revealCard)?state.revealCard:null};
  }
  const {deck,ok}=createDeck(ids.map(id=>({id,name:id})));
  if(!ok)throw new RangeError('Invalid size');
  let session=createSession(deck);
  if(answers.length>session.maxBits)throw new RangeError('Too many rounds');
  for(const answer of answers){
    if(typeof answer!=='boolean')throw new TypeError('Invalid answer');
    session=answerCurrentQuestion(session,answer);
  }
  const done=session.phase==='reveal';
  return {round:session.currentBit,total:session.maxBits,group:getQuestionGroup(session).map(x=>x.id),
    done,result:done?getReveal(session).item?.id??null:null};
}

