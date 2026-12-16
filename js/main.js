(() => {
  'use strict';

  // Theme toggle (the initial theme is already set in <head> to avoid a flash)
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const root = document.documentElement;
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // 3D tilt on pointer move, for elements marked [data-tilt]. Mouse only —
  // touch devices get the flat card with no tilt, since there's no hover.
  const tiltEls = Array.from(document.querySelectorAll('[data-tilt]'));
  tiltEls.forEach((el) => {
    const max = Number(el.dataset.tiltMax || 8);
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(6px) scale(1.015)`;
      el.style.setProperty('--glow-x', `${((px + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--glow-y', `${((py + 0.5) * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      el.style.transform = '';
    });
  });

  // Magnetic buttons: a small pointer-follow pull on [data-magnetic] elements
  const magneticEls = Array.from(document.querySelectorAll('[data-magnetic]'));
  magneticEls.forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const mx = (e.clientX - rect.left) / rect.width - 0.5;
      const my = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `translate(${(mx * 10).toFixed(1)}px, ${(my * 10).toFixed(1)}px)`;
    });
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      el.style.transform = '';
    });
  });

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Nav scroll state + top scroll-progress bar
  const nav = document.getElementById('nav');
  const scrollProgress = document.getElementById('scrollProgress');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      scrollProgress.style.width = `${Math.min(100, Math.max(0, pct)).toFixed(1)}%`;
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navCta = document.querySelector('.nav-cta');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.classList.toggle('open');
      navLinks.classList.toggle('open', open);
      if (navCta) navCta.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) =>
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
        if (navCta) navCta.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }),
    );
  }

  // Back to top
  const toTop = document.getElementById('toTop');
  if (toTop) {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Active nav link + scroll progress rail, based on which zone is centered
  const zones = Array.from(document.querySelectorAll('[data-zone]')).filter((el) => el.tagName === 'SECTION');
  const navLinkEls = Array.from(document.querySelectorAll('.nav-link[data-zone]'));

  // Sliding pill behind the active nav link
  const navLinksEl = document.getElementById('navLinks');
  const navPill = document.createElement('span');
  navPill.className = 'nav-pill';
  navPill.setAttribute('aria-hidden', 'true');
  if (navLinksEl) navLinksEl.insertBefore(navPill, navLinksEl.firstChild);

  const moveNavPill = (name) => {
    if (!navLinksEl) return;
    const target = navLinkEls.find((l) => l.dataset.zone === name);
    if (!target) {
      navPill.style.opacity = '0';
      return;
    }
    const containerRect = navLinksEl.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    navPill.style.left = `${rect.left - containerRect.left - 10}px`;
    navPill.style.width = `${rect.width + 20}px`;
    navPill.style.opacity = '1';
  };

  const rail = document.createElement('div');
  rail.className = 'scroll-rail';
  rail.setAttribute('aria-hidden', 'true');
  zones.forEach((zone) => {
    const dot = document.createElement('a');
    dot.href = `#${zone.id}`;
    dot.dataset.zone = zone.dataset.zone;
    rail.appendChild(dot);
  });
  document.body.appendChild(rail);
  const railDots = Array.from(rail.children);

  const setActiveZone = (name) => {
    navLinkEls.forEach((link) => link.classList.toggle('active', link.dataset.zone === name));
    railDots.forEach((dot) => dot.classList.toggle('active', dot.dataset.zone === name));
    moveNavPill(name);
  };
  window.addEventListener('resize', () => {
    const active = navLinkEls.find((l) => l.classList.contains('active'));
    moveNavPill(active ? active.dataset.zone : null);
  });

  if ('IntersectionObserver' in window && zones.length) {
    const zoneObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveZone(entry.target.dataset.zone);
        });
      },
      { threshold: 0.5 },
    );
    zones.forEach((zone) => zoneObserver.observe(zone));
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  // Animated stat counters
  const statEls = document.querySelectorAll('.stat-num[data-count]');
  const animateCount = (el) => {
    const target = Number(el.getAttribute('data-count'));
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target).toString();
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && statEls.length) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 },
    );
    statEls.forEach((el) => statObserver.observe(el));
  }

  // Contact form — posts to Formspree once FORMSPREE_ENDPOINT is set below;
  // until then it falls back to opening the visitor's own email client.
  const FORMSPREE_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxxx'
  const form = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = data.get('name');
      const email = data.get('email');
      const message = data.get('message');

      if (FORMSPREE_ENDPOINT) {
        if (formNote) formNote.textContent = 'Sending…';
        try {
          const res = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: data,
          });
          if (res.ok) {
            if (formNote) formNote.textContent = "Thanks! I'll get back to you soon.";
            form.reset();
          } else if (formNote) {
            formNote.textContent = 'Something went wrong — please email me directly instead.';
          }
        } catch {
          if (formNote) formNote.textContent = 'Something went wrong — please email me directly instead.';
        }
        return;
      }

      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:ashokmamidi709@gmail.com?subject=${subject}&body=${body}`;
      if (formNote) formNote.textContent = 'Opening your email client…';
      form.reset();
    });
  }
})();
