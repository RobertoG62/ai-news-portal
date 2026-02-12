#!/usr/bin/env node

/* ============================================
   Full-Scout Report → articles.json Converter

   Usage: node scripts/convert-report.js <path-to-markdown-report>
   Example: node scripts/convert-report.js content/reports/trend-report-2026-02-12.md
   ============================================ */

const fs = require('fs');
const path = require('path');

const ARTICLES_PATH = path.join(__dirname, '..', 'content', 'articles.json');

const HEBREW_MONTHS = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
];

const CATEGORIES = [
  { keywords: ['gpt', 'llm', 'שפה', 'claude', 'gemini', 'מודל', 'language'], name: 'Language Models', emoji: '🤖' },
  { keywords: ['image', 'תמונה', 'סרטון', 'video', 'midjourney', 'stable', 'diffusion'], name: 'Visual AI', emoji: '🎨' },
  { keywords: ['tool', 'כלי', 'app', 'אפליקציה', 'cursor', 'copilot'], name: 'AI Tools', emoji: '🛠️' },
  { keywords: ['research', 'מחקר', 'paper', 'מאמר', 'breakthrough', 'פריצת'], name: 'Research', emoji: '🔬' },
  { keywords: ['chip', 'שבב', 'nvidia', 'hardware', 'חומרה', 'regulation', 'רגולציה'], name: 'Industry News', emoji: '📰' },
];

function convertReport(markdownPath) {
  if (!fs.existsSync(markdownPath)) {
    console.error(`Error: File not found: ${markdownPath}`);
    process.exit(1);
  }

  const content = fs.readFileSync(markdownPath, 'utf-8');
  const filename = path.basename(markdownPath);

  // Extract date from filename
  const dateMatch = filename.match(/(\d{4}-\d{2}-\d{2})/);
  if (!dateMatch) {
    console.error('Error: Cannot extract date from filename. Expected format: trend-report-YYYY-MM-DD.md');
    process.exit(1);
  }

  const articleId = dateMatch[1];

  // Parse sections
  const executiveSummary = extractSection(content, 'סיכום מנהלים');
  const trends = extractTrends(content);
  const recommendations = extractRecommendations(content);

  // Detect category
  const category = detectCategory(trends);

  // Build article object
  const article = {
    id: articleId,
    date: articleId,
    dateHebrew: formatHebrewDate(articleId),
    category: category.name,
    categoryEmoji: category.emoji,
    headline: generateHeadline(trends, executiveSummary),
    excerpt: executiveSummary.substring(0, 200) + (executiveSummary.length > 200 ? '...' : ''),
    executiveSummary,
    trends,
    recommendations,
    images: {
      hero: `images/hero/${articleId}.jpg`,
      featured: `images/articles/${articleId}.jpg`,
      thumbnail: `images/thumbnails/${articleId}.jpg`
    },
    readingTime: estimateReadingTime(content)
  };

  // Load or create articles.json
  let articlesData = { articles: [] };
  if (fs.existsSync(ARTICLES_PATH)) {
    articlesData = JSON.parse(fs.readFileSync(ARTICLES_PATH, 'utf-8'));
  }

  // Check for duplicate
  const existingIndex = articlesData.articles.findIndex(a => a.id === articleId);
  if (existingIndex >= 0) {
    articlesData.articles[existingIndex] = article;
    console.log(`Updated existing article: ${articleId}`);
  } else {
    articlesData.articles.unshift(article);
    console.log(`Added new article: ${articleId}`);
  }

  // Sort newest first
  articlesData.articles.sort((a, b) => b.date.localeCompare(a.date));

  // Save
  fs.writeFileSync(ARTICLES_PATH, JSON.stringify(articlesData, null, 2), 'utf-8');

  console.log(`\n✓ Parsed ${filename}`);
  console.log(`✓ Saved to content/articles.json (${articlesData.articles.length} articles total)`);
  console.log(`\nImage placeholders set:`);
  console.log(`  Hero:      images/hero/${articleId}.jpg`);
  console.log(`  Featured:  images/articles/${articleId}.jpg`);
  console.log(`  Thumbnail: images/thumbnails/${articleId}.jpg`);
  console.log(`\nNext: Generate images with /nano-banana-poster, then /gh-pages-deploy`);

  return article;
}

