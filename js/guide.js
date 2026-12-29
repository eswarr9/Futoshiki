import { $, draw } from "./board.js";
import { puzzles } from "./puzzles.js";
const chapters = [
  [
    "Standard Backtracking",
    "Recursive depth-first search fills the first blank in reading order. Test values in ascending order and undo a choice when returning to try another. Keep the cheapest complete board. With no preferences the first completion costs zero.",
    "search(depth)\n  cell = first blank\n  if none: score and save if cheaper, return true\n  found = false\n  for n = 1 to N\n    if illegal: continue\n    place n\n    ok = search(depth + 1)\n    if bestCost = 0: return true\n    found = found OR ok\n    erase n\n  return found",
    "Suppose a row reads 1, 2, _, _. Try 1 and 2 and reject both. Place 3 if its column permits it. If 4 then fails in the last column, remove 3 and try 4 in the third cell.",
    "Finding the blank and testing N candidates at O(N) each cost O(N²) per node. Scoring and saving also cost O(N²). Time is O(T N²). Extra search space is O(E + 1) for constant-size frames.",
    "The order makes traces easy to reproduce. A contradiction in a later row can remain hidden for many calls.",
  ],
  [
    "MRV Backtracking",
    "Minimum Remaining Values uses recursive search with dynamic ordering. Scan blanks in reading order, retaining the first shortest list. Stop the scan at an empty list. Recurse only on the selected legal values, in ascending order.",
    "search(depth)\n  choice = first shortest legal list among blanks\n  if no blanks: score and save if cheaper, return true\n  if list empty: return false\n  found = false\n  for n in choice.values\n    place n at choice\n    ok = search(depth + 1)\n    if bestCost = 0: return true\n    found = found OR ok\n    erase n\n  return found",
    "The first blank allows 2 or 4. A later blank allows only 2. Fill the latter first. If it shares a column with the first, the first now has only 4.",
    "A scan visits N² positions and generates at most E lists of N candidates at O(N) per test. Time is O(T (E + 1) N²). Each active frame can retain N values, so extra search space is O(1 + EN).",
    "Forced moves often reduce branching. Rebuilding candidate lists can cost more than the calls saved.",
  ],
  [
    "Depth-First Branch and Bound",
    "Search one path at a time in reading order. Carry the cost g already paid. Save a cheaper completion as the incumbent. Prune when g reaches the incumbent cost because future corrections cannot reduce it.",
    "search(depth, g)\n  if g ≥ bestCost: return false\n  cell = first blank\n  if none: save board and g, return true\n  improved = false\n  for n in ascending legal values\n    place n\n    if search(depth + 1, g + change(cell,n)):\n      improved = true\n    erase n\n    if bestCost = 0: return true\n  return improved",
    "First find a solution with two corrections. A new path already has one change. Placing 3 where 2 was preferred raises g to two. Discard the child even if 3 is legal.",
    "The bound takes constant time after each assignment. As in standard search, each node costs O(N²), giving O(T N²) time. Legal lists occupy O(1 + EN) extra stack and candidate space.",
    "It needs no frontier and may skip many completions. Until the first solution the bound eliminates nothing.",
  ],
  [
    "Best-First Branch and Bound",
    "Use a binary min-heap. Prioritize lower bounds, then greater depth, then earlier insertion. Copy the parent for every legal child. The next removal may return to a completely different branch.",
    "push original with g = 0 and LB(original,0)\nwhile heap is nonempty\n  if minimum LB ≥ bestCost: break\n  pop minimum state\n  if complete: return its board\n  cell = first blank\n  for n in ascending legal values\n    child = copy board and place n\n    g2 = g + change(cell,n)\n    b = LB(child,g2)\n    if b ≥ bestCost: discard child\n    else if complete: save child and g2\n    else: push child with g2, b, depth+1, next order\nreturn best board",
    "A state has paid one correction. Two unfilled preferences already duplicate values in their columns. Its bound is three. Expand another state with bound two first. If that yields cost two, discard all states bounded at three.",
    "Each generated edge needs an O(N²) copy, an O(N² + EN) bound scan and at most O(log(F + 1)) heap work for insertion and later removal. Summing over at most T nodes and T − 1 edges gives O(T (N² + EN + log(F + 1))) time. Heap boards need O(F N²) extra space for peak frontier F ≥ 1.",
    "A stronger bound can prioritize cheaper paths. Copying boards and retaining the frontier may dominate runtime and memory.",
  ],
];
$("guide").innerHTML = `<h1>How to play</h1>
<h2>What is Futoshiki?</h2>
<div class="board mini" id="example"></div>
<p>Futoshiki is a number puzzle with inequality signs. Fill each row and column with 1, 2, 3 and 4 exactly once. Dark clues stay fixed.</p>
<p>The open side always faces the larger number. Read 2 &lt; 4 as “two is smaller than four”. A ∧ between cells means the upper number is smaller. A ∨ means the upper number is larger.</p>
<p>In the example, row 1 needs 1 and 4. The second cell is smaller than 3, so it must be 1. That leaves 4 for the last cell.</p>
<h2>User mode</h2><p>Tap a square or move with arrow keys. Enter a number using the keypad or keyboard. Erase with Delete or Backspace. Check reviews all entries. Hint places one value. Each edit, hint, undo or redo counts as a move. Reset clears this puzzle. New puzzle cycles through four saved boards per difficulty.</p>
<h2>Computer mode</h2><p>Choose a search and step through its decisions. Each run starts from the fixed clues. Your entries stay saved separately. In minimum-correction mode, each changed entry costs one. Keeping an entry or filling a blank is free. With five entries and two replacements, the cost is two.</p>
<p>Without preferences every solution costs zero. Unique boards force the same final cost. Compare includes two cases with multiple solutions where choosing a cheaper completion matters.</p>
<h2>Algorithms</h2>
<p>A branch is a choice of value. A bound is a guaranteed minimum cost for that branch. The incumbent is the best complete board seen so far. Its cost starts at infinity. Pruning skips branches unable to beat it. A rule violation is a separate rejection.</p><p>Best-first uses LB = g + h. Count each changed assigned preference in g. Count each still-empty preferred cell whose preferred number is already illegal in h. Assignments only add restrictions below a node, so every counted change is unavoidable. The sets are disjoint. Once the smallest pending bound reaches the incumbent cost, no remaining solution can improve it.</p><p>N is the side length and E counts blanks in the original clues. A tree with up to N children at each of E levels has at most T = 1 + N + … + N^E = O(N^E) nodes for N ≥ 2. Each validity test scans a row, a column and at most four adjacent signs. All methods additionally use O(N²) working and saved board space. Recording S events adds O(S N²) time and space, excluded from benchmarks.</p>
`;
for (const [name, idea, code, example, complexity, tradeoff] of chapters) {
  $("guide").insertAdjacentHTML(
    "beforeend",
    "<details><summary>" +
      name +
      "</summary><p>" +
      idea +
      "</p><pre>" +
      code +
      "</pre><p>" +
      example +
      "</p><p>" +
      complexity +
      "</p><p>" +
      tradeoff +
      "</p></details>",
  );
}
draw($("example"), puzzles[0], puzzles[0].clues);
