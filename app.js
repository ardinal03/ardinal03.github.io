(() => {
  'use strict';

  // Mobile navigation hamburger toggle (Exact AEXDeck behavior)
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const siteHeader = document.querySelector('.site-header');

  if (menuToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const expanded = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (navLinks.classList.contains('open') && siteHeader && !siteHeader.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 721px)');
    const handleMediaChange = (event) => {
      if (event.matches) closeMenu();
    };
    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', handleMediaChange);
    }
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Soft cursor-following ambient spotlight (desktop fine pointer only)
  const ambientCursor = document.getElementById('ambient-cursor');
  if (ambientCursor && !prefersReducedMotion && hasFinePointer) {
    let tx = 0, ty = 0, cx = 0, cy = 0, init = false, raf = null;
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      ambientCursor.style.setProperty('--cursor-x', `${cx.toFixed(1)}px`);
      ambientCursor.style.setProperty('--cursor-y', `${cy.toFixed(1)}px`);
      if (Math.abs(tx - cx) < 0.4 && Math.abs(ty - cy) < 0.4) { raf = null; return; }
      raf = window.requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!init) { cx = tx; cy = ty; init = true; }
      ambientCursor.classList.add('is-visible');
      if (raf === null) raf = window.requestAnimationFrame(tick);
    });
    const hide = () => ambientCursor.classList.remove('is-visible');
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
  }

  // Auto-rotating headline label ("Android" <-> "Ubuntu")
  const rotator = document.getElementById('device-rotator');
  if (rotator && !prefersReducedMotion) {
    const items = Array.from(rotator.querySelectorAll('.rotator-item'));
    if (items.length >= 2) {
      let activeIndex = 0;
      let timer = null;
      const step = () => {
        const prev = items[activeIndex];
        const nextIndex = (activeIndex + 1) % items.length;
        const next = items[nextIndex];
        next.classList.remove('is-exiting');
        prev.classList.remove('is-active');
        prev.classList.add('is-exiting');
        prev.setAttribute('aria-hidden', 'true');
        next.classList.add('is-active');
        next.removeAttribute('aria-hidden');
        activeIndex = nextIndex;
        window.setTimeout(() => {
          prev.classList.add('no-transition');
          prev.classList.remove('is-exiting');
          void prev.offsetWidth;
          prev.classList.remove('no-transition');
        }, 560);
      };
      timer = window.setInterval(step, 3000);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { window.clearInterval(timer); timer = null; }
        else if (!timer) { timer = window.setInterval(step, 3000); }
      });
    }
  }

  // Subtle 3D tilt parallax on Hero Gekka stage
  const heroStage = document.getElementById('hero-stage');
  if (heroStage && !prefersReducedMotion && hasFinePointer) {
    heroStage.addEventListener('pointermove', (e) => {
      const r = heroStage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      heroStage.style.setProperty('--tilt-x', `${(-ny * 5).toFixed(2)}deg`);
      heroStage.style.setProperty('--tilt-y', `${(nx * 6).toFixed(2)}deg`);
    });
    heroStage.addEventListener('pointerleave', () => {
      heroStage.style.setProperty('--tilt-x', '0deg');
      heroStage.style.setProperty('--tilt-y', '0deg');
    });
  }

  // Interactive 3-node Gekka Stage
  const GEKKA_NODES = {
    luts: {
      kicker: '17 FILM STOCKS',
      title: 'Real film color and optical halation straight out of the shutter',
      desc: 'Switch effortlessly between Portra, CineStill, Classic Chrome, and 2000s digicam looks with zero render delay. Four plain sliders handle everyday shooting while manual controls stay neatly out of your way.',
      points: [
        '17 bundled 3D LUTs with live viewfinder preview',
        'Optical halation glow and two-octave film grain',
        'Full 6-lens zoom rail calibrated for Galaxy S25 Ultra',
      ],
    },
    video: {
      kicker: '4K 60FPS LIVE-LUT VIDEO',
      title: 'Record graded 4K video in real time with zero post-render wait',
      desc: 'Every frame passes through the exact same OpenGL color pipeline as still photos—with fused OIS and EIS preview stabilization, pause and resume, lens flipping, and mid-recording snapshots.',
      points: [
        'Real-time 4K 60fps MP4 encoding straight from GPU shaders',
        'Fused OIS + EIS preview stabilization and 1-tap torch',
        'Grab 4K stills or trim and mute clips losslessly in under 0.5s',
      ],
    },
    studio: {
      kicker: 'RE-PRESET STUDIO',
      title: 'Re-grade any photo later without losing the original',
      desc: 'Open your shots in the built-in gallery, compare before and after with a smooth split-wipe, apply a different film stock, and finish with a Quartz Date stamp or classic editorial frame.',
      points: [
        '120Hz split-wipe comparison and 30-step Undo/Redo',
        'Four signature frames: White, Black, Polaroid, and 35mm Film',
        'Zero internet permission and automatic GPS EXIF stripping',
      ],
    },
  };

  const nodeBtns = Array.from(document.querySelectorAll('[data-gekka-node]'));
  const dKicker = document.getElementById('gekka-detail-kicker');
  const dTitle = document.getElementById('gekka-detail-title');
  const dDesc = document.getElementById('gekka-detail-desc');
  const dList = document.getElementById('gekka-detail-highlights');

  nodeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = GEKKA_NODES[btn.dataset.gekkaNode];
      if (!data) return;
      nodeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (dKicker) dKicker.textContent = data.kicker;
      if (dTitle) dTitle.textContent = data.title;
      if (dDesc) dDesc.textContent = data.desc;
      if (dList) {
        dList.innerHTML = data.points.map((p) => `<li>${p}</li>`).join('');
      }
    });
  });

  // Fixed Floating Dock Visibility (Exact AEXDeck IntersectionObserver)
  const heroSection = document.querySelector('.hero');
  const footerSection = document.getElementById('site-footer');
  const floatingDock = document.getElementById('floating-dock');

  if (floatingDock && 'IntersectionObserver' in window && (heroSection || footerSection)) {
    let heroVisible = Boolean(heroSection);
    let footerVisible = false;

    const syncDock = () => {
      const visible = !heroVisible && !footerVisible;
      floatingDock.classList.toggle('is-visible', visible);
      floatingDock.setAttribute('aria-hidden', visible ? 'false' : 'true');
      floatingDock.inert = !visible;
    };

    const dockObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroSection) heroVisible = entry.isIntersecting;
          else if (entry.target === footerSection) footerVisible = entry.isIntersecting;
        });
        syncDock();
      },
      { threshold: 0.08 }
    );

    if (heroSection) dockObserver.observe(heroSection);
    if (footerSection) dockObserver.observe(footerSection);
  }

  // Navbar Scroll-Spy for Section Anchors (Exact AEXDeck)
  if (navLinks && 'IntersectionObserver' in window) {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navAnchors = Array.from(navLinks.querySelectorAll('a[href^="#"]'));

    if (sections.length && navAnchors.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = `#${entry.target.id}`;
            navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      sections.forEach((s) => spy.observe(s));
    }
  }

  // Gradual Scroll Fade Reveal & Soft Viewport Bottom Edge (Exact AEXDeck smoothstep + atBottom)
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const bottomFade = document.getElementById('viewport-bottom-fade');

  if (revealEls.length && !prefersReducedMotion) {
    document.documentElement.classList.add('js-reveal');
  }

  if (revealEls.length || bottomFade) {
    let scrollRaf = null;

    const updateScrollFade = () => {
      scrollRaf = null;
      const vh = window.innerHeight || 800;
      const docHeight = document.documentElement.scrollHeight;
      const atBottom = window.scrollY + vh >= docHeight - 24;
      const canScroll = docHeight > vh + 32;

      if (bottomFade) {
        bottomFade.classList.toggle('is-hidden', !canScroll || atBottom);
      }

      if (!prefersReducedMotion && revealEls.length) {
        const startY = vh * 0.98;
        const endY = vh * 0.64;
        const span = Math.max(1, startY - endY);

        revealEls.forEach((el) => {
          if (atBottom) {
            el.style.setProperty('--reveal', '1');
            return;
          }
          const rect = el.getBoundingClientRect();
          const raw = Math.max(0, Math.min(1, (startY - rect.top) / span));
          const eased = raw * raw * (3 - 2 * raw);
          el.style.setProperty('--reveal', eased.toFixed(3));
        });
      }
    };

    const onScroll = () => {
      if (scrollRaf === null) scrollRaf = window.requestAnimationFrame(updateScrollFade);
    };

    updateScrollFade();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
})();
