/* Online games between two to four friends. The server holds the bag and every rack and checks every move,
   so a phone is only ever told its own tiles. The rules are the same file the app uses. */
import crypto from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import E from '../web/engine.js';

const MAX_SAME = 5, SEATS = 4, MAX_EACH = 40, WEEK = 7 * 864e5;
const rnd = () => crypto.randomInt(2 ** 32) / 2 ** 32;
let words;
// build.sh puts words.js next to the bundled server. In the repo it is in web/.
function isWord(w) {
  if (!words) { const near = new URL('./words.js', import.meta.url), f = existsSync(near) ? near : new URL('../web/words.js', import.meta.url); words = new Set(/"([^"]+)"/.exec(readFileSync(f, 'utf8'))[1].split(' ')); }
  return words.has(w.toLowerCase());
}

export default function matches({ q, tx, need, limit, peek, tell }) {
  const SELECT = `select m.*,extract(epoch from m.created)*1000 as t0,extract(epoch from m.updated)*1000 as t1,a.username as n0,b.username as n1,a.card as c0,b.card as c1,c.username as n2,d.username as n3,c.card as c2,d.card as c3
    from matches m join users a on a.id=m.p0 join users b on b.id=m.p1 left join users c on c.id=m.p2 left join users d on d.id=m.p3`;
  const MINE = '$1 in (p0,p1,p2,p3) and not gone ? $1::text'; // games this person is still playing
  const uuid = v => { need(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)); return v; };
  const people = m => [m.p0, m.p1, m.p2, m.p3].filter(Boolean);
  const totals = (turns, n) => turns.reduce((t, x) => (t[x.p] += x.s, t), Array(n).fill(0));
  // What one player may know. The other racks appear only once the game is over. foe and foeTiles are for apps from before 3.32.
  function view(m, user) {
    const ids = people(m), me = ids.indexOf(user.id), seats = ids.map((_, i) => ({ username: m['n' + i], card: peek(m['c' + i]) }));
    return { id: m.id, me, seats, tiles: m.racks.map(r => r.length), gone: m.gone.map(id => ids.indexOf(id)), ...(ids.length === 2 ? { foe: seats[1 - me], foeTiles: m.racks[1 - me].length } : {}), cur: m.cur, cells: m.cells, rack: m.racks[me], bag: m.bag.length,
      turns: m.turns, last: m.last, start: Math.round(m.t0), upd: Math.round(m.t1), ...(m.over ? { over: m.over, adj: m.adj, left: m.racks } : {}) };
  }
  async function list(user, body) {
    await limit('match:' + user.id, 3000, 3600);
    // Apps from before 3.32 can only show games for two, so they never hear of the bigger ones.
    const at = Date.now(), fits = body.many ? '' : ' and p2 is null';
    if (body.id) { const [m] = await q(SELECT + ' where m.id=$1 and $2 in (m.p0,m.p1,m.p2,m.p3)' + fits, [uuid(body.id), user.id]); need(m, 'gone', 404); return { list: [view(m, user)] }; }
    if (body.many) await q('update users set many=true where id=$1 and not many', [user.id]);
    const since = Number.isSafeInteger(body.since) && body.since > 0 ? body.since : 0;
    // A few seconds of overlap, so a move saved while the last list was being read is not missed.
    const rows = await q(SELECT + ` where $1 in (m.p0,m.p1,m.p2,m.p3) and (m.over is not null or not m.gone ? $1::text)${fits} and m.updated>greatest(to_timestamp($2::float8/1000)-interval '15 seconds',now()-interval '60 days') order by m.updated desc limit 100`, [user.id, since]);
    const on = await q(`select id from matches where ${MINE} and over is null${fits}`, [user.id]);
    return { at, list: rows.map(m => view(m, user)), on: on.map(r => r.id) };
  }
  async function create(user, body) {
    await limit('match-new:' + user.id, 40, 3600);
    const names = Array.isArray(body.usernames) ? body.usernames : [body.username];
    need(names.length > 0 && names.length < SEATS && names.every(n => typeof n === 'string'));
    const id = await tx(async t => {
      const to = [];
      for (const n of names) { const [u] = await t('select id,many from users where lower(username)=lower($1)', [n.slice(0, 40)]); need(u, 'no_user', 404); to.push(u); }
      const ids = [user.id, ...to.map(u => u.id)]; need(new Set(ids).size === ids.length);
      const [f] = await t('select count(*)::int as n from friends where accepted and (asker=$1 and asked=any($2::uuid[]) or asked=$1 and asker=any($2::uuid[]))', [user.id, ids.slice(1)]); need(f.n === to.length, 'not_friends', 403);
      need(to.length === 1 || to.every(u => u.many), 'old_app', 409);
      // Locked in a fixed order, so the limits hold when two people start a game at once.
      for (const p of [...ids].sort()) await t('select pg_advisory_xact_lock(hashtextextended($1,2))', [p]);
      const on = await t(`select p0,p1,p2,p3 from matches where over is null and ${MINE}`, [user.id]);
      need(on.filter(m => people(m).length === ids.length && ids.every(p => people(m).includes(p))).length < MAX_SAME, 'too_many_pair', 409); need(on.length < MAX_EACH, 'too_many_games', 409);
      const d = E.deal(ids.length, rnd);
      const [m] = await t('insert into matches (p0,p1,p2,p3,cells,bag,racks) values ($1,$2,$3,$4,$5,$6,$7) returning id', [ids[0], ids[1], ids[2] || null, ids[3] || null, d.cells, d.bag, JSON.stringify(d.racks)]);
      return m.id;
    });
    return list(user, { id, many: 1 });
  }
  // One turn. n is how many turns the phone has seen, so a repeated or late request can't play twice.
  // In a game for more than two, giving up only takes that player out: their tiles go back in the bag and the rest play on until one is left.
  async function play(user, body) {
    await limit('match-play:' + user.id, 1500, 3600);
    const id = uuid(body.id);
    const { others, on } = await tx(async t => {
      const [m] = await t('select *,extract(epoch from updated)*1000 as t1 from matches where id=$1 and $2 in (p0,p1,p2,p3) for update', [id, user.id]);
      need(m, 'gone', 404); need(!m.over && !m.gone.includes(user.id), 'over', 409); need(body.n === m.turns.length || body.do === 'resign', 'moved', 409);
      const ids = people(m), many = ids.length > 2, me = ids.indexOf(user.id); let { cells, bag, racks, turns, skips, last, gone, cur } = m, over = null, adj = null;
      const next = () => { do cur = (cur + 1) % ids.length; while (gone.includes(ids[cur])); }, late = () => m.cur !== me && Date.now() - m.t1 > WEEK;
      if (many && (body.do === 'resign' || body.do === 'end')) {
        const out = body.do === 'end' ? m.cur : me; need(body.do === 'resign' || late(), 'too_soon', 409);
        gone = [...gone, ids[out]]; bag = E.shuffle(bag + racks[out], rnd); racks = racks.map((r, i) => i === out ? '' : r);
        turns = [...turns, { p: out, kind: 'pass', s: 0, t: Date.now(), quit: body.do === 'end' ? 2 : 1 }];
        if (ids.length - gone.length < 2) { over = 'resign'; adj = ids.map(() => 0); } else if (cur === out) next();
      } else if (body.do === 'resign') {
        // Giving up always loses, even from in front: the score drops to one below the other player's.
        const s = totals(turns, 2); over = 'resign'; adj = [0, 0]; if (s[me] >= s[1 - me]) adj[me] = s[1 - me] - 1 - s[me];
      } else if (body.do === 'end') {
        need(late(), 'too_soon', 409); over = 'quiet'; adj = [0, 0];
      } else {
        need(m.cur === me, 'not_your_turn', 409);
        const turn = { p: me, kind: 'pass', s: 0, t: Date.now() }; let rack = racks[me];
        const draw = n => { rack += bag.slice(0, n); bag = bag.slice(n); };
        if (body.do === 'play') {
          const tiles = body.tiles;
          need(Array.isArray(tiles) && tiles.length > 0 && tiles.length <= E.RACK && tiles.every(x => Array.isArray(x) && x.length === 2 && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < 225 && typeof x[1] === 'string' && /^[A-Za-z]$/.test(x[1])) && new Set(tiles.map(x => x[0])).size === tiles.length);
          rack = E.without(rack, tiles.map(x => x[1]).join('')); need(rack !== null, 'not_your_tiles');
          const v = E.read(cells, tiles); need(!v.err, 'bad_move'); need(v.words.every(w => isWord(w.w)), 'bad_word');
          cells = E.put(cells, tiles); last = tiles.map(x => x[0]); draw(tiles.length); skips = 0;
          Object.assign(turn, { kind: 'play', s: v.score, w: v.words[0].w }, v.bingo ? { bingo: 1 } : {});
        } else {
          need(body.do === 'pass' || body.do === 'swap');
          if (body.do === 'swap') {
            const sw = body.tiles; need(typeof sw === 'string' && /^[A-Z?]{1,7}$/.test(sw)); need(bag.length >= E.RACK, 'bag_low', 409);
            rack = E.without(rack, sw); need(rack !== null, 'not_your_tiles'); draw(sw.length); bag = E.shuffle(bag + sw, rnd);
          }
          skips++; last = [];
        }
        racks = racks.map((r, i) => i === me ? rack : r); turns = [...turns, turn];
        if (!rack.length || skips >= 2 * (ids.length - gone.length)) {
          over = rack.length ? 'pass' : 'out'; const inn = ids.map((_, i) => i).filter(i => !gone.includes(ids[i])), l = E.leftovers(inn.map(i => racks[i])); adj = ids.map((_, i) => inn.includes(i) ? l[inn.indexOf(i)] : 0);
        } else next();
      }
      // Whoever left can't finish in front of someone who stayed.
      if (over && gone.length) { const s = totals(turns, ids.length), low = Math.min(...s.map((n, i) => n + adj[i]).filter((_, i) => !gone.includes(ids[i]))); adj = adj.map((a, i) => gone.includes(ids[i]) && s[i] >= low ? low - 1 - s[i] : a); }
      await t('update matches set cells=$2,bag=$3,racks=$4,turns=$5,skips=$6,last=$7,over=$8,adj=$9,cur=$10,gone=$11,updated=clock_timestamp() where id=$1',
        [id, cells, bag, JSON.stringify(racks), JSON.stringify(turns), skips, JSON.stringify(last), over, adj && JSON.stringify(adj), cur, JSON.stringify(gone)]);
      return { others: ids.map((p, i) => [p, i]).filter(x => x[1] !== me), on: cur !== m.cur };
    });
    const r = await list(user, { id, many: 1 });
    if (on || r.list[0].over) news(others, r.list[0], body.do); // someone leaving out of turn is no news for whoever is playing
    return r;
  }
  // What the other phones say about the move. others is [person, seat]. v is the game as the one who moved sees it.
  function news(others, v, did) {
    const open = 'match:' + v.id, name = i => v.seats[i].username, by = name(v.me), t = v.turns.at(-1), many = v.seats.length > 2, stays = others.filter(([, i]) => !v.gone.includes(i));
    if (!v.over) {
      const text = t.quit === 2 ? `${name(t.p)} was away for a week, so the game goes on without them.` : t.quit ? `${by} left the game.` : t.kind === 'play' ? `${by} played ${t.w} for ${t.s}.` : did === 'swap' ? `${by} swapped tiles.` : `${by} passed.`;
      return stays.forEach(([to, i]) => i === v.cur && tell(to, 'turn', 'Your turn', text, open));
    }
    const s = totals(v.turns, v.seats.length).map((n, i) => n + v.adj[i]), top = Math.max(...s), won = s.flatMap((n, i) => n === top ? [i] : []);
    for (const [to, i] of stays) {
      const them = s[v.me], you = s[i];
      tell(to, 'turn', 'Game over', many ? (t.quit ? 'Everyone else left. You win!' : won.length > 1 ? `${won.map(w => w === i ? 'You' : name(w)).sort((a, b) => (b === 'You') - (a === 'You')).join(' and ')} tied at ${top}.` : won[0] === i ? `You won with ${top}!` : `${name(won[0])} won with ${top}. You got ${you}.`)
        : did === 'resign' ? `${by} gave up. You win!` : you > them ? `You beat ${by}, ${you} to ${them}.` : you < them ? `${by} won, ${them} to ${you}.` : `You and ${by} tied at ${you}.`, open);
    }
  }
  // Games finished long ago are saved in both people's own histories, so the shared copy can go.
  const sweep = () => q(`delete from matches where over is not null and updated<now()-interval '90 days'`);
  return { list, create, play, sweep };
}
