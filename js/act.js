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

  /* Sticky navbar scroll-spy — single deterministic active link */
  const sectionMap = {
    aboutMe: 'aboutMe',
    Prof_Exp: 'Prof_Exp',
    Vol_Exp: 'Prof_Exp',
    edu: 'edu',
    projects: 'projects'
  };

  const sectionIds = Object.keys(sectionMap);
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  let activeNavId = null;
  let scrollTicking = false;

  function setActiveNav(navId) {
    if (navId === activeNavId) return;
    activeNavId = navId;

    desktopLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-link') === navId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    mobileLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-mobile-link') === navId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSection() {
    scrollTicking = false;
    if (sections.length === 0) return;

    const reachedBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (reachedBottom) {
      setActiveNav('projects');
      return;
    }

    const navHeight = stickyNav ? stickyNav.getBoundingClientRect().height : 64;
    const triggerY = navHeight + Math.min(window.innerHeight * 0.25, 160);
    let currentId = sectionMap[sections[0].id] || sections[0].id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= triggerY) {
        currentId = sectionMap[section.id] || section.id;
      }
    });

    setActiveNav(currentId);
  }

  function scheduleScrollSpy() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateActiveSection);
  }

  window.addEventListener('scroll', scheduleScrollSpy, { passive: true });
  window.addEventListener('resize', scheduleScrollSpy, { passive: true });
  window.addEventListener('hashchange', scheduleScrollSpy);
  updateActiveSection();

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
