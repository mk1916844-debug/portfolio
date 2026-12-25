/* ==================================================================
   MK Portfolio — MOTION LAYER (JS)
   Loaded after main.js. Purely additive: sparkles, word-cascade
   headlines, count-up stats, magnetic buttons, cursor ring, scroll
   parallax and a floating progress-ring back-to-top button.
   Re-applies itself when main.js swaps the language (html[lang]).
================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var counterObserver = null;
  var toTop = null;
  var magneticEl = null;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  /* ---------------- 1. Hero sparkles ---------------- */
  function initSparks() {
    if (reduce) return;
    var bg = $('.hero__bg');
    if (!bg || bg.querySelector('.hero__sparks')) return;

    var wrap = document.createElement('div');
    wrap.className = 'hero__sparks';
    wrap.setAttribute('aria-hidden', 'true');
    var rand = rnd(20261225);
    for (var i = 0; i < 24; i++) {
      var s = document.createElement('span');
      s.className = 'hero__spark';
      var size = (1.3 + rand() * 2.4).toFixed(1);
      s.style.left = (5 + rand() * 90).toFixed(2) + '%';
      s.style.top = (18 + rand() * 70).toFixed(2) + '%';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.setProperty('--dur', (6 + rand() * 7).toFixed(1) + 's');
      s.style.setProperty('--delay', (-rand() * 10).toFixed(1) + 's');
      s.style.setProperty('--dx', (rnd(7 + i)() * 48 - 24).toFixed(0) + 'px');
      s.style.setProperty('--o', (0.22 + rand() * 0.46).toFixed(2));
      wrap.appendChild(s);
    }
    bg.appendChild(wrap);
  }

  /* ---------------- 2. Word-cascade headlines ---------------- */
  function splitWordsHeading(el) {
    if (el.querySelector('.sw')) return;
    var count = 0;

    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          if (!child.nodeValue || !child.nodeValue.trim()) return;
          var parts = child.nodeValue.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var word = document.createElement('span');
            word.className = 'sw';
            word.style.setProperty('--wi', String(count++));
            var inner = document.createElement('span');
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    }

    walk(el);
    el.classList.add('split-words');
  }

  function enhanceHeadings() {
    $$('.work__title, .section-title, .contact__title').forEach(splitWordsHeading);
  }

  /* ---------------- 3. Count-up stats ---------------- */
  function enhanceCounters() {
    if (counterObserver) { counterObserver.disconnect(); counterObserver = null; }
    var els = $$('.about__stat-value');
    if (!els.length) return;
    if (reduce) return;

    var pending = [];
    els.forEach(function (el) {
      var raw = el.textContent.trim();
      var match = /^0*(\d+)$/.exec(raw);
      if (!match) return;
      var value = parseInt(match[1], 10);
      if (!isFinite(value)) return;
      var pad = Math.max(raw.length, String(value).length);
      el.dataset.countTarget = String(value);
      el.dataset.countPad = String(pad);
      el.textContent = '0'.repeat(pad);
      pending.push(el);
    });

    if (!pending.length) return;
    if (!('IntersectionObserver' in window)) {
      pending.forEach(function (el) { el.textContent = String(el.dataset.countTarget).padStart(Number(el.dataset.countPad), '0'); });
      return;
    }

    counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counterObserver.unobserve(el);
        var target = parseInt(el.dataset.countTarget, 10);
        var pad = parseInt(el.dataset.countPad, 10);
        var start = performance.now();
        var duration = 1100;
        function step(now) {
          var p = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(eased * target)).padStart(pad, '0');
          if (p < 1) window.requestAnimationFrame(step);
        }
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.65 });

    pending.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------------- 4. Magnetic buttons ---------------- */
  function clearMagnetic() {
    if (magneticEl) { magneticEl.style.transform = ''; magneticEl = null; }
  }

  function initMagnetic() {
    if (reduce || !fine) return;
    document.addEventListener('pointermove', function (event) {
      var el = (event.target && event.target.closest) ? event.target.closest('.btn, .link-arrow, .footer__top') : null;
      if (!el) { clearMagnetic(); return; }
      if (magneticEl !== el) { clearMagnetic(); magneticEl = el; }
      var rect = el.getBoundingClientRect();
      var dx = (event.clientX - (rect.left + rect.width / 2)) * 0.16;
      var dy = (event.clientY - (rect.top + rect.height / 2)) * 0.24;
      el.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px)';
    }, { passive: true });
    document.addEventListener('pointerout', function (event) {
      if (magneticEl && !(event.relatedTarget && magneticEl.contains(event.relatedTarget))) clearMagnetic();
    }, true);
  }

  /* ---------------- 5. Cursor ring ---------------- */
  function initCursorRing() {
    if (reduce || !fine) return;
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    var x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    function tick() {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      ring.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) translate(-50%,-50%)';
      if (Math.abs(x - cx) > 0.3 || Math.abs(y - cy) > 0.3) raf = window.requestAnimationFrame(tick);
      else raf = 0;
    }
    document.addEventListener('pointermove', function (event) {
      x = event.clientX; y = event.clientY;
      ring.classList.add('is-on');
      var hover = !!(event.target && event.target.closest && event.target.closest('a, button, [role="button"]'));
      ring.classList.toggle('is-hover', hover);
      if (!raf) raf = window.requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { ring.classList.remove('is-on'); });
    window.addEventListener('blur', function () { ring.classList.remove('is-on'); });
  }

  /* ---------------- 6. Floating to-top button ---------------- */
  function initToTop() {
    if (reduce || toTop) return;
    toTop = document.createElement('button');
    toTop.type = 'button';
    toTop.id = 'mkToTop';
    toTop.className = 'to-top';
    toTop.innerHTML = '<span class="to-top__ring" aria-hidden="true"></span><span class="to-top__arr" aria-hidden="true">↑</span>';
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    document.body.appendChild(toTop);
  }

  function updateToTop() {
    if (!toTop) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    toTop.classList.toggle('is-visible', window.scrollY > Math.max(540, window.innerHeight * 0.72));
    var ring = toTop.querySelector('.to-top__ring');
    if (ring) ring.style.background = 'conic-gradient(var(--accent) ' + (progress * 360).toFixed(1) + 'deg, rgba(255,255,255,.14) 0)';
    toTop.setAttribute('aria-label', root.lang === 'ar' ? 'العودة إلى الأعلى' : 'Back to top');
  }

  /* ---------------- 7. Scroll-linked parallax ---------------- */
  var scrollTicking = false;
  function updateScrollMotion() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      if (!reduce) {
        var hero = $('#home');
        if (hero) {
          var h = hero.offsetHeight || window.innerHeight;
          var hp = Math.max(0, Math.min(1, window.scrollY / h));
          hero.style.setProperty('--hp', hp.toFixed(4));
        }
        var frame = $('.about__portrait-frame');
        if (frame) {
          var rect = frame.getBoundingClientRect();
          var offset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
          frame.style.setProperty('--apy', (offset * 16).toFixed(1) + 'px');
        }
      }
      updateToTop();
    });
  }

  /* ---------------- 8. Re-apply after main.js language swap ---------------- */
  var refreshQueued = false;
  function refreshMotion() {
    enhanceHeadings();
    enhanceCounters();
    updateToTop();
    updateScrollMotion();
  }

  function boot() {
    initSparks();
    enhanceHeadings();
    enhanceCounters();
    initToTop();
    initMagnetic();
    initCursorRing();
    updateScrollMotion();

    window.addEventListener('scroll', updateScrollMotion, { passive: true });
    window.addEventListener('resize', updateScrollMotion);

    if ('MutationObserver' in window) {
      new MutationObserver(function () {
        if (refreshQueued) return;
        refreshQueued = true;
        window.requestAnimationFrame(function () {
          refreshQueued = false;
          refreshMotion();
        });
      }).observe(root, { attributes: true, attributeFilter: ['lang', 'dir'] });
    }

    window.addEventListener('load', function () { updateScrollMotion(); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
