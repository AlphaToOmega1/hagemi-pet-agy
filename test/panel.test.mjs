import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';
import { RendererBridge } from '../sidecars/pet/lib/cdp.mjs';
import { UI } from '../sidecars/pet/lib/lines.mjs';
import { elsewhereMessage, PanelServer, panelPage } from '../sidecars/pet/lib/panel.mjs';
import { readArt, rendererSource } from '../sidecars/pet/lib/renderer-source.mjs';

const TOKEN = 'secret-token-123';
const CLIENT = 'client-0001';

async function serve(options = {}) {
  const received = [];
  const server = new PanelServer({
    port: 0, token: TOKEN, holdMs: 200,
    files: { page: panelPage, script: () => 'window.ok = 1;', preload: () => '', art: readArt },
    onMessage: (message, client) => received.push({ message, client }),
    ...options,
  });
  const port = await server.start();
  const base = `http://127.0.0.1:${port}`;
  const post = (path, body, token = TOKEN) => fetch(base + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Sidecar-Token': token } : {}) }, body: JSON.stringify(body),
  });
  return { server, base, post, received };
}

test('the page and her art are served; everything else needs the token', async () => {
  const { server, base, post } = await serve();
  try {
    const page = await fetch(`${base}/`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /__hagemiCall/);
    assert.equal(await (await fetch(`${base}/pet.js`)).text(), 'window.ok = 1;');
    const art = await fetch(`${base}/art?name=idle`);
    assert.equal(art.status, 200);
    assert.ok((await art.text()).length > 1000);
    assert.equal((await fetch(`${base}/art?name=../../secrets`)).status, 404, 'art names are checked');

    assert.equal((await post('/send', { client: CLIENT, message: { type: 'ready' } }, '')).status, 401);
    assert.equal((await post('/send', { client: CLIENT, message: { type: 'ready' } }, 'wrong')).status, 401);
    assert.equal((await post('/events', { client: CLIENT }, '')).status, 401);
    const viaQuery = await fetch(`${base}/send?token=${TOKEN}`, { method: 'POST', body: JSON.stringify({ client: CLIENT, message: { type: 'ready' } }) });
    assert.equal(viaQuery.status, 200, 'the token may also come in the address, as the host passes it');
    assert.equal((await post('/send', { client: 'x', message: { type: 'ready' } })).status, 400, 'client ids are checked');
  } finally { await server.stop(); }
});

test('messages reach the sidecar, and the sidecar reaches the page', async () => {
  const { server, post, received } = await serve();
  try {
    await post('/send', { client: CLIENT, message: { type: 'ready' } });
    assert.equal(received[0].message.type, 'ready');
    const client = received[0].client;
    assert.equal(client.ready, true);
    assert.equal(client.transport, server);

    server.broadcast({ t: 'say', text: 'nya' });
    const first = await (await post('/events', { client: CLIENT, cursor: 0 })).json();
    assert.deepEqual(first.messages.map(item => item.message.text), ['nya']);
    assert.ok(first.instance);

    // A held poll answers as soon as something arrives.
    const waiting = post('/events', { client: CLIENT, cursor: first.messages.at(-1).seq });
    setTimeout(() => server.post(client, { t: 'react', gesture: 'hop' }), 30);
    const second = await (await waiting).json();
    assert.deepEqual(second.messages.map(item => item.message.t), ['react']);

    // Nothing new: the poll comes back empty after the hold.
    const third = await (await post('/events', { client: CLIENT, cursor: second.messages.at(-1).seq })).json();
    assert.deepEqual(third.messages, []);
  } finally { await server.stop(); }
});

test('unacknowledged messages are sent again, and only the latest facts are kept', async () => {
  const { server, post, received } = await serve();
  try {
    await post('/send', { client: CLIENT, message: { type: 'ready' } });
    const client = received[0].client;
    server.post(client, { t: 'facts', state: 'idle' });
    server.post(client, { t: 'say', text: 'hi' });
    server.post(client, { t: 'facts', state: 'thinking' });
    server.post(client, { t: 'heartbeat' });
    const first = await (await post('/events', { client: CLIENT, cursor: 0 })).json();
    assert.deepEqual(first.messages.map(item => item.message.t), ['say', 'heartbeat']);
    const again = await (await post('/events', { client: CLIENT, cursor: 0 })).json();
    assert.deepEqual(again.messages.map(item => item.message.t), ['say', 'heartbeat'], 'a lost answer is not a lost message');
  } finally { await server.stop(); }
});

