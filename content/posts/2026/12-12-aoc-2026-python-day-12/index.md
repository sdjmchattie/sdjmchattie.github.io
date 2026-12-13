---
date: 2026-12-12
title: "Advent of Code 2026: Day 12"
description: |-
  Day 12 of Advent of Code 2026 wraps up the calendar with a surprisingly tough recursive maze in Python that would span billions of columns and rows if expanded directly.
  See how bottom-up graph contraction with BFS and Dijkstra's algorithm collapses nine layers of nesting into under a second, and how Google Gemini 4 Hydrogen completed a 12-for-12 clean sweep in 80 seconds.
slug: aoc-2026-python-day-12
image: /images/posts/2026/12-12-aoc-2026-python-day-12.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 12 of [Advent of Code](https://adventofcode.com/2026/day/12) 2026 ends the event with an unexpectedly meaty recursive pathfinding puzzle in [Python](https://www.python.org/) rather than the usual gentle finale.
Because expanding $19 \times 19$ grids recursively eight times produces a map too vast to hold in memory, both my solution and [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen summarise each room as a compact boundary graph using [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) and [Dijkstra's algorithm](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm) layer by layer.

- **The puzzle:** Compute the shortest path from the western edge to the eastern edge of a recursively nested workshop room after eight recursive expansions followed by a final mundane grid deployment (with no separate Part 2 coding challenge).
- **My approach:** Precompute shortest doorway-to-doorway distances across each mundane room with [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque), then contract nine layers upwards with [`heapq`](https://docs.python.org/3/library/heapq.html) while exploiting the discovery that only central outer doorways ever connect across levels.
- **Gemini's approach:** Build nested boundary-port graphs that track arbitrary border coordinates and automatically prune dead-end ports at every layer, solving the puzzle unguided in 1 minute and 20 seconds for a 12-for-12 clean sweep.
- **Speed vs clarity:** Both approaches share the same underlying algorithm, but Gemini's direct nested dictionary lookups and raw primitive tuples run 2.83x faster (`258.833 ms` versus `732.198 ms`).
{{< /tldr >}}

Normally, the final day of Advent of Code is a relaxed victory lap after a demanding stretch of puzzles.
Day 12 of my [Advent of Code](https://adventofcode.com/2026/day/12) 2026 series in [Python](https://www.python.org/) broke that tradition completely, following [Day 11]({{< ref "12-11-aoc-2026-python-day-11" >}}) with a recursive maze that immediately ruled out brute-force grid expansion.

Even against a finale this involved, [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort solved it completely unguided in just 1 minute and 20 seconds, completing an undefeated 12-for-12 run across the entire event.
You can browse every write-up in the series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and inspect all of the code in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 12: Unfathomable Workshop

The finale takes place inside Santa's space-warping workshop, where each single-character room type comes with two $19 \times 19$ schematics: a recursive blueprint and a mundane floorplan.
In recursive mode, every cell of a room expands into another room type, whereas in mundane mode each cell is simply a wall (`#`) or an open tile (`.`), with a single doorway centred on each outer wall.
You can read the full story and worked examples on the [Advent of Code Day 12 puzzle page](https://adventofcode.com/2026/day/12).

Starting from room `T`, the workshop expands recursively eight times before every remaining room is deployed in mundane mode.
Expanding a $19 \times 19$ grid recursively eight times already yields $19^8 = 16,983,563,041$ sub-rooms along each axis before you even count the individual cells inside the mundane grids, so materialising the full map is completely out of the question.

From an algorithmic perspective, the finale breaks down cleanly:

- **Part 1:** Find the fewest orthogonal steps required to walk from any open cell on the leftmost column of the fully expanded room `T` to any open cell on its rightmost column.
- **Part 2:** As is tradition on the final day of Advent of Code, there's no second coding challenge, with the final star awarded once all earlier stars have been collected.

## My Hand-Written Python Solution

After a busy day on the 12th, I spent time mapping out the strategy in my head before writing a single line of code.
It was clear straight away that I needed a bottom-up contraction technique akin to [dynamic programming](https://en.wikipedia.org/wiki/Dynamic_programming): if you find the shortest distances between the outer edges of each mundane room first, you never need to visit individual floor tiles again.

At the next layer up, you can run [Dijkstra's algorithm](https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm) across each room's $19 \times 19$ recursive grid using those precomputed room distances as internal edge weights and a cost of `1` to step into an adjacent sub-room.
Repeating that contraction nine times (eight recursive layers plus the final mundane deployment) collapses the astronomical grid into a handful of edge-to-edge distances for room `T`.

My main concern was a combinatorial explosion of entrance and exit pairs along the outer borders, since doorways sit 19 cells apart at level 1 and multiply rapidly at deeper levels.
To my relief, expanding every room by a single recursive layer produces a larger map where every off-centre doorway is blocked internally, leaving only the entrances centred on each outer edge connected to one another.

A recursive expansion can narrow a room's connections compared to its mundane map (for instance, in the puzzle's worked example, the mundane version of room `T` links all four edges, while its first recursive layer narrows that down to just East and West), yet it can never conjure up new connections that weren't already permitted by the previous layer.
Because every subsequent layer simply zooms out and composes those same room templates using only the surviving central doorways, [mathematical induction](https://en.wikipedia.org/wiki/Mathematical_induction) guarantees that no off-centre doorway can ever reopen at deeper levels.
Connectivity can only repeat or shrink from one recursion to the next, so it's impossible to connect anything other than the single central doorway on each of the four outer edges (`N`, `E`, `S`, `W`).

Because I knew the implementation would take a fair amount of code and didn't want to sink time into typing it out in case my theory had a flaw, I used Gemini Antigravity as a coding accelerator.
I instructed it to build small pieces of my design one step at a time without ever showing it the puzzle description, checking each step to make sure it was faithfully implementing my architecture rather than introducing its own ideas.
You can view the complete 205-line file in [by_hand/day12.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day12.py).

### Layer-by-layer contraction with BFS and Dijkstra

After parsing each room into a [`@dataclass`](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass) holding its `recursive` and `direct` `Grid2D` maps, the solver shares a generic `_collect_connections` harness written with Python 3.12's [PEP 695](https://peps.python.org/pep-0695/) type parameter syntax across both the base [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) (BFS) pass and the recursive Dijkstra pass:

```python
def _shortest_routes_from(
    grid: Grid2D[str],
    start: tuple[int, int],
    targets: dict[tuple[int, int], Direction],
) -> dict[Direction, int]:
    """BFS shortest path lengths from `start` to all reachable entry `targets`."""
    if grid[start] != ".":
        return {}

    routes: dict[Direction, int] = {}
    visited = {start}
    queue = deque([(start, 0)])

    while queue:
        (x, y), dist = queue.popleft()
        for direction in ORTHOGONAL_DIRS:
            nx, ny = direction.move(x, y)
            nxt = (nx, ny)
            if nxt in visited:
                continue
            try:
                cell = grid[nx, ny]
            except IndexError:
                continue
            if cell != ".":
                continue

            visited.add(nxt)
            next_dist = dist + 1
            if nxt in targets:
                routes[targets[nxt]] = next_dist
            queue.append((nxt, next_dist))

    return routes


def _collect_connections[S](
    rooms: PuzzleInput,
    get_grid: Callable[[Room], Grid2D[str]],
    make_entries: Callable[[Grid2D[str]], dict[Direction, S]],
    find_routes: Callable[[Grid2D[str], S, dict[S, Direction]], dict[Direction, int]],
) -> Connections:
    """Compute N/E/S/W shortest-path connection maps for every room."""
    connections: Connections = {}
    for room in rooms.values():
        grid = get_grid(room)
        entries = make_entries(grid)
        state_to_dir = {state: direction for direction, state in entries.items()}
        connections[room.name] = {
            (src_dir, dst_dir): length
            for src_dir, start in entries.items()
            for dst_dir, length in find_routes(grid, start, state_to_dir).items()
        }
    return connections


def _shortest_recursive_routes_from(
    grid: Grid2D[str],
    start: tuple[int, int, Direction],
    targets: dict[tuple[int, int, Direction], Direction],
    tile_connections: Connections,
) -> dict[Direction, int]:
    """Dijkstra shortest path lengths from `start` to all reachable outer exits."""
    distances: dict[tuple[int, int, Direction], int] = {start: 0}
    tie_breaker = count()
    pq: list[tuple[int, int, tuple[int, int, Direction]]] = [
        (0, next(tie_breaker), start)
    ]
    routes: dict[Direction, int] = {}

    def relax(nxt: tuple[int, int, Direction], next_dist: int) -> None:
        if next_dist < distances.get(nxt, float("inf")):
            distances[nxt] = next_dist
            heapq.heappush(pq, (next_dist, next(tie_breaker), nxt))

    while pq:
        dist, _, state = heapq.heappop(pq)
        if dist > distances[state]:
            continue

        if state in targets and state != start:
            routes[targets[state]] = dist

        x, y, edge = state
        tile_name = grid[x, y]
        assert tile_name is not None
        for (in_edge, out_edge), step_cost in tile_connections[tile_name].items():
            if in_edge == edge:
                relax((x, y, out_edge), dist + step_cost)

        nx, ny = edge.move(x, y)
        if 0 <= nx < grid.width and 0 <= ny < grid.height:
            relax((nx, ny, edge.opposite()), dist + 1)

    return routes


def part1(input: PuzzleInput) -> None:
    connections = find_direct_connections(input)
    for _ in range(9):
        connections = find_recursive_connections(input, connections)
    print(connections["T"][(Direction.W, Direction.E)])
```

First, `find_direct_connections` runs `_shortest_routes_from` with a [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque) from the four central border coordinates of each mundane room.
That produces a dictionary mapping each room name to its reachable `(src_dir, dst_dir)` pair distances.

Next, `part1` loops nine times, calling `find_recursive_connections` to lift those weights up one layer at a time.
Inside `_shortest_recursive_routes_from`, each search state is a `(x, y, edge)` tuple representing standing at one of the four central doorways of sub-room `(x, y)`.

Using [`heapq`](https://docs.python.org/3/library/heapq.html) with an [`itertools.count`](https://docs.python.org/3/library/itertools.html#itertools.count) tie-breaker (because `Direction` [`Enum`](https://docs.python.org/3/library/enum.html) members aren't directly orderable), you relax two kinds of transitions: traversing inside the current sub-room using `tile_connections[tile_name]`, or stepping across the boundary into the neighbouring sub-room's opposite edge at cost `1`.
After the ninth iteration finishes, reading `connections["T"][(Direction.W, Direction.E)]` gives the exact answer.

## Gemini 4 Hydrogen's Solution

Once I had my own working answer, I handed the puzzle over to Gemini 4 Hydrogen on Medium effort with no hints or guidance.
It produced the right answer in just 1 minute and 20 seconds, completing a flawless 12-for-12 sweep of Advent of Code 2026 without a single escalation to Neon or Carbon.

After watching it handle everything this calendar threw at it, it's hard to see a reason to reach for Neon or Carbon on everyday algorithmic problems unless Hydrogen actually gets stuck.
Hydrogen may be less suited to large, multi-module engineering changes where many moving parts must coordinate, but for verbose, story-backed puzzles that demand optimised code, it has been unstoppable.
You can inspect the complete file in [gemini/day12.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day12.py).

### Automatic port pruning with nested adjacency graphs

Rather than hard-coding the observation that only central doorways survive past level 1, Gemini models every room as a `PortGraph` ([adjacency list](https://en.wikipedia.org/wiki/Adjacency_list) stored as nested dictionaries) keyed by `(side, index)` ports, and lets dead-end ports prune themselves automatically at each expansion layer:

```python
def _expand_level(
    rooms: RoomsMap,
    prev_graphs: dict[str, PortGraph],
    size: int,
    stride: int,
) -> dict[str, PortGraph]:
    next_graphs: dict[str, PortGraph] = {}
    for name, (rec_grid, _) in rooms.items():
        external_ports: list[tuple[tuple[int, int, str, int], Port]] = []
        for r in range(size):
            for c in range(size):
                sub_graph = prev_graphs[rec_grid[r][c]]
                for side, idx in sub_graph:
                    if r == 0 and side == "N":
                        external_ports.append(
                            ((r, c, "N", idx), ("N", c * stride + idx))
                        )
                    elif r == size - 1 and side == "S":
                        external_ports.append(
                            ((r, c, "S", idx), ("S", c * stride + idx))
                        )
                    elif c == 0 and side == "W":
                        external_ports.append(
                            ((r, c, "W", idx), ("W", r * stride + idx))
                        )
                    elif c == size - 1 and side == "E":
                        external_ports.append(
                            ((r, c, "E", idx), ("E", r * stride + idx))
                        )

        adj: PortGraph = {}
        for start_node, start_ext in external_ports:
            dist: dict[tuple[int, int, str, int], int] = {start_node: 0}
            pq: list[tuple[int, tuple[int, int, str, int]]] = [(0, start_node)]
            while pq:
                du, u = heapq.heappop(pq)
                if du > dist[u]:
                    continue
                r, c, side, idx = u
                for (nside, nidx), weight in (
                    prev_graphs[rec_grid[r][c]].get((side, idx), {}).items()
                ):
                    v = (r, c, nside, nidx)
                    nd = du + weight
                    if nd < dist.get(v, 10**18):
                        dist[v] = nd
                        heapq.heappush(pq, (nd, v))

                neighbor: tuple[int, int, str, int] | None = None
                if side == "N" and r > 0:
                    neighbor = (r - 1, c, "S", idx)
                elif side == "S" and r < size - 1:
                    neighbor = (r + 1, c, "N", idx)
                elif side == "W" and c > 0:
                    neighbor = (r, c - 1, "E", idx)
                elif side == "E" and c < size - 1:
                    neighbor = (r, c + 1, "W", idx)

                if neighbor is not None and du + 1 < dist.get(neighbor, 10**18):
                    dist[neighbor] = du + 1
                    heapq.heappush(pq, (du + 1, neighbor))

            for end_node, end_ext in external_ports:
                if end_node != start_node and end_node in dist:
                    adj.setdefault(start_ext, {})[end_ext] = dist[end_node]
        next_graphs[name] = adj
    return next_graphs


def part1(input: PuzzleInput) -> None:
    rooms: RoomsMap = input
    size = len(next(iter(rooms.values()))[0])
    graphs = _build_level0_graphs(rooms, size)

    expansions = 8
    for d in range(1, expansions + 2):
        stride = size ** (d - 1)
        graphs = _expand_level(rooms, graphs, size, stride)

    t_graph = graphs["T"]
    min_steps = min(
        dist
        for p1, targets in t_graph.items()
        if p1[0] == "W"
        for p2, dist in targets.items()
        if p2[0] == "E"
    )
    print(min_steps)
```

`_build_level0_graphs` runs the same initial BFS over each mundane grid to connect the four central doorways `("N", 0)`, `("S", 0)`, `("W", 0)`, and `("E", 0)`.
Then `_expand_level` scans the outer perimeter of each $K \times K$ recursive grid, collecting every active port from the previous level's graphs and computing its expanded border offset (`c * stride + idx` or `r * stride + idx`).

Only ports that can actually reach at least one other external port are written into `adj`.
Because dead-end off-centre ports naturally drop out of `adj`, the number of active ports per room stays at most four at every level without needing any puzzle-specific assumptions baked into the code.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings highlights a noticeable constant-factor gap:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day12.py`) | 732.198 ms | 0.007 ms | 732.205 ms |
| Gemini 4 Hydrogen (`gemini/day12.py`) | 258.833 ms | 0.000 ms | 258.833 ms |

Gemini 4 Hydrogen finishes roughly 2.83x faster on Part 1 (`258.833 ms` versus `732.198 ms`, a 64.6% reduction in runtime).
Part 2 is a no-op in both files (`0.007 ms` for printing a message versus `0.000 ms` for `pass`).

### Data structures and inner-loop overhead

Both implementations perform the exact same bottom-up contraction and have the same asymptotic complexity in [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation): nine layers of Dijkstra runs across $K \times K$ sub-room grids with at most four active boundary ports per room.
The 473-millisecond difference comes down to [CPython](https://www.python.org/) inner-loop overhead and data representation:

- **Direct nested dictionary lookups versus flat pair scans:** My `tile_connections[tile_name]` stores a flat dictionary keyed by `(in_edge, out_edge)`. Inside the Dijkstra hot loop, it iterates over every stored edge pair and checks `if in_edge == edge`. Gemini nests its [hash table](https://en.wikipedia.org/wiki/Hash_table) by source port (`prev_graphs[tile][(side, idx)]`), jumping directly to only the outgoing edges in $O(1)$ time.
- **Primitive heap entries versus tie-broken enum states:** Because `Direction` is an `Enum`, my priority queue packs 3-tuples `(dist, next(tie_breaker), (x, y, edge))` and invokes `next(tie_breaker)`, `Grid2D.__getitem__`, `Direction.move()`, and `Direction.opposite()` on every step. Gemini uses plain strings (`"N"`, `"S"`, `"W"`, `"E"`) and integers inside 2-tuples `(nd, (r, c, side, idx))`, indexes `list[str]` directly, and inlines the four boundary checks.
- **Generality without losing speed:** Gemini's automatic port pruning is also more general than my centre-only assumption. Even if an input had left off-centre doorways connected across multiple levels, `_expand_level` would have handled them automatically, while my solver relied on discovering that property experimentally.

That said, both files are around 205 lines long and very readable.
My version leans on clean shared abstractions (`Grid2D`, `Direction`, and the generic `_collect_connections` harness), whereas Gemini trades those abstractions for raw built-in types that CPython executes nearly three times faster.

## Wrapping Up

Day 12 was a memorable curveball to close out Advent of Code 2026: instead of an easy breather, it demanded recognising that a $19^8$-wide recursive labyrinth can be contracted bottom-up into tiny boundary graphs.
With its 80-second unguided solve on Day 12, Google Gemini 4 Hydrogen finished the entire 12-day event with a perfect 12-for-12 record on Medium effort, proving just how capable a fast, lightweight model can be on self-contained algorithmic challenges.

You can read all twelve daily comparisons under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, browse more AI coding write-ups under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or explore every hand-written and Gemini solution in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Thanks for following along with the 2026 series!
