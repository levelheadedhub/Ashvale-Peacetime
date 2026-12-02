// One live multiplayer battle. The server owns the game: it runs the same rules file the phones use
// (public/sim.js) in its own sandbox, applies each player's orders, and sends each phone only what
// that player's troops can see. Team 0 is the inviter, team 1 the friend; the friend's view is
// mirrored so that on their phone they are always "team 0" and the game's normal screens just work.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SIM_PATH = path.join(__dirname, '..', 'public', 'sim.js');
const TICK = 0.05;          // 20 world steps a second
const SEND_EVERY = 2;       // a view to each phone 10 times a second
const SAVE_EVERY = 30;      // seconds of play between saves sent to both phones

let simSrc = null, simScript = null;
function loadSim() {
  const src = fs.readFileSync(SIM_PATH, 'utf8');
  if (src !== simSrc) { simSrc = src; simScript = new vm.Script(src, { filename: 'sim.js' }); }
  return simScript;
}

// runs inside the sandbox after sim.js; collects what each team should hear about
const GLUE = `
var HUM=QUAD?[0,1,3,4]:[0,1];
var EV={0:[],1:[],3:[],4:[]},FXL=[],DECL=[],TILES=[],SFX=[];
var VIS={},SEEN={0:new Set(),1:new Set(),3:new Set(),4:new Set()};
function isHum(t){return HUM.indexOf(t)>=0}
// how the world looks from one player's seat: they are always team 0 and their partner team 1; foes are 3 and 4 (in a duel, 1)
function PV(v,t){if(t<0||t===2||t==null)return t;if(!QUAD){if(v===1&&(t===0||t===1))return 1-t;return t}
 var a=(v===0||v===1)?[v,1-v]:[v,7-v],b=(v===0||v===1)?[3,4]:[0,1];if(t===a[0])return 0;if(t===a[1])return 1;if(t===b[0])return 3;if(t===b[1])return 4;return t}
HK.note=function(t,m,al){if(isHum(t))EV[t].push({n:m,al:!!al});else for(var h of HUM)EV[h].push({n:m,al:!!al})};
HK.noteSeen=function(e,m,al){for(var t of HUM)if(e.team!==t&&(e.cat==='m'||SEEN[t].has(e.id)))EV[t].push({n:m,al:!!al})};
HK.sfx=function(k,t){for(var i of HUM)if(t===undefined||t===i)EV[i].push({s:k})};
HK.sfxAt=function(k,x,y,t){SFX.push([k,x,y,t===undefined?-1:t])};
var SPOTT={};
HK.spotted=function(u,e){var t=u.team;if(!isHum(t)||!e||gameTime-(SPOTT[t]||-99)<20)return;SPOTT[t]=gameTime;EV[t].push({spot:[u.id,Math.round(e.x),Math.round(e.y),PV(t,e.team)]})};
HK.attacked=function(e){if(isHum(e.team))EV[e.team].push({atk:[Math.round(e.x),Math.round(e.y),e.cat,e.type]})};
HK.tile=function(tx,ty,i){TILES.push([i,terrain[i],deco[i],treeWood[i]])};
HK.kingFell=function(t){if(!COOP)return;for(var h of HUM)if(h!==t){if(t!==2&&ALLY[h]===ALLY[t])EV[h].push({n:'Your ally’s kingdom has fallen. Fight on for you both!',al:true});else EV[h].push({n:'An enemy kingdom has fallen!'})}};
HK.fx=function(o){FXL.push(o)};HK.decal=function(o){DECL.push(o)};
function computeTeamVis(team){
 var v=VIS[team];if(!v||v.length!==N)v=VIS[team]=new Uint8Array(N);v.fill(0);
 for(var e of ents){if(e.dead||!mine(team,e.team)||(e.cat==='u'&&e.hidden))continue;
  var s=sightOf(e),cx=e.x/T,cy=e.y/T;
  for(var y=Math.max(0,Math.floor(cy-s));y<=Math.min(MH-1,Math.ceil(cy+s));y++)
   for(var x=Math.max(0,Math.floor(cx-s));x<=Math.min(MW-1,Math.ceil(cx+s));x++)
    if((x+.5-cx)*(x+.5-cx)+(y+.5-cy)*(y+.5-cy)<=s*s)v[y*MW+x]=1}
 for(var b of ents){if(b.dead||b.cat!=='b'||mine(team,b.team)||SEEN[team].has(b.id))continue;
  outer:for(var yy=b.ty;yy<b.ty+b.h;yy++)for(var xx=b.tx;xx<b.tx+b.w;xx++)if(v[yy*MW+xx]){SEEN[team].add(b.id);break outer}}
}
function mine(team,t){return t===team||(COOP&&t>=0&&t!==2&&ALLY[t]===ALLY[team])}
function seesAt(team,x,y){var tx=Math.floor(x/T),ty=Math.floor(y/T);return tx>=0&&ty>=0&&tx<MW&&ty<MH&&VIS[team]&&VIS[team][ty*MW+tx]===1}
function visibleEnts(team){var out=[];for(var e of ents){if(e.dead)continue;
 if(mine(team,e.team)||e.cat==='m')out.push(e);
 else if(e.cat==='u'){if(!e.hidden&&seesAt(team,e.x,e.y))out.push(e)}
 else if(e.cat==='b'){if(SEEN[team].has(e.id))out.push(e)}
 else if(e.cat==='c'){if(seesAt(team,e.x,e.y))out.push(e)}}return out}
var API={diffOf:function(){return diff},PV:PV,setHum:function(){HUM=QUAD?[0,1,3,4]:[0,1]},newState,simState,loadState,simStep,winner,applyCmd,computeTeamVis,visibleEnts,seesAt,
 get:function(){return{QUAD:QUAD,STQ:STQ,HUM:HUM,COOP:COOP,KINGS:KINGS,ALLY:ALLY,MW:MW,terrain:terrain,deco:deco,treeWood:treeWood,seedBase:seedBase,seedPhase:seedPhase,FAC:FAC,R:R,tech:tech,heroCD:heroCD,gameTime:gameTime,stats:stats,stats1:stats1,projs:projs,EV:EV,FXL:FXL,DECL:DECL,TILES:TILES,SFX:SFX,SEEN:SEEN,TORN:TORN,RAIN:RAIN,FIRES:FIRES,LAND:LAND}},
 drain:function(){EV={0:[],1:[],3:[],4:[]};FXL=[];DECL=[];TILES=[];SFX=[]}};
`;

