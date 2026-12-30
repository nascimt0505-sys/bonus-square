// Runs the real handler against a local Postgres (TEST_DATABASE_URL) with stand-ins for the mail server, Google and Discord.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import pg from 'pg';

let smtp, inbox = {}, api, fake, origin, person = {}, sql, pushed = [], pushGone = [];
const listen = f => new Promise(r => { const s = http.createServer(f).listen(0, '127.0.0.1', () => r(s)); });
const at = s => 'http://127.0.0.1:' + s.address().port;
const sha = s => crypto.createHash('sha256').update(s).digest('base64url');
before(async () => {
  fake = await listen(async (req, res) => {
    let b = ''; for await (const c of req) b += c;
    const out = (s, o) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.url === '/push') { pushed.push({ key: req.headers.authorization, ...JSON.parse(b) }); return out(200, { id: 'x', ...(pushGone.length ? { errors: { invalid_player_ids: pushGone } } : {}) }); }
    if (req.url === '/token') { const f = new URLSearchParams(b); return f.get('code') === 'good' ? out(200, { access_token: 'at' }) : out(400, {}); }
    out(200, person);
  });
  // Just enough of a mail server to read the codes back.
  smtp = await new Promise(r => { const s = net.createServer(c => {
    let data = false, msg = ''; c.write('220 test\r\n');
    c.on('data', d => { for (const l of d.toString().split('\r\n')) {
      if (data) { if (l === '.') { data = false; inbox[/^To: (.+)$/m.exec(msg)[1]] = /code is (\d{6})/.exec(msg)[1]; msg = ''; c.write('250 ok\r\n'); } else msg += l + '\n'; }
      else if (/^DATA/.test(l)) { data = true; c.write('354 go\r\n'); } else if (l) c.write('250 ok\r\n'); } });
    c.on('error', () => {}); }).listen(0, '127.0.0.1', () => r(s)); });
  const f = at(fake);
  Object.assign(process.env, { DATABASE_URL: process.env.TEST_DATABASE_URL, SMTP_URL: `smtp://127.0.0.1:${smtp.address().port}/?ignoreTLS=true`, GMAIL_USER: 'scrabbler@x.co', GOOGLE_CLIENT_ID: 'g', GOOGLE_CLIENT_SECRET: 'gs', DISCORD_CLIENT_ID: 'd', DISCORD_CLIENT_SECRET: 'ds', GOOGLE_AUTH_URL: f + '/auth', GOOGLE_TOKEN_URL: f + '/token', GOOGLE_ME_URL: f + '/me', DISCORD_AUTH_URL: f + '/auth', DISCORD_TOKEN_URL: f + '/token', DISCORD_ME_URL: f + '/me', ONESIGNAL_URL: f + '/push', ONESIGNAL_API_KEY: 'k' });
  sql = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL, max: 1 });
  await sql.query('drop schema if exists scrabbler cascade');
  await sql.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  await sql.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  api = await listen((await import('./index.js')).default); origin = at(api);
});
after(async () => { api.close(); fake.close(); smtp.close(); await sql.end(); setTimeout(() => process.exit(), 200).unref(); });

const post = async (path, body, token) => { const r = await fetch(origin + '/api/' + path, { method: 'POST', headers: token ? { authorization: 'Bearer ' + token } : {}, body: JSON.stringify(body || {}) }); return { status: r.status, ...(await r.json()) }; };
const get = path => fetch(origin + path, { redirect: 'manual' });
const mail = async email => { assert.equal((await post('auth/email', { email })).ok, true); return (await post('auth/verify', { email, code: inbox[email] })).token; };
async function oauth(p, who, { to = 'web', code = 'good' } = {}) {
  person = who; const secret = crypto.randomBytes(32).toString('base64url');
  const s = new URL((await get(`/api/auth/start/${p}?claim=${sha(secret)}&to=${to}`)).headers.get('location')), state = s.searchParams.get('state');
  const url = `/api/auth/callback/${p}?state=${state}` + (code ? '&code=' + code : '&error=access_denied');
  return { secret, url, back: await get(url), start: s };
}
const handoff = loc => /code=([\w-]+)/.exec(loc)?.[1];
const game = (id, upd, x) => ({ k: 'g', id, upd, d: { id, upd, x } });

