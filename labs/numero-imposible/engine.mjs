// Adaptación del motor ZOLTAN Portal 1089. Entrada estricta y operaciones con tres cifras.
function normalizeThreeDigitInput(value) {
  return typeof value === 'string' && /^[0-9]{3}$/.test(value) ? value : '';
}

function isValid1089Seed(value) {
  const digits = normalizeThreeDigitInput(value);
  if (digits.length !== 3) return { ok: false, reason: 'Introduce exactamente 3 cifras.' };
  if (digits[0] === digits[2]) return { ok: false, reason: 'La primera y la última cifra deben ser diferentes.' };
  return { ok: true, reason: '' };
}

function reverseString(value) {
  return String(value).split('').reverse().join('');
}

function pad3(value) {
  return String(value).padStart(3, '0');
}

export function compute1089(seedValue) {
  const validation = isValid1089Seed(seedValue);
  if (!validation.ok) return { ok: false, error: validation.reason };
  const seed = normalizeThreeDigitInput(seedValue);
  const reversedSeed = reverseString(seed);
  const seedNumber = Number.parseInt(seed, 10);
  const reversedNumber = Number.parseInt(reversedSeed, 10);
  const high = Math.max(seedNumber, reversedNumber);
  const low = Math.min(seedNumber, reversedNumber);
  const difference = high - low;
  const differencePadded = pad3(difference);
  const reversedDifference = reverseString(differencePadded);
  const finalResult = Number.parseInt(differencePadded, 10) + Number.parseInt(reversedDifference, 10);
  return {
    ok: finalResult === 1089,
    seed,
    reversedSeed,
    high,
    low,
    difference,
    differencePadded,
    reversedDifference,
    finalResult,
    steps: [
      { id: 'reverse_seed', label: 'Inversión inicial', expression: `${seed} ↔ ${reversedSeed}`, value: reversedSeed },
      { id: 'subtract', label: 'Diferencia', expression: `${pad3(high)} − ${pad3(low)}`, value: differencePadded },
      { id: 'reverse_difference', label: 'Inversión del resultado', expression: `${differencePadded} ↔ ${reversedDifference}`, value: reversedDifference },
      { id: 'add', label: 'Colapso final', expression: `${differencePadded} + ${reversedDifference}`, value: finalResult }
    ]
  };
}



export function menuNumber(seed,lists){
  if(!/^[0-9]{3}$/.test(seed))return {ok:false};
  return {ok:true,items:lists.flatMap(({items},i)=>items.length?[items[Math.floor(Number(seed[i])*items.length/10)]]:[])};
}
