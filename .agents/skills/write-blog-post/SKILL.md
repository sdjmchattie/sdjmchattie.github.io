---
name: write-blog-post
description: >-
  Guides the complete lifecycle of drafting, researching, aligning, formatting,
  and validating a new general blog post for this personal website. Use this
  skill whenever the user asks to write or draft a new blog post (for daily
  Advent of Code 2026 posts, use the `aoc-blog-post` skill instead).
---

# Write Blog Post

This skill guides the agent through the complete lifecycle of drafting, researching, aligning, formatting, and validating a new blog post for this personal website.

## Phase 1: Date & Path Calculation

1. Recursively scan `content/posts/` to locate the most recent post.
2. Parse its publication date.
3. Schedule the new post's date exactly **7 days (one week) after** the latest post.
4. Calculate the target slug (lowercase, hyphenated, no spaces) and directory path: `content/posts/YYYY/MM-DD-slug/index.md`.

## Phase 2: Deep Research

1. Perform deep research on the target topic using the available web search tools.
2. Synthesize key concepts and common pitfalls that a developer would encounter.

## Phase 3: Alignment & Grilling

1. Propose the post's structure and outline to the user.
2. Actively suggest using the `/grill-me` slash command or ask targeted, deep questions to clarify:
   - Technical preferences (e.g., specific libraries or tools to showcase).
   - The depth of the code snippets.
   - Whether the post belongs to a series and requires a dedicated series tag (e.g., `Go Series`).
3. **DO NOT** generate post content or write code until the user approves the initial plan.

## Phase 4: Image Placeholder

1. **DO NOT** attempt to generate a post-specific featured image.
2. Copy the pre-existing repository placeholder image from `static/images/placeholder.jpg` to the post-specific featured image path: `static/images/posts/YYYY/MM-DD-slug.jpg`.
3. If inline images are used, save them directly in the post's directory and reference them using relative paths (e.g., `![Alt text](image-name.png)`). Always include descriptive alt text.
4. In your final response, provide a copy-pasteable external image-generation prompt in a **Disney Pixar style**, avoiding cliché moody dark backgrounds and glowing artefacts (16:10 landscape, 1200–1440px wide), following the **Images** guidelines in [AGENTS.md](../../../AGENTS.md).

## Phase 5: Drafting & Formatting

1. Draft the post strictly following the structure, tone, British English spelling, heading casing, code block, paragraph, and link guidelines in the **Blog Post Writing Guide** section of [AGENTS.md](../../../AGENTS.md).
2. Key procedural requirements during drafting:
   - Begin the body with the `{{< tldr >}}...{{< /tldr >}}` shortcode containing a 1–2 sentence summary and actionable bullet points.
   - Write in **British English** (UK spelling and grammar).
   - Format with **one sentence per line** in the markdown source file.
   - Use **Title Case** for Level 2 headings (`##`) and **Sentence case** for Level 3+ headings (`###`).
   - Proactively hyperlink all named libraries, frameworks, tools, specifications, protocols, data structures, and official API references on first mention to canonical sources.
   - Ensure any concepts hyperlinked inside the `{{< tldr >}}` block are also hyperlinked on their first occurrence in the main post body, as readers often skip directly to the content.
   - Place the closing section under an explicit `## Wrapping Up` heading.

## Phase 6: Validation & Proofreading

1. Verify front matter matches the **Front Matter Requirements** in [AGENTS.md](../../../AGENTS.md).
2. Confirm the `{{< tldr >}}` block is present at the start of the body with accurate takeaways.
3. Verify that technical concepts, tools, protocols, and APIs are comprehensively hyperlinked throughout the post.
4. Run through all items in the **Proofreading Checklist** in [AGENTS.md](../../../AGENTS.md).
5. Test locally using `hugo server --renderToMemory` to visually inspect rendering and verify all links resolve.
6. Run `hugo --gc --minify` to confirm the production build completes with zero errors.
