# Repository Guidelines

## Project Structure & Module Organization

- `content/` houses the Hugo pages and blog posts; year folders (e.g., `content/posts/2026/02-28-.../index.md`) group articles by month and use `kebab-case` slugs.
- `config/` stores environment-specific YAML (`_default/hugo.yaml`, `params.yaml`, `menus.yaml`); edit these files for global theme settings, navigation, and metadata.
- `static/` delivers static assets (images, favicons, JS) that ship verbatim; drop new files under `static/images` or `static/fonts` to keep URLs stable.
- `layouts/`, `themes/`, and `data/` contain presentation overrides, the `hugo-profile` theme, and structured data (menus, snippets); edit here only when you need a layout tweak.
- Generated output lives in `public/` and `resources/`; do not commit these directories unless explicitly requested.
- `.github/workflows/` defines CI: `hugo.yaml` builds and deploys to GitHub Pages, while `merge-prs.yaml` drives scheduled PR merges; treat these workflows as the production gatekeepers for `main`.

## Build, Test, and Development Commands

- `hugo server --renderToMemory` spins up a local server; keep an eye on the command output for warnings and confirm the site renders before pushing.
- `jpegoptim --size=300 --strip-all --all-progressive <path-to-image.jpg>` compresses JPEG assets in place to ~300KB with imperceptible visual loss.
- `pngquant --quality 65-80 --speed 1 --strip --force --ext .png <path-to-image.png>` compresses PNG assets in place to around 512KB or smaller with imperceptible visual loss (fallback to `--quality 60-80` if min quality check fails).
- `git config core.hooksPath .githooks` enables the repository's pre-commit hook (`.githooks/pre-commit`), which automatically centre-crops staged post JPEGs to 16:10, resizes images wider than 1440px, compresses them to ~300KB, and rejects misnamed image extensions.

## Coding Style & Naming Conventions

- Markdown files use YAML front matter with two-space indentation and keys like `title`, `description`, `date`, `tags`, `slug`, and `image`. Keep values concise and wrap multi-line content in `|-` blocks.
- Post directories follow `YYYY/MM-DD-slug` inside `content/posts`; keep slugs lowercase, hyphenated, and free of spaces so Hugo resolves permalinks cleanly.
- Use `static/images/posts/YYYY/MM-DD-slug.jpg` for featured art and reference it via `/images/posts/...` in front matter.
- When targeting layout changes, prefer editing `layouts/partials` or overriding templates in `themes/hugo-profile` rather than forking the whole theme.

## Blog Post Writing Guide

### Workflow & Planning

- When drafting and creating new blog posts, agents must load and execute the `write-blog-post` skill in [.agents/skills/write-blog-post/SKILL.md](.agents/skills/write-blog-post/SKILL.md) (or the `aoc-blog-post` skill in [.agents/skills/aoc-blog-post/SKILL.md](.agents/skills/aoc-blog-post/SKILL.md) for Advent of Code 2026 posts).

### Front Matter Requirements

Every post must have a complete YAML front matter block:

- `date`: Publication date in `YYYY-MM-DD` format (e.g., `2026-02-28`)
- `title`: Concise, descriptive title. Use Title Case and keep to a reasonable length.
- `description`: A brief 2-3 sentence summary of the post content, wrapped in `|-` for multi-line text. This appears in social shares and search results, so make it compelling and accurate.
- `slug`: URL-friendly identifier matching the directory name (lowercase, hyphens only, no spaces)
- `image`: Featured image path, format: `/images/posts/YYYY/MM-DD-slug.jpg`
- `tags`: Array of relevant tags (e.g., `Python`, `Go`, `Software Architecture`). For series posts, include a dedicated series tag (e.g., `Go Series` or `Sudoku Series`).

### Heading Format & Styling

- **Level 2 headings** (`##`): Use **Title Case** (capitalize major words). Example: `## What is Ruff and Why Should You Use It?`
- **Level 3+ headings** (`###`): Use **Sentence case** (capitalize only the first word and proper nouns). Example: `### Key benefits of ruff`
- **Flatter hierarchy**: Prefer a flatter hierarchy; Level 4 headings (`####`) are very rarely used and should be avoided in favour of a flatter structure.

### Post Structure & Tone

