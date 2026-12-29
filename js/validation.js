export const copyBoard = (b) => b.map((row) => row.slice());
export function puzzle(clues, inequalities = []) {
  const adjacent = clues.map((row) => row.map(() => []));
  for (const {
    smaller: [r, c],
    larger: [i, j],
  } of inequalities) {
    adjacent[r][c].push([i, j, true]);
    adjacent[i][j].push([r, c, false]);
  }
  return { clues, inequalities, adjacent };
}
// Ignore the target itself so existing entries can also be checked.
export function error(b, r, c, n, p) {
  if (!Number.isInteger(n) || n < 1 || n > b.length)
    return "outside the allowed range";
  for (let i = 0; i < b.length; i++) {
    if (i !== c && b[r][i] === n) return "already in this row";
    if (i !== r && b[i][c] === n) return "already in this column";
  }
  for (const [i, j, less] of p.adjacent[r][c]) {
    const other = b[i][j];
    if (other && (less ? n >= other : n <= other))
      return (
        "in conflict with the inequality at row " +
        (i + 1) +
        ", column " +
        (j + 1)
      );
  }
  return "";
}
export function isValid(b, r, c, n, p, m) {
  if (m) m.checks++;
  return !error(b, r, c, n, p);
}
export function consistent(b, p) {
  return (
    b.length === p.clues.length &&
    b.every(
      (row, r) =>
        row.length === b.length &&
        row.every(
          (n, c) =>
            (!p.clues[r][c] || p.clues[r][c] === n) &&
            (n === 0 || isValid(b, r, c, n, p)),
        ),
    )
  );
}
export function findFirstEmptyCell(b) {
  for (let r = 0; r < b.length; r++) {
    const c = b[r].indexOf(0);
    if (c >= 0) return [r, c];
  }
  return null;
}
export const isComplete = (b) => !findFirstEmptyCell(b);
export const validateSolution = (b, p) =>
  !!b && isComplete(b) && consistent(b, p);
export function getValidNumbers(b, r, c, p, m) {
  const values = [];
  for (let n = 1; n <= b.length; n++)
    if (isValid(b, r, c, n, p, m)) values.push(n);
  return values;
}
export function findMRVCell(b, p, m) {
  let best = null;
  for (let r = 0; r < b.length; r++)
    for (let c = 0; c < b.length; c++) {
      if (b[r][c]) continue;
      const values = getValidNumbers(b, r, c, p, m);
      if (!best || values.length < best.values.length) best = { r, c, values };
      if (!values.length) return best;
    }
  return best;
}
export function change(pref, r, c, n) {
  const v = pref[r]?.[c];
  return v && v !== n ? 1 : 0;
}
export function calculateCorrectionCost(b, pref = []) {
  let cost = 0;
  b.forEach((row, r) => row.forEach((n, c) => (cost += change(pref, r, c, n))));
  return cost;
}
export function calculateLowerBound(b, cost, pref, p, m) {
  for (let r = 0; r < b.length; r++)
    for (let c = 0; c < b.length; c++) {
      const v = pref[r]?.[c];
      if (!b[r][c] && v && !isValid(b, r, c, v, p, m)) cost++;
    }
  return cost;
}
export function countSolutions(p, limit = Infinity) {
  const b = copyBoard(p.clues);
  let count = 0;
  function visit() {
    const cell = findMRVCell(b, p);
    if (!cell) {
      count++;
      return;
    }
    const { r, c, values } = cell;
    for (const n of values) {
      b[r][c] = n;
      visit();
      b[r][c] = 0;
      if (count >= limit) return;
    }
  }
  if (consistent(b, p)) visit();
  return count;
}
