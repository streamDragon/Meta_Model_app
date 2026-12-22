import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELDS, checkFeedback, handleFeedback, parseEntries, resetFeedbackState } from './feedback-core.mjs';

const formPage = (titles = FIELDS.map((f) => f.title)) =>
  `<script nonce="x">var FB_PUBLIC_LOAD_DATA_ = ${JSON.stringify([null, [null, titles.map((title, i) => [i, title, null, 1, [[100 + i, null, 0]]])], '/forms'])};</script>`;
const answers = { who: 'מטפל/ת', screen: 'מנופים', worked: 'התמונה', stuck: '', contact: '' };

function call(body, { fetchImpl, method = 'POST', headers = {} } = {}) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(code) { this.code = code; return this; }, json(value) { this.body = value; return this; } };
  const req = { method, body, headers: { origin: 'https://app.test', host: 'app.test', 'content-type': 'application/json', ...headers } };
  return handleFeedback(req, res, { fetchImpl });
}
function google({ page = formPage(), ok = true, landing = '/formResponse' } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, body: init.body });
    if (url.includes('/viewform')) return { ok: true, url, text: async () => page };
    return { ok, url: url.replace('/formResponse', landing) };
  };
  return { calls, fetchImpl };
}
test.beforeEach(resetFeedbackState);

test('maps answers to the fields of the form and skips empty ones', async () => {
  const { calls, fetchImpl } = google();
  const res = await call(answers, { fetchImpl });
  assert.equal(res.code, 200);
  assert.deepEqual([...calls[1].body], [['entry.100', 'מטפל/ת'], ['entry.101', 'מנופים'], ['entry.102', 'התמונה']]);
});
test('survives a reordered or reworded question', () => {
  const titles = FIELDS.map((f) => f.title);
  assert.equal(parseEntries(formPage([titles[1], titles[0], ...titles.slice(2)])).who, 101);
  assert.equal(parseEntries(formPage([...titles.slice(0, 4), 'טלפון או מייל'])).contact, 104);
  assert.equal(parseEntries(formPage(titles.slice(0, 3))), null);
});
test('never reports success when Google did not take the answer', async () => {
  for (const broken of [google({ ok: false }), google({ landing: '/closedform' }), google({ page: '<html></html>' })]) {
    resetFeedbackState();
    const res = await call(answers, broken);
    assert.equal(res.code, 502);
  }
});
test('refuses empty, oversized, automated and foreign requests without contacting Google', async () => {
  assert.equal(checkFeedback({ who: 'x' }), null);
  assert.equal(checkFeedback({ worked: 'x'.repeat(2001) }), null);
  const { calls, fetchImpl } = google();
  assert.equal((await call({ ...answers, website: 'spam' }, { fetchImpl })).code, 400);
  assert.equal((await call(answers, { fetchImpl, headers: { origin: 'https://evil.test' } })).code, 403);
  assert.equal((await call(null, { fetchImpl, method: 'GET' })).code, 405);
  assert.equal(calls.length, 0);
});
test('limits repeated sending from one address', async () => {
  const { fetchImpl } = google();
  const codes = [];
  for (let i = 0; i < 16; i += 1) codes.push((await call(answers, { fetchImpl })).code);
  assert.deepEqual([codes[14], codes[15]], [200, 429]);
});
