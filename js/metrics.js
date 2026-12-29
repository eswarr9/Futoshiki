import {
  copyBoard,
  consistent,
  validateSolution,
  calculateCorrectionCost,
} from "./validation.js";
export function run(solver, p, pref = [], record = false) {
  const m = {
    nodes: 0,
    checks: 0,
    placements: 0,
    backtracks: 0,
    dead: 0,
    pruned: null,
    depth: 0,
    frontier: null,
  };
  const trace = [];
  function emit(board, type, message, r, c, value) {
    if (record)
      trace.push({
        board: copyBoard(board),
        type,
        message,
        r,
        c,
        value,
        stats: { ...m },
      });
  }
  const board = copyBoard(p.clues);
  const start = performance.now();
  const solution = consistent(board, p)
    ? solver(board, p, pref, m, record ? emit : null)
    : null;
  const ms = performance.now() - start;
  const valid = validateSolution(solution, p);
  const cost = valid ? calculateCorrectionCost(solution, pref) : null;
  emit(
    solution || board,
    "done",
    valid ? "Solved with " + cost + " corrections." : "No solution.",
  );
  return { solution, trace, stats: { ms, ...m, cost, valid } };
}
export const position = (r, c) => "row " + (r + 1) + ", column " + (c + 1);
export function visit(m, d) {
  m.nodes++;
  m.depth = Math.max(m.depth, d);
}
