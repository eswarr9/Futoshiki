import assert from "node:assert/strict";
import { puzzles, special, grid } from "../js/puzzles.js";
import { solvers } from "../js/solvers.js";
import { run } from "../js/metrics.js";
import { Queue } from "../js/priorityQueue.js";
import { benchmark } from "../js/benchmark.js";
import {
  puzzle,
  isValid,
  countSolutions,
  calculateLowerBound,
  validateSolution,
  copyBoard,
} from "../js/validation.js";
// Independent oracle: generate Latin squares without consulting solver helpers.
function latin(n) {
  const b = Array.from({ length: n }, () => Array(n).fill(0)),
    all = [];
  function fill(i) {
    if (i === n * n) {
      all.push(structuredClone(b));
      return;
    }
    const r = Math.floor(i / n),
      c = i % n;
    for (let v = 1; v <= n; v++) {
      if (b[r].includes(v) || b.some((row) => row[c] === v)) continue;
      b[r][c] = v;
      fill(i + 1);
      b[r][c] = 0;
    }
  }
  fill(0);
  return all;
}
const squares = latin(4);
assert.equal(squares.length, 576);
function matches(b, p) {
  return (
    p.clues.every((row, r) => row.every((n, c) => !n || b[r][c] === n)) &&
    p.inequalities.every(
      ({ smaller: [r, c], larger: [i, j] }) => b[r][c] < b[i][j],
    )
  );
}
function distance(b, pref) {
  return pref.flat().filter((n, i) => n && n !== b.flat()[i]).length;
}
let runs = 0;
function verify(p, pref = [], pool = squares) {
  const input = structuredClone({ p, pref });
  const possible = pool.filter((b) => matches(b, p));
  const optimal = possible.length
    ? Math.min(...possible.map((b) => distance(b, pref)))
    : null;
  for (const solver of solvers) {
    const { solution, stats, trace } = run(solver, p, pref, true);
    assert.equal(stats.cost, optimal);
    assert.equal(stats.valid, !!possible.length);
    if (possible.length) {
      assert(possible.some((b) => String(b) === String(solution)));
      assert.deepEqual(trace.at(-1).board, solution);
      assert(validateSolution(solution, p));
    } else assert.equal(solution, null);
    assert.deepEqual({ p, pref }, input);
    runs++;
  }
  return possible;
}
const empty = () => grid("0000000000000000");
const base = puzzle(grid("1000000000000000"));
for (const [r, c, n] of [
  [0, 2, 1],
  [2, 0, 1],
  [1, 1, -1],
  [1, 1, 0],
  [1, 1, 5],
  [1, 1, 1.5],
])
  assert(!isValid(base.clues, r, c, n, base));
for (const larger of [
  [0, 1],
  [1, 0],
]) {
  const q = puzzle(empty(), [{ smaller: [0, 0], larger }]);
  q.clues[0][0] = 3;
  assert(!isValid(q.clues, ...larger, 2, q));
  q.clues[larger[0]][larger[1]] = 2;
  verify(q);
}
for (const digits of [
  "1100000000000000",
  "5000000000000000",
  "1230000400000000",
])
  verify(puzzle(grid(digits)));
verify(puzzle(empty()));
verify(puzzle(squares[0]));
for (const p of puzzles) {
  assert.equal(countSolutions(p), 1);
  const [sol] = verify(p);
  const pref = copyBoard(sol);
  verify(p, pref);
  const k = p.clues.flat().indexOf(0);
  pref[k >> 2][k % 4] = (pref[k >> 2][k % 4] % 4) + 1;
  verify(p, pref);
}
for (const { p, pref } of special) {
  const possible = verify(p, pref);
  assert(possible.length > 1);
  // Every prefix of every feasible completion must respect admissibility.
  for (const b of possible) {
    const prefix = copyBoard(p.clues);
    let g = 0;
    for (let i = 0; i < 16; i++) {
      const r = i >> 2,
        c = i % 4;
      assert(calculateLowerBound(prefix, g, pref, p) <= distance(b, pref));
      if (!prefix[r][c] && pref[r][c] && pref[r][c] !== b[r][c]) g++;
      prefix[r][c] = b[r][c];
    }
  }
  console.log(possible.length, "completions");
  console.table(benchmark([{ p, pref }]));
}
const small = latin(3);
for (let i = 0; i < 30; i++) {
  const q = puzzle([
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]);
  const pref = q.clues.map((row, r) =>
    row.map((_, c) => (i * (c + 1) + r * r + c) % 4),
  );
  verify(q, pref, small);
}
const queue = new Queue();
[
  [2, 2],
  [1, 1],
  [1, 3],
  [1, 3],
  [0, 0],
].forEach(([bound, depth], order) => queue.push({ bound, depth, order }));
assert.deepEqual(
  Array.from({ length: 5 }, () => queue.pop().order),
  [4, 2, 3, 1, 0],
);
console.log(
  "Passed",
  runs,
  "solver runs, all uniqueness, validation, heap and bound checks.",
);
