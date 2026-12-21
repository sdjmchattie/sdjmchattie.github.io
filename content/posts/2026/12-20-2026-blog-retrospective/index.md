---
date: 2026-12-20
title: "2026 in Review: From Writing Code to Architecting Systems"
description: |-
  Looking back across a second full year of weekly blogging reveals a dramatic shift in both the articles I publish and the work I do every day.
  In this retrospective, I compare my 2025 and 2026 posts, reflect on stepping into a sole architect role, explore the relentless pace of agentic AI, and share my plans for 2027.
slug: 2026-blog-retrospective
image: /images/posts/2026/12-20-2026-blog-retrospective.jpg
tags:
  - Retrospective
  - Software Architecture
  - Agentic AI
  - Cloud Computing
---

{{< tldr >}}
Comparing my 2025 and 2026 blog archives highlights a major leap in technical depth, driven by stepping into a sole architect role and building complex agentic AI systems at work.
While my publishing cadence stayed almost identical, the content shifted from language syntax and puzzles to production trade-offs, distributed failure modes, and software orchestration.

- **Deeper writing:** Across 59 posts in 2026 (versus 58 in 2025), total output grew by 44% to over 108,000 words, with posts averaging 42% longer.
- **Architectural growth:** Spending six months as the sole architect for a large research facility pushed my focus from hands-on coding to guiding teams through difficult technical decisions.
- **Agentic AI and orchestration:** Moving from early [LangGraph](https://www.langchain.com/langgraph) prototypes into [MCP](https://modelcontextprotocol.io/), [Google ADK](https://google.github.io/adk-docs/), and daily AI coding benchmarks convinced me that software engineering is shifting rapidly from hand-coding to project orchestration.
- **Looking to 2027:** Next year I'll continue growing on the architecture path and study for [Microsoft Azure](https://azure.microsoft.com/) certification to complement my existing [AWS](https://aws.amazon.com/) background.
{{< /tldr >}}

Another full year of weekly blogging is nearly in the books, capped off by twelve consecutive days of festive puzzles.
When I sat down to compare what I published in 2025 against everything I wrote in 2026, the contrast caught me off guard.

On paper, the publishing cadence barely changed at all.
Beneath the surface, though, the archive tells the story of a very different engineer: one who moved from learning tools and solving self-contained puzzles to architecting systems, guiding teams, and embracing agentic AI.

You can browse my earlier reflections under the [Retrospective]({{< ref "/tags/retrospective" >}}) tag, including last December's [Advent of Code 2025 retrospective]({{< ref "../2025/12-18-aoc-2025-python-retrospective" >}}).

## By the Numbers: 2025 vs 2026

Before diving into the themes, it's worth looking at the raw shape of the last two years.
Both years followed the same core rhythm of a weekly post plus a December [Advent of Code](https://adventofcode.com/) sprint, yet the depth of the writing changed noticeably.

| Metric | 2025 | 2026 (prior to this post) | Change |
| :--- | ---: | ---: | ---: |
| Total posts | 58 | 59 | +1 (60 with this post) |
| Non-Advent of Code posts | 36 | 45 | +25% |
| Advent of Code posts | 22 | 14 | -36% |
| Total words written | ~75,200 | ~108,600 | +44% |
| Average words per post | ~1,297 | ~1,840 | +42% |
| Posts tagged `Software Architecture` | 4 | 18 | 4.5x |
| Posts tagged `Agentic AI` | 4 | 24 | 6x |

The jump from roughly 75,200 words to over 108,600 words wasn't a deliberate attempt to write longer articles.
It happened naturally because the questions I was trying to answer in 2026 rarely had simple, one-paragraph solutions.

When you write about how a single tool works, a concise walkthrough does the job.
When you write about database trade-offs, distributed concurrency, or production failure modes, the nuances demand space.

## How the Blog Evolved

### 2025: Learning in public and building the habit

Looking back at 2025, the year was overwhelmingly about building consistency and exploring fundamentals in public.
Over half of the year's posts (33 out of 58) were puzzles and algorithmic challenges: 22 [Advent of Code]({{< ref "/tags/advent-of-code" >}}) posts across [Python](https://www.python.org/) and [Ruby](https://www.ruby-lang.org/), plus 11 instalments of my [Sudoku Solver series]({{< ref "/tags/sudoku-series" >}}).

The rest of the year centred on language basics, everyday tooling, and early tinkering.
I published a five-part [Go](https://go.dev/) introduction under the [Go Series]({{< ref "/tags/go-series" >}}) tag, a five-part walkthrough of [Lazygit](https://github.com/jesseduffield/lazygit) panels, guides on Visual Studio Code and regular expressions, and a couple of fun homelab experiments like my smart mouse trap.

AI only really started gathering momentum late in the year, with three introductory [LangGraph](https://www.langchain.com/langgraph) posts in October and November.
Across all 58 posts in 2025, the [Software Architecture]({{< ref "/tags/software-architecture" >}}) tag appeared just four times, and every single one of those was about local object-oriented design or unit testing in my Sudoku solver.

### 2026: Production systems, pitfalls, and broader horizons

In 2026, the centre of gravity shifted completely.
Rather than asking "how do I use this syntax or tool?", the posts repeatedly asked "what breaks in production, and how do you choose between competing approaches?".

That shift showed up most clearly in a few major threads:

- **The Software Pitfalls run:** Eight consecutive autumn posts under the [Software Pitfalls]({{< ref "/tags/software-pitfalls" >}}) tag explored deceptively hard engineering problems, from [date maths]({{< ref "09-26-never-roll-your-own-date-maths" >}}) and [floating-point currency]({{< ref "10-03-handling-currency-calculations" >}}) to [concurrent data syncing and CRDTs]({{< ref "10-24-syncing-shared-data-concurrent-mutations-and-deletions" >}}), [LRU caching]({{< ref "11-07-implementing-a-cache-from-scratch-to-lru-cache" >}}), and [rate limiting]({{< ref "11-14-rate-limiting-and-throttling-beyond-simple-counters" >}}).
- **Databases and infrastructure:** I wrote deep trade-off analyses on [Amazon DynamoDB](https://aws.amazon.com/dynamodb/), [MySQL, PostgreSQL, and SQL Server]({{< ref "05-30-mysql-postgresql-sql-server" >}}), [choosing non-relational databases]({{< ref "11-21-choosing-the-right-database-for-application-data" >}}), and [Infrastructure as Code with Terraform]({{< ref "09-19-getting-started-with-terraform" >}}).
- **Production Python and APIs:** Articles covered [Ruff](https://docs.astral.sh/ruff/), [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/), [performant async Python]({{< ref "04-11-async-python-done-right" >}}), [FastAPI](https://fastapi.tiangolo.com/), type-safe [GraphQL](https://graphql.org/) with [Strawberry](https://strawberry.rocks/), and [software engineering habits for data scientists]({{< ref "06-27-from-data-scientist-to-software-engineer" >}}).
- **Upgraded homelab operations:** Self-hosting graduated from a basic Raspberry Pi setup to migrating my NAS, securing services with [Caddy](https://caddyserver.com/) and custom-domain TLS, and automating encrypted backups with [Backrest](https://github.com/garethgeorge/backrest) and [Restic](https://restic.net/).
- **Personal interests:** True to my January goal to broaden the site, I also added four [Board Games]({{< ref "/tags/board-games" >}}) reviews and an honest write-up of [my early experiences with investing]({{< ref "01-24-my-experiences-in-investing" >}}).

Looking back at my [New Year Plans for 2026]({{< ref "01-10-plans-for-2026" >}}) post is a good reminder that roadmaps rarely survive first contact with reality.
I delivered on the weekly cadence, the board game reviews, the deeper LangGraph series, wrapping up the Sudoku solver, and moving away from Synology.
Meanwhile, planned write-ups on my TRMNL plugin, Frigate security cameras, and a Godot platformer never materialised because my time and curiosity were pulled into far bigger architectural and AI topics.

## Growing Into Architecture

The biggest reason the blog changed in 2026 happened completely off-blog.
For six months this year, I've been acting as the sole architect for a large research facility.

Stepping into that role forced a real shift in how I work.
Instead of being the person writing every module and debugging every pull request, I had to become much less hands-on with day-to-day implementation and focus on guiding teams through good and bad technical decisions.

That meant spending far more time thinking about trade-offs, system boundaries, data modelling, operational risk, and long-term maintainability.
The teams I've been working with have given me very positive feedback on how I've approached the role, which has been genuinely rewarding and confirmed that I've grown a lot in this area.

There's also a direct feedback loop between my day job and this site.
Many of the architecture, database, and pitfall posts from 2026 grew straight out of topics I'd recently had to research for real projects at work.
Writing a clear, structured guide is still one of the best ways I know to stress-test my own understanding of a subject.

## The Relentless Pace of Agentic AI

Alongside that architectural shift, I've amplified my AI engineering experience well beyond the early LangGraph experiments I started in late 2025.
At work this year, I've been designing and building much more complex agentic systems, going deeper into [LangGraph]({{< ref "/tags/langgraph" >}}) while also bringing in the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) with [FastMCP](https://gofastmcp.com/) and [Google's Agent Development Kit (ADK)](https://google.github.io/adk-docs/).

On the blog, that translated into posts on structured outputs, concurrent graph nodes, async execution, streaming state, [connecting LangGraph agents to FastMCP servers]({{< ref "07-04-langgraph-agents-with-fastmcp" >}}), and [exploring Google ADK]({{< ref "05-23-intro-to-google-adk" >}}).
I also leaned into hands-on benchmarks, from pitting coding agents against each other to recreate *Gorillas* in Godot 4 to turning [Advent of Code 2026]({{< ref "11-28-aoc-2026-python-prep" >}}) into a daily human-versus-AI showdown.

Working closely with [Claude](https://www.anthropic.com/claude), [OpenAI](https://openai.com/)'s GPT models, and especially [Google Gemini](https://deepmind.google/technologies/gemini/) has turned me into a vocal advocate for agentic coding.
At the same time, the pace of model releases has been genuinely mind-blowing, to the point where simply keeping track of which tier each model belongs to has become a challenge in its own right.

Nothing illustrates that speed better than my own December blog series.
In the first twelve days of December, Google Gemini 4 Hydrogen (the lightest tier in my three-tier escalation plan) completed an undefeated 12-for-12 sweep of Advent of Code 2026, culminating in [a surprisingly tough recursive maze on Day 12]({{< ref "12-12-aoc-2026-python-day-12" >}}).
Yet in the handful of days since finishing that series, Hydrogen has already been deprecated in favour of a brand-new fast, low-cost model, Helium.

When a model capable of sweeping Advent of Code unguided is superseded less than a week later, it's a vivid reminder of just how fast the ground is moving.

## From Hand-Coding to Orchestration

Watching this unfold across both personal experiments and production work has cemented my view of where the industry is heading.
The future of AI in software development is going to be huge, it shows no signs of slowing down or becoming irrelevant, and every new generation impresses in unexpected ways.

Because of that, I believe engineers need to get much more comfortable with orchestrating a software project rather than insisting on hand-coding every single piece of it.
Before long, there won't be much room left in the market for pure hand-coding outside the most niche use cases.

I like to compare this to clothing.
Nobody goes looking for a hand weaver when they want a new shirt these days.
The demand for clothing didn't vanish when weaving was automated; in fact, demand only grew, while the process of making it shifted to people with a completely different set of skills.

Software engineering is going through that exact same transition.
Demand for reliable, well-designed software isn't going anywhere, but the value is moving decisively toward architecture, clear specifications, system constraints, verification, and judgement.
Adapting to that shift isn't optional if you want to stay relevant; it's how you survive and thrive in what comes next.

## Looking Ahead to 2027

Going into 2027, my plan is to keep pushing on this exact growth trajectory.
On the professional side, I'm planning to study for certification in [Microsoft Azure](https://azure.microsoft.com/).

I studied for [Amazon Web Services (AWS)](https://aws.amazon.com/) certification previously and found the structured learning hugely rewarding.
Right now, though, Azure is increasingly sought after when organisations want to deploy to the cloud, and having practical fluency across both AWS and Azure will be a real advantage, especially in a world where software requirements are changing so rapidly.

On the blog, you can expect more architectural deep dives, cloud and infrastructure guides, honest looks at how agentic AI tools evolve, and the occasional board game review whenever I need a break from screens.

## Wrapping Up

If 2025 was the year I proved I could show up every week and write, 2026 was the year the blog grew up alongside my career.
Moving from syntax tutorials and puzzle walkthroughs into systems architecture, production pitfalls, and agentic AI orchestration has made this the most rewarding year of engineering I've had so far.

Thank you for reading, sharing, and following along across nearly sixty posts this year.
If you want to explore more from the archive, browse the [Software Architecture]({{< ref "/tags/software-architecture" >}}), [Agentic AI]({{< ref "/tags/agentic-ai" >}}), or [Retrospective]({{< ref "/tags/retrospective" >}}) tags.

I'm taking a short break over Christmas and New Year to recharge, and I'll be back in January 2027 ready to build, learn, and write all over again.
Happy holidays and happy coding!
