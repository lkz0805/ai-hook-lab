---
name: research-to-slides
description: "Use this skill when the user asks you to research a topic and create presentation slides from the findings. Triggers on: 'research and make slides', 'create a presentation about [topic]', 'research [topic] and make a ppt', '调查[主题]做ppt', '调研[主题]做幻灯片', or any request combining research + slide creation. This skill orchestrates web research → content organization → slide generation via the pptx skill."
license: Proprietary. LICENSE.txt has complete terms
---

# Research-to-Slides Skill

## Workflow Overview

```
User gives topic → Web research (thorough) → Organize findings → Call pptx skill → QA slides
```

---

## Phase 1: Deep Web Research

**Goal: Gather enough substance for 8-15 compelling slides.** Surface-level research produces boring presentations.

### Search Strategy

Run **multiple searches in parallel** covering different angles:

1. **Overview / Latest news** — `"[topic] latest developments 2026"`
2. **Key data / statistics** — `"[topic] statistics data 2026"`
3. **Trends / analysis** — `"[topic] trends analysis"`
4. **Key players / companies** — `"[topic] major companies key players"`
5. **Challenges / controversies** — `"[topic] challenges issues risks"`
6. **Future outlook** — `"[topic] future outlook predictions"`

For Chinese topics, also search in Chinese:
- `"[中文主题] 最新动态 2026"`
- `"[中文主题] 数据分析"`

**Minimum 4-6 searches** for a typical topic. Use WebSearch and WebFetch in parallel where possible.

### Source Quality

- Prefer authoritative sources (government sites, industry reports, major financial/news outlets)
- Cross-check key numbers across multiple sources
- Note the date of information — prioritize recent data
- For financial/market topics, check multiple exchanges and data providers

### Capture

After each search, extract and note:
- Key facts and statistics (with sources)
- Notable quotes or expert opinions
- Recent developments and timelines
- Conflicting viewpoints (for balanced coverage)

---

## Phase 2: Organize into Slide Structure

Don't just dump research into slides. Structure it into a narrative.

### Slide Count & Types

| Presentation Length | Slides |
|---------------------|--------|
| Short/brief | 6-8 slides |
| Standard | 10-12 slides |
| Comprehensive | 12-15 slides |

### Recommended Structure

1. **Title slide** — Topic + subtitle with date/context
2. **Overview / Executive Summary** — 3-5 key takeaways in cards or grid
3. **Background & Context** — Why this matters right now
4. **Key Data / Statistics** — Large number callouts, charts
5. **Main Content slides (3-6 slides)** — The core findings, organized by theme
6. **Key Players / Stakeholders** — Who's involved and their positions
7. **Challenges / Risks** — What could go wrong, counterpoints
8. **Future Outlook** — What's next, predictions, trends
9. **Conclusion / Summary** — Key takeaways, call to action
10. **Sources / References** — Where the data came from

### Content Design Rules

For each slide, define:
- **Purpose**: What's the ONE thing this slide communicates?
- **Layout**: Cards, two-column, big-number, chart, timeline, quote, etc.
- **Visual element**: Chart, icon, image, or shape — NO text-only slides
- **Data**: Numbers, comparisons, or concrete facts to anchor the message

Vary layouts. Never repeat the same layout twice in a row.

---

## Phase 3: Generate Slides via pptx Skill

**Read [pptx skill documentation](../pptx/SKILL pptx.md) and [pptxgenjs.md](../pptx/pptxgenjs pptx.md) before coding.**

### Pre-generation Checklist

Before writing any slide code:
- [ ] Pick a color palette matching the topic (use the palette table from pptx skill)
- [ ] Choose a font pairing (header + body)
- [ ] Decide dark or light theme direction
- [ ] Pick a visual motif (rounded cards, icon circles, thick borders, etc.)
- [ ] Plan layout variety — ensure no two adjacent slides use the same layout pattern

### Build Slides

Use PptxGenJS (creating from scratch) with `pptxgenjs` npm package:

```javascript
const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";
```

**Follow ALL design rules from the pptx skill:**
- Bold color choices, not generic blue
- Every slide has a visual element (icon, chart, shape, image)
- Vary layouts — don't repeat
- Left-align body text, center only titles
- No accent lines under titles
- 36-44pt titles, 14-16pt body
- No `#` prefix on hex colors
- Never reuse option objects — use factory functions
- Use `breakLine: true` for multi-line text arrays

### Icons

Use `react-icons` for slide icons (see pptxgenjs.md for setup). Pick icons that reinforce the content, not generic decorations.

### Charts

For financial/market/statistical topics, include at least 2-3 charts. Use the modern chart styling options from pptxgenjs.md.

---

## Phase 4: QA (Required)

Follow the QA workflow from the pptx skill:

1. **Content QA**: `python -m markitdown output.pptx` — check for missing content, typos
2. **Visual QA**: Convert to images, inspect with fresh eyes (use subagent)
3. **Fix issues** found, re-verify
4. At least one fix-and-verify cycle before declaring success

---

## Quick Reference: Topic → Palette Mapping

| Topic Domain | Suggested Palette |
|--------------|-------------------|
| Finance / Stock Market | Ocean Gradient (`065A82`, `1C7293`, `21295C`) |
| Technology / AI | Charcoal Minimal (`36454F`, `F2F2F2`, `212121`) |
| Healthcare / Medical | Teal Trust (`028090`, `00A896`, `02C39A`) |
| Environment / Climate | Forest & Moss (`2C5F2D`, `97BC62`, `F5F5F5`) |
| Chinese Markets | Cherry Bold (`990011`, `FCF6F5`, `2F3C7E`) |
| Education | Sage Calm (`84B59F`, `69A297`, `50808E`) |
| Energy / Oil | Warm Terracotta (`B85042`, `E7E8D1`, `A7BEAE`) |
| Real Estate | Berry & Cream (`6D2E46`, `A26769`, `ECE2D0`) |
| General Business | Midnight Executive (`1E2761`, `CADCFC`, `FFFFFF`) |

---

## Dependencies

- All dependencies from the pptx skill (pptxgenjs, markitdown, react-icons, LibreOffice, Poppler)
- WebSearch and WebFetch tools for research phase
