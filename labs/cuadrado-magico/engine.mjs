// Adaptación del módulo 37 ZOLTAN. El laboratorio exige 16 enteros positivos distintos.
function createBrandMagicSquare(targetNumber) {
  const n = targetNumber;
  return [
    [n - 20, 1, 12, 7],
    [11, 8, n - 21, 2],
    [5, 10, 3, n - 18],
    [4, n - 19, 6, 9]
  ];
}

function sum(values) {
  return values.reduce((acc, value) => acc + value, 0);
}

function getMagicSquareChecks(square, target) {
  const rows = square.map((row, index) => ({
    type: 'row',
    index,
    label: `Fila ${index + 1}`,
    values: row,
    total: sum(row),
    ok: sum(row) === target
  }));
  const columns = [0, 1, 2, 3].map((columnIndex) => {
    const values = square.map((row) => row[columnIndex]);
    return { type: 'column', index: columnIndex, label: `Columna ${columnIndex + 1}`, values, total: sum(values), ok: sum(values) === target };
  });
  const diagonalAValues = [square[0][0], square[1][1], square[2][2], square[3][3]];
  const diagonalBValues = [square[0][3], square[1][2], square[2][1], square[3][0]];
  const diagonals = [
    { type: 'diagonal', index: 0, label: 'Diagonal principal', values: diagonalAValues, total: sum(diagonalAValues), ok: sum(diagonalAValues) === target },
    { type: 'diagonal', index: 1, label: 'Diagonal secundaria', values: diagonalBValues, total: sum(diagonalBValues), ok: sum(diagonalBValues) === target }
  ];
  return [...rows, ...columns, ...diagonals];
}

export function validateMagicSquare(square, target) {
  const checks = getMagicSquareChecks(square, target);
  return { ok: checks.every((check) => check.ok), checks };
}


export function build(value){
  if(typeof value!=='string'||!/^\d{2,4}$/.test(value)||value.startsWith('0')||Number(value)<34)return null;
  const target=Number(value),square=createBrandMagicSquare(target);
  const {ok,checks}=validateMagicSquare(square,target);
  if(!ok||checks.length!==10||new Set(square.flat()).size!==16||square.flat().some(n=>n<1))
    throw Error('Invalid magic square');
  return {target,square,checks};
}
