// Peacetime length test: starts a peace from a typical end-of-war kingdom and plays its 7 realm tasks (and its setbacks, answering each after about 15 seconds) with a quick, efficient ruler.
// usage: node tools/peace.js <games> [difficulty]   (same setup as golden.js: puppeteer-core in tools/node_modules, Chrome)
// Assumptions: buildings appear when their build time has passed (about 2 workers on site); timber and stone trickle in
// at a steady gatherer's pace; gold comes only from the game itself (field taxes, Tavern, Marketplace). Suitors are accepted at once.
const p=require('puppeteer-core');const w=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const games=+process.argv[2]||6,DIFF=process.argv[3]||'normal',TRACE=!!process.env.TRACE;
const src=path.join(__dirname,'..','public'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'awp-'));fs.cpSync(src,dir,{recursive:true});
{const f=path.join(dir,'index.html');fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace("'use strict';","'use strict';window.__T=s=>eval(s);"))}
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const base='http://localhost:'+srv.address().port+'/';
const RUN=`(async()=>{try{botCfg.n=0;initAudio();newGame(${JSON.stringify(DIFF)});DEMO=true;running=true;ov.hidden=true;
 const k=ents.find(e=>e.team===0&&e.type==='keep');R[0].g=1500;R[0].w=600;R[0].s=300;
 for(const e of ents)if(e.team!==0&&e.team!==2&&(e.cat==='u'||e.cat==='b')){e.dead=true;if(e.cat==='b')for(let y=e.ty;y<e.ty+B[e.type].h;y++)for(let x=e.tx;x<e.tx+B[e.type].w;x++)if(occ[idx(x,y)]===e.id)occ[idx(x,y)]=0}
 for(const [t,dx,dy] of [['farm',-6,3],['farm',-6,-3],['farm',6,-4],['barracks',5,3],['tower',3,-6]]){const sp=findSpotNear(t,k.tx+dx,k.ty+dy);if(sp)mkBuilding(t,0,sp[0],sp[1],true)}
 let i=0;for(const [t,n] of [['spear',8],['archer',5],['knight',3]])for(let j=0;j<n;j++,i++)mkUnit(t,0,k.x+T*(3+(i%5)),k.y+T*(4+((i/5)|0)));
 for(let j=0;j<6;j++)mkUnit('worker',0,k.x-T*2-j*14,k.y+T*3);
 explored.fill(1);gameTime=60*25;await new Promise(r=>setTimeout(r,800));DEMO=false;
 // begin peace the way the game does, but with a draw that leaves out the Colossus and Dragon (most kingdoms have neither)
 PEACE={got:{},t0:gameTime,tax0:stats.tax||0,guests:0,id0:nextId,warPts:0,g0:R[0].g};PEACE.pick=pickRealm();if(${JSON.stringify(process.env.FORCE||'')}){const f=${JSON.stringify(process.env.FORCE||'')};const tier=REALM_TIER[f]||3,j=PEACE.pick.findIndex(k=>PEACE.stg[k]===tier);if(j>=0&&!PEACE.pick.includes(f)){delete PEACE.stg[PEACE.pick[j]];PEACE.pick[j]=f;PEACE.stg[f]=tier}}
 const pick=PEACE.pick.slice(),when={},pend=[];let t=0,next=0;const DT=.25,LIMIT=${(+process.env.LIM||100)*60};
 const have=ty=>ents.some(e=>!e.dead&&e.team===0&&e.type===ty&&e.complete)||pend.some(q=>q.ty===ty);
 const buy=(ty,n)=>{const c=B[ty].cost;if(!afford(0,c))return false;const sp=findSpotNear(ty,k.tx+((Math.random()*16)|0)-8,k.ty+((Math.random()*16)|0)-8);if(!sp)return false;spend(0,c);pend.push({ty,sp,at:t+(B[ty].time||30)});return true};
 let want=new Set(pick);const sbs=[],trace=[],deaths={};{const k0=kill;kill=function(e){if(!e.dead&&e.team===0&&e.cat==='u'){const h=byId.get(e.lastBy);const key=(e.settler?'settler':e.type)+'<'+(h?h.type:e.lastHit===-1?'env':String(e.lastHit))+(e.hp<=0?'':' hp'+Math.round(e.hp));deaths[key]=(deaths[key]||0)+1}return k0(e)}}let seen=null,react=0,pros=0,rdone=0,gnext=0;const favLog=[],POL=${JSON.stringify(process.env.POL||'careful')};
 while(t<LIMIT){update(DT);travTick(DT);suitTick(DT);wxTick(DT);realmTick();t+=DT;R[0].w+=DT*(POL==='tyrant'&&PEACE.reign&&!tech[0].castle||pick.includes('light')&&!PEACE.got.light&&realmOpen()>=3?2.2:.9);R[0].s+=DT*.35;/* saving for the Citadel: more laborers in the woods, as a player would */
  for(let q=pend.length-1;q>=0;q--)if(t>=pend[q].at){const P=pend[q];pend.splice(q,1);const b=mkBuilding(P.ty,0,P.sp[0],P.sp[1],true)}
  if(suit.c&&suit.c.st==='wait'&&want.has('wed')||suit.c&&suit.c.st==='wait'&&want.has('heir'))suitAnswer(true);
  for(const r of REALM)if(pick.includes(r[0])&&when[r[0]]==null&&PEACE.got[r[0]])when[r[0]]=Math.round(t/6)/10;
  {const P=PEACE.pet;if(P&&P.cur&&POL!=='idle'&&gameTime-P.cur.t0>10){const e=PETS.find(x=>x.k===P.cur.k);const ok=e.ch.map((o,i)=>i).filter(i=>!e.ch[i].cost||afford(0,e.ch[i].cost));petChoose(ok.length?ok[Math.floor(Math.random()*ok.length)]:e.ch.length-1)}}/* answer petitions */
  if(PEACE.reign&&!pros)pros=Math.round(t/6)/10;if(PEACE.done&&!rdone)rdone=Math.round(t/6)/10;if(PEACE.reign&&PEACE.reign.over)break;/* one peace that grows: play on to a Golden Age */
  {const G=PEACE.reign;if(G){const E=G.ev;if(E&&E.cur&&POL!=='idle'&&gameTime-E.cur.t0>8){const e=EVENTS.find(x=>x.k===E.cur.k);const i=e.ch.findIndex(o=>!(o.need&&o.need())&&!(o.cost&&!afford(0,o.cost))&&!(POL==='careful'&&/guard/i.test(o.b)));evChoose(i<0?e.ch.length-1:i)}
   if(t>=gnext&&POL!=='idle'){gnext=t+20;const v=PEACE.fav,f=reignFlow(),net=f.inc.field+f.inc.market+f.inc.levy+f.inc.guild+(f.inc.greed||0)-(f.out.army+f.out.house+f.out.works);favLog.push(Math.round(v));
    if(G.tax.levy>0&&v<70)G.tax.levy--;else if(net<0&&R[0].g<300){if(G.tax.market<2)G.tax.market++;else if(G.tax.field<2)G.tax.field++}else if(v<70&&net>40){if(G.tax.tavern>1)G.tax.tavern--;else if(G.tax.market>1)G.tax.market--;else if(G.tax.field>1)G.tax.field--}
    if(POL==='tyrant'){const has=x=>ents.some(e=>!e.dead&&e.team===0&&e.type===x)||pend.some(q=>q.ty===x),kp=k;
     if(!tech[0].taxmen){if(resState(0,'taxmen',kp)==='ready'&&afford(0,RS.taxmen.cost))startResearch(kp,'taxmen',true)}else if(!has('dungeon'))buy('dungeon');
     else if(!has('hunt')&&afford(0,B.hunt.cost)){let hs=null;for(let r=8;r<40&&!hs;r++)for(let a=0;a<32&&!hs;a++){const tx=Math.round(kp.tx+Math.cos(a/32*6.28)*r),ty=Math.round(kp.ty+Math.sin(a/32*6.28)*r);if(huntSpot(tx,ty))hs=[tx,ty]}if(hs){huntPlace({type:'hunt',tx:hs[0],ty:hs[1]});const h=ents.find(e=>!e.dead&&e.type==='hunt');if(h){h.complete=true;h.hp=h.maxHp;h.prog=1}}}
     if(tech[0].taxmen&&ents.filter(e=>!e.dead&&e.team===0&&e.type==='toll').length<2&&R[0].g>400)buy('toll');
     if(huntUp())for(const id of ['citadel','castle','palace'])if(resState(0,id,kp)==='ready'&&afford(0,rsCost(0,id))){startResearch(kp,id,true);break}
     R[0].w+=DT*0;if(v<58){decreeGo('feast');decreeGo('alms');decreeGo('pardon');if(G.tax.levy>1)G.tax.levy--}if(guardN()<3&&R[0].g>300)hireGuards(1)}
    if(POL==='greedy'){{const kq=ents.find(e=>!e.dead&&e.team===0&&e.type==='keep');if(!tech[0].taxmen&&kq&&R[0].g>500&&resState(0,'taxmen',kq)==='ready')startResearch(kq,'taxmen',true)}if(tech[0].taxmen&&!have('dungeon')&&R[0].g>450)buy('dungeon');if(tech[0].taxmen&&ents.filter(e=>!e.dead&&e.team===0&&e.type==='toll').length<2&&R[0].g>250)buy('toll');if(guardN()<6&&R[0].g>200){const br=ents.find(e=>!e.dead&&e.team===0&&e.type==='barracks'&&e.complete);if(br)hireGuards(2)}}
    const saving=['balloon','festival'].some(k=>pick.includes(k)&&!PEACE.got[k])&&R[0].g<1800;/* a sensible ruler saves for the realm's great works */
    if(!have('market')&&R[0].g>=B.market.cost.g)buy('market');
    if(!saving)for(const ty of ['market','tavern']){const b=ents.find(e=>!e.dead&&e.team===0&&e.type===ty&&e.complete);if(b&&(b.exp||0)<2){const id=(ty==='market'?'mexp':'texp')+((b.exp||0)+1);if(resState(0,id,b)==='ready'&&afford(0,rsCost(0,id))&&R[0].g>RS[id].cost.g+300)startResearch(b,id,true)}}/* expand the Marketplace and Tavern */
    if(!saving){for(const bb of ['well']){if(ents.filter(e=>!e.dead&&e.team===0&&e.type===bb).length+pend.filter(q=>q.ty===bb).length<3)buy(bb)}const mk2=ents.find(e=>!e.dead&&e.team===0&&e.type==='market'&&e.complete);if(mk2&&!mk2.queue.length)for(const id of ['stores','flour','guilds'])if(resState(0,id,mk2)==='ready'&&afford(0,RS[id].cost)&&R[0].g>RS[id].cost.g+300){startResearch(mk2,id,true);break}}
    if(!saving||v<45){if(v<70&&R[0].g>700)decreeGo('feast');if(v<70&&R[0].g>500)decreeGo('alms')}
    const tl=ents.find(e=>!e.dead&&e.team===0&&e.type==='tavern'&&e.complete);if(tl&&v<72&&v>55&&R[0].g>350&&resState(0,'tourney',tl)==='ready')startResearch(tl,'tourney',true);
    const mk=ents.find(e=>!e.dead&&e.team===0&&e.type==='market'&&e.complete);if(mk&&v<72&&v>50&&R[0].g>800&&resState(0,'festival',mk)==='ready')startResearch(mk,'festival',true)}}}
  {const S=PEACE.sb,c=S&&S.cur;if(c&&c!==seen){seen=c;sbs.push({k:c.k,at:Math.round(t/6)/10});c.seenT=t}
   if(seen&&c!==seen&&!sbs[sbs.length-1].out)sbs[sbs.length-1].out='over '+Math.round(t/6)/10;
   if(c&&!c.end&&t-c.seenT>15&&t>=react){react=t+5;
    if(c.k==='blight')for(const i of c.ids){const f=byId.get(i);if(f&&f.blight&&afford(0,SB_FARM_COST)){spend(0,SB_FARM_COST);f.blight=0}}
    if(c.k==='fire')for(const i of c.ids){const b=byId.get(i);if(b&&b.blaze)sbDouse(b)}
    if(c.k==='vets')sbGrant();
    if(c.k==='thief'&&t-c.seenT>25)sbTap({x:c.x,y:c.y-8});
    if(c.k==='flood')for(const [x,y] of c.t)if(!isRoadT(idx(x,y))&&R[0].w>=2){R[0].w-=2;deco[idx(x,y)]=2}
    if(c.k==='scandal')sbScandal(myB('tavern').length&&R[0].g>=150?'feast':'pay')}}
  if(${TRACE}&&Math.abs(t%120)<DT/2)trace.push(Math.round(t/60)+'m g'+Math.round(R[0].g)+' sold'+ents.filter(e=>!e.dead&&e.team===0&&canSettle(e)).length+' set'+ents.filter(e=>!e.dead&&e.settler).length+' cab'+ents.filter(e=>!e.dead&&e.type==='cabin'&&e.complete).length+'/'+PEACE.cabN+' homeless'+ents.filter(e=>!e.dead&&e.settler&&e.settler.home==null).length+' plots'+ents.filter(e=>!e.dead&&e.team===0&&e.type==='plot').length+' tax'+Math.round(stats.tax||0)+' lost'+stats.lost+' H:'+ents.filter(e=>{if(e.dead||e.team!==0||!e.settler||e.settler.consort)return false;const h=e.settler.home!=null&&byId.get(e.settler.home);return!(h&&!h.dead&&h.complete)}).slice(0,4).map(e=>{const h=byId.get(e.settler.home);return JSON.stringify({o:e.order.k,ot:e.order.type,site:e.settler.site,ff:e.settler.ff,home:e.settler.home,hc:h?[h.type,h.dead,h.complete]:null,hid:e.hidden,mu:!!e.muster,t:Math.round(e.settler.t||0),x:Math.round(e.x/T),y:Math.round(e.y/T)})}).join(';'));
  if(t>=next){next=t+5;want=new Set(pick.filter(k=>realmStg(k)<=realmOpen()));// a player works on the stage that is open
   {const mines=ents.filter(e=>!e.dead&&e.type==='mine'&&e.gold>0);if(mines.length)for(const u of ents.filter(e=>!e.dead&&e.team===0&&e.type==='worker'&&!e.settler&&e.order.k==='idle'&&!e.hidden)){const m=mines.sort((p,q)=>Math.hypot(p.x-u.x,p.y-u.y)-Math.hypot(q.x-u.x,q.y-u.y))[0];u.order={k:'gather',res:'g',m:m.id};u.path=null}}// laborers mine gold, as a player's would
   if(want.has('home'))for(const u of ents.filter(e=>!e.dead&&e.team===0&&canSettle(e)))if(R[0].g>=DISBAND_PAY+200&&disband(u))R[0].g-=DISBAND_PAY;// pays for each, keeping a little in hand
   if((want.has('tavern')||want.has('guests'))&&!have('tavern'))buy('tavern');
   if((want.has('market')||want.has('festival')||realmOpen()>=3)&&!have('market'))buy('market');
   if((want.has('tavern')||want.has('guests')||realmOpen()>=3)&&!have('tavern'))buy('tavern');
   if(want.has('wyrm')&&!FEAST&&!PEACE.wyrmFriend&&R[0].g>=FEAST_G+200){const wy=ents.find(e=>!e.dead&&e.type==='wyrm');if(wy)feastStart(wy)}/* make peace with the Elder Dragon */
   if(want.has('light')){const net=roadNet(),tor=myB('torch');let n=0;const ok=ii=>isRoadT(ii)||(terrain[ii]===0&&!occ[ii]);
    for(const c of myB('cabin')){if(n>=2)break;if(homeLinked(c,net,tor))continue;
     const goal=new Set();for(let y=c.ty-2;y<=c.ty+B.cabin.h+1;y++)for(let x=c.tx-2;x<=c.tx+B.cabin.w+1;x++)if(inMap(x,y)&&ok(idx(x,y)))goal.add(idx(x,y));
     const par=new Map(),q=[];for(let ii=0;ii<N;ii++)if(net[ii]){par.set(ii,-1);q.push(ii)}
     if(!q.length)for(let y=k.ty-2;y<=k.ty+B.keep.h+1;y++)for(let x=k.tx-2;x<=k.tx+B.keep.w+1;x++){const ii=idx(x,y);if(inMap(x,y)&&ok(ii)&&!par.has(ii)){par.set(ii,-1);q.push(ii)}}
     let end=-1;for(let h=0;h<q.length&&end<0;h++){const ii=q[h];if(goal.has(ii)){end=ii;break}const x=ii%MW,y=(ii/MW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny))continue;const jj=idx(nx,ny);if(par.has(jj)||!ok(jj))continue;par.set(jj,ii);q.push(jj)}}
     if(end<0)continue;let last=end;for(let ii=end;ii!==-1;ii=par.get(ii)){if(!isRoadT(ii)){if(R[0].w<2)break;R[0].w-=2;deco[ii]=2;stats.roadN=(stats.roadN||0)+1}}
     if(afford(0,B.torch.cost)){const sp=findSpotNear('torch',last%MW,(last/MW)|0);if(sp){spend(0,B.torch.cost);pend.push({ty:'torch',sp,at:t+6})}}n++}}/* light the way: a road and a torch to each home */
   {const cab=ents.filter(e=>!e.dead&&e.team===0&&e.type==='cabin'&&e.complete);const tw=ents.filter(e=>!e.dead&&e.team===0&&(e.type==='tower'||e.type==='torch')).length+pend.filter(q=>q.ty==='tower'||q.ty==='torch').length;if(cab.length&&tw<2+cab.length/2){const c=cab[tw%cab.length],ty=tw%2?'torch':'tower';if(afford(0,B[ty].cost)){const sp=findSpotNear(ty,c.tx+2,c.ty+2);if(sp){spend(0,B[ty].cost);pend.push({ty,sp,at:t+(B[ty].time||20)})}}}}/* towers and torches by the cabins keep the night creatures off */
   if(want.has('statue')&&!have('statue'))buy('statue');
   if(want.has('rgarden')&&!have('garden'))buy('garden');
   if(want.has('roads'))for(let n=0;n<4;n++){const x=k.tx+((Math.random()*20)|0)-10,y=k.ty+B.keep.h+2+((Math.random()*6)|0),i=idx(x,y);if(inMap(x,y)&&terrain[i]===0&&!occ[i]&&!isRoadT(i)&&R[0].w>=2){R[0].w-=2;deco[i]=2;stats.roadN=(stats.roadN||0)+1;(stats.roadT||(stats.roadT=[])).push(i)}}// laying road tiles as laborers would
   if(want.has('palace')){const kp=ents.find(e=>!e.dead&&e.team===0&&e.type==='keep');if(kp&&!kp.queue.length)for(const id of ['citadel','castle','palace'])if(resState(0,id,kp)==='ready'&&afford(0,rsCost(0,id))){startResearch(kp,id,true);break}}
   if(want.has('festival')){const mk=ents.find(e=>!e.dead&&e.team===0&&e.type==='market'&&e.complete);if(mk&&resState(0,'festival',mk)==='ready')startResearch(mk,'festival',true)}
   if(want.has('balloon')){const kp=ents.find(e=>!e.dead&&e.team===0&&e.type==='keep');
    if(!have('sages'))buy('sages');/* in peace the Sage's Tower needs no Citadel */
    const sg=ents.find(e=>!e.dead&&e.team===0&&e.type==='sages'&&e.complete);if(sg){if(sg.balloon===1){sg.balloon=2;sg.blT=gameTime}else if(!sg.balloon&&resState(0,'balloon',sg)==='ready')startResearch(sg,'balloon',true)}}
  }}
 const order=Object.entries(when).sort((a,b)=>a[1]-b[1]).map(([k,v])=>k+' '+v);
 return{bal:(()=>{const kp=ents.find(e=>!e.dead&&e.team===0&&e.type==='keep');const sg=ents.find(e=>!e.dead&&e.team===0&&e.type==='sages');return JSON.stringify({why:(()=>{const net=roadNet(),tor=myB('torch');return myB('cabin').filter(c=>!homeLinked(c,net,tor)).map(c=>{let rt=0,best=99;for(let y=c.ty-2;y<=c.ty+B.cabin.h+1;y++)for(let x=c.tx-2;x<=c.tx+B.cabin.w+1;x++){if(!inMap(x,y)||!net[idx(x,y)])continue;rt++;for(const t of tor)best=Math.min(best,Math.hypot(t.x-(x+.5)*T,t.y-(y+.5)*T)/T)}let free=0,tree=0;for(let y=c.ty-2;y<=c.ty+B.cabin.h+1;y++)for(let x=c.tx-2;x<=c.tx+B.cabin.w+1;x++){if(!inMap(x,y))continue;const i=idx(x,y);if(terrain[i]===0&&!occ[i])free++;else if(terrain[i]===1||terrain[i]===7)tree++}return'road'+rt+' torch'+best.toFixed(1)+' free'+free+' tree'+tree})})(),lit:litCount(),ring:myB('cabin').map(c=>{let f=0,r=0;for(let y=c.ty-1;y<=c.ty+B.cabin.h;y++)for(let x=c.tx-1;x<=c.tx+B.cabin.w;x++){if(!inMap(x,y))continue;const i=idx(x,y);if(isRoadT(i))r++;else if(terrain[i]===0&&!occ[i])f++}return f+'/'+r}).join(' '),guests:PEACE.guests||0,tn:trav.n,tl:trav.list.length,tav:ents.filter(e=>!e.dead&&e.team===0&&e.type==='tavern').map(e=>[e.complete,!!travPath(e)]),cit:tech[0].citadel,cs:resState(0,'citadel',kp),kq:kp.queue,sg:sg?[sg.complete,sg.balloon,sg.queue,resState(0,'balloon',sg)]:null,pend:pend.map(q=>q.ty),g:Math.round(R[0].g),w:Math.round(R[0].w),s:Math.round(R[0].s)})})(),min:Math.round(t/6)/10,prosper:pros,realmDone:rdone,golden:PEACE.reign?PEACE.reign.over||'no':'never',title:PEACE.reign&&PEACE.reign.title,greed:greedN(),guards:guardN(),fav:favLog.filter((x,i)=>i%3===0).join(' '),done:!!PEACE.done,setbacks:sbs.map(x=>x.k+' @'+x.at+' '+(x.out||'')).join(' | '),pick:pick.join(','),order:order.join(' | '),gold:Math.round(R[0].g),deaths,trace:trace.slice(-1),hoardN:PEACE.hoardN,stg:JSON.stringify(PEACE.stg),gotOrder:JSON.stringify(PEACE.got)}}catch(e){return{err:String(e.stack).slice(0,900)}}})()`;
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const res=[];
 for(let i=0;i<games;i++){const pg=await b.newPage();await pg.setViewport({width:432,height:768});
  await pg.evaluateOnNewDocument(()=>{localStorage.setItem('ashvale_ruler',JSON.stringify({title:'King',name:'Tester'}));localStorage.setItem('ashvale_tut','1')});
  await pg.goto(base+'index.html?notrack=1',{waitUntil:'load'});await w(1500);
  try{res.push(await pg.evaluate(c=>__T(c),RUN))}catch(e){res.push({err:String(e.stack||e).slice(0,700)});pg.on("console",m=>console.log("PG",m.text()))}await pg.close()}
 await b.close();srv.close();console.log(JSON.stringify({diff:DIFF,games:res},null,1))})();
