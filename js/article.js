/* ============================================
   AI News Engine — Article Page
   Reads ?id= param, renders full article
   ============================================ */

(function() {
  'use strict';

  async function loadArticle() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');

    if (!articleId) {
      window.location.href = 'index.html';
      return;
    }

    try {
      const response = await fetch('content/articles.json');
      const data = await response.json();
      const article = data.articles.find(a => a.id === articleId);

      if (!article) {
        window.location.href = 'index.html';
        return;
      }

      renderArticle(article);
      renderRelatedArticles(data.articles, articleId);
      setupShareButtons(article);

      // Re-init scroll reveal
      if (window.initScrollReveal) {
        window.initScrollReveal();
      }
    } catch (error) {
      console.error('Failed to load article:', error);
    }
  }

  function renderArticle(article) {
    // Page title
    document.title = `${article.headline} | AI News Engine`;

    // Hero image
    const heroImage = document.getElementById('article-hero-image');
    if (heroImage && article.images.featured) {
      const img = new Image();
      img.onload = () => {
        heroImage.style.backgroundImage = `url('${article.images.featured}')`;
        heroImage.style.backgroundSize = 'cover';
        heroImage.style.backgroundPosition = 'center';
        heroImage.classList.remove('image-placeholder');
      };
      img.src = article.images.featured;
    }

    // Breadcrumb
    const breadcrumbCategory = document.getElementById('breadcrumb-category');
    if (breadcrumbCategory) breadcrumbCategory.textContent = article.category;

    // Category badge
    const badge = document.getElementById('article-category-badge');
    if (badge) badge.textContent = `${article.categoryEmoji} ${article.category}`;

    // Headline
    const headline = document.getElementById('article-headline');
    if (headline) headline.textContent = article.headline;

    // Date & reading time
    const dateEl = document.getElementById('article-date');
    if (dateEl) dateEl.textContent = article.dateHebrew;
    const readingTime = document.getElementById('article-reading-time');
    if (readingTime) readingTime.textContent = article.readingTime;

    // Executive summary
    const summary = document.getElementById('article-summary');
    if (summary) summary.textContent = article.executiveSummary;

    // Trends
    const trendsContainer = document.getElementById('trends-container');
    if (trendsContainer && article.trends) {
      trendsContainer.innerHTML = article.trends.map(trend => `
        <div class="trend-item pr-6 pb-8 border-b border-dark/5 last:border-0" id="trend-${trend.number}" data-animate>
          <div class="flex items-start gap-4 mb-4">
            <span class="flex-shrink-0 w-10 h-10 bg-gold text-charcoal flex items-center justify-center font-display text-lg">${trend.number}</span>
            <div>
              <span class="text-3xl mb-1 block">${trend.emoji}</span>
              <h3 class="font-display text-xl md:text-2xl tracking-[0.03em] text-dark">${trend.title}</h3>
            </div>
          </div>
          <p class="text-dark/60 leading-relaxed mb-4 mr-14">${trend.description}</p>
          ${trend.sources && trend.sources.length > 0 ? `
            <div class="mr-14">
              <p class="text-dark/40 text-xs tracking-[0.2em] uppercase mb-2">מקורות</p>
              <div class="flex flex-col gap-1.5">
                ${trend.sources.map(source => `
                  <a href="${source.url}" target="_blank" rel="noopener noreferrer"
                     class="text-gold text-sm hover:text-gold-light transition-colors inline-flex items-center gap-1.5">
                    <span class="text-dark/30 text-xs">${source.type}</span>
                    ${source.title}
                    <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                    </svg>
                  </a>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `).join('');
    }

    // TOC
    const toc = document.getElementById('article-toc');
    if (toc && article.trends) {
      toc.innerHTML = article.trends.map(trend => `
        <a href="#trend-${trend.number}"
           class="toc-link text-sm text-dark/40 hover:text-gold transition-colors py-1 border-l-2 border-transparent hover:border-gold pl-4">
          ${trend.emoji} ${trend.title}
        </a>
      `).join('');

      // TOC active state tracking
      setupTocTracking(article.trends);
    }

    // Recommendations
    const recsList = document.getElementById('recommendations-list');
    if (recsList && article.recommendations) {
      recsList.innerHTML = article.recommendations.map((rec, i) => `
        <li class="flex items-start gap-3">
          <span class="text-gold font-display text-lg mt-0.5">${i + 1}.</span>
          <span class="text-white/70 text-sm leading-relaxed">${rec}</span>
        </li>
      `).join('');
    }
  }

  function setupTocTracking(trends) {
    const tocLinks = document.querySelectorAll('.toc-link');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tocLinks.forEach(link => link.classList.remove('active'));
          const activeLink = document.querySelector(`.toc-link[href="#${entry.target.id}"]`);
          if (activeLink) activeLink.classList.add('active');
        }
      });
    }, { threshold: 0.3, rootMargin: '-100px 0px -50% 0px' });

    trends.forEach(trend => {
      const el = document.getElementById(`trend-${trend.number}`);
      if (el) observer.observe(el);
    });
  }

  function renderRelatedArticles(allArticles, currentId) {
    const container = document.getElementById('related-articles');
    if (!container) return;

    const related = allArticles
      .filter(a => a.id !== currentId)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    container.innerHTML = related.map(article => `
      <article class="article-card bg-cream overflow-hidden" data-animate>
        <a href="article.html?id=${article.id}" class="block">
          <div class="relative overflow-hidden aspect-video">
            <img
              src="${article.images.thumbnail}"
              alt="${article.headline}"
              class="w-full h-full object-cover"
              onerror="this.parentElement.classList.add('image-placeholder'); this.style.display='none';"
            >
          </div>
          <div class="p-6">
            <time class="text-dark/40 text-xs tracking-[0.1em]">${article.dateHebrew}</time>
            <h3 class="font-display text-lg tracking-[0.03em] mt-2 mb-3 line-clamp-2">${article.headline}</h3>
            <span class="read-more text-gold text-sm tracking-[0.15em] uppercase">קרא עוד</span>
          </div>
        </a>
      </article>
    `).join('');
  }

  function setupShareButtons(article) {
    const pageUrl = window.location.href;
    const text = encodeURIComponent(article.headline);

    const twitterUrl = `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(pageUrl)}`;
    const whatsappUrl = `https://wa.me/?text=${text}%20${encodeURIComponent(pageUrl)}`;

    // Desktop share buttons
    const twitterBtn = document.getElementById('share-twitter');
    if (twitterBtn) twitterBtn.href = twitterUrl;
    const whatsappBtn = document.getElementById('share-whatsapp');
    if (whatsappBtn) whatsappBtn.href = whatsappUrl;

    // Mobile share buttons
    const twitterMobile = document.getElementById('share-twitter-mobile');
    if (twitterMobile) twitterMobile.href = twitterUrl;
    const whatsappMobile = document.getElementById('share-whatsapp-mobile');
    if (whatsappMobile) whatsappMobile.href = whatsappUrl;
  }

  document.addEventListener('DOMContentLoaded', loadArticle);

  // Global copy link function
  window.copyArticleLink = function() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      const btn = event.currentTarget;
      const originalHTML = btn.innerHTML;
      btn.innerHTML = '<svg class="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>';
      setTimeout(() => { btn.innerHTML = originalHTML; }, 2000);
    });
  };

})();
