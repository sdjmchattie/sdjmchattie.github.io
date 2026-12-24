---
date: 2025-10-11
title: "Advent of Code 2024 Ruby Solutions: Day 6"
description: |-
  Let's look at how to solve both parts of the Advent of Code 2024 puzzle on day 6.
  This solution is in Ruby, but the principles can be applied to any language.
slug: aoc-2024-ruby-day-06
image: /images/posts/2025/10-11-aoc-2024-ruby-day-06.jpg
tags:
  - Ruby
  - Advent of Code
  - Puzzles
---

First I'd like to apologise that this is the second week in a row that I've covering Advent of Code.
I've not had as much time to write this week as I'd like to.
I will try to get something more substantial out in the following weeks.

Day 6 of Advent of Code 2024 turned out to be trickier than it first looked, but it becomes easier when you can lean on a Grid implementation I built previously.
I'm also able to use a jump-based simulator to keep part two fast and tidy.
You can read the puzzle on [Advent of Code — Day 6](https://adventofcode.com/2024/day/6).
This post explains what each part needs from a solution, then walks through how my Ruby code solves it step by step.

If you want to see the whole series, check out the tag [Advent of Code]({{< ref "/tags/advent-of-code" >}}).
The full source for my solutions is [on GitHub](https://github.com/sdjmchattie/AdventOfCode2024).

## Part One: Predict the Patrol

The puzzle provides a rectangular map made of characters, with obstacles marked by `#` and a guard’s starting position indicated with `^` facing up.
The movement rules are simple: if the cell directly ahead is blocked, the guard turns right, otherwise the guard steps forward.
You simulate this until the guard steps off the map, and count how many distinct positions were visited at least once, including the starting cell.

### How my Ruby solution approaches it

I already wrote a small two‑dimensional grid helper to make indexing and searching straightforward, and this solution uses that.
The grid wrapper lets me find the starting position, look up cells safely, and count visited positions at the end.
The core of part one is to walk the guard and mark each visited cell with `X`.

First we implement a tiny direction helper which changes from the direction you're heading, into the direction you'll be facing when you turn right.

```ruby
# ruby
def turn_right(dir)
  { n: :e, e: :s, s: :w, w: :n }[dir]
end
```

The patrol marking function performs the forward/turn logic until the guard exits the grid.
It finds `^`, assumes the guard starts facing north, writes `X` into each visited cell, and stops once the next step would leave the map.
The break condition is driven by reading a `nil` when indexing outside the grid.

```ruby
# ruby
def mark_route(grid)
  loc = grid.find('^').first
  dir = :n

  loop do
    grid[loc] = 'X'

    while grid[loc.move(dir)] == '#'
      dir = turn_right(dir)
    end

    loc = loc.move(dir)

    break unless ['.', 'X'].include?(grid[loc])
  end

  grid
end
```

The part one function simply runs the walker and counts X cells.

```ruby
# ruby
def part1(file_contents)
  marked = mark_route(Grid::Grid2D.new(file_contents))
  marked.count('X')
end
```

As usual, Part One is relatively simple.
It's the trepidation of opening Part Two that can be a thrill or a pain!

## Part Two: Force a Loop with One New Obstruction

Now you can add exactly one new `#` anywhere except the starting cell, and you need to count how many placements cause the guard to loop forever inside the map.
The naïve approach is to try a `#` at every open cell, simulate, and detect if a cycle occurs, but that can be slow for larger inputs.
My solution avoids full resimulation for every candidate by turning the patrol into a graph of “turn points” with precomputed jumps, then checking for cycles efficiently.

### Turning movement into jumps between turn points

The key insight in the code is that the guard only changes direction at the cell directly in front of an obstacle, so it is sufficient to model how the guard “jumps” in straight lines from one right‑turn point to the next.
I precompute a mapping from each `[turn_point, dir]` state (the cell and the guard's arrival direction) to the next `[dest, travel_dir]` state where the guard hits another obstacle.
Keying by both cell and direction prevents collisions when a cell sits adjacent to more than one `#`, and makes cycle detection a `Set` lookup instead of a full walk.

These helpers handle direction arithmetic, check for both fixed obstacles and an optional candidate blockage, and compute the result of a jump.
When a guard hits an obstacle, `jump_from` resolves chained right turns (90°, 180°, 270°, and 360°).

If all four directions are blocked, it returns a self-loop so a four-sided trap is still detected as a cycle.
If the guard leaves the grid, `jump_from` returns `nil`, and `jumps_from_blockage` stores that explicit `nil` so candidate overrides shadow any stale pre-blockage jump during `merge`.

```ruby
# ruby
def turn_left(dir)
  { n: :w, w: :s, s: :e, e: :n }[dir]
end

def opposite(dir)
  { n: :s, e: :w, s: :n, w: :e }[dir]
end

def blocked?(loc, grid, extra_blockage = nil)
  grid[loc] == '#' || loc == extra_blockage
end

def jump_from(turn_point, dir, grid, extra_blockage = nil)
  travel_dir = dir
  turns = 0

  while blocked?(turn_point.move(travel_dir), grid, extra_blockage)
    travel_dir = turn_right(travel_dir)
    turns += 1
    return [turn_point, dir] if turns == 4
  end

  dest = turn_point
  loop do
    n_loc = dest.move(travel_dir)
    return nil if grid[n_loc].nil?
    break if blocked?(n_loc, grid, extra_blockage)

    dest = n_loc
  end

  [dest, travel_dir]
end

def jumps_from_blockage(blockage, grid, extra_blockage = nil)
  jumps = {}

  [:n, :e, :s, :w].each do |dir|
    turn_point = blockage.move(opposite(dir))
    next unless ['.', '^'].include?(grid[turn_point])

    jumps[[turn_point, dir]] = jump_from(turn_point, dir, grid, extra_blockage)
  end

  jumps
end
```

### Candidate placements and override jumps

Rather than consider every open cell, I restrict candidates to the cells the guard actually visited in part one, excluding the starting position.
Placing a `#` anywhere else cannot affect the patrol if the guard would never pass it anyway, and the code takes advantage of that fact for speed.
For each candidate, I generate `override_jumps` with the candidate passed as `extra_blockage`, so chained right turns treat the new `#` as blocked without mutating the grid.
Explicit `nil` entries stay in `override_jumps` so `jumps.merge(override_jumps)` shadows stale pre-blockage paths instead of letting the guard teleport through the new obstacle.

There is also a small pass walking backwards along each straight ray from the candidate blockage.
At every open cell along that ray, any arrival direction that turns right (once, twice, or three times) into the ray would previously have walked through the new blockage, so its `[loc, approach]` entry is overridden.
When `loc` sits right next to the new blockage (`loc == dest`), the override calls `jump_from` with `extra_blockage` set so immediate chained turns resolve accurately too.

### Cycle detection by following jumps

To test a placement, I do not rerun the stepwise simulation.
Instead, I walk north from the starting cell up to the first obstruction (or return `nil` if the guard leaves the grid), then follow jump edges while tracking visited `[loc, dir]` states in a `Set`.
If a `[loc, dir]` state repeats, a loop exists and that candidate counts as valid; if the lookup yields `nil`, the guard escaped.

Here is the complete structure of part two, excluding the grid helper which was covered briefly in [Day 4]({{< relref "09-20-aoc-2024-ruby-day-04" >}}).

```ruby
# ruby
def part2(file_contents)
  marked = mark_route(Grid::Grid2D.new(file_contents))
  grid = Grid::Grid2D.new(file_contents)

  jumps = {}
  grid.find('#').each { |blockage| jumps.merge!(jumps_from_blockage(blockage, grid)) }

  start_loc = grid.find('^').first

  marked.find('X').reject { |x| x == start_loc }.count do |blockage|
    override_jumps = jumps_from_blockage(blockage, grid, blockage)

    [:n, :e, :s, :w].each do |dir|
      back_dir = opposite(dir)
      dest = blockage.move(back_dir)
      loc = dest

      while ['.', '^'].include?(grid[loc])
        approach = turn_left(dir)
        while approach != dir && grid[loc.move(approach)] == '#'
          override_jumps[[loc, approach]] =
            if loc == dest
              jump_from(loc, approach, grid, blockage)
            else
              [dest, dir]
            end
          approach = turn_left(approach)
        end

        loc = loc.move(back_dir)
      end
    end

    loc = start_loc
    n_loc = loc.move(:n)
    while ['.', '^'].include?(grid[n_loc]) && n_loc != blockage
      loc = n_loc
      n_loc = loc.move(:n)
    end
    state = grid[n_loc].nil? ? nil : [loc, :n]

    jump_map = jumps.merge(override_jumps)
    seen = Set.new

    until state.nil? || seen.include?(state)
      seen << state
      state = jump_map[state]
    end

    seen.include?(state)
  end
end
```

I found this jump‑based model easier to reason about than stepwise simulation across thousands of candidate placements.

## Wrapping Up

Day 6 looks like a simple grid walk, but the search space in part two makes a direct brute force approach less attractive, and a jump map over turn points kept things neat and quick.
If you are following along, [the repository](https://github.com/sdjmchattie/AdventOfCode2024) contains the full code and a tiny benchmarking wrapper so you can run it on your own input and see timings.
You can also explore the rest of the series via the tag [Advent of Code]({{< ref "/tags/advent-of-code" >}}), and of course read the original puzzle at [adventofcode.com](https://adventofcode.com/2024/day/6).
Give this a try on your input and see whether a jump‑based approach helps you keep part two under control too.
