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
  /* .motion-on is set by the inline head script when the motion override
     is active (localStorage mk-force-motion / ?motion=1). */
  var reduce = root.classList.contains('reduce-motion') ||
    (!root.classList.contains('motion-on') && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var counterObserver = null;
  var toTop = null;
  var magneticEl = null;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

  /* ---------------- 0. Enable-animations switch (only for reduced-motion OS) ---------------- */
  function initMotionSwitch() {
    if (!reduce || $('.motion-enable')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'motion-enable';
    btn.id = 'mkMotionEnable';
    btn.innerHTML = '<span aria-hidden="true">✦</span><span class="motion-enable__label"></span>';
    function label() {
      var text = root.lang === 'ar' ? 'تشغيل الحركات' : 'Enable animations';
      var note = root.lang === 'ar'
        ? 'حركات الموقع متوقفة لأن «مؤثرات الحركة» مقفولة في إعدادات الجهاز — اضغط لتشغيلها'
        : 'Animations are off because reduced motion is enabled on this device — click to enable them';
      var span = btn.querySelector('.motion-enable__label');
      if (span) span.textContent = text;
      btn.setAttribute('title', note);
      btn.setAttribute('aria-label', text + ' — ' + note);
    }
    label();
    btn.addEventListener('click', function () {
      try { window.localStorage.setItem('mk-force-motion', '1'); } catch (e) { /* ignore */ }
      window.location.reload();
    });
    document.body.appendChild(btn);
    if ('MutationObserver' in window) new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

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

  /* ---------------- 2b. "Gather" scatter origins (all set in JS) ---------------- */
  function enhanceHeroAssembly() {
    var words = $$('#heroTitle .hero__word');
    if (!words.length) return;
    var amp = Math.min(Math.max(window.innerWidth * 0.2, 140), 340);
    words.forEach(function (word, i) {
      var inner = word.querySelector('span');
      if (!inner) return;
      var r = word.getBoundingClientRect();
      var dir = (r.left + r.width / 2 < window.innerWidth / 2) ? -1 : 1;
      var rand = rnd(131 + i + (root.lang === 'ar' ? 0 : 70));
      inner.style.setProperty('--ax', (dir * amp * (0.72 + rand() * 0.4)).toFixed(0) + 'px');
      inner.style.setProperty('--ay', (34 + rand() * 72).toFixed(0) + 'px');
      inner.style.setProperty('--ar', (dir * (9 + rand() * 16)).toFixed(1) + 'deg');
    });
  }

  function enhanceWordScatter() {
    $$('.split-words .sw > span').forEach(function (span, i) {
      if (span.dataset.scatter) return;
      span.dataset.scatter = '1';
      var rand = rnd(257 + i + (root.lang === 'ar' ? 0 : 300));
      var amp = Math.min(Math.max(window.innerWidth * 0.12, 56), 160);
      var ang = rand() * Math.PI * 2;
      var dist = amp * (0.45 + rand() * 0.75);
      span.style.setProperty('--gx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      span.style.setProperty('--gy', (Math.sin(ang) * dist * 0.8 + 26).toFixed(0) + 'px');
      span.style.setProperty('--gr', ((rand() - .5) * 34).toFixed(1) + 'deg');
      span.style.setProperty('--gs', (0.62 + rand() * 0.28).toFixed(2));
    });
  }

  function enhanceRevealScatter() {
    $$('[data-reveal]').forEach(function (el, i) {
      if (el.dataset.scatterAssigned) return;
      el.dataset.scatterAssigned = '1';
      if (el.classList.contains('split-words')) return;
      var rand = rnd(431 + i * 13 + (root.lang === 'ar' ? 0 : 600));
      var amp = Math.min(Math.max(window.innerWidth * 0.038, 24), 68);
      el.style.setProperty('--rx', ((rand() - .5) * amp * 2).toFixed(0) + 'px');
      el.style.setProperty('--ry', (24 + rand() * 42).toFixed(0) + 'px');
      el.style.setProperty('--rr', ((rand() - .5) * 2.6).toFixed(2) + 'deg');
      el.style.setProperty('--rs', (0.955 + rand() * 0.035).toFixed(3));
    });
  }

  function enhanceSlideScatter() {
    $$('.slide').forEach(function (slide, si) {
      var listAmp = Math.min(Math.max(window.innerWidth * 0.055, 28), 96);
      $$('.slide__list li', slide).forEach(function (li, i) {
        if (li.dataset.scatter) return;
        li.dataset.scatter = '1';
        var rand = rnd(701 + si * 53 + i * 11 + (root.lang === 'ar' ? 0 : 700));
        li.style.setProperty('--gx', ((rand() - .5) * listAmp * 2).toFixed(0) + 'px');
        li.style.setProperty('--gy', ((rand() - .5) * 42).toFixed(0) + 'px');
        li.style.setProperty('--gr', ((rand() - .5) * 20).toFixed(1) + 'deg');
        li.style.setProperty('--gs', (0.78 + rand() * 0.18).toFixed(2));
      });
      $$('.slide__stack .chip', slide).forEach(function (chip, i) {
        if (chip.dataset.scatter) return;
        chip.dataset.scatter = '1';
        var rand = rnd(811 + si * 47 + i * 9 + (root.lang === 'ar' ? 0 : 500));
        chip.style.setProperty('--gx', ((rand() - .5) * listAmp * 1.7).toFixed(0) + 'px');
        chip.style.setProperty('--gy', ((rand() - .5) * 30).toFixed(0) + 'px');
        chip.style.setProperty('--gr', ((rand() - .5) * 18).toFixed(1) + 'deg');
        chip.style.setProperty('--gs', (0.72 + rand() * 0.22).toFixed(2));
      });
    });
  }

  function enhanceChipScatter() {
    $$('.service__includes li, .about__stack li').forEach(function (el, i) {
      if (el.dataset.scatter) return;
      el.dataset.scatter = '1';
      var rand = rnd(911 + i * 7 + (root.lang === 'ar' ? 0 : 800));
      var amp = 18 + rand() * 22;
      var ang = rand() * Math.PI * 2;
      el.style.setProperty('--cgx', (Math.cos(ang) * amp).toFixed(0) + 'px');
      el.style.setProperty('--cgy', (Math.sin(ang) * amp).toFixed(0) + 'px');
      el.style.setProperty('--cgr', ((rand() - .5) * 26).toFixed(1) + 'deg');
      el.style.setProperty('--ci', String(i % 6));
    });
  }

  function enhanceShotMosaics() {
    if (reduce) return;
    $$('.shot--main').forEach(function (shot) {
      if (shot.querySelector('.shot-mosaic')) return;
      var img = shot.querySelector('img');
      if (!img || !img.getAttribute('src')) return;
      var src = img.currentSrc || img.src;
      var factor = Math.min(1, (shot.clientWidth || 620) / 620);
      var positions = ['0% 0%', '50% 0%', '100% 0%', '0% 100%', '50% 100%', '100% 100%'];
      var tx = [-120, 0, 120, -120, 0, 120];
      var ty = [-70, -120, -70, 70, 120, 70];
      var tr = [-9, 4, 10, 6, -4, -8];
      var mosaic = document.createElement('div');
      mosaic.className = 'shot-mosaic';
      mosaic.setAttribute('aria-hidden', 'true');
      for (var i = 0; i < 6; i++) {
        var tile = document.createElement('i');
        tile.className = 'shot-tile';
        tile.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
        tile.style.backgroundPosition = positions[i];
        tile.style.setProperty('--tx', (tx[i] * factor).toFixed(0) + 'px');
        tile.style.setProperty('--ty', (ty[i] * factor).toFixed(0) + 'px');
        tile.style.setProperty('--tr', tr[i] + 'deg');
        tile.style.setProperty('--td', (0.12 + i * 0.055).toFixed(2) + 's');
        mosaic.appendChild(tile);
      }
      shot.appendChild(mosaic);
      img.style.opacity = '0';
    });
  }

  var extraRevealObserver = null;
  function enhanceExtraReveals() {
    var els = $$('.contact__block, .footer__brand, .footer__meta, .footer__top');
    if (!els.length) return;
    els.forEach(function (el, i) {
      if (el.dataset.mkReveal) return;
      el.dataset.mkReveal = '1';
      el.classList.add('mk-reveal');
      el.style.setProperty('--ri', String(i % 4));
      var rand = rnd(1201 + i * 3);
      el.style.setProperty('--rx', ((rand() - .5) * 42).toFixed(0) + 'px');
      el.style.setProperty('--ry', (18 + rand() * 24).toFixed(0) + 'px');
      el.style.setProperty('--rr', ((rand() - .5) * 2.4).toFixed(1) + 'deg');
    });
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('mk-in'); }); return; }
    if (!extraRevealObserver) {
      extraRevealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('mk-in'); extraRevealObserver.unobserve(entry.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    }
    els.forEach(function (el) { if (!el.classList.contains('mk-in')) extraRevealObserver.observe(el); });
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
        $$('.work__title, .section-title, .contact__title').forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom < -320 || r.top > window.innerHeight + 320) return;
          var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          el.style.setProperty('--par', (p * -28).toFixed(1) + 'px');
        });
      }
      updateToTop();
    });
  }

  /* ---------------- 8. Re-apply after main.js language swap ---------------- */
  var refreshQueued = false;
  function refreshMotion() {
    enhanceHeadings();
    enhanceHeroAssembly();
    enhanceWordScatter();
    enhanceRevealScatter();
    enhanceSlideScatter();
    enhanceChipScatter();
    enhanceShotMosaics();
    enhanceExtraReveals();
    enhanceCounters();
    updateToTop();
    updateScrollMotion();
  }

  function boot() {
    initMotionSwitch();
    initSparks();
    refreshMotion();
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
        refreshQueued = false;
        refreshMotion();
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
