# Futoshiki — Comparative Analysis of Backtracking and Branch and Bound Algorithms

23CSE211 · Design and Analysis of Algorithms

## Problem and motivation

Complete a partially filled 4×4 grid. Each row and column must contain 1 through 4 exactly once. A sign opens toward the larger value. Fixed clues cannot change. The extended problem asks how many player entries must change to produce a legal completion.

Futoshiki makes the search tree easy to explain on a board small enough to check by hand. Local inequalities interact with row and column uniqueness. The same puzzle supports a direct comparison of variable ordering, pruning and frontier management. The [rules reference](https://www.puzzle-futoshiki.com/futoshiki-4x4-easy/) informed the mechanics. All instances are original.

## Run locally

From this directory, with Python 3 installed, run

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open [Play](http://127.0.0.1:8080/). Stop the server with Ctrl+C. Opening index.html directly can block modules and workers. No package installation, build, account or API key is needed. The app uses HTML5, CSS Grid, vanilla JavaScript modules, SVG, localStorage and a module worker. Latin font subsets are bundled under fonts with their individual licenses.

## Demonstration

1. Enter 3 into the second cell of Puzzle 01. Toggle conflicts, check, undo, redo and request a hint. The timer counts active user play. Select a difficulty to open its first board. New puzzle cycles through that level, restoring saved attempts. Reset clears the current attempt.
2. Switch to Computer. Choose minimum corrections, then Next or Run. Pause, inspect a previous event and skip to the answer. Switch back to verify the user board is unchanged.
3. Open Compare. Run the current board with your entries, then all boards with sample mistakes. Try Optimization case 1 to see genuine pruning. Download the table with Export CSV.
4. Open How to play for examples and pseudocode. See [ALGORITHMS.md](ALGORITHMS.md) for proofs and [VIVA.md](VIVA.md) for practice.

## Files and ownership

- index.html and css/ — layout, board and responsive rules
- fonts/ — local typefaces and licenses
- js/main.js, game.js, board.js — navigation, state, controls and drawing
- js/data.js, puzzles.js — compact original data and normalized constraints. Each pair uses row-major cell IDs ordered smaller first.
- js/validation.js — local checks, solution counting, objective and bound
- js/metrics.js, solvers.js, visualization.js — common runner, registry and playback
- js/comparison.js, benchmark.js — controls, charts, CSV and worker
- js/priorityQueue.js — binary min-heap
- js/guide.js — rules and expandable explanations
- tests/solverTests.js and package.json — Node correctness suite

| Member | Name | Registration | Responsibility | File under js/algorithms/ |
|---|---|---|---|---|
| 1 | [name] | [ID] | Standard Backtracking | backtracking.js |
| 2 | [name] | [ID] | MRV Backtracking | mrvBacktracking.js |
| 3 | [name] | [ID] | Depth-First Branch and Bound | dfsBranchBound.js |
| 4 | [name] | [ID] | Best-First Branch and Bound | bestFirstBranchBound.js |

Each member should independently implement and explain their assigned method according to course rules. This code supplies a working reference. File separation alone cannot establish individual authorship.

## Testing

Run `node tests/solverTests.js` or `npm test` with modern Node (tested with 26). An independent enumerator builds all 576 Latin squares of order four and filters them against clues and signs. The suite checks optimality, trace endpoints, input immutability, uniqueness, heap order, validation, infeasible inputs and lower bounds. Two measured benchmark tables precede the success line.

For UI regression, repeat the demonstration at 360, 390, 768, 1024, 1366 and 1920 pixels. Try arrows, digits, Delete, Backspace, pause, reload, reset, changing algorithms mid-run and opening the CSV. At narrow widths the results table scrolls within its container.

## GitHub Pages

Commit this directory at the repository root, including fonts, and push to GitHub. In Settings → Pages choose deployment from a branch, select the branch and /(root), and save. Open the published address and test Compare. Imports use relative paths, including the worker. Progress belongs to the browser origin and stays on the original device.

## Faculty checklist

- [x] Grid game and selection rationale — problem and motivation above
- [x] Visual play for humans and computers — Play, both mode tabs
- [x] Multiple computer strategies — four separate solver modules
- [x] Two backtracking and two branch and bound designs — ownership table and ALGORITHMS.md
- [x] Performance analysis including moves — Compare shows valid placements plus checks, nodes, backtracks, bounds, time and other metrics
- [ ] Team must confirm the allowed-source listing and prior-year exclusion with faculty. The supplied reference alone does not establish eligibility.
- [ ] Team must complete the official sheet and individual implementation and viva obligations. No external records were edited.

## Scope

Four puzzles per difficulty. Easy has five clues and 15–21 standard-search nodes, Medium three and 36–61, Hard one and 118–207. These are deterministic search-based categories, not human study results. Only 4×4 play is included. Unique boards limit solution-quality comparisons. The two separate optimization instances allow different completions. Browser timers, hardware and background activity affect short timings. Full traces are practical at this size. Storage can be unavailable in restricted browsers.
