# Futoshiki viva practice

Trace a puzzle by hand before using these answers. For a measurement question, name the input, objective, metric and device.

## Shared questions

1. **Why choose Futoshiki?** Its small grid makes every search decision visible, and inequalities add interactions beyond duplicate checking.

2. **Why is it a constraint satisfaction problem?** Blanks are variables, numbers are finite domains, and signs and uniqueness are constraints.

3. **How do the four algorithms differ?** Standard chooses by position, MRV by domain size, depth-first bounding adds a running cost test, and best-first orders pending boards by estimated minimum cost.

4. **Why use MRV?** A nearly forced cell limits immediate branching and can reveal failure early.

5. **What is the state-space tree?** The root holds clues. Each edge places one value. A node represents the resulting partial assignment.

6. **What is a promising node?** One that passes current constraints and, when optimizing with bounds, can still beat the incumbent according to its bound.

7. **What is a bound?** A guaranteed limit. Here a lower bound is a cost no completion below the node can beat.

8. **What is the incumbent?** The cheapest complete legal board found so far.

9. **How does branch and bound differ from backtracking?** It can discard a legal partial assignment if it cannot improve solution cost.

10. **Why introduce corrections?** Every completion fills the same blanks. Preserving player choices gives completions a meaningful score.

11. **Why is the lower bound admissible?** Paid changes are permanent. Each counted unfilled preference already conflicts with a permanent assignment on this path.

12. **Why use a priority queue?** It exposes the smallest bound and lets us change branches efficiently.

13. **Which algorithm performed best and why?** Define the measure first. In case 1 best-first removed only 35 states because it prioritized low bounds. Check the live median for elapsed time. Node accounting differs by search.

14. **Why can an optimized algorithm take longer?** MRV builds lists and best-first copies boards, checks preferences and maintains a heap.

15. **How is comparison fair?** Use identical inputs, rotate order, warm up, disable recording, time repeated searches, validate outputs and report medians.

16. **Why so little pruning on ordinary puzzles?** With no preferences every bound is zero. Until a solution appears the incumbent is infinite, then optimality is immediate.

17. **How do we prove correctness?** Check clues first, preserve constraints at each assignment, cover legal alternatives and prove any skipped branch cannot improve cost.

18. **What if no solution exists?** Search exhausts all possibilities or rejects invalid clues. The result is null with validity false and no cost.

19. **What if there are many solutions?** Ordinary solving takes the first. Correction solving returns one cheapest board. Equal-cost boards may differ.

20. **How could the project grow?** Add independently verified 5×5 instances and stream traces to limit memory. Recheck search cost before enabling larger boards.

## Member 1 — Standard Backtracking

1. **Where do I start reading?** Open backtracking.js. The outer function creates an empty incumbent and calls search at depth zero.

2. **Which cell comes first?** The first zero encountered scanning rows from top to bottom and columns left to right.

3. **Which number comes first?** Test 1, then proceed through N until successful or exhausted.

4. **What exactly does isValid check?** Integer range, row, column and incident signs with assigned neighbours.

5. **Why ignore an empty neighbour?** Its future value is unknown. The sign is checked when both ends have values.

6. **What is the base case?** No zero remains. Score the board, save an improvement and return success.

7. **Why undo a placement?** Sibling branches must begin from their common parent.

8. **Why copy the best board?** Undo operations mutate the working array. An alias would lose the answer.

9. **When can the first solution be insufficient?** If it changes preferences, a different complete board may cost less. Keep searching until zero or exhaustion.

10. **What is the worst-case cost?** At most a geometric tree of O(N^E) nodes with O(N²) work each. Frames occupy O(E + 1) beyond board storage.

## Member 2 — MRV Backtracking

1. **What does MRV stand for?** Minimum Remaining Values. Select the blank with the smallest legal domain.

2. **How is a domain built?** Call isValid for 1 through N and retain legal numbers in order.

3. **How do ties work?** Only replace the best list when a strictly shorter list appears, preserving row-major ties.

4. **Why keep scanning after finding a singleton?** Another blank may have no candidate, proving failure immediately.

5. **What happens at a zero domain?** Record a dead end and return false without placing a number.

6. **Does MRV change value ordering?** No. Candidate values remain ascending.

7. **Can MRV lose a solution?** No. Every completion must choose one legal value at whichever cell MRV selects.

8. **Why regenerate lists after a placement?** Row, column or inequality restrictions may have changed, so previous lists can be stale.

9. **How is minimum cost found?** Compare complete boards and retain the cheapest. Only zero guarantees early optimality without bounds.

10. **What time and storage overheads arise?** At most E lists of N tests costing O(N) each per scan plus grid traversal. Active frames retain up to O(EN) values. Case 1 uses more checks than standard despite fewer calls.

## Member 3 — Depth-First Branch and Bound

1. **What is the objective in dfsBranchBound.js?** Minimize changed nonempty player entries while satisfying every original clue and rule.

2. **What is a branch here?** Assigning one legal value to the first blank and recursively exploring that choice.

3. **What does g mean?** The number of preferences already changed on this path.

4. **What does filling an unpreferred cell cost?** Zero. Matching a preference also costs zero.

5. **Why start bestCost at infinity?** Before any solution, no finite upper limit has been established.

6. **Why is g a safe bound?** Each future step adds zero or one, so a descendant cannot cost less.

7. **Why prune at equality?** We need one optimum. Tying the incumbent cannot improve it.

8. **How does pruning differ from rejection?** A repeated value is illegal. A legal placement may still lead to a branch too costly to improve the result.

9. **How do sibling calls restore cost?** A numeric argument carries the new total by value. Undo only needs to clear the board cell.

10. **What are the worst-case costs?** Weak bounds may leave O(N^E) states with O(N²) work each. Candidate lists use O(1 + EN) extra space in addition to boards.

## Member 4 — Best-First Branch and Bound

1. **What does a heap entry store?** An isolated board, paid cost, lower bound, depth and insertion order.

2. **How does the comparator break ties?** Lower bound wins, then greater depth, then earlier insertion.

3. **How does insertion work?** Append conceptually at the end and shift worse parents down until the new entry fits.

4. **How does removal work?** Take the root and move the last item down through the better child until heap order holds.

5. **What is h?** The number of unassigned preferences already illegal against the current board.

6. **Why is there no double counting?** g covers assigned cells and h covers blank cells. Each blank contributes at most once regardless of violations.

7. **Can h underestimate?** Yes. Two unassigned preferences may conflict with each other while individually still legal.

8. **Why copy each board?** Pending states must survive later sibling assignments. Copies also let playback show actual queue transitions.

9. **When can the search stop?** When the heap empties or its smallest bound reaches the best complete cost. No queued descendant can improve it.

10. **What costs dominate?** A board copy needs O(N²), a bound scan O(N² + EN), and heap updates O(log(F + 1)). F pending boards occupy O(F N²).
