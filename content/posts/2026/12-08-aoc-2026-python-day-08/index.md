---
date: 2026-12-08
title: "Advent of Code 2026: Day 08"
description: |-
  Day 8 of Advent of Code 2026 asks you to extract a password from a self-extending string that scales to 10^14 characters in Python.
  See how a single backward jump solves Part 2 in under a second, and how Google Gemini 4 Hydrogen's triangular-number inversion cuts that to 0.233 ms.
slug: aoc-2026-python-day-08
image: /images/posts/2026/12-08-aoc-2026-python-day-08.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 8 of [Advent of Code](https://adventofcode.com/2026/day/8) 2026 challenges you to decode a password from a self-extending string in [Python](https://www.python.org/), first at a modest offset and then past $10^{14}$ characters.
My hand-written solution beat [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen by a hair on Part 1, before Gemini's closed-form [triangular number](https://en.wikipedia.org/wiki/Triangular_number) inversion using [`math.isqrt`](https://docs.python.org/3/library/math.html#math.isqrt) ran over 4,200x faster on Part 2.

- **The puzzle:** Extend a seed string by reversing and appending an expanding window on each step, then extract a short password slice at a small offset (Part 1) and after adding $10^{14}$ to the start index (Part 2).
- **My approach:** Simulate the string growth directly for Part 1, then step through block lengths in Part 2 to map the target slice back one level and build a much shorter ~28-million-character string.
- **Gemini's approach:** Build a character list in Part 1, then trace every target character all the way back to the seed in Part 2 using integer square roots to invert the triangular growth formula.
- **Speed vs clarity:** My Part 1 string slicing edged out Gemini (`0.019 ms` vs `0.025 ms`), while Gemini's $O(L \log \log P)$ backtracking crushed Part 2 (`0.233 ms` vs `980.244 ms`).
{{< /tldr >}}

Day 8 of my [Advent of Code](https://adventofcode.com/2026/day/8) 2026 series in [Python](https://www.python.org/) was a welcome change of pace after [Day 7's linear algebra marathon]({{< ref "12-07-aoc-2026-python-day-07" >}}).
Instead of a massive system of coupled equations, today's puzzle is a classic scaling problem where Part 1 invites direct simulation and Part 2 forces you to think about index maths.

[Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort handled both parts cleanly without escalating to a heavier model.
You can follow the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and browse every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 8: Word Pass

The Elves' train arrives at a mountain pass leading towards an underground neutrino collector, where a gate requires a password.
Rather than storing a static string, the Elves generate the password "anticryptographically" by starting from a short seed string and extending it over a series of steps.
You can read the full story and worked example on the [Advent of Code Day 8 puzzle page](https://adventofcode.com/2026/day/8).

On step $N$ (starting from $N = 1$), you take the $N$ characters beginning at the $N$-th character (1-indexed) of the current string, reverse them, and append them to the end.
From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Grow the string until it covers the requested 1-based starting position and password length, then read out that substring.
- **Part 2:** Add $10^{14}$ (`100_000_000_000_000`) to the starting position and find the password at that offset, where materialising the full string in memory is impossible.

## My Hand-Written Python Solution

I started with a compact string-extension loop for Part 1, then used a single backward index mapping in Part 2 to shrink the problem from $10^{14}$ characters down to a manageable string.
You can view the complete file in [by_hand/day08.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day08.py).

### Direct simulation and a single backward jump

Here's the core logic covering both `_create_key` and the two puzzle parts:

```python
def _create_key(seed: str, min_length: str) -> str:
    step = 0
    key = seed
    while len(key) < min_length:
        append = key[step : 2 * step + 1]
        key += append[::-1]
        step += 1

    return key


def part1(input: PuzzleInput) -> None:
    start = int(input[1])
    end = int(input[2]) + start
    key = _create_key(input[0], end)

    print(key[start - 1 : end - 1])


def part2(input: PuzzleInput) -> None:
    start = int(input[1]) + 10**14
    end = int(input[2]) + start
    initial_key = input[0]

    pos = len(initial_key)
    step = 0
    while pos < end:
        last = ((pos, pos + step + 1), (2 * step + 1, step))
        step += 1
        pos += step

    key_start = last[1][0] - start + last[0][0]
    key_end = key_start - int(input[2])

    key = _create_key(initial_key, last[1][0])
    print(key[key_start:key_end:-1])
```

In `_create_key`, you track a 0-based `step` counter so that `key[step : 2 * step + 1]` grabs `step + 1` characters, reverses them with `append[::-1]`, and concatenates them onto `key`.
For Part 1, the target index is small enough that this loop finishes in `0.019 ms`.

For Part 2, building a $10^{14}$-character string is out of the question, so you walk forward using only integer positions until `pos` passes `end`.
Because each step appends `step + 1` characters, that loop reaches $10^{14}$ in roughly $\sqrt{2 \times 10^{14}} \approx 1.41 \times 10^7$ iterations and records `last`, which pairs the appended block's destination range with its earlier source range.
Because the source range sits around $2 \times \text{step} \approx 2.83 \times 10^7$, you can map the password slice back by one generation, build the string only up to that ~28-million-character mark with `_create_key`, and read the reversed slice directly.

It's a neat pragmatic shortcut that solves Part 2 in under a second (`980.244 ms`) without much maths.
Because Advent of Code loves this kind of edge case, I explicitly checked whether the target password straddled a block boundary before settling on this single-block lookup.
If it had crossed a boundary, I'd have adjusted the code to handle both blocks, so keeping it simple was a deliberate choice rather than an oversight.

## Gemini 4 Hydrogen's Solution

Gemini 4 Hydrogen on Medium effort solved both parts cleanly on its first pass, with no need to escalate to Neon or Carbon.
You can inspect the full code in [gemini/day08.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day08.py).

### Character lists and triangular-number backtracking

Gemini wraps the parsed input in a frozen [`dataclasses`](https://docs.python.org/3/library/dataclasses.html) model (`WordPassInput`).
For Part 1, it builds a list of characters with [`reversed`](https://docs.python.org/3/library/functions.html#reversed) and combines the final slice with [`str.join`](https://docs.python.org/3/library/stdtypes.html#str.join), before switching to pure backward index tracing in Part 2:

```python
def part1(input: WordPassInput) -> None:
    end_idx = input.password_start - 1 + input.password_length
    chars = list(input.seed)
    step = 1
    while len(chars) < end_idx:
        start = step - 1
        chars.extend(reversed(chars[start : start + step]))
        step += 1

    password = "".join(chars[input.password_start - 1 : end_idx])
    print(password)


def _char_at(seed: str, pos: int) -> str:
    """Return the character at 0-based index `pos` in the extended string."""
    seed_len = len(seed)
    while pos >= seed_len:
        k = pos - seed_len
        n = (1 + math.isqrt(1 + 8 * k)) // 2
        j = k - (n - 1) * n // 2
        pos = (2 * n - 2) - j
    return seed[pos]


def part2(input: WordPassInput) -> None:
    start_idx = input.password_start + 100_000_000_000_000 - 1
    password = "".join(
        _char_at(input.seed, start_idx + offset)
        for offset in range(input.password_length)
    )
    print(password)
```

Instead of stepping forward to find which block produced an index `pos`, `_char_at` notices that after $n$ steps, the number of appended characters is the $n$-th [triangular number](https://en.wikipedia.org/wiki/Triangular_number), $\frac{n(n + 1)}{2}$.
For any 0-based index `pos >= len(seed)`, setting $k = \text{pos} - \text{len}(\text{seed})$ means the step $n \ge 1$ that wrote that character satisfies $\frac{(n - 1)n}{2} \le k < \frac{n(n + 1)}{2}$.

Solving that [quadratic equation](https://en.wikipedia.org/wiki/Quadratic_equation) in exact integer arithmetic with [`math.isqrt`](https://docs.python.org/3/library/math.html#math.isqrt) gives `n = (1 + math.isqrt(1 + 8 * k)) // 2` with zero floating-point rounding error.
Once you know `n`, the offset inside that appended block is `j = k - (n - 1) * n // 2`, which came from source index `(2 * n - 2) - j`.
Repeating that step until `pos < len(seed)` resolves each character directly from the seed string, handling block boundaries automatically with $O(1)$ extra memory.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings highlighted a huge split between the two parts:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day08.py`) | 0.019 ms | 980.244 ms | 980.263 ms |
| Gemini 4 Hydrogen (`gemini/day08.py`) | 0.025 ms | 0.233 ms | 0.258 ms |

My hand-written solution was roughly 24% faster on Part 1 (`0.019 ms` versus `0.025 ms`), though both finished in well under a twentieth of a millisecond.
On Part 2, Gemini 4 Hydrogen ran over 4,200x faster (`0.233 ms` versus `980.244 ms`), cutting total runtime by more than 99.97%.

### Single-step reduction versus iterated backtracking

In [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation), let $P$ be the target starting offset and $L$ be the password length:

- **String slicing versus list extension in Part 1:** For a short ~1,350-character result, [CPython](https://www.python.org/) handles `key += append[::-1]` in fast C-level memory copies. Converting `seed` to a `list[str]`, iterating with `reversed`, and calling `"".join(...)` adds slight object overhead, which explains why my Part 1 crept ahead by `0.006 ms`.
- **One jump versus full recursion in Part 2:** My Part 2 does a linear scan of $\sim 1.41 \times 10^7$ step sizes and then builds a ~28-million-character string, giving $O(\sqrt{P})$ time and $O(\sqrt{P})$ memory. Gemini's `_char_at` shrinks `pos` from $\sim n^2 / 2$ to $O(\sqrt{\text{pos}})$ on every loop iteration, dropping $10^{14}$ down to the seed in roughly six iterations per character for $O(L \log \log P)$ time and $O(1)$ space.
- **Boundary safety:** Because Gemini resolves each character independently, it handles passwords that straddle two appended blocks automatically. My single-block lookup relies on the slice sitting inside `last`, which I verified for my input beforehand rather than coding the multi-block case up front.

That said, I'm still pleased with my hand-written Part 2.
Spotting that a single jump backwards collapses a $10^{14}$-character problem into a string small enough to build in under a second is a satisfying trick, even if taking that insight all the way back to the seed with `math.isqrt` is clearly the cleaner and faster finish.

It's also worth noting how long it takes to find the optimum solution when you're writing code by hand.
Gemini has a huge advantage here because it can implement and test multiple optimisations in seconds.
Working out the exact maths for the superior triangular-number approach by hand could easily have taken multiple hours of trial and error, whereas stopping at a sub-second solution was the practical call.

## Wrapping Up

Day 8 showed how much mileage you can get from inverting a growth formula: one backward step was enough to bring my Python solution under a second, while iterating that inverse with `math.isqrt` let Gemini 4 Hydrogen solve Part 2 in `0.233 ms`.
It's also fun to note that simple string slicing still eked out a tiny win on Part 1.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 9 to see what the next stop brings!