const SKIP = new Set(['path', 'pi', 'help', 'seen']);

const r1 = v => Math.round(v * 10) / 10;
function flat(e, pv) {
  const o = {};
  for (const k in e) {
    if (SKIP.has(k)) continue;
    let v = e[k];
    if (typeof v === 'number') { v = (k === 'team' || k === 'lastHit') ? pv(v) : (Number.isInteger(v) ? v : r1(v)); }
    o[k] = v;
  }
  return o;
}

class Match {
  constructor(room, opts) {
    this.room = room;
    this.ctx = vm.createContext({ console, Math, Date, JSON, Set, Map, Uint8Array, Int32Array, Float32Array, Array, Object, Number, String, isFinite });
    loadSim().runInContext(this.ctx);
    vm.runInContext(GLUE, this.ctx);
    this.api = this.ctx.API;
    if (opts.save) this.api.loadState(opts.save);
    else {
      // map size picked in the lobby: small is a quick brawl, large a long campaign
      const pick = { s: [64, 66, 68], m: [80, 82, 84, 86], l: [100, 102, 104] }[opts.size] || null;
      const mw = pick ? pick[Math.floor(Math.random() * pick.length)] : undefined;
      if (opts.coop) {
        // allies: both players against two computer kingdoms, of the side neither of them picked (or a mix if they picked one each)
        const foe = opts.hostSide === opts.guestSide ? (opts.hostSide === 'hg' ? 'hd' : 'hg') : null;
        const pickSide = () => foe || (Math.random() < .5 ? 'hg' : 'hd');
        const big = { s: [100, 104], m: [108, 112], l: [116, 120] }[opts.size] || [108, 112];
        this.api.newState(['easy', 'normal', 'hard'].includes(opts.diff) ? opts.diff : 'normal', opts.hostSide,
          { pvp: true, coop: true, side2: opts.guestSide, bots: [{ side: pickSide() }, { side: pickSide() }], mw: big[Math.floor(Math.random() * big.length)], land: opts.land });
      } else if (opts.quad) {
        // two against two: seats 0 and 1 (the inviter's team) against seats 3 and 4, every kingdom a person
        const sd = opts.sides || ['hg', 'hg', 'hd', 'hd'];
        const big = { s: [100, 104], m: [108, 112], l: [116, 120] }[opts.size] || [108, 112];
        this.api.newState('normal', sd[0], { pvp: true, quad: true, side2: sd[1], bots: [{ side: sd[2] }, { side: sd[3] }], mw: big[Math.floor(Math.random() * big.length)], land: opts.land });
      } else this.api.newState('normal', opts.hostSide, { pvp: true, side2: opts.guestSide, mw, land: opts.land });
    }
    this.api.setHum();
    this.hum = Array.from(this.api.get().HUM);
    this.paused = true; this.why = 'starting'; this.over = false;
    this.ticks = 0; this.saveAt = this.api.get().gameTime + 10; this.endCheck = 0;
    this.sent = {};     // per team: id -> {field: json} last sent
    this.needFull = {};
    for (const t of this.hum) { this.sent[t] = new Map(); this.needFull[t] = true; }
    this.timer = setInterval(() => this.tick(), TICK * 1000);
  }
  stop() { clearInterval(this.timer); this.timer = null; }

