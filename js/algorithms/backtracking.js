import {
  findFirstEmptyCell,
  isValid,
  error,
  copyBoard,
  calculateCorrectionCost,
} from "../validation.js";
import { visit, position } from "../metrics.js";
export default function backtracking(board, p, pref, m, emit) {
  let best = null,
    bestCost = Infinity;
  function search(depth) {
    visit(m, depth);
    const cell = findFirstEmptyCell(board);
    if (!cell) {
      const cost = calculateCorrectionCost(board, pref);
      if (cost < bestCost) {
        best = copyBoard(board);
        bestCost = cost;
      }
      if (emit) emit(board, "place", "Complete board costs " + cost + ".");
      return true;
    }
    const [r, c] = cell;
    let legal = 0,
      found = false;
    for (let n = 1; n <= board.length; n++) {
      if (emit)
        emit(
          board,
          "try",
          "Trying " + n + " at " + position(r, c) + ".",
          r,
          c,
          n,
        );
      if (!isValid(board, r, c, n, p, m)) {
        if (emit)
          emit(
            board,
            "bad",
            n + " is " + error(board, r, c, n, p) + ".",
            r,
            c,
            n,
          );
        continue;
      }
      legal++;
      board[r][c] = n;
      m.placements++;
      if (emit)
        emit(
          board,
          "place",
          "Placing " + n + " at " + position(r, c) + ".",
          r,
          c,
        );
      const success = search(depth + 1);
      if (bestCost === 0) return true;
      if (success) found = true;
      else m.backtracks++;
      board[r][c] = 0;
      if (emit)
        emit(
          board,
          "back",
          success
            ? "Checking alternatives."
            : "Backtracking from " + position(r, c) + ".",
          r,
          c,
        );
    }
    if (!legal) {
      m.dead++;
      if (emit) emit(board, "back", "No legal candidate remains.", r, c);
    }
    return found;
  }
  search(0);
  return best;
}
