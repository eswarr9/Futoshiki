import { puzzles, title, levels, special } from "./puzzles.js";
import { index, preferences } from "./game.js";
import { $, draw } from "./board.js";
import { short, names, solvers } from "./solvers.js";
import { run } from "./metrics.js";
const labels = {
  ms: "Median time (ms)",
  nodes: "Nodes explored",
  checks: "Candidate checks",
  placements: "Valid placements",
  backtracks: "Backtracks",
  dead: "Dead ends",
  pruned: "Cost prunes",
  depth: "Maximum depth",
  frontier: "Peak frontier",
  cost: "Correction cost",
  valid: "Valid solution",
};
const select = $("case"),
  goal = $("goal");
let cases, worker, rows;
export function cancel() {
  worker?.terminate();
  $("bench").disabled = false;
}
function sample(p) {
  const solved = run(solvers[1], p).solution;
  let k = 0;
  return solved.map((row, r) =>
    row.map((v, c) => {
      if (p.clues[r][c] || ++k > 5) return 0;
      return k % 2 ? (v % 4) + 1 : v;
    }),
  );
}
function preview() {
  cancel();
  $("results").innerHTML = "";
  $("csv").disabled = true;
  const id = Number(select.value);
  const mode = goal.value;
  if (id >= 12) cases = [special[id - 12]];
  else
    cases = (id < 0 ? puzzles : [puzzles[id]]).map((p) => ({
      p,
      pref:
        mode === "sample" ? sample(p) : mode === "current" ? preferences() : [],
    }));
  const { p, pref } = cases[0];
  draw(
    $("preview"),
    p,
    p.clues.map((row, r) => row.map((n, c) => n || pref[r]?.[c] || 0)),
  );
  $("caption").textContent =
    (id < 0 ? "First of 12 · " : "") +
    (pref.length ? "Green = preferences" : "Original clues");
}
function options() {
  const v = Number(select.value),
    last = goal.value;
  goal.replaceChildren();
  if (v >= 12)
    goal.add(new Option("Minimize conflicting preferences", "special"));
  else {
    goal.add(new Option("Solve original clues", "original"));
    if (v === index)
      goal.add(new Option("Minimize corrections to my progress", "current"));
    goal.add(new Option("Correct sample mistakes", "sample"));
  }
  if ([...goal.options].some((o) => o.value === last)) goal.value = last;
  preview();
}
export function prepareComparison() {
  select.replaceChildren();
  puzzles.forEach((p, i) =>
    select.add(
      new Option(
        title(i) + " · " + levels[i >> 2] + (i === index ? " (current)" : ""),
        i,
      ),
    ),
  );
  select.add(new Option("All 12 puzzles", -1));
  special.forEach((_, i) =>
    select.add(new Option("Optimization case " + (i + 1), 12 + i)),
  );
  select.value = index;
  options();
}
select.onchange = options;
goal.onchange = preview;
const format = (v) =>
  v == null ? "N/A" : typeof v === "boolean" ? (v ? "Yes" : "No") : v;
function chart(key) {
  const max = Math.max(...rows.map((r) => r[key])) || 1;
  return (
    "<div><strong>" +
    labels[key] +
    '</strong><svg viewBox="0 0 330 110" role="img" aria-label="' +
    labels[key] +
    '">' +
    rows
      .map((row, i) => {
        const v = row[key],
          y = 21 + i * 25;
        return (
          '<text x="0" y="' +
          y +
          '">' +
          short[i] +
          '</text><rect x="101" y="' +
          (y - 10) +
          '" width="' +
          (v / max) * 149 +
          '" height="10"/><text x="327" text-anchor="end" y="' +
          y +
          '">' +
          format(v) +
          "</text>"
        );
      })
      .join("") +
    "</svg></div>"
  );
}
function results() {
  const delta = rows[0].nodes - rows[1].nodes;
  const equal = rows.every((r) => r.valid && r.cost === rows[0].cost);
  $("results").innerHTML =
    "<h2>Results</h2><p>Median of 30 batches after 3 warm-up batches. Each batch averages " +
    (cases.length === 1 ? 50 : 5) +
    " runs. " +
    (cases.length > 1
      ? "Times and counts cover the full set. Depth and frontier show maxima. "
      : "") +
    'Very short runs may round to zero at browser timer resolution.</p><div class="scroll"><table><thead><tr><th>Metric</th>' +
    short.map((n) => "<th>" + n + "</th>").join("") +
    "</tr></thead><tbody>" +
    Object.entries(labels)
      .map(
        ([k, l]) =>
          "<tr><th>" +
          l +
          "</th>" +
          rows.map((r) => "<td>" + format(r[k]) + "</td>").join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div><h2>Observations</h2><p>MRV processed " +
    (delta
      ? Math.abs(delta) + (delta < 0 ? " more" : " fewer") + " states than"
      : "as many states as") +
    " standard backtracking. " +
    (equal
      ? "All four returned valid solutions at cost " + rows[0].cost + "."
      : "Review validity and costs before comparing speeds.") +
    " Best-first held up to " +
    rows[3].frontier +
    ' pending states.</p><div class="charts">' +
    ["ms", "nodes", "placements", "backtracks", "pruned"].map(chart).join("") +
    "</div>";
  $("csv").disabled = false;
}
$("bench").onclick = () => {
  $("bench").disabled = $("csv").disabled = true;
  $("results").textContent = "Running benchmarks…";
  worker = new Worker(new URL("./benchmark.js", import.meta.url), {
    type: "module",
  });
  worker.onmessage = (e) => {
    rows = e.data;
    cancel();
    results();
  };
  worker.onerror = () => {
    cancel();
    $("results").textContent =
      "Benchmark unavailable. Serve this folder over HTTP in a modern browser.";
  };
  worker.postMessage(cases);
};
$("csv").onclick = () => {
  const csv = [
    ["Puzzle", "Objective", "Algorithm", ...Object.values(labels)],
    ...rows.map((r, i) => [
      select.selectedOptions[0].text,
      goal.selectedOptions[0].text,
      names[i],
      ...Object.keys(labels).map((k) => format(r[k])),
    ]),
  ];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv.map((row) => row.join(",")).join("\n")], {
      type: "text/csv",
    }),
  );
  link.download = "futoshiki.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$("definitions").innerHTML =
  "<p>Columns follow the four algorithms in Computer mode. Each run starts from the same clues and preferences. Solver order rotates. Timing includes initial checks and search, excludes recording, rendering and final verification.</p><p>Nodes count recursive calls or heap removals. Checks count candidate tests including MRV scans and bound tests. Placements count legal children generated. Backtracks count undone recursive choices returning no solution or, for depth-first bounding, no improvement. Dead ends have no legal child. Cost prunes count states rejected by a bound, including pending states discarded together.</p><p>Depth counts assignments along the longest generated path. Frontier measures peak heap entries. Cost counts changed preferences. Validity checks the entire solution against the clues and rules. N/A marks inapplicable metrics.</p>";
