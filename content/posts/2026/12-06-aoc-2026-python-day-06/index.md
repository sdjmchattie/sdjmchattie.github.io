---
date: 2026-12-06
title: "Advent of Code 2026: Day 06"
description: |-
  Day 6 of Advent of Code 2026 untangles a square grid of airfield lights in Python, where my hand-written solution outperformed Google Gemini 4 Hydrogen on both parts.
  See how a depth-limited breadth-first search beats Gemini on speed, while Gemini's grid embedding and affine solver deliver a definitive Part 2 answer with no manual work.
slug: aoc-2026-python-day-06
image: /images/posts/2026/12-06-aoc-2026-python-day-06.png
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 6 of [Advent of Code](https://adventofcode.com/2026/day/6) 2026 challenges you to untangle a wired square grid of airfield lights in [Python](https://www.python.org/).
My hand-written solver beat [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort for raw speed across both parts, though Gemini's linear-algebra approach produced a cleaner, definitive answer for Part 2.

- **The puzzle:** Given an unordered [adjacency list](https://en.wikipedia.org/wiki/Adjacency_list) of orthogonally wired lights forming an odd-sized square grid, locate the exact centre light in Part 1, then determine the 2D coordinates of light `2026` from three anchor lights in Part 2.
- **My approach:** Run a depth-limited [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) from the four degree-2 corners to isolate the centre, then intersect [Manhattan distance](https://en.wikipedia.org/wiki/Taxicab_geometry) diamonds from the anchor lights and the manually located centre to narrow Part 2 down to two candidates.
- **Gemini's approach:** Run full corner BFS traversals for Part 1, then unfold the entire graph into a canonical 2D grid and solve a $2 \times 2$ [affine transformation](https://en.wikipedia.org/wiki/Affine_transformation) with [`fractions.Fraction`](https://docs.python.org/3/library/fractions.html#fractions.Fraction) to pinpoint light `2026` directly.
- **Speed vs clarity:** My code ran roughly 1.63x faster overall (`1.572 ms` versus `2.569 ms`), including over 2x faster on Part 1, while Gemini traded a fraction of a millisecond for a completely general Part 2 solution.
{{< /tldr >}}

Day 6 of my [Advent of Code](https://adventofcode.com/2026/day/6) 2026 series in [Python](https://www.python.org/) finally handed me a speed win over [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort.
After coming within two milliseconds of Hydrogen on [Day 5's microwave state-space search]({{< ref "12-05-aoc-2026-python-day-05" >}}), my hand-written code beat Gemini on both parts today.
Even so, Gemini still taught me a much cleaner way to nail down Part 2 without any manual detective work.

You can follow the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and browse every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 6: Obscured Airfield

Heavy storms have reduced visibility at the North Pole airfield while the Elves transfer pixie dust to the trains.
The airfield crew are installing a large square grid of lights connected orthogonally by wires, but the wiring manual is completely jumbled: each line simply lists a light ID followed by the IDs of its immediate neighbours.
You can read the full story and worked example on the [Advent of Code Day 6 puzzle page](https://adventofcode.com/2026/day/6).

Part 1 worked out exactly as I planned, because a square grid [graph](https://en.wikipedia.org/wiki/Graph_(discrete_mathematics)) has clear structural landmarks: the four corners are the only nodes with degree 2.
Part 2 proved trickier with my distance-based approach, because intersecting distances from the three given anchor lights left multiple candidate positions.

From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Parse the unordered [adjacency list](https://en.wikipedia.org/wiki/Adjacency_list) representing an $N \times N$ square grid (where $N$ is odd) and identify the ID of the single light in the exact centre.
- **Part 2:** Using the known 2D `(x, y)` coordinates of three anchor lights (IDs `1`, `2`, and `3`), find the exact `(x, y)` coordinates of light `2026`.

## My Hand-Written Python Solution

I started with a [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) (BFS) toolkit built around [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque), [`functools.reduce`](https://docs.python.org/3/library/functools.html#functools.reduce), and [`itertools.product`](https://docs.python.org/3/library/itertools.html#itertools.product).
You can view the complete file, including `prepare_input`, in [by_hand/day06.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day06.py).

### Depth-limited BFS and Manhattan diamonds

Here's the core logic for both parts, omitting the imports and `prepare_input` adjacency-list builder:

```python
def _reachable_after(start: str, dist: int, paths: dict[str, list[str]]) -> list[str]:
    seen = set()
    next = {start}
    for step in range(dist):
        queue = deque(next)
        next = set()
        while queue:
            src = queue.popleft()
            seen.add(src)
            for dest in paths[src]:
                if dest in seen:
                    continue
                next.add(dest)

    return next


def part1(input: PuzzleInput) -> None:
    n = int(len(input) ** 0.5)
    corners = [f for f, t in input.items() if len(t) == 2]
    reachable = [_reachable_after(corner, n - 1, input) for corner in corners]

    print(next(iter(reduce(lambda acc, new: acc & new, reachable, set(input.keys())))))


def _distance_between(start: str, end: str, paths: dict[str, list[str]]) -> int:
    seen = set()
    next = {start}
    dist = 0
    while next:
        queue = deque(next)
        next = set()
        dist += 1
        while queue:
            src = queue.popleft()
            seen.add(src)
            for dest in paths[src]:
                if dest in seen:
                    continue
                next.add(dest)

                if dest == end:
                    return dist

    raise ValueError("End light cannot be reached from start light.")


def _coords_after(x: int, y: int, dist: int) -> set[tuple[int]]:
    coords = set()
    for dx in range(dist + 1):
        dy = dist - dx
        xs = {x - dx, x + dx}
        ys = {y - dy, y + dy}
        coords = coords | set(product(xs, ys))

    return coords


def part2(input: PuzzleInput) -> None:
    from_1 = _coords_after(47, 30, _distance_between("1", "2026", input))
    from_2 = _coords_after(29, 59, _distance_between("2", "2026", input))
    from_3 = _coords_after(56, 35, _distance_between("3", "2026", input))
    from_1461 = _coords_after(40, 46, _distance_between("1461", "2026", input))
    common = from_1 & from_2 & from_3 & from_1461

    print(common)
```

In `part1`, you compute the grid's side length `n` from the square root of the node count and collect the four corners by filtering for nodes with exactly two neighbours.
Because an odd-sized $N \times N$ grid has its centre at [Manhattan distance](https://en.wikipedia.org/wiki/Taxicab_geometry) $N - 1$ from every corner, `_reachable_after` steps outward layer by layer and stops as soon as it reaches `dist` steps.
Intersecting all four frontier sets with `reduce` leaves the single centre light.

For `part2`, `_distance_between` runs an early-exiting BFS to find the shortest-path distance from each anchor light to light `2026`, and `_coords_after` builds the diamond of all integer coordinates at that Manhattan distance.
When I initially intersected the diamonds for just the three given anchors (`1`, `2`, and `3`), the result wasn't unique.

I knew I could add the centre light as a fourth constraint if I knew its coordinates, so I did a bit of manual exploration outside the script to deduce which corner coordinates fit a $41 \times 41$ grid.
Once I pinned down the bounds (`x` from `20` to `60`, `y` from `26` to `66`), the centre had to sit at `(40, 46)`.
Even with that fourth diamond included, `common` still held two possible coordinates for light `2026`, so I tested them one at a time and got lucky on the first attempt.

## Gemini 4 Hydrogen's Solution

I knew there had to be a cleaner, fully deterministic way to solve Part 2, and Gemini 4 Hydrogen on Medium effort proved it.
Hydrogen took around 30 seconds to generate each part and solved both cleanly without escalating to Neon or Carbon, extending its streak to six for six.
You can read the full file, including Gemini's docstrings, in [gemini/day06.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day06.py).

### Unfolding the grid and solving an affine system

Here's Gemini's implementation, with the lengthy docstrings and an accidental duplicate copy of `_embed_grid` in the source file omitted for clarity:

```python
def _bfs_distances(adj: AdjacencyList, start: int) -> dict[int, int]:
    distances: dict[int, int] = {start: 0}
    queue: deque[int] = deque([start])
    while queue:
        current = queue.popleft()
        next_dist = distances[current] + 1
        for neighbor in adj[current]:
            if neighbor not in distances:
                distances[neighbor] = next_dist
                queue.append(neighbor)
    return distances


def part1(input: PuzzleInput) -> None:
    adj: AdjacencyList = input
    num_nodes = len(adj)
    side = isqrt(num_nodes)
    corners = [node for node, neighbors in adj.items() if len(neighbors) == 2]

    target_dist = side - 1
    all_distances = [_bfs_distances(adj, corner) for corner in corners]
    centers = [
        node
        for node in adj
        if all(dists.get(node) == target_dist for dists in all_distances)
    ]
    print(centers[0])


def _embed_grid(adj: AdjacencyList, side: int) -> dict[int, tuple[int, int]]:
    corners = [node for node, neighbors in adj.items() if len(neighbors) == 2]
    grid = [[-1] * side for _ in range(side)]
    visited: set[int] = set()

    c00 = corners[0]
    grid[0][0] = c00
    visited.add(c00)

    n0, n1 = sorted(adj[c00])
    grid[1][0] = n0
    grid[0][1] = n1
    visited.add(n0)
    visited.add(n1)

    for c in range(1, side - 1):
        curr = grid[0][c]
        nxt = [nb for nb in adj[curr] if nb not in visited and len(adj[nb]) <= 3]
        grid[0][c + 1] = nxt[0]
        visited.add(nxt[0])

    for r in range(1, side - 1):
        curr = grid[r][0]
        nxt = [nb for nb in adj[curr] if nb not in visited and len(adj[nb]) <= 3]
        grid[r + 1][0] = nxt[0]
        visited.add(nxt[0])

    for r in range(1, side):
        for c in range(1, side):
            candidates = (adj[grid[r - 1][c]] & adj[grid[r][c - 1]]) - visited
            node = next(iter(candidates))
            grid[r][c] = node
            visited.add(node)

    return {grid[r][c]: (r, c) for r in range(side) for c in range(side)}


def part2(input: PuzzleInput) -> None:
    adj: AdjacencyList = input
    side = isqrt(len(adj))
    coords = _embed_grid(adj, side)

    anchors = {1: (47, 30), 2: (29, 59), 3: (56, 35)}
    r1, c1 = coords[1]
    r2, c2 = coords[2]
    r3, c3 = coords[3]
    x1, y1 = anchors[1]
    x2, y2 = anchors[2]
    x3, y3 = anchors[3]

    dr2, dc2 = r2 - r1, c2 - c1
    dr3, dc3 = r3 - r1, c3 - c1
    det = dr2 * dc3 - dr3 * dc2

    dx2, dy2 = x2 - x1, y2 - y1
    dx3, dy3 = x3 - x1, y3 - y1

    ux = Fraction(dx2 * dc3 - dx3 * dc2, det)
    uy = Fraction(dy2 * dc3 - dy3 * dc2, det)
    vx = Fraction(dr2 * dx3 - dr3 * dx2, det)
    vy = Fraction(dr2 * dy3 - dr3 * dy2, det)

    rt, ct = coords[2026]
    xt = x1 + (rt - r1) * ux + (ct - c1) * vx
    yt = y1 + (rt - r1) * uy + (ct - c1) * vy

    print(f"{xt.numerator},{yt.numerator}")
```

For Part 1, Gemini uses [`math.isqrt`](https://docs.python.org/3/library/math.html#math.isqrt) to compute `side`, runs a complete BFS from each of the four corners via `_bfs_distances`, and filters for the node whose distance equals `side - 1` from all four corners.

Part 2 is where Gemini shines.
Instead of measuring raw distances between isolated nodes, `_embed_grid` reconstructs a canonical 2D grid in $[0, N)^2$: it pins one degree-2 corner at `(0, 0)`, walks along the top and left edges by picking the unique unvisited neighbour with degree $\le 3$, and fills every interior cell as the unique unvisited common neighbour of `(r - 1, c)` and `(r, c - 1)`.

Once every light has canonical coordinates `(r, c)`, mapping that grid onto the real-world `(x, y)` plane is a rigid [affine transformation](https://en.wikipedia.org/wiki/Affine_transformation):

$$P(r, c) = P_1 + (r - r_1)\mathbf{u} + (c - c_1)\mathbf{v}$$

Using the three non-collinear anchor lights, Gemini solves this $2 \times 2$ linear system with [Cramer's rule](https://en.wikipedia.org/wiki/Cramer%27s_rule) and exact [`fractions.Fraction`](https://docs.python.org/3/library/fractions.html#fractions.Fraction) arithmetic to recover the basis vectors $\mathbf{u}$ and $\mathbf{v}$.
Plugging in light `2026`'s canonical coordinates then yields one exact, unambiguous answer.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings gave my hand-written code the victory across the board:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day06.py`) | 0.891 ms | 0.681 ms | 1.572 ms |
| Gemini 4 Hydrogen (`gemini/day06.py`) | 1.834 ms | 0.735 ms | 2.569 ms |

My solution finished over 2x faster on Part 1 (`0.891 ms` versus `1.834 ms`) and edged out Gemini on Part 2 (`0.681 ms` versus `0.735 ms`), making it roughly 1.63x faster overall (about 39% less time).

### Stopping early versus unfolding the whole grid

In [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation), both solutions run in $O(|V|)$ time for a grid graph of $|V| = N^2$ lights, since every node has at most four edges.
The performance gap comes straight from the constant factors in [CPython](https://www.python.org/):

- **Half the BFS work in Part 1:** My `_reachable_after` stops after exactly $N - 1$ steps, which explores only the triangular half of the grid closest to each corner (roughly $\frac{N^2}{2}$ nodes per corner) and intersects four diagonals of length $N$. Gemini's `_bfs_distances` walks all $N^2$ nodes from every corner before scanning the entire graph, doing roughly twice as much traversal work.
- **Early-exit BFS versus full grid embedding in Part 2:** Four early-exiting BFS calls plus intersecting four small Manhattan diamonds (`0.681 ms`) slightly beat rebuilding the whole $41 \times 41$ grid in Python (`0.735 ms`), even though the affine solve itself is $O(1)$.

Where Gemini clearly wins is generality and correctness.
My Part 2 code relies on manually deduced grid bounds and still leaves two candidate coordinates to check by hand, whereas Gemini's `_embed_grid` plus affine transformation solves any orientation, reflection, or uniform scaling in one shot.
(One amusing quirk in Gemini's file is that it accidentally defined `_embed_grid` twice back-to-back, which Python silently overwrites with the second copy.)

## Wrapping Up

Day 6 delivered a satisfying milestone: my hand-written Python beat Gemini 4 Hydrogen on both parts, cutting total runtime by nearly 40%.
At the same time, comparing the two Part 2 implementations highlighted how much cleaner graph-embedding plus linear algebra is than pure distance trilateration when orientation matters, and Hydrogen kept its clean Medium-effort streak rolling at six for six.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 7 to see what the next stop brings!
