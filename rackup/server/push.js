/* Phone notifications, sent through OneSignal. A phone that wants them gives us the id OneSignal made for it, and the row
   goes away with its sign-in. OneSignal is told what to show and on which phones, never whose they are.
   Without ONESIGNAL_API_KEY nothing is sent and the rest works as before. */
import crypto from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { waitUntil } from '@vercel/functions';

const env = process.env;
const APP = 'b8719664-0fe7-402a-93f9-57d3abfdf65c'; // OneSignal's public id for Sqiggle, the same as in web/push.js
const URL_ = () => env.ONESIGNAL_URL || 'https://api.onesignal.com/notifications?c=push';
const MAX_PHONES = 10;
// The version this website offers. build.sh puts version.json next to the bundled server. In the repo it is in web/.
const live = () => { const near = new URL('./version.json', import.meta.url); return JSON.parse(readFileSync(existsSync(near) ? near : new URL('../web/version.json', import.meta.url), 'utf8')); };
const onceKey = s => { const h = crypto.createHash('sha256').update(s).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };

export default function push({ q, need, limit, base }) {
  // open says what a tap opens: match:<id>, friends, play:<username>, puzzles or update.
  async function send(kind, title, text, open, to) {
    if (!env.ONESIGNAL_API_KEY) return null;
    const r = await fetch(URL_(), { method: 'POST', signal: AbortSignal.timeout(10000), headers: { authorization: 'Key ' + env.ONESIGNAL_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ app_id: APP, headings: { en: title }, contents: { en: text }, data: { open }, web_url: `${base}/#open=${open}`, existing_android_channel_id: kind, small_icon: 'ic_stat_onesignal_default', android_accent_color: 'FF7FCF9B', ...to }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`push ${r.status} ${JSON.stringify(d.errors || '').slice(0, 300)}`);
    return d;
  }
  const later = job => waitUntil(job().catch(e => console.error('push', e.message)));
  // Tells every phone of one person that wants this kind (turn, friend or nudge). The answer to the request doesn't wait for it.
  function tell(userId, kind, title, text, open) {
    later(async () => {
      const subs = (await q(`select sub from pushes where user_id=$1 and case $2 when 'turn' then turn when 'nudge' then nudge else friend end`, [userId, kind])).map(r => r.sub);
      if (!subs.length) return;
      const d = await send(kind, title, text, open, { include_subscription_ids: subs, collapse_id: open.slice(0, 60) });
      // Phones where the app was removed or notifications were switched off. They sign up again if that changes.
      const gone = d?.errors?.invalid_player_ids;
      if (Array.isArray(gone) && gone.length) await q('delete from pushes where sub=any($1::uuid[])', [gone]);
    });
  }
  async function save(user, body) {
    await limit('push:' + user.id, 300, 3600);
    need(typeof body.sub === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(body.sub));
    const turn = body.turn === true, friend = body.friend === true;
    const nudge = body.nudge === undefined ? friend : body.nudge === true; // apps from before 3.37 don't say
    if (!turn && !friend && !nudge) { await q('delete from pushes where sub=$1 and user_id=$2', [body.sub, user.id]); return { ok: true }; }
    // A phone belongs to whoever signed in on it last.
    await q(`insert into pushes (sub,session,user_id,turn,friend,nudge) values ($1,$2,$3,$4,$5,$6) on conflict (sub) do update
      set session=excluded.session,user_id=excluded.user_id,turn=excluded.turn,friend=excluded.friend,nudge=excluded.nudge,updated=now()`, [body.sub, user.tokenHash, user.id, turn, friend, nudge]);
    await q('delete from pushes where user_id=$1 and sub not in (select sub from pushes where user_id=$1 order by updated desc limit $2)', [user.id, MAX_PHONES]);
    return { ok: true };
  }
  // The morning message, at 9:00 wherever each phone is. Anyone can call /api/alive, so the date makes the key: one a day at most.
  async function daily() {
    await send('daily', 'New puzzles are ready', "Today's puzzles are waiting for you.", 'puzzles', { filters: [{ field: 'tag', key: 'daily', relation: '=', value: '1' }],
      delayed_option: 'timezone', delivery_time_of_day: '9:00AM', ttl: 43200, collapse_id: 'daily', idempotency_key: onceKey('sqiggle-daily-' + new Date().toISOString().slice(0, 10)) });
  }
  // A new version, at noon wherever each phone is. This runs once a day, so a day with several versions brings one message about
  // the last of them. Phones that want it carry their version in the tag, and those that already have this one hear nothing.
  async function version() {
    const v = live(), [a, b] = v.name.split('.').map(Number), note = typeof v.notes?.[0] === 'string' ? v.notes[0] : '';
    await send('update', `Sqiggle ${v.name} is ready`, note && note.length <= 140 ? note + '. Tap to update.' : 'Tap to see what is new and update.', 'update', { filters: [{ field: 'tag', key: 'update', relation: 'exists' }, { field: 'tag', key: 'update', relation: '<', value: String(a * 1000 + b) }],
      delayed_option: 'timezone', delivery_time_of_day: '12:00PM', ttl: 86400, collapse_id: 'update', idempotency_key: onceKey('sqiggle-version-' + v.name) });
  }
  return { tell, save, daily: () => { later(daily); later(version); } };
}
