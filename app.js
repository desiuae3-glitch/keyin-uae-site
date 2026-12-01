document.documentElement.classList.add('js');

const IMG = 'assets/products';

const PRODUCTS = {
  l: {
    accent: 'gold',
    eyebrow: '01 — Flagship',
    gallery: [
      `${IMG}/l-promo-bodies.png`,
      `${IMG}/l-silver-group.png`
    ]
  },
  lx: {
    accent: 'silver',
    eyebrow: '02 — Slim Flagship',
    gallery: [
      `${IMG}/lx-silver-promo.png`,
      `${IMG}/lx-silver-promo2.png`,
      `${IMG}/lx-gold-front.png`,
      `${IMG}/lx-gold-side.png`
    ]
  },
  ha: {
    accent: 'gold',
    eyebrow: '03 — Hybrid',
    gallery: [
      `${IMG}/ha-front-back.png`,
      `${IMG}/ha-series-promo.png`,
      `${IMG}/ha-fingerprint-use.png`,
      `${IMG}/ha-hero-promo.png`
    ]
  }
};

function initNav() {
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!header || !menuBtn || !mobileMenu) return;

  const navAnchors = document.querySelectorAll('.nav-links a, .mobile-menu a[href^="#"]');

  const sections = [...navAnchors]
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 24);

    const y = window.scrollY + 140;
    let current = sections[0];
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec;
    });
    navAnchors.forEach((a) => {
      a.classList.toggle('active', current && a.getAttribute('href') === `#${current.id}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function initProductSection(prefix) {
  const cfg = PRODUCTS[prefix];
  const mainImg = document.getElementById(`${prefix}-main`);
  const thumbs = document.querySelectorAll(`#${prefix}-thumbs .thumb`);
  const tabs = document.querySelectorAll(`#${prefix}-tabs .tab`);
  const panels = document.querySelectorAll(`[data-panel="${prefix}"]`);

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImg.src = cfg.gallery[i];
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const name = tab.dataset.tab;
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      panels.forEach((p) => p.classList.toggle('active', p.dataset.tabName === name));
    });
  });
}

function initMediaPlayer(videoId, overlayId) {
  const video = document.getElementById(videoId);
  const overlay = document.getElementById(overlayId);
  if (!video || !overlay) return;

  overlay.addEventListener('click', () => {
    video.play();
    overlay.classList.add('hidden');
  });
  video.addEventListener('pause', () => {
    if (video.currentTime > 0 && !video.ended) overlay.classList.remove('hidden');
  });
  video.addEventListener('ended', () => overlay.classList.remove('hidden'));
}

function initContactForm() {
  const form = document.getElementById('quoteForm');
  const success = document.getElementById('formSuccess');
  const resetBtn = document.getElementById('formReset');
  if (!form || !success || !resetBtn) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name || !data.email || !data.phone) {
      alert('Please complete name, email and phone.');
      return;
    }
    const all = JSON.parse(localStorage.getItem('keyin_quotes') || '[]');
    all.push({ ...data, ts: Date.now() });
    localStorage.setItem('keyin_quotes', JSON.stringify(all));
    form.classList.add('hidden');
    success.classList.add('show');
  });

  resetBtn.addEventListener('click', () => {
    form.reset();
    form.classList.remove('hidden');
    success.classList.remove('show');
  });
}

function initLxShowcaseModal() {
  const btn = document.getElementById('lxShowcaseBtn');
  const modal = document.getElementById('lxShowcaseModal');
  const mainImg = document.getElementById('lxModalMain');
  const thumbs = document.querySelectorAll('#lxModalThumbs .showcase-modal-thumb');
  if (!btn || !modal || !mainImg) return;

  const gallery = PRODUCTS.lx.gallery;
  let lastFocus = null;

  const openModal = () => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      modal.hidden = true;
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }, 250);
  };

  btn.addEventListener('click', openModal);

  modal.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const href = el.getAttribute('href');
      if (el.tagName === 'A') e.preventDefault();
      closeModal();
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 280);
        }
      }
    });
  });

  modal.addEventListener('click', (e) => {
    if (e.target.classList.contains('showcase-modal-backdrop')) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImg.src = gallery[i];
    });
  });
}

function initHeroVideo() {
  const video = document.querySelector('.hero-video');
  if (!video) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    video.removeAttribute('autoplay');
    video.pause?.();
    return;
  }

  const isMobile = window.matchMedia('(max-width: 1023px)').matches;
  const sources = [...video.querySelectorAll('source')];
  const mobileSrc = sources.find((s) => (s.getAttribute('media') || '').includes('max-width'));
  const desktopSrc = sources.find((s) => !s.getAttribute('media')) || sources[sources.length - 1];
  const preferred = (isMobile && mobileSrc) ? mobileSrc : desktopSrc;
  const src = preferred?.getAttribute('src');

  // Force one source — Safari is unreliable with <source media="">
  if (src) {
    sources.forEach((el) => el.remove());
    video.removeAttribute('src');
    video.src = src;
  }

  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.setAttribute('x5-playsinline', '');
  video.preload = 'auto';

  const play = () => {
    if (!video.isConnected) return;
    video.muted = true;
    const attempt = video.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.catch(() => {
        // Autoplay blocked — first tap/click handlers below will retry
      });
    }
  };

  video.load();
  if (video.readyState >= 2) play();
  else {
    video.addEventListener('canplay', play, { once: true });
    video.addEventListener('loadeddata', play, { once: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && video.paused) play();
  });
  document.addEventListener('touchstart', play, { once: true, passive: true });
  document.addEventListener('click', play, { once: true });
  window.addEventListener('pageshow', play);
}

function initReveal() {
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -40px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('visible');
      return;
    }
    obs.observe(el);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const run = (fn) => {
    try { fn(); } catch (err) { console.error(err); }
  };

  // Reveal first so content never stays hidden if a later init throws
  run(initReveal);
  run(initNav);
  run(initHeroVideo);
  run(() => initProductSection('l'));
  run(() => initProductSection('lx'));
  run(() => initProductSection('ha'));
  run(initLxShowcaseModal);
  run(() => initMediaPlayer('blinklockVideo', 'blinklockPlay'));
  run(initContactForm);

  document.querySelectorAll('[data-inquiry="developer"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inquiry = document.getElementById('inquiry');
      const model = document.getElementById('model');
      const message = document.getElementById('message');
      if (inquiry) inquiry.value = 'developer';
      if (model) model.value = 'Real estate developer bulk — mixed units';
      if (message && !message.value.trim()) {
        message.value = 'Real estate developer bulk enquiry — please share volume pricing for fire-rated Keyin locks with fire sensor for our UAE project.';
      }
    });
  });
});
