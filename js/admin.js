/* ==================================================================
   MK Portfolio — private studio logic
   - Direct publishing to the site (Vercel Blob API) — no GitHub needed
   - Optional GitHub import / backup with a fine-grained token
   - No build step, no dependencies.
================================================================== */
(function () {
  'use strict';

  var KEYS = {
    draft: 'mk-projects-draft-v1',
    config: 'mk-gh-config-v1',
    token: 'mk-gh-token-v1',
    remember: 'mk-gh-remember-v1'
  };
  var GH_API = 'https://api.github.com';
  var ACCENTS = ['#d6b36a', '#bf8d58', '#e3dac6', '#a9b8a4', '#c9a6b2'];
  var API_BASE = '';
  try {
    if (window.location.hostname === 'mk1916844-debug.github.io') {
      API_BASE = 'https://portfolio-seven-psi-fr7olqog51.vercel.app';
    }
  } catch (e) { /* ignore */ }
  var siteAvailable = false;

  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  var state = { projects: [], updatedAt: '' };
  var selected = 0;
  var dirty = false;
  var remote = null; /* { owner, repo, branch, path, token, sha } */

  /* ---------- env cache ---------- */
  var ui = {};

  function cacheUI() {
    ui.connectPanel = $('#connectPanel');
    ui.connectForm = $('#connectForm');
    ui.connectSummary = $('#connectSummary');
    ui.connectError = $('#connectError');
    ui.connectBtn = $('#connectBtn');
    ui.disconnectBtn = $('#disconnectBtn');
    ui.owner = $('#ghOwner');
    ui.repo = $('#ghRepo');
    ui.branch = $('#ghBranch');
    ui.path = $('#ghPath');
    ui.token = $('#ghToken');
    ui.remember = $('#rememberToken');
    ui.modePill = $('#modePill');
    ui.connectionInfo = $('#connectionInfo');
    ui.projectList = $('#projectList');
    ui.countBadge = $('#countBadge');
    ui.addProjectBtn = $('#addProjectBtn');
    ui.emptyAddBtn = $('#emptyAddBtn');
    ui.previewDraftBtn = $('#previewDraftBtn');
    ui.exportBtn = $('#exportBtn');
    ui.editorEmpty = $('#editorEmpty');
    ui.projectForm = $('#projectForm');
    ui.editIndex = $('#editIndex');
    ui.editorKicker = $('#editorKicker');
    ui.editorHeading = $('#editorHeading');
    ui.moveUpBtn = $('#moveUpBtn');
    ui.moveDownBtn = $('#moveDownBtn');
    ui.deleteProjectBtn = $('#deleteProjectBtn');
    ui.saveDraftBtn = $('#saveDraftBtn');
    ui.publishBtn = $('#publishBtn');
    ui.dirtyPill = $('#dirtyPill');
    ui.toast = $('#toast');
    ui.coverFile = $('#coverFile');
    ui.secondFile = $('#secondFile');
    ui.clearCover = $('#clearCover');
    ui.clearSecond = $('#clearSecond');
    ui.coverPreview = $('#coverPreview');
    ui.secondPreview = $('#secondPreview');
    ui.coverPath = $('#coverPath');
    ui.secondPath = $('#secondPath');
    ui.fields = {
      titleAr: $('#fTitleAr'), titleEn: $('#fTitleEn'),
      kickerAr: $('#fKickerAr'), kickerEn: $('#fKickerEn'),
      year: $('#fYear'), accent: $('#fAccent'), accentPicker: $('#fAccentPicker'),
      taglineAr: $('#fTaglineAr'), taglineEn: $('#fTaglineEn'),
      bodyAr: $('#fBodyAr'), bodyEn: $('#fBodyEn'),
      featuresAr: $('#fFeaturesAr'), featuresEn: $('#fFeaturesEn'),
      stack: $('#fStack'),
      github: $('#fGithub'), live: $('#fLive')
    };
  }

  /* ---------- helpers ---------- */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function isHex(value) { return /^#[0-9a-f]{6}$/i.test(String(value || '')); }
  function isDataUrl(value) { return /^data:image\//i.test(String(value || '')); }

  function toast(message, isError) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    ui.toast.classList.toggle('is-error', Boolean(isError));
    ui.toast.classList.add('is-visible');
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () { ui.toast.classList.remove('is-visible'); }, 3200);
  }

  function showConnectError(message) {
    if (!ui.connectError) return;
    ui.connectError.textContent = message;
    ui.connectError.hidden = !message;
  }

  /* ---------- site API (Vercel Blob — the default publishing target) ---------- */
  function getOwnerCode() {
    var code = '';
    try { code = window.sessionStorage.getItem('mk-owner-code') || ''; } catch (e) { /* ignore */ }
    code = code.trim();
    if (!code) {
      var answer = window.prompt('اكتب رمز المالك للنشر على الموقع:');
      if (answer == null) return '';
      code = answer.trim();
      if (code) { try { window.sessionStorage.setItem('mk-owner-code', code); } catch (e) { /* ignore */ } }
    }
    return code;
  }

  function apiRequest(path, options) {
    options = options || {};
    options.headers = Object.assign({ 'Accept': 'application/json' }, options.headers || {});
    return window.fetch(API_BASE + path, options).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var err = new Error((data && data.error) || ('الموقع رجّع خطأ ' + res.status));
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  function loadSiteState() {
    return apiRequest('/api/projects', { cache: 'no-store' }).then(function (data) {
      siteAvailable = true;
      if (!data || !Array.isArray(data.projects) || !data.projects.length) { updateConnectionUI(); return false; }
      if (dirty) return false;
      state = { projects: data.projects.map(normalizeProject), updatedAt: String(data.updatedAt || '') };
      selected = 0;
      renderSidebar();
      renderEditor();
      updateConnectionUI();
      return true;
    }).catch(function () { siteAvailable = false; updateConnectionUI(); return false; });
  }

  function bilingual(value) {
    if (value && typeof value === 'object') {
      return { ar: String(value.ar != null ? value.ar : (value.en || '')), en: String(value.en != null ? value.en : (value.ar || '')) };
    }
    var text = value == null ? '' : String(value);
    return { ar: text, en: text };
  }

  function normalizeProject(p) {
    p = (p && typeof p === 'object') ? p : {};
    var features = (p.features && typeof p.features === 'object') ? p.features : { ar: [], en: [] };
    return {
      id: String(p.id || ('project-' + Math.random().toString(36).slice(2, 9))),
      accent: isHex(p.accent) ? String(p.accent).toLowerCase() : '#d6b36a',
      year: String(p.year || ''),
      title: bilingual(p.title),
      kicker: bilingual(p.kicker),
      tagline: bilingual(p.tagline),
      body: bilingual(p.body),
      features: {
        ar: Array.isArray(features.ar) ? features.ar.map(String) : [],
        en: Array.isArray(features.en) ? features.en.map(String) : []
      },
      stack: Array.isArray(p.stack) ? p.stack.map(String) : [],
      links: {
        github: String((p.links && p.links.github) || ''),
        live: String((p.links && p.links.live) || '')
      },
      cover: String(p.cover || ''),
      second: String(p.second || '')
    };
  }

  function splitLines(value) {
    return String(value || '').split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
  }
  function parseStack(value) {
    return String(value || '').split(/[،,]/).map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function slugify(value) {
    return String(value || 'project').toLowerCase().trim()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42) || 'project';
  }

  /* ---------- persistence: local ---------- */
  function readDraft() {
    try {
      var raw = window.localStorage.getItem(KEYS.draft);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.projects)) return null;
      return parsed;
    } catch (e) { return null; }
  }

  function saveDraft(silent) {
    syncFormToProject();
    var payload = { updatedAt: new Date().toISOString(), projects: state.projects };
    try {
      window.localStorage.setItem(KEYS.draft, JSON.stringify(payload));
      state.updatedAt = payload.updatedAt;
      setDirty(false);
      if (!silent) toast('تم حفظ المسودة على الجهاز ✓');
      return true;
    } catch (e) {
      toast('تعذّر الحفظ المحلي (المساحة ممتلئة). قلّل حجم الصور أو انشر على الموقع.', true);
      return false;
    }
  }

  /* ---------- persistence: connection config + token ---------- */
  function readConfig() {
    try { return JSON.parse(window.localStorage.getItem(KEYS.config) || 'null'); }
    catch (e) { return null; }
  }
  function storedToken() {
    try { return window.sessionStorage.getItem(KEYS.token) || window.localStorage.getItem(KEYS.token) || ''; }
    catch (e) { return ''; }
  }
  function storeCredentials(cfg) {
    try {
      window.localStorage.setItem(KEYS.config, JSON.stringify({
        owner: cfg.owner, repo: cfg.repo, branch: cfg.branch, path: cfg.path
      }));
      window.localStorage.setItem(KEYS.remember, cfg.remember ? '1' : '0');
      window.sessionStorage.setItem(KEYS.token, cfg.token);
      if (cfg.remember) window.localStorage.setItem(KEYS.token, cfg.token);
      else window.localStorage.removeItem(KEYS.token);
    } catch (e) { /* ignore storage errors */ }
  }
  function clearCredentials() {
    try {
      window.localStorage.removeItem(KEYS.token);
      window.sessionStorage.removeItem(KEYS.token);
      window.localStorage.removeItem(KEYS.remember);
    } catch (e) { /* ignore */ }
  }

  /* ---------- form <-> state ---------- */
  function populateForm() {
    var p = state.projects[selected];
    if (!p) return;
    var f = ui.fields;
    f.titleAr.value = p.title.ar;
    f.titleEn.value = p.title.en;
    f.kickerAr.value = p.kicker.ar;
    f.kickerEn.value = p.kicker.en;
    f.year.value = p.year;
    f.accent.value = p.accent;
    if (isHex(p.accent)) f.accentPicker.value = p.accent;
    f.taglineAr.value = p.tagline.ar;
    f.taglineEn.value = p.tagline.en;
    f.bodyAr.value = p.body.ar;
    f.bodyEn.value = p.body.en;
    f.featuresAr.value = p.features.ar.join('\n');
    f.featuresEn.value = p.features.en.join('\n');
    f.stack.value = p.stack.join(', ');
    f.github.value = p.links.github;
    f.live.value = p.links.live;
    ui.editIndex.value = String(selected);
    ui.editorKicker.textContent = 'مشروع ' + pad2(selected + 1) + ' / ' + pad2(state.projects.length);
    ui.editorHeading.textContent = p.title.ar || p.title.en || 'مشروع بدون عنوان';
    ui.moveUpBtn.disabled = selected <= 0;
    ui.moveDownBtn.disabled = selected >= state.projects.length - 1;
    renderImagePreview('cover', p.cover);
    renderImagePreview('second', p.second);
  }

  function syncFormToProject() {
    var p = state.projects[selected];
    if (!p) return;
    var f = ui.fields;
    var accent = f.accent.value.trim().toLowerCase();
    p.title = { ar: f.titleAr.value.trim(), en: f.titleEn.value.trim() };
    p.kicker = { ar: f.kickerAr.value.trim(), en: f.kickerEn.value.trim() };
    p.year = f.year.value.trim();
    p.accent = isHex(accent) ? accent : '#d6b36a';
    if (isHex(accent)) f.accentPicker.value = accent;
    p.tagline = { ar: f.taglineAr.value.trim(), en: f.taglineEn.value.trim() };
    p.body = { ar: f.bodyAr.value.trim(), en: f.bodyEn.value.trim() };
    p.features = { ar: splitLines(f.featuresAr.value), en: splitLines(f.featuresEn.value) };
    p.stack = parseStack(f.stack.value);
    p.links = { github: f.github.value.trim(), live: f.live.value.trim() };
  }

  function refreshSidebarText() {
    var p = state.projects[selected];
    if (!p) return;
    var btn = ui.projectList.querySelector('.plist__btn[data-index="' + selected + '"]');
    if (btn) {
      var titleEl = btn.querySelector('.plist__title');
      var metaEl = btn.querySelector('.plist__meta');
      if (titleEl) titleEl.textContent = p.title.ar || p.title.en || 'بدون عنوان';
      if (metaEl) metaEl.textContent = p.title.en || p.kicker.en || p.id;
    }
    ui.editorHeading.textContent = p.title.ar || p.title.en || 'مشروع بدون عنوان';
  }

  function setDirty(value) {
    dirty = Boolean(value);
    if (ui.dirtyPill) {
      ui.dirtyPill.textContent = dirty ? 'تعديلات غير محفوظة' : (remote ? 'متصل — جاهز للنشر' : 'محفوظ');
      ui.dirtyPill.classList.toggle('is-dirty', dirty);
    }
  }

  function onFormInput(event) {
    if (!state.projects[selected]) return;
    syncFormToProject();
    refreshSidebarText();
    setDirty(true);
  }

  /* ---------- images ---------- */
  function renderImagePreview(kind, src) {
    var preview = kind === 'cover' ? ui.coverPreview : ui.secondPreview;
    var pathEl = kind === 'cover' ? ui.coverPath : ui.secondPath;
    if (!preview) return;
    if (src) {
      preview.innerHTML = '<img src="' + esc(src) + '" alt="">';
      if (isDataUrl(src)) {
        var kb = Math.round((src.length * 0.75) / 1024);
        if (pathEl) pathEl.textContent = 'صورة جديدة (≈ ' + kb + ' KB) — هتترفع عند النشر';
      } else if (pathEl) {
        pathEl.textContent = src;
      }
    } else {
      preview.innerHTML = '<span>لا توجد صورة</span>';
      if (pathEl) pathEl.textContent = '';
    }
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('اختر ملف صورة صالح')); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 1600;
        var scale = Math.min(1, max / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        var out = canvas.toDataURL('image/webp', 0.84);
        if (!/^data:image\/webp/.test(out)) out = canvas.toDataURL('image/jpeg', 0.84);
        resolve(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('تعذّر قراءة الصورة')); };
      img.src = url;
    });
  }

  function onImagePicked(kind, file) {
    var p = state.projects[selected];
    if (!p || !file) return;
    compressImage(file).then(function (dataUrl) {
      p[kind] = dataUrl;
      renderImagePreview(kind, dataUrl);
      renderSidebar();
      setDirty(true);
      toast('تم تجهيز الصورة ✓');
    }).catch(function (err) { toast(err.message || 'تعذّر تجهيز الصورة', true); });
  }

  /* ---------- rendering ---------- */
  function renderSidebar() {
    if (!ui.projectList) return;
    ui.countBadge.textContent = String(state.projects.length);
    if (!state.projects.length) {
      ui.projectList.innerHTML = '<li class="side-status">مفيش مشاريع لسه — اضغط «+ مشروع جديد».</li>';
      return;
    }
    ui.projectList.innerHTML = state.projects.map(function (p, i) {
      var thumb = p.cover
        ? '<img src="' + esc(p.cover) + '" alt="">'
        : '<span>' + pad2(i + 1) + '</span>';
      return '<li>' +
        '<button type="button" class="plist__btn' + (i === selected ? ' is-active' : '') + '" data-index="' + i + '">' +
          '<span class="plist__thumb">' + thumb + '</span>' +
          '<span class="plist__text">' +
            '<span class="plist__title">' + esc(p.title.ar || p.title.en || 'بدون عنوان') + '</span>' +
            '<span class="plist__meta">' + esc(p.title.en || p.kicker.en || p.id) + '</span>' +
          '</span>' +
        '</button>' +
      '</li>';
    }).join('');
  }

  function renderEditor() {
    var has = state.projects.length > 0;
    ui.editorEmpty.hidden = has;
    ui.projectForm.hidden = !has;
    if (!has) {
      selected = 0;
      return;
    }
    if (selected < 0 || selected >= state.projects.length) selected = 0;
    populateForm();
  }

  function selectProject(index) {
    syncFormToProject();
    selected = index;
    renderSidebar();
    renderEditor();
    if (window.matchMedia('(max-width: 820px)').matches) {
      ui.projectForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function updateConnectionUI() {
    var connected = Boolean(remote);
    ui.modePill.textContent = connected ? 'متصل — GitHub' : (siteAvailable ? 'متصل بالموقع' : 'وضع محلي');
    ui.modePill.classList.toggle('is-connected', connected || siteAvailable);
    ui.disconnectBtn.hidden = !connected;
    if (connected) {
      ui.connectSummary.textContent = 'متصل بـ ' + remote.owner + '/' + remote.repo + ' · ' + remote.branch + ' (استيراد / نسخة احتياطية)';
      ui.connectionInfo.innerHTML = 'متصل بـ GitHub للاستيراد. زر «نشر على الموقع» هيرفع التعديلات على الموقع مباشرة.';
      ui.connectionInfo.classList.add('is-connected');
    } else {
      ui.connectSummary.textContent = siteAvailable ? 'متصل بالموقع — GitHub اختياري' : 'وضع محلي — GitHub اختياري';
      ui.connectionInfo.textContent = 'النشر بيتم من زر «نشر على الموقع» — مش محتاج GitHub. GitHub اختياري للاستيراد أو النسخة الاحتياطية.';
      ui.connectionInfo.classList.remove('is-connected');
    }
    setDirty(dirty);
  }

  /* ---------- GitHub API ---------- */
  function ghHeaders(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token,
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  function encPath(path) {
    return String(path || '').split('/').map(encodeURIComponent).join('/');
  }

  function ghErrorText(status, payload) {
    var msg = payload && payload.message ? payload.message : '';
    if (status === 401) return 'الرمز غير صحيح أو منتهي. اعمل رمز جديد وحاول تاني.';
    if (status === 403) return 'الرمز مالوش صلاحية كفاية (لازم Contents: Read and write) أو تم تجاوز حد الطلبات. ' + (msg ? '(' + msg + ')' : '');
    if (status === 404) return 'مش لاقيت المستودع أو الملف. راجع اسم المستودع والفرع ومسار data/projects.js، وتأكد إن الرمز عنده صلاحية على المستودع.';
    if (status === 409 || status === 422) return 'الملف اتعدل من مكان تاني أو فيه تعارض. اضغط «اتصال» تاني علشان تجيب أحدث نسخة. ' + (msg ? '(' + msg + ')' : '');
    return 'GitHub رجّع خطأ ' + status + (msg ? ': ' + msg : '');
  }

  function ghRequest(cfg, method, apiPath, body) {
    var url = GH_API + '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + '/' + apiPath;
    return window.fetch(url, {
      method: method,
      headers: Object.assign(ghHeaders(cfg.token), body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var err = new Error(ghErrorText(res.status, data));
          err.status = res.status;
          err.raw = data;
          throw err;
        }
        return data;
      });
    });
  }

  function decodeBase64(content) {
    var clean = String(content || '').replace(/\s/g, '');
    var binary = window.atob(clean);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function encodeBase64(text) {
    var bytes = new TextEncoder().encode(text);
    var binary = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return window.btoa(binary);
  }

  function parseProjectsFile(text) {
    try {
      var direct = JSON.parse(text);
      if (direct && Array.isArray(direct.projects)) return direct;
    } catch (e) { /* not plain JSON */ }
    try {
      /* Locate the object AFTER the window.MK_DATA assignment — the file
         header comment itself contains an example object in braces. */
      var anchor = text.indexOf('window.MK_DATA');
      var start = text.indexOf('{', anchor === -1 ? 0 : anchor);
      var end = text.lastIndexOf('}');
      if (start !== -1 && end > start) {
        var parsed = JSON.parse(text.slice(start, end + 1));
        if (parsed && Array.isArray(parsed.projects)) return parsed;
      }
    } catch (e) { /* fall through */ }
    throw new Error('ملف projects.js مش بالصيغة المتوقعة (window.MK_DATA).');
  }

  function buildProjectsFile() {
    var payload = { updatedAt: new Date().toISOString(), projects: state.projects };
    return [
      '/* ------------------------------------------------------------------',
      '   MK Portfolio — project data (the single source of truth).',
      '   Edited with the private studio (admin.html).',
      '------------------------------------------------------------------- */',
      'window.MK_DATA = ' + JSON.stringify(payload, null, 2) + ';',
      ''
    ].join('\n');
  }

  function contentsPath(cfg) {
    return 'contents/' + encPath(cfg.path) + '?ref=' + encodeURIComponent(cfg.branch);
  }

  function connectWithConfig(cfg, opts) {
    opts = opts || {};
    var prevRemote = remote;
    remote = {
      owner: cfg.owner, repo: cfg.repo, branch: cfg.branch, path: cfg.path,
      token: cfg.token, sha: null
    };
    ui.connectBtn.disabled = true;
    ui.connectBtn.classList.add('is-busy');
    ui.connectBtn.textContent = 'جارٍ الاتصال...';
    showConnectError('');

    return ghRequest(remote, 'GET', contentsPath(remote)).then(function (file) {
      if (!file || !file.content) throw new Error('الملف فاضي أو GitHub مبعتش محتواه.');
      var text = decodeBase64(file.content);
      var data = parseProjectsFile(text);
      state = { projects: data.projects.map(normalizeProject), updatedAt: String(data.updatedAt || '') };
      selected = 0;
      remote.sha = file.sha;
      setDirty(false);
      storeCredentials({
        owner: remote.owner, repo: remote.repo, branch: remote.branch, path: remote.path,
        token: remote.token, remember: ui.remember.checked
      });
      try { window.localStorage.removeItem(KEYS.draft); } catch (e) { /* ignore */ }
      renderSidebar();
      renderEditor();
      updateConnectionUI();
      ui.connectPanel.open = false;
      toast('تم استيراد المشاريع من GitHub ✓ — للنشر استخدم «نشر على الموقع».');
      return true;
    }).catch(function (err) {
      remote = prevRemote;
      updateConnectionUI();
      showConnectError(err && err.message ? err.message : 'تعذّر الاتصال بـ GitHub.');
      if (!opts.silent) toast('تعذّر الاتصال — راجع الرسالة فوق.', true);
      return false;
    }).finally(function () {
      ui.connectBtn.disabled = false;
      ui.connectBtn.classList.remove('is-busy');
      ui.connectBtn.textContent = 'استيراد من GitHub';
    });
  }

  function readConnectForm() {
    return {
      owner: ui.owner.value.trim(),
      repo: ui.repo.value.trim(),
      branch: ui.branch.value.trim() || 'main',
      path: ui.path.value.trim() || 'data/projects.js',
      token: ui.token.value.trim(),
      remember: ui.remember.checked
    };
  }

  function validateConnectForm(cfg) {
    if (!cfg.owner || !cfg.repo) return 'اكتب اسم المستخدم واسم المستودع.';
    if (!cfg.branch) return 'اكتب اسم الفرع (عادة main).';
    if (!cfg.path) return 'اكتب مسار الملف (data/projects.js).';
    if (!cfg.token) return 'حط GitHub Token الأول.';
    return '';
  }

  /* ---------- publish ---------- */
  function dataUrlMime(dataUrl) {
    var match = /^data:([^;,]+)/.exec(dataUrl || '');
    return match ? match[1].toLowerCase() : 'image/webp';
  }

  function uploadDataUrl(project, field, dataUrl) {
    var mime = dataUrlMime(dataUrl);
    var ext = mime === 'image/png' ? 'png' : (mime === 'image/jpeg' ? 'jpg' : 'webp');
    var name = slugify(project.id + '-' + field) + '-' + Date.now().toString(36) + '.' + ext;
    var path = 'assets/projects/' + name;
    return ghRequest(remote, 'PUT', 'contents/' + encPath(path), {
      message: 'Upload portfolio image: ' + name,
      content: dataUrl.split(',')[1],
      branch: remote.branch
    }).then(function () { return path; });
  }

  function validateProjects() {
    if (!state.projects.length) return 'مفيش مشاريع — ضيف مشروع الأول.';
    for (var i = 0; i < state.projects.length; i++) {
      var p = state.projects[i];
      if (!p.title.ar && !p.title.en) return 'المشروع رقم ' + (i + 1) + ' لازم يكون له عنوان (عربي أو إنجليزي).';
      if (p.links.github && !/^https?:\/\//i.test(p.links.github)) return 'رابط GitHub في المشروع رقم ' + (i + 1) + ' لازم يبدأ بـ https://';
      if (p.links.live && !/^https?:\/\//i.test(p.links.live)) return 'رابط التجربة المباشرة في المشروع رقم ' + (i + 1) + ' لازم يبدأ بـ https://';
    }
    return '';
  }

  /* ---------- publish to the site (Vercel Blob API, no GitHub needed) ---------- */
  function uploadDataUrlToSite(project, field, dataUrl, code) {
    var mime = dataUrlMime(dataUrl);
    var ext = mime === 'image/png' ? 'png' : (mime === 'image/jpeg' ? 'jpg' : 'webp');
    var name = slugify(project.id + '-' + field) + '-' + Date.now().toString(36) + '.' + ext;
    return apiRequest('/api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code, filename: name, dataUrl: dataUrl })
    }).then(function (data) {
      if (!data || !data.url) throw new Error('الموقع مارجّعش رابط الصورة.');
      return data.url;
    });
  }

  function publishToSite() {
    syncFormToProject();
    var problem = validateProjects();
    if (problem) { toast(problem, true); return; }
    var code = getOwnerCode();
    if (!code) { toast('النشر على الموقع محتاج رمز المالك.', true); return; }

    ui.publishBtn.disabled = true;
    ui.publishBtn.classList.add('is-busy');
    ui.publishBtn.textContent = 'جارٍ النشر...';

    var uploaded = 0;
    var work = Promise.resolve();
    state.projects.forEach(function (project) {
      ['cover', 'second'].forEach(function (field) {
        work = work.then(function () {
          if (isDataUrl(project[field])) {
            return uploadDataUrlToSite(project, field, project[field], code).then(function (url) {
              project[field] = url;
              uploaded += 1;
              if (selected >= 0 && state.projects[selected] === project) renderImagePreview(field, url);
              renderSidebar();
            });
          }
        });
      });
    });

    work.then(function () {
      return apiRequest('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code, projects: state.projects })
      });
    }).then(function (result) {
      siteAvailable = true;
      state.updatedAt = (result && result.updatedAt) || new Date().toISOString();
      try { window.localStorage.removeItem(KEYS.draft); } catch (e) { /* ignore */ }
      setDirty(false);
      renderSidebar();
      ui.modePill.textContent = 'متصل بالموقع';
      ui.modePill.classList.add('is-connected');
      ui.connectionInfo.textContent = 'تم النشر ✓ — التعديلات ظاهرة دلوقتي لكل الزوار.';
      ui.connectionInfo.classList.add('is-connected');
      ui.connectPanel.open = false;
      toast('تم النشر على الموقع ✓' + (uploaded ? ' (' + uploaded + ' صورة جديدة)' : ''));
    }).catch(function (err) {
      if (err && err.status === 401) {
        try { window.sessionStorage.removeItem('mk-owner-code'); } catch (e) { /* ignore */ }
      }
      toast((err && err.message) ? err.message : 'فشل النشر على الموقع.', true);
    }).finally(function () {
      ui.publishBtn.disabled = false;
      ui.publishBtn.classList.remove('is-busy');
      ui.publishBtn.textContent = 'نشر على الموقع ↗';
    });
  }

  function publishToGitHub() {
    syncFormToProject();
    var problem = validateProjects();
    if (problem) { toast(problem, true); return; }
    if (!remote || !remote.sha) {
      toast('اربط GitHub الأول من قسم «النشر على GitHub» فوق.', true);
      ui.connectPanel.open = true;
      ui.connectPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    var publishToken = remote.token;
    var cfg = { owner: remote.owner, repo: remote.repo, branch: remote.branch, path: remote.path, token: publishToken };

    ui.publishBtn.disabled = true;
    ui.publishBtn.classList.add('is-busy');
    ui.publishBtn.textContent = 'جارٍ النشر...';

    var work = Promise.resolve();
    var uploaded = 0;

    state.projects.forEach(function (project) {
      ['cover', 'second'].forEach(function (field) {
        work = work.then(function () {
          if (isDataUrl(project[field])) {
            return uploadDataUrl(project, field, project[field]).then(function (path) {
              project[field] = path;
              uploaded += 1;
              if (selected >= 0 && state.projects[selected] === project) renderImagePreview(field, path);
            });
          }
        });
      });
    });

    work.then(function () {
      var content = buildProjectsFile();
      return ghRequest(cfg, 'PUT', 'contents/' + encPath(cfg.path), {
        message: 'Update portfolio projects (' + new Date().toISOString().slice(0, 10) + ')',
        content: encodeBase64(content),
        sha: remote.sha,
        branch: cfg.branch
      }).then(function (result) {
        if (result && result.content && result.content.sha) remote.sha = result.content.sha;
        state.updatedAt = new Date().toISOString();
        try { window.localStorage.removeItem(KEYS.draft); } catch (e) { /* ignore */ }
        setDirty(false);
        renderSidebar();
        toast('تم النشر على GitHub ✓' + (uploaded ? ' (' + uploaded + ' صورة جديدة)' : ''));
        var hint = 'https://' + cfg.owner + '.github.io/' + cfg.repo + '/';
        ui.connectionInfo.innerHTML = 'تم النشر ✓ — الموقع: <strong dir="ltr">' + esc(hint) + '</strong> (بعد ما GitHub Pages يحدّث).';
        ui.connectionInfo.classList.add('is-connected');
      });
    }).catch(function (err) {
      toast((err && err.message) ? err.message : 'فشل النشر على GitHub.', true);
    }).finally(function () {
      ui.publishBtn.disabled = false;
      ui.publishBtn.classList.remove('is-busy');
      ui.publishBtn.textContent = 'نشر على GitHub ↗';
    });
  }

  /* ---------- export / preview ---------- */
  function downloadProjectsFile() {
    syncFormToProject();
    var blob = new Blob([buildProjectsFile()], { type: 'text/javascript;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'projects.js';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast('تم تنزيل projects.js — ارفعه في data/projects.js على GitHub');
  }

  function previewDraft() {
    if (!saveDraft(true)) return;
    window.open('index.html?draft=1&lang=ar', '_blank', 'noopener');
  }

  /* ---------- project CRUD ---------- */
  function addProject() {
    syncFormToProject();
    var i = state.projects.length;
    var blank = {
      id: 'project-' + Date.now().toString(36),
      accent: ACCENTS[i % ACCENTS.length],
      year: String(new Date().getFullYear()),
      title: { ar: 'مشروع جديد', en: 'New Project' },
      kicker: { ar: 'تصنيف المشروع', en: 'PROJECT CATEGORY' },
      tagline: { ar: '', en: '' },
      body: { ar: '', en: '' },
      features: { ar: [], en: [] },
      stack: [],
      links: { github: '', live: '' },
      cover: '',
      second: ''
    };
    state.projects.push(blank);
    selected = state.projects.length - 1;
    renderSidebar();
    renderEditor();
    setDirty(true);
    var f = ui.fields.titleAr;
    if (f) { f.focus(); f.select(); }
    if (window.matchMedia('(max-width: 820px)').matches) {
      ui.projectForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function deleteProject() {
    var p = state.projects[selected];
    if (!p) return;
    var name = p.title.ar || p.title.en || 'المشروع';
    if (!window.confirm('متأكد إنك عايز تحذف «' + name + '»؟ الخطوة دي مش هتقدر ترجعها بعد الحفظ.')) return;
    state.projects.splice(selected, 1);
    if (selected >= state.projects.length) selected = state.projects.length - 1;
    if (selected < 0) selected = 0;
    renderSidebar();
    renderEditor();
    setDirty(true);
    toast('تم حذف المشروع من المسودة — اضغط «نشر على الموقع» علشان الحذف يتثبّت.');
  }

  function moveProject(direction) {
    syncFormToProject();
    var target = selected + direction;
    if (target < 0 || target >= state.projects.length) return;
    var temp = state.projects[selected];
    state.projects[selected] = state.projects[target];
    state.projects[target] = temp;
    selected = target;
    renderSidebar();
    renderEditor();
    setDirty(true);
  }

  /* ---------- connection form events ---------- */
  function handleConnectSubmit(event) {
    event.preventDefault();
    var cfg = readConnectForm();
    var issue = validateConnectForm(cfg);
    if (issue) { showConnectError(issue); return; }
    var local = readDraft();
    if ((dirty || local) && !window.confirm('الاتصال بجت هاب هيعرض أحدث نسخة في المستودع وهيستبدل أي تعديلات محلية مش منشورة. تكمل؟')) {
      return;
    }
    connectWithConfig(cfg);
  }

  function disconnect() {
    if (!window.confirm('هيتمسح الرمز من المتصفح. تكمل؟')) return;
    clearCredentials();
    remote = null;
    ui.token.value = '';
    updateConnectionUI();
    ui.connectPanel.open = true;
    showConnectError('');
    toast('تم قطع الاتصال ونسيان الرمز.');
  }

  /* ---------- events ---------- */
  function bindEvents() {
    ui.projectForm.addEventListener('input', onFormInput);
    ui.projectForm.addEventListener('submit', function (event) {
      event.preventDefault();
      saveDraft(false);
    });

    ui.connectForm.addEventListener('submit', handleConnectSubmit);
    ui.disconnectBtn.addEventListener('click', disconnect);

    ui.projectList.addEventListener('click', function (event) {
      var btn = event.target.closest('.plist__btn');
      if (!btn) return;
      var index = Number(btn.getAttribute('data-index'));
      if (!isNaN(index) && index !== selected) selectProject(index);
    });

    ui.addProjectBtn.addEventListener('click', addProject);
    ui.emptyAddBtn.addEventListener('click', addProject);
    ui.deleteProjectBtn.addEventListener('click', deleteProject);
    ui.moveUpBtn.addEventListener('click', function () { moveProject(-1); });
    ui.moveDownBtn.addEventListener('click', function () { moveProject(1); });
    ui.saveDraftBtn.addEventListener('click', function () { saveDraft(false); });
    ui.publishBtn.addEventListener('click', publishToSite);
    ui.previewDraftBtn.addEventListener('click', previewDraft);
    ui.exportBtn.addEventListener('click', downloadProjectsFile);

    ui.coverFile.addEventListener('change', function () {
      onImagePicked('cover', ui.coverFile.files[0]);
      ui.coverFile.value = '';
    });
    ui.secondFile.addEventListener('change', function () {
      onImagePicked('second', ui.secondFile.files[0]);
      ui.secondFile.value = '';
    });
    ui.clearCover.addEventListener('click', function () {
      var p = state.projects[selected];
      if (!p) return;
      p.cover = '';
      renderImagePreview('cover', '');
      renderSidebar();
      setDirty(true);
    });
    ui.clearSecond.addEventListener('click', function () {
      var p = state.projects[selected];
      if (!p) return;
      p.second = '';
      renderImagePreview('second', '');
      setDirty(true);
    });

    ui.fields.accentPicker.addEventListener('input', function () {
      ui.fields.accent.value = ui.fields.accentPicker.value;
    });
    ui.fields.accent.addEventListener('input', function () {
      if (isHex(ui.fields.accent.value.trim())) ui.fields.accentPicker.value = ui.fields.accent.value.trim();
    });

    window.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 's') {
        event.preventDefault();
        saveDraft(false);
      }
    });

    ui.remember.addEventListener('change', function () {
      try {
        window.localStorage.setItem(KEYS.remember, ui.remember.checked ? '1' : '0');
        if (!ui.remember.checked) window.localStorage.removeItem(KEYS.token);
        else if (ui.token.value.trim()) window.localStorage.setItem(KEYS.token, ui.token.value.trim());
      } catch (e) { /* ignore */ }
    });
  }

  /* ---------- boot ---------- */
  function init() {
    cacheUI();

    var draft = readDraft();
    var source = draft || (window.MK_DATA ? { projects: window.MK_DATA.projects || [] } : { projects: [] });
    state = {
      projects: (Array.isArray(source.projects) ? source.projects : []).map(normalizeProject),
      updatedAt: String(source.updatedAt || '')
    };

    if (source.projects && source.projects.length) selected = 0;
    renderSidebar();
    renderEditor();
    updateConnectionUI();
    setDirty(false);

    var cfg = readConfig();
    if (cfg) {
      ui.owner.value = cfg.owner || ui.owner.value;
      ui.repo.value = cfg.repo || ui.repo.value;
      ui.branch.value = cfg.branch || ui.branch.value;
      ui.path.value = cfg.path || ui.path.value;
    }
    try {
      var remember = window.localStorage.getItem(KEYS.remember);
      if (remember === '0') ui.remember.checked = false;
    } catch (e) { /* ignore */ }
    var token = storedToken();
    if (token) ui.token.value = token;

    if (draft) {
      var when = draft.updatedAt ? new Date(draft.updatedAt).toLocaleString('ar-EG') : '';
      ui.connectSummary.textContent = 'عندك مسودة محلية' + (when ? ' (آخر حفظ: ' + when + ')' : '') + ' — اضغط «نشر على الموقع»';
    }
    bindEvents();
    ui.connectPanel.open = false;
    if (!draft) {
      loadSiteState().then(function (ok) {
        if (ok) toast('تم تحميل أحدث نسخة من الموقع ✓');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
