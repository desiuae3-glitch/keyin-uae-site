document.documentElement.classList.add('js');

const IMG = 'assets/products';

const PRODUCTS = {
  l: {
    gallery: [
      `${IMG}/l-promo-bodies.png`,
      `${IMG}/l-silver-group.png`,
      `${IMG}/l-detail-01.jpg`,
      `${IMG}/l-detail-02.jpg`,
      `${IMG}/l-detail-03.jpg`
    ]
  },
  lx: {
    gallery: [
      `${IMG}/lx-silver-promo.png`,
      `${IMG}/lx-silver-promo2.png`,
      `${IMG}/lx-detail-01.jpg`,
      `${IMG}/lx-detail-02.jpg`,
      `${IMG}/lx-detail-03.jpg`,
      `${IMG}/lx-detail-04.jpg`,
      `${IMG}/lx-detail-05.jpg`
    ]
  },
  ha: {
    gallery: [
      `${IMG}/ha-front-back.png`,
      `${IMG}/ha-series-promo.png`,
      `${IMG}/ha-fingerprint-use.png`,
      `${IMG}/ha100b-promo.png`,
      `${IMG}/ha-hero-promo.png`,
      `${IMG}/ha-detail-01.jpg`,
      `${IMG}/ha-detail-02.jpg`,
      `${IMG}/ha-detail-03.jpg`,
      `${IMG}/ha-detail-04.jpg`,
      `${IMG}/ha-detail-05.jpg`
    ]
  }
};

function initDetailNav() {
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!menuBtn || !mobileMenu) return;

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
}

function initDetailHeader() {
  const header = document.getElementById('header');
  if (!header) return;
  header.classList.add('scrolled');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });
}

function initProductSection(prefix) {
  const cfg = PRODUCTS[prefix];
  const mainImg = document.getElementById(`${prefix}-main`);
  const thumbs = document.querySelectorAll(`#${prefix}-thumbs .thumb`);
  const tabs = document.querySelectorAll(`#${prefix}-tabs .tab`);
  const panels = document.querySelectorAll(`[data-panel="${prefix}"]`);
  if (!cfg || !mainImg) return;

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
  initDetailHeader();
  initDetailNav();
  const page = document.body.dataset.product;
  if (page && PRODUCTS[page]) initProductSection(page);
  initReveal();
});