test('broadcasts skip pages that are not ready, and closed panes are forgotten', async () => {
  let now = 0;
  const { server, post, received } = await serve({ now: () => now, dropAfterMs: 1000 });
  try {
    await post('/send', { client: CLIENT, message: { type: 'presence' } });
    const client = received[0].client;
    server.broadcast({ t: 'say', text: 'not yet' });
    assert.equal(client.queue.length, 0);
    now += 5000;
    server.dropStale();
    assert.equal(server.count, 0);
    assert.equal(client.closed, true);
    server.post(client, { t: 'say', text: 'too late' });
    assert.equal(client.queue.length, 0);
  } finally { await server.stop(); }
});

test('the side pane runs the same renderer, allowed inside a frame', () => {
  const floating = rendererSource().source, embedded = rendererSource({ embedded: true }).source;
  assert.match(floating, /window !== window\.top/);
  assert.doesNotMatch(embedded, /window !== window\.top/);
  assert.match(embedded, /embedded: true/);
  assert.doesNotThrow(() => new Function(embedded));
});

test('the manifest asks the host for a side pane view', () => {
  const manifest = JSON.parse(readFileSync(new URL('../sidecars/pet/sidecar.json', import.meta.url), 'utf8'));
  assert.equal(manifest.has_web_ui, true);
  assert.deepEqual(manifest.ui_config.views.map(view => [view.path, view.entrypoint]), [['/', 'SIDECAR_UI_ENTRYPOINT_AUX_PANE']]);
});

test('without a DevTools port she reports no floating windows, once, and keeps checking', async () => {
  const logs = [], windows = [];
  const bridge = new RendererBridge({ onMessage() {}, onWindows: count => windows.push(count), log: line => logs.push(line), profile: mkdtempSync(join(tmpdir(), 'hagemi-profile-')) });
  await assert.rejects(bridge.targets(), error => error.code === 'NO_PORT');
  await bridge.tick();
  await bridge.tick();
  assert.deepEqual(windows, [0]);
  assert.equal(logs.length, 1, 'the reason is logged once, not every three seconds');
  assert.match(logs[0], /--remote-debugging-port/);
  assert.equal(bridge.health.state, 'retrying');
});

test('the desktop window gets its own renderer and is told apart from the side pane', async () => {
  const { server, base, post, received } = await serve({ files: { page: panelPage, script: host => `window.host = '${host}';`, preload: () => '', art: readArt } });
  try {
    assert.equal(await (await fetch(`${base}/pet.js?host=desktop`)).text(), "window.host = 'desktop';");
    assert.equal(await (await fetch(`${base}/pet.js?host=evil`)).text(), "window.host = 'pane';", 'unknown hosts get the pane renderer');
    await post('/send', { client: CLIENT, message: { type: 'ready', host: 'desktop' } });
    assert.equal(received[0].client.host, 'desktop');
    await post('/send', { client: 'client-0002', message: { type: 'ready', host: 'window' } });
    assert.equal(received[1].client.host, 'pane');
  } finally { await server.stop(); }
});

test('a chat message may carry a screenshot, but not an endless one', async () => {
  const { server, post, received } = await serve();
  try {
    const image = 'A'.repeat(2 * 1024 * 1024);
    assert.equal((await post('/send', { client: CLIENT, message: { type: 'chat_send', text: 'look', image } })).status, 200);
    assert.equal(received[0].message.image.length, image.length);
    const huge = await post('/send', { client: CLIENT, message: { type: 'chat_send', image: 'A'.repeat(9 * 1024 * 1024) } }).catch(() => null);
    assert.ok(!huge || huge.status >= 400, 'oversized bodies are refused');
    assert.equal(received.length, 1);
  } finally { await server.stop(); }
});

test('the page shows a card with actions while she floats on the desktop', () => {
  const page = panelPage();
  assert.match(page, /id="card"/);
  assert.match(page, /type: ?'desktop'/);
});

test('the pane reports its conversation as it comes into view', () => {
  const page = panelPage();
  assert.match(page, /IntersectionObserver/);
  assert.match(page, /type: ?'focus'/);
});

test('dropping a client tells the owner once', async () => {
  const dropped = [];
  const { server, post } = await serve({ onDrop: client => dropped.push(client.id) });
  try {
    await post('/send', { client: CLIENT, message: { type: 'focus', conversationId: 'c', visible: true } });
    const client = server.clients.get(CLIENT);
    server.drop(client);
    server.drop(client);
    assert.deepEqual(dropped, [CLIENT]);
  } finally { await server.stop(); }
});

test('a stale pane dropped while suspended is told to reload when it resumes polling', async () => {
  let now = 0;
  const { server, post, received } = await serve({ now: () => now, dropAfterMs: 1000 });
  try {
    await post('/send', { client: CLIENT, message: { type: 'ready' } });
    const client = received[0].client;
    server.post(client, elsewhereMessage('desktop', UI.zhs));
    const first = await (await post('/events', { client: CLIENT, cursor: 0 })).json();
    assert.equal(first.messages.length, 1);
    const cursor = first.messages[0].seq;

    now += 5000;
    server.dropStale();
    assert.equal(server.count, 0);

    // Resuming with a non-zero cursor from before the drop triggers a reload rather than losing future updates.
    const resumed = await (await post('/events', { client: CLIENT, cursor })).json();
    assert.deepEqual(resumed.messages.map(item => item.message.t), ['reload']);
    assert.equal(server.count, 0);
  } finally { await server.stop(); }
});

