/* ============================================================
   Unentdecktes Tokio – main script
   ============================================================ */

(function () {
  'use strict';

  // ── Theme toggle ──────────────────────────────────────────────
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme  = localStorage.getItem('ut-theme') || 'light';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ut-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  applyTheme(savedTheme);

  // ── Language toggle ──────────────────────────────────────────
  let currentLang = 'de';

  const langButtons = document.querySelectorAll('.lang-btn');
  const i18nNodes   = document.querySelectorAll('[data-de], [data-en]');

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;

    langButtons.forEach(btn =>
      btn.classList.toggle('active', btn.dataset.lang === lang)
    );

    i18nNodes.forEach(el => {
      const text = el.dataset[lang];
      if (!text) return;

      if (el.tagName === 'OPTION') {
        el.textContent = text;
      } else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = text;
      } else if (el.tagName === 'META') {
        el.setAttribute('content', text);
      } else {
        el.textContent = text;
      }
    });

    document.querySelectorAll('.i18n-de, .i18n-en').forEach(el => {
      el.hidden = !el.classList.contains('i18n-' + lang);
    });

    // Force select elements to re-render their displayed value after option text updates
    document.querySelectorAll('select').forEach(sel => {
      const v = sel.value;
      sel.value = '';
      sel.value = v;
    });

    document.querySelectorAll('.i18n-placeholder').forEach(el => {
      const ph = el.dataset['placeholder' + lang.charAt(0).toUpperCase() + lang.slice(1)];
      if (ph) el.placeholder = ph;
    });
  }

  langButtons.forEach(btn =>
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang);
      refreshTestimonialLabels();
    })
  );

  // ── Currency toggle ────────────────────────────────────────────
  const currencyButtons = document.querySelectorAll('.currency-btn');
  const savedCurrency   = localStorage.getItem('ut-currency') || 'jpy';

  function applyCurrency(currency) {
    localStorage.setItem('ut-currency', currency);

    currencyButtons.forEach(btn =>
      btn.classList.toggle('active', btn.dataset.currency === currency)
    );

    document.querySelectorAll('.price-figure').forEach(el => {
      const value = el.dataset[currency];
      if (value) el.textContent = value;
    });
  }

  currencyButtons.forEach(btn =>
    btn.addEventListener('click', () => applyCurrency(btn.dataset.currency))
  );

  applyCurrency(savedCurrency);

  // ── Testimonial expand/collapse ───────────────────────────────
  function refreshTestimonialLabels() {
    document.querySelectorAll('.testimonial-toggle').forEach(btn => {
      const card = btn.closest('.testimonial-card');
      const expanded = card.classList.contains('is-expanded');
      const key = (expanded ? 'less' : 'more') + currentLang.charAt(0).toUpperCase() + currentLang.slice(1);
      btn.textContent = btn.dataset[key];
    });
  }

  document.querySelectorAll('.testimonial-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.testimonial-card');
      const excerpt = card.querySelector('.testimonial-excerpt');
      const full = card.querySelector('.testimonial-full');
      const expanded = card.classList.toggle('is-expanded');
      excerpt.hidden = expanded;
      full.hidden = !expanded;
      refreshTestimonialLabels();
    });
  });

  // ── Sticky header ─────────────────────────────────────────────
  const header = document.getElementById('header');

  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

  // ── Mobile CTA bar — hide on scroll down, show on scroll up ──
  const mobileCTABar = document.getElementById('mobile-cta-bar');
  if (mobileCTABar) {
    let lastScrollY = window.scrollY;
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const current = window.scrollY;
          if (current > lastScrollY + 4 && current > 120) {
            mobileCTABar.classList.add('hidden');
          } else if (current < lastScrollY - 4) {
            mobileCTABar.classList.remove('hidden');
          }
          lastScrollY = current;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // ── Blog carousel prev/next ───────────────────────────────────
  const blogCarousel = document.getElementById('blog-carousel');
  const blogPrev     = document.getElementById('blog-prev');
  const blogNext     = document.getElementById('blog-next');

  if (blogCarousel && blogPrev && blogNext) {
    const scrollAmount = () => blogCarousel.offsetWidth * 0.85;

    blogPrev.addEventListener('click', () => {
      blogCarousel.scrollBy({ left: -scrollAmount(), behavior: 'smooth' });
    });
    blogNext.addEventListener('click', () => {
      blogCarousel.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
    });
  }

  // ── Mobile hamburger ─────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-label', isOpen
      ? (currentLang === 'de' ? 'Menü schließen' : 'Close menu')
      : (currentLang === 'de' ? 'Menü öffnen'   : 'Open menu')
    );
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', e => {
    if (!header.contains(e.target)) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    }
  });

  // ── Smooth scroll for anchor links ───────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80; // nav height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ── Intersection Observer — fade-in cards ────────────────────
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  // ── Pause Three.js hero render when scrolled past hero ───────
  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        window.__heroVisible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    heroObserver.observe(heroSection);
  }
  window.__heroVisible = true;

  // ── Contact form ─────────────────────────────────────────────
  // Submission is handled by Formspree via data-fs-* attributes.
  // The success/error messages use data-de/data-en for i18n.

  // ── Guest gallery empty-state ───────────────────────────────
  const guestsGrid  = document.getElementById('guests-grid');
  const guestsEmpty = document.getElementById('guests-empty');
  if (guestsGrid && guestsEmpty && guestsGrid.children.length > 0) {
    guestsEmpty.hidden = true;
  }

})();
