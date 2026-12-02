// Ashvale Wars multiplayer relay.
// Pairs two phones by match code and passes messages between them (lobby, chat, and later battle sync).
// Nothing important lives here: each phone keeps its own chat log and save, so a restart or a
// free-tier sleep only drops live connections, which the game reconnects on its own.
'use strict';
const http = require('http');
const { WebSocketServer } = require('ws');
const { Match } = require('./match');
const fs = require('fs');
const path = require('path');

/* ---------- Ashvale leaderboard ----------
   Every phone that has named a ruler sends its running score after each battle. Kept as one small
   JSON file (about 150 bytes a player) in DATA_DIR, which should be a Render persistent disk so it
   survives restarts and deploys. Phones prove ownership of their entry with a private token. */
const DATA_DIR = process.env.DATA_DIR || ['/var/data', '/var/date'].find(d => fs.existsSync(d)) || path.join(__dirname, 'data');// the Render disk (mounted at /var/date)
const LB_FILE = path.join(DATA_DIR, 'leaderboard.json');
let lb = {};// id -> { tok, name, q, score, w, l, best, t }
try { lb = JSON.parse(fs.readFileSync(LB_FILE, 'utf8')) || {}; console.log('leaderboard: ' + Object.keys(lb).length + ' rulers from ' + LB_FILE); }
catch (e) { console.log('leaderboard: starting fresh at ' + LB_FILE); }
let lbSaveT = null, lbSorted = null;
function lbSave() {
  lbSorted = null;
  if (lbSaveT) return;
  lbSaveT = setTimeout(() => { lbSaveT = null;
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(LB_FILE + '.tmp', JSON.stringify(lb)); fs.renameSync(LB_FILE + '.tmp', LB_FILE); }
    catch (e) { console.log('leaderboard save failed: ' + e.message); } }, 1500);
}
// the owner can remove test or unwanted rulers: set LB_REMOVE on the server to a comma-separated list of names (case doesn't matter)
const LB_RM = String(process.env.LB_REMOVE || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
{ const rm = String(process.env.LB_REMOVE || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  if (rm.length) { let n = 0; for (const k of Object.keys(lb)) if (lb[k] && rm.includes(String(lb[k].name || '').toLowerCase())) { delete lb[k]; n++; }
    if (n) { console.log('leaderboard: removed ' + n + ' ruler(s): ' + rm.join(', ')); lbSave(); } } }
function lbRanked() {
  if (!lbSorted) lbSorted = Object.entries(lb).filter(([, e]) => e.name && (e.w + e.l) > 0).sort((a, b) => b[1].score - a[1].score || b[1].w - a[1].w || a[1].t - b[1].t);
  return lbSorted;
}
// names are unique across Ashvale: capitals, spaces and punctuation don't count ("john snow" = "John Snow")
const nameKey = n => String(n || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const nameOwner = n => { const k = nameKey(n); if (!k) return null; for (const [id, e] of Object.entries(lb)) if (nameKey(e.name) === k) return id; return null; };
const lbPlace = id => { const i = lbRanked().findIndex(([k]) => k === id); return i < 0 ? null : i + 1; };
/* ---------- chat safety: word filter and player reports ---------- */
const BADS = ['fuck','shit','cunt','nigger','nigga','faggot','whore','asshole','bitch','retard','tranny','killyourself','pussy','slut','bastard'], BADWD = ['dick','cock','spic','fag','kys','rape','twat','nazi','wank','chink','kike','fck','fuk','sht'];
const badRe = new RegExp('(' + BADS.map(w => w.split('').map(c => c + '+').join('[\\W_]*')).join('|') + '|\\b(?:' + BADWD.join('|') + ')s?\\b)', 'gi');
const leet = t => String(t).replace(/[0@4]/g, c => c === '0' ? 'o' : 'a').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/\$|5/g, 's').replace(/7/g, 't');
function maskBad(t) { t = String(t || ''); const l = leet(t); const out = t.split(''); let m, hit = false; badRe.lastIndex = 0; while ((m = badRe.exec(l))) { hit = true; for (let i = m.index; i < m.index + m[0].length; i++) if (/\S/.test(out[i])) out[i] = '*'; } badRe.lastIndex = 0; return hit ? out.join('') : t; }
const nameBad = n => { const l = leet(String(n || '').toLowerCase()); const flat = l.replace(/[^a-z]/g, ''); return BADS.some(w => flat.includes(w)) || l.split(/[^a-z]+/).some(w => BADWD.includes(w) || BADWD.includes(w.replace(/s$/, ''))); };
const REP_FILE = path.join(DATA_DIR, 'reports.json');
let reports = []; try { reports = JSON.parse(fs.readFileSync(REP_FILE, 'utf8')) || []; } catch (e) {}
function handleReport(req, res, url) {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  // the owner reads them with /report?key=<ADMIN_KEY>
  if (req.method === 'GET') { if (!process.env.ADMIN_KEY || url.searchParams.get('key') !== process.env.ADMIN_KEY) { json(res, 403, { error: 'no' }); return; } json(res, 200, reports.slice(-200).reverse()); return; }
  if (req.method !== 'POST') { json(res, 405, { error: 'no' }); return; }
  readBody(req, 16384, b => {
    if (!b || typeof b.by !== 'string' || typeof b.about !== 'string') { json(res, 400, { error: 'bad report' }); return; }
    const lines = Array.isArray(b.lines) ? b.lines.slice(-30).map(l => ({ who: clean(l && l.who, 10), name: clean(l && l.name, 30), text: clean(l && l.text, 200), ts: int(l && l.ts, 9e15) })) : [];
    reports.push({ t: Date.now(), by: clean(b.by, 40), about: clean(b.about, 40), name: clean(b.name, 30), code: clean(b.code, 12), lines });
    if (reports.length > 1000) reports.splice(0, reports.length - 1000);
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(REP_FILE, JSON.stringify(reports)); } catch (e) { console.log('report save failed: ' + e.message); }
    console.log('REPORT: ' + clean(b.name, 30) + ' reported in match ' + clean(b.code, 12));
    json(res, 200, { ok: true });
  });
}
const lbHits = new Map();// ip -> last post time, a light guard against hammering
const int = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
function readBody(req, max, cb) {
  let n = 0, chunks = [];
  req.on('data', c => { n += c.length; if (n > max) { req.destroy(); return; } chunks.push(c); });
  req.on('end', () => { try { cb(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { cb(null); } });
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
function json(res, code, obj) { res.writeHead(code, Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, CORS)); res.end(JSON.stringify(obj)); }
// Bug Hunters: players whose bug reports turned out to be real bugs that got fixed. Claude adds an entry to
// bug_hunters.json (in the repo) when it confirms a report; the game asks here for rewards and shows the badge.
// Entry: { report, lb, pid, pts, note, date }  (lb = leaderboard id, pid = the player's device id; either may match)
let HUNTERS = [];
try { HUNTERS = JSON.parse(fs.readFileSync(require('path').join(__dirname, 'bug_hunters.json'), 'utf8')) || []; } catch (e) { HUNTERS = []; }
const hunterLb = new Set(HUNTERS.map(h => h.lb).filter(Boolean));
function handleHunt(req, res, url) {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  const lbId = url.searchParams.get('lb') || '', pid = url.searchParams.get('pid') || '';
  const mine = HUNTERS.filter(h => (lbId && h.lb === lbId) || (pid && h.pid === pid)).map(h => ({ report: h.report, pts: int(h.pts || 500, 5000), note: clean(h.note || '', 140) }));
  json(res, 200, { rewards: mine });
}
function handleLb(req, res, url) {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  if (req.method === 'POST') {
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), now = Date.now();
    if (now - (lbHits.get(ip) || 0) < 1500) { json(res, 429, { error: 'slow down' }); return; }
    lbHits.set(ip, now); if (lbHits.size > 5000) lbHits.clear();
    readBody(req, 2048, b => {
      if (!b || typeof b.id !== 'string' || !/^[a-z0-9]{12,32}$/i.test(b.id) || typeof b.tok !== 'string' || b.tok.length < 16 || b.tok.length > 64) { json(res, 400, { error: 'bad entry' }); return; }
      const old = lb[b.id];
      if (old && old.tok !== b.tok) { json(res, 403, { error: 'not yours' }); return; }
      const name = clean(b.name, 20);
      if (!name) { json(res, 400, { error: 'no name' }); return; }
      if (nameBad(name)) { json(res, 422, { error: 'name not allowed' }); return; }
      if (LB_RM.includes(name.toLowerCase())) { if (lb[b.id]) { delete lb[b.id]; lbSave(); } json(res, 200, { place: null, total: lbRanked().length }); return; }// removed test rulers never come back
      const owner = nameOwner(name);
      if (owner && owner !== b.id) { json(res, 409, { error: 'taken' }); return; }
      lb[b.id] = { tok: b.tok, name, q: b.q === 'Queen' ? 1 : 0, score: int(b.score, 1e9), w: int(b.w, 1e6), l: int(b.l, 1e6), best: int(b.best, 1e8), lau: b.lau != null ? int(b.lau, 63) : (old && old.lau) || 0, st: b.st && typeof b.st === 'object' ? { k: int(b.st.k, 1e9), r: int(b.st.r, 1e9), lo: int(b.st.lo, 1e9), g: int(b.st.g, 1e12), wd: int(b.st.wd, 1e12), s: int(b.st.s, 1e10) } : (old && old.st) || undefined, t: old ? old.t : now };// st: lifetime stats shown when someone taps this ruler// lau: campaign laurels won (1 Recruit, 2 Veteran, 4 Legend)
      lbSave();
      json(res, 200, { place: lbPlace(b.id), total: lbRanked().length });
    });
    return;
  }
  if (url.searchParams.has('name')) { const owner = nameOwner(url.searchParams.get('name')); json(res, 200, { free: !owner || owner === url.searchParams.get('id') }); return; }
  const id = url.searchParams.get('id') || '', n = Math.min(200, Math.max(1, +url.searchParams.get('n') || 100));
  const all = lbRanked();
  const top = all.slice(0, n).map(([k, e], i) => ({ p: i + 1, name: e.name, q: e.q, score: e.score, w: e.w, l: e.l, best: e.best, st: e.st, lau: e.lau || undefined, bh: hunterLb.has(k) ? 1 : undefined, me: k === id || undefined }));
  json(res, 200, { top, place: id ? lbPlace(id) : null, total: all.length });
}

const PORT = process.env.PORT || 10000;
const MAX_CHAT = 200;          // chat lines kept in memory per room
const MAX_TEXT = 300;          // characters per chat line
const MAX_MSG = 2 * 1024 * 1024; // biggest message accepted (a phone uploading a saved battle)
const ROOM_IDLE_MS = 7 * 24 * 3600 * 1000;

const rooms = new Map(); // code -> { members: Map(pid -> {name, role, ws, have}), chat: [], touched, match }
function newRoom(code) {
  return { code, members: new Map(), chat: [], touched: Date.now(), match: null, mode: 'vs', seats: null,
    memberByRole(role) { for (const m of this.members.values()) if (m.role === role) return m; return null; },
    // two against two: seat order is the inviter, then friends in the order they came; seats play teams 0, 1, 3 and 4
    order() { return [...this.members.entries()].sort((a, b) => (a[1].role === 'host' ? -1 : 0) - (b[1].role === 'host' ? -1 : 0) || a[1].j - b[1].j).map(([p]) => p); },
    teamOfPid(pid) { if (this.seats) { const i = this.seats.indexOf(pid); return i < 0 ? -1 : QUAD_TEAMS[i]; } const m = this.members.get(pid); return m ? teamOf(m.role) : -1; },
    memberByTeam(team) { if (this.seats) { const i = QUAD_TEAMS.indexOf(team); return i < 0 ? null : this.members.get(this.seats[i]) || null; } return this.memberByRole(team === 0 ? 'host' : 'guest'); } };
}
const online = m => !!(m && m.ws && m.ws.readyState === 1 && !m.away);// away = the app went to the background
const teamOf = role => role === 'host' ? 0 : 1;
const QUAD_TEAMS = [0, 1, 3, 4];
const cap = room => room.mode === 'quad' ? 4 : 2;
// both players here? carry on (with a short countdown), or bring a battle back from the newest phone save
function maybeResume(room) {
  if (room.mode === 'quad') { const all = [...room.members.values()]; if (all.length < 4 || !all.every(online) || room.match) return;
    const best = all.filter(m => m.have && m.have.gt >= 0).sort((a, b) => b.have.gt - a.have.gt)[0]; if (best && !room.wantSave) { room.wantSave = true; send(best.ws, { t: 'sendsave' }); } return; }
  const h = room.memberByRole('host'), g = room.memberByRole('guest');
  if (!online(h) || !online(g)) return;
  if (room.match && !room.match.over) {
    if (room.match.paused && room.match.why !== 'paused') { room.match.why = 'resuming'; room.match.both({ t: 'state', paused: true, why: 'resuming' });
      clearTimeout(room.resumeT); room.resumeT = setTimeout(() => { if (room.match && online(h) && online(g)) room.match.setPaused(false, ''); }, 3000); }
    return;
  }
  // no battle running here (new server, or it restarted): ask whichever phone has the newest save
  const best = [h, g].filter(m => m.have && m.have.gt >= 0).sort((a, b) => b.have.gt - a.have.gt)[0];
  if (best && !room.wantSave) { room.wantSave = true; send(best.ws, { t: 'sendsave' }); }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/lb') { handleLb(req, res, url); return; }
  if (url.pathname === '/report') { handleReport(req, res, url); return; }
  if (url.pathname === '/hunt') { handleHunt(req, res, url); return; }
  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    res.end('ok');
    return;
  }
  res.writeHead(404); res.end();
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG });

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const send = (ws, m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
const SIDES = ['hg', 'hd'];
const peersOf = room => room.order().map((pid, i) => { const m = room.members.get(pid); return { pid, name: m.name, role: m.role, side: m.side || null, online: online(m), seat: i }; });

wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  let room = null, pid = null, code = null;
  let bucket = 40, last = Date.now();

  ws.on('message', raw => {
    // simple flood guard: ~20 messages a second sustained
    const now = Date.now(); bucket = Math.min(40, bucket + (now - last) / 50); last = now;
    if (--bucket < 0) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;

    if (m.t === 'join') {
      code = clean(m.code, 16).toUpperCase(); pid = clean(m.pid, 40);
      if (!/^[A-Z0-9]{6,16}$/.test(code) || !pid) { send(ws, { t: 'error', why: 'bad code' }); return; }
      room = rooms.get(code);
      if (!room) { room = newRoom(code); rooms.set(code, room); }
      if (!room.members.has(pid) && m.mode === 'quad' && !room.match && room.members.size < 4) room.mode = 'quad';
      if (!room.members.has(pid) && (room.members.size >= cap(room) || (room.seats && room.match && !room.match.over && !room.seats.includes(pid)))) { send(ws, { t: 'full', cap: cap(room) }); room = null; return; }
      const prev = room.members.get(pid);
      if (prev && prev.ws && prev.ws !== ws) { try { prev.ws.close(4000, 'replaced'); } catch (e) {} }
      // the side each player picked is kept here too, so a pick made while the other phone was away still reaches it
      room.members.set(pid, { j: prev ? prev.j : now, name: clean(m.name, 40) || 'Unknown ruler', role: m.role === 'host' ? 'host' : 'guest', ws, away: false, side: SIDES.includes(m.side) ? m.side : (prev && prev.side) || null, have: m.have && typeof m.have.gt === 'number' ? { gt: m.have.gt } : null });
      // only one host per room: between battles, whoever is already here keeps their seat and the newcomer takes the other one
      if (!(room.match && !room.match.over)) {
        const me2 = room.members.get(pid);
        if (room.mode === 'quad') { if (me2.role === 'host') for (const [p, o] of room.members) if (p !== pid && o.role === 'host') { if (online(o)) me2.role = 'guest'; else o.role = 'guest'; } }
        else for (const [p, o] of room.members) if (p !== pid && o.role === me2.role) { if (online(o)) me2.role = me2.role === 'host' ? 'guest' : 'host'; else o.role = o.role === 'host' ? 'guest' : 'host'; }
      }
      room.touched = now;
      send(ws, { t: 'joined', role: room.members.get(pid).role, peers: peersOf(room), mode: room.mode, chat: room.chat, live: !!(room.match && !room.match.over) });
      for (const [p, mem] of room.members) if (p !== pid) send(mem.ws, { t: 'presence', peers: peersOf(room), mode: room.mode });
      if (room.match && !room.match.over) { const tm = room.teamOfPid(pid); if (tm >= 0) room.match.welcome(tm); }
      maybeResume(room);
      return;
    }
    if (!room) return;
    room.touched = now;

    if (m.t === 'chat') {
      const text = maskBad(clean(m.text, MAX_TEXT)); if (!text) return;
      const line = { id: clean(m.id, 40) || (now.toString(36) + Math.random().toString(36).slice(2, 6)), pid, name: room.members.get(pid).name, text, ts: now };
      room.chat.push(line); if (room.chat.length > MAX_CHAT) room.chat.splice(0, room.chat.length - MAX_CHAT);
      for (const [, mem] of room.members) send(mem.ws, { t: 'chat', line });
      return;
    }
    if (m.t === 'relay') {
      if (m.d && m.d.kind === 'mode' && room.members.get(pid) && room.members.get(pid).role === 'host' && ['vs', 'coop', 'quad'].includes(m.d.v) && !(room.match && !room.match.over)) {
        if (m.d.v !== 'quad' && room.members.size > 2) { send(ws, { t: 'error', why: 'Four rulers are here: two against two only' }); }
        else if (room.mode !== m.d.v) { room.mode = m.d.v; for (const [, mem] of room.members) send(mem.ws, { t: 'presence', peers: peersOf(room), mode: room.mode }); }
      }
      if (m.d && (m.d.kind === 'pick' || m.d.kind === 'hello') && m.d.side !== undefined) {
        const me = room.members.get(pid); const sd = SIDES.includes(m.d.side) ? m.d.side : null;
        if (me && me.side !== sd) { me.side = sd; for (const [p, mem] of room.members) if (p !== pid) send(mem.ws, { t: 'presence', peers: peersOf(room), mode: room.mode }); }
      }
      // anything else (lobby picks, chat history sync, battle data) goes straight to the other player
      for (const [p, mem] of room.members) if (p !== pid && (!m.to || m.to === p)) send(mem.ws, { t: 'relay', from: pid, d: m.d });/* 'to': ally-only voice in two against two */
      return;
    }
    const me = room.members.get(pid), team = room.teamOfPid(pid);
    const sides4 = ['hg', 'hd'];
    if (m.t === 'start') {
      // the inviter starts the battle once both are here
      if (!me || me.role !== 'host' || (room.match && !room.match.over)) return;
      const sides = ['hg', 'hd'], hs = sides.includes(m.hostSide) ? m.hostSide : 'hg', gs = sides.includes(m.guestSide) ? m.guestSide : 'hd';
      if (m.mode === 'quad') {
        const order = room.order();
        if (order.length < 4 || !order.every(p => online(room.members.get(p)))) { send(ws, { t: 'error', why: 'All four rulers have to be here to start' }); return; }
        if (room.match) room.match.stop();
        room.mode = 'quad'; room.seats = order;
        const sides = order.map((p, i) => { const sd = room.members.get(p).side; return sides4.includes(sd) ? sd : (i < 2 ? 'hg' : 'hd'); });
        room.match = new Match(room, { quad: true, sides, size: ['s', 'm', 'l'].includes(m.size) ? m.size : 'm', land: typeof m.land === 'string' ? m.land : 'low' });
        for (const t of QUAD_TEAMS) { room.match.send(t, { t: 'begin' }); room.match.welcome(t); }
        room.match.why = 'starting'; room.match.both(room.match.stateMsg());
        setTimeout(() => { if (room.match && !room.match.over) room.match.setPaused(false, ''); }, 3000);
        return;
      }
      if (!online(room.memberByRole('guest'))) { send(ws, { t: 'error', why: 'Your friend has to be here to start' }); return; }
      room.seats = null;
      if (room.match) room.match.stop();
      room.match = new Match(room, { hostSide: hs, guestSide: gs, size: ['s', 'm', 'l'].includes(m.size) ? m.size : 'm', coop: m.mode === 'coop', diff: m.diff, land: typeof m.land === 'string' ? m.land : 'low' });
      for (const t of [0, 1]) room.match.send(t, { t: 'begin' });
      room.match.welcome(0); room.match.welcome(1);
      room.match.why = 'starting'; room.match.both({ t: 'state', paused: true, why: 'starting' });
      setTimeout(() => { if (room.match && !room.match.over) room.match.setPaused(false, ''); }, 3000);
      return;
    }
    // the phone left the app (home button, app switcher, screen locked): pause right away instead of waiting for the socket to time out
    if (m.t === 'away') { if (me) me.away = true; for (const [p, o] of room.members) if (p !== pid) send(o.ws, { t: 'presence', peers: peersOf(room), mode: room.mode });
      if (room.match && !room.match.over && !room.seats) { clearTimeout(room.resumeT); if (!room.match.paused || room.match.why === 'resuming') room.match.setPaused(true, 'away'); } return; }
    if (m.t === 'back') { if (me) me.away = false; for (const [p, o] of room.members) if (p !== pid) send(o.ws, { t: 'presence', peers: peersOf(room), mode: room.mode }); maybeResume(room); return; }
    if (m.t === 'cmd') { if (room.match) room.match.cmd(team, m.c); return; }
    if (m.t === 'pause') { if (room.match && !room.match.over && !room.match.paused) room.match.setPaused(true, 'paused'); return; }
    // anyone may pause; the battle resumes only once every ruler here has tapped Ready
    if (m.t === 'unpause') { const mt = room.match; if (mt && !mt.over && mt.paused && mt.why === 'paused') {
      mt.ready = mt.ready || new Set(); mt.ready.add(pid);
      const here = [...room.members.entries()].filter(([, o]) => online(o)).map(([p]) => p);
      if (here.every(p => mt.ready.has(p))) { mt.why = 'resuming'; mt.both(mt.stateMsg()); clearTimeout(room.resumeT); room.resumeT = setTimeout(() => { if (room.match === mt && !mt.over) mt.setPaused(false, ''); }, 3000); }
      else mt.both(mt.stateMsg()); } return; }
    if (m.t === 'save' && m.d && room.wantSave && !room.match) {
      // a phone brought back a saved battle after the server restarted
      room.wantSave = false;
      try { const d = m.d; if (!d || d.v !== 1 || !d.pvp || !Array.isArray(d.ents)) throw new Error('bad save');
        if (d.quad && Array.isArray(d.seats) && d.seats.length === 4) { room.seats = d.seats.map(String); room.mode = 'quad'; } else room.seats = null;
        room.match = new Match(room, { save: d });
        for (const t of room.match.hum) { room.match.send(t, { t: 'begin' }); room.match.welcome(t); }
        if (room.seats) { const mt = room.match; mt.why = 'resuming'; mt.both(mt.stateMsg()); setTimeout(() => { if (room.match === mt && !mt.over) mt.setPaused(false, ''); }, 3000); }
        else { room.match.why = 'away'; maybeResume(room); }
      } catch (e) { send(ws, { t: 'error', why: 'That saved battle could not be loaded' }); }
      return;
    }
    if (m.t === 'leave') {
      room.members.delete(pid);
      for (const [, mem] of room.members) send(mem.ws, { t: 'left', pid });
      if (room.match && !room.seats) { room.match.stop(); room.match = null; }/* two against two goes on without them */
      if (!room.members.size) { if (room.match) { room.match.stop(); room.match = null; } rooms.delete(code); }
      room = null; return;
    }
  });

  ws.on('close', () => {
    if (!room) return;
    const mem = room.members.get(pid);
    if (mem && mem.ws === ws) { mem.ws = null; for (const [p, o] of room.members) if (p !== pid) send(o.ws, { t: 'presence', peers: peersOf(room), mode: room.mode });
      if (room.match && !room.match.over && !room.seats) { clearTimeout(room.resumeT); room.match.setPaused(true, 'away'); } }/* two against two carries on: a missing ruler's kingdom simply stands */
  });
});

// drop dead sockets and forget long-idle rooms
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; try { ws.ping(); } catch (e) {} }
  const now = Date.now();
  for (const [code, room] of rooms) {
    const anyone = [...room.members.values()].some(m => m.ws);
    if (room.match && (room.match.over || !anyone) && now - room.touched > 10 * 60 * 1000) { room.match.stop(); room.match = null; }
    if (now - room.touched > ROOM_IDLE_MS && !anyone) rooms.delete(code);
  }
}, 10000);

server.listen(PORT, () => console.log('Ashvale relay on ' + PORT));

// Render restarts the server on every deploy: hand every live battle to both phones first so nothing is lost
let closing = false;
process.on('SIGTERM', () => {
  if (closing) return; closing = true;
  for (const room of rooms.values()) if (room.match && !room.match.over) { try { room.match.pushSave(); } catch (e) {} }
  setTimeout(() => process.exit(0), 1500);
});