- **Language Style**: Write in **British English** (UK spelling and grammar, e.g., "optimise", "colour", "behaviour", "organisation", even in code block comments).
- **TL;DR section**: Every new post must begin with the `{{< tldr >}}...{{< /tldr >}}` shortcode placed at the very start of the post body (immediately after front matter, before the opening hook). It must contain a concise 1–2 sentence summary paragraph followed by 3–5 bullet points highlighting core takeaways and actionable advice.
- **Opening hook** (1-3 sentences): Grab reader attention by explaining why the topic matters or what problem it solves.
- **Quick context/intro** (1-2 paragraphs): For series posts, include a cross-link to the series tag (e.g., `{{< ref "/tags/go-series" >}}`).
- **Content sections**: Structure with level 2 headings for major topics and level 3 headings for subtopics. Keep sections focused and logically ordered.
- **Tone**: Conversational yet professional. Explain concepts clearly and assume readers may be new to the topic. Avoid jargon without definition.
- **Pronoun Choice**:
  - **No collective pronouns**: Never use "we" or "let's" in post text (this is a personal, single-author blog).
  - **First-person for opinions**: Use first-person singular (`I`, `I'll`, `I'm`, `my`) exclusively for personal opinions, recommendations, and guide introductions (e.g., "I recommend using `uv`...", "In this guide, I explore...").
  - **Second-person for instructions**: Use second-person (`you`, `you'll`, `you're`, `you can`) for all code walkthroughs, tutorial steps, and demonstrations (e.g., "You'll create a file named...", "With this single instance, you're ready to...").
- **Contractions**: Prefer natural, conversational contractions (e.g., `I'll`, `you'll`, `you're`) over formal phrasing (`I will`, `you will`, `you are`) to keep the prose engaging and readable.
- **Closing**: Must be placed under an explicit `## Wrapping Up` heading. Include 1-2 paragraphs summarizing key takeaways, suggesting related tags/posts, and ending on an encouraging note.

### Code Examples

- Use triple-backtick fences with language specification (e.g., ` ```python`, ` ```go`, ` ```bash`, ` ```yaml`).
- Keep examples concise and focused on the specific concept being explained.
- Include explanatory text after code blocks to clarify what the code demonstrates.
- For shell commands, prefix with context (e.g., "To check your code for issues:") so readers understand the intent.
- Code should be readable; prefer breaking long lines rather than forcing horizontal scrolling.

### Cross-References & Links

- Link to related posts using relative path syntax: `{{< ref "MM-DD-slug" >}}` if in the same year, `{{< ref "../YYYY/MM-DD-slug" >}}` if in a different year, or standard `{{< ref "YYYY-MM-DD-slug" >}}`.
- Link to tag pages using `{{< ref "/tags/tag-name" >}}` syntax.
- External links use standard markdown: `[Link Text](https://example.com)`.
- Series posts should reference the series tag to help readers discover other posts in the series.
- **Proactive Technical Hyperlinking**: Always proactively hyperlink the first mention of specific tools, libraries, frameworks (e.g. `React`, `FastAPI`, `Automerge`, `Yjs`), specifications/RFCs (e.g. `RFC 4180`, `IEEE 754`), protocols (e.g. `NTP`, `WebSockets`), official API symbols/classes (e.g. Apple Developer, MDN, Python docs), and foundational computer science concepts (e.g. `Lamport timestamps`, `CRDTs`, `tombstone`, `distributed consensus`) to canonical documentation or authoritative references without waiting to be asked. Ensure links point directly to high-quality, stable primary sources.
- **TL;DR Links Must Repeat in Body**: Concepts and tools mentioned in the `{{< tldr >}}` section should be hyperlinked if relevant, but because the TL;DR is an optional summary that readers may skip, those same concepts must also be hyperlinked on their first mention within the main post body.

### Paragraph Style

- Each sentence goes on its own line in the markdown source. This keeps line length manageable and makes diffs easier to read.
- **Short paragraphs (BBC News style)**: Keep paragraphs short and punchy, typically around 1–3 sentences each (maximum 3 sentences). Avoid long walls of text to make articles easy to read and skim.
- Lead with the main idea, then support with details or examples.
- Use lists (bulleted or numbered) to organize related points, keeping list items concise.
- Avoid emdashes (—). Use colons, commas, or restructured sentences instead. Use emdashes only very sparingly when no other punctuation fits.

### Images

- **No Agent Image Generation**: Agents must never attempt to automatically generate or produce the final featured image.
- **Provide a Prompt for External Tools**: Instead, write a descriptive, creative prompt that the user can copy and paste into an external image generation tool.
  - State the prompt clearly in your response.
  - Always specify a **Disney Pixar 3D animated style** (warm, expressive, richly textured, and cinematically lit).
  - **Avoid cliché dark aesthetics**: Do not default to moody dark backgrounds, neon glow, or glowing artefacts. Favour bright, colourful, natural, or well-lit settings suited to the topic.
  - Include preferences for a 16:10 landscape aspect ratio.
  - Include preferences for a minimum width of 1200 pixels (1440 pixels preferred).
