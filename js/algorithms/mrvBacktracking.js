import {
  findMRVCell,
  copyBoard,
  calculateCorrectionCost,
} from "../validation.js";
import { visit, position } from "../metrics.js";
export default function mrvBacktracking(board, p, pref, m, emit) {
  let best = null,
    bestCost = Infinity;
  function search(depth) {
    visit(m, depth);
    const choice = findMRVCell(board, p, m);
    if (!choice) {
      const cost = calculateCorrectionCost(board, pref);
      if (cost < bestCost) {
        bestCost = cost;
        best = copyBoard(board);
      }
      if (emit) emit(board, "place", "Complete board costs " + cost + ".");
      return true;
    }
    const { r, c, values } = choice;
    if (!values.length) {
      m.dead++;
      if (emit)
        emit(board, "back", "No candidates at " + position(r, c) + ".", r, c);
      return false;
    }
    if (emit)
      emit(
        board,
        "try",
        "Fewest candidates at " +
          position(r, c) +
          " (" +
          values.join(", ") +
          ").",
        r,
        c,
      );
    let found = false;
    for (const n of values) {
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
          "Placing " + n + " at " + position(r, c) + ".",
          r,
          c,
        );
      const solved = search(depth + 1);
      if (bestCost === 0) return true;
      if (solved) found = true;
      else m.backtracks++;
      board[r][c] = 0;
      if (emit)
        emit(
          board,
          "back",
          solved
            ? "Looking for a cheaper completion."
            : "Backtracking from " + position(r, c) + ".",
          r,
          c,
        );
    }
    return found;
  }
  search(0);
  return best;
}