  // ---- what a phone needs to draw the map once ----
  mapFor(team) {
    const g = this.api.get(), pv = t => this.api.PV(team, t), facs = Array.from(g.FAC);
    for (const t of g.KINGS) facs[pv(t)] = g.FAC[t];
    return { t: 'map', mw: g.MW, terrain: Array.from(g.terrain), deco: Array.from(g.deco), tree: Array.from(g.treeWood),
      seedBase: g.seedBase, seedPhase: g.seedPhase, fac: [facs[0], facs[1]],
      coop: !!g.COOP, quad: !!g.QUAD, land: g.LAND, kings: Array.from(g.KINGS).map(pv).sort(), facs, diff: g.COOP ? this.api.diffOf() : 'normal' };
  }

  // ---- one phone's view of the world, as changes since the last one ----
  viewFor(team, full) {
    const g = this.api.get(), pv = t => this.api.PV(team, t), inv = [0, 1, 2, 3, 4].map(k => [0, 1, 2, 3, 4].find(t => pv(t) === k));
    this.api.computeTeamVis(team);
    const sent = this.sent[team];
    if (full) sent.clear();
    const up = [], seenIds = new Set();
    for (const e of this.api.visibleEnts(team)) {
      seenIds.add(e.id);
      const f = flat(e, pv), prev = sent.get(e.id);
      if (!prev) { const js = {}; for (const k in f) js[k] = JSON.stringify(f[k]); sent.set(e.id, js); up.push(f); continue; }
      const ch = { id: e.id }; let any = false;
      for (const k in f) { const j = JSON.stringify(f[k]); if (prev[k] !== j) { prev[k] = j; ch[k] = f[k]; any = true; } }
      for (const k in prev) if (!(k in f)) { delete prev[k]; ch[k] = null; any = true; }
      if (any) up.push(ch);
    }
    const gone = [];
    for (const id of sent.keys()) if (!seenIds.has(id)) { gone.push(id); sent.delete(id); }
    const see = (x, y) => this.api.seesAt(team, x, y);
    const projs = g.projs.filter(p => see(p.x, p.y) || see(p.tx, p.ty)).map(p => {
      const c = {}; for (const k in p) c[k] = typeof p[k] === 'number' ? r1(p[k]) : p[k]; if (c.team !== undefined) c.team = pv(c.team); return c; });
    const fx = g.FXL.filter(o => o.k === 'bolt' || see(o.x, o.y)).map(o => o.team === undefined ? o : { ...o, team: pv(o.team) });
    const dec = g.DECL.filter(o => o.x !== undefined ? see(o.x, o.y) : see((o.tx + o.w / 2) * 32, (o.ty + o.h / 2) * 32))
      .map(o => { const c = { ...o }; if (c.team !== undefined) c.team = pv(c.team); if (c.b) c.b = { ...c.b, team: pv(c.b.team) }; return c; });
    const snd = g.SFX.filter(s => (s[3] === -1 || s[3] === team) && (s[0] === 'thunder' || s[0] === 'wolf_howl' || see(s[1], s[2]))).map(s => [s[0], Math.round(s[1]), Math.round(s[2])]);
    const st = g.QUAD ? g.STQ[team] : team === 0 ? g.stats : g.stats1;
    return { t: 'view', full: !!full, gt: r1(g.gameTime), up, gone, projs, fx, dec, snd, ev: g.EV[team], tiles: g.TILES,
      rain: g.RAIN ? { on: g.RAIN.on, storm: g.RAIN.storm, ash: !!g.RAIN.ash, snow: !!g.RAIN.snow, fog: !!g.RAIN.fog, fogL: g.RAIN.fogL || 0 } : null, fires: g.FIRES.filter(f => see((f.i % g.MW + .5) * 32, (Math.floor(f.i / g.MW) + .5) * 32)).map(f => f.i), torn: g.TORN ? { ph: g.TORN.ph, t: r1(g.TORN.t), x: r1(g.TORN.x), y: r1(g.TORN.y), trail: g.TORN.trail.slice(-60) } : null, R: [g.R[team], { g: 0, w: 0, s: 0 }], tech: inv.map(t => g.tech[t]), hero: [g.heroCD[team] || 0, 0], stats: st };
  }