function extractSection(content, heading) {
  // Match section between heading and next ## heading
  const regex = new RegExp(`##\\s*${heading}[^\\n]*\\n([\\s\\S]*?)(?=\\n##|$)`, 'i');
  const match = content.match(regex);
  if (!match) return '';

  // Clean up: remove ** formatting and trim
  return match[1]
    .replace(/\*\*/g, '')
    .replace(/\*\*תיאור\*\*:/g, '')
    .trim();
}

function extractTrends(content) {
  // Find the trends section
  const trendsSection = extractSection(content, 'טרנדים חמים');
  if (!trendsSection) return [];

  // Match individual trends (### headings within the section)
  const trendBlocks = trendsSection.split(/\n###\s+/).filter(Boolean);
  const trends = [];
  let number = 1;

  for (const block of trendBlocks) {
    const lines = block.trim().split('\n');
    if (lines.length === 0) continue;

    const titleLine = lines[0].trim();

    // Extract emoji (first character group if it's an emoji)
    const emojiRegex = /^(\d+\.\s*)?([^\w\s\u0590-\u05FF])\s*/u;
    const emojiMatch = titleLine.match(emojiRegex);
    const emoji = emojiMatch ? emojiMatch[2] : '📌';
    const cleanTitle = titleLine
      .replace(/^\d+\.\s*/, '')
      .replace(/^[^\w\s\u0590-\u05FF]\s*/u, '')
      .trim();

    if (!cleanTitle) continue;

    // Extract description
    const bodyText = lines.slice(1).join('\n');
    const descMatch = bodyText.match(/(?:\*\*תיאור\*\*:\s*)?([^]*?)(?=\n\*\*מקורות|$)/);
    const description = descMatch
      ? descMatch[1].replace(/\*\*/g, '').trim()
      : bodyText.replace(/\*\*/g, '').trim();

    // Extract sources (markdown links)
    const sources = [];
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let linkMatch;
    while ((linkMatch = linkRegex.exec(bodyText)) !== null) {
      const url = linkMatch[2];
      const type = url.includes('youtube.com') || url.includes('youtu.be') ? 'YouTube'
                 : url.includes('t.me') ? 'Telegram'
                 : 'Link';
      sources.push({ type, title: linkMatch[1], url });
    }

    trends.push({ number, emoji, title: cleanTitle, description, sources });
    number++;
  }

  return trends;
}

function extractRecommendations(content) {
  const recsSection = extractSection(content, 'המלצות לתוכן הבא');
  if (!recsSection) return [];

  return recsSection
    .split('\n')
    .map(line => line.replace(/^[-*\d.]\s*/, '').replace(/\*\*/g, '').trim())
    .filter(line => line.length > 0);
}

function detectCategory(trends) {
  const text = trends.map(t => `${t.title} ${t.description}`).join(' ').toLowerCase();

  for (const cat of CATEGORIES) {
    if (cat.keywords.some(kw => text.includes(kw))) {
      return { name: cat.name, emoji: cat.emoji };
    }
  }

  return { name: 'Industry News', emoji: '📰' };
}

function generateHeadline(trends, summary) {
  if (trends.length === 0) return 'עדכון שבועי בתחום ה-AI';
  if (trends.length === 1) return trends[0].title;

  // Use first trend as headline focus
  return `${trends[0].title} ועוד ${trends.length - 1} טרנדים`;
}

function formatHebrewDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${parseInt(day)} ${HEBREW_MONTHS[parseInt(month) - 1]} ${year}`;
}

function estimateReadingTime(content) {
  const words = content.split(/\s+/).length;
  const minutes = Math.max(2, Math.ceil(words / 200));
  return `${minutes} דקות קריאה`;
}

// --- CLI ---
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log('Usage: node scripts/convert-report.js <path-to-markdown-report>');
    console.log('Example: node scripts/convert-report.js content/reports/trend-report-2026-02-12.md');
    process.exit(1);
  }
  convertReport(args[0]);
}

module.exports = { convertReport };
