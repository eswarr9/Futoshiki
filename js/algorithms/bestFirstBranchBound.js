import {
  findFirstEmptyCell,
  getValidNumbers,
  change,
  copyBoard,
  calculateLowerBound,
  isComplete,
} from "../validation.js";
import { visit, position } from "../metrics.js";
import { Queue } from "../priorityQueue.js";
export default function bestFirstBranchBound(original, p, pref, m, emit) {
  const queue = new Queue();
  let best = null,
    bestCost = Infinity,
    order = 0;
  m.backtracks = null;
  m.pruned = 0;
  m.frontier = 1;
  queue.push({
    board: original,
    cost: 0,
    bound: calculateLowerBound(original, 0, pref, p, m),
    depth: 0,
    order: order++,
  });
  while (queue.size) {
    if (queue.peek().bound >= bestCost) {
      m.pruned += queue.size;
      if (emit)
        emit(
          queue.peek().board,
          "prune",
          "Discarding " +
            queue.size +
            " queued states. Minimum bound is " +
            queue.peek().bound +
            ", best cost is " +
            bestCost +
            ".",
        );
      break;
    }
    const { board, cost, bound, depth } = queue.pop();
    visit(m, depth);
    if (emit)
      emit(
        board,
        "select",
        "Removed the lowest bound (" +
          bound +
          ") from the heap. Cost is " +
          cost +
          ".",
      );
    const cell = findFirstEmptyCell(board);
    if (!cell) return board; // Already solved input
    const [r, c] = cell;
    const values = getValidNumbers(board, r, c, p, m);
    if (!values.length) {
      m.dead++;
      if (emit) emit(board, "back", "Dead end. Returning to the heap.", r, c);
    }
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
      const child = copyBoard(board);
      child[r][c] = n;
      m.placements++;
      m.depth = Math.max(m.depth, depth + 1);
      const g = cost + change(pref, r, c, n);
      const lb = calculateLowerBound(child, g, pref, p, m);
      if (emit)
        emit(
          child,
          "place",
          "Placed " + n + ". Cost " + g + ", lower bound " + lb + ".",
          r,
          c,
        );
      if (lb >= bestCost) {
        m.pruned++;
        if (emit)
          emit(
            child,
            "prune",
            "Bound " + lb + " cannot improve on " + bestCost + ".",
            r,
            c,
          );
      } else if (isComplete(child)) {
        best = child;
        bestCost = g;
        if (emit) emit(child, "place", "New best cost is " + g + ".");
      } else {
        queue.push({
          board: child,
          cost: g,
          bound: lb,
          depth: depth + 1,
          order: order++,
        });
        m.frontier = Math.max(m.frontier, queue.size);
        if (emit)
          emit(
            child,
            "select",
            "Queued this board. Pending states: " + queue.size + ".",
            r,
            c,
          );
      }
    }
  }
  return best;
}
