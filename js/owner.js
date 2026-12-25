/* ==================================================================
   MK Portfolio — OWNER ACCESS
   There is NO visible admin button anywhere on the website.

   How the owner gets in (hidden from normal visitors):
     • click the MK logo 5 times quickly → enter the owner code
     • press  Alt + Shift + O             → enter the owner code
     • open  ?owner=1                     → enter the owner code
     • open  ?owner=<the owner code>       (one-click secret link)

   A correct code goes straight to the private admin.html page.
   Nothing is stored in localStorage, so no UI or reminder is left behind.

   NOTE: this is only a hidden entry point, not server-side security.
   Publishing is protected by the GitHub token stored in admin.html.
================================================================== */
(function () {
  'use strict';

  var CODE_SHA256 = '4725b4cae5200b697575eedbb434f8e6fd86553ac5e3575b10a12b33b80e17b2';
  var CODE_FNV = '077b7379';
  var ROOT = document.documentElement;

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

  function showToast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () { el.classList.remove('is-visible'); }, 2400);
  }

  function goAdmin(code) {
    try { window.sessionStorage.setItem('mk-owner-code', String(code == null ? '' : code).trim()); } catch (e) { /* ignore */ }
    window.location.href = 'admin.html';
  }

  function promptOwner() {
    var value = window.prompt(ROOT.lang === 'ar'
      ? 'اكتب رمز المالك لفتح لوحة التحكم:'
      : 'Enter the owner code to open the studio:');
    if (value == null) return;
    verifyCode(value).then(function (ok) {
      if (ok) goAdmin(value);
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
      if (ok) goAdmin(value);
      else showToast(ROOT.lang === 'ar' ? 'رمز المالك غير صحيح' : 'Incorrect owner code');
    });
  }

  function initBrandTap() {
    var brand = document.querySelector('.brand');
    if (!brand) return;
    var clicks = 0;
    var timer = 0;
    brand.addEventListener('click', function (event) {
      clicks += 1;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { clicks = 0; }, 2400);
      if (clicks >= 2) event.preventDefault();
      if (clicks >= 5) {
        clicks = 0;
        window.clearTimeout(timer);
        promptOwner();
      }
    });
  }

  function init() {
    handleOwnerParam();
    initBrandTap();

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
