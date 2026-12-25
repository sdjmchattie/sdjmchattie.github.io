---
date: 2026-12-07
title: "Advent of Code 2026: Day 07"
description: |-
  Day 7 of Advent of Code 2026 turns a list of volcanic coordinate clues into a system of linear equations in Python.
  See how Gauss-Jordan elimination solves Part 2, and why Google Gemini 4 Hydrogen's sparse constraint propagation ran over 320x faster than my dense matrix solver.
slug: aoc-2026-python-day-07
image: /images/posts/2026/12-07-aoc-2026-python-day-07.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 7 of [Advent of Code](https://adventofcode.com/2026/day/7) 2026 hides target coordinates inside a web of relative offsets and midpoint clues in [Python](https://www.python.org/).
After hitting a wall on Part 2 and learning [Gauss-Jordan elimination](https://en.wikipedia.org/wiki/Gaussian_elimination) to write my own solver, [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort solved both parts cleanly and ran over 323x faster overall.

- **The puzzle:** Parse coordinate instructions using absolute positions, relative offsets, and midpoints to locate `SHOVEL` in Part 1, then resolve the coupled location `X` in Part 2.
- **My approach:** Iteratively resolve forward dependencies for Part 1, then convert every rule into a dense matrix of [`fractions.Fraction`](https://docs.python.org/3/library/fractions.html#fractions.Fraction) values and run full Gauss-Jordan elimination for Part 2.
- **Gemini's approach:** Run a lazy [depth-first search](https://en.wikipedia.org/wiki/Depth-first_search) from `SHOVEL` for Part 1, then combine bidirectional [constraint propagation](https://en.wikipedia.org/wiki/Constraint_satisfaction) with reduced-component Gaussian elimination for Part 2.
- **Speed vs clarity:** My dense matrix solver took nearly four minutes (`237,870.153 ms`) on Part 2, whereas Gemini finished the entire puzzle in `735.817 ms` by pruning solved variables and skipping zero entries.
{{< /tldr >}}

Day 7 of my [Advent of Code](https://adventofcode.com/2026/day/7) 2026 series in [Python](https://www.python.org/) was the first puzzle that genuinely stumped me on Part 2.
After beating [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on speed in [Day 6's airfield light grid]({{< ref "12-06-aoc-2026-python-day-06" >}}), today humbled me and sent me back to school on linear algebra.

I spent the whole morning trying to figure out how to turn the puzzle's clues into algebra before finally asking Gemini in a chat (outside Antigravity) what strategies applied.
Once I understood how to model the instructions as three types of linear equation and solve them with [Gauss-Jordan elimination](https://en.wikipedia.org/wiki/Gaussian_elimination), I wrote my own implementation by hand.
You can follow the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and browse every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 7: Lava Flows

The Elves bring their train to a halt beside a volcano, where a barrel of quantum uncertainty lies buried beneath ash and rock.
With the shovel missing, you have to decode a set of spatial notes taped inside an Elf's hat to pinpoint a spare.
You can read the full story and worked example on the [Advent of Code Day 7 puzzle page](https://adventofcode.com/2026/day/7).

Each line in the input defines a named 2D location using one of three rules: an absolute coordinate (`A is at x,y`), a relative offset (`A is dx,dy from B`), or an exact midpoint (`A is between B and C`).
From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Follow forward dependencies from known coordinates until the location `SHOVEL` is resolved.
- **Part 2:** Find the coordinates of location `X`, whose dependencies appear on the right-hand side of coupled rules that can't be solved by simple forward substitution alone.

## My Hand-Written Python Solution

I started with a straightforward fixed-point loop for Part 1, then built a dense matrix solver using [`fractions.Fraction`](https://docs.python.org/3/library/fractions.html#fractions.Fraction) and Python [`dataclasses`](https://docs.python.org/3/library/dataclasses.html) for Part 2.
You can view the complete file in [by_hand/day07.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day07.py).

### Forward resolution and Gauss-Jordan elimination

Here's the core resolution logic for Part 1, which loops over unresolved instructions until no further coordinates can be deduced:

```python
def _resolve_instructions(input) -> None:
    resolved = {i.name: i for i in input if i.resolved}
    unresolved = [i for i in input if not i.resolved]

    modified = True
    while modified:
        modified = False
        for instruction in unresolved:
            x = None
            y = None

            if instruction.relative_to in resolved:
                relative = resolved[instruction.relative_to]
                x = eval(f"{relative.coord[0]}{instruction.relative_coord[0]}")
                y = eval(f"{relative.coord[1]}{instruction.relative_coord[1]}")
            elif (
                instruction.between is not None
                and instruction.between[0] in resolved
                and instruction.between[1] in resolved
            ):
                between1 = resolved[instruction.between[0]]
                between2 = resolved[instruction.between[1]]

                if between1.coord is not None and between2.coord is not None:
                    x = (between1.coord[0] + between2.coord[0]) // 2
                    y = (between1.coord[1] + between2.coord[1]) // 2

            if x is not None and y is not None:
                instruction.coord = (x, y)
                unresolved.remove(instruction)
                resolved[instruction.name] = instruction
                modified = True
```

You start by seeding `resolved` with every absolute `"at"` instruction.
On each pass through `unresolved`, any relative offset whose base location is known gets evaluated, and any midpoint whose two endpoints are known gets averaged.
That works cleanly for `SHOVEL` in Part 1, finishing in `2.681 ms`.

For Part 2, forward substitution gets stuck because `X` depends on rules where unknowns appear on both sides.
The trick I learned is to rewrite every instruction as a linear equation with two independent right-hand sides for `x` and `y`:

- `A is at x,y` becomes $A = (x, y)$.
- `A is dx,dy from B` becomes $A - B = (dx, dy)$.
- `A is between B and C` becomes $2A - B - C = (0, 0)$.

Here's how `_solve_equations` and `_extract_locations` turn those equations into an augmented matrix and reduce it to [reduced row echelon form](https://en.wikipedia.org/wiki/Row_echelon_form#Reduced_row_echelon_form) (RREF):

```python
def _solve_equations(
    equations: list[Equation],
) -> tuple[list[list[Fraction]], dict[str, int]]:
    # Identify the terms present across all equations.
    terms = sorted({c for e in equations for c in e.coefficients})
    n_terms = len(terms)
    index = {term: i for i, term in enumerate(terms)}

    # Create a matrix of the equations for a Gauss-Jordan elimination.
    matrix = []
    for equation in equations:
        row = [Fraction(0)] * (n_terms + 2)
        for name, value in equation.coefficients.items():
            row[index[name]] = Fraction(value)
        row[n_terms] = Fraction(equation.x)
        row[n_terms + 1] = Fraction(equation.y)
        matrix.append(row)

    # Apply the Gauss-Jordan elimination strategy to the matrix.
    pivot_row = 0
    for col in range(n_terms):
        # Find a row at or below the pivot row where this column is not zero.
        found = next(
            (i for i, row in enumerate(matrix[pivot_row:]) if row[col] != 0), None
        )

        # Skip the column if no rows contain the term.
        if found is None:
            continue

        # Add the pivot row back to the enumeration for the absolute row index.
        found_row = found + pivot_row

        # Swap the found row with the pivot row in the matrix.
        matrix[pivot_row], matrix[found_row] = matrix[found_row], matrix[pivot_row]

        # Divide every value in the row with the value of the column being eliminated.
        col_value = matrix[pivot_row][col]
        for c in range(len(matrix[pivot_row])):
            matrix[pivot_row][c] /= col_value

        # Subtract the pivot row values from the other rows containing this term in the matrix.
        for row in range(len(matrix)):
            if row == pivot_row:
                continue

            factor = matrix[row][col]
            for c in range(len(matrix[row])):
                matrix[row][c] -= factor * matrix[pivot_row][c]

        # Move the pivot row down one in the matrix.
        pivot_row += 1

    return matrix, index
```

Using `Fraction` guarantees exact rational arithmetic with zero floating-point rounding drift.
Once RREF finishes, [`_extract_locations`](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day07.py#L186-L197) scans for rows with a single non-zero term coefficient equal to `1` and reads off the `(x, y)` coordinates from the final two columns.
It got the exact right answer, though running dense elimination across every variable in the input took nearly four minutes (`237,870.153 ms`).

## Gemini 4 Hydrogen's Solution

Gemini 4 Hydrogen on Medium effort solved both parts cleanly with no need to escalate to Neon or Carbon.
It took just 36 seconds to write Part 1, and just over a minute for Part 2 after initially trying its Part 1 approach, realising that wouldn't work, and pivoting to a linear solver.
You can inspect the full code in [gemini/day07.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day07.py).

### Lazy DFS, bidirectional propagation, and component reduction

For Part 1, Gemini avoids scanning unrelated instructions by running an iterative post-order [depth-first search](https://en.wikipedia.org/wiki/Depth-first_search) (DFS) starting directly at `"SHOVEL"`, using an explicit stack, a `visiting` set for cycle detection, and a `resolved` [memoisation](https://en.wikipedia.org/wiki/Memoization) dictionary.

For Part 2, Gemini's `_resolve_bidirectionally` uses bidirectional [constraint propagation](https://en.wikipedia.org/wiki/Constraint_satisfaction), treating every rule as a two-way constraint before falling back to Gaussian elimination only on the unsolved [connected component](https://en.wikipedia.org/wiki/Component_(graph_theory)) containing `"X"`:

```python
    queue: deque[str] = deque(resolved.keys())
    while queue and target not in resolved:
        var = queue.popleft()
        for eq_idx in dependents[var]:
            eq_name, instr = instructions[eq_idx]
            kind = instr[0]
            if kind == "from":
                _, dx, dy, src = instr  # type: ignore[misc]
                src_s = str(src)
                dx_i, dy_i = int(dx), int(dy)
                if src_s in resolved and eq_name not in resolved:
                    p = resolved[src_s]
                    resolved[eq_name] = Point2D(p.x + dx_i, p.y + dy_i)
                    queue.append(eq_name)
                elif eq_name in resolved and src_s not in resolved:
                    p = resolved[eq_name]
                    resolved[src_s] = Point2D(p.x - dx_i, p.y - dy_i)
                    queue.append(src_s)
            elif kind == "between":
                _, left, right = instr  # type: ignore[misc]
                l_s, r_s = str(left), str(right)
                known = (eq_name in resolved) + (l_s in resolved) + (r_s in resolved)
                if known == 2:
                    if eq_name not in resolved:
                        pl, pr = resolved[l_s], resolved[r_s]
                        resolved[eq_name] = Point2D(
                            (pl.x + pr.x) // 2, (pl.y + pr.y) // 2
                        )
                        queue.append(eq_name)
                    elif l_s not in resolved:
                        pe, pr = resolved[eq_name], resolved[r_s]
                        resolved[l_s] = Point2D(2 * pe.x - pr.x, 2 * pe.y - pr.y)
                        queue.append(l_s)
                    else:
                        pe, pl = resolved[eq_name], resolved[l_s]
                        resolved[r_s] = Point2D(2 * pe.x - pl.x, 2 * pe.y - pl.y)
                        queue.append(r_s)
```

Notice how Gemini handles `"between"` in reverse: if `eq_name` and one endpoint are known, it rearranges $2A = B + C$ into $B = 2A - C$ and pushes the newly solved variable onto a [`collections.deque`](https://docs.python.org/3/library/collections.html#collections.deque).
Whenever `"X"` remains unresolved after propagation, a [breadth-first search](https://en.wikipedia.org/wiki/Breadth-first_search) (BFS) gathers only the unsolved equations reachable from `"X"`, folds any known neighbours into the constants, and passes that compact subsystem to `_solve_gaussian`.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings showed a dramatic gap:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day07.py`) | 2.681 ms | 237,870.153 ms | 237,872.834 ms |
| Gemini 4 Hydrogen (`gemini/day07.py`) | 0.128 ms | 735.689 ms | 735.817 ms |

Gemini 4 Hydrogen finished Part 1 nearly 21x faster (`0.128 ms` versus `2.681 ms`) and Part 2 over 323x faster (`735.689 ms` versus `237,870.153 ms`), cutting total runtime by roughly 99.7%.

### Sparse propagation versus dense elimination

In [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation), dense Gaussian elimination across $V$ variables and $E$ equations runs in $O(V \cdot E \cdot V) = O(E V^2)$ time.
Because [CPython](https://www.python.org/) `Fraction` arithmetic allocates new immutable objects on every operation, reducing $V$ and skipping zero entries makes an enormous difference:

- **Lazy subgraph versus whole-input loop in Part 1:** Gemini's `_resolve_location` walks only the ancestors of `SHOVEL` in $O(V + E)$ time, whereas my `_resolve_instructions` repeatedly scans all unresolved instructions across the entire input and calls `eval` on string offsets.
- **Component pruning in Part 2:** Gemini propagates every single-unknown equation in linear time first, then runs `_solve_gaussian` only on the small unsolved connected component around `X`. My solver builds one giant matrix covering every location in the file.
- **Skipping zero rows during elimination:** Inside `_solve_equations`, my inner loop subtracts `factor * matrix[pivot_row][c]` for every row and every column even when `factor == 0`. Gemini checks `if r != pivot_row and matrix[r][col] != 0:` first, avoiding millions of redundant `Fraction` multiplications.

Those three differences explain why Gemini finished in under a second while my unpruned solver needed nearly four minutes.

Beyond execution speed, what surprised me most was that Gemini's lightest model solved such a difficult puzzle in just over a minute.
I've watched experienced solvers on YouTube who normally finish Advent of Code puzzles in a couple of minutes spend over an hour on Day 7, so seeing Hydrogen crack it so quickly is a strong reminder that you rarely need to reach for a heavier model.

## Wrapping Up

Day 7 was a great reminder that every day's a school day: I came away understanding how to model spatial constraints as linear equations and implement Gauss-Jordan elimination from scratch.
Even though my four-minute Part 2 runtime was blown out of the water by Gemini 4 Hydrogen's `735.689 ms` solver, seeing exactly *why* component pruning and zero-skipping matter so much in Python made the comparison worth it.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 8 to see what the next stop brings!
