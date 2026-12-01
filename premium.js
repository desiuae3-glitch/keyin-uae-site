/* KEYIN ultra-premium 3D — hero parallax, product tilt, magnetic CTAs */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initProgress() {
    var bar = document.createElement('div');
    bar.className = 'k-progress';
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      bar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* Hero depth — video + orbs follow pointer / scroll */
  function initHeroDepth() {
    var hero = document.querySelector('.hero');
    var video = document.querySelector('.hero-video');
    var orbA = document.querySelector('.hero-stage-orb--a');
    var orbB = document.querySelector('.hero-stage-orb--b');
    if (!hero || !video) return;

    // Skip parallax transforms on touch devices — they can blank the first paint
    if (!hoverable || window.matchMedia('(max-width: 1023px)').matches) return;

    var mx = 0.5;
    var my = 0.5;
    var sx = 0.5;
    var sy = 0.5;
    var scrollY = 0;

    function render() {
      sx += (mx - sx) * 0.06;
      sy += (my - sy) * 0.06;
      var px = (sx - 0.5) * 28;
      var py = (sy - 0.5) * 18;
      var scrollShift = Math.min(scrollY * 0.12, 60);
      video.style.transform =
        'scale(1.06) translate3d(' + (-px * 0.35).toFixed(2) + 'px,' +
        (py * 0.25 + scrollShift * 0.15).toFixed(2) + 'px,0)';
      if (orbA) {
        orbA.style.transform =
          'translate3d(' + (px * 1.2).toFixed(1) + 'px,' + (py * 0.8).toFixed(1) + 'px,0)';
      }
      if (orbB) {
        orbB.style.transform =
          'translate3d(' + (-px * 0.9).toFixed(1) + 'px,' + (-py * 0.6).toFixed(1) + 'px,0)';
      }
      requestAnimationFrame(render);
    }

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width;
      my = (e.clientY - r.top) / r.height;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      mx = 0.5;
      my = 0.5;
    });

    window.addEventListener('scroll', function () {
      scrollY = window.scrollY;
    }, { passive: true });

    requestAnimationFrame(render);
  }

  var TILT_SELECTOR = [
    '.media-wrap',
    '.product-ces-visual',
    '.showcase-modal-frame'
  ].join(',');

  function initTilt() {
    document.querySelectorAll(TILT_SELECTOR).forEach(function (el) {
      el.setAttribute('data-k-tilt', '');
      var cs = window.getComputedStyle(el);
      if (cs.position === 'static') el.style.position = 'relative';

      var glare = document.createElement('div');
      glare.className = 'k-glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);

      var raf = null;
      var maxDeg = el.classList.contains('media-wrap') ? 4 : 8;
      var isFrame = el.classList.contains('showcase-modal-frame');

      el.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          el.style.setProperty('--kx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--ky', (py * 100).toFixed(1) + '%');
          var rx = ((0.5 - py) * maxDeg).toFixed(2);
          var ry = ((px - 0.5) * maxDeg).toFixed(2);
          el.style.transform =
            'perspective(1100px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)' +
            (isFrame ? ' translateZ(12px)' : ' translateZ(8px)');
        });
      });
      el.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        el.style.transform = '';
      });
    });
  }

  var MAGNET_SELECTOR = '.btn-hero-primary, .btn-quote, .dev-cta, .product-cta, .showcase-modal-cta';

  function initMagnetic() {
    document.querySelectorAll(MAGNET_SELECTOR).forEach(function (el) {
      var raf = null;
      el.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = el.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2);
          var dy = e.clientY - (r.top + r.height / 2);
          el.style.transform =
            'translate(' + (dx * 0.12).toFixed(1) + 'px,' + (dy * 0.18).toFixed(1) + 'px)';
        });
      });
      el.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        el.style.transform = '';
      });
    });
  }

  function initParallax() {
    var items = [];
    document.querySelectorAll('.fire-image-wrap img').forEach(function (img) {
      items.push({ el: img, depth: 18 });
    });
    if (!items.length) return;

    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      items.forEach(function (it) {
        var r = it.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var progress = (r.top + r.height / 2 - vh / 2) / (vh / 2);
        it.el.style.translate = '0 ' + (-progress * it.depth).toFixed(1) + 'px';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initStagger() {
    var GRIDS = '.highlight-grid, .dev-grid, .use-case-grid, .coverage-grid, .showcase-grid';
    document.querySelectorAll(GRIDS).forEach(function (grid) {
      Array.prototype.forEach.call(grid.children, function (child, i) {
        child.style.transitionDelay = (i * 80) + 'ms';
      });
    });
  }

  function initWhatsAppBar() {
    if (document.querySelector('.wa-bar')) return;
    var a = document.createElement('a');
    a.className = 'wa-bar';
    a.href = 'https://wa.me/971526187729?text=' + encodeURIComponent('Hi Keyin UAE — I would like to enquire about a smart lock.');
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', 'Chat on WhatsApp with Keyin UAE');
    a.innerHTML =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>' +
      '<span class="wa-bar-text"><strong>Chat on WhatsApp</strong><span>+971 52 618 7729</span></span>';
    document.body.appendChild(a);
    document.body.classList.add('has-wa-bar');
  }

  document.addEventListener('DOMContentLoaded', function () {
    initWhatsAppBar();
    if (!document.body.classList.contains('premium')) return;
    initProgress();
    if (!reduced) {
      initHeroDepth();
      initStagger();
      initParallax();
      if (hoverable) {
        initTilt();
        initMagnetic();
      }
    }
  });
})();
