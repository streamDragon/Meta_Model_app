// Relays the in-app feedback form to the owner's Google Form, so answers collect in one place.
// The form is public; no secret is involved. Field ids are read from the form itself, so
// rewording or adding a question there does not need a code change.
import { sameOrigin } from './hidden-belief-core.mjs';

export const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdQu2qXrR6nBS5HfeNVNPd6G_kpjGfN7AHTVtbEQrC3sRklLg';
// In the order of the form. `title` is matched first; the position is the fallback after a rewording.
export const FIELDS = [
  { key: 'who', title: 'מי אתם?', max: 80 },
  { key: 'screen', title: 'על איזה מסך?', max: 120 },
  { key: 'worked', title: 'מה עבד לכם?', max: 2000 },
  { key: 'stuck', title: 'איפה נתקעתם או מה לא היה ברור?', max: 2000 },
  { key: 'contact', title: 'איך לחזור אליכם?', max: 200 },
];
const WINDOW = 600_000;
const LIMIT = 15; // a whole class may share one address
const CACHE = 600_000;
const hits = new Map();
let cached = null;

export function resetFeedbackState() { hits.clear(); cached = null; }

export function checkFeedback(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const out = {};
  for (const { key, max } of FIELDS) {
    const value = data[key] ?? '';
    if (typeof value !== 'string' || value.length > max) return null;
    out[key] = value.trim();
  }
  return out.worked || out.stuck ? out : null;
}

export function parseEntries(html) {
  const match = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/);
  if (!match) return null;
  let items;
  try { items = JSON.parse(match[1])?.[1]?.[1]; } catch { return null; }
  if (!Array.isArray(items)) return null;
  const questions = items.map((item) => ({ title: String(item?.[1] ?? '').trim(), id: item?.[4]?.[0]?.[0] }))
    .filter((question) => Number.isInteger(question.id));
  const ids = {};
  FIELDS.forEach((field, index) => {
    ids[field.key] = (questions.find((question) => question.title === field.title) ?? questions[index])?.id;
  });
  const used = Object.values(ids);
  return used.every(Boolean) && new Set(used).size === FIELDS.length ? ids : null;
}

function allow(ip, now) {
  for (const [key, item] of hits) if (item.until < now) hits.delete(key);
  const item = hits.get(ip) ?? { count: 0, until: now + WINDOW };
  item.count += 1;
  hits.set(ip, item);
  return item.count <= LIMIT;
}

export async function sendFeedback(answers, { fetchImpl = fetch, now = Date.now() } = {}) {
  if (!cached || cached.until < now) {
    const page = await fetchImpl(`${FORM_URL}/viewform?hl=iw`, { signal: AbortSignal.timeout(8000) });
    const ids = page.ok ? parseEntries(await page.text()) : null;
    if (!ids) throw new Error('FORM_UNREADABLE');
    cached = { ids, until: now + CACHE };
  }
  const body = new URLSearchParams();
  for (const { key } of FIELDS) if (answers[key]) body.set(`entry.${cached.ids[key]}`, answers[key]);
  const reply = await fetchImpl(`${FORM_URL}/formResponse`, { method: 'POST', body, signal: AbortSignal.timeout(8000) });
  // A closed form redirects to /closedform with status 200.
  if (!reply.ok || !String(reply.url).includes('/formResponse')) {
    cached = null;
    throw new Error('FORM_REJECTED');
  }
}

export async function handleFeedback(req, res, options = {}) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') return res.status(405).json({ code: 'METHOD_NOT_ALLOWED' });
  if (!sameOrigin(req.headers)) return res.status(403).json({ code: 'FORBIDDEN' });
  if (!/^application\/json(?:;|$)/i.test(req.headers?.['content-type'] || '')) return res.status(415).json({ code: 'UNSUPPORTED_MEDIA_TYPE' });
  let data;
  try { data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { return res.status(400).json({ code: 'INVALID_JSON' }); }
  const answers = checkFeedback(data);
  if (!answers) return res.status(400).json({ code: 'INVALID_INPUT' });
  // Hidden field that only a bot fills. Reported as refused, never as sent.
  if (data.website) return res.status(400).json({ code: 'INVALID_INPUT' });
  if (!allow(String(req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown'), options.now ?? Date.now())) return res.status(429).json({ code: 'RATE_LIMITED' });
  try {
    await sendFeedback(answers, options);
    return res.status(200).json({ sent: true });
  } catch (error) {
    console.error('feedback:', error?.message);
    return res.status(502).json({ code: 'NOT_SENT' });
  }
}
