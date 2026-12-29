import standard from "./algorithms/backtracking.js";
import mrv from "./algorithms/mrvBacktracking.js";
import dfs from "./algorithms/dfsBranchBound.js";
import heap from "./algorithms/bestFirstBranchBound.js";
export const solvers = [standard, mrv, dfs, heap];
export const names = [
  "Standard Backtracking",
  "MRV Backtracking",
  "Depth-First Branch and Bound",
  "Best-First Branch and Bound",
];
export const short = ["Standard", "MRV", "Depth-first", "Best-first"];
