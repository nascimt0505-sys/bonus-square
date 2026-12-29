/* Sqiggle's server: sign-in, and saving games to an account. The app works without it.
   Settings come from the environment, never from this public repo. See README.md. */
import crypto from 'node:crypto';
import pg from 'pg';
import nodemailer from 'nodemailer';
import { attachDatabasePool } from '@vercel/functions';
import onlineGames from './matches.js';
import cardTables from './poker.js';
import notifications from './push.js';

const env = process.env;
const BASE = env.PUBLIC_URL || 'https://sqiggle.vercel.app';
const APP_ID = 'app.tilenight.friends';
const YEAR = 365 * 864e5, TEN_MIN = 6e5;
const MAX_ITEMS = 6000, MAX_BATCH = 200, MAX_ITEM_BYTES = 40000, MAX_BODY = 4e6;

let pool;
const db = () => {
  if (!pool) { pool = new pg.Pool({ connectionString: env.DATABASE_URL, max: 3, idleTimeoutMillis: 5000 }); pool.on('error', () => {}); attachDatabasePool(pool); }
  return pool;
};
const q = async (sql, args) => (await db().query(sql, args)).rows;
async function tx(fn) {
  const c = await db().connect();
  try { await c.query('begin'); const r = await fn(async (s, a) => (await c.query(s, a)).rows); await c.query('commit'); return r; }
  catch (e) { await c.query('rollback').catch(() => {}); throw e; }
  finally { c.release(); }
}

const secret = () => crypto.randomBytes(32).toString('base64url');
const hash = s => crypto.createHash('sha256').update(s).digest('base64url');
const inMs = ms => new Date(Date.now() + ms);
class Fail extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const need = (ok, code = 'bad_request', status = 400) => { if (!ok) throw new Fail(status, code); };

// Counts tries against a limit, so nobody can flood inboxes or guess codes.
async function limit(key, max, seconds) {
  const [r] = await q(`insert into hits as h (key,n,expires) values ($1,1,$2) on conflict (key) do update
    set n=case when h.expires<now() then 1 else h.n+1 end, expires=case when h.expires<now() then excluded.expires else h.expires end returning n`, [hash(key), inMs(seconds * 1000)]);
  need(r.n <= max, 'too_many', 429);
}
const sweep = () => q(`with a as (delete from flows where expires<now()), b as (delete from hits where expires<now()), c as (delete from codes where expires<now()) delete from sessions where expires<now()`);

/* ---------- people ---------- */
// Finds or makes the account for a sign-in. The email must already be proven, because it joins sign-ins together.
function account(provider, subject, email, name) {
  return tx(async t => {
    await t('select pg_advisory_xact_lock(hashtextextended($1,0))', [email || provider + ':' + subject]);
    let [u] = await t('select user_id as id from identities where provider=$1 and subject=$2', [provider, subject]);
    if (u) return u.id;
    if (email) [u] = await t('select id from users where email=$1', [email]);
    if (!u && email) {
      // Someone made a password account with this address but never proved it was theirs. Whoever proves it gets the
      // account, and the old password and sign-ins stop working, in case a stranger made it. It also covers a forgotten password.
      [u] = await t(`delete from identities where provider='password' and subject=$1 returning user_id as id`, [email]);
      if (u) { await t('delete from sessions where user_id=$1', [u.id]); await t('update users set email=$2 where id=$1', [u.id, email]); }
    }
    if (!u) [u] = await t('insert into users (email,name) values ($1,$2) returning id', [email, String(name || '').slice(0, 60)]);
    await t('insert into identities (provider,subject,user_id) values ($1,$2,$3)', [provider, subject, u.id]);
    return u.id;
  });
}
const PROFILE = `select coalesce(u.email,(select subject from identities where user_id=u.id and provider='password')) as email,u.name,u.username,nullif(u.dev,false) as dev from users u where u.id=$1`;
async function session(userId) {
  const token = secret();
  await q('insert into sessions (token_hash,user_id,expires) values ($1,$2,$3)', [hash(token), userId, inMs(YEAR)]);
  const [u] = await q(PROFILE, [userId]);
  return { token, ...u };
}

