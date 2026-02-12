/* ============================================
   AI News Engine — Homepage Feed
   Loads articles.json, renders hero + grid
   ============================================ */

(function() {
  'use strict';

  async function loadFeed() {
    try {
      const response = await fetch('content/articles.json');
      const data = await response.json();
      const articles = data.articles;

      if (!articles || articles.length === 0) return;

      renderHero(articles[0]);
      renderGrid(articles.slice(1));
    } catch (error) {
      console.error('Failed to load articles:', error);
    }
  }

  function renderHero(article) {
    // Background image
    const heroImage = document.getElementById('hero-image');
    if (heroImage && article.images.hero) {
      const img = new Image();
      img.onload = () => {
        heroImage.style.backgroundImage = `url('${article.images.hero}')`;
        heroImage.style.backgroundSize = 'cover';
        heroImage.style.backgroundPosition = 'center';
        heroImage.classList.remove('image-placeholder');
      };
      img.src = article.images.hero;
    }

    // Text content
    const categoryEl = document.getElementById('hero-category');
    const headlineEl = document.getElementById('hero-headline');
    const excerptEl = document.getElementById('hero-excerpt');
    const ctaEl = document.getElementById('hero-cta');

    if (categoryEl) categoryEl.textContent = `${article.categoryEmoji} ${article.category}`;
    if (headlineEl) headlineEl.textContent = article.headline;
    if (excerptEl) excerptEl.textContent = article.excerpt;
    if (ctaEl) ctaEl.href = `article.html?id=${article.id}`;
  }

  function renderGrid(articles) {
    const grid = document.getElementById('articles-grid');
    if (!grid) return;

    grid.innerHTML = articles.map(article => createCardHTML(article)).join('');

    // Re-init scroll reveal for new elements
    if (window.initScrollReveal) {
      window.initScrollReveal();
    }
  }

  function createCardHTML(article) {
    return `
      <article class="article-card bg-cream overflow-hidden" data-animate>
        <a href="article.html?id=${article.id}" class="block">
          <!-- Image -->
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

          <!-- Content -->
          <div class="p-6 md:p-8">
            <time class="text-dark/40 text-xs tracking-[0.1em]">${article.dateHebrew}</time>
            <h3 class="font-display text-xl tracking-[0.03em] mt-3 mb-3 line-clamp-2">${article.headline}</h3>
            <p class="text-dark/50 text-sm leading-relaxed line-clamp-3">${article.excerpt}</p>
            <span class="read-more inline-block mt-4 text-gold text-sm tracking-[0.15em] uppercase">
              קרא עוד
            </span>
          </div>
        </a>
      </article>
    `;
  }

  document.addEventListener('DOMContentLoaded', loadFeed);

})();
