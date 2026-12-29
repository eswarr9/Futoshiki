import { data } from "./data.js";
import { puzzle } from "./validation.js";
export const levels = ["Easy", "Medium", "Hard"];
export const grid = (s) =>
  s.match(/..../g).map((row) => Array.from(row, Number));
const xy = (i) => [Math.floor(i / 4), i % 4];
function decode([digits, pairs]) {
  return puzzle(
    grid(digits),
    pairs.map(([a, b]) => ({ smaller: xy(a), larger: xy(b) })),
  );
}
export const puzzles = data.map(decode);
export const title = (i) => "Puzzle " + String(i + 1).padStart(2, "0");
export const special = [
  {
    p: decode([
      "1000000000000001",
      [
        [0, 1],
        [4, 5],
      ],
    ]),
    pref: grid("0440322101023320"),
  },
  {
    p: decode([
      "0004000000001000",
      [
        [1, 2],
        [5, 9],
      ],
    ]),
    pref: grid("3310044003120112"),
  },
];