/* ---------- passwords and usernames ---------- */
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw.normalize('NFKC'), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => e ? no(e) : ok(k)));
const scramble = async pw => { const salt = crypto.randomBytes(16); return salt.toString('base64url') + '.' + (await scrypt(pw, salt)).toString('base64url'); };
const NOBODY = 'AAAAAAAAAAAAAAAAAAAAAA.' + 'A'.repeat(43);
async function matches(pw, stored) { const [salt, k] = stored.split('.'); return crypto.timingSafeEqual(await scrypt(pw, Buffer.from(salt, 'base64url')), Buffer.from(k, 'base64url')); }
const cleanName = v => { const n = String(v || '').trim(); need(/^[A-Za-z0-9_.]{3,20}$/.test(n), 'bad_username'); return n; };
const taken = e => { if (e.code === '23505') throw new Fail(409, e.constraint === 'users_username' ? 'username_taken' : 'email_taken'); throw e; };
async function signUp(req, body) {
  const email = cleanEmail(body.email), username = cleanName(body.username), pw = String(body.password || '');
  need(pw.length >= 8 && pw.length <= 200, 'bad_password');
  await limit('up:' + ip(req), 20, 3600); await limit('up-all', 500, 86400);
  sweep().catch(() => {});
  const secretText = await scramble(pw);
  const id = await tx(async t => {
    await t('select pg_advisory_xact_lock(hashtextextended($1,0))', [email]);
    need(!(await t('select 1 from users where email=$1', [email])).length, 'email_taken', 409);
    // The address goes with the password, not in users.email, until the person proves it is theirs.
    const [u] = await t('insert into users (username) values ($1) returning id', [username]);
    await t(`insert into identities (provider,subject,user_id,secret) values ('password',$1,$2,$3)`, [email, u.id, secretText]);
    return u.id;
  }).catch(taken);
  return session(id);
}
async function signIn(req, body) {
  const login = String(body.login || '').trim().toLowerCase(), pw = String(body.password || '');
  need(login && login.length < 200 && pw.length <= 200, 'bad_login');
  await limit('in:' + ip(req), 60, 3600); await limit('in:' + ip(req) + ':' + login, 10, 900); await limit('in-to:' + login, 60, 3600);
  const [i] = await q(`select i.user_id,i.secret from identities i join users u on u.id=i.user_id where i.provider='password' and (i.subject=$1 or lower(u.username)=$1)`, [login]);
  // Checks a made-up password for unknown names, so the time taken gives nothing away.
  need(await matches(pw, i ? i.secret : NOBODY) && i, 'bad_login');
  return session(i.user_id);
}
async function setName(user, body) {
  await limit('name:' + user.id, 20, 3600);
  const [u] = await q('update users set username=$2 where id=$1 returning username', [user.id, cleanName(body.username)]).catch(taken);
  return u;
}
async function whoIs(req) {
  const m = /^Bearer ([\w-]{43})$/.exec(req.headers.authorization || '');
  need(m, 'signed_out', 401);
  const [s] = await q('select user_id,expires from sessions where token_hash=$1 and expires>now()', [hash(m[1])]);
  need(s, 'signed_out', 401);
  if (s.expires - Date.now() < YEAR / 2) await q('update sessions set expires=$2 where token_hash=$1', [hash(m[1]), inMs(YEAR)]);
  return { id: s.user_id, tokenHash: hash(m[1]) };
}

