---
date: 2026-12-10
title: "Advent of Code 2026: Day 10"
description: |-
  Day 10 of Advent of Code 2026 sends teams of robots across frozen crystal mazes in Python, first individually and then under synchronised broadcast commands.
  See why Part 2 forced me to break my no-AI-code rule to adopt A* search, and how Google Gemini 4 Hydrogen went 10 for 10 with a dense, integer-indexed solver that ran 3.6x faster.
slug: aoc-2026-python-day-10
image: /images/posts/2026/12-10-aoc-2026-python-day-10.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 10 of [Advent of Code](https://adventofcode.com/2026/day/10) 2026 is a multi-robot pathfinding puzzle in [Python](https://www.python.org/) where plain [Dijkstra's algorithm](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm) crumbles under Part 2's combinatorial explosion.
I broke my personal rule and asked [Google Gemini](https://deepmind.google/technologies/gemini/) chat for an [A* search](https://en.wikipedia.org/wiki/A*_search_algorithm) method to get a readable Part 2 solution, while Gemini 4 Hydrogen solved both parts unguided to go 10 for 10 and ran 3.6x faster using the [Hungarian algorithm](https://en.wikipedia.org/wiki/Hungarian_algorithm) and compact integer transition tables.

- **The puzzle:** Guide robots (`@`) through 2D crystal mazes (`#`) to their shelters (`S`) across multiple regions, moving one robot at a time in Part 1 and broadcasting every directional command to all robots simultaneously in Part 2.
- **My approach:** Precompute exact shelter distances with a reverse [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) and run a readable A* search over robot coordinate tuples using the maximum remaining distance as an [admissible heuristic](https://en.wikipedia.org/wiki/Admissible_heuristic).
- **Gemini's approach:** Pair robots to shelters in Part 1 with BFS and the Hungarian algorithm, then decompose Part 2 regions into [connected components](https://en.wikipedia.org/wiki/Component_(graph_theory)) with integer node IDs and precomputed transition tables for A* search.
- **Speed vs readability:** Both solvers use the same A* heuristic for Part 2, yet Gemini's dense integer indexing cut total runtime from `2410.706 ms` down to `665.847 ms` at the cost of cryptic, unmergeable code that shows why engineers must stay in the loop.
{{< /tldr >}}

Day 10 of my [Advent of Code](https://adventofcode.com/2026/day/10) 2026 series in [Python](https://www.python.org/) shifted gears from [Day 9's circuit-board deduction]({{< ref "12-09-aoc-2026-python-day-09" >}}) to classic grid pathfinding with a brutal synchronised twist.
While Part 1 played right into one of my favourite algorithms, Part 2 exposed how quickly a multi-agent state space can blow up if you don't prune it properly.

Meanwhile, [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort pulled off its tenth consecutive unguided win, making it a perfect 10 for 10 so far.
You can follow the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and browse every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 10: Icy Expanse

The train pulls up beside a vast frozen lake where the Elves are harvesting time crystals.
Your puzzle input is a series of isolated 2D icy regions separated by blank lines, each containing crystal walls (`#`), open paths (`.`), robots (`@`), and shelters (`S`).
You can read the full story and worked examples on the [Advent of Code Day 10 puzzle page](https://adventofcode.com/2026/day/10).

In each region, your goal is to guide every robot onto a shelter in as few directional instructions as possible, then multiply the regional minimums together for your final answer.
From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Send single-step orthogonal moves to one robot at a time so each robot reaches a distinct shelter, summing the minimum moves per region and multiplying the regional totals.
- **Part 2:** Switch to broadcast mode where every directional command applies to all robots in a region at once (blocked robots stay put, and robots already on a shelter step back out if unblocked), finding the shortest command sequence that lands every robot on its shelter simultaneously.

## My Hand-Written Python Solution

I immediately knew how to tackle Part 1 with [Dijkstra's algorithm](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm), which is genuinely one of my favourite solvers to write.
However, plain Dijkstra didn't hold up once multiple robots had to move together in Part 2.
I built a solver that produced the right answer on smaller examples and would eventually have finished on the real input, but it would have taken days to run.

When I couldn't figure out how to slim down the search space myself, I gave in and turned to Gemini chat to understand where optimisations could be made.
I still struggled to translate the explanation into working code, so I asked it to give me a new search method, which finally solved the puzzle.
I've broken my rule of not using AI-generated code in my hand-made solutions, but today simply wouldn't have a Part 2 without that help, and the nice thing is that the resulting method is still clean, readable, and easy to understand.

You can view the complete file in [by_hand/day10.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day10.py).

### Precomputing distances for A* search

After splitting the input into `Grid2D` regions with [`itertools.groupby`](https://docs.python.org/3/library/itertools.html#itertools.groupby), the solver handles both parts with the same [A* search](https://en.wikipedia.org/wiki/A*_search_algorithm) function.
Here's the core distance precomputation and pathfinder:

```python
def _precompute_distances(
    goal: tuple[int, int], region: Grid2D[str]
) -> dict[tuple[int, int], int]:
    dists = {goal: 0}
    queue = deque([goal])

    while queue:
        x, y = queue.popleft()
        next_dist = dists[(x, y)] + 1

        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if region[nx, ny] != "#" and (nx, ny) not in dists:
                dists[(nx, ny)] = next_dist
                queue.append((nx, ny))

    return dists


def _shortest_path(
    starts: tuple[tuple[int, int], ...],
    goals: tuple[tuple[int, int], ...],
    region: Grid2D[str],
) -> int:
    dist_maps = [_precompute_distances(goal, region) for goal in goals]

    def heuristic(positions: tuple[tuple[int, int], ...]) -> int:
        return max(dist_map[pos] for dist_map, pos in zip(dist_maps, positions))

    start_h = heuristic(starts)
    heap = [(start_h, start_h, starts)]
    dists = {starts: 0}

    while heap:
        estimated_total, remaining, current = heappop(heap)
        steps = estimated_total - remaining

        if steps > dists[current]:
            continue

        if current == goals:
            return steps

        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            next_positions = tuple(
                (x, y) if region[x + dx, y + dy] == "#" else (x + dx, y + dy)
                for x, y in current
            )

            if next_positions == current:
                continue

            next_steps = steps + 1
            if next_steps < dists.get(next_positions, 10**9):
                dists[next_positions] = next_steps
                next_remaining = heuristic(next_positions)
                heappush(
                    heap, (next_steps + next_remaining, next_remaining, next_positions)
                )

    return -1
```

First, `_precompute_distances` runs a reverse [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) using a [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) starting from each shelter `goal`.
That produces a dictionary mapping every reachable tile in that robot's compartment to its exact shortest-path distance to the shelter.

Inside `_shortest_path`, you guide a [`heapq`](https://docs.python.org/3/library/heapq.html) priority queue with an [admissible heuristic](https://en.wikipedia.org/wiki/Admissible_heuristic): the maximum individual distance remaining across all robots.
Because a single broadcast command moves each robot by at most one tile, the joint solution can never take fewer steps than the furthest robot's solo distance.
Storing `(next_steps + next_remaining, next_remaining, next_positions)` on the heap breaks ties in favour of states closer to the goal, and for Part 1 you simply call `_shortest_path` on single-element `(robot,)` and `(shelter,)` tuples before multiplying the regional results with [`functools.reduce`](https://docs.python.org/3/library/functools.html#functools.reduce).

## Gemini 4 Hydrogen's Solution

I still can't believe I haven't needed any stronger models across all ten days of Advent of Code so far.
Gemini 4 Hydrogen on Medium effort solved Part 1 in 56 seconds and Part 2 in 45 seconds, and it's starting to look like Hydrogen might make it through the entire calendar without ever needing to escalate to Neon or Carbon.

There was one quirky hiccup during generation: the first time I asked Hydrogen to solve Part 1, the resulting file had invalid syntax.
I suspect the Antigravity IDE broke the formatting that the model provided, so I reset the file and ran the prompt again, after which it succeeded cleanly.
The finished code is nearly impossible to follow at a glance, spanning 315 lines of dense indexing and nested loops, yet it's impressively fast.
You can inspect the full file in [gemini/day10.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day10.py).

### Hungarian matching and integer-indexed A* search

For Part 1, Gemini refuses to assume anything about how robots pair up with shelters.
It runs a BFS from each robot to every reachable shelter to build a cost matrix, then solves the linear assignment problem in $O(k^3)$ time with a hand-rolled [Hungarian algorithm](https://en.wikipedia.org/wiki/Hungarian_algorithm).

For Part 2, Gemini decomposes each region into isolated [connected components](https://en.wikipedia.org/wiki/Component_(graph_theory)), assigns every walkable tile an integer ID, precomputes a 4-directional transition table, and runs A* search over compact integer tuples:

```python
def _solve_region_broadcast(grid: list[str]) -> int:
    height = len(grid)
    width = len(grid[0]) if height > 0 else 0
    dirs = ((0, 1), (0, -1), (1, 0), (-1, 0))

    comp_id: dict[tuple[int, int], int] = {}
    start_ids: list[int] = []
    goal_ids: list[int] = []
    transitions: list[list[list[int]]] = []
    dist_to_goal: list[list[int]] = []

    for y in range(height):
        for x in range(width):
            if grid[y][x] == "#" or (x, y) in comp_id:
                continue

            cid = len(start_ids)
            nodes: list[tuple[int, int]] = []
            node_index: dict[tuple[int, int], int] = {}
            queue = deque([(x, y)])
            comp_id[(x, y)] = cid

            robot_idx = -1
            shelter_idx = -1
            while queue:
                cx, cy = queue.popleft()
                idx = len(nodes)
                nodes.append((cx, cy))
                node_index[(cx, cy)] = idx
                ch = grid[cy][cx]
                if ch == "@":
                    robot_idx = idx
                elif ch == "S":
                    shelter_idx = idx

                for dx, dy in dirs:
                    nx, ny = cx + dx, cy + dy
                    if (
                        0 <= nx < width
                        and 0 <= ny < height
                        and grid[ny][nx] != "#"
                        and (nx, ny) not in comp_id
                    ):
                        comp_id[(nx, ny)] = cid
                        queue.append((nx, ny))

            if robot_idx == -1 or shelter_idx == -1:
                continue

            n_nodes = len(nodes)
            comp_trans: list[list[int]] = []
            for dx, dy in dirs:
                d_trans = [0] * n_nodes
                for u, (ux, uy) in enumerate(nodes):
                    nx, ny = ux + dx, uy + dy
                    d_trans[u] = node_index.get((nx, ny), u)
                comp_trans.append(d_trans)

            dists = [_INF] * n_nodes
            dists[shelter_idx] = 0
            dq = deque([shelter_idx])
            while dq:
                u = dq.popleft()
                nd = dists[u] + 1
                ux, uy = nodes[u]
                for dx, dy in dirs:
                    v = node_index.get((ux + dx, uy + dy))
                    if v is not None and dists[v] == _INF:
                        dists[v] = nd
                        dq.append(v)

            start_ids.append(robot_idx)
            goal_ids.append(shelter_idx)
            transitions.append(comp_trans)
            dist_to_goal.append(dists)

    k = len(start_ids)
    start_state = tuple(start_ids)
    goal_state = tuple(goal_ids)

    h0 = max((dist_to_goal[i][start_state[i]] for i in range(k)), default=0)
    pq: list[tuple[int, int, tuple[int, ...]]] = [(h0, 0, start_state)]
    best_g: dict[tuple[int, ...], int] = {start_state: 0}

    while pq:
        _, g, state = heapq.heappop(pq)
        if state == goal_state:
            return g
        if g > best_g[state]:
            continue

        ng = g + 1
        for d in range(4):
            nxt = [0] * k
            h = 0
            for i in range(k):
                ns = transitions[i][d][state[i]]
                nxt[i] = ns
                di = dist_to_goal[i][ns]
                h = max(h, di)
            nstate = tuple(nxt)
            if ng < best_g.get(nstate, _INF):
                best_g[nstate] = ng
                heapq.heappush(pq, (ng + h, ng, nstate))

    return _INF
```

By flattening every component's walkable tiles into integers `0..n_nodes - 1`, you eliminate 2D coordinate maths and wall checks from the inner A* loop entirely.
Each direction `d` is just an array lookup `transitions[i][d][state[i]]`, and each robot's heuristic distance is another direct list lookup `dist_to_goal[i][ns]`.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings showed Gemini pulling comfortably ahead on both parts:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day10.py`) | 12.841 ms | 2397.865 ms | 2410.706 ms |
| Gemini 4 Hydrogen (`gemini/day10.py`) | 1.363 ms | 664.484 ms | 665.847 ms |

Gemini 4 Hydrogen was roughly 9.4x faster on Part 1 (`1.363 ms` versus `12.841 ms`, an 89.4% reduction) and around 3.6x faster on Part 2 (`664.484 ms` versus `2397.865 ms`, a 72.3% reduction).
Across both parts combined, Gemini ran 3.6x faster, cutting total execution time from `2410.706 ms` down to `665.847 ms`.

### Data representation versus readability

What makes Day 10 especially interesting is that both Part 2 solvers run the exact same algorithm (A* search) with the exact same admissible heuristic ($h(s) = \max_i d_i(s_i)$).
In [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation), both explore a comparable number of joint states, so the 3.6x runtime gap comes down almost entirely to low-level [CPython](https://www.python.org/) overhead:

- **Compact integer states versus nested coordinate tuples:** My solver represents each state as a tuple of `(x, y)` 2-tuples, whereas Gemini packs every robot's position into a single integer ID. Hashing and comparing a flat tuple of $k$ integers is noticeably cheaper in CPython than hashing nested tuples of coordinates.
- **Precomputed transition tables versus live grid lookups:** On every expansion, my loop builds a generator expression, calls `Grid2D.__getitem__` to check for `#` walls, allocates new `(x + dx, y + dy)` tuples, and performs dictionary lookups inside `heuristic`. Gemini pays a tiny upfront cost to build `transitions[i][d][u]` and `dist_to_goal[i][u]`, turning every step in the hot loop into direct list indexing with zero dictionary hashes or coordinate arithmetic.
- **Part 1 early exit versus reusing A\*:** In Part 1, my solver reuses `_shortest_path`, which runs a full reverse BFS over the compartment before also running A* for each robot. Gemini runs a direct forward BFS on raw strings that returns as soon as all shelters are found, which is why it finishes in `1.363 ms` even with the Hungarian algorithm layered on top.

### Maintainability and keeping engineers in the loop

Even though I had to ask Gemini chat for the A* method, `by_hand/day10.py` stays at a tidy 110 lines and reads cleanly from top to bottom.
By contrast, Gemini's 315-line file is a textbook example of competitive-programming style code that falls apart under real-world maintenance.

Both `_min_cost_matching` and `_solve_region_broadcast` are littered with single-character and cryptic variable names like `u`, `v`, `p`, `k`, `d`, `g`, `h`, `ns`, `ng`, `nd`, and `di`.
Worse still, `_solve_region_broadcast` crams four distinct stages into one monolithic function full of deeply nested loops whose purpose is impossible to identify at a glance without tracing every index by hand.

If I were reviewing this code in a pull request for a production project, I'd reject the merge on the spot.
Fast benchmarks and passing tests aren't enough when another developer can't quickly understand what a loop is doing or safely change it six months later.

I could, of course, have asked Gemini to refactor the solution with clearer names, smaller helper functions, and more explicit intent.
That's exactly the point: left unguided on larger problems, AI readily trades clarity for dense, clever code, which is why engineers still need to stay firmly in the loop whenever AI writes substantial solutions.

## Wrapping Up

Day 10 pushed my favourite Dijkstra solver past its breaking point, and while I had to break my no-AI-code rule to get a working A* search for Part 2, the resulting code is still clean enough that I can follow every step.
Gemini 4 Hydrogen, meanwhile, shrugged off an IDE formatting glitch to go 10 for 10 unguided and run 3.6x faster, yet its cryptic naming and opaque nested loops would never pass a real code review without an engineer stepping in to guide it.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 11 to see whether Gemini 4 Hydrogen can keep its unbroken streak alive!
