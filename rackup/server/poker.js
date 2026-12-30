/* Poker tables for friends. The server shuffles, holds the deck and every hand, and lets the computer players act, so a phone is
   only ever told its own two cards. The rules are the same file the app uses (web/deck.js).
   Nothing runs between requests: whoever has the table open asks for news every second or so, and each request first plays
   whatever was due by then (tick). With nobody looking, the table simply stands still. */
import '../web/deck.js';

const D = globalThis.DECK, SIZES = [2, 3, 4, 5, 6, 7, 8, 9], STAKES = [[10, 500], [50, 2500], [200, 10000], [1000, 50000], [2000, 100000], [10000, 500000]], 
  // How much someone may bring: from 10 big blinds, any amount up to MOST. web/cards.js has the same.
  MOST = 1e8, fair = (bb, n) => Number.isSafeInteger(n) && n >= bb * 10 && n <= MOST;
const TURN = 30000, GONE = 25000, AWAY = 6e5, STALE = 15000;

export default function poker({ q, tx, need, limit, peek, tell }) {
  const uuid = v => { need(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v)); return v; };
  const people = T => T.seats.filter(s => s.id), seatOf = (T, user) => T.seats.findIndex(s => s.id === user.id);
  const here = (s, now) => now - s.seen < GONE, going = T => T.n > 0 && !T.over;

  /* ---------- the table by itself ---------- */
  // When the next thing happens, counted from at.
  function plan(T, at, now) {
    if (T.over) { T.due = at + (T.over.shown ? 8000 : 5000); return; }
    if (T.turn < 0) { T.due = at + (D.pot(T) && T.seats.filter(s => !s.fold && s.stack).length < 2 && T.board.length < 5 ? 2500 : 1300); return; }
    const s = T.seats[T.turn], watch = T.seats.some(x => x.id && !x.fold);
    T.due = at + (s.id ? here(s, now) && !s.away ? TURN : 5000 : (1300 + Math.random() * 800) * (watch ? 1 : .6));
  }
  // Gets someone up from the table. What they put in this hand stays in the pot, and the rest is theirs.
  function leave(T, i) {
    const s = T.seats[i];
    if (going(T) && !s.fold) { if (T.turn === i) D.act(T, 'fold'); else { s.fold = true; if (T.seats.filter(x => !x.fold).length < 2) T.turn = -1; } }
    if (s.id) { T.outs.push([s.id, s.stack]); }
    Object.assign(s, { id: null, bot: 0, gone: 1, stack: 0, say: 'Left', fold: true });
  }
  // Between two hands: empty chairs go, or get a computer player.
  function tidy(T, now) {
    for (const [i, s] of T.seats.entries()) if (s.id && (s.away && now - s.away > AWAY || now - s.seen > AWAY)) leave(T, i);
    for (let i = T.seats.length - 1; i >= 0; i--) if (T.seats[i].gone) { T.seats.splice(i, 1); if (T.btn >= i) T.btn--; }
    if (T.fill) for (const name of D.bots(T.size - T.seats.length, T.seats.map(s => s.name))) T.seats.push(bot(T, name));
    if (T.btn < 0) T.btn = Math.max(0, T.seats.length - 1);
  }
  const bot = (T, name) => ({ name, bot: 1, stack: Math.round(T.buy * (.5 + D.int(100) / 80) / T.bb) * T.bb, c: [], bet: 0, put: 0, fold: true, say: '' });
  function deal(T, now) {
    tidy(T, now);
    for (const s of T.seats) { if (s.id && !here(s, now)) s.away ||= now; s.out = s.id && (s.away || s.stack < T.bb) ? 1 : 0; }
    // It takes two, and one of them has to be a person who is looking.
    if (T.seats.filter(s => !s.out).length < 2 || !T.seats.some(s => s.id && !s.out)) { T.wait = 1; T.due = null; return; }
    T.wait = 0; D.deal(T); T.k++; plan(T, now, now);
  }
  function tick(T, now) {
    let did = false;
    for (let k = 0; T.due && T.due <= now && k < 60; k++) {
      // Nobody asked for a while, so time stood still. Whoever's turn it is gets their time back.
      const still = now - T.due > STALE, at = still ? now : T.due; did = true;
      if (T.over) { deal(T, now); continue; }
      const s = T.seats[T.turn];
      if (still && s?.id) { plan(T, now, now); break; }
      if (!s) D.step(T);
      else if (s.bot) D.act(T, ...D.think(T));
      else { D.act(T, D.options(T).call ? 'fold' : 'call'); if (++s.miss > 1) s.away = now; }
      T.k++; plan(T, at, now);
    }
    return did;
  }

  /* ---------- saving ---------- */
  // Credits live in each person's app. A line in chips says how many to add or take there. It belongs to the phone that sees it first and
  // stays until that phone says it is done, so nothing is counted twice or lost on a bad connection.
  const money = (t, id, n) => n && t('insert into chips (user_id,n) select id,$2 from users where id=$1', [id, n]);
  async function save(t, id, T) {
    const outs = T.outs.splice(0); for (const [who, n] of outs) await money(t, who, n);
    const ids = people(T).map(s => s.id);
    if (!ids.length) return t('delete from tables where id=$1', [id]);
    await t('update tables set people=$2,state=$3,updated=clock_timestamp() where id=$1', [id, ids, JSON.stringify(T)]);
  }
  async function owed(user, got) {
    if (Array.isArray(got) && got.length) await q('delete from chips where user_id=$1 and id=any($2::uuid[])', [user.id, got.slice(0, 50).map(uuid)]);
    return q(`update chips set phone=$2 where user_id=$1 and (phone is null or phone=$2 or at<now()-interval '1 day') returning id,n::float8 as n`, [user.id, user.tokenHash]);
  }

  /* ---------- what a phone gets ---------- */
  function view(row, user) {
    const T = row.state, now = Date.now(), me = seatOf(T, user), { v, bb, buy, btn, n, over, turn, board = [], street = 0, cur = 0, min = bb, raises = 0, k } = T;
    return { id: row.id, me, size: T.size, fill: T.fill, wait: T.wait, left: T.due ? Math.max(0, T.due - now) : null, turn: TURN,
      T: { v, bb, buy, btn, n, over, turn, board, street, cur, min, raises, k, net: 1, seats: T.seats.map((s, i) => ({ name: s.name, stack: s.stack, bet: s.bet, put: s.put, fold: s.fold, acted: s.acted, say: s.say, w: 1,
        c: i === me || over?.shown && !s.fold ? s.c : s.fold ? [] : s.c.map(() => null), ...(s.id ? { hum: 1, card: s.card, away: s.away || !here(s, now) ? 1 : 0, out: s.out } : {}), ...(s.gone ? { gone: 1 } : {}) })) } };
  }
  // Tables this person was asked to join, with someone at them.
  // Apps before 3.51 only know tables with blinds up to 200, and those before 3.56 (big = 1) only the six in STAKES, so they don't hear about others.
  const asks = (user, big) => q(`select t.id,(t.state->>'bb')::int as bb,(t.state->>'buy')::int as buy,(select jsonb_agg(s->>'name') from jsonb_array_elements(t.state->'seats') s where s->>'id' is not null) as who
    from tables t where $1=any(t.asked) and not $1=any(t.people) and t.updated>now()-interval '2 hours' and ($2>1 or (t.state->>'bb')::int=any($3) and ($2>0 or (t.state->>'bb')::int<=200)) order by t.updated desc limit 5`, [user.id, Number(big) || 0, STAKES.map(s => s[0])]);
  // Opens a table for a change. fn gets the table and says whether anything changed.
  const change = (id, fn) => tx(async t => {
    const [row] = await t('select id,people,asked,state from tables where id=$1 for update', [id]); need(row, 'gone', 404);
    const T = row.state, now = Date.now(), did = tick(T, now), more = await fn(t, T, now, row);
    if (did || more) await save(t, id, T);
    return row;
  });
  async function list(user, body) {
    await limit('table:' + user.id, 9000, 3600);
    const money = await owed(user, body.got);
    if (!body.id) {
      await q('update users set poker=true where id=$1 and not poker', [user.id]);
      const [mine] = await q('select id from tables where $1=any(people)', [user.id]);
      return { owed: money, mine: mine?.id || null, asks: await asks(user, body.big) };
    }
    let [row] = await q('select id,state from tables where id=$1 and $2=any(people)', [uuid(body.id), user.id]); need(row, 'gone', 404);
    const now = Date.now(), me = row.state.seats[seatOf(row.state, user)];
    if (row.state.due && row.state.due <= now || now - me.seen > 8000) row = await change(row.id, (t, T) => {
      const s = T.seats[seatOf(T, user)]; need(s, 'gone', 404); const back = !here(s, now); s.seen = now;
      // Someone who only looked away for a moment is back in by themselves.
      if (back && s.away) { s.away = 0; s.miss = 0; } wake(T, now); return true;
    });
    return { owed: money, table: view(row, user) };
  }
  // A table that was waiting goes on as soon as it can.
  function wake(T, now) { if (T.n && T.wait && !T.due && T.seats.filter(s => s.bot || s.id && !s.away && s.stack >= T.bb).length > 1) T.due = now + 1500; }

  /* ---------- opening, joining, playing ---------- */
  const LOCK = 'select pg_advisory_xact_lock(hashtextextended($1,3))';
  async function sit(t, user, T, buy, now) {
    need(fair(T.bb, buy));
    const [u] = await t('select username,card from users where id=$1', [user.id]); need(u?.username, 'need_username');
    const s = { id: user.id, name: u.username, card: peek(u.card), stack: buy, c: [], bet: 0, put: 0, fold: true, say: '', seen: now, miss: 0, away: 0 };
    await money(t, user.id, -buy);
    if (T.seats.length < T.size) { T.seats.push(s); return; }
    // A full table: an empty chair, or a computer player gets up, best one who is out of the hand already. What was put in the pot stays there.
    const find = f => T.seats.findIndex(f); let i = find(x => x.gone); if (i < 0) i = find(x => x.bot && x.fold); if (i < 0) i = find((x, j) => x.bot && j !== T.turn); if (i < 0) i = find(x => x.bot);
    need(i >= 0, 'full', 409);
    if (!T.seats[i].gone) leave(T, i);
    T.seats[i] = { ...s, bet: T.seats[i].bet, put: T.seats[i].put, acted: true };
    if (going(T)) plan(T, now, now);
  }
  async function friends(t, user, names) {
    need(Array.isArray(names) && names.length < 9 && names.every(n => typeof n === 'string'));
    if (!names.length) return [];
    const rows = await t(`select u.id,u.poker from users u join friends f on f.accepted and (f.asker=u.id and f.asked=$1 or f.asked=u.id and f.asker=$1) where lower(u.username)=any($2)`, [user.id, names.map(n => n.slice(0, 40).toLowerCase())]);
    need(rows.length === new Set(names.map(n => n.toLowerCase())).size, 'not_friends', 403); need(rows.every(r => r.poker), 'old_app', 409);
    return rows.map(r => r.id);
  }
  const invite = (ids, by, id) => ids.forEach(to => tell(to, 'nudge', `${by} wants to play poker`, 'They saved you a seat at their table.', 'poker:' + id));
  const free = async (t, user) => { await t(LOCK, [user.id]); need(!(await t('select 1 from tables where $1=any(people)', [user.id])).length, 'busy', 409); };
  async function create(user, body) {
    await limit('table-new:' + user.id, 40, 3600);
    need((body.auto || STAKES[body.stake]) && SIZES.includes(body.size) && typeof body.fill === 'boolean'); const buy = body.buy, bb = body.auto ? D.blinds(Number(buy) || 0) : STAKES[body.stake][0]; need(fair(bb, buy) && buy >= 100); // the computer players bring about as much
    const r = await tx(async t => {
      await free(t, user); const to = await friends(t, user, body.who), now = Date.now();
      const T = { ...D.table([], bb, buy, 0), net: 1, btn: 0, size: body.size, fill: body.fill, board: [], k: 0, due: null, wait: 1, outs: [] };
      await sit(t, user, T, body.buy, now); tidy(T, now); T.btn = D.int(T.seats.length);
      const [row] = await t('insert into tables (people,asked,state) values ($1,$2,$3) returning id,state', [[user.id], to, JSON.stringify(T)]);
      return { row, to, by: T.seats[0].name };
    });
    invite(r.to, r.by, r.row.id);
    return { owed: await owed(user), table: view(r.row, user) };
  }
  async function play(user, body) {
    await limit('table-play:' + user.id, 4000, 3600);
    const id = uuid(body.id), what = body.do; let to = [], by = '';
    if (what === 'no') { await q('update tables set asked=array_remove(asked,$2) where id=$1', [id, user.id]); return list(user, {}); }
    const row = await (what === 'join' ? tx(async t => {
      await t(LOCK, [user.id]); const [row] = await t('select id,people,asked,state from tables where id=$1 for update', [id]); need(row, 'gone', 404);
      if (row.people.includes(user.id)) return row;
      need(row.asked.includes(user.id), 'gone', 404); await free(t, user);
      const T = row.state, now = Date.now(); tick(T, now); await sit(t, user, T, body.buy, now); await t('update tables set asked=array_remove(asked,$2) where id=$1', [id, user.id]); T.k++; wake(T, now); await save(t, id, T); return row;
    }) : change(id, async (t, T, now, row) => {
      const i = seatOf(T, user), s = T.seats[i]; need(s, 'gone', 404); s.seen = now;
      if (what === 'leave') { leave(T, i); T.k++; if (going(T)) plan(T, now, now); else if (T.wait) tidy(T, now); }
      else if (what === 'start') { if (!T.n) { need(T.seats.length > 1, 'alone', 409); deal(T, now); } }
      else if (what === 'back') { s.away = 0; s.miss = 0; wake(T, now); }
      else if (what === 'more') { need(T.over || !T.n || s.fold, 'moved', 409); need(fair(T.bb, body.buy)); await money(t, user.id, -body.buy); s.stack += body.buy; wake(T, now); }
      else if (what === 'invite') { to = (await friends(t, user, body.who)).filter(x => !row.people.includes(x)); by = s.name; await t('update tables set asked=(select array_agg(distinct x) from unnest(asked||$2::uuid[]) x) where id=$1', [id, to]); }
      else {
        // k counts every move at the table, so a late or repeated tap can't act twice.
        need(['fold', 'call', 'raise'].includes(what)); need(going(T) && T.turn === i && body.k === T.k, 'moved', 409);
        if (what === 'raise') need(Number.isSafeInteger(body.to) && D.options(T).raise);
        D.act(T, what, body.to); s.miss = 0; s.away = 0; T.k++; plan(T, now, now);
      }
      return true;
    }));
    if (to.length) invite(to, by, id);
    return { owed: await owed(user), table: seatOf(row.state, user) < 0 ? null : view(row, user) };
  }
  // Tables nobody came back to: everyone gets their credits, and the table goes.
  const sweep = () => tx(async t => {
    const old = await t(`select id,state from tables where updated<now()-interval '1 day' for update skip locked limit 200`);
    for (const r of old) { for (const s of people(r.state)) await money(t, s.id, s.stack + (going(r.state) ? s.put : 0)); await t('delete from tables where id=$1', [r.id]); }
    await t(`delete from chips where at<now()-interval '1 year'`);
  });
  return { list, create, play, asks, sweep };
}