/* ---------- email codes, sent from Sqiggle's own Gmail account ---------- */
const CODE_TRIES = 5;
const canMail = () => !!(env.SMTP_URL || (env.GMAIL_USER && env.GMAIL_APP_PASSWORD));
let mailer;
const mail = () => mailer ||= nodemailer.createTransport(env.SMTP_URL || { service: 'gmail', auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD.replace(/\s/g, '') }, connectionTimeout: 15000, socketTimeout: 20000 });
const cleanEmail = v => { const e = String(v || '').trim().toLowerCase(); need(e.length < 200 && /^[^\s@<>,;:"()[\]\\]+@[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(e), 'bad_email'); return e; };
async function emailStart(req, body) {
  need(canMail(), 'not_ready', 503);
  const email = cleanEmail(body.email);
  await limit('ip:' + ip(req), 20, 3600); await limit('send:' + email, 5, 3600); await limit('send-all', 300, 86400);
  sweep().catch(() => {});
  const code = String(crypto.randomInt(1e6)).padStart(6, '0');
  await q('insert into codes (email,code_hash,tries,expires) values ($1,$2,0,$3) on conflict (email) do update set code_hash=excluded.code_hash,tries=0,expires=excluded.expires', [email, hash(email + code), inMs(TEN_MIN)]);
  try {
    await mail().sendMail({ from: { name: 'Sqiggle', address: env.GMAIL_USER }, to: email, subject: `${code} is your Sqiggle code`,
      text: `Your Sqiggle sign-in code is ${code}\n\nType it into the app within 10 minutes. If you didn't ask for it, you can ignore this email. Nobody can sign in without the code, so don't share it.\n` });
  } catch (e) { console.error('email send', e.code, e.responseCode); throw new Fail(502, 'email_failed'); }
  return { ok: true };
}
async function emailVerify(req, body) {
  const email = cleanEmail(body.email), code = String(body.code || '').replace(/\D/g, '');
  need(code.length === 6, 'bad_code');
  await limit('try-ip:' + ip(req), 40, 3600); await limit('try:' + email, 20, 3600);
  // Every try is counted before it is checked, so tries sent at the same time can't get around the limit.
  const [c] = await q('update codes set tries=tries+1 where email=$1 and expires>now() returning code_hash,tries', [email]);
  need(c && c.tries <= CODE_TRIES, 'code_expired');
  need(crypto.timingSafeEqual(Buffer.from(c.code_hash), Buffer.from(hash(email + code))), 'bad_code');
  need((await q('delete from codes where email=$1 and code_hash=$2 returning 1', [email, c.code_hash])).length, 'code_expired');
  return session(await account('email', email, email, ''));
}

/* ---------- Google and Discord ---------- */
const PROVIDERS = {
  google: { id: () => env.GOOGLE_CLIENT_ID, secret: () => env.GOOGLE_CLIENT_SECRET, scope: 'openid email profile', pkce: true,
    auth: env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth', token: env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token', me: env.GOOGLE_ME_URL || 'https://openidconnect.googleapis.com/v1/userinfo',
    person: d => ({ subject: d.sub, email: d.email_verified === true ? d.email : null, name: d.name }) },
  discord: { id: () => env.DISCORD_CLIENT_ID, secret: () => env.DISCORD_CLIENT_SECRET, scope: 'identify email',
    auth: env.DISCORD_AUTH_URL || 'https://discord.com/oauth2/authorize', token: env.DISCORD_TOKEN_URL || 'https://discord.com/api/oauth2/token', me: env.DISCORD_ME_URL || 'https://discord.com/api/users/@me',
    person: d => ({ subject: d.id, email: d.verified === true ? d.email : null, name: d.global_name || d.username }) },
};
const provider = name => { const p = Object.hasOwn(PROVIDERS, name) && PROVIDERS[name]; need(p && p.id() && p.secret(), 'not_ready', 503); return p; };
const redirectUri = name => `${BASE}/api/auth/callback/${name}`;

async function oauthStart(req, name, url) {
  const p = provider(name), claim = url.searchParams.get('claim') || '';
  need(/^[\w-]{43}$/.test(claim));
  await limit('oauth:' + ip(req), 40, 3600); sweep().catch(() => {});
  const state = secret(), verifier = secret();
  await q('insert into flows (state,provider,verifier,claim,target,expires) values ($1,$2,$3,$4,$5,$6)', [state, name, verifier, claim, url.searchParams.get('to') === 'app' ? 'app' : 'web', inMs(TEN_MIN)]);
  const to = new URL(p.auth);
  Object.entries({ client_id: p.id(), redirect_uri: redirectUri(name), response_type: 'code', scope: p.scope, state, ...(p.pkce ? { code_challenge: hash(verifier), code_challenge_method: 'S256', prompt: 'select_account' } : {}) }).forEach(([k, v]) => to.searchParams.set(k, v));
  return { redirect: to.href };
}
async function oauthBack(name, url) {
  const p = provider(name), code = url.searchParams.get('code');
  // Using the row up here means a sign-in link works once.
  const [f] = await q(`update flows set verifier='' where state=$1 and provider=$2 and verifier<>'' and expires>now() returning target, (select verifier from flows where state=$1) as verifier`, [url.searchParams.get('state') || '', name]);
  if (!f) return { page: backPage('web', 'error=expired') };
  if (!code) return { page: backPage(f.target, 'error=cancelled') };
  try {
    const form = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri(name), client_id: p.id(), client_secret: p.secret(), ...(p.pkce ? { code_verifier: f.verifier } : {}) });
    const t = await fetch(p.token, { method: 'POST', body: form, signal: AbortSignal.timeout(15000) });
    if (!t.ok) throw new Error('token ' + t.status + ' ' + (await t.text()).slice(0, 200));
    const me = await fetch(p.me, { headers: { authorization: 'Bearer ' + (await t.json()).access_token }, signal: AbortSignal.timeout(15000) });
    if (!me.ok) throw new Error('me ' + me.status);
    const who = p.person(await me.json());
    if (!who.subject) throw new Error('no id');
    const user = await account(name, String(who.subject), who.email ? who.email.toLowerCase() : null, who.name), handoff = secret();
    await q('update flows set code_hash=$2,user_id=$3 where state=$1', [url.searchParams.get('state'), hash(handoff), user]);
    return { page: backPage(f.target, 'code=' + handoff) };
  } catch (e) { console.error(name, e.message); return { page: backPage(f.target, 'error=failed') }; }
}
// Sends the browser back. The code in the link is useless without the secret kept by the phone that started.
function backPage(target, result) {
  const href = target === 'app' ? `intent://signin?${result}#Intent;scheme=scrabbler;package=${APP_ID};end` : `${BASE}/#signin?${result}`;
  if (target !== 'app') return { redirect: href };
  return { html: `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sqiggle</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;background:#08080a;color:#f4f4f5;font:17px/1.5 system-ui}a{background:#7fcf9b;color:#0d0d10;padding:16px 28px;border-radius:16px;font-weight:700;text-decoration:none}</style>
<p>${result.startsWith('code=') ? 'Almost done.' : 'You are not signed in yet.'}</p><a id="go" href="${href}">Return to Sqiggle</a><script>location.href=document.getElementById('go').href</script></html>` };
}
async function oauthFinish(req, body) {
  await limit('fin:' + ip(req), 60, 3600);
  const [f] = await q('delete from flows where code_hash=$1 and claim=$2 and expires>now() returning user_id', [hash(String(body.code || '')), hash(String(body.secret || ''))]);
  need(f && f.user_id, 'expired');
  return session(f.user_id);
}

/* ---------- progress in the daily puzzles ----------
   It travels with the saved games, in the part of a sync called puz. Phones on a version before 3.33 don't send that part and get none back.
   When two phones differ, the one that is further along wins: finished, then solved, then more time played, then the latest. */
const MAX_PUZZLES = 40000, MAX_PUZZLE_BYTES = 20000, PUZZLE_DAYS = 80;
const dayNow = () => Math.floor(Date.now() / 864e5);
function cleanPuzzles(p) {
  need(p && typeof p === 'object' && !Array.isArray(p));
  const items = p.items || [], seen = new Set(), latest = Date.now() + 3e5;
  need(Array.isArray(items) && items.length <= MAX_BATCH, 'too_big', 413);
  // A puzzle that can't be right, say from a phone set to next year, is left out. It must not stop the games from being saved.
  return { since: Number.isSafeInteger(p.since) && p.since >= 0 ? p.since : 0, list: items.flatMap(x => {
    const m = typeof x?.id === 'string' && /^[a-z]{2,12}\d?:(\d{1,6})$/.exec(x.id), d = x?.d;
    if (!m || +m[1] > dayNow() + 2 || !Number.isSafeInteger(x.upd) || x.upd < 0 || seen.has(x.id)) return [];
    if (!d || typeof d !== 'object' || Array.isArray(d) || Buffer.byteLength(JSON.stringify(d)) > MAX_PUZZLE_BYTES) return [];
    seen.add(x.id);
    return [{ id: x.id, day: +m[1], done: d.done === 1 || d.done === 2 ? d.done : 0, upd: Math.min(x.upd, latest), d }];
  }) };
}
const AHEAD = t => `(${t}.done>0, ${t}.done=1, case when jsonb_typeof(${t}.state->'ms')='number' then (${t}.state->>'ms')::numeric else 0 end, ${t}.upd)`;
async function savePuzzles(t, user, list, rev) {
  const [{ n }] = await t('select count(*)::int as n from puzzles where user_id=$1', [user.id]);
  if (n + list.length > MAX_PUZZLES) return;
  await t(`insert into puzzles as p (user_id,id,day,done,upd,rev,state)
    select $1,x.id,x.day,x.done,x.upd,$2,x.d from jsonb_to_recordset($3::jsonb) as x(id text,day int,done smallint,upd bigint,d jsonb)
    on conflict (user_id,id) do update set done=excluded.done,upd=excluded.upd,rev=excluded.rev,state=excluded.state where ${AHEAD('excluded')}>${AHEAD('p')}`, [user.id, rev, JSON.stringify(list)]);
}
// What is new since last time, and always the ones just sent, so a phone whose copy lost gets the winner.
async function readPuzzles(t, user, { since, list }, rev) {
  const rows = await t('select id,upd,rev,state as d from puzzles where user_id=$1 and (rev>$2 or id=any($3)) order by rev limit 601', [user.id, since, list.map(x => x.id)]);
  const more = rows.length > 600, last = more && rows[600].rev, out = more ? rows.filter(r => r.rev !== last) : rows;
  return { rev: more ? Math.max(since, Number(out.at(-1).rev)) : rev, more, items: out.map(r => ({ id: r.id, upd: Number(r.upd), d: r.d })) };
}
// Puzzles too old to open keep only their result.
const trimPuzzles = () => q(`with a as (delete from puzzles where day<$1 and done=0)
  update puzzles set state=jsonb_strip_nulls(jsonb_build_object('done',state->'done','on',state->'on','ms',state->'ms','r',state->'r')) where day<$1 and done>0 and state-'{done,on,ms,r}'::text[]<>'{}'::jsonb`, [dayNow() - PUZZLE_DAYS]);

/* ---------- saved games ---------- */
const okId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v);
async function sync(user, body) {
  const since = Number.isSafeInteger(body.since) && body.since >= 0 ? body.since : 0, items = body.items || [];
  need(Array.isArray(items) && items.length <= MAX_BATCH, 'too_big', 413);
  await limit('sync:' + user.id, 1200, 3600);
  const latest = Date.now() + 3e5, seen = new Set();  // a phone with a fast clock can't win for ever
  const list = items.map(x => {
    need(x && ['g', 'p', 's'].includes(x.k) && okId(x.id) && Number.isSafeInteger(x.upd) && x.upd >= 0 && !seen.has(x.k + x.id));
    seen.add(x.k + x.id);
    const data = x.del ? null : JSON.stringify(x.d);
    need(x.del || (x.d && typeof x.d === 'object' && !Array.isArray(x.d) && Buffer.byteLength(data) <= MAX_ITEM_BYTES), 'too_big', 413);
    return { k: x.k, id: x.id, upd: Math.min(x.upd, latest), del: !!x.del, d: x.del ? null : x.d };
  });
  const puz = body.puz && cleanPuzzles(body.puz);
  return tx(async t => {
    // Locking the person's row keeps two of their phones from saving at the same moment.
    const [u] = await t('select rev from users where id=$1 for update', [user.id]);
    need(u, 'signed_out', 401);
    let rev = Number(u.rev);
    if (list.length || puz?.list.length) rev++;
    if (puz?.list.length) await savePuzzles(t, user, puz.list, rev);
    if (list.length) {
      const [{ n }] = await t('select count(*)::int as n from items where user_id=$1', [user.id]);
      need(n + list.length <= MAX_ITEMS, 'full', 413);
      await t(`insert into items as i (user_id,kind,id,upd,rev,deleted,data)
        select $1,x.k,x.id,x.upd,$2,x.del,nullif(x.d,'null'::jsonb) from jsonb_to_recordset($3::jsonb) as x(k text,id text,upd bigint,del boolean,d jsonb)
        on conflict (user_id,kind,id) do update set upd=excluded.upd,rev=excluded.rev,deleted=excluded.deleted,data=excluded.data where excluded.upd>i.upd`, [user.id, rev, JSON.stringify(list)]);
    }
    if (rev !== Number(u.rev)) await t('update users set rev=$2 where id=$1', [user.id, rev]);
    // One page at a time, never splitting a save, so nothing is missed.
    const rows = await t('select kind as k,id,upd,rev,deleted as del,data as d from items where user_id=$1 and rev>$2 order by rev limit 401', [user.id, since]);
    let more = rows.length > 400, out = rows;
    if (more) { const last = rows[400].rev; out = rows.filter(r => r.rev !== last); if (!out.length) { out = rows; more = true; } }
    const [who] = await t(PROFILE, [user.id]);
    return { rev: more ? Number(out[out.length - 1].rev) : rev, more, ...who, items: out.map(r => ({ k: r.k, id: r.id, upd: Number(r.upd), ...(r.del ? { del: true } : { d: r.d }) })), ...(puz ? { puz: await readPuzzles(t, user, puz, rev) } : {}) };
  });
}
/* ---------- friends ---------- */
const MAX_FRIENDS = 200;
const push = notifications({ q, need, limit, base: BASE });
// Keeps only the parts of a card that the app shows, so nothing else can be passed to a friend's phone.
function cleanCard(c) {
  need(c && typeof c === 'object' && !Array.isArray(c));
  const n = (v, max) => Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0, word = v => typeof v === 'string' && /^[a-z0-9]{1,16}$/.test(v) ? v : '';
  const text = (v, max) => typeof v === 'string' ? [...v].slice(0, max).join('') : '';
  return { c: n(c.c, 99), e: text(c.e, 16), a: word(c.a), t: word(c.t), xp: n(c.xp, 1e7), games: n(c.games, 1e6), wins: n(c.wins, 1e6), fin: n(c.fin, 1e6), best: n(c.best, 9999), big: n(c.big, 9999), bingos: n(c.bingos, 1e6),
    style: Array.isArray(c.style) && c.style.length === 4 ? c.style.map(v => n(v, 100)) : null,
    got: Array.isArray(c.got) ? c.got.slice(0, 30).map(word).filter(Boolean) : [], m: /^\d{4}-\d\d$/.test(c.m) ? c.m : '', mw: n(c.mw, 9999), mg: n(c.mg, 9999) };
}
// The developer's own avatar. Anyone else who sends it is saved without a picture.
const DEV_ONLY = 'bubbles';
async function saveCard(user, card) {
  const c = cleanCard(card);
  if (c.a === DEV_ONLY && !(await q('select 1 from users where id=$1 and dev', [user.id])).length) c.a = '';
  await q('update users set card=$2 where id=$1 and card is distinct from $2', [user.id, JSON.stringify(c)]);
}
const peek = c => c && { c: c.c, e: c.e, a: c.a, t: c.t, xp: c.xp };
async function friendList(user, body) {
  await limit('fr:' + user.id, 600, 3600);
  if (body.card) await saveCard(user, body.card);
  const rows = await q(`select f.id,f.accepted,f.asker=$1 as mine,u.username,u.card,u.many,u.poker,
      (select extract(epoch from n.at)*1000 from nudges n where n.from_id=u.id and n.to_id=$1 and n.game is null and n.at>now()-interval '3 days'
        and not exists (select 1 from matches m where m.created>n.at and u.id in (m.p0,m.p1,m.p2,m.p3) and $1 in (m.p0,m.p1,m.p2,m.p3))) as nudge
    from friends f join users u on u.id=case when f.asker=$1 then f.asked else f.asker end
    where $1 in (f.asker,f.asked) and u.username is not null order by lower(u.username)`, [user.id]);
  // The full card is for friends only. Someone who asks shows their picture and level. Someone who was asked shows nothing yet.
  return { friends: rows.filter(r => r.accepted).map(r => ({ id: r.id, username: r.username, card: r.card, many: r.many, poker: r.poker, ...(r.nudge ? { nudge: Math.round(r.nudge) } : {}) })),
    asks: rows.filter(r => !r.accepted && !r.mine).map(r => ({ id: r.id, username: r.username, card: peek(r.card) })),
    sent: rows.filter(r => !r.accepted && r.mine).map(r => ({ id: r.id, username: r.username })) };
}
// Finds people by part of their username. It gives usernames and nothing else, and only to someone signed in.
const MAX_FOUND = 8;
async function friendFind(user, body) {
  await limit('find:' + user.id, 600, 3600);
  const part = String(body.q || '').trim().toLowerCase(); need(/^[a-z0-9_.]{2,20}$/.test(part));
  const names = (await q(`select username from users where strpos(lower(username),$1)>0 and id<>$2
    order by lower(username)<>$1, strpos(lower(username),$1)<>1, lower(username) limit $3`, [part, user.id, MAX_FOUND + 1])).map(r => r.username);
  return { names: names.slice(0, MAX_FOUND), more: names.length > MAX_FOUND };
}
async function friendAdd(user, body) {
  await limit('fr-add:' + user.id, 40, 3600);
  const name = cleanName(body.username);
  const told = await tx(async t => {
    const [me] = await t('select username from users where id=$1', [user.id]), [to] = await t('select id from users where lower(username)=lower($1)', [name]);
    need(me?.username, 'need_username'); need(to, 'no_user', 404); need(to.id !== user.id, 'self');
    // Locked in a fixed order, so two people adding each other at once can't get stuck or make two rows.
    for (const id of [user.id, to.id].sort()) await t('select pg_advisory_xact_lock(hashtextextended($1,1))', [id]);
    const [f] = await t('select id,asker,accepted from friends where least(asker,asked)=least($1::uuid,$2::uuid) and greatest(asker,asked)=greatest($1::uuid,$2::uuid)', [user.id, to.id]);
    if (f) { need(!f.accepted, 'already', 409); if (f.asker !== user.id) { await t('update friends set accepted=true where id=$1', [f.id]); return { to: to.id, by: me.username, yes: true }; } return null; }
    for (const id of [user.id, to.id]) need((await t('select count(*)::int as n from friends where $1 in (asker,asked)', [id]))[0].n < MAX_FRIENDS, 'too_many_friends', 409);
    await t('insert into friends (asker,asked) values ($1,$2)', [user.id, to.id]);
    return { to: to.id, by: me.username };
  });
  if (told) tellFriend(told);
  return friendList(user, {});
}
const tellFriend = ({ to, by, yes }) => push.tell(to, 'friend', yes ? 'You are friends now' : 'Friend request', yes ? `${by} said yes. You can play each other online.` : `${by} wants to be friends.`, 'friends');
const rowId = v => { need(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)); return v; };
async function friendAccept(user, body) {
  const [f] = await q('update friends f set accepted=true from friends o,users u where f.id=$1 and f.asked=$2 and o.id=f.id and u.id=$2 returning f.asker,o.accepted as before,u.username', [rowId(body.id), user.id]);
  need(f, 'gone', 404);
  if (!f.before) tellFriend({ to: f.asker, by: f.username, yes: true });
  return friendList(user, {});
}
// Says no to a request, takes one back, or ends a friendship. Either person can.
async function friendRemove(user, body) {
  await q('delete from friends where id=$1 and $2 in (asker,asked)', [rowId(body.id), user.id]);
  return friendList(user, {});
}

