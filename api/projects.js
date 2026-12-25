/* ==================================================================
   MK Portfolio — site-managed projects API (Vercel Function + Blob)
   GET  /api/projects           → public read of the published projects
   POST /api/projects           → owner-only save ({ code, projects })

   Storage: Vercel Blob (public store, OIDC auth on Vercel).
   No GitHub action is required for normal add / delete / edit.
================================================================== */
import { list, put } from '@vercel/blob';
import { createHash } from 'node:crypto';

const PREFIX = 'mk-portfolio/';
const DATA_PATH = PREFIX + 'projects.json';
const MAX_BODY = 1.5 * 1024 * 1024; // 1.5 MB of JSON text (images are uploaded separately)
const CODE_SHA256 = '4725b4cae5200b697575eedbb434f8e6fd86553ac5e3575b10a12b33b80e17b2';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

function codeOk(value) {
  const text = 'MK_PORTFOLIO::' + String(value == null ? '' : value).trim().toUpperCase();
  const digest = createHash('sha256').update(text).digest('hex');
  return digest === CODE_SHA256;
}

function cleanProjects(input) {
  if (!Array.isArray(input)) return [];
  return input.filter(function (p) { return p && typeof p === 'object'; }).map(function (p) {
    const out = Object.assign({}, p);
    // Never persist base64 image payloads into projects.json — those belong in Blob URLs.
    ['cover', 'second'].forEach(function (key) {
      if (typeof out[key] === 'string' && !/^(https?:\/\/|assets\/)/i.test(out[key])) out[key] = '';
    });
    return out;
  });
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: PREFIX, limit: 25 });
      const found = blobs.find(function (b) { return b.pathname === DATA_PATH; }) ||
        blobs.find(function (b) { return /projects\.json$/.test(b.pathname); });
      if (!found) {
        res.status(200).json({ ok: true, projects: null, updatedAt: null, seeded: false });
        return;
      }
      const response = await fetch(found.url, { cache: 'no-store' });
      if (!response.ok) throw new Error('تعذّر قراءة بيانات الموقع من التخزين.');
      const data = await response.json();
      const projects = Array.isArray(data && data.projects) ? data.projects : [];
      res.status(200).json({ ok: true, projects: projects, updatedAt: data.updatedAt || '', seeded: true });
      return;
    }

    if (req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') body = JSON.parse(body || '{}');
      if (!body || typeof body !== 'object') body = {};
      if (!codeOk(body.code)) {
        res.status(401).json({ error: 'رمز المالك غير صحيح.' });
        return;
      }
      const projects = cleanProjects(body.projects);
      if (!projects.length) {
        res.status(400).json({ error: 'مفيش مشاريع للنشر.' });
        return;
      }
      const payload = {
        updatedAt: new Date().toISOString(),
        projects: projects
      };
      const text = JSON.stringify(payload);
      if (text.length > MAX_BODY) {
        res.status(413).json({ error: 'البيانات أكبر من الحد المسموح — قلّل الصور أو الوصف.' });
        return;
      }
      const blob = await put(DATA_PATH, text, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
        cacheControlMaxAge: 60
      });
      res.status(200).json({ ok: true, updatedAt: payload.updatedAt, count: projects.length, url: blob.url });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('[api/projects]', error);
    const message = String(error && error.message ? error.message : error);
    res.status(500).json({ error: 'فشل الاتصال بتخزين الموقع: ' + message });
  }
}
