// Mindmesh API integration tests. Run with the server up: node server/tests/integration.test.js
// Creates two throwaway qa-int-* accounts; delete them afterwards (see cleanup in the QA report).
const BASE = process.env.API_URL || 'http://localhost:3001';
const stamp = Date.now();
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null, raw: text };
}

function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`PASS  ${name}`); }
  else { failed++; console.log(`FAIL  ${name} ${detail}`); }
}

const isUnauthorized = (r) => r.status === 401 && r.data?.error === 'unauthorized' && r.data?.message === 'Please log in.';

async function main() {
  // ---- Auth ----
  const emailA = `qa-int-a-${stamp}@example.com`;
  const emailB = `qa-int-b-${stamp}@example.com`;
  let r = await call('POST', '/auth/signup', { body: { email: `  ${emailA.toUpperCase()} `, password: 'longenough1' } });
  check('signup 201 with token + user', r.status === 201 && r.data.access_token && r.data.user?.email === emailA && r.data.user.id && !r.data.user.password_hash, JSON.stringify(r.data));
  const tokenA = r.data.access_token;

  r = await call('POST', '/auth/signup', { body: { email: emailA, password: 'longenough1' } });
  check('signup duplicate 409 email_taken', r.status === 409 && r.data.error === 'email_taken' && r.data.message === 'Email already registered');

  r = await call('POST', '/auth/signup', { body: { email: `x-${stamp}@example.com`, password: 'short' } });
  check('signup short password 400 weak_password', r.status === 400 && r.data.error === 'weak_password' && r.data.message === 'Password must be at least 8 characters');

  r = await call('POST', '/auth/signup', { body: { email: '' } });
  check('signup missing fields 400 invalid_input', r.status === 400 && r.data.error === 'invalid_input');

  r = await call('POST', '/auth/login', { body: { email: emailA, password: 'wrong-password' } });
  check('login wrong password 401 invalid_credentials', r.status === 401 && r.data.error === 'invalid_credentials' && r.data.message === 'Invalid email or password');

  r = await call('POST', '/auth/login', { body: { email: `nobody-${stamp}@example.com`, password: 'whatever12' } });
  check('login unknown email same 401', r.status === 401 && r.data.error === 'invalid_credentials');

  r = await call('POST', '/auth/login', { body: { email: emailA, password: 'longenough1' } });
  check('login 200 with token', r.status === 200 && r.data.access_token && r.data.user?.email === emailA);

  r = await call('POST', '/auth/login', { body: { email: 'maya.okafor@northbridge.edu', password: 'canopy-2026' } });
  check('seeded demo user can log in', r.status === 200 && r.data.access_token);

  r = await call('GET', '/auth/me', { token: tokenA });
  check('GET /auth/me 200', r.status === 200 && r.data.user?.email === emailA);

  r = await call('GET', '/auth/me');
  check('GET /auth/me missing token 401', isUnauthorized(r), JSON.stringify(r.data));
  r = await call('GET', '/notes', { token: 'not-a-real-token' });
  check('GET /notes invalid token 401 with error shape', isUnauthorized(r), JSON.stringify(r.data));
  r = await call('GET', '/graph');
  check('GET /graph missing token 401', isUnauthorized(r));
  r = await call('POST', '/links', { body: {} });
  check('POST /links missing token 401', isUnauthorized(r));

  // ---- Notes CRUD ----
  r = await call('POST', '/notes', { token: tokenA, body: {} });
  const n1 = r.data?.note;
  check('POST /notes {} -> 201 Untitled, body "", links []', r.status === 201 && n1.title === 'Untitled' && n1.body === '' && Array.isArray(n1.links) && n1.links.length === 0 && n1.created_at && n1.updated_at && !('user_id' in n1));
  check('timestamps ISO 8601 UTC', /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(n1.created_at), n1.created_at);

  r = await call('POST', '/notes', { token: tokenA, body: { title: '   ', body: 'x' } });
  check('POST /notes blank title -> Untitled', r.status === 201 && r.data.note.title === 'Untitled');
  const n2 = r.data.note;

  await new Promise((ok) => setTimeout(ok, 1100)); // updated_at has second precision
  r = await call('POST', '/notes', { token: tokenA, body: { title: 'Third note', body: 'hello' } });
  const n3 = r.data.note;
  check('POST /notes with title', r.status === 201 && n3.title === 'Third note' && n3.body === 'hello');

  r = await call('GET', '/notes', { token: tokenA });
  check('GET /notes newest first, no body field', r.status === 200 && r.data.notes.length === 3 && r.data.notes[0].id === n3.id && !('body' in r.data.notes[0]), JSON.stringify(r.data.notes.map((n) => n.title)));

  await new Promise((ok) => setTimeout(ok, 1100));
  r = await call('PUT', `/notes/${n1.id}`, { token: tokenA, body: { title: 'Edited title' } });
  check('PUT title only keeps body', r.status === 200 && r.data.note.title === 'Edited title' && r.data.note.body === '' && r.data.note.updated_at > n1.updated_at);
  r = await call('PUT', `/notes/${n1.id}`, { token: tokenA, body: { body: 'New body' } });
  check('PUT body only keeps title', r.status === 200 && r.data.note.title === 'Edited title' && r.data.note.body === 'New body');
  r = await call('PUT', `/notes/${n1.id}`, { token: tokenA, body: { title: '' } });
  check('PUT blank title -> Untitled', r.status === 200 && r.data.note.title === 'Untitled');
  await call('PUT', `/notes/${n1.id}`, { token: tokenA, body: { title: 'Alpha' } });

  r = await call('GET', '/notes', { token: tokenA });
  check('GET /notes reorders after edit', r.data.notes[0].id === n1.id, JSON.stringify(r.data.notes.map((n) => n.title)));

  r = await call('GET', `/notes/${n1.id}`, { token: tokenA });
  check('GET /notes/:id 200', r.status === 200 && r.data.note.body === 'New body');

  r = await call('GET', '/notes/00000000-0000-4000-8000-000000000000', { token: tokenA });
  check('GET unknown note 404 not_found', r.status === 404 && r.data.error === 'not_found' && r.data.message === 'Note not found');

  // Cross-user isolation
  r = await call('POST', '/auth/signup', { body: { email: emailB, password: 'longenough2' } });
  const tokenB = r.data.access_token;
  r = await call('GET', '/notes', { token: tokenB });
  check('user B sees no notes of A', r.status === 200 && r.data.notes.length === 0);
  r = await call('GET', `/notes/${n1.id}`, { token: tokenB });
  check('cross-user GET 404', r.status === 404 && r.data.error === 'not_found');
  r = await call('PUT', `/notes/${n1.id}`, { token: tokenB, body: { title: 'hijack' } });
  check('cross-user PUT 404', r.status === 404);
  r = await call('DELETE', `/notes/${n1.id}`, { token: tokenB });
  check('cross-user DELETE 404', r.status === 404);
  const nb = (await call('POST', '/notes', { token: tokenB, body: { title: 'B note' } })).data.note;

  // ---- Links ----
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n3.id, target_note_id: n1.id } });
  const l1 = r.data?.link;
  const [a, b] = [n1.id, n3.id].sort();
  check('POST /links 201, ids sorted a<b', r.status === 201 && l1.id && l1.note_a_id === a && l1.note_b_id === b && l1.created_at, JSON.stringify(r.data));

  r = await call('POST', '/links', { token: tokenA, body: { note_id: n1.id, target_note_id: n1.id } });
  check('self-link 400 invalid_input', r.status === 400 && r.data.error === 'invalid_input' && r.data.message === 'A note cannot link to itself.');
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n1.id } });
  check('missing target id 400 invalid_input', r.status === 400 && r.data.error === 'invalid_input');
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n1.id, target_note_id: n3.id } });
  check('duplicate link (same order) 409', r.status === 409 && r.data.error === 'link_exists' && r.data.message === 'These notes are already linked.');
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n3.id, target_note_id: n1.id } });
  check('duplicate link (reverse order) 409', r.status === 409 && r.data.error === 'link_exists');
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n1.id, target_note_id: '00000000-0000-4000-8000-000000000000' } });
  check('link to unknown note 404', r.status === 404 && r.data.error === 'not_found' && r.data.message === 'Note not found');
  r = await call('POST', '/links', { token: tokenA, body: { note_id: n1.id, target_note_id: nb.id } });
  check('link to other user note 404', r.status === 404 && r.data.error === 'not_found');

  r = await call('GET', `/notes/${n1.id}`, { token: tokenA });
  check('note shows link to other note', r.data.note.links.length === 1 && r.data.note.links[0].id === l1.id && r.data.note.links[0].note.id === n3.id && r.data.note.links[0].note.title === 'Third note');
  r = await call('GET', `/notes/${n3.id}`, { token: tokenA });
  check('link visible from other side', r.data.note.links.length === 1 && r.data.note.links[0].note.id === n1.id);

  r = await call('POST', '/links', { token: tokenA, body: { note_id: n2.id, target_note_id: n3.id } });
  const l2 = r.data.link;
  r = await call('GET', '/links', { token: tokenA });
  check('GET /links lists user links', r.status === 200 && r.data.links.length === 2 && r.data.links.every((l) => l.id && l.note_a_id && l.note_b_id && l.created_at && !('user_id' in l)));
  r = await call('GET', '/links', { token: tokenB });
  check('GET /links isolated per user', r.data.links.length === 0);

  // ---- Graph ----
  const n4 = (await call('POST', '/notes', { token: tokenA, body: { title: 'Lonely' } })).data.note;
  r = await call('GET', '/graph', { token: tokenA });
  const byId = Object.fromEntries((r.data.nodes || []).map((n) => [n.id, n]));
  check('graph: all 4 notes as nodes incl. unlinked', r.status === 200 && r.data.nodes.length === 4 && byId[n4.id]?.link_count === 0, JSON.stringify(r.data.nodes));
  check('graph: link_count correct', byId[n3.id]?.link_count === 2 && byId[n1.id]?.link_count === 1 && byId[n2.id]?.link_count === 1 && byId[n1.id].title === 'Alpha');
  check('graph: links use source/target', r.data.links.length === 2 && r.data.links.some((l) => l.id === l1.id && l.source === l1.note_a_id && l.target === l1.note_b_id));

  // ---- Deletes ----
  r = await call('DELETE', `/links/${l1.id}`, { token: tokenB });
  check('cross-user DELETE link 404', r.status === 404);
  r = await call('DELETE', `/links/${l1.id}`, { token: tokenA });
  check('DELETE /links/:id 204 empty body', r.status === 204 && r.raw === '');
  r = await call('DELETE', `/links/${l1.id}`, { token: tokenA });
  check('DELETE link again 404 Link not found', r.status === 404 && r.data.error === 'not_found' && r.data.message === 'Link not found');

  r = await call('DELETE', `/notes/${n3.id}`, { token: tokenA });
  check('DELETE /notes/:id 204', r.status === 204 && r.raw === '');
  r = await call('GET', '/links', { token: tokenA });
  check('note delete cascades its links', r.data.links.length === 0 && !r.data.links.some((l) => l.id === l2.id));
  r = await call('GET', `/notes/${n2.id}`, { token: tokenA });
  check('linked note no longer lists deleted note', r.data.note.links.length === 0);
  r = await call('GET', `/notes/${n3.id}`, { token: tokenA });
  check('deleted note 404', r.status === 404);

  r = await call('GET', '/nope', { token: tokenA });
  check('unknown route 404 Route not found.', r.status === 404 && r.data.error === 'not_found' && r.data.message === 'Route not found.');

  console.log(`\n${passed}/${passed + failed} passed`);
  console.log(`Test accounts: ${emailA}, ${emailB}`);
  process.exit(failed ? 1 : 0);
}

main().catch((err) => { console.error(err); process.exit(1); });
