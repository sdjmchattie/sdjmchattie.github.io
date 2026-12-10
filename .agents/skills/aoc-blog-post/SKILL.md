---
name: aoc-blog-post
description: >-
  Write and validate a daily Advent of Code 2026 blog post comparing the author's
  hand-written Python solution with Google Gemini's solution. Use this skill
  whenever the user asks to write or publish a blog post for an Advent of Code
  2026 day (e.g. "Write the blog post for AoC day 3").
---

# Advent of Code 2026 Daily Blog Post

Use this procedure to draft and validate a daily Advent of Code 2026 write-up without needing to repeat series conventions or ask for an outline. Because the series format is already established, skip the interactive planning pause from the `write-blog-post` skill unless a required solution file is missing or something is genuinely ambiguous.

## 1. Gather Sources & Benchmarks

Let `{N}` be the unpadded day number (e.g. `3`) and `{DD}` be the two-digit zero-padded day number (e.g. `03`).
The Advent of Code solutions live in the sibling `../AdventOfCode2026` repository (relative to this repository's root).

1. **Locate solutions** in `../AdventOfCode2026`:
   - Hand-written: `src/solutions/by_hand/day{DD}.py`
   - Gemini: `src/solutions/gemini/day{DD}.py`
2. **Identify the Gemini model tier** used for the day:
   - Check recent commits via `git -C ../AdventOfCode2026 log -n 10 --oneline` (or any note from the user).
   - Default tier is **Gemini 4 Hydrogen** on Medium effort; note explicitly if escalation to **Neon** or **Carbon** was required.
3. **Gather puzzle flavour (do not copy verbatim)**:
   - Read `../AdventOfCode2026/inputs/day{DD}puzzle.txt` if present, or fall back to a web search for `"Advent of Code 2026" "Day {N}" site:adventofcode.com`.
   - **Copyright rule:** Never copy Advent of Code prose verbatim, never include personal puzzle input data, and avoid printing raw puzzle answers in the article. Summarise the premise in your own words to give a brief flavour of the story and explain the Part 1 / Part 2 mechanics.
4. **Collect benchmark timings**:
   - If the user provided `Part 1` / `Part 2` timings in their prompt, use those exact numbers.
   - Otherwise, run both solvers in `../AdventOfCode2026` to capture timings:
     - `uv run solve {N}`
     - `uv run solve {N} --gemini`
5. **Check the previous day's post** (optional quick reference for continuity) at `content/posts/2026/12-{DD-1}-aoc-2026-python-day-{DD-1}/index.md`.

## 2. Target Paths & Placeholder Image

Override the generic 7-day cadence in the `write-blog-post` skill and publish on the matching December date:

- **Date:** `2026-12-{DD}`
- **Slug:** `aoc-2026-python-day-{DD}`
- **Post path:** `content/posts/2026/12-{DD}-aoc-2026-python-day-{DD}/index.md`
- **Featured image path:** `static/images/posts/2026/12-{DD}-aoc-2026-python-day-{DD}.jpg`

Copy `static/images/placeholder.jpg` to the featured image path so Hugo builds cleanly without generating an image automatically.

## 3. Front Matter

Use this exact front matter template (set `math: true` whenever Big-O or LaTeX expressions appear):

```yaml
---
date: 2026-12-{DD}
title: "Advent of Code 2026: Day {DD}"
description: |-
  <2-3 concise sentences summarising the puzzle, the two approaches, and the key takeaway.>
slug: aoc-2026-python-day-{DD}
image: /images/posts/2026/12-{DD}-aoc-2026-python-day-{DD}.jpg
tags:
  - Python
  - Advent of Code
  - Puzzles
  - Agentic AI
math: true
---
```

## 4. Required Post Structure & Links

Follow the exact section flow established in Day 1 and Day 2:

1. **`{{< tldr >}}...{{< /tldr >}}` block** (immediately after front matter):
   - 1–2 sentence summary paragraph.
   - 4 concise bullets: **The puzzle**, **My approach**, **Gemini's approach**, and **Speed vs clarity** (or **Speed vs readability**).
2. **Opening hook & series context** (1–2 short paragraphs):
   - Cross-link the previous day's post with `{{< ref "12-{DD-1}-aoc-2026-python-day-{DD-1}" >}}` (or `11-28-aoc-2026-python-prep` for Day 1).
   - Link to the [Advent of Code]({{< ref "/tags/advent-of-code" >}}) series tag and the GitHub repository (`https://github.com/sdjmchattie/AdventOfCode2026`).
3. **`## Understanding Day {N}: <Puzzle Title>`**:
   - Give a brief, paraphrased flavour of the story and link directly to `https://adventofcode.com/2026/day/{N}`.
   - Summarise Part 1 and Part 2 as two concise bullet points from an algorithmic perspective.
4. **`## My Hand-Written Python Solution`** + `### <Sentence-case subsection>`:
   - Link directly to `https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/by_hand/day{DD}.py`.
   - Include the core code snippet (omitting boilerplate imports and `prepare_input` unless relevant) and walk through it in second person (`you`).
5. **`## Gemini 4 <Tier>'s Solution`** + `### <Sentence-case subsection>`:
   - State whether Hydrogen solved it cleanly or if escalation to Neon/Carbon was needed.
   - Link directly to `https://github.com/sdjmchattie/AdventOfCode2026/blob/main/src/solutions/gemini/day{DD}.py`.
   - Include the core code snippet (omitting verbose docstrings for brevity) and explain the key techniques used.
6. **`## Comparing the Two Approaches`**:
   - **`### Benchmark results`**: Markdown table comparing `Hand-written (by_hand/day{DD}.py)` and `Gemini 4 <Tier> (gemini/day{DD}.py)` across `Part 1`, `Part 2`, and `Total` (in `ms`), noting the approximate percentage difference.
   - **`### <Trade-off subsection>`** (e.g. `### Micro-optimisations versus clarity`): Compare Big-O complexity, CPython implementation details, and readability/maintainability trade-offs.
7. **`## Wrapping Up`**:
   - 1–2 short paragraphs recapping the day's result, linking to `{{< ref "/tags/advent-of-code" >}}`, `{{< ref "/tags/agentic-ai" >}}`, and `https://github.com/sdjmchattie/AdventOfCode2026`, and teasing Day `{N+1}` (or closing out the 12-day series on Day 12).

## 5. Style, Validation & Final Output

- Follow every rule in the **Blog Post Writing Guide** in `AGENTS.md`: British English, one sentence per line, 1–3 sentence paragraphs, Title Case `##` / Sentence case `###`, no collective `we` / `let's`, natural contractions, no emdashes, and proactive hyperlinking of tools, standard-library symbols, and CS concepts on first mention in **both** the TL;DR and the main body.
- Run `hugo --gc --minify` and confirm the build completes with zero warnings or errors.
- In your final reply to the user, include:
  - Clickable links to the new post and placeholder image.
  - A tailored external image-generation prompt inspired by the day's story in a **Disney Pixar style**, avoiding cliché moody dark backgrounds and glowing artefacts (16:10 landscape, 1200–1440px wide, JPEG ≤ 300KB).
