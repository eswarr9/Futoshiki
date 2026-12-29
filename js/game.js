import { puzzles, title } from "./puzzles.js";
import { copyBoard, validateSolution, getValidNumbers } from "./validation.js";
import { run } from "./metrics.js";
import { solvers } from "./solvers.js";
import { $, draw, icon } from "./board.js";
export let index = 0,
  p,
  progress;
let saved = {},
  active,
  solution,
  paused = false,
  playing = false,
  last = Date.now();
try {
  saved = JSON.parse(localStorage.futo1 || "{}");
  index = saved.index || 0;
} catch {}
function save() {
  saved.index = index;
  saved[index] = progress;
  try {
    localStorage.futo1 = JSON.stringify(saved);
  } catch {}
}
export function preferences() {
  return progress.board.map((row, r) =>
    row.map((v, c) => (p.clues[r][c] ? 0 : v)),
  );
}
function fresh() {
  return {
    board: copyBoard(p.clues),
    moves: 0,
    hints: 0,
    time: 0,
    past: [],
    future: [],
    done: false,
  };
}
function load(i) {
  index = i;
  p = puzzles[i];
  progress = saved[i] || fresh();
  solution = run(solvers[1], p).solution;
  active = p.clues.flat().indexOf(0);
  paused = false;
  $("level").selectedIndex = Math.floor(i / 4);
  $("title").textContent = title(i);
  last = Date.now();
  save();
}
export function tick() {
  const now = Date.now();
  if (playing && !paused && !progress.done && !document.hidden)
    progress.time += now - last;
  last = now;
  const t = Math.floor(progress.time / 1000);
  $("time").textContent = [Math.floor(t / 60), t % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function showGame(on) {
  tick();
  playing = on;
  if (on) render();
}
function render(message = "") {
  tick();
  const { board, moves, hints, done, past, future } = progress;
  $("moves").textContent = moves;
  $("message").textContent = done
    ? "Puzzle completed in " +
      $("time").textContent +
      " · " +
      moves +
      " moves · " +
      hints +
      " hints"
    : message;
  $("pause").innerHTML = icon(paused ? "resume" : "pause");
  $("pause").ariaLabel = paused ? "Resume game" : "Pause game";
  $("pause").disabled = done;
  $("undo").disabled = paused || !past.length;
  $("redo").disabled = paused || !future.length;
  for (const id of ["check", "hint", "erase"]) $(id).disabled = paused || done;
  for (const key of $("keys").children) key.disabled = paused || done;
  if (paused) {
    $("board").innerHTML = '<button class="cover">Resume game</button>';
    $("board").firstChild.onclick = toggle;
  } else
    draw(
      $("board"),
      p,
      board,
      done ? -1 : active,
      $("highlight").checked,
      {},
      true,
    );
}
function update(message) {
  tick();
  progress.moves++;
  progress.done = validateSolution(progress.board, p);
  save();
  render(message);
}
function enter(n, message = "") {
  if (paused || progress.done || !playing) return;
  const r = active >> 2,
    c = active % 4;
  if (p.clues[r][c]) return render("This clue is fixed.");
  if (n === progress.board[r][c]) return;
  progress.past.push(progress.board);
  progress.future = [];
  progress.board = copyBoard(progress.board);
  progress.board[r][c] = n;
  update(message);
}
function history(from, to) {
  if (paused || !from.length) return;
  to.push(progress.board);
  progress.board = from.pop();
  update();
}
function hint() {
  const b = progress.board;
  let target = -1;
  for (let i = 0; i < 16; i++) {
    const r = i >> 2,
      c = i % 4;
    if (b[r][c] && b[r][c] !== solution[r][c]) {
      target = i;
      break;
    }
    if (!b[r][c] && (target < 0 || getValidNumbers(b, r, c, p).length === 1))
      target = i;
  }
  if (target < 0) return;
  active = target;
  const r = active >> 2,
    c = active % 4,
    n = solution[r][c];
  const single = getValidNumbers(b, r, c, p).length === 1;
  progress.hints++;
  enter(
    n,
    "Row " +
      (r + 1) +
      ", column " +
      (c + 1) +
      " needs " +
      n +
      ". " +
      (single
        ? "Every other value breaks a row, column or inequality rule."
        : "Testing all alternatives against the clues leaves only " +
          n +
          " with a valid completion."),
  );
}
function toggle() {
  tick();
  paused = !paused;
  render();
}
export function initGame(refresh) {
  load(index);
  $("highlight").checked = saved.highlight ?? true;
  $("highlight").onchange = () => {
    saved.highlight = $("highlight").checked;
    save();
    render();
  };
  for (let n = 1; n <= 4; n++) {
    const key = document.createElement("button");
    key.textContent = n;
    key.onclick = () => enter(n);
    $("keys").append(key);
  }
  $("board").onclick = (e) => {
    if (!playing || paused || e.target.dataset.index === undefined) return;
    active = Number(e.target.dataset.index);
    render();
  };
  $("pause").onclick = toggle;
  $("undo").onclick = () => history(progress.past, progress.future);
  $("redo").onclick = () => history(progress.future, progress.past);
  $("erase").onclick = () => enter(0);
  $("reset").onclick = () => {
    progress = fresh();
    paused = false;
    last = Date.now();
    save();
    render();
  };
  $("hint").onclick = hint;
  $("check").onclick = () => {
    const wrong = progress.board
      .flat()
      .filter((v, i) => v && v !== solution.flat()[i]).length;
    render(
      wrong
        ? wrong + " incorrect " + (wrong === 1 ? "entry." : "entries.")
        : "All entries so far are correct.",
    );
  };
  $("new").onclick = () => {
    load(index % 4 === 3 ? index - 3 : index + 1);
    refresh();
  };
  $("level").onchange = () => {
    load($("level").selectedIndex * 4);
    refresh();
  };
  document.addEventListener("keydown", (e) => {
    if (
      !playing ||
      paused ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.matches("select,input")
    )
      return;
    const dir = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    }[e.key];
    if (dir) {
      const clamp = (x) => Math.max(0, Math.min(3, x));
      active = 4 * clamp((active >> 2) + dir[0]) + clamp((active % 4) + dir[1]);
      render();
      $("board").children[active].focus({ preventScroll: true });
    } else if (/^[1-4]$/.test(e.key)) enter(Number(e.key));
    else if (["Backspace", "Delete"].includes(e.key)) enter(0);
    else return;
    e.preventDefault();
  });
  setInterval(() => {
    if (playing) {
      tick();
      save();
    }
  }, 1000);
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    last = Date.now();
  });
}