- **Featured Image Placeholder**: Copy the pre-existing repository placeholder image from `static/images/placeholder.jpg` to the post-specific path: `static/images/posts/YYYY/MM-DD-slug.jpg`. This ensures that the Hugo build succeeds without breaking reference validations.
- **Final Featured Image Specs**:
  - Saved as a high-quality JPEG to `static/images/posts/YYYY/MM-DD-slug.jpg`.
  - Aspect ratio: Exactly 16:10 landscape.
  - Width: Minimum 1200 pixels, maximum 1440 pixels (do not upscale smaller images, which introduces blur).
  - Target file size: Around 300KB or smaller (automatically enforced for staged JPEGs by `.githooks/pre-commit`).
- **Image Compression (`jpegoptim` & `pngquant`)**:
  - Staged JPEGs under `static/images/posts/` are automatically centre-cropped to 16:10, resized to a maximum width of 1440px, and compressed to ~300KB by `.githooks/pre-commit` on commit. To run manually:
    ```bash
    jpegoptim --size=300 --strip-all --all-progressive <path-to-image.jpg>
    ```
  - For PNGs exceeding ~512KB (or over 1MB), compress in place using `pngquant` with an imperceptible quality setting:
    ```bash
    pngquant --quality 65-80 --speed 1 --strip --force --ext .png <path-to-image.png>
    ```
    *(If quantization fails due to quality falling below 65 with exit code 99, fallback to `--quality 60-80`)*
- **Inline Images**: If used, save in the post directory and reference with relative paths (e.g., `![Alt text](image-name.png)`).
- **Accessibility**: Always include descriptive alt text for all images.

### Proofreading Checklist

- [ ] Date, slug, and directory name match (e.g., `2026-02-28` in both front matter and directory).
- [ ] TL;DR block (`{{< tldr >}}...{{< /tldr >}}`) is present at the start of the body before the opening paragraph with a summary and bulleted takeaways.
- [ ] Featured image placeholder exists at `static/images/posts/YYYY/MM-DD-slug.jpg` (copied from `static/images/placeholder.jpg`).
- [ ] Featured image is compressed to ~300KB or smaller for JPEGs using `jpegoptim` (automatically enforced for staged post JPEGs by `.githooks/pre-commit`), or around 512KB or smaller for PNGs using `pngquant`.
- [ ] All cross-references and tag links use correct syntax and resolve properly (test with `hugo server --renderToMemory`).
- [ ] Technical concepts, libraries, frameworks, protocols, and APIs are comprehensively hyperlinked on first mention to authoritative documentation or specifications.
- [ ] Heading formatting follows conventions (Title Case for ##, Sentence case for ###/####) and hierarchy is flat.
- [ ] Language is in British English (UK spelling) in both article text and code comments (e.g., "optimise", "colour", "behaviour").
- [ ] Closing section uses an explicit `## Wrapping Up` heading.
- [ ] Line-break constraints (one sentence per line in markdown source) are strictly followed.
- [ ] Paragraphs are short and punchy (around 1–3 sentences each, BBC News style).
- [ ] Pronoun rules followed (no collective "we", first-person "I" for opinion/intro, second-person "you" for tutorial steps).
- [ ] Contractions used naturally (e.g., `I'll`, `you'll`, `you're` instead of `I will`, `you will`, `you are`).
- [ ] Code examples are syntactically correct and relevant.
- [ ] Tone is conversational and accessible to the target audience.
- [ ] No orphaned markdown formatting or typos.
- [ ] First and last sentences are strong and compelling.

## Testing Guidelines

- There is no separate test suite; a successful `hugo --gc --minify` build serves as the acceptance gate. Re-run that command if you touch templates, data files, or site-wide params.
- Visual regression is manual: compare the local `hugo server --renderToMemory` instance to the production preview after building.
- Draft posts live under `drafts/` or are toggled via `draft: true` front matter; `hugo server -D` must be used to view them until they are ready for publishing.

## Commit & Pull Request Guidelines

- Keep commits short and imperative (e.g., `Fix code block copy behavior`). Reference the scope (content, layout, config) when helpful.
- PRs should explain the change, link any related issue, and note whether a force build (`hugo --gc --minify`) was run. Mention if you added/updated assets so reviewers can inspect `static/`.
- Since CI deploys `main` automatically, ensure the PR description highlights any story or layout changes that warrant manual QA and include screenshots for visual edits.
