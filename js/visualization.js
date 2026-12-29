import { p, preferences } from "./game.js";
import { $, draw } from "./board.js";
import { run } from "./metrics.js";
import { solvers, names } from "./solvers.js";
let trace = [],
  at = -1,
  timer = null;
function prepare() {
  if (trace.length) return;
  const solver = solvers[$("algorithm").selectedIndex];
  trace = run(
    solver,
    p,
    $("objective").selectedIndex ? preferences() : [],
    true,
  ).trace;
}
export function stop() {
  clearTimeout(timer);
  timer = null;
}
export function resetTrace() {
  stop();
  trace = [];
  at = -1;
  display();
}
function display() {
  const e = trace[at] || {};
  const done = e.type === "done";
  if (done) stop();
  $("run").textContent = timer
    ? "Pause"
    : done
      ? "Replay"
      : at < 0
        ? "Run"
        : "Resume";
  $("prev").disabled = at < 0;
  $("next").disabled = $("skip").disabled = done;
  draw(
    $("board"),
    p,
    e.board || p.clues,
    e.r === undefined ? -1 : e.r * 4 + e.c,
    false,
    e,
  );
  $("step").textContent = e.message
    ? "Step " + (at + 1) + " / " + trace.length + " · " + e.message
    : "Run the solver or select Next to inspect one step.";
  const s = e.stats || {};
  $("metrics").innerHTML = Object.entries({
    Nodes: s.nodes,
    Checks: s.checks,
    Placements: s.placements,
    Backtracks: s.backtracks,
    Pruned: s.pruned,
    Depth: s.depth,
  })
    .map(([key, v]) => "<div>" + key + " <b>" + (v ?? "–") + "</b></div>")
    .join("");
}
function play() {
  prepare();
  if (at === trace.length - 1) at = -1;
  at++;
  timer = setTimeout(play, 40 * (11 - Number($("speed").value)) ** 1.5);
  display();
}
export function initTrace() {
  names.forEach((n) => $("algorithm").add(new Option(n)));
  $("algorithm").onchange =
    $("objective").onchange =
    $("clear").onclick =
      resetTrace;
  $("restart").onclick = () => {
    resetTrace();
    play();
  };
  $("run").onclick = () => {
    if (timer) {
      stop();
      display();
    } else play();
  };
  $("prev").onclick = () => {
    stop();
    at--;
    display();
  };
  $("next").onclick = () => {
    stop();
    prepare();
    at++;
    display();
  };
  $("skip").onclick = () => {
    stop();
    prepare();
    at = trace.length - 1;
    display();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("speed").value = 2;
}