test('elsewhereMessage builds localized cards for desktop mode and plain notes for window mode', () => {
  const en = elsewhereMessage('desktop', UI.en);
  assert.equal(en.t, 'elsewhere');
  assert.equal(en.where, 'desktop');
  assert.equal(en.card.title, UI.en.pane_desktop_title);
  assert.equal(en.card.text, UI.en.pane_desktop_text);
  assert.deepEqual(en.card.actions.map(a => a.label), [UI.en.pane_chat, UI.en.pane_settings, UI.en.pane_back]);

  const zhs = elsewhereMessage('desktop', UI.zhs);
  assert.equal(zhs.card.title, UI.zhs.pane_desktop_title);
  assert.deepEqual(zhs.card.actions.map(a => a.label), [UI.zhs.pane_chat, UI.zhs.pane_settings, UI.zhs.pane_back]);

  const win = elsewhereMessage('window', UI.en);
  assert.equal(win.card, null);
  assert.equal(win.text, UI.en.panel_elsewhere);
});

test('the away card updates its language in place when a new elsewhere message arrives', async () => {
  const script = panelPage().match(/<script>([\s\S]*)<\/script>/)?.[1];
  assert.ok(script);

  const makeEl = tag => {
    const classes = new Set();
    const el = {
      tag, textContent: '', src: '', className: '', children: [], listeners: new Map(),
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
        contains: c => classes.has(c),
      },
      replaceChildren(...items) { el.children = [...items]; },
      appendChild(child) { el.children.push(child); return child; },
      addEventListener(type, fn) { el.listeners.set(type, fn); },
      querySelector(sel) { return el._parts?.[sel] || null; },
    };
    return el;
  };
  const note = makeEl('div'), card = makeEl('div');
  const title = makeEl('b'), text = makeEl('p'), actions = makeEl('div'), petImg = makeEl('img');
  card._parts = { b: title, p: text, '.actions': actions, '.pet': petImg };

  let seq = 0, artFetches = 0, disposed = 0;
  const pendingPolls = [];
  const nextPoll = () => new Promise(resolve => pendingPolls.push(resolve));
  const pushBatch = msgs => {
    const resolve = pendingPolls.shift();
    if (resolve) resolve({ ok: true, json: async () => ({ instance: 'i1', messages: msgs.map(message => ({ seq: ++seq, message })) }) });
  };

  let petScript = null;
  const head = {
    appendChild(node) {
      if (node.src?.startsWith('/pet.js')) petScript = node;
      return node;
    },
  };
  const context = {
    URLSearchParams,
    location: { search: '?token=t', reload() {} },
    crypto: { randomUUID: () => 'client-test-1' },
    document: {
      hidden: false, documentElement: { style: { setProperty() {} } }, head,
      getElementById: id => (id === 'note' ? note : id === 'card' ? card : null),
      createElement: tag => makeEl(tag),
      addEventListener() {},
    },
    window: {
      __hagemiPet: { receive() {}, dispose() { disposed++; } },
      addEventListener() {},
      parent: {},
    },
    sessionStorage: { getItem: () => null, setItem() {} },
    innerWidth: 400, innerHeight: 600,
    setInterval: () => 1, clearInterval() {}, setTimeout, clearTimeout,
    fetch: async url => {
      if (url.startsWith('/art')) { artFetches++; return { ok: true, text: async () => 'AQ==' }; }
      if (url.startsWith('/events')) return nextPoll();
      return { ok: true, json: async () => ({}) };
    },
  };
  context.window.window = context.window;
  vm.runInNewContext(script, context);
  assert.ok(petScript?.onload);

  const pollPromise = petScript.onload();
  await new Promise(r => setImmediate(r));

  pushBatch([elsewhereMessage('desktop', UI.zhs)]);
  await new Promise(r => setImmediate(r));
  await new Promise(r => setImmediate(r));
  assert.equal(disposed, 1);
  assert.equal(card.classList.contains('show'), true);
  assert.equal(title.textContent, UI.zhs.pane_desktop_title);
  assert.deepEqual(actions.children.map(b => b.textContent), [UI.zhs.pane_chat, UI.zhs.pane_settings, UI.zhs.pane_back]);
  assert.equal(artFetches, 1);

  pushBatch([elsewhereMessage('desktop', UI.en)]);
  await new Promise(r => setImmediate(r));
  assert.equal(card.classList.contains('show'), true);
  assert.equal(note.classList.contains('show'), false);
  assert.equal(title.textContent, UI.en.pane_desktop_title);
  assert.equal(text.textContent, UI.en.pane_desktop_text);
  assert.deepEqual(actions.children.map(b => b.textContent), [UI.en.pane_chat, UI.en.pane_settings, UI.en.pane_back]);
  assert.equal(artFetches, 1, 'updating the card language reuses the loaded sprite');

  pushBatch([elsewhereMessage('window', UI.en)]);
  await new Promise(r => setImmediate(r));
  assert.equal(card.classList.contains('show'), false, 'switching to window mode hides the desktop card');
  assert.equal(note.classList.contains('show'), true);
  assert.equal(note.textContent, UI.en.panel_elsewhere);

  // End the poll loop cleanly via reload.
  pushBatch([{ t: 'reload' }]);
  await pollPromise;
});

