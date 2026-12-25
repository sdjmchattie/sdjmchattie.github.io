---
date: 2026-12-09
title: "Advent of Code 2026: Day 09"
description: |-
  Day 9 of Advent of Code 2026 turns a damaged circuit board into a tough loop-deduction puzzle in Python.
  See how switching from cell symbols to edge states unlocked both parts, and how Google Gemini 4 Hydrogen's worklist and disjoint-set union ran over 200x faster despite messy code.
slug: aoc-2026-python-day-09
image: /images/posts/2026/12-09-aoc-2026-python-day-09.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 9 of [Advent of Code](https://adventofcode.com/2026/day/9) 2026 is a gruelling circuit-board deduction puzzle in [Python](https://www.python.org/) that proved tough even for experienced puzzle solvers.
After a nudge from [Google Gemini](https://deepmind.google/technologies/gemini/) chat to model cell edges instead of pipe symbols, I built a clean edge-propagation solver, while Gemini 4 Hydrogen somehow solved both parts in under a minute each and ran over 200x faster using a [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) worklist and a [disjoint-set union](https://en.wikipedia.org/wiki/Disjoint-set_data_structure).

- **The puzzle:** Deduce missing circuit traces on a 2D grid where every non-blocked tile connects in exactly two orthogonal directions, first using local rules (Part 1) and then enforcing a single connected loop across the whole board (Part 2).
- **My approach:** Model each cell's four edges as `UNKNOWN`, `ON`, or `OFF`, repeatedly scan the grid to apply degree-2 rules, and brute-force check adjacent cell pairs for premature sub-loops in Part 2.
- **Gemini's approach:** Store shared vertical and horizontal edges directly in flat 2D arrays, drive [constraint propagation](https://en.wikipedia.org/wiki/Constraint_satisfaction_problem#Constraint_propagation) with a worklist queue, and track connected components with a disjoint-set union.
- **Speed vs readability:** My modular `Segment` and `Grid2D` code is far easier to read than Gemini's dense rat's nest of loops and closures, yet Gemini crushed the benchmark (`58.275 ms` total vs `11879.852 ms`).
{{< /tldr >}}

Day 9 of my [Advent of Code](https://adventofcode.com/2026/day/9) 2026 series in [Python](https://www.python.org/) was a brutal jump in difficulty after [Day 8's index-maths sprint]({{< ref "12-08-aoc-2026-python-day-08" >}}).
Even seasoned puzzle solvers on YouTube found today's grid deduction tough, making it the hardest challenge of the year so far.

Somehow, [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort pulled off another miracle despite being the lightest model in the Gemini 4 lineup, solving Part 1 in 52 seconds and Part 2 in 42 seconds.
You can follow the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and browse every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 9: Peaceful Parlor

The Elves stop by an ice cream parlour, only to find the soft-serve machine's mainboard out of action.
You're handed a 2D grid sketch of the board showing solid obstructions (`#`), surviving straight and corner circuit traces (`|`, `-`, `F`, `7`, `L`, `J`), and damaged traces (`.`) that need reconstructing.
You can read the full story and worked example on the [Advent of Code Day 9 puzzle page](https://adventofcode.com/2026/day/9).

Much like classic pencil-and-paper loop puzzles such as [Yajilin](https://en.wikipedia.org/wiki/Yajilin), every non-obstruction tile must connect to neighbours in exactly two of the four cardinal directions, and connected traces must match across shared borders.
Each trace shape carries a base print time (2, 3, 5, 7, 11, or 13 microseconds) multiplied by a position factor of $1 + y + 1000x$.
From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Apply local connectivity rules to deduce as many damaged traces as possible, then sum the weighted print times for all known and uniquely determined tiles.
- **Part 2:** Enforce the global rule that all non-obstruction tiles must form one single connected circuit (a [Hamiltonian cycle](https://en.wikipedia.org/wiki/Hamiltonian_path) across every trace tile), resolve every remaining `.`, and compute the total print time.

## My Hand-Written Python Solution

I originally tackled this puzzle by trying to extend the grid items using the pipe symbols (`|`, `-`, `F`, `7`, `L`, `J`) themselves.
That got me through Part 1, but as soon as Part 2 appeared, I realised I wasn't going to be able to fill in the remaining holes in the diagram with symbol matching alone.

I gave in and asked Gemini chat for a few tips, and it pointed me towards modelling the four edges around each cell instead of the cells themselves.
That single shift made Part 1 look far cleaner once the rules were clear, and Part 2 became a natural extension on top of it.
I'm pleased to have written the code myself, even if it's a shame I didn't discover the edge-based framing independently.

You can view the complete file in [by_hand/day09.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day09.py).

### Edge-state propagation and brute-force sub-loop checks

Each cell is wrapped in a `Segment` object storing its four cardinal edges as an [`enum.Enum`](https://docs.python.org/3/library/enum.html#enum.Enum) (`State.UNKNOWN`, `State.OFF`, or `State.ON`) inside my reusable `Grid2D` helper.
Once `prepare_input` turns off the outer grid borders and copies known neighbour states, here's the core solver that handles both parts:

```python
def _apply_pair_rules(circuit: Grid2D[Segment]) -> bool:
    return_val = False
    changed = True
    while changed:
        changed = False
        for x in range(circuit.width):
            for y in range(circuit.height):
                if (segment := circuit[x, y]) is None or segment.resolved:
                    continue

                for two_state, opp_state in (
                    (State.ON, State.OFF),
                    (State.OFF, State.ON),
                ):
                    two_edges = {d for d, s in segment.edges.items() if s == two_state}
                    if len(two_edges) == 2:
                        for dir in ORTHOGONAL_DIRS - two_edges:
                            segment.edges[dir] = opp_state
                            adjacent = circuit.adjacent_value(x, y, dir)
                            if adjacent:
                                adjacent.edges[dir.opposite()] = opp_state
                        changed = True
                        return_val = True

    return return_val


def _find_loop(circuit: Grid2D[Segment], x: int, y: int) -> set[tuple]:
    processed = set()
    loop = {(x, y)}

    # Return early if this is not an unknown starting location
    if (start := circuit[x, y]) is not None and start.resolved:
        return loop

    while coords := next(iter(loop - processed), None):
        processed.add(coords)
        sx, sy = coords
        if (segment := circuit[sx, sy]) is None:
            continue

        for dir in {k for k, v in segment.edges.items() if v == State.ON}:
            loop.add(dir.move(sx, sy))

    return loop


def _apply_loop_rule(circuit: Grid2D[Segment]) -> bool:
    return_val = False

    # Check for horizontal loop end pairs
    for x in range(circuit.width - 1):
        for y in range(circuit.height):
            if (left := circuit[x, y]) is None or (right := circuit[x + 1, y]) is None:
                continue

            left_loop = _find_loop(circuit, x, y)
            right_loop = _find_loop(circuit, x + 1, y)
            if len(left_loop) > 1 and left_loop == right_loop:
                left.edges[Direction.E] = State.OFF
                right.edges[Direction.W] = State.OFF
                return_val = True

    # Check for vertical loop end pairs
    for x in range(circuit.width):
        for y in range(circuit.height - 1):
            if (top := circuit[x, y]) is None or (bottom := circuit[x, y + 1]) is None:
                continue

            top_loop = _find_loop(circuit, x, y)
            bottom_loop = _find_loop(circuit, x, y + 1)
            if len(top_loop) > 1 and top_loop == bottom_loop:
                top.edges[Direction.S] = State.OFF
                bottom.edges[Direction.N] = State.OFF
                return_val = True

    return return_val


def _solve(circuit: Grid2D[Segment], short_loop_rule: bool = False):
    while True:
        pair_rule = _apply_pair_rules(circuit)
        if short_loop_rule:
            loop_rule = _apply_loop_rule(circuit)
        else:
            loop_rule = False

        if not pair_rule and not loop_rule:
            break
```

In `_apply_pair_rules`, you repeatedly sweep the grid looking for unresolved segments where exactly two edges are already `State.ON` or `State.OFF`.
Because every valid trace tile has degree 2, finding two `ON` edges forces the remaining two edges `OFF`, and finding two `OFF` edges forces the remaining two `ON`, mirroring each update onto the neighbouring cell's opposite edge.

For Part 2, `_apply_loop_rule` brute-forces every horizontal and vertical pair of adjacent cells on the board.
Using `_find_loop`, you walk along `State.ON` edges from each endpoint with [`next`](https://docs.python.org/3/library/functions.html#next) and [`iter`](https://docs.python.org/3/library/functions.html#iter) over a [`set`](https://docs.python.org/3/library/stdtypes.html#set) difference to gather its current connected chain.
If both adjacent cells already belong to the same chain, connecting them would seal off a premature sub-loop, so you turn their shared edge `State.OFF` and hand control back to `_apply_pair_rules` until the whole board resolves.

There's a subtle bug in `_apply_loop_rule` as written: it doesn't skip pairs whose shared edge is already known (`left.edges[Direction.E] != State.UNKNOWN` or `top.edges[Direction.S] != State.UNKNOWN`).
It didn't stop my puzzle input from solving accurately, but in general an unguarded check can overwrite an already-`State.ON` shared edge with `State.OFF`, or repeatedly set `return_val = True` on an already-`State.OFF` edge and loop indefinitely.
To be strictly correct, both `if` guards should also check that the shared edge is still `State.UNKNOWN` before comparing the two chains.

## Gemini 4 Hydrogen's Solution

Despite being the weakest model in the Gemini 4 lineup, Gemini 4 Hydrogen on Medium effort solved Part 1 in 52 seconds and Part 2 in 42 seconds without needing to escalate to Neon or Carbon.
Its implementation is a horrible rat's nest of loops, nested closures, and raw index variables packed into a single 178-line `_solve_grid` function, yet the underlying algorithm is seriously fast.
You can inspect the full code in [gemini/day09.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day09.py).

### Worklist propagation and disjoint-set union

Rather than storing four edges per cell object, Gemini stores shared vertical edges in `v_edges` (`(rows + 1) x cols`) and horizontal edges in `h_edges` (`rows x (cols + 1)`), using `True`, `False`, or `None`.
Here are the core data structures and loops from `_solve_grid`:

```python
    parent = list(range(rows * cols))
    comp_size = [1] * (rows * cols)

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: int, b: int) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            if comp_size[ra] < comp_size[rb]:
                ra, rb = rb, ra
            parent[rb] = ra
            comp_size[ra] += comp_size[rb]

    queue: deque[tuple[int, int]] = deque()
    in_queue: set[tuple[int, int]] = set()

    def set_edge_v(er: int, ec: int, val: bool) -> None:
        if v_edges[er][ec] is not None:
            return
        v_edges[er][ec] = val
        if val and prevent_subloops:
            union((er - 1) * cols + ec, er * cols + ec)
        for nr in (er - 1, er):
            if 0 <= nr < rows and grid[nr][ec] == "." and (nr, ec) not in in_queue:
                queue.append((nr, ec))
                in_queue.add((nr, ec))

    # ... symmetric set_edge_h and initial seeding omitted ...

    while True:
        # Propagate degree-2 constraints.
        while queue:
            r, c = queue.popleft()
            in_queue.discard((r, c))

            edges = (
                v_edges[r][c],
                v_edges[r + 1][c],
                h_edges[r][c],
                h_edges[r][c + 1],
            )
            true_count = sum(1 for e in edges if e is True)
            false_count = sum(1 for e in edges if e is False)

            if true_count + false_count == 4:
                continue

            fill_val: bool | None = None
            if true_count == 2:
                fill_val = False
            elif false_count == 2:
                fill_val = True

            if fill_val is not None:
                if v_edges[r][c] is None:
                    set_edge_v(r, c, fill_val)
                if v_edges[r + 1][c] is None:
                    set_edge_v(r + 1, c, fill_val)
                if h_edges[r][c] is None:
                    set_edge_h(r, c, fill_val)
                if h_edges[r][c + 1] is None:
                    set_edge_h(r, c + 1, fill_val)

        if not prevent_subloops:
            break

        # Eliminate any unknown edge that would prematurely close a sub-loop.
        made_progress = False
        next_unknown_v: list[tuple[int, int]] = []
        for r, c in unknown_v:
            if v_edges[r][c] is not None:
                continue
            ra = find((r - 1) * cols + c)
            rb = find(r * cols + c)
            if ra == rb and comp_size[ra] < total_trace:
                set_edge_v(r, c, False)
                made_progress = True
            else:
                next_unknown_v.append((r, c))
        unknown_v = next_unknown_v

        # ... symmetric pass over unknown_h omitted ...

        if not made_progress:
            break
```

Instead of rescanning the whole grid on every pass, you drive [constraint propagation](https://en.wikipedia.org/wiki/Constraint_satisfaction_problem#Constraint_propagation) with a [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) worklist (essentially a [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) queue).
Whenever `set_edge_v` or `set_edge_h` locks in an edge, it enqueues only the two adjacent `.` cells that might now have two `True` or two `False` edges.

For Part 2, Gemini layers a [disjoint-set union](https://en.wikipedia.org/wiki/Disjoint-set_data_structure) (DSU) with path halving and union by size over flattened cell indices `r * cols + c`.
Every time an edge becomes `True`, its two endpoints are merged in `union`, and when the worklist empties, the solver scans only the shrinking `unknown_v` and `unknown_h` lists.
If `find(a) == find(b)` and `comp_size[ra] < total_trace`, enabling that edge would close a premature sub-loop before visiting every trace tile, so it marks the edge `False` and wakes up the worklist again.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings showed a dramatic gap on both parts:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day09.py`) | 357.470 ms | 11522.382 ms | 11879.852 ms |
| Gemini 4 Hydrogen (`gemini/day09.py`) | 27.213 ms | 31.062 ms | 58.275 ms |

Gemini 4 Hydrogen was roughly 13x faster on Part 1 (`27.213 ms` versus `357.470 ms`, a 92.4% reduction) and around 371x faster on Part 2 (`31.062 ms` versus `11522.382 ms`, a 99.7% reduction).
Across both parts combined, Gemini ran over 200x faster, cutting total runtime from nearly 12 seconds down to `58.275 ms`.

### Readability versus algorithmic efficiency

Both solutions express the exact same logical deduction rules, so the massive runtime gap comes down to data structures and how often work is repeated.
In [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation), let $N = R \times C$ be the number of cells on the grid:

- **Worklist versus full-grid scans in Part 1:** My `_apply_pair_rules` loops across every cell on every pass until nothing changes, allocating temporary sets (`two_edges` and `ORTHOGONAL_DIRS - two_edges`) along the way. Gemini's `deque` worklist only visits a cell when one of its four incident edges actually changes, keeping propagation linear at $O(N)$ and avoiding redundant checks in [CPython](https://www.python.org/).
- **Disjoint-set union versus repeated traversals in Part 2:** My `_apply_loop_rule` checks every adjacent pair on the grid (including edges that are already resolved) and runs `_find_loop` from scratch on both endpoints, computing a fresh `loop - processed` set difference on every step of the walk. Gemini's DSU answers each connectivity check in amortised $O(\alpha(N))$ time (where $\alpha$ is the [inverse Ackermann function](https://en.wikipedia.org/wiki/Ackermann_function#Inverse)) while pruning `unknown_v` and `unknown_h` so already-solved edges are never revisited.
- **Maintainability trade-off:** Looking at the code side by side, I'd much rather maintain my `by_hand/day09.py`. Separating `Segment`, `_apply_pair_rules`, `_find_loop`, and `_apply_loop_rule` makes the logic immediately obvious (and `Segment.__str__` even renders the board with Unicode box-drawing characters for debugging), whereas Gemini's single `_solve_grid` function mixes raw coordinate maths, duplicated vertical/horizontal loops, and four nested closures into a dense wall of code.

Even though 11.5 seconds is sluggish next to Gemini's 31 milliseconds, it's fast enough to get the gold star on a very tough puzzle.
If I ever wanted to speed my version up, swapping `_find_loop` for a DSU and only scanning unresolved edges would capture almost all of Gemini's gain without sacrificing the clean structure.

## Wrapping Up

Day 9 was the toughest Advent of Code 2026 puzzle yet, and switching from pipe symbols to cell edges was the breakthrough that made both parts click.
Gemini 4 Hydrogen continues its remarkable streak by solving the hardest day of the year in under a minute per part, delivering a 200x speedup with a worklist and disjoint-set union even if the code itself is a tangled rat's nest.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 10 as the final stretch of this year's calendar begins!