// "Want to play?" to a friend, or "it's your turn" to whoever an online game is waiting for. Only after they have had an hour,
// and one person can nudge another once in four hours, so it stays a nudge.
async function nudge(user, body) {
  await limit('nudge:' + user.id, 60, 86400);
  const [me] = await q('select username from users where id=$1', [user.id]); need(me?.username, 'need_username');
  let to, game = null;
  if (body.id !== undefined) {
    game = rowId(body.id);
    const [m] = await q(`select p0,p1,p2,p3,cur,updated>now()-interval '1 hour' as fresh from matches where id=$1 and $2 in (p0,p1,p2,p3) and over is null and not gone ? $2::text`, [game, user.id]);
    need(m, 'gone', 404); to = [m.p0, m.p1, m.p2, m.p3][m.cur]; need(to !== user.id, 'your_turn', 409); need(!m.fresh, 'too_soon', 409);
  } else {
    const [f] = await q('select u.id from users u join friends f on f.accepted and (f.asker=u.id and f.asked=$2 or f.asked=u.id and f.asker=$2) where lower(u.username)=lower($1)', [cleanName(body.username), user.id]);
    need(f, 'not_friends', 403); to = f.id;
  }
  const [ok] = await q(`insert into nudges (from_id,to_id,game) values ($1,$2,$3) on conflict (from_id,to_id) do update set game=excluded.game,at=now() where nudges.at<now()-interval '4 hours' returning 1 as ok`, [user.id, to, game]);
  need(ok, 'nudged', 409);
  if (game) push.tell(to, 'nudge', `${me.username} nudged you`, 'They are waiting for your move.', 'match:' + game); else push.tell(to, 'nudge', `${me.username} nudged you`, 'They want to play Sqiggle with you.', 'play:' + me.username);
  return { ok: true };
}