test('email sign-in, wrong code and bad address', async () => {
  assert.equal((await post('auth/email', { email: 'a@x.co' })).ok, true);
  assert.equal((await post('auth/email', { email: 'nope' })).error, 'bad_email');
  const code = inbox['a@x.co'], wrong = code === '000000' ? '000001' : '000000';
  assert.equal((await post('auth/verify', { email: 'a@x.co', code: wrong })).error, 'bad_code');
  const r = await post('auth/verify', { email: ' A@x.co ', code: code.slice(0, 3) + ' ' + code.slice(3) });
  assert.equal(r.email, 'a@x.co'); assert.equal(r.token.length, 43);
  assert.equal((await post('auth/verify', { email: 'a@x.co', code })).error, 'code_expired');
  await post('auth/email', { email: 'a@x.co' });
  const wrong2 = inbox['a@x.co'] === '111111' ? '222222' : '111111';
  const many = await Promise.all(Array.from({ length: 9 }, () => post('auth/verify', { email: 'a@x.co', code: wrong2 })));
  assert.equal(many.filter(m => m.error === 'bad_code').length, 5);
  assert.equal((await post('auth/verify', { email: 'a@x.co', code: inbox['a@x.co'] })).error, 'code_expired');
});
test('Google joins the account with the same proven email; an unproven Discord email does not', async () => {
  const t = await mail('join@x.co'); await post('sync', { items: [game('g1', 5, 'mine')] }, t);
  const g = await oauth('google', { sub: '1', email: 'Join@x.co', email_verified: true, name: 'J' });
  assert.ok(g.start.searchParams.get('code_challenge'));
  const s = await post('auth/finish', { code: handoff(g.back.headers.get('location')), secret: g.secret });
  assert.equal((await post('sync', {}, s.token)).items[0].d.x, 'mine');
  const d = await oauth('discord', { id: '9', email: 'join@x.co', verified: false, username: 'sneaky' });
  const e = await post('auth/finish', { code: handoff(d.back.headers.get('location')), secret: d.secret });
  assert.equal(e.email, null); assert.equal((await post('sync', {}, e.token)).items.length, 0);
});
test('a stolen link is useless without the secret, and everything works once', async () => {
  const a = await oauth('discord', { id: '10', email: 'd@x.co', verified: true, username: 'd' }), code = handoff(a.back.headers.get('location'));
  assert.equal((await post('auth/finish', { code, secret: 'wrong' })).error, 'expired');
  assert.ok((await post('auth/finish', { code, secret: a.secret })).token);
  assert.equal((await post('auth/finish', { code, secret: a.secret })).error, 'expired');
  assert.match((await get(a.url)).headers.get('location'), /error=expired/);
});
test('cancel, failure and the way back into the Android app', async () => {
  assert.match((await oauth('google', {}, { code: '' })).back.headers.get('location'), /error=cancelled/);
  assert.match((await oauth('google', {}, { code: 'bad' })).back.headers.get('location'), /error=failed/);
  const a = await oauth('discord', { id: '11', username: 'x' }, { to: 'app' });
  assert.match(await a.back.text(), /intent:\/\/signin\?code=[\w-]{43}#Intent;scheme=scrabbler;package=app\.tilenight\.friends;end/);
  assert.equal((await get('/api/auth/start/myspace?claim=' + 'a'.repeat(43))).status, 503);
  assert.equal((await get('/api/auth/start/constructor?claim=' + 'a'.repeat(43))).status, 503);
});
test('sync: newest wins, deletes travel, accounts stay apart', async () => {
  const t = await mail('s@x.co'), t2 = await mail('s@x.co'), other = await mail('o@x.co');
  let r = await post('sync', { since: 0, items: [game('a', 10, 1), { k: 'p', id: 'p1', upd: 1, d: { name: 'Al' } }] }, t);
  assert.equal(r.items.length, 2);
  await post('sync', { since: r.rev, items: [game('a', 9, 'old')] }, t2);
  assert.equal((await post('sync', {}, t2)).items.find(i => i.id == 'a').d.x, 1);
  await post('sync', { items: [{ k: 'g', id: 'a', upd: 11, del: true }] }, t2);
  r = await post('sync', { since: r.rev }, t); assert.deepEqual(r.items, [{ k: 'g', id: 'a', upd: 11, del: true }]);
  assert.equal((await post('sync', {}, other)).items.length, 0);
});
test('sync pages through a big history without gaps', async () => {
  const t = await mail('big@x.co');
  for (let b = 0; b < 5; b++) await post('sync', { since: 1e9, items: Array.from({ length: 190 }, (_, i) => game(`g${b}-${i}`, 1, 1)) }, t);
  const ids = new Set(); let since = 0, r; do { r = await post('sync', { since }, t); r.items.forEach(i => ids.add(i.id)); since = r.rev; } while (r.more);
  assert.equal(ids.size, 950);
});
test('two phones saving at once keep both games', async () => {
  const t = await mail('race@x.co');
  await Promise.all(Array.from({ length: 12 }, (_, i) => post('sync', { items: [game('r' + i, 1, i)] }, t)));
  const r = await post('sync', {}, t); assert.equal(r.items.length, 12); assert.equal(r.rev, 12);
});
test('puzzle progress: the copy that is further along wins, and older apps never see it', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@z.co', username: n, password: 'hunter22x' })).token, t = await mk('z_a'), other = await mk('z_b');
  const t2 = (await post('auth/password', { login: 'z_a', password: 'hunter22x' })).token, day = Math.floor(Date.now() / 864e5);
  const puz = async (tok, since, ...l) => (await post('sync', { puz: { since, items: l.map(([id, upd, d]) => ({ id, upd, d })) } }, tok)).puz, W = 'word:' + day, S = 'sudoku2:' + day;
  let r = await puz(t, 0, [W, 10, { g: ['crane'], ms: 5000 }], [S, 10, { g: [1], ms: 100 }]); assert.equal(r.items.length, 2); assert.equal(r.rev, 1);
  const one = async (...x) => (await puz(t2, 1e9, x)).items[0];
  assert.deepEqual((await one(W, 99, { g: [], ms: 4000 })).d.g, ['crane']);                              // less time played, so the winner comes back
  assert.deepEqual((await one(W, 5, { g: ['crane', 'slate'], ms: 9000 })).d.g, ['crane', 'slate']);
  assert.equal((await one(W, 6, { g: ['x'], ms: 1, done: 2, on: day })).d.done, 2);                      // finished beats unfinished
  assert.equal((await one(W, 7, { g: ['y'], ms: 99999 })).d.done, 2); assert.equal((await one(W, 1, { ms: 1, done: 1, on: day, r: 4 })).d.r, 4);
  assert.equal((await one(W, 2, { ms: 1, done: 1, on: day, r: 5 })).d.r, 5); assert.equal((await one(W, 1, { ms: 1, done: 1, on: day, r: 6 })).d.r, 5);
  // Games alone still work as before, and hold no puzzles
  r = await post('sync', { items: [game('a', 1, 1)] }, t); assert.equal(r.puz, undefined); assert.deepEqual(r.items.map(i => i.k), ['g']);
  assert.equal((await puz(other, 0)).items.length, 0);
  // Odd ones are left out without stopping the rest
  r = await post('sync', { items: [game('b', 1, 1)], puz: { items: [{ id: 'word:' + (day + 400), upd: 1, d: {} }, { id: '<b>:1', upd: 1, d: {} }, { id: 'fit:' + day, upd: 1, d: [] }, { id: 'rack:' + day, upd: 1, d: { x: 'y'.repeat(30000) } }, { id: 'fours:' + day, upd: 1, d: { ms: 1 } }] } }, t);
  assert.equal(r.status, 200); assert.deepEqual(r.puz.items.map(i => i.id).sort(), [S, W, 'fours:' + day].sort()); assert.equal((await post('sync', { puz: 1 }, t)).status, 400);
  // A long history comes in pages without gaps
  for (let b = 0; b < 5; b++) await puz(other, 1e9, ...Array.from({ length: 190 }, (_, i) => [`petals:${day - b * 190 - i}`, 1, { done: 1, on: 1, ms: 5, r: 3, f: ['word'] }]));
  await puz(other, 1e9, ['petals:' + (day - 951), 1, { ms: 5 }]);
  const all = async () => { const m = new Map(); let since = 0, r; do { r = await puz(other, since); r.items.forEach(i => m.set(i.id, i.d)); since = r.rev; } while (r.more); return m; };
  assert.equal((await all()).size, 951);
  // The daily visit trims the old ones down to their result
  await get('/api/alive'); await get('/api/alive'); const m = await all(); assert.equal(m.size, 950); assert.deepEqual(m.get('petals:' + (day - 300)), { done: 1, on: 1, ms: 5, r: 3 }); assert.deepEqual(m.get('petals:' + day).f, ['word']);
  await Promise.all([t, t2].map((k, i) => puz(k, 0, [`cross:${day - i}`, 1, { ms: 1 }]))); assert.equal((await puz(t, 0)).items.filter(i => i.id.startsWith('cross')).length, 2);
  await post('delete-account', {}, other); assert.equal((await sql.query(`select count(*)::int as n from scrabbler.puzzles where id like 'petals%'`)).rows[0].n, 0);
  await sql.query('delete from scrabbler.hits');  // every test signs up from one address, which has a limit
});
test('bad input and future clocks', async () => {
  const t = await mail('bad@x.co');
  assert.equal((await post('sync', {}, 'x'.repeat(43))).status, 401); assert.equal((await post('sync', {})).status, 401);
  for (const i of [{ k: 'z', id: 'a', upd: 1, d: {} }, { k: 'g', id: '<b>', upd: 1, d: {} }, { k: 'g', id: 'a', upd: 'x', d: {} }]) assert.equal((await post('sync', { items: [i] }, t)).status, 400);
  assert.equal((await post('sync', { items: [game('a', 1, 'y'.repeat(50000))] }, t)).status, 413);
  await post('sync', { items: [game('f', 9e15, 1)] }, t); assert.ok((await post('sync', {}, t)).items[0].upd < Date.now() + 4e5);
  assert.equal((await post('nothing')).status, 404);
});
test('too many codes to one address', async () => {
  let last; for (let i = 0; i < 6; i++) last = await post('auth/email', { email: 'flood@x.co' }); assert.equal(last.error, 'too_many');
});
test('password accounts: sign up, sign in by email or username, and clashes', async () => {
  const up = (email, username, password = 'hunter22x') => post('auth/signup', { email, username, password });
  const a = await up('Pw@x.co', 'Tris_1'); assert.equal(a.token.length, 43); assert.equal(a.email, 'pw@x.co'); assert.equal(a.username, 'Tris_1');
  await post('sync', { items: [game('a', 1, 1)] }, a.token);
  for (const login of ['PW@x.co', 'tris_1']) { const r = await post('auth/password', { login, password: 'hunter22x' }), s = await post('sync', {}, r.token); assert.equal(s.items.length, 1); assert.equal(s.username, 'Tris_1'); }
  assert.equal((await post('auth/password', { login: 'pw@x.co', password: 'hunter22y' })).error, 'bad_login');
  assert.equal((await post('auth/password', { login: 'nobody', password: 'hunter22x' })).error, 'bad_login');
  assert.equal((await up('pw@x.co', 'other')).error, 'email_taken'); assert.equal((await up('pw2@x.co', 'TRIS_1')).error, 'username_taken');
  assert.equal((await up('pw2@x.co', 'a b')).error, 'bad_username'); assert.equal((await up('pw2@x.co', 'okay', 'short')).error, 'bad_password');
  const b = await up('pw2@x.co', 'second');
  assert.equal((await post('username', { username: 'tris_1' }, b.token)).error, 'username_taken');
  assert.equal((await post('username', { username: 'third' }, b.token)).username, 'third'); assert.equal((await post('sync', {}, b.token)).username, 'third');
  assert.equal((await sql.query(`select count(*)::int as n from scrabbler.identities where secret like '%hunter%'`)).rows[0].n, 0);
  await mail('proven@x.co'); assert.equal((await up('proven@x.co', 'squatter')).error, 'email_taken');
});
test('proving an address takes over an unproven password account', async () => {
  const a = await post('auth/signup', { email: 'own@x.co', username: 'owner', password: 'stranger1' });
  const t = await mail('own@x.co');
  assert.equal((await post('sync', {}, a.token)).status, 401);
  assert.equal((await post('auth/password', { login: 'own@x.co', password: 'stranger1' })).error, 'bad_login');
  assert.equal((await post('sync', {}, t)).username, 'owner');
});
test('friends: ask, accept, what each side can see, and remove', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@fr.co', username: n, password: 'hunter22x' })).token;
  const [a, b, c] = [await mk('fr_a'), await mk('Fr_B'), await mk('fr_c')], card = { c: 2, e: '', a: 'kit', xp: 300, games: 9, wins: 4, fin: 8, best: 401, big: 80, bingos: 3, style: [80, 20, 40, 60], got: ['win', '<b>'], m: '2026-12', mw: 2, mg: 3, email: 'leak@x.co' };
  assert.equal((await post('card', { card }, a)).ok, true); assert.equal((await post('friends', { card }, b)).friends.length, 0);
  assert.equal((await post('friends/add', { username: 'nobody_here' }, a)).error, 'no_user'); assert.equal((await post('friends/add', { username: 'FR_A' }, a)).error, 'self');
  let r = await post('friends/add', { username: 'fr_b' }, a); assert.deepEqual(r.sent.map(x => [x.username, x.card]), [['Fr_B', undefined]]); assert.equal(r.friends.length, 0);
  assert.equal((await post('friends/add', { username: 'fr_b' }, a)).sent.length, 1);
  r = await post('friends', {}, b); assert.deepEqual(r.asks[0].card, { c: 2, e: '', a: 'kit', t: '', xp: 300 }); const { id } = r.asks[0];
  assert.equal((await post('friends/accept', { id }, a)).error, 'gone'); assert.equal((await post('friends/accept', { id }, c)).error, 'gone'); await post('friends/remove', { id }, c);
  r = await post('friends/accept', { id }, b); assert.equal(r.friends[0].username, 'fr_a'); assert.equal(r.friends[0].card.best, 401); assert.deepEqual(r.friends[0].card.got, ['win']); assert.equal(r.friends[0].card.email, undefined);
  // The developer's avatar is taken off everyone else's card, and only a marked account is told it has it.
  const pic = async () => (await post('friends', {}, b)).friends[0].card.a;
  await post('card', { card: { ...card, a: 'bubbles' } }, a); assert.equal(await pic(), ''); assert.equal((await post('sync', {}, a)).dev, null);
  await sql.query(`update scrabbler.users set dev=true where username='fr_a'`);
  await post('card', { card: { ...card, a: 'bubbles' } }, a); assert.equal(await pic(), 'bubbles'); assert.equal((await post('sync', {}, a)).dev, true);
  await post('card', { card }, a);
  assert.equal((await post('friends/add', { username: 'fr_a' }, b)).error, 'already');
  await Promise.all([post('friends/add', { username: 'fr_c' }, a), post('friends/add', { username: 'fr_a' }, c)]);
  assert.equal((await post('friends', {}, a)).friends.length, 2);
  assert.equal((await post('friends/remove', { id }, a)).friends.length, 1); assert.equal((await post('friends', {}, b)).friends.length, 0);
  await post('delete-account', {}, c); assert.equal((await post('friends', {}, a)).friends.length, 0);
  assert.equal((await post('friends', {})).status, 401); assert.equal((await post('friends/accept', { id: "x'" }, a)).status, 400); assert.equal((await post('card', { card: [] }, a)).status, 400);
  await sql.query(`update scrabbler.users set username=null where username='Fr_B'`); assert.equal((await post('friends/add', { username: 'fr_a' }, b)).error, 'need_username');
});
test('online status: friends only, away at once, old signs of life, and hiding both ways', async () => {
  const t = {}; for (const u of ['on_a', 'on_b', 'on_c']) t[u] = (await post('auth/signup', { username: u, email: u + '@on.co', password: 'password1' })).token;
  const say = (u, b) => post('online', b, t[u]);
  await post('friends/add', { username: 'on_b' }, t.on_a); await say('on_a'); assert.deepEqual((await say('on_b')).online, []); // only asked so far
  await post('friends/add', { username: 'on_a' }, t.on_b); const { id } = (await post('friends', {}, t.on_a)).friends[0];
  const r = await say('on_a'); assert.deepEqual([r.hide, r.online], [false, [id]]); assert.deepEqual((await say('on_b')).online, [id]); assert.deepEqual((await say('on_c')).online, []);
  await say('on_b', { away: true }); assert.deepEqual((await say('on_a')).online, []);
  await say('on_b'); await sql.query(`update scrabbler.users set seen=now()-interval '3 minutes' where username='on_b'`); assert.deepEqual((await say('on_a')).online, []);
  assert.deepEqual((({ hide, online }) => ({ hide, online }))(await say('on_b', { hide: true })), { hide: true, online: [] });
  assert.equal((await say('on_b')).hide, true); assert.deepEqual((await say('on_a')).online, []); // a second phone doesn't switch it back on
  assert.deepEqual((await say('on_b', { hide: false })).online, [id]); assert.deepEqual((await say('on_a')).online, [id]);
  assert.ok(!('seen' in (await post('friends', {}, t.on_a)).friends[0])); assert.equal((await post('online', {})).status, 401);
});
test('finding people: part of a username, best match first, usernames only', async () => {
  const t = {}; for (const u of ['Findme', 'xfind', 'find', 'a_b.c', ...Array.from({ length: 8 }, (_, i) => 'zz_find' + i)]) t[u] = u === 'a_b.c' || u.length < 7 ? (await post('auth/signup', { username: u, email: u.replace(/\W/g, '') + '@find.co', password: 'password1' })).token : null;
  for (const u of Object.keys(t).filter(u => !t[u])) await sql.query('insert into scrabbler.users (username) values ($1)', [u]);
  const f = (q, who = t['a_b.c']) => post('friends/find', { q }, who);
  let r = await f(' FIND '); assert.deepEqual(r.names.slice(0, 3), ['find', 'Findme', 'xfind']); assert.equal(r.names.length, 8); assert.equal(r.more, true); assert.deepEqual(Object.keys(r).sort(), ['more', 'names', 'status']);
  r = await f('indm'); assert.deepEqual([r.names, r.more], [['Findme'], false]);
  assert.deepEqual((await f('findme', t.Findme)).names, []); assert.deepEqual((await f('a_b', t.find)).names, ['a_b.c']); assert.deepEqual((await f('__', t.find)).names, []);
  for (const bad of ['f', '', '%%', 'a@b', null, 'x'.repeat(21)]) assert.equal((await f(bad)).status, 400);
  assert.equal((await f('find', 'nope')).status, 401);
});
test('friends on a puzzle: scores of accepted friends only, never their answers', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@d.co', username: n, password: 'hunter22x' })).token;
  const [a, b, c] = [await mk('d_a'), await mk('d_b'), await mk('d_c')], day = (days, t = a) => post('friends/day', { days }, t);
  const put = (name, id, done, state) => sql.query(`insert into scrabbler.puzzles (user_id,id,day,done,upd,rev,state) select id,$2,$3,$4,1,1,$5 from scrabbler.users where username=$1`, [name, id, +id.split(':')[1], done, JSON.stringify({ done, ...state })]);
  await post('card', { card: { c: 1, a: 'kit', xp: 10, best: 400 } }, b);
  await put('d_b', 'word:20815', 1, { g: ['crane', 'later'], r: 2, ms: 61000.4 }); await put('d_b', 'sudoku2:20815', 1, { r: 0, ms: 5000 }); await put('d_b', 'fours:20815', 2, { r: 'x<b>', ms: -4 }); await put('d_b', 'rack:20815', 0, { b: 'cat' }); await put('d_b', 'word:20814', 1, { r: 3 }); await put('d_b', 'big:20814', 1, { r: 1, ms: 9 }); await put('d_c', 'word:20815', 1, { r: 1 });
  assert.deepEqual((await day([20815])).list, []); await post('friends/add', { username: 'd_b' }, a); await post('friends/add', { username: 'd_c' }, a); assert.deepEqual((await day([20815])).list, []);
  await post('friends/add', { username: 'd_a' }, b);
  const card = { c: 1, e: '', a: 'kit', t: '', xp: 10 }, base = { name: 'd_b', card, n: 20815 }, byG = l => l.sort((x, y) => x.g < y.g ? -1 : 1);
  assert.deepEqual(byG((await day([20815])).list), [{ ...base, g: 'fours', l: 0, done: 2, r: null, ms: 0 }, { ...base, g: 'sudoku', l: 2, done: 1, r: 0, ms: 5000 }, { ...base, g: 'word', l: 0, done: 1, r: 2, ms: 61000 }]);
  assert.equal((await day([20815, 20814])).list.length, 5); assert.deepEqual((await day([20815], b)).list, []); assert.deepEqual((await day([20815], c)).list, []);
  await post('sync', { items: [{ k: 's', id: 'set', upd: 1, d: { pzShare: false } }] }, b); assert.deepEqual((await day([20815])).list, []);
  await post('sync', { items: [{ k: 's', id: 'set', upd: 2, d: { pzShare: true } }] }, b); assert.equal((await day([20815])).list.length, 3);
  for (const bad of [undefined, [], [1, 2, 3], ['1'], [-1], [1.5], 20815]) assert.equal((await day(bad)).status, 400); assert.equal((await day([1], 'nope')).status, 401);
  const [f] = (await post('friends', {}, a)).friends; await post('friends/remove', { id: f.id }, b); assert.deepEqual((await day([20815])).list, []);
  await sql.query('delete from scrabbler.hits');  // so the sign-ups here don't use up the hour's limit for the tests below
});
test('online games for three and four: turns, leaving, being left out, old apps', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@q.co', username: n, password: 'hunter22x' })).token;
  const T = []; for (const n of ['q_a', 'q_b', 'q_c', 'q_d']) T.push(await mk(n)); const [a, b, c, d] = T;
  for (const [n, t] of [['q_b', b], ['q_c', c], ['q_d', d]]) { await post('friends/add', { username: n }, a); await post('friends/add', { username: 'q_a' }, t); }
  const make = (usernames, t = a) => post('match/new', { usernames, many: 1 }, t), go = (id, n, o, t) => post('match/play', { id, n, many: 1, ...o }, t), one = async (id, t) => (await post('match', { id, many: 1 }, t)).list?.[0];
  const fix = (id, o) => sql.query('update scrabbler.matches set ' + Object.keys(o).map((k, i) => k + '=$' + (i + 2)).join() + ' where id=$1', [id, ...Object.values(o).map(v => typeof v === 'object' && !(v instanceof Date) ? JSON.stringify(v) : v)]);
  assert.equal((await make(['q_b', 'q_c'])).error, 'old_app'); assert.equal((await post('friends', {}, a)).friends[0].many, false);
  for (const t of T) await post('match', { many: 1 }, t); assert.equal((await post('friends', {}, a)).friends[0].many, true);
  assert.equal((await make(['q_a', 'q_c'], b)).error, 'not_friends'); assert.equal((await make(['q_b', 'Q_B'])).error, 'bad_request'); assert.equal((await make(['q_a', 'q_b'])).error, 'bad_request'); assert.equal((await make([])).error, 'bad_request'); assert.equal((await make(['q_b', 'q_c', 'q_d', 'q_e'])).error, 'bad_request');
  let g = (await make(['q_b', 'q_c', 'q_d'])).list[0]; const { id } = g;
  assert.deepEqual([g.me, g.bag, g.tiles, g.seats.map(s => s.username), g.foe, g.gone], [0, 72, [7, 7, 7, 7], ['q_a', 'q_b', 'q_c', 'q_d'], undefined, []]);
  // an app from before 3.32 hears nothing of it
  let l = await post('match', {}, b); assert.deepEqual([l.list.length, l.on.length], [0, 0]); assert.equal((await post('match', { id }, b)).error, 'gone'); l = await post('match', { many: 1 }, b); assert.deepEqual([l.list.length, l.on.length], [1, 1]);
  for (let n = 0; n < 4; n++) { assert.equal((await go(id, n, { do: 'pass' }, T[(n + 1) % 4])).error, 'not_your_turn'); g = (await go(id, n, { do: 'pass' }, T[n])).list[0]; assert.equal(g.cur, (n + 1) % 4); assert.equal(g.left, undefined); }
  // leaving out of turn, then on your own turn
  g = (await go(id, 0, { do: 'resign' }, c)).list[0]; assert.deepEqual([g.over, g.cur, g.gone, g.bag, g.tiles, g.rack], [undefined, 0, [2], 79, [7, 7, 0, 7], '']);
  assert.equal((await go(id, 5, { do: 'pass' }, c)).error, 'over'); l = await post('match', { many: 1 }, c); assert.deepEqual([l.list.length, l.on.length], [0, 0]);
  await go(id, 5, { do: 'pass' }, a); g = (await go(id, 6, { do: 'pass' }, b)).list[0]; assert.equal(g.over, 'pass'); assert.deepEqual([g.left[2], g.adj.length], ['', 4]);
  const tot = v => v.turns.reduce((t, x) => (t[x.p] += x.s, t), v.seats.map(() => 0)).map((n, i) => n + v.adj[i]); { const s = tot(g); assert.ok(s[2] < Math.min(s[0], s[1], s[3])); }
  l = await post('match', { many: 1 }, c); assert.equal(l.list[0].over, 'pass');
  // going out: the others pay
  g = (await make(['q_b', 'q_c'])).list[0]; await fix(g.id, { racks: ['CAT', 'QA', 'EE'], bag: '', turns: [{ p: 0, kind: 'play', s: 5, t: 1 }, { p: 1, kind: 'play', s: 90, t: 1 }] });
  g = (await go(g.id, 2, { do: 'play', tiles: [[111, 'C'], [112, 'A'], [113, 'T']] }, a)).list[0]; assert.deepEqual([g.over, g.adj], ['out', [13, -11, -2]]);
  // away for a week: the others go on, and the last one in wins
  g = (await make(['q_b', 'q_c'])).list[0]; await go(g.id, 0, { do: 'pass' }, a); assert.equal((await go(g.id, 1, { do: 'end' }, c)).error, 'too_soon'); await fix(g.id, { updated: new Date(Date.now() - 8 * 864e5), turns: [{ p: 0, kind: 'pass', s: 0, t: 1 }, { p: 1, kind: 'play', s: 90, t: 1 }] });
  assert.equal((await go(g.id, 2, { do: 'end' }, b)).error, 'too_soon'); g = (await go(g.id, 2, { do: 'end' }, c)).list[0]; assert.deepEqual([g.cur, g.gone, g.turns.at(-1).quit, g.over], [2, [1], 2, undefined]);
  g = (await go(g.id, 3, { do: 'resign' }, c)).list[0]; assert.deepEqual([g.over, g.adj, tot(g)], ['resign', [0, -91, -1], [0, -1, -1]]); assert.equal((await one(g.id, a)).over, 'resign');
  // two leaving at once can't both be last
  g = (await make(['q_b', 'q_c'])).list[0]; const r = await Promise.all([a, b, c].map(t => go(g.id, 0, { do: 'resign' }, t))); assert.equal(r.filter(x => x.error === 'over').length, 1); assert.equal((await one(g.id, a)).gone.length, 2);
  // five going with the same people, but the same pair can still start their own
  for (let i = 0; i < 5; i++) assert.ok((await make(['q_b', 'q_c'])).list); assert.equal((await make(['q_c', 'q_b'])).error, 'too_many_pair'); assert.ok((await make(['q_b'])).list); assert.ok((await make(['q_b', 'q_d'])).list);
});
test('online games: only friends, hidden racks, checked moves, and every way to end', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@m.co', username: n, password: 'hunter22x' })).token;
  const [a, b, c] = [await mk('m_a'), await mk('m_b'), await mk('m_c')], one = async (id, t) => (await post('match', { id }, t)).list[0];
  assert.equal((await post('match/new', { username: 'm_b' }, a)).error, 'not_friends');
  await post('friends/add', { username: 'm_b' }, a); assert.equal((await post('match/new', { username: 'm_b' }, a)).error, 'not_friends'); await post('friends/add', { username: 'm_a' }, b);
  const start = async () => (await post('match/new', { username: 'M_B' }, a)).list[0], fix = (id, o) => sql.query('update scrabbler.matches set ' + Object.keys(o).map((k, i) => k + '=$' + (i + 2)).join() + ' where id=$1', [id, ...Object.values(o).map(v => typeof v === 'object' ? JSON.stringify(v) : v)]);
  let g = await start(); const { id } = g; assert.deepEqual([g.me, g.cur, g.rack.length, g.bag, g.foeTiles, g.foe.username, g.left], [0, 0, 7, 86, 7, 'm_b', undefined]);
  let o = await one(id, b); assert.equal(o.me, 1); assert.notEqual(JSON.stringify(o).includes(g.rack) && o.rack !== g.rack, true); assert.equal((await one(id, b)).left, undefined);
  assert.equal((await post('match', { id }, c)).error, 'gone'); assert.equal((await post('match/play', { id, n: 0, do: 'pass' }, c)).error, 'gone'); assert.equal((await post('match', { id })).status, 401);
  assert.equal((await post('match/play', { id, n: 0, do: 'pass' }, b)).error, 'not_your_turn');
  await fix(id, { racks: ['CATSEE?', 'AAAAAAA'] });
  const play = (n, tiles, t) => post('match/play', { id, n, do: 'play', tiles }, t);
  assert.equal((await play(0, [[111, 'C'], [112, 'X']], a)).error, 'not_your_tiles'); assert.equal((await play(0, [[1, 'C'], [2, 'A']], a)).error, 'bad_move'); assert.equal((await play(0, [[111, 'C'], [112, 'T']], a)).error, 'bad_word');
  for (const bad of [null, [], 'CAT', [[111, 'CA']], [[-1, 'C']], [[111.5, 'C']], [[111, 'C'], [111, 'A']], [['112', 'C']], [[112, '.']]]) assert.equal((await play(0, bad, a)).status, 400);
  g = (await play(0, [[111, 'C'], [112, 'A'], [113, 'T']], a)).list[0]; assert.deepEqual([g.cur, g.turns.length, g.turns[0].s, g.turns[0].w, g.rack.length, g.bag, g.cells.slice(111, 114)], [1, 1, 10, 'CAT', 7, 83, 'CAT']);
  assert.equal((await play(0, [[114, 'S']], a)).error, 'moved'); assert.equal((await play(1, [[114, 'S']], a)).error, 'not_your_turn');
  assert.equal((await post('match/play', { id, n: 1, do: 'swap', tiles: 'Z' }, b)).error, 'not_your_tiles');
  o = (await post('match/play', { id, n: 1, do: 'swap', tiles: 'AAA' }, b)).list[0]; assert.deepEqual([o.rack.length, o.bag, o.cur], [7, 83, 0]);
  // two sends of the same turn at once: one wins
  await fix(id, { racks: ['S??????', 'AAAAAAA'] }); const two = await Promise.all([play(2, [[114, 'S']], a), play(2, [[114, 'S']], a)]); assert.deepEqual(two.map(r => r.error || 'ok').sort(), ['moved', 'ok']);
  // going out ends it and hands over the other player's points
  await fix(id, { racks: ['AAQ', 'A'], bag: '', cur: 1, skips: 0 }); o = (await play(3, [[97, 'A']], b)).list[0];
  assert.deepEqual([o.over, o.adj, o.left], ['out', [-12, 12], ['AAQ', '']]); assert.equal((await post('match/play', { id, n: 4, do: 'pass' }, a)).error, 'over');
  // four turns without a word
  g = await start(); for (let n = 0; n < 4; n++) o = await post('match/play', { id: g.id, n, do: 'pass' }, n % 2 ? b : a); assert.equal(o.list[0].over, 'pass'); assert.ok(o.list[0].adj.every(x => x <= 0));
  // giving up from in front still loses; a quiet game can be ended only after a week
  g = await start(); await fix(g.id, { turns: [{ p: 0, kind: 'play', s: 50, t: 1 }, { p: 1, kind: 'play', s: 20, t: 2 }] }); o = (await post('match/play', { id: g.id, n: 2, do: 'resign' }, a)).list[0]; assert.deepEqual([o.over, o.adj], ['resign', [-31, 0]]);
  g = await start(); assert.equal((await post('match/play', { id: g.id, n: 0, do: 'end' }, b)).error, 'too_soon'); await fix(g.id, { updated: new Date(Date.now() - 8 * 864e5) }); assert.equal((await post('match/play', { id: g.id, n: 0, do: 'end' }, a)).error, 'too_soon'); assert.equal((await post('match/play', { id: g.id, n: 0, do: 'end' }, b)).list[0].over, 'quiet');
  // the list only sends what changed, and names the games still going
  let l = await post('match', {}, a); assert.equal(l.list.length, 4); assert.equal(l.on.length, 0); await sql.query(`update scrabbler.matches set updated=now()-interval '1 minute'`);
  for (let i = 0; i < 5; i++) await start(); assert.equal((await post('match/new', { username: 'm_a' }, b)).error, 'too_many_pair'); l = await post('match', { since: l.at }, b); assert.deepEqual([l.list.length, l.on.length], [5, 5]);
  await post('delete-account', {}, b); assert.equal((await post('match', {}, a)).list.length, 0);
});
test('guessing a password is cut off', async () => {
  let last; for (let i = 0; i < 11; i++) last = await post('auth/password', { login: 'pw@x.co', password: 'guess' + i }); assert.equal(last.error, 'too_many');
});
test('sign out and delete account', async () => {
  const t = await mail('del@x.co'), t2 = await mail('del@x.co'); await post('sync', { items: [game('a', 1, 1)] }, t);
  await post('signout', {}, t); assert.equal((await post('sync', {}, t)).status, 401);
  await post('delete-account', {}, t2); assert.equal((await post('sync', {}, t2)).status, 401);
  assert.equal((await sql.query(`select (select count(*) from users where email='del@x.co')::int + (select count(*) from items where data->>'x'='1' and id='a' and user_id not in (select id from users))::int as n`)).rows[0].n, 0);
  assert.equal((await post('sync', {}, await mail('del@x.co'))).items.length, 0);
});

