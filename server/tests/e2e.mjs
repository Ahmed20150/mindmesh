// Headless browser QA for Mindmesh: auth dance, core loop, graph view, demo read-only.
// Usage: PLAYWRIGHT_PATH=<path to playwright package> node server/tests/e2e.mjs
// Writes only to a fresh qa-e2e-<timestamp>@example.com account; demo account is read-only.
const pw = await import(process.env.PLAYWRIGHT_PATH || 'playwright');
const chromium = pw.chromium || pw.default.chromium;

const APP = 'http://localhost:5173';
const DEMO = { email: 'maya.okafor@northbridge.edu', password: 'canopy-2026' };
const ts = Date.now();
const user = { email: `qa-e2e-${ts}@example.com`, password: 'qa-pass-12345' };
let passed = 0;
let failed = 0;

function check(name, ok, detail = '') {
  if (ok) passed++; else failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -- ' + detail : ''}`);
}

const browser = await chromium.launch();

function trackConsole(page, bucket) {
  page.on('console', (m) => { if (m.type() === 'error') bucket.push(m.text() + ' @ ' + (m.location()?.url || '')); });
  page.on('pageerror', (e) => bucket.push('pageerror: ' + e.message));
}
const unexpected = (errs) => errs.filter((e) => !/favicon/.test(e) && !/401/.test(e));

async function login(page, creds) {
  await page.goto(APP + '/login');
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
  await page.getByTestId('email-input').fill(creds.email);
  await page.getByTestId('password-input').fill(creds.password);
  await page.getByTestId('login-button').click();
  await page.waitForURL(/\/notes/);
}

async function graphState(page) {
  await page.getByTestId('nav-graph').click();
  await page.waitForURL(/\/graph$/);
  await page.waitForFunction(() => document.querySelector('.graph-wrapper canvas') || document.querySelector('.empty-state'));
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const c = document.querySelector('.graph-wrapper canvas');
    let drawn = 0;
    if (c) {
      const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) if (!(d[i] === 0x1e && d[i + 1] === 0x1e && d[i + 2] === 0x1e)) drawn++;
    }
    return {
      canvas: !!c,
      canvasW: c?.clientWidth || 0,
      drawn,
      empty: document.querySelector('.empty-state')?.textContent || null,
      nodes: [...document.querySelectorAll('[data-testid="graph-node"]')].map((n) => ({ id: n.dataset.noteId, lc: n.dataset.linkCount, t: n.textContent })),
      links: [...document.querySelectorAll('[data-testid="graph-link"]')].map((l) => ({ s: l.dataset.source, t: l.dataset.target })),
      navGraph: document.querySelectorAll('[data-testid="nav-graph"]').length,
    };
  });
}