// Friends' results on some days' puzzles. Only how it ended, the score and the time leave a person's saved progress, never
// their words or answers, and nothing at all from someone who switched "Share results with friends" off.
const PUZZLE_ID = /^([a-z]{1,12})([1-9]?):\d{1,6}$/;
async function friendDay(user, body) {
  await limit('day:' + user.id, 1200, 3600);
  const { days } = body; need(Array.isArray(days) && days.length > 0 && days.length <= 2 && days.every(d => Number.isInteger(d) && d >= 0 && d < 1e6));
  const rows = await q(`select u.username as name,u.card,p.id,p.day,p.done,p.state->'r' as r,p.state->'ms' as ms
    from friends f join users u on u.id=case when f.asker=$1 then f.asked else f.asker end join puzzles p on p.user_id=u.id
    where $1 in (f.asker,f.asked) and f.accepted and u.username is not null and p.day=any($2::int[]) and p.done>0
      and not exists (select 1 from items i where i.user_id=u.id and i.kind='s' and i.id='set' and i.data->'pzShare'='false'::jsonb)`, [user.id, days]);
  const whole = v => Number.isFinite(v) && v >= 0 && v <= 1e9 ? Math.round(v) : null;
  return { list: rows.flatMap(r => { const m = PUZZLE_ID.exec(r.id); return m ? [{ name: r.name, card: peek(r.card), g: m[1], l: +m[2], n: r.day, done: r.done === 1 ? 1 : 2, r: whole(r.r), ms: whole(r.ms) || 0 }] : []; }) };
}