test('notifications: only phones that asked, the right words, and gone after signing out', async () => {
  await sql.query('delete from scrabbler.hits'); // the tests above have used up this hour's new accounts
  const mk = async n => (await post('auth/signup', { email: n + '@p.co', username: n, password: 'hunter22x' })).token, wait = () => new Promise(r => setTimeout(r, 150));
  const [a, b] = [await mk('p_a'), await mk('p_b')], S1 = '11111111-1111-4111-8111-111111111111', S2 = '22222222-2222-4222-8222-222222222222';
  const next = async () => { await wait(); const l = pushed; pushed = []; return l; }, count = async () => (await sql.query('select count(*)::int as n from scrabbler.pushes')).rows[0].n;
  await next(); assert.equal((await post('push', { sub: S1, turn: true })).status, 401); assert.equal((await post('push', { sub: 'x', turn: true }, a)).error, 'bad_request');
  await post('push', { sub: S1, turn: true, friend: true }, a); await post('push', { sub: S2, turn: true, friend: false }, b);
  await post('friends/add', { username: 'p_b' }, a); assert.equal((await next()).length, 0);  // b doesn't want these
  await post('push', { sub: S2, turn: true, friend: true }, b); const [ask] = (await post('friends', {}, b)).asks;
  await post('friends/accept', { id: ask.id }, b); await post('friends/accept', { id: ask.id }, b);
  let l = await next(); assert.equal(l.length, 1); assert.deepEqual([l[0].key, l[0].app_id, l[0].include_subscription_ids, l[0].contents.en, l[0].data.open], ['Key k', 'b8719664-0fe7-402a-93f9-57d3abfdf65c', [S1], 'p_b said yes. You can play each other online.', 'friends']);
  const id = (await post('match/new', { username: 'p_b' }, a)).list[0].id; assert.equal((await next()).length, 0);
  await sql.query('update scrabbler.matches set racks=$2 where id=$1', [id, '["CATXXXX","EEEEEEE"]']);
  assert.ok((await post('match/play', { id, n: 0, do: 'play', tiles: [[111, 'C'], [112, 'A'], [113, 'T']] }, a)).list);
  assert.equal((await post('match/play', { id, n: 0, do: 'pass' }, a)).error, 'moved');
  l = await next(); assert.equal(l.length, 1); assert.deepEqual([l[0].headings.en, l[0].include_subscription_ids, l[0].data.open, l[0].existing_android_channel_id], ['Your turn', [S2], 'match:' + id, 'turn']); assert.match(l[0].contents.en, /^p_a played CAT for \d+\.$/);
  await post('match/play', { id, n: 1, do: 'swap', tiles: 'E' }, b); assert.equal((await next())[0].contents.en, 'p_b swapped tiles.');
  await post('match/play', { id, n: 2, do: 'resign' }, a); assert.deepEqual((await next()).map(x => [x.headings.en, x.contents.en]), [['Game over', 'p_a gave up. You win!']]);
  { // three people: only the next one hears of a turn, and nobody when someone leaves out of turn
    const c = await mk('p_c'), S3 = '33333333-3333-4333-8333-333333333333', words = async () => (await next()).map(x => [x.include_subscription_ids[0], x.headings.en, x.contents.en]);
    await post('friends/add', { username: 'p_c' }, a); await post('friends/add', { username: 'p_a' }, c); await post('push', { sub: S3, turn: true, friend: false }, c); for (const t of [a, b, c]) await post('match', { many: 1 }, t); await next();
    const three = async () => (await post('match/new', { usernames: ['p_b', 'p_c'], many: 1 }, a)).list[0].id; let g = await three(); assert.deepEqual(await words(), []);
    await post('match/play', { id: g, n: 0, do: 'pass' }, a); assert.deepEqual(await words(), [[S2, 'Your turn', 'p_a passed.']]);
    await post('match/play', { id: g, n: 1, do: 'resign' }, a); assert.deepEqual(await words(), []);
    await post('match/play', { id: g, n: 2, do: 'resign' }, b); assert.deepEqual(await words(), [[S3, 'Game over', 'Everyone else left. You win!']]);
    g = await three(); await sql.query(`update scrabbler.matches set racks='["CAT","EEEE","AA"]',bag='' where id=$1`, [g]); await post('match/play', { id: g, n: 0, do: 'play', tiles: [[111, 'C'], [112, 'A'], [113, 'T']] }, a);
    assert.deepEqual((await words()).sort(), [[S2, 'Game over', 'p_a won with 16. You got -4.'], [S3, 'Game over', 'p_a won with 16. You got -2.']]);
    await post('signout', {}, c);
  }
  const id2 = (await post('match/new', { username: 'p_b' }, a)).list[0].id; await sql.query(`update scrabbler.matches set racks='["AAAAAAA","EEEEEEE"]' where id=$1`, [id2]);
  for (let n = 0; n < 4; n++) await post('match/play', { id: id2, n, do: 'pass' }, n % 2 ? b : a);
  assert.equal((await next()).at(-1).contents.en, 'You and p_b tied at -7.');
  // The same phone signing in as someone else moves over; a removed app is forgotten; signing out forgets the phone.
  await post('push', { sub: S1, turn: true }, b); assert.equal(await count(), 2);
  pushGone = [S1]; await post('friends/remove', { id: ask.id }, a); await post('friends/add', { username: 'p_b' }, a); await wait(); pushGone = []; assert.equal(await count(), 1);
  await post('signout', {}, b); assert.equal(await count(), 0);
  await next(); await get('/api/alive'); await get('/api/alive'); l = await next(); const news = l.filter(x => x.data.open === 'update'); l = l.filter(x => x.data.open !== 'update'); assert.equal(l.length, 2); assert.equal(l[0].idempotency_key, l[1].idempotency_key);
  const v = JSON.parse(readFileSync(new URL('../web/version.json', import.meta.url), 'utf8')), [major, minor] = v.name.split('.').map(Number);
  assert.equal(news.length, 2); assert.equal(news[0].idempotency_key, news[1].idempotency_key); assert.notEqual(news[0].idempotency_key, l[0].idempotency_key); assert.equal(news[0].headings.en, `Sqiggle ${v.name} is ready`); assert.deepEqual(news[0].filters, [{ field: 'tag', key: 'update', relation: 'exists' }, { field: 'tag', key: 'update', relation: '<', value: String(major * 1000 + minor) }]);
  assert.match(l[0].idempotency_key, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-a[0-9a-f]{3}-[0-9a-f]{12}$/); assert.equal(l[0].filters[0].key, 'daily');
});
test('nudges: friends only, not too soon, not too often, and gone once you play', async () => {
  await sql.query('delete from scrabbler.hits');
  const mk = async n => (await post('auth/signup', { email: n + '@n.co', username: n, password: 'hunter22x' })).token, wait = () => new Promise(r => setTimeout(r, 150));
  const [a, b, c] = [await mk('n_a'), await mk('n.b'), await mk('n_c')], S1 = '44444444-4444-4444-8444-444444444444', S2 = '55555555-5555-4555-8555-555555555555';
  const next = async () => { await wait(); const l = pushed; pushed = []; return l.map(x => [x.include_subscription_ids[0], x.headings.en, x.contents.en, x.data.open]); }, old = () => sql.query("update scrabbler.nudges set at=at-interval '5 hours'");
  await post('friends/add', { username: 'n.b' }, a); assert.equal((await post('nudge', { username: 'n.b' }, a)).error, 'not_friends'); await post('friends/add', { username: 'n_a' }, b);
  await post('push', { sub: S1, turn: false, friend: true }, a); await post('push', { sub: S2, turn: false, friend: false, nudge: true }, b); await next();
  assert.equal((await post('nudge', { username: 'n.b' })).status, 401); assert.equal((await post('nudge', { username: 'n.b' }, c)).error, 'not_friends');
  assert.equal((await post('nudge', { username: 'N.B' }, a)).ok, true); assert.deepEqual(await next(), [[S2, 'n_a nudged you', 'They want to play Sqiggle with you.', 'play:n_a']]);
  assert.equal((await post('nudge', { username: 'n.b' }, a)).error, 'nudged'); assert.equal((await post('nudge', { username: 'n_a' }, b)).ok, true); // the other way round still can, and an older app gets it with its friend news
  assert.deepEqual((await next()).map(x => x[0]), [S1]);
  let f = (await post('friends', {}, b)).friends[0]; assert.ok(Math.abs(f.nudge - Date.now()) < 6e4);
  const id = (await post('match/new', { username: 'n_a' }, b)).list[0].id; f = (await post('friends', {}, b)).friends[0]; assert.equal(f.nudge, undefined);
  await old(); assert.equal((await post('nudge', { id }, b)).error, 'your_turn'); assert.equal((await post('nudge', { id }, a)).error, 'too_soon'); assert.equal((await post('nudge', { id }, c)).error, 'gone');
  await sql.query("update scrabbler.matches set updated=now()-interval '2 hours' where id=$1", [id]);
  assert.equal((await post('nudge', { id }, a)).ok, true); assert.deepEqual(await next(), [[S2, 'n_a nudged you', 'They are waiting for your move.', 'match:' + id]]); assert.equal((await post('nudge', { id }, a)).error, 'nudged');
  assert.equal((await post('friends', {}, b)).friends[0].nudge, undefined);
  await post('push', { sub: S2, turn: true, friend: true, nudge: false }, b); await old(); assert.equal((await post('nudge', { id }, a)).ok, true); assert.deepEqual(await next(), []);
});
test('poker tables: friends only, nobody sees another hand, and no credit appears or vanishes', async () => {
  const mk = async n => (await post('auth/signup', { email: n + '@x.co', username: n, password: 'hunter22x' })).token;
  const names = ['t_a', 't_b', 't_c', 't_d'], tok = {}; for (const n of names) tok[n] = await mk(n); const [a, b, c, d] = names.map(n => tok[n]);
  for (const n of ['t_b', 't_c']) { await post('friends/add', { username: n }, a); await post('friends/add', { username: 't_a' }, tok[n]); }
  const open = (o, t = a) => post('table/new', { stake: 0, size: 6, fill: true, buy: 500, who: ['t_b', 't_c'], ...o }, t), go = (id, o, t) => post('table/play', { id, ...o }, t);
  const state = async id => (await sql.query('select state from scrabbler.tables where id=$1', [id])).rows[0]?.state, put = (id, s) => sql.query('update scrabbler.tables set state=$2 where id=$1', [id, JSON.stringify(s)]);
  const hurry = id => sql.query(`update scrabbler.tables set state=jsonb_set(state,'{due}',to_jsonb(floor(extract(epoch from clock_timestamp())*1000)-1)) where id=$1 and state->>'due' is not null`, [id]);
  assert.equal((await open()).error, 'old_app'); for (const n of names) await post('table', {}, tok[n]);
  assert.equal((await open({ who: ['t_d'] })).error, 'not_friends'); assert.equal((await open({ buy: 99 })).status, 400); assert.equal((await open({ stake: 1, buy: 100 })).status, 400); assert.equal((await post('table', {})).status, 401);
  // Apps before 3.51 don't know the bigger tables, so they aren't told about them
  assert.equal((await open({ stake: 4, buy: 100000 })).table.T.bb, 2000); assert.equal((await post('table', {}, b)).asks.length, 0); assert.equal((await post('online', {}, b)).asks.length, 0);
  assert.equal((await post('table', { big: 1 }, b)).asks[0].buy, 100000); assert.equal((await post('online', { big: 1 }, b)).asks.length, 1); await sql.query('delete from scrabbler.tables'); await sql.query('delete from scrabbler.chips');
  // Any amount from ten big blinds up, and friends at one table may bring different amounts
  { const v = (await open({ stake: 1, buy: 3333 })).table; assert.equal(v.T.seats[v.me].stack, 3333); assert.equal(v.T.buy, 3333); assert.equal((await go(v.id, { do: 'join', buy: 499 }, b)).status, 400); assert.equal((await go(v.id, { do: 'join', buy: 1e9 }, b)).status, 400);
    const w = (await go(v.id, { do: 'join', buy: 777 }, b)).table; assert.equal(w.T.seats[w.me].stack, 777); await sql.query('delete from scrabbler.tables'); await sql.query('delete from scrabbler.chips'); }
  // The blinds follow the amount, and only apps that know them hear about such a table
  assert.equal((await open({ stake: undefined, auto: 1, buy: 99 })).status, 400); assert.equal((await open({ stake: undefined, auto: 1, buy: 'x' })).status, 400);
  for (const [buy, bb] of [[100, 2], [500, 10], [2500, 50], [1700, 30], [2000000, 30000], [500000, 10000]]) {
    assert.equal((await open({ stake: undefined, auto: 1, buy })).table.T.bb, bb); const old = [10, 50, 200, 1000, 2000, 10000].includes(bb) ? 1 : 0;
    assert.equal((await post('table', { big: 1 }, b)).asks.length, old); assert.equal((await post('table', { big: 2 }, b)).asks.length, 1); await sql.query('delete from scrabbler.tables'); await sql.query('delete from scrabbler.chips'); }
  // Computer players fill the table, and give up their chairs to friends who come
  pushed = []; let r = await open(), id = r.table.id; assert.deepEqual(r.owed.map(x => x.n), [-500]); assert.equal(r.table.T.seats.length, 6); assert.equal(r.table.T.seats.filter(s => s.hum).length, 1);
  assert.equal((await open()).error, 'busy'); assert.deepEqual((await post('table', {}, b)).asks.map(x => [x.id, x.bb, x.buy, x.who]), [[id, 10, 500, ['t_a']]]); assert.equal((await post('online', {}, b)).asks.length, 1);
  assert.equal((await post('table', { id }, b)).error, 'gone'); assert.equal((await go(id, { do: 'join', buy: 500 }, d)).error, 'gone'); assert.equal((await go(id, { do: 'fold', k: 0 }, b)).error, 'gone');
  // The same line of credits comes until this phone says it has it, and never to another phone of theirs
  const a2 = (await post('auth/password', { login: 't_a', password: 'hunter22x' })).token; assert.deepEqual((await post('table', {}, a2)).owed, []); let l = await post('table', {}, a); assert.deepEqual([l.mine, l.owed.length], [id, 1]);
  assert.equal((await post('table', { got: l.owed.map(x => x.id) }, a)).owed.length, 0);
  r = await go(id, { do: 'start' }, a); assert.equal(r.table.T.n, 1);
  r = await go(id, { do: 'join', buy: 500 }, b); assert.equal(r.table.T.seats.length, 6); assert.ok(r.table.T.seats[r.table.me].fold); assert.equal((await post('table', {}, b)).asks.length, 0);
  // Several people play at once. purse is what each has outside the table.
  const purse = { t_a: -500, t_b: 0, t_c: 0 }, got = {}, cash = (n, r) => { const now = (r.owed || []).filter(x => !(got[n] ||= new Set()).has(x.id)); now.forEach(x => { got[n].add(x.id); purse[n] += x.n; }); };
  cash('t_b', r); r = await go(id, { do: 'join', buy: 100 }, c); cash('t_c', r);
  let hands = 0, shown = 0;
  const watch = async (n, v, real) => { const T = v.T, me = v.me; assert.equal(T.seats[me].name, n); assert.ok(!('deck' in T)); assert.ok(!/-4[0-9a-f]{3}-/.test(JSON.stringify(T))); // no ids of people
    T.seats.forEach((s, i) => { if (i !== me && s.c.some(x => x !== null)) { assert.ok(T.over?.shown && !s.fold); shown++; } }); };
  const round = async (id, who, moves) => { for (let k = 0; k < moves; k++) { await hurry(id); const vs = await Promise.all(who.map(n => post('table', { id }, tok[n]))); 
    for (const [i, v] of vs.entries()) { if (!v.table) continue; cash(who[i], v); await watch(who[i], v.table); hands = Math.max(hands, v.table.T.n); const T = v.table.T;
      if (T.over && T.seats[v.table.me].stack < T.bb) cash(who[i], await go(id, { do: 'more', buy: T.buy }, tok[who[i]]));
      if (T.turn === v.table.me) { const o = { do: ['call', 'call', 'fold', 'raise'][k % 4], k: T.k, to: T.cur + T.min * 2 }; const x = await Promise.all([go(id, o, tok[who[i]]), go(id, o, tok[who[i]])]); for (const y of x) { assert.ok(y.table || ['moved', 'bad_request'].includes(y.error), y.error); cash(who[i], y); } assert.ok(x.filter(y => y.table).length < 2); } } } };
  await round(id, ['t_a', 't_b', 't_c'], 220); assert.ok(hands > 4, hands + ' hands'); assert.ok(shown > 0);
  // Out of turn, and with a stale count
  let T = (await post('table', { id }, a)).table.T; const s0 = await state(id); if (s0.turn >= 0 && s0.seats[s0.turn].id) { const n = s0.seats[s0.turn].name; assert.equal((await go(id, { do: 'fold', k: s0.k }, tok[names.slice(0, 3).find(x => x !== n)])).error, 'moved'); assert.equal((await go(id, { do: 'fold', k: s0.k - 1 }, tok[n])).error, 'moved'); }
  // Leaving pays out what is left on the table; the last one to go closes it
  for (const n of ['t_a', 't_b', 't_c']) { const s = (await state(id)).seats.find(s => s.name === n), was = purse[n]; r = await go(id, { do: 'leave' }, tok[n]); assert.equal(r.table, null); cash(n, r); assert.equal(purse[n] - was, s.stack); }
  assert.equal(await state(id), undefined); assert.equal((await post('table', { id }, a)).error, 'gone');
  // Without computer players: people's credits only move between them, whatever they do
  for (const n of names) purse[n] = 0; r = await open({ fill: false, size: 3 }); id = r.table.id; cash('t_a', r); assert.equal(r.table.T.seats.length, 1); assert.equal((await go(id, { do: 'start' }, a)).error, 'alone');
  cash('t_b', await go(id, { do: 'join', buy: 500 }, b)); cash('t_c', await go(id, { do: 'join', buy: 500 }, c)); await go(id, { do: 'start' }, b);
  const total = async () => { const s = await state(id); return names.reduce((t, n) => t + (purse[n] || 0), 0) + s.seats.reduce((t, x) => t + x.stack + (s.over ? 0 : x.put), 0); };
  for (let k = 0; k < 12; k++) { await round(id, ['t_a', 't_b', 't_c'], 12); assert.equal(await total(), 0); }
  // Someone walks out in the middle of a hand: their bet stays in the pot
  for (let k = 0; k < 60; k++) { const s = await state(id); if (!s.over && s.seats.every(x => x.put > 0 && !x.fold)) break; await round(id, ['t_a', 't_b', 't_c'], 1); }
  cash('t_a', await go(id, { do: 'leave' }, a)); await hurry(id); await round(id, ['t_b', 't_c'], 40); assert.equal(await total(), 0);
  // A person who does nothing twice sits out, and the table stands still when nobody looks
  let s = await state(id); for (const x of s.seats) x.stack = Math.max(x.stack, 100); await put(id, s);
  for (let k = 0; k < 30; k++) { await hurry(id); await post('table', { id }, b); await post('table', { id }, c); } s = await state(id); assert.ok(s.seats.some(x => x.away)); assert.equal(s.wait, 1); assert.equal(s.due, null);
  for (const t of [b, c]) await go(id, { do: 'back' }, t); assert.ok((await state(id)).due); await hurry(id); const n0 = (await post('table', { id }, b)).table.T.n; assert.equal(n0, s.n + 1);
  // Nobody asked for minutes: whoever's turn it is still has their time
  s = await state(id); s.due -= 6e5; s.seats.forEach(x => x.seen -= 1e5); await put(id, s); r = await post('table', { id }, b); assert.equal(r.table.T.turn, s.turn); assert.equal(r.table.T.over, null); assert.ok(r.table.left > 1000);
  // Tables nobody comes back to are paid out
  await sql.query(`update scrabbler.tables set updated=now()-interval '2 days'`); assert.equal((await fetch(origin + '/api/alive')).status, 200); assert.equal(await state(id), undefined); assert.ok((await post('table', {}, b)).owed.some(x => x.n > 0));
  // No thanks
  r = await open({ who: ['t_b'] }); id = r.table.id; assert.equal((await go(id, { do: 'no' }, b)).asks.length, 0); await go(id, { do: 'invite', who: ['t_b'] }, a); assert.equal((await post('table', {}, b)).asks.length, 1); await go(id, { do: 'leave' }, a); assert.equal((await post('table', {}, b)).asks.length, 0);
});
