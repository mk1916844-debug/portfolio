/* ==================================================================
   MK Portfolio — image upload for the site-managed studio
   POST /api/upload  { code, filename, dataUrl }
   Stores the image in the public Vercel Blob store and returns its URL.
================================================================== */
import { put } from '@vercel/blob';
import { createHash } from 'node:crypto';

const CODE_SHA256 = '4725b4cae5200b697575eedbb434f8e6fd86553ac5e3575b10a12b33b80e17b2';
const MAX_BYTES = 4.2 * 1024 * 1024;

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
}

function codeOk(value) {
  const text = 'MK_PORTFOLIO::' + String(value == null ? '' : value).trim().toUpperCase();
  return createHash('sha256').update(text).digest('hex') === CODE_SHA256;
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  try {
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') body = {};
    if (!codeOk(body.code)) { res.status(401).json({ error: 'رمز المالك غير صحيح.' }); return; }

    const match = /^data:(image\/(?:webp|jpeg|png));base64,([\s\S]+)$/i.exec(String(body.dataUrl || ''));
    if (!match) { res.status(400).json({ error: 'صيغة الصورة غير مدعومة.' }); return; }
    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[2].replace(/\s/g, ''), 'base64');
    if (!buffer.length) { res.status(400).json({ error: 'الصورة فاضية.' }); return; }
    if (buffer.length > MAX_BYTES) { res.status(413).json({ error: 'الصورة كبيرة — جرّب صورة أصغر.' }); return; }

    const ext = mime === 'image/png' ? 'png' : (mime === 'image/jpeg' ? 'jpg' : 'webp');
    const base = String(body.filename || 'project-image').toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'project-image';
    const name = /\.(webp|jpg|jpeg|png)$/.test(base) ? base : base + '.' + ext;

    const blob = await put('mk-portfolio/projects/' + name, buffer, {
      access: 'public',
      addRandomSuffix: true,
      contentType: mime,
      cacheControlMaxAge: 31536000
    });
    res.status(200).json({ ok: true, url: blob.url, pathname: blob.pathname });
  } catch (error) {
    console.error('[api/upload]', error);
    const message = String(error && error.message ? error.message : error);
    res.status(500).json({ error: 'فشل رفع الصورة: ' + message });
  }
}