// The app says it is on screen, and hears which friends said the same in the last two and a half minutes. Nobody is told
// when someone was last here, and whoever hides sees nobody.
async function online(user, body) {
  await limit('on:' + user.id, 1200, 3600);
  if (body.away === true) { await q('update users set seen=null where id=$1', [user.id]); return { ok: true }; }
  const set = typeof body.hide === 'boolean' ? body.hide : null;
  const [me] = await q(`update users set hide_online=coalesce($2,hide_online), seen=case when coalesce($2,hide_online) then null else now() end where id=$1 returning hide_online as hide`, [user.id, set]);
  const asks = await poker.asks(user, body.big); // friends waiting at a poker table
  if (me.hide) return { hide: true, online: [], asks };
  const rows = await q(`select f.id from friends f join users u on u.id=case when f.asker=$1 then f.asked else f.asker end
    where $1 in (f.asker,f.asked) and f.accepted and not u.hide_online and u.seen>now()-interval '150 seconds'`, [user.id]);
  return { hide: false, online: rows.map(r => r.id), asks };
}

const games = onlineGames({ q, tx, need, limit, peek, tell: push.tell });
const poker = cardTables({ q, tx, need, limit, peek, tell: push.tell });

async function deleteAccount(user) {
  const [u] = await q('delete from users where id=$1 returning email', [user.id]);
  if (u?.email) await q('delete from codes where email=$1', [u.email]);
  return { ok: true };
}

