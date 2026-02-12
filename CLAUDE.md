# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ai-news-engine** — A luxury minimalist AI news aggregator. Curates AI trends from YouTube/Telegram via automated scanning, generates visuals, and publishes as a static site on GitHub Pages.

## Architecture

Static HTML + Tailwind CSS CDN + vanilla JavaScript. No build tools. Content is driven by a single `content/articles.json` file rendered client-side.

**Skills pipeline**: `/full-scout` → `convert-report.js` → `/nano-banana-poster` → `/gh-pages-deploy`

### Pages
- `index.html` — Homepage with hero (latest article) + article grid. Rendered by `js/feed.js`.
- `article.html` — Single article template. Loads article by `?id=YYYY-MM-DD` URL param. Rendered by `js/article.js`.
- `archive.html` — All articles with search + category filter. Rendered by `js/archive.js`.
- `about.html` — Static about page.

### JavaScript Modules
- `js/main.js` — Navbar scroll transition, mobile menu, scroll-reveal (IntersectionObserver). Loaded on all pages.
- `js/feed.js` — Fetches `articles.json`, renders hero + card grid on homepage.
- `js/article.js` — Reads `?id=` param, renders full article with trends, TOC, share buttons, related articles.
- `js/archive.js` — Renders all articles with client-side category filter + text search.

### Design System (Cyber-Noir)
Colors: cream `#FAFAFA`, dark `#0A0A0A`, gold `#C9A84C`, gold-light `#E8D48B`, warm-gray `#F5F3EF`, charcoal `#1A1A1A`.
Fonts: Playfair Display (headings), Inter (body), Cormorant Garamond (logo/accent).
Direction: RTL Hebrew (`dir="rtl"`, `lang="he"`).

## Content Pipeline

### Adding a new article
1. Run `/full-scout` — outputs `content/reports/trend-report-YYYY-MM-DD.md`
2. Run `node scripts/convert-report.js content/reports/trend-report-YYYY-MM-DD.md` — parses markdown, appends to `content/articles.json`
3. Run `/nano-banana-poster --aspect 16:9` three times for hero, featured, thumbnail images
4. Rename generated images to `images/hero/YYYY-MM-DD.jpg`, `images/articles/YYYY-MM-DD.jpg`, `images/thumbnails/YYYY-MM-DD.jpg`
5. Run `/gh-pages-deploy`

### articles.json Schema
Each article has: `id`, `date`, `dateHebrew`, `category`, `categoryEmoji`, `headline`, `excerpt`, `executiveSummary`, `trends[]` (number, emoji, title, description, sources[]), `recommendations[]`, `images` (hero, featured, thumbnail), `readingTime`.

## Local Development

```
npx serve .
```

No build step required. Open `http://localhost:3000`.

## Deployment

Uses `/gh-pages-deploy` skill which runs `gh` CLI to create a public GitHub repo and enable GitHub Pages from main branch root.
