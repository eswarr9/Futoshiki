# Comparing four Futoshiki searches

## Shared model

A constraint satisfaction problem assigns values to variables while satisfying rules. Here each blank is a variable with domain 1 through N. Each row and column must have distinct entries. A normalized pair (smaller, larger) imposes a strict inequality. Zero denotes a blank. Input coordinates start at zero. Display coordinates start at one.

Backtracking chooses a cell, explores assignments and restores the board between alternatives. Branch and bound additionally uses the cost of a feasible solution to rule out subtrees. All solutions fill the same E cells. Counting filled cells cannot distinguish them.

Only the original clues are hard. The player supplies a separate preference matrix with zero at every fixed or unfilled cell. Changing one preference costs one. For example, keeping three out of five preferences costs two. A missing preference array acts like all zeros.

A branch is a choice of value. A bound is a guaranteed minimum cost for that branch. The incumbent is the best complete board seen so far. Its cost starts at infinity. Pruning skips branches unable to beat it. A rule violation is a separate rejection.

Best-first uses LB = g + h. Count each changed assigned preference in g. Count each still-empty preferred cell whose preferred number is already illegal in h. Assignments only add restrictions below a node, so every counted change is unavoidable. The sets are disjoint. Once the smallest pending bound reaches the incumbent cost, no remaining solution can improve it.

N is the side length and E counts blanks in the original clues. A tree with up to N children at each of E levels has at most T = 1 + N + … + N^E = O(N^E) nodes for N ≥ 2. Each validity test scans a row, a column and at most four adjacent signs. All methods additionally use O(N²) working and saved board space. Recording S events adds O(S N²) time and space, excluded from benchmarks.

## Shared pseudocode and invariants

```
run(clues, preferences = empty)
  copy clues into working board
  reject inconsistent clues or out-of-range nonzeros
  initialize best = null and bestCost = infinity
  call selected search at depth 0 and cost 0 where applicable
  validate returned board against all original constraints
  report board, validity, cost and counters

legal(cell,n)
  reject values outside integers 1 through N
  reject duplicates elsewhere in the row or column
  reject any violation with a filled adjacent comparison partner
  otherwise accept

change(cell,n) = 1 if preference exists and differs, else 0
score(board) = sum of change over completed cells
save(board,cost) = copy or retain isolated board and update bestCost
LB(board,g) = g + count of blanks with a present illegal preference
```

The solver functions receive a working copy, puzzle with adjacency lists, preferences, counters and an optional event recorder. Recursive helpers return success flags. Their outer functions return the saved board or null. Best-first returns a private board directly. Saving a recursive board requires a copy because later calls undo assignments.

**Ordinary mode** passes no preferences. The first complete board costs zero. Both backtrackers and depth-first bounding propagate an immediate stop. Best-first rejects any remaining children or pending states whose bounds reach zero.

**Correction mode** passes the player matrix. Both backtrackers continue after positive-cost solutions, without pruning by cost. At a leaf, compute score and replace the incumbent only for a strict improvement. Both bounding methods accumulate changes as they branch. Equal-cost solutions need no tie search.

## 1. Standard Backtracking

Recursive depth-first search fills the first blank in reading order. Test values in ascending order and undo a choice when returning to try another. Keep the cheapest complete board. With no preferences the first completion costs zero.

```
search(depth)
  cell = first blank
  if none: score and save if cheaper, return true
  found = false
  for n = 1 to N
    if illegal: continue
    place n
    ok = search(depth + 1)
    if bestCost = 0: return true
    found = found OR ok
    erase n
  return found
```

**Example.** Suppose a row reads 1, 2, _, _. Try 1 and 2 and reject both. Place 3 if its column permits it. If 4 then fails in the last column, remove 3 and try 4 in the third cell.

**Cost.** Finding the blank and testing N candidates at O(N) each cost O(N²) per node. Scoring and saving also cost O(N²). Time is O(T N²). Extra search space is O(E + 1) for constant-size frames.

**Trade-off.** The order makes traces easy to reproduce. A contradiction in a later row can remain hidden for many calls.

## 2. MRV Backtracking

Minimum Remaining Values uses recursive search with dynamic ordering. Scan blanks in reading order, retaining the first shortest list. Stop the scan at an empty list. Recurse only on the selected legal values, in ascending order.

```
search(depth)
  choice = first shortest legal list among blanks
  if no blanks: score and save if cheaper, return true
  if list empty: return false
  found = false
  for n in choice.values
    place n at choice
    ok = search(depth + 1)
    if bestCost = 0: return true
    found = found OR ok
    erase n
  return found
```

**Example.** The first blank allows 2 or 4. A later blank allows only 2. Fill the latter first. If it shares a column with the first, the first now has only 4.

**Cost.** A scan visits N² positions and generates at most E lists of N candidates at O(N) per test. Time is O(T (E + 1) N²). Each active frame can retain N values, so extra search space is O(1 + EN).

**Trade-off.** Forced moves often reduce branching. Rebuilding candidate lists can cost more than the calls saved.