/* ---------- web server ---------- */
const ip = req => String(req.headers['x-real-ip'] || req.socket?.remoteAddress || '');
async function readBody(req) {
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; need(n <= MAX_BODY, 'too_big', 413); parts.push(c); }
  try { const b = JSON.parse(Buffer.concat(parts).toString() || '{}'); need(b && typeof b === 'object' && !Array.isArray(b)); return b; } catch (e) { throw e instanceof Fail ? e : new Fail(400, 'bad_request'); }
}
async function route(req) {
  const url = new URL(req.url, BASE), path = url.pathname.replace(/^\/api\/?/, '').split('/'), at = req.method + ' ' + path.join('/');
  if (path.join('/') === 'status') { const on = p => !!(env.DATABASE_URL && p.id() && p.secret()); return { password: !!env.DATABASE_URL, email: !!(env.DATABASE_URL && canMail()), google: on(PROVIDERS.google), discord: on(PROVIDERS.discord) }; }
  need(env.DATABASE_URL, 'not_ready', 503);
  // Runs once a day (see build.sh) to clear out expired sign-ins and codes, and to announce the day's puzzles.
  if (at === 'GET alive') { await sweep(); await games.sweep(); await poker.sweep(); await trimPuzzles(); push.daily(); return { ok: true }; }
  if (at === 'POST auth/signup') return signUp(req, await readBody(req));
  if (at === 'POST auth/password') return signIn(req, await readBody(req));
  if (at === 'POST auth/email') return emailStart(req, await readBody(req));
  if (at === 'POST auth/verify') return emailVerify(req, await readBody(req));
  if (at === 'POST auth/finish') return oauthFinish(req, await readBody(req));
  if (req.method === 'GET' && path[0] === 'auth' && path[1] === 'start' && path.length === 3) return oauthStart(req, path[2], url);
  if (req.method === 'GET' && path[0] === 'auth' && path[1] === 'callback' && path.length === 3) return (await oauthBack(path[2], url)).page;
  if (at === 'POST sync') { const u = await whoIs(req); return sync(u, await readBody(req)); }
  if (at === 'POST friends') { const u = await whoIs(req); return friendList(u, await readBody(req)); }
  if (at === 'POST friends/find') { const u = await whoIs(req); return friendFind(u, await readBody(req)); }
  if (at === 'POST friends/day') { const u = await whoIs(req); return friendDay(u, await readBody(req)); }
  if (at === 'POST friends/add') { const u = await whoIs(req); return friendAdd(u, await readBody(req)); }
  if (at === 'POST friends/accept') { const u = await whoIs(req); return friendAccept(u, await readBody(req)); }
  if (at === 'POST friends/remove') { const u = await whoIs(req); return friendRemove(u, await readBody(req)); }
  if (at === 'POST online') { const u = await whoIs(req); return online(u, await readBody(req)); }
  if (at === 'POST match') { const u = await whoIs(req); return games.list(u, await readBody(req)); }
  if (at === 'POST match/new') { const u = await whoIs(req); return games.create(u, await readBody(req)); }
  if (at === 'POST match/play') { const u = await whoIs(req); return games.play(u, await readBody(req)); }
  if (at === 'POST table') { const u = await whoIs(req); return poker.list(u, await readBody(req)); }
  if (at === 'POST table/new') { const u = await whoIs(req); return poker.create(u, await readBody(req)); }
  if (at === 'POST table/play') { const u = await whoIs(req); return poker.play(u, await readBody(req)); }
  if (at === 'POST nudge') { const u = await whoIs(req); return nudge(u, await readBody(req)); }
  if (at === 'POST push') { const u = await whoIs(req); return push.save(u, await readBody(req)); }
  if (at === 'POST card') { const u = await whoIs(req); await limit('card:' + u.id, 600, 3600); await saveCard(u, (await readBody(req)).card); return { ok: true }; }
  if (at === 'POST username') { const u = await whoIs(req); return setName(u, await readBody(req)); }
  if (at === 'POST signout') { const u = await whoIs(req); await q('delete from sessions where token_hash=$1', [u.tokenHash]); return { ok: true }; }
  if (at === 'POST delete-account') return deleteAccount(await whoIs(req));
  throw new Fail(404, 'not_found');
}
export default async function handler(req, res) {
  // The Android app calls from a file:// page. Sign-in uses a token in a header, never cookies, so any origin is fine.
  const h = { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' };
  const send = (status, body, extra) => { res.writeHead(status, { ...h, ...extra }); res.end(body); };
  if (req.method === 'OPTIONS') return send(204);
  try {
    const r = await route(req);
    if (r.redirect) return send(302, '', { location: r.redirect });
    if (r.html) return send(200, r.html, { 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY' });
    send(200, JSON.stringify(r), { 'content-type': 'application/json' });
  } catch (e) {
    if (!(e instanceof Fail)) console.error(e);
    send(e.status || 500, JSON.stringify({ error: e.code && e instanceof Fail ? e.code : 'server' }), { 'content-type': 'application/json' });
  }
}
