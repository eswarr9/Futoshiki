import {
  findFirstEmptyCell,
  getValidNumbers,
  change,
  copyBoard,
} from "../validation.js";
import { visit, position } from "../metrics.js";
export default function dfsBranchBound(board, p, pref, m, emit) {
  let bestCost = Infinity,
    best = null;
  m.pruned = 0;
  function search(depth, cost) {
    visit(m, depth);
    // Descendants can only add corrections.
    if (cost >= bestCost) {
      m.pruned++;
      if (emit)
        emit(
          board,
          "prune",
          "Cost " + cost + " cannot improve on " + bestCost + ".",
        );
      return false;
    }
    const cell = findFirstEmptyCell(board);
    if (!cell) {
      bestCost = cost;
      best = copyBoard(board);
      if (emit) emit(board, "place", "New best cost is " + cost + ".");
      return true;
    }
    const [r, c] = cell;
    const values = getValidNumbers(board, r, c, p, m);
    if (!values.length) {
      m.dead++;
      if (emit) emit(board, "back", "No legal continuation.", r, c);
    }
    let improved = false;
    for (const n of values) {
      const next = cost + change(pref, r, c, n);
      if (emit)
        emit(
          board,
          "try",
          "Trying " + n + " at " + position(r, c) + ".",
          r,
          c,
          n,
        );
      board[r][c] = n;
      m.placements++;
      if (emit)
        emit(
          board,
          "place",
          "Placed " + n + ". Current cost is " + next + ".",
          r,
          c,
        );
      if (search(depth + 1, next)) improved = true;
      else m.backtracks++;
      board[r][c] = 0;
      if (bestCost === 0) return true;
      if (emit)
        emit(board, "back", "Returning to " + position(r, c) + ".", r, c);
    }
    return improved;
  }
  search(0, 0);
  return best;
}