  send(team, msg) { const m = this.room.memberByTeam(team); if (m && m.ws && m.ws.readyState === 1) m.ws.send(JSON.stringify(msg)); }
  both(msg) { for (const t of this.hum) this.send(t, msg); }

  // a phone (re)joined: give it the map and a complete picture
  welcome(team) {
    this.send(team, this.mapFor(team));
    this.needFull[team] = true;
    this.send(team, this.viewFor(team, true)); this.needFull[team] = false;
    this.send(team, this.stateMsg());
  }

  setPaused(p, why) { this.paused = p; this.why = why || ''; if (p && why === 'paused') this.ready = new Set(); this.both(this.stateMsg()); if (p) this.pushSave(); }
  stateMsg() { return { t: 'state', paused: this.paused, why: this.why, ready: this.ready ? [...this.ready] : [], quad: !!this.api.get().QUAD }; }

  pushSave() {
    if (this.over) return;
    const d = this.api.simState(); d.code = this.room.code; if (this.room.seats) d.seats = this.room.seats;
    this.both({ t: 'save', d });
  }

  cmd(team, c) { if (!this.over && !this.paused) this.api.applyCmd(team, c); }

  tick() {
    if (this.over || this.paused) return;
    this.api.simStep(TICK);
    this.ticks++;
    if (this.ticks % SEND_EVERY === 0) {
      for (const t of this.hum) { this.send(t, this.viewFor(t, this.needFull[t])); this.needFull[t] = false; }
      this.api.drain();
    }
    const g = this.api.get();
    if (g.gameTime >= this.saveAt) { this.saveAt = g.gameTime + SAVE_EVERY; this.pushSave(); }
    if (++this.endCheck >= 20) {
      this.endCheck = 0;
      const w = this.api.winner();
      if (w >= 0) {
        this.over = true;
        const co = !!g.COOP;
        if (g.QUAD) { for (const t of this.hum) { const mine = t === 0 || t === 1; this.send(t, { t: 'over', won: mine ? w === 0 : w === 1, coop: true, quad: true, stats: g.STQ[t], gt: g.gameTime }); } }
        else {
        this.send(0, { t: 'over', won: w === 0, coop: co, stats: g.stats, gt: g.gameTime });
        this.send(1, { t: 'over', won: co ? w === 0 : w === 1, coop: co, stats: g.stats1, gt: g.gameTime }); }
        this.stop();
      }
    }
  }
}

module.exports = { Match };
