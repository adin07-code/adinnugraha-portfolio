(function () {
  const root = document.documentElement;
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const themeToggle = document.getElementById('themeToggle');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navAnchors = document.querySelectorAll('.nav-links a[data-nav]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  const copyBtn = document.getElementById('copyEmailBtn');
  const yearEl = document.getElementById('year');
  const heroOrb1 = document.querySelector('.hero-orb-1');
  const heroOrb2 = document.querySelector('.hero-orb-2');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Persisted theme (defaults to crisp high-contrast Light mode)
  const STORAGE_KEY = 'adinnugraha_theme_v2';
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  } else {
    root.setAttribute('data-theme', 'light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      localStorage.setItem(STORAGE_KEY, next);
    });
  }

  // Mobile menu drawer
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Metric counter helper
  function animateCounter(el) {
    if (!el || prefersReducedMotion) return;
    const target = Number(el.getAttribute('data-count-to'));
    if (!Number.isFinite(target)) return;
    const suffix = el.getAttribute('data-count-suffix') || '';
    const duration = 700;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.max(1, Math.round(eased * target));
      el.textContent = current + suffix;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  // =========================================================
  // Bidirectional Up/Down Scroll Reveal Engine
  // Animates smoothly BOTH when scrolling DOWN and scrolling UP
  // Dual-observer hysteresis guarantees zero edge flicker
  // =========================================================
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length > 0) {
    root.classList.add('js-scroll-ready');

    // Stage elements based on initial viewport position
    const initiallyVisible = [];
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        el.classList.add('from-bottom');
        initiallyVisible.push(el);
      } else if (rect.bottom <= 0) {
        el.classList.add('from-top');
      } else {
        el.classList.add('from-bottom');
      }
    });

    // Reveal above-the-fold items smoothly on initial paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        initiallyVisible.forEach((el) => {
          el.classList.add('is-visible');
          const counter = el.querySelector('[data-count-to]');
          if (counter) animateCounter(counter);
        });
      });
    });

    // Enter observer: triggers smooth entrance animation
    const enterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (!el.classList.contains('is-visible')) {
            el.classList.remove('is-resetting');
            el.classList.add('is-visible');
            const counter = el.querySelector('[data-count-to]');
            if (counter) animateCounter(counter);
          }
        });
      },
      {
        rootMargin: '-5% 0px -5% 0px',
        threshold: 0.04,
      }
    );

    // Exit observer: resets ONLY when completely off-screen (+24px buffer)
    // Re-orients start direction (.from-top vs .from-bottom) for seamless UP & DOWN re-entry
    const exitObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) return;
          const el = entry.target;
          if (!el.classList.contains('is-visible')) return;
          if (el.classList.contains('hidden')) return;

          const rect = entry.boundingClientRect;
          const exitedAbove = rect.bottom <= 0;
          const exitedBelow = rect.top >= window.innerHeight;
          if (!exitedAbove && !exitedBelow) return;

          el.classList.add('is-resetting');
          el.classList.remove('is-visible', 'from-top', 'from-bottom', 'filter-pop');
          el.style.animationDelay = '';
          el.classList.add(exitedAbove ? 'from-top' : 'from-bottom');

          // Re-enable transitions on next frame after off-screen reposition
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              el.classList.remove('is-resetting');
            });
          });
        });
      },
      {
        rootMargin: '24px 0px 24px 0px',
        threshold: 0,
      }
    );

    revealEls.forEach((el) => {
      enterObserver.observe(el);
      exitObserver.observe(el);
    });

    // Keep off-screen reveal directions synced even after instant anchor jumps
    let syncTimer = null;
    function syncOffscreenRevealDirections() {
      revealEls.forEach((el) => {
        if (el.classList.contains('hidden')) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom <= -24) {
          if (!el.classList.contains('from-top') || el.classList.contains('is-visible')) {
            el.classList.add('is-resetting');
            el.classList.remove('is-visible', 'from-bottom', 'filter-pop');
            el.classList.add('from-top');
            requestAnimationFrame(() => el.classList.remove('is-resetting'));
          }
        } else if (rect.top >= window.innerHeight + 24) {
          if (!el.classList.contains('from-bottom') || el.classList.contains('is-visible')) {
            el.classList.add('is-resetting');
            el.classList.remove('is-visible', 'from-top', 'filter-pop');
            el.classList.add('from-bottom');
            requestAnimationFrame(() => el.classList.remove('is-resetting'));
          }
        }
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        clearTimeout(syncTimer);
        syncTimer = setTimeout(syncOffscreenRevealDirections, 160);
      },
      { passive: true }
    );
  }

  // =========================================================
  // Scroll Progress Bar, Sticky Glass Navbar, Scroll-Spy & Parallax
  // =========================================================
  const trackedSections = ['tentang', 'keahlian', 'proyek', 'pengalaman', 'kontak']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;

  function updateOnScroll() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 18);
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 420);
    }

    // Subtle hero orb parallax
    if (!prefersReducedMotion && scrollY < 960) {
      if (heroOrb1) heroOrb1.style.transform = `translate3d(0, ${(scrollY * 0.14).toFixed(1)}px, 0)`;
      if (heroOrb2) heroOrb2.style.transform = `translate3d(0, ${(scrollY * -0.1).toFixed(1)}px, 0)`;
    }

    // Active section scroll-spy (works cleanly both scrolling down & up)
    let activeId = '';
    const nearBottom = docHeight > 0 && scrollY >= docHeight - 60;
    if (nearBottom && trackedSections.length > 0) {
      activeId = trackedSections[trackedSections.length - 1].id;
    } else {
      const probeY = scrollY + 150;
      for (const sec of trackedSections) {
        if (probeY >= sec.offsetTop) {
          activeId = sec.id;
        }
      }
    }

    navAnchors.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-nav') === activeId);
    });
  }

  function requestScrollTick() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }

  window.addEventListener('scroll', requestScrollTick, { passive: true });
  window.addEventListener('resize', requestScrollTick, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Subtle interactive pointer spotlight glow on cards (desktop hover devices)
  if (hasHover && !prefersReducedMotion) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });
  }

  // Category filter with smooth animated re-entry
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      let visibleIdx = 0;
      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden', !match);

        if (match) {
          card.classList.remove('from-top', 'from-bottom', 'is-resetting', 'filter-pop');
          card.classList.add('is-visible');
          if (!prefersReducedMotion) {
            void card.offsetWidth; // trigger reflow for clean re-animation
            card.style.animationDelay = `${Math.min(visibleIdx * 45, 220)}ms`;
            card.classList.add('filter-pop');
            card.addEventListener(
              'animationend',
              () => {
                card.classList.remove('filter-pop');
                card.style.animationDelay = '';
              },
              { once: true }
            );
          }
          visibleIdx++;
        }
      });
    });
  });

  // Copy email helper
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email');
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'Email Tersalin ✓';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = 'mailto:' + email;
      }
    });
  }

  // Lightbox preview for project screenshots
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxCloseBackdrop');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.project-thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = btn.getAttribute('data-zoom-src') || '';
      if (lightboxTitle) {
        lightboxTitle.textContent = btn.getAttribute('data-zoom-title') || 'Preview Proyek';
      }
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
})();