## 3. Depth-First Branch and Bound

Search one path at a time in reading order. Carry the cost g already paid. Save a cheaper completion as the incumbent. Prune when g reaches the incumbent cost because future corrections cannot reduce it.

```
search(depth, g)
  if g ≥ bestCost: return false
  cell = first blank
  if none: save board and g, return true
  improved = false
  for n in ascending legal values
    place n
    if search(depth + 1, g + change(cell,n)):
      improved = true
    erase n
    if bestCost = 0: return true
  return improved
```

**Example.** First find a solution with two corrections. A new path already has one change. Placing 3 where 2 was preferred raises g to two. Discard the child even if 3 is legal.

**Cost.** The bound takes constant time after each assignment. As in standard search, each node costs O(N²), giving O(T N²) time. Legal lists occupy O(1 + EN) extra stack and candidate space.

**Trade-off.** It needs no frontier and may skip many completions. Until the first solution the bound eliminates nothing.

## 4. Best-First Branch and Bound

Use a binary min-heap. Prioritize lower bounds, then greater depth, then earlier insertion. Copy the parent for every legal child. The next removal may return to a completely different branch.

```
push original with g = 0 and LB(original,0)
while heap is nonempty
  if minimum LB ≥ bestCost: break
  pop minimum state
  if complete: return its board
  cell = first blank
  for n in ascending legal values
    child = copy board and place n
    g2 = g + change(cell,n)
    b = LB(child,g2)
    if b ≥ bestCost: discard child
    else if complete: save child and g2
    else: push child with g2, b, depth+1, next order
return best board
```

**Example.** A state has paid one correction. Two unfilled preferences already duplicate values in their columns. Its bound is three. Expand another state with bound two first. If that yields cost two, discard all states bounded at three.

**Cost.** Each generated edge needs an O(N²) copy, an O(N² + EN) bound scan and at most O(log(F + 1)) heap work for insertion and later removal. Summing over at most T nodes and T − 1 edges gives O(T (N² + EN + log(F + 1))) time. Heap boards need O(F N²) extra space for peak frontier F ≥ 1.

**Trade-off.** A stronger bound can prioritize cheaper paths. Copying boards and retaining the frontier may dominate runtime and memory.

## Correctness and termination

The runner checks the starting board even when it has no blanks. This closes a gap in a simple “no blanks means success” base case. A placement preserves consistency because only constraints incident to its cell can change. No solver replaces a fixed clue. A full consistent row of N values in 1 through N is a permutation, as is each column. A final independent validation pass checks completeness, clues, ranges, duplicates and signs.

Every step fixes one more cell, so all paths have length at most E. For any valid descendant, its value at the selected blank belongs to the generated legal list. Thus either ordering covers every completion unless a safe early exit or bound intervenes. A blank with no candidates proves failure. MRV ties preserve reading order by replacing the chosen list only on strict decrease.

For depth-first bounding, all further costs are nonnegative. For best-first, the disjoint forced-change argument above proves admissibility even when h misses a conflict between two unassigned preferences. The heap root has minimum bound, so stopping at equality cannot discard a cheaper result. A complete child is scored immediately. Only an already solved root can be popped complete. Ties use deeper states first and insertion order last. Exhaustion with no incumbent means infeasibility.

## Experimental method

Use the same immutable clues and soft entries across methods. The worker rotates the starting algorithm, warms up three batches, then takes the median of 30 batch means (average of the two central values). Each batch repeats a single case 50 times or the selected 12-case workload five times. Sum solver times over cases before comparing sets. Each performance.now interval covers clue consistency and instrumented search. Initial copying, output verification, trace generation, rendering, animation and charting are outside timing. Every result is checked. Non-time counts describe one deterministic workload, summed across cases except for peak values.

- Nodes count recursive entries including pruned calls, or heap removals. A completed child handled at generation is a placement but never a heap removal.
- Checks count candidate tests including MRV lists and bound scans, excluding initial and final audits.
- Placements count legal children, including those later pruned. These measure computer moves separately from player edits.
- Backtracks count reversed choices returning failure, including no improvement for depth-first bounding. Successful unwinding is excluded. Best-first has no recursive reversals.
- Dead ends have no legal child at the chosen cell. Prunes count only cost-bound rejections including queued states discarded together. Zero-cost recursive early returns do not enumerate skipped siblings.
- Depth counts assignments on the deepest generated path. Frontier is peak heap size. Both are storage indicators, never byte measurements.
- Cost counts replaced preferences. Validity requires a complete legal board preserving every clue. Inapplicable measures display N/A.

## Reproducible observations

On optimization case 1, the independent reference finds 12 completions and minimum cost 6. Standard explores 211 states with 796 checks. MRV explores 148 but makes 3,104 checks. Depth-first bounding prunes 17 states. Best-first removes 35 states and holds up to 16 pending. Case 2 has eight completions and optimum 7. The observations show why fewer nodes need not imply less time. Compare fresh measurements on the demonstration machine before drawing speed conclusions.
