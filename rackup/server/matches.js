/* Online games between two friends. The server holds the bag and both racks and checks every move,
   so a phone is only ever told its own tiles. The rules are the same file the app uses. */
import crypto from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import E from '../web/engine.js';

const MAX_PAIR = 5, MAX_EACH = 40, WEEK = 7 * 864e5;
const rnd = () => crypto.randomInt(2 ** 32) / 2 ** 32;
let words;
// build.sh puts words.js next to the bundled server. In the repo it is in web/.
function isWord(w) {
  if (!words) { const near = new URL('./words.js', import.meta.url), f = existsSync(near) ? near : new URL('../web/words.js', import.meta.url); words = new Set(/"([^"]+)"/.exec(readFileSync(f, 'utf8'))[1].split(' ')); }
  return words.has(w.toLowerCase());
}

export default function matches({ q, tx, need, limit, peek, tell }) {
  const SELECT = `select m.*,extract(epoch from m.created)*1000 as t0,extract(epoch from m.updated)*1000 as t1,a.username as n0,b.username as n1,a.card as c0,b.card as c1
    from matches m join users a on a.id=m.p0 join users b on b.id=m.p1`;
  const uuid = v => { need(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)); return v; };
  const totals = turns => turns.reduce((t, x) => (t[x.p] += x.s, t), [0, 0]);
  // What one player may know. The other rack appears only once the game is over.
  function view(m, user) {
    const me = m.p0 === user.id ? 0 : 1, foe = 1 - me;
    return { id: m.id, me, foe: { username: m['n' + foe], card: peek(m['c' + foe]) }, cur: m.cur, cells: m.cells, rack: m.racks[me], bag: m.bag.length, foeTiles: m.racks[foe].length,
      turns: m.turns, last: m.last, start: Math.round(m.t0), upd: Math.round(m.t1), ...(m.over ? { over: m.over, adj: m.adj, left: m.racks } : {}) };
  }
  async function list(user, body) {
    await limit('match:' + user.id, 3000, 3600);
    const at = Date.now();
    if (body.id) { const [m] = await q(SELECT + ' where m.id=$1 and $2 in (m.p0,m.p1)', [uuid(body.id), user.id]); need(m, 'gone', 404); return { list: [view(m, user)] }; }
    const since = Number.isSafeInteger(body.since) && body.since > 0 ? body.since : 0;
    // A few seconds of overlap, so a move saved while the last list was being read is not missed.
    const rows = await q(SELECT + ` where $1 in (m.p0,m.p1) and m.updated>greatest(to_timestamp($2::float8/1000)-interval '15 seconds',now()-interval '60 days') order by m.updated desc limit 100`, [user.id, since]);
    const on = await q('select id from matches where $1 in (p0,p1) and over is null', [user.id]);
    return { at, list: rows.map(m => view(m, user)), on: on.map(r => r.id) };
  }
  async function create(user, body) {
    await limit('match-new:' + user.id, 40, 3600);
    need(typeof body.username === 'string');
    const id = await tx(async t => {
      const [to] = await t('select id from users where lower(username)=lower($1)', [body.username.slice(0, 40)]); need(to, 'no_user', 404);
      need((await t('select 1 from friends where accepted and least(asker,asked)=least($1::uuid,$2::uuid) and greatest(asker,asked)=greatest($1::uuid,$2::uuid)', [user.id, to.id])).length, 'not_friends', 403);
      // Locked in a fixed order, so the limits hold when both start a game at once.
      for (const p of [user.id, to.id].sort()) await t('select pg_advisory_xact_lock(hashtextextended($1,2))', [p]);
      const [n] = await t(`select count(*) filter (where $2 in (p0,p1))::int as pair,count(*)::int as mine from matches where over is null and $1 in (p0,p1)`, [user.id, to.id]);
      need(n.pair < MAX_PAIR, 'too_many_pair', 409); need(n.mine < MAX_EACH, 'too_many_games', 409);
      const d = E.deal(2, rnd);
      const [m] = await t('insert into matches (p0,p1,cells,bag,racks) values ($1,$2,$3,$4,$5) returning id', [user.id, to.id, d.cells, d.bag, JSON.stringify(d.racks)]);
      return m.id;
    });
    return list(user, { id });
  }
  // One turn. n is how many turns the phone has seen, so a repeated or late request can't play twice.
  async function play(user, body) {
    await limit('match-play:' + user.id, 1500, 3600);
    const id = uuid(body.id);
    const foeId = await tx(async t => {
      const [m] = await t('select *,extract(epoch from updated)*1000 as t1 from matches where id=$1 and $2 in (p0,p1) for update', [id, user.id]);
      need(m, 'gone', 404); need(!m.over, 'over', 409); need(body.n === m.turns.length, 'moved', 409);
      const me = m.p0 === user.id ? 0 : 1; let { cells, bag, racks, turns, skips, last } = m, over = null, adj = null;
      if (body.do === 'resign') {
        // Giving up always loses, even from in front: the score drops to one below the other player's.
        const s = totals(turns); over = 'resign'; adj = [0, 0]; if (s[me] >= s[1 - me]) adj[me] = s[1 - me] - 1 - s[me];
      } else if (body.do === 'end') {
        need(m.cur !== me && Date.now() - m.t1 > WEEK, 'too_soon', 409); over = 'quiet'; adj = [0, 0];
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
        if (!rack.length || skips >= 4) { over = rack.length ? 'pass' : 'out'; adj = E.leftovers(racks); }
      }
      await t('update matches set cells=$2,bag=$3,racks=$4,turns=$5,skips=$6,last=$7,over=$8,adj=$9,cur=$10,updated=clock_timestamp() where id=$1',
        [id, cells, bag, JSON.stringify(racks), JSON.stringify(turns), skips, JSON.stringify(last), over, adj && JSON.stringify(adj), over ? m.cur : 1 - me]);
      return me ? m.p0 : m.p1;
    });
    const r = await list(user, { id });
    const [{ username }] = await q('select username from users where id=$1', [user.id]);
    news(foeId, username, r.list[0], body.do);
    return r;
  }
  // What the other player's phone says about the move. v is the game as the one who moved sees it.
  function news(to, by, v, did) {
    const open = 'match:' + v.id;
    if (!v.over) { const t = v.turns.at(-1); return tell(to, 'turn', 'Your turn', t.kind === 'play' ? `${by} played ${t.w} for ${t.s}.` : did === 'swap' ? `${by} swapped tiles.` : `${by} passed.`, open); }
    const s = totals(v.turns).map((n, i) => n + v.adj[i]), them = s[v.me], you = s[1 - v.me];
    tell(to, 'turn', 'Game over', did === 'resign' ? `${by} gave up. You win!` : you > them ? `You beat ${by}, ${you} to ${them}.` : you < them ? `${by} won, ${them} to ${you}.` : `You and ${by} tied at ${you}.`, open);
  }
  // Games finished long ago are saved in both people's own histories, so the shared copy can go.
  const sweep = () => q(`delete from matches where over is not null and updated<now()-interval '90 days'`);
  return { list, create, play, sweep };
}
