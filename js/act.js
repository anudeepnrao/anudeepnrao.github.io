/* Portfolio interactions: theme toggle, mobile nav, scroll-spy, project view toggle, copy email */
(function () {
  'use strict';

  const root = document.documentElement;
  const stickyNav = document.getElementById('navscroll');
  const themeBtn = document.querySelector('[data-action="toggle-theme"]');
  const sunIcon = document.querySelector('.icon-sun');
  const moonIcon = document.querySelector('.icon-moon');
  const menuBtn = document.querySelector('[data-action="toggle-menu"]');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');
  const desktopLinks = document.querySelectorAll('[data-nav-link]');
  const viewButtons = document.querySelectorAll('[data-view-mode]');
  const projectsContainer = document.querySelector('[data-projects-container]');
  const copyEmailBtn = document.querySelector('[data-action="copy-email"]');
  const toastEl = document.querySelector('[data-toast]');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2500);
  }

  /* Graceful image fallback for missing or broken local assets */
  function showImageFallback(img) {
    img.classList.add('hidden');
    const fallback = img.nextElementSibling;
    if (fallback) fallback.classList.remove('hidden');
  }

  document.querySelectorAll('[data-fallback-img]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) {
      showImageFallback(img);
    } else {
      img.addEventListener('error', () => showImageFallback(img), { once: true });
    }
  });

  /* Light / Dark theme toggle */
  const THEME_KEY = 'anudeep-portfolio-theme';

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    if (sunIcon) sunIcon.classList.toggle('hidden', !isDark);
    if (moonIcon) moonIcon.classList.toggle('hidden', isDark);
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(isDark));
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (err) {
    savedTheme = null;
  }

  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) {
        /* ignore storage restrictions */
      }
    });
  }

  /* Mobile navigation drawer */
  function setMenuOpen(open) {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.toggle('hidden', !open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (!stickyNav || !menuBtn || menuBtn.getAttribute('aria-expanded') !== 'true') return;
    if (!stickyNav.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) setMenuOpen(false);
  });

  /* Sticky navbar scroll-spy */
  const sectionMap = {
    aboutMe: 'aboutMe',
    Prof_Exp: 'Prof_Exp',
    Vol_Exp: 'Prof_Exp',
    edu: 'edu',
    projects: 'projects'
  };

  const sectionIds = Object.keys(sectionMap);
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  function setActiveNav(navId) {
    desktopLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-nav-link') === navId);
    });
    mobileLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-mobile-link') === navId);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetNav = sectionMap[entry.target.id] || entry.target.id;
            setActiveNav(targetNav);
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  /* Ensure last section highlights when scrolled to the bottom */
  window.addEventListener(
    'scroll',
    () => {
      const reachedBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (reachedBottom) {
        setActiveNav('projects');
      }
    },
    { passive: true }
  );

  /* Projects Grid / List View Toggle */
  viewButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-view-mode');
      viewButtons.forEach((button) => {
        const selected = button === btn;
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      if (projectsContainer) {
        projectsContainer.classList.toggle('is-list-view', mode === 'list');
      }
    });
  });

  /* Copy email with fallback */
  function fallbackCopy(text) {
    const input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.className = 'sr-only';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      showToast('Email copied: ' + text);
    } catch (err) {
      showToast('Email: ' + text);
    }
    document.body.removeChild(input);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'anudeep@anrlabs.co.in';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => showToast('Email copied: ' + email),
          () => fallbackCopy(email)
        );
      } else {
        fallbackCopy(email);
      }
    });
  }
})();
