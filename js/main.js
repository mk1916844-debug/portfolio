/* ==================================================================
   MK Portfolio — main interaction layer
   Vanilla JS only. No dependencies.
================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var body = document.body;
  var I18N = window.MK_I18N || {};
  var DATA = window.MK_DATA || { projects: [] };
  var PROJECTS = Array.isArray(DATA.projects) ? DATA.projects : [];
  var draftPreview = false;
  try {
    if (new URLSearchParams(window.location.search).get('draft') === '1') {
      var rawDraft = window.localStorage.getItem('mk-projects-draft-v1');
      if (rawDraft) {
        var draftData = JSON.parse(rawDraft);
        if (draftData && Array.isArray(draftData.projects)) {
          DATA = { projects: draftData.projects };
          PROJECTS = draftData.projects;
          draftPreview = true;
        }
      }
    }
  } catch (e) { /* ignore malformed draft */ }
  var SUPPORTED = ['ar', 'en'];
  /* The inline head script sets .motion-on by default (even if the OS asks
     for reduced motion); ?motion=0 opts out for this browser. */
  var reduceMotion = root.classList.contains('reduce-motion') ||
    (!root.classList.contains('motion-on') && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var currentLang = 'ar';

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      return (acc && acc[key] !== undefined) ? acc[key] : undefined;
    }, obj);
  }
  function t(key) {
    var value = getPath(I18N[currentLang], key);
    if (value === undefined) value = getPath(I18N.ar, key);
    return value === undefined ? key : value;
  }
  function hexToRgb(hex) {
    var match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ''));
    if (!match) return '214, 179, 106';
    return parseInt(match[1], 16) + ', ' + parseInt(match[2], 16) + ', ' + parseInt(match[3], 16);
  }
  function safeAccent(value) {
    return (/^#[0-9a-f]{6}$/i.test(String(value || ''))) ? value : '#d6b36a';
  }
  function safeHost(url) {
    try { return new URL(url).host.replace(/^www\./, ''); } catch (e) { return ''; }
  }

  /* ------------------------------------------------------------------
     Language
  ------------------------------------------------------------------ */
  function readInitialLang() {
    try {
      var query = new URLSearchParams(window.location.search).get('lang');
      if (SUPPORTED.indexOf(query) !== -1) return query;
      var stored = window.localStorage.getItem('mk-lang');
      if (SUPPORTED.indexOf(stored) !== -1) return stored;
    } catch (e) { /* ignore */ }
    return 'ar';
  }

  function syncUrl() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('lang', currentLang);
      window.history.replaceState(null, '', url.toString());
    } catch (e) { /* file:// or sandboxed context — ignore */ }
  }

  function applyStaticText() {
    $$('[data-i18n]').forEach(function (el) { el.textContent = String(t(el.getAttribute('data-i18n'))); });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = String(t(el.getAttribute('data-i18n-html'))); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', String(t(el.getAttribute('data-i18n-aria')))); });
    $$('[data-i18n-alt]').forEach(function (el) { el.setAttribute('alt', String(t(el.getAttribute('data-i18n-alt')))); });

    var meta = t('meta');
    document.title = meta.title;
    var desc = document.getElementById('metaDesc');
    if (desc) desc.setAttribute('content', meta.desc);
    var ogTitle = document.getElementById('ogTitle');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    var ogDesc = document.getElementById('ogDesc');
    if (ogDesc) ogDesc.setAttribute('content', meta.desc);

    $$('.lang__opt').forEach(function (opt) {
      var on = opt.getAttribute('data-lang') === currentLang;
      opt.classList.toggle('is-active', on);
      opt.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (body.classList.contains('menu-open')) {
      var mt = document.getElementById('menuToggle');
      if (mt) mt.setAttribute('aria-label', String(t('a11y.closeMenu')));
    }
  }

  function renderHero() {
    var hero = t('hero');
    var greet = document.getElementById('heroGreet');
    var title = document.getElementById('heroTitle');
    var photo = document.getElementById('heroPhoto');
    var caption = document.getElementById('heroCaption');
    if (!title) return;

    if (greet) greet.textContent = hero.greeting;
    title.setAttribute('aria-label', hero.words.join(' '));
    title.innerHTML = hero.words.map(function (word, i) {
      return '<span class="hero__word"><span style="--i:' + i + '">' + esc(word) + '</span></span>';
    }).join(' ');
    if (photo) photo.setAttribute('alt', hero.photoAlt);
    if (caption) caption.textContent = hero.caption;
  }

  function fitHeroTitle() {
    var title = document.getElementById('heroTitle');
    if (!title) return;
    var words = $$('.hero__word', title);
    if (!words.length) return;
    /* When motion is reduced (and not overridden), the preloader is skipped
       before the webfont is guaranteed to be ready — the JS fit would measure
       a fallback font. Let the CSS clamp sizes handle that mode instead. */
    if (reduceMotion) { title.style.fontSize = ''; return; }
    /* On phones the stacked hero uses its own CSS clamp sizes (see the
       mobile hero block in style.css), so clear any desktop measurement. */
    if (window.matchMedia('(max-width: 760px)').matches) { title.style.fontSize = ''; return; }

    var previous = title.style.fontSize;
    title.style.fontSize = '100px';
    var natural = title.getBoundingClientRect().width;
    if (!natural) { title.style.fontSize = previous; return; }

    var topLine = document.querySelector('.hero__topline');
    var gutter = topLine ? parseFloat(window.getComputedStyle(topLine).paddingLeft) || 24 : 24;
    var available = Math.min(window.innerWidth - gutter * 2, 1500);
    var twoLines = window.matchMedia('(max-width: 760px)').matches;
    /* On phones the two-line Arabic name used to fill edge-to-edge and sit
       over the portrait's face on shorter screens. Cap it by viewport width
       so it keeps breathing room above the portrait. */
    var cap = twoLines
      ? Math.min(currentLang === 'ar' ? 196 : 132, window.innerWidth * 0.28)
      : (currentLang === 'ar' ? 290 : 310);
    var target = Math.min((available / natural) * 100, cap);
    title.style.fontSize = target.toFixed(2) + 'px';
  }

  function renderTicker() {
    var track = document.getElementById('tickerTrack');
    if (!track) return;
    var items = t('ticker');
    if (!Array.isArray(items)) return;
    var one = items.map(function (label) {
      return '<span class="ticker__item"><span class="ticker__text">' + esc(label) + '</span><span class="ticker__star" aria-hidden="true">✦</span></span>';
    }).join('');
    track.innerHTML = one + one;
  }

  function renderProjects() {
    var showcase = document.getElementById('showcase');
    if (!showcase) return;
    var dict = I18N[currentLang];
    var total = PROJECTS.length;

    showcase.innerHTML = PROJECTS.map(function (p, i) {
      var accent = safeAccent(p.accent);
      var rgb = hexToRgb(accent);
      var title = (p.title && (p.title[currentLang] || p.title.ar)) || '';
      var kicker = (p.kicker && (p.kicker[currentLang] || p.kicker.ar)) || '';
      var tagline = (p.tagline && (p.tagline[currentLang] || p.tagline.ar)) || '';
      var bodyText = (p.body && (p.body[currentLang] || p.body.ar)) || '';
      var featureData = (p.features && (p.features[currentLang] || p.features.ar)) || [];
      var features = Array.isArray(featureData) ? featureData : [];
      var stack = Array.isArray(p.stack) ? p.stack : [];
      var year = p.year || '';
      var live = (p.links && p.links.live) || '';
      var github = (p.links && p.links.github) || '';
      var cover = p.cover || '';
      var second = p.second || '';
      var label = t('work.featuresLabel');
      var stackLabel = t('work.stackLabel');
      var coverAlt = title + (tagline ? ' — ' + tagline : '');
      var urlLabel = live ? (safeHost(live) || live) : (p.id || '');

      var featureHtml = features.map(function (f) {
        return '<li><span class="slide__tick" aria-hidden="true">✦</span><span>' + esc(f) + '</span></li>';
      }).join('');
      var stackHtml = stack.map(function (item) { return '<li class="chip">' + esc(item) + '</li>'; }).join('');

      var actions = '';
      if (live) {
        actions += '<a class="btn btn--accent" href="' + esc(live) + '" target="_blank" rel="noopener">' +
          '<span>' + esc(t('work.live')) + '</span><span class="btn__arr" aria-hidden="true">↗</span></a>';
      }
      if (github) {
        actions += '<a class="btn ' + (live ? 'btn--ghost' : 'btn--accent') + '" href="' + esc(github) + '" target="_blank" rel="noopener">' +
          '<span>' + esc(t('work.source')) + '</span><span class="btn__arr" aria-hidden="true">↗</span></a>';
      }

      var coverHtml = cover ? '<img src="' + esc(cover) + '" alt="' + esc(coverAlt) + '" loading="lazy" decoding="async">' : '';
      var secondHtml = second ? '<div class="shot shot--back" aria-hidden="true"><img src="' + esc(second) + '" alt="" loading="lazy" decoding="async"></div>' : '';

      return '<div class="slide-wrap">' +
        '<article class="slide" data-slide="' + i + '" style="--accent:' + accent + '; --accent-rgb:' + rgb + ';" aria-labelledby="slide-title-' + i + '">' +
          '<div class="slide__bg" aria-hidden="true">' +
            '<span class="slide__ghost">' + pad2(i + 1) + '</span>' +
            '<span class="slide__glow"></span>' +
            '<span class="slide__line"></span>' +
          '</div>' +
          '<div class="slide__inner wrap">' +
            '<div class="slide__copy">' +
              '<div class="slide__meta">' +
                '<span class="slide__index">' + pad2(i + 1) + '</span>' +
                '<span class="slide__kicker">' + esc(kicker) + '</span>' +
                '<span class="slide__year">' + esc(year) + '</span>' +
              '</div>' +
              '<h2 class="slide__title" id="slide-title-' + i + '">' + esc(title) + '</h2>' +
              '<p class="slide__tagline">' + esc(tagline) + '</p>' +
              '<p class="slide__body">' + esc(bodyText) + '</p>' +
              '<div class="slide__features">' +
                '<p class="slide__label">' + esc(label) + '</p>' +
                '<ul class="slide__list">' + featureHtml + '</ul>' +
              '</div>' +
              '<div class="slide__stack" aria-label="' + esc(stackLabel) + '">' + stackHtml + '</div>' +
              '<div class="slide__links">' + actions + '</div>' +
            '</div>' +
            '<div class="slide__visual">' +
              '<div class="shot shot--main">' +
                '<div class="shot__bar">' +
                  '<span class="shot__dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
                  '<span class="shot__url">' + esc(urlLabel) + '</span>' +
                  (live ? '<span class="shot__badge">LIVE</span>' : '') +
                '</div>' +
                coverHtml +
              '</div>' +
              secondHtml +
            '</div>' +
          '</div>' +
          '<div class="slide__foot wrap" aria-hidden="true"><span>' + pad2(i + 1) + '</span><span class="slide__foot-line"></span><span>' + pad2(total) + '</span></div>' +
        '</article>' +
      '</div>';
    }).join('');

    slides = $$('.slide', showcase);
    var count = document.getElementById('workCount');
    if (count) count.textContent = pad2(total) + ' / ' + pad2(total);
    updateSlides();
  }

  function renderServices() {
    var list = document.getElementById('servicesList');
    if (!list) return;
    var items = t('services.items');
    if (!Array.isArray(items)) return;
    var quote = t('services.quote');
    list.innerHTML = items.map(function (item, i) {
      var includes = Array.isArray(item.includes) ? item.includes : [];
      return '<article class="service" data-reveal style="--i:' + i + '">' +
        '<span class="service__num mono">' + pad2(i + 1) + '</span>' +
        '<div class="service__main">' +
          '<h3 class="service__title">' + esc(item.title) + '</h3>' +
          '<p class="service__text">' + esc(item.text) + '</p>' +
          '<ul class="service__includes">' + includes.map(function (inc) { return '<li>' + esc(inc) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
        '<div class="service__side"><span class="service__quote">' + esc(quote) + '</span></div>' +
      '</article>';
    }).join('');
    observeReveals();
  }

  function renderAbout() {
    var stats = document.getElementById('aboutStats');
    var stack = document.getElementById('aboutStack');
    var statItems = t('about.stats');
    var stackItems = t('about.stack');
    if (stats && Array.isArray(statItems)) {
      stats.innerHTML = statItems.map(function (item) {
        return '<div class="about__stat"><span class="about__stat-value">' + esc(item.value) + '</span><span class="about__stat-label">' + esc(item.label) + '</span></div>';
      }).join('');
    }
    if (stack && Array.isArray(stackItems)) {
      stack.innerHTML = stackItems.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    }
  }

  function renderContactLink() {
    var wa = document.getElementById('waLink');
    if (!wa) return;
    var message = t('contact.waMessage');
    wa.setAttribute('href', 'https://wa.me/201141751758?text=' + encodeURIComponent(message));
  }

  /* ------------------------------------------------------------------
     Scroll reveal
  ------------------------------------------------------------------ */
  var revealObserver = null;

  function setupRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      $$('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.04 });
  }

  function observeReveals() {
    if (!revealObserver) return;
    $$('[data-reveal]:not(.in)').forEach(function (el) { revealObserver.observe(el); });
  }

  function markAutoReveals() {
    var selectors = [
      '.work__top', '.work__title', '.work__bottom', '.work__outro',
      '.services__head > *', '.services__foot > *',
      '.about__body > *',
      '.contact__inner > *'
    ];
    selectors.forEach(function (sel) {
      $$(sel).forEach(function (el) {
        if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
      });
    });
  }

  /* ------------------------------------------------------------------
     Slides / scroll driven state
  ------------------------------------------------------------------ */
  var slides = [];
  var showcase = document.getElementById('showcase');

  function updateSlides() {
    if (!slides.length) return;
    var viewport = window.innerHeight || 800;
    var sticky = window.matchMedia('(min-width: 901px)').matches && !reduceMotion;
    var activeIndex = -1;

    slides.forEach(function (slide, i) {
      if (slide.getBoundingClientRect().top <= viewport * 0.52) activeIndex = i;
    });
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === activeIndex);
    });

    if (sticky && showcase) {
      var showTop = showcase.getBoundingClientRect().top + window.scrollY;
      var slideHeight = slides[0].offsetHeight || viewport;
      var step = (slides[0].parentElement && slides[0].parentElement.offsetHeight) || (slideHeight + viewport * 0.6);
      var hold = Math.max(0, step - slideHeight);
      slides.forEach(function (slide, i) {
        var start = showTop + i * step;
        var progress = (window.scrollY - (start + hold)) / slideHeight;
        progress = Math.max(0, Math.min(1, progress));
        slide.style.setProperty('--p', progress.toFixed(4));
      });
    } else {
      slides.forEach(function (slide) { slide.style.removeProperty('--p'); });
    }
  }

  /* ------------------------------------------------------------------
     Header, progress bar, active nav
  ------------------------------------------------------------------ */
  var header = document.getElementById('siteHeader');
  var progressBar = document.getElementById('progressBar');
  var navLinks = $$('.nav__link');
  var navSections = ['work', 'services', 'about', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function updateScrollUi() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }

    var current = '';
    var threshold = window.innerHeight * 0.42;
    navSections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= threshold) current = section.id;
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href === '#' + current) {
        link.classList.add('is-current');
        link.setAttribute('aria-current', 'location');
      } else {
        link.classList.remove('is-current');
        link.removeAttribute('aria-current');
      }
    });

    updateSlides();
  }

  var scrollTicking = false;
  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateScrollUi();
    });
  }

  /* ------------------------------------------------------------------
     Hero pointer parallax (subtle, fine pointers only)
  ------------------------------------------------------------------ */
  function initHeroParallax() {
    var hero = document.getElementById('home');
    if (!hero || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var targetX = 0, targetY = 0, curX = 0, curY = 0, raf = 0;

    function animate() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      hero.style.setProperty('--hx', curX.toFixed(2) + 'px');
      hero.style.setProperty('--hy', curY.toFixed(2) + 'px');
      if (Math.abs(targetX - curX) > 0.12 || Math.abs(targetY - curY) > 0.12) {
        raf = window.requestAnimationFrame(animate);
      } else {
        raf = 0;
      }
    }

    hero.addEventListener('pointermove', function (event) {
      var rect = hero.getBoundingClientRect();
      var nx = (event.clientX - rect.left) / rect.width - 0.5;
      var ny = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = nx * 24;
      targetY = ny * 16;
      if (!raf && !reduceMotion) raf = window.requestAnimationFrame(animate);
    });
    hero.addEventListener('pointerleave', function () {
      targetX = 0;
      targetY = 0;
      if (!raf && !reduceMotion) raf = window.requestAnimationFrame(animate);
    });
  }

  /* ------------------------------------------------------------------
     Custom cursor (additive only — native cursor is never hidden)
  ------------------------------------------------------------------ */
  function initCursor() {
    var cursor = document.getElementById('cursor');
    if (!cursor || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    function tick() {
      cx += (x - cx) * 0.28;
      cy += (y - cy) * 0.28;
      cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) translate(-50%,-50%)';
      if (Math.abs(x - cx) > 0.2 || Math.abs(y - cy) > 0.2) raf = window.requestAnimationFrame(tick);
      else raf = 0;
    }
    window.addEventListener('pointermove', function (event) {
      x = event.clientX;
      y = event.clientY;
      cursor.classList.add('is-on');
      var hovering = event.target && event.target.closest ? event.target.closest('a, button, .service, .shot') : null;
      cursor.classList.toggle('is-hover', Boolean(hovering));
      if (!raf) raf = window.requestAnimationFrame(tick);
    });
    document.addEventListener('pointerleave', function () { cursor.classList.remove('is-on'); });
    window.addEventListener('blur', function () { cursor.classList.remove('is-on'); });
  }

  /* ------------------------------------------------------------------
     Mobile menu
  ------------------------------------------------------------------ */
  var menuOpen = false;
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function setMenu(open) {
    menuOpen = open;
    body.classList.toggle('menu-open', open);
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', String(t(open ? 'a11y.closeMenu' : 'a11y.openMenu')));
    }
    if (mobileMenu) {
      if (open) mobileMenu.removeAttribute('inert');
      else mobileMenu.setAttribute('inert', '');
    }
    if (open) {
      window.setTimeout(function () {
        var first = mobileMenu ? mobileMenu.querySelector('a') : null;
        if (first) first.focus({ preventScroll: true });
      }, 120);
    }
  }

  function initMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.addEventListener('click', function () { setMenu(!menuOpen); });
    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuOpen) {
        setMenu(false);
        if (menuToggle) menuToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && menuOpen) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------
     Copy phone / toast
  ------------------------------------------------------------------ */
  var toastTimer = 0;
  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2300);
  }

  function legacyCopy(text) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch (e) { return false; }
  }

  function initCopy() {
    var button = document.getElementById('copyPhone');
    var label = document.getElementById('copyPhoneLabel');
    if (!button) return;
    button.addEventListener('click', function () {
      var text = '01141751758';
      var done = function (ok) {
        if (!ok) { legacyCopy(text); }
        if (label) label.textContent = String(t('contact.copied'));
        showToast(String(t('toast.copied')));
        window.setTimeout(function () {
          if (label) label.textContent = String(t('contact.copy'));
        }, 2300);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(legacyCopy(text)); });
      } else {
        done(legacyCopy(text));
      }
    });
  }

  /* ------------------------------------------------------------------
     Language switch
  ------------------------------------------------------------------ */
  function setLanguage(next) {
    if (SUPPORTED.indexOf(next) === -1) next = 'ar';
    currentLang = next;
    root.setAttribute('lang', currentLang);
    root.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');

    try { window.localStorage.setItem('mk-lang', currentLang); } catch (e) { /* ignore */ }
    syncUrl();

    applyStaticText();
    renderHero();
    renderTicker();
    renderProjects();
    renderServices();
    renderAbout();
    renderContactLink();

    fitHeroTitle();
    observeReveals();
    updateScrollUi();
  }

  /* ------------------------------------------------------------------
     Preloader
  ------------------------------------------------------------------ */
  var preloaderFinished = false;

  function startPreloader() {
    var preloader = document.getElementById('preloader');
    var number = document.getElementById('preloadNum');
    var bar = document.getElementById('preloadBar');

    function finish() {
      if (preloaderFinished) return;
      preloaderFinished = true;
      if (number) number.textContent = '100';
      if (bar) bar.style.width = '100%';
      body.classList.remove('is-loading');
      body.classList.add('is-ready');
      if (preloader) {
        preloader.classList.add('is-done');
        window.setTimeout(function () {
          if (preloader) preloader.style.display = 'none';
        }, 1100);
      }
      updateScrollUi();
    }

    if (!preloader || reduceMotion) { finish(); return; }

    var begun = false;
    function begin() {
      if (begun) return;
      begun = true;
      var start = performance.now();
      var duration = 820;
      function step(now) {
        var p = Math.min(1, (now - start) / duration);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = Math.round(eased * 100);
        if (number) number.textContent = value < 100 ? pad2(value) : '100';
        if (bar) bar.style.width = (eased * 100).toFixed(1) + '%';
        if (p < 1) window.requestAnimationFrame(step);
        else finish();
      }
      window.requestAnimationFrame(step);
    }

    Promise.race([
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
      new Promise(function (resolve) { window.setTimeout(resolve, 700); })
    ]).then(begin);
    window.setTimeout(begin, 1500);
    window.setTimeout(finish, 3600);
  }

  /* ------------------------------------------------------------------
     Site-managed projects (Vercel Blob API, GitHub stays optional)
  ------------------------------------------------------------------ */
  var API_BASE = '';
  try {
    if (window.location.hostname === 'mk1916844-debug.github.io') {
      API_BASE = 'https://portfolio-seven-psi-fr7olqog51.vercel.app';
    }
  } catch (e) { /* ignore */ }

  function hydrateProjectsFromSite() {
    if (draftPreview || !window.fetch) return;
    window.fetch(API_BASE + '/api/projects', { cache: 'no-store', headers: { 'Accept': 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.projects) || !data.projects.length) return;
        var next = JSON.stringify(data.projects);
        if (next === JSON.stringify(PROJECTS)) return;
        PROJECTS = data.projects;
        DATA = { projects: PROJECTS, updatedAt: data.updatedAt || '' };
        renderProjects();
        updateScrollUi();
        try { window.dispatchEvent(new CustomEvent('mk:projects-updated')); } catch (err) { /* ignore */ }
      })
      .catch(function () { /* static data/projects.js stays as the fallback */ });
  }

  /* ------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------ */
  function init() {
    setupRevealObserver();
    markAutoReveals();

    currentLang = readInitialLang();
    setLanguage(currentLang);

    if (draftPreview) {
      body.classList.add('is-draft-preview');
      var draftBadge = document.createElement('div');
      draftBadge.className = 'draft-badge';
      draftBadge.textContent = 'معاينة مسودة محلية — غير منشورة';
      body.appendChild(draftBadge);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { fitHeroTitle(); });
    }

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', function () {
      window.requestAnimationFrame(function () {
        fitHeroTitle();
        updateSlides();
        updateScrollUi();
      });
    });

    initMenu();
    initCopy();
    initHeroParallax();
    initCursor();

    var langToggle = document.getElementById('langToggle');
    if (langToggle) {
      langToggle.addEventListener('click', function () {
        setLanguage(currentLang === 'ar' ? 'en' : 'ar');
      });
    }

    hydrateProjectsFromSite();
    startPreloader();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