// With Electron 45 on Windows, each reply the page left unread kept 2 MB of shared memory until the
// page closed, and the presence message alone goes out every 15 seconds.
test('the page reads every reply, even the ones it has no use for', async () => {
  const script = panelPage().match(/<script>([\s\S]*)<\/script>/)[1];
  const { server, base, received } = await serve();
  // Waits for something to happen, but never forever: the assertion after it says what is missing.
  const until = async check => {
    for (const end = Date.now() + 3000; !check() && Date.now() < end;) await new Promise(resolve => setTimeout(resolve, 5));
  };

  // Runs the page against the real server, noting each request as it is made and once its reply is read to the end.
  const open = token => {
    const requests = [], scripts = [], buttons = [];
    const element = tag => ({
      tag, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} }, src: '',
      replaceChildren() {}, appendChild(child) { if (child.tag === 'button') buttons.push(child); },
      addEventListener(type, fn) { this[`on${type}`] = fn; },
      querySelector(selector) { return (this[selector] ||= element(selector)); },
    });
    const window = { __hagemiPet: { receive() {}, dispose() {} }, addEventListener() {}, parent: {} };
    vm.runInNewContext(script, {
      URLSearchParams, window, location: { search: `?token=${token}`, reload() {} }, crypto: { randomUUID: () => CLIENT },
      document: {
        hidden: false, documentElement: element('html'), head: { appendChild: node => scripts.push(node) },
        getElementById: element, createElement: element, addEventListener() {},
      },
      sessionStorage: { getItem: () => null, setItem() {} }, innerWidth: 400, innerHeight: 600,
      // A failed poll waits on this before it tries again, so here it stops at the first failure.
      setInterval: () => 1, clearInterval() {}, setTimeout: () => 1,
      fetch: async (path, options) => {
        const request = { path: path.split('?')[0], status: 'pending', read: false };
        requests.push(request);
        const response = await fetch(base + path, options);
        request.status = response.status;
        const reader = name => async () => { const data = await response[name](); request.read = true; return data; };
        return { ok: response.ok, status: response.status, text: reader('text'), json: reader('json') };
      },
    });
    const load = src => scripts.find(node => node.src.startsWith(src)).onload();
    return { requests, buttons, load, call: message => window.__hagemiCall(JSON.stringify(message)) };
  };
  const names = requests => requests.map(({ path, status }) => `${path} ${status}`).sort();
  const allRead = async page => {
    await until(() => page.requests.every(request => request.read));
    assert.deepEqual(names(page.requests.filter(request => !request.read)), []);
  };

  try {
    const page = open(TOKEN);
    page.load('/preload.js');
    let ended = false;
    page.load('/pet.js').then(() => { ended = true; });
    page.call({ type: 'presence', visible: true });
    page.call({ type: 'art', name: 'idle' });
    page.call({ type: 'art', name: 'missing' });
    await until(() => received.length === 2);
    const { client } = received[0];
    server.post(client, elsewhereMessage('desktop', UI.en));
    await until(() => page.buttons.length);
    assert.ok(page.buttons.length, 'the away card has buttons');
    page.buttons[0].onclick();
    await until(() => received.length === 3);
    assert.deepEqual(received.map(({ message }) => message.type).sort(), ['desktop', 'focus', 'presence']);
    server.post(client, { t: 'reload' });
    await until(() => ended);
    assert.ok(ended, 'the poll ends when the page is told to reload');
    await allRead(page);
    const polls = page.requests.filter(({ path }) => path === '/events');
    assert.ok(polls.length && polls.every(({ status }) => status === 200));
    assert.deepEqual(names(page.requests.filter(({ path }) => path !== '/events')),
      ['/art 200', '/art 200', '/art 404', '/send 200', '/send 200', '/send 200']);

    const refused = open('wrong');
    refused.load('/pet.js');
    refused.call({ type: 'presence', visible: true });
    await allRead(refused);
    assert.deepEqual(names(refused.requests), ['/events 401', '/send 401']);
  } finally { await server.stop(); }
});