try {
  // ---------- Fresh account: auth dance + core loop ----------
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errs = [];
  trackConsole(page, errs);

  await page.goto(APP + '/login');
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
  await page.getByTestId('go-to-signup').click();
  await page.getByRole('heading', { name: 'Create your account' }).waitFor();
  await page.getByTestId('email-input').fill(user.email);
  await page.getByTestId('password-input').fill(user.password);
  await page.getByTestId('signup-button').click();
  await page.waitForURL(/\/notes/);
  check('signup lands on /notes', /\/notes/.test(page.url()));

  let g = await graphState(page);
  check('empty graph shows empty state', g.empty === 'No notes yet. Create one to see your graph.', String(g.empty));
  check('empty graph has no canvas', !g.canvas);

  await page.reload();
  await page.waitForTimeout(800);
  check('reload keeps session', /\/graph$/.test(page.url()) && (await page.getByTestId('logout-button').count()) === 1, page.url());

  await page.getByTestId('logout-button').click();
  await page.waitForURL(/\/login$/);
  check('logout -> /login, token cleared', (await page.evaluate(() => localStorage.getItem('mindmesh_token'))) === null);

  await page.goto(APP + '/graph');
  await page.waitForURL(/\/login$/);
  check('protected /graph redirects to /login when logged out', /\/login$/.test(page.url()));

  await login(page, user);
  check('login lands on /notes', /\/notes/.test(page.url()));

  await page.evaluate(() => localStorage.setItem('mindmesh_token', 'expired'));
  await page.goto(APP + '/graph');
  await page.waitForURL(/\/login$/, { timeout: 5000 }).catch(() => {});
  check('bad token -> redirected to /login', /\/login$/.test(page.url()), page.url());
  check('bad token cleared', (await page.evaluate(() => localStorage.getItem('mindmesh_token'))) === null);

  // Core loop
  await login(page, user);
  await page.getByTestId('new-note-button').click();
  await page.waitForURL(/\/notes\/[0-9a-f-]{36}$/);
  const idA = page.url().split('/').pop();
  await page.getByTestId('note-title-input').fill('Tidal wetlands');
  await page.getByTestId('note-body-input').fill('Salt marshes trap sediment.');
  await page.getByTestId('save-note').click();
  await page.getByTestId('saved-indicator').waitFor();
  check('note A created + saved', (await page.getByTestId('note-list-item').filter({ hasText: 'Tidal wetlands' }).count()) === 1);

  await page.getByTestId('note-body-input').fill('Salt marshes trap sediment and carbon.');
  await page.getByTestId('save-note').click();
  await page.waitForTimeout(600);
  const apiA = await page.evaluate(async (id) => {
    const r = await fetch('http://localhost:3001/notes/' + id, { headers: { Authorization: 'Bearer ' + localStorage.getItem('mindmesh_token') } });
    return r.json();
  }, idA);
  check('edit + save persisted (API)', apiA.note?.body === 'Salt marshes trap sediment and carbon.' || apiA.body === 'Salt marshes trap sediment and carbon.', JSON.stringify(apiA).slice(0, 120));

  await page.getByTestId('new-note-button').click();
  await page.waitForURL((u) => /\/notes\/[0-9a-f-]{36}$/.test(u.toString()) && !u.toString().endsWith(idA));
  const idB = page.url().split('/').pop();
  await page.getByTestId('note-title-input').fill('Seagrass meadows');
  await page.getByTestId('save-note').click();
  await page.getByTestId('saved-indicator').waitFor();
  check('note B created', (await page.getByTestId('note-list-item').count()) === 2);

  await page.getByTestId('link-picker').selectOption({ label: 'Tidal wetlands' });
  await page.getByTestId('linked-note-item').filter({ hasText: 'Tidal wetlands' }).waitFor();
  check('link via picker shows on B', true);
  await page.getByTestId('note-list-item').filter({ hasText: 'Tidal wetlands' }).click();
  await page.waitForURL(new RegExp(idA + '$'));
  await page.getByTestId('linked-note-item').filter({ hasText: 'Seagrass meadows' }).waitFor({ timeout: 5000 }).catch(() => {});
  check('link shows on A (other side)', (await page.getByTestId('linked-note-item').filter({ hasText: 'Seagrass meadows' }).count()) === 1);

  g = await graphState(page);
  check('graph: canvas inside .graph-wrapper', g.canvas && g.canvasW > 0, `width ${g.canvasW}`);
  check('graph: canvas has drawn pixels', g.drawn > 0, `${g.drawn} non-background px`);
  check('graph: 2 graph-node entries', g.nodes.length === 2, JSON.stringify(g.nodes));
  check('graph: 1 graph-link entry', g.links.length === 1);
  check('graph: data-link-count = 1 on both', g.nodes.every((n) => n.lc === '1'));
  check('graph: link joins A and B', g.links.length === 1 && [g.links[0].s, g.links[0].t].sort().join() === [idA, idB].sort().join());
  check('graph: exactly one nav-graph', g.navGraph === 1);

  await page.locator(`[data-testid="graph-node"][data-note-id="${idB}"]`).dispatchEvent('click');
  await page.waitForURL(new RegExp('/notes/' + idB + '$'), { timeout: 5000 }).catch(() => {});
  check('graph node click -> /notes/:id', page.url().endsWith('/notes/' + idB), page.url());

  await page.getByTestId('linked-note-item').filter({ hasText: 'Tidal wetlands' }).getByTestId('unlink-button').click();
  await page.waitForTimeout(800);
  check('unlink removes link', (await page.getByTestId('linked-note-item').count()) === 0);
  g = await graphState(page);
  check('graph after unlink: 2 nodes, 0 links, counts 0', g.nodes.length === 2 && g.links.length === 0 && g.nodes.every((n) => n.lc === '0'));

  await page.goto(APP + '/notes/' + idB);
  await page.getByTestId('delete-note').waitFor();
  page.once('dialog', (d) => d.accept());
  await page.getByTestId('delete-note').click();
  await page.waitForTimeout(1000);
  check('delete removes note B from list', (await page.getByTestId('note-list-item').filter({ hasText: 'Seagrass meadows' }).count()) === 0);

  await page.getByTestId('logout-button').click();
  await page.waitForURL(/\/login$/);
  await login(page, user);
  const titles = await page.getByTestId('note-list-item').allTextContents();
  check('persistence after logout/login: only note A remains', titles.length === 1 && titles[0].includes('Tidal wetlands'), JSON.stringify(titles));
  await page.getByTestId('note-list-item').first().click();
  await page.waitForTimeout(600);
  check('persistence: edited body kept', (await page.getByTestId('note-body-input').inputValue()) === 'Salt marshes trap sediment and carbon.');
  g = await graphState(page);
  check('persistence: graph 1 node 0 links', g.nodes.length === 1 && g.links.length === 0);

  check('fresh account: no unexpected console errors', unexpected(errs).length === 0, unexpected(errs).join(' | '));
  await ctx.close();

  // ---------- Demo account: read-only ----------
  const dctx = await browser.newContext();
  const dpage = await dctx.newPage();
  const derrs = [];
  trackConsole(dpage, derrs);
  await login(dpage, DEMO);
  const dg = await graphState(dpage);
  check('demo: canvas renders with drawn pixels', dg.canvas && dg.drawn > 0);
  check('demo: 15 graph-node entries', dg.nodes.length === 15, String(dg.nodes.length));
  check('demo: 20 graph-link entries', dg.links.length === 20, String(dg.links.length));
  const sumLc = dg.nodes.reduce((s, n) => s + Number(n.lc), 0);
  check('demo: sum of data-link-count = 2 x links', sumLc === dg.links.length * 2, `${sumLc}`);
  check('demo: exactly one nav-graph', dg.navGraph === 1);
  check('demo: no unexpected console errors', unexpected(derrs).length === 0, unexpected(derrs).join(' | '));
  await dctx.close();
} catch (err) {
  check('script ran without exception', false, err.message.split('\n')[0]);
} finally {
  await browser.close();
  console.log(`\n${passed}/${passed + failed} passed`);
  console.log(`Test account: ${user.email}`);
  process.exit(failed ? 1 : 0);
}
