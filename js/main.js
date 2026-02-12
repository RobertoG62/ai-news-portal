/* ============================================
   AI News Engine — Core Module
   Navbar, Mobile Menu, Scroll Reveal
   ============================================ */

(function() {
  'use strict';

  // --- Navbar Scroll Transition ---
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 80) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, { passive: true });

    // Apply immediately if page loaded scrolled
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    }
  }

  // --- Mobile Menu Toggle ---
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // --- Scroll Reveal (Intersection Observer) ---
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all elements with data-animate
  function initScrollReveal() {
    document.querySelectorAll('[data-animate]').forEach(el => {
      revealObserver.observe(el);
    });
  }

  // Run on load and expose for dynamic content
  document.addEventListener('DOMContentLoaded', initScrollReveal);
  window.initScrollReveal = initScrollReveal;

})();
