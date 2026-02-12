/* ============================================
   AI News Engine — Archive Page
   All articles with search + category filter
   ============================================ */

(function() {
  'use strict';

  let allArticles = [];
  let activeCategory = 'all';

  async function loadArchive() {
    try {
      const response = await fetch('content/articles.json');
      const data = await response.json();
      allArticles = data.articles || [];

      buildCategoryFilters();
      renderArticles(allArticles);
      setupSearch();
    } catch (error) {
      console.error('Failed to load archive:', error);
    }
  }

  function buildCategoryFilters() {
    const container = document.getElementById('category-filters');
    if (!container) return;

    // Extract unique categories
    const categories = [...new Set(allArticles.map(a => a.category))];

    // Keep the "All" button, add category buttons
    const additionalButtons = categories.map(cat => {
      const article = allArticles.find(a => a.category === cat);
      const emoji = article ? article.categoryEmoji : '';
      return `<button class="filter-btn px-5 py-2 text-xs tracking-[0.15em] uppercase border border-dark/20 text-dark/50 hover:border-gold hover:text-gold" data-filter="${cat}">${emoji} ${cat}</button>`;
    }).join('');

    container.innerHTML += additionalButtons;

    // Filter button click handlers
    container.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active state
        container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        activeCategory = btn.dataset.filter;
        applyFilters();
      });
    });
  }

  function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    let debounceTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(applyFilters, 300);
    });
  }

  function applyFilters() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : '';

    let filtered = allArticles;

    // Category filter
    if (activeCategory !== 'all') {
      filtered = filtered.filter(a => a.category === activeCategory);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(a =>
        a.headline.toLowerCase().includes(searchTerm) ||
        a.excerpt.toLowerCase().includes(searchTerm) ||
        a.executiveSummary.toLowerCase().includes(searchTerm) ||
        a.trends.some(t =>
          t.title.toLowerCase().includes(searchTerm) ||
          t.description.toLowerCase().includes(searchTerm)
        )
      );
    }

    renderArticles(filtered);
  }

  function renderArticles(articles) {
    const grid = document.getElementById('archive-grid');
    const noResults = document.getElementById('no-results');
    const resultsCount = document.getElementById('results-count');

    if (!grid) return;

    // Update count
    if (resultsCount) {
      resultsCount.textContent = `${articles.length} מאמרים`;
    }

    // Show/hide no results
    if (articles.length === 0) {
      grid.classList.add('hidden');
      if (noResults) noResults.classList.remove('hidden');
      return;
    }

    grid.classList.remove('hidden');
    if (noResults) noResults.classList.add('hidden');

    grid.innerHTML = articles.map(article => `
      <article class="article-card bg-cream overflow-hidden" data-animate>
        <a href="article.html?id=${article.id}" class="block">
          <div class="relative overflow-hidden aspect-video">
            <img
              src="${article.images.thumbnail}"
              alt="${article.headline}"
              class="w-full h-full object-cover"
              onerror="this.parentElement.classList.add('image-placeholder'); this.style.display='none';"
            >
            <span class="absolute top-4 right-4 bg-gold text-charcoal text-xs tracking-[0.15em] uppercase px-3 py-1 font-body">
              ${article.categoryEmoji} ${article.category}
            </span>
          </div>
          <div class="p-6 md:p-8">
            <div class="flex items-center gap-3 mb-3">
              <time class="text-dark/40 text-xs tracking-[0.1em]">${article.dateHebrew}</time>
              <span class="w-1 h-1 bg-gold rounded-full"></span>
              <span class="text-dark/40 text-xs">${article.readingTime}</span>
            </div>
            <h3 class="font-display text-xl tracking-[0.03em] mb-3 line-clamp-2">${article.headline}</h3>
            <p class="text-dark/50 text-sm leading-relaxed line-clamp-3">${article.excerpt}</p>
            <span class="read-more inline-block mt-4 text-gold text-sm tracking-[0.15em] uppercase">
              קרא עוד
            </span>
          </div>
        </a>
      </article>
    `).join('');

    // Re-init scroll reveal
    if (window.initScrollReveal) {
      window.initScrollReveal();
    }
  }

  document.addEventListener('DOMContentLoaded', loadArchive);

})();
