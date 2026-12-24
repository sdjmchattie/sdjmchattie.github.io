---
date: 2026-12-11
title: "Advent of Code 2026: Day 11"
description: |-
  Day 11 of Advent of Code 2026 trades graph search for inverting a conditional single-register assembly program in Python.
  See how switching from individual integers to merged closed intervals makes Part 2 run in around a tenth of a second, and how Google Gemini 4 Hydrogen went 11 for 11 with a linear two-pointer merge that shaved off another 39 milliseconds.
slug: aoc-2026-python-day-11
image: /images/posts/2026/12-11-aoc-2026-python-day-11.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---

{{< tldr >}}
Day 11 of [Advent of Code](https://adventofcode.com/2026/day/11) 2026 is a single-register [accumulator](https://en.wikipedia.org/wiki/Accumulator_(computing)) simulation in [Python](https://www.python.org/) where Part 2 requires inverting the entire program to count every input that ends on `2026`.
Tracking individual values in a [`set`](https://docs.python.org/3/library/stdtypes.html#set) quickly hits a performance wall, so both my hand-written solver and [Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen propagate [closed intervals](https://en.wikipedia.org/wiki/Interval_(mathematics)) backwards through the instructions instead.

- **The puzzle:** Execute a list of conditional addition and subtraction instructions on a single `acc` register starting at `2026` in Part 1, then count how many distinct integer inputs produce `2026` at the end of the program in Part 2.
- **My approach:** Step backwards from `[(2026, 2026)]`, inverting each operation on interval endpoints, clipping conditional branches with a compact `_clip` helper, and coalescing overlapping or adjacent ranges with [`list.sort`](https://docs.python.org/3/library/stdtypes.html#list.sort).
- **Gemini's approach:** Model instructions as an immutable [`@dataclass`](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass) and preserve sorted interval order at every reverse step so branches combine in linear time with a two-pointer merge.
- **Speed vs clarity:** Both solutions finish in essentially the same human-perceptible time (`107.183 ms` versus `68.067 ms`), with Gemini's linear merge running 1.57x faster while staying surprisingly clean and readable compared to Day 10.
{{< /tldr >}}

After the brutal multi-robot pathfinding of [Day 10]({{< ref "12-10-aoc-2026-python-day-10" >}}), Day 11 of my [Advent of Code](https://adventofcode.com/2026/day/11) 2026 series in [Python](https://www.python.org/) felt like a welcome breather.
Part 1 plays straight into what developers do every day, while Part 2 rewards a clean mathematical shift from tracking discrete numbers to manipulating ranges.

[Google Gemini](https://deepmind.google/technologies/gemini/) 4 Hydrogen on Medium effort once again solved both parts quickly without needing to escalate to a heavier model, extending its unguided streak to 11 for 11.
You can browse the full series under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag and inspect every solution in my [AdventOfCode2026 GitHub repository](https://github.com/sdjmchattie/AdventOfCode2026).

## Understanding Day 11: Sprawling Warehouse

At a vast North Pole storage warehouse, a spilled cup of coffee has knocked out the computer running the warehouse logistics software.
To locate the official North Pole hard copy of $\pi$ (labelled as item number `2026`), you have to simulate the software's quirky assembly language by hand.
You can read the full story and worked examples on the [Advent of Code Day 11 puzzle page](https://adventofcode.com/2026/day/11).

The language operates on a single integer register called the [accumulator](https://en.wikipedia.org/wiki/Accumulator_(computing)) (`acc`), supporting two operations: `acc = acc + X` and `acc = X - acc`, where `X` is an integer literal that may be positive or negative.
Each instruction can also carry an optional strict inequality guard (`if acc < Y` or `if acc > Y`), leaving `acc` unchanged when the condition isn't met.
From an algorithmic perspective, the two parts break down as follows:

- **Part 1:** Initialise `acc` to `2026`, execute every instruction in sequence from top to bottom, and report the final value of `acc`.
- **Part 2:** Treat the program as a function mapping any starting integer location ID to an item number, and count how many distinct starting values of `acc` result in `2026` after the final instruction finishes.

## My Hand-Written Python Solution

I found Day 11 much more approachable than the previous day.
Part 1 is simply a matter of parsing each instruction and stepping through coded rules, which is second nature as a developer.

Part 2 is a much bigger problem because you can't brute-force every possible integer input.
My first instinct was backward propagation: start with a [`set`](https://docs.python.org/3/library/stdtypes.html#set) containing `{2026}` at the end of the program and work backwards through the instructions to find every value that leads to it.
Every time you hit a conditional `if` statement, there's a chance the number of valid values doubles, because a value could either satisfy the condition and be transformed or fail the condition and pass through untouched.

Even though a `set` handles overlapping values from those branches, the sheer scale of the valid numbers quickly runs into severe performance problems when you test them one by one.
The breakthrough is to group valid values into [closed intervals](https://en.wikipedia.org/wiki/Interval_(mathematics)) instead of tracking individual integers.

If you add `3` to `[1, 2, 3, 4, 5]`, you get `[4, 5, 6, 7, 8]`, so you only need to shift the upper and lower endpoints.
Conditionals can clip a range at a threshold without altering the remaining values inside it, and merging overlapping or adjacent ranges keeps the total count of intervals manageable.

You can view the complete 82-line file in [by_hand/day11.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day11.py).

### Backward interval propagation

After `prepare_input` parses each line into a 4-tuple `(op, val, if_op, if_val)`, Part 1 uses Python's [`operator`](https://docs.python.org/3/library/operator.html) module (`operator.lt` and `operator.gt`) to run the instructions forward, while Part 2 walks them in reverse over `(low, high)` tuples:

```python
def part1(input: PuzzleInput) -> None:
    acc = 2026
    for op, val, if_op, if_val in input:
        if if_op is not None and if_val is not None:
            cmp = operator.lt if if_op == "<" else operator.gt
            if not cmp(acc, if_val):
                continue

        if op == "+":
            acc += val
        else:
            acc = val - acc

    print(acc)


def _merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []
    intervals.sort()
    merged = [intervals[0]]
    for lo, hi in intervals[1:]:
        prev_lo, prev_hi = merged[-1]
        if lo <= prev_hi + 1:
            merged[-1] = (prev_lo, max(prev_hi, hi))
        else:
            merged.append((lo, hi))
    return merged


def _clip(lo: int, hi: int, cond_op: str, threshold: int, taken: bool) -> tuple[int, int] | None:
    if (cond_op == "<" and taken) or (cond_op == ">" and not taken):
        hi = min(hi, threshold - 1 if taken else threshold)
    else:
        lo = max(lo, threshold + 1 if taken else threshold)
    return (lo, hi) if lo <= hi else None


def part2(input: PuzzleInput) -> None:
    intervals = [(2026, 2026)]

    for op, val, if_op, if_val in reversed(input):
        next_intervals = []
        for low, high in intervals:
            inv_low, inv_high = (low - val, high - val) if op == "+" else (val - high, val - low)

            if if_op is None or if_val is None:
                next_intervals.append((inv_low, inv_high))
            else:
                if taken := _clip(inv_low, inv_high, if_op, if_val, taken=True):
                    next_intervals.append(taken)
                if skipped := _clip(low, high, if_op, if_val, taken=False):
                    next_intervals.append(skipped)

        intervals = _merge_intervals(next_intervals)

    sizes = [int_high - int_low + 1 for int_low, int_high in intervals]
    print(sum(sizes))
```

Starting from `intervals = [(2026, 2026)]`, you iterate over `input` with [`reversed`](https://docs.python.org/3/library/functions.html#reversed) and compute the [preimage](https://en.wikipedia.org/wiki/Image_(mathematics)#Inverse_image) of each range.
For an addition (`acc + val`), subtracting `val` shifts both endpoints down to `(low - val, high - val)`.
For a subtraction (`val - acc`), reflecting the interval flips the ordering of the endpoints, turning `(low, high)` into `(val - high, val - low)`.

When an instruction has a guard, you use Python's [assignment expressions](https://docs.python.org/3/whatsnew/3.8.html#assignment-expressions) (`:=`) to test both branches with `_clip`: the inverted range must satisfy the condition (`taken=True`), while the original range must fail it (`taken=False`).
At the end of each step, `_merge_intervals` sorts the candidate ranges with [`list.sort`](https://docs.python.org/3/library/stdtypes.html#list.sort) and fuses any intervals that overlap or touch (`lo <= prev_hi + 1`).
Once every instruction has been inverted, summing `int_high - int_low + 1` across the disjoint intervals gives the exact count of valid starting values.

## Gemini 4 Hydrogen's Solution

Gemini 4 Hydrogen on Medium effort once again solved both parts in a short time per part with no hints or escalations required.
With only one day left on the Advent of Code 2026 calendar, Hydrogen has now cleared 11 out of 11 days completely unguided.

Even better, unlike Day 10's cryptic 315-line maze of single-letter variables, Gemini's Day 11 code is clean, well-typed, and genuinely easy to follow.
You can inspect the full file in [gemini/day11.py on GitHub](https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day11.py).

### Maintaining sorted invariants with a linear merge

Gemini models each parsed line as an immutable [`@dataclass(frozen=True)`](https://docs.python.org/3/library/dataclasses.html#dataclasses.dataclass) using [`typing.Literal`](https://docs.python.org/3/library/typing.html#typing.Literal) for the operation and comparison symbols, with an `execute` method that handles Part 1 in a three-line loop.
For Part 2, it applies the exact same backward interval propagation, but breaks the operations into dedicated helpers that preserve sorted order at every step:

```python
def _shift(intervals: list[tuple[int, int]], delta: int) -> list[tuple[int, int]]:
    return [(lo + delta, hi + delta) for lo, hi in intervals]


def _reflect(intervals: list[tuple[int, int]], target: int) -> list[tuple[int, int]]:
    return [(target - hi, target - lo) for lo, hi in reversed(intervals)]


def _intersect_le(
    intervals: list[tuple[int, int]], bound: int
) -> list[tuple[int, int]]:
    result: list[tuple[int, int]] = []
    for lo, hi in intervals:
        if lo > bound:
            break
        result.append((lo, min(hi, bound)))
    return result


def _intersect_ge(
    intervals: list[tuple[int, int]], bound: int
) -> list[tuple[int, int]]:
    result: list[tuple[int, int]] = []
    for lo, hi in intervals:
        if hi < bound:
            continue
        result.append((max(lo, bound), hi))
    return result


def _union(a: list[tuple[int, int]], b: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not a:
        return b
    if not b:
        return a
    merged: list[tuple[int, int]] = []
    i = 0
    j = 0
    while i < len(a) or j < len(b):
        if j >= len(b) or (i < len(a) and a[i][0] <= b[j][0]):
            lo, hi = a[i]
            i += 1
        else:
            lo, hi = b[j]
            j += 1
        if merged and lo <= merged[-1][1] + 1:
            prev_lo, prev_hi = merged[-1]
            merged[-1] = (prev_lo, max(prev_hi, hi))
        else:
            merged.append((lo, hi))
    return merged


def part2(input: list[Instruction]) -> None:
    valid: list[tuple[int, int]] = [(2026, 2026)]
    for instr in reversed(input):
        if instr.op == "add":
            transformed = _shift(valid, -instr.operand)
        else:
            transformed = _reflect(valid, instr.operand)

        if instr.cond_op is None or instr.cond_val is None:
            valid = transformed
        elif instr.cond_op == "<":
            taken = _intersect_le(transformed, instr.cond_val - 1)
            not_taken = _intersect_ge(valid, instr.cond_val)
            valid = _union(taken, not_taken)
        else:  # instr.cond_op == ">"
            taken = _intersect_ge(transformed, instr.cond_val + 1)
            not_taken = _intersect_le(valid, instr.cond_val)
            valid = _union(taken, not_taken)

    print(sum(hi - lo + 1 for lo, hi in valid))
```

Notice the clever [loop invariant](https://en.wikipedia.org/wiki/Loop_invariant): `valid` is always kept as a sorted list of disjoint, non-adjacent intervals.
`_shift` preserves ascending order directly, while `_reflect` iterates `reversed(intervals)` so the reflected ranges are already sorted in ascending order without needing a sort pass.

Because both `transformed` and `valid` are guaranteed to be sorted, `_intersect_le` can `break` early the moment `lo > bound`, and `_union` combines the two branches using a linear two-pointer sweep just like the merge step of [merge sort](https://en.wikipedia.org/wiki/Merge_sort).
On unconditional instructions, it skips merging altogether and reassigns `valid = transformed` straight away.

## Comparing the Two Approaches

### Benchmark results

Running both solvers against my puzzle input using the runner's [`time.perf_counter`](https://docs.python.org/3/library/time.html#time.perf_counter) timings shows that the two solutions are essentially identical in absolute time:

| Solution | Part 1 | Part 2 | Total |
| :--- | :---: | :---: | :---: |
| Hand-written (`by_hand/day11.py`) | 0.020 ms | 107.163 ms | 107.183 ms |
| Gemini 4 Hydrogen (`gemini/day11.py`) | 0.021 ms | 68.046 ms | 68.067 ms |

Part 1 is a dead heat (`0.020 ms` versus `0.021 ms`, a single microsecond apart).
On Part 2, Gemini 4 Hydrogen finishes roughly 1.57x faster (`68.046 ms` versus `107.163 ms`, a 36.5% reduction), though in practical terms a 39-millisecond gap means both solvers feel instantaneous.

### Linear merging versus sorting

Both Part 2 solvers implement the exact same interval preimage algorithm and track the exact same set of intervals at every step.
The modest 39-millisecond difference comes down to how each implementation maintains sorted order in [Big-O notation](https://en.wikipedia.org/wiki/Big_O_notation) and [CPython](https://www.python.org/) overhead:

- **Per-step $O(k)$ merge versus $O(k \log k)$ sort:** Where $k$ is the number of active intervals at a given instruction, my `_merge_intervals` appends both branches into one unsorted list and calls `intervals.sort()` ([Timsort](https://en.wikipedia.org/wiki/Timsort)) at every step. Gemini preserves sorted order inside `_reflect`, `_intersect_le`, and `_intersect_ge`, allowing `_union` to merge and coalesce both branches in a single $O(k)$ pass.
- **Skipping work on unconditional steps:** When `if_op is None`, my loop still calls `_merge_intervals` and sorts the already-disjoint list. Gemini recognises that shifting or reflecting a disjoint sorted list stays disjoint and sorted, so it assigns `valid = transformed` directly.
- **Function-call overhead and early exits:** My Part 2 loop invokes `_clip` twice per interval on conditional steps, whereas Gemini handles clipping in tight helper loops and breaks out of `_intersect_le` as soon as `lo > bound`.

From a readability standpoint, this is one of the closest pairings of the entire series.
My 82-line file is more compact and avoids boilerplate, while Gemini's helper decomposition (`_shift`, `_reflect`, `_intersect_le`, `_intersect_ge`, and `_union`) is clean enough that I'd happily approve it in a pull request once [docstrings](https://peps.python.org/pep-0257/) are added to explain the purpose of each method, a stark contrast to Day 10's unreadable integer-indexing sprawl.

## Wrapping Up

Day 11 was a refreshing change of pace: once you move from tracking individual numbers in a `set` to propagating merged intervals backwards, a seemingly huge state space collapses into around a tenth of a second of Python.
Gemini 4 Hydrogen delivered another effortless unguided win to reach 11 for 11, shaving 39 milliseconds off my runtime with a clean sorted-invariant design while keeping both implementations practically indistinguishable in wall-clock speed.

You can browse all of my puzzle write-ups under the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) tag, explore more AI benchmarks under [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or inspect the full source code in my [AdventOfCode2026 repository](https://github.com/sdjmchattie/AdventOfCode2026).
Check back tomorrow for Day 12, the final puzzle of Advent of Code 2026, to see whether Gemini 4 Hydrogen can complete a clean sweep!
