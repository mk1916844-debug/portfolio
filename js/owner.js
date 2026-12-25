/* ==================================================================
   MK Portfolio — OWNER MODE
   A tiny private layer for the site owner only.

   Unlock (on this browser only):
     • open the site with  ?owner=1  → enter the owner code, or
     • open the site with  ?owner=<the owner code>  (removed from URL after use), or
     • click the MK logo 5 times quickly → enter the owner code.
   Once unlocked, a small "＋ Add project" chip appears in the header
   and links straight to the private admin.html page.

   NOTE: this is a UI-visibility gate, not server-side security.
   The write permission itself is protected by the GitHub token in admin.html.
================================================================== */
(function () {
  'use strict';

  var STORE_KEY = 'mk-owner-mode-v1';
  var CODE_SHA256 = '4725b4cae5200b697575eedbb434f8e6fd86553ac5e3575b10a12b33b80e17b2';
  var CODE_FNV = '077b7379';
  var ROOT = document.documentElement;
  var toolsWrap = null;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }

  function normalize(value) {
    return 'MK_PORTFOLIO::' + String(value == null ? '' : value).trim().toUpperCase();
  }

  function fnv1a(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function verifyCode(input) {
    var text = normalize(input);
    if (fnv1a(text) === CODE_FNV) return Promise.resolve(true);
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
          .then(function (buf) { return hex(buf) === CODE_SHA256; })
          .catch(function () { return false; });
      }
    } catch (e) { /* fall through */ }
    return Promise.resolve(false);
  }

  function isUnlocked() {
    try {
      if (window.localStorage.getItem(STORE_KEY) === '1') return true;
      /* If the admin page has stored a GitHub token on this origin, this is
         clearly the owner's browser → show the shortcut automatically. */
      if (window.localStorage.getItem('mk-gh-token-v1') || window.sessionStorage.getItem('mk-gh-token-v1')) return true;
    } catch (e) { /* storage blocked */ }
    return false;
  }

  function showToast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  function labelText() {
    return ROOT.lang === 'ar' ? 'إضافة عمل' : 'Add project';
  }

  function updateLabels() {
    if (!toolsWrap) return;
    var chip = toolsWrap.querySelector('.owner-chip');
    var label = toolsWrap.querySelector('.owner-chip__label');
    var lock = toolsWrap.querySelector('.owner-lock');
    if (label) label.textContent = labelText();
    if (chip) {
      chip.setAttribute('title', ROOT.lang === 'ar' ? 'وضع المالك — إضافة أو تعديل الأعمال' : 'Owner mode — add or edit works');
      chip.setAttribute('aria-label', ROOT.lang === 'ar' ? 'إضافة عمل — يفتح لوحة التحكم الخاصة' : 'Add project — opens the private studio');
    }
    if (lock) lock.setAttribute('aria-label', ROOT.lang === 'ar' ? 'إخفاء وضع المالك' : 'Hide owner mode');
  }

  function mountTools() {
    if (toolsWrap || $('.owner-tools')) { updateLabels(); return; }
    var host = $('.header__tools');
    if (!host) return;

    toolsWrap = document.createElement('div');
    toolsWrap.className = 'owner-tools';

    var chip = document.createElement('a');
    chip.className = 'owner-chip';
    chip.href = 'admin.html';
    chip.target = '_blank';
    chip.rel = 'noopener';
    chip.innerHTML = '<span class="owner-chip__plus" aria-hidden="true">＋</span><span class="owner-chip__label">' + labelText() + '</span>';

    var lock = document.createElement('button');
    lock.type = 'button';
    lock.className = 'owner-lock';
    lock.innerHTML = '×';
    lock.addEventListener('click', function () {
      try { window.localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      if (toolsWrap) { toolsWrap.remove(); toolsWrap = null; }
      showToast(ROOT.lang === 'ar' ? 'تم إخفاء وضع المالك' : 'Owner mode hidden');
    });

    toolsWrap.appendChild(chip);
    toolsWrap.appendChild(lock);
    var langBtn = $('#langToggle');
    if (langBtn && langBtn.parentNode === host) host.insertBefore(toolsWrap, langBtn);
    else host.appendChild(toolsWrap);
    updateLabels();
  }

  function unlock(announce) {
    try { window.localStorage.setItem(STORE_KEY, '1'); } catch (e) { /* ignore */ }
    mountTools();
    if (announce) showToast(ROOT.lang === 'ar' ? 'تم تفعيل وضع المالك ✓' : 'Owner mode enabled ✓');
  }

  function promptOwner() {
    if (isUnlocked()) { mountTools(); return; }
    var value = window.prompt(ROOT.lang === 'ar'
      ? 'اكتب رمز المالك لإظهار زر إضافة الأعمال على هذا الجهاز:'
      : 'Enter the owner code to show the add-project button on this device:');
    if (value == null) return;
    verifyCode(value).then(function (ok) {
      if (ok) unlock(true);
      else window.alert(ROOT.lang === 'ar' ? 'الرمز غير صحيح.' : 'Incorrect code.');
    });
  }

  function stripOwnerParam() {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.has('owner')) {
        url.searchParams.delete('owner');
        window.history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
      }
    } catch (e) { /* ignore */ }
  }

  function handleOwnerParam() {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    if (!params.has('owner')) return;
    var value = params.get('owner');
    if (value === '1' || value === '') {
      stripOwnerParam();
      promptOwner();
      return;
    }
    verifyCode(value).then(function (ok) {
      stripOwnerParam();
      if (ok) unlock(true);
      else showToast(ROOT.lang === 'ar' ? 'رمز المالك غير صحيح' : 'Incorrect owner code');
    });
  }

  function initBrandTap() {
    var brand = $('.brand');
    if (!brand) return;
    var clicks = 0;
    var timer = 0;
    brand.addEventListener('click', function (event) {
      clicks += 1;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { clicks = 0; }, 2600);
      if (clicks >= 5) {
        clicks = 0;
        window.clearTimeout(timer);
        event.preventDefault();
        promptOwner();
      }
    });
  }

  function init() {
    handleOwnerParam();
    initBrandTap();

    if (isUnlocked()) mountTools();

    if ('MutationObserver' in window) {
      new MutationObserver(updateLabels).observe(ROOT, { attributes: true, attributeFilter: ['lang'] });
    }

    window.addEventListener('keydown', function (event) {
      if (event.altKey && event.shiftKey && (event.code === 'KeyO' || event.key === 'O' || event.key === 'o')) {
        event.preventDefault();
        promptOwner();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
