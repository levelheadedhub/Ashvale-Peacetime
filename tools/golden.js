// Golden Age balance test: plays Act III headless with a scripted ruler, many times, and reports win/loss and timing.
// usage: node tools/golden.js <games> [policy: careful | shrewd (+ Tax Collector's House) | tyrant (every greed building) | greedy | idle] [difficulty]   (needs: npm i puppeteer-core, Chrome, and public/ served on :8767)
// policies: careful (lowers taxes, builds for favour, keeps gold positive), greedy (keeps taxes high), idle (does nothing)
const p=require('puppeteer-core');const w=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require('fs'),path=require('path'),http=require('http'),os=require('os');
const games=+process.argv[2]||6,policy=process.argv[3]||'careful',DIFF=process.argv[4]||'normal';// difficulty: easy (Recruit), normal (Veteran), hard (Legend)
// serve a copy of public/ with a test hook (window.__T) so the script can reach the game's internals
const src=path.join(__dirname,'..','public'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'awg-'));fs.cpSync(src,dir,{recursive:true});
{const f=path.join(dir,'index.html');fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace("'use strict';","'use strict';window.__T=s=>eval(s);"))}
const MIME={'.html':'text/html','.js':'text/javascript','.png':'image/png','.mp3':'audio/mpeg','.json':'application/json','.webmanifest':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const base='http://localhost:'+srv.address().port+'/';
const RUN=`(async()=>{const pol=${JSON.stringify(policy)};demoGolden();diff=${JSON.stringify(DIFF)};cfg=DIFFS[diff];await new Promise(r=>setTimeout(r,1200));DEMO=false;
 const k=ents.find(e=>e.team===0&&e.type==='keep'),place=t=>{const sp=findSpotNear(t,k.tx+((Math.random()*14)|0)-7,k.ty+((Math.random()*14)|0)-7);if(sp&&afford(0,B[t].cost)){spend(0,B[t].cost);return mkBuilding(t,0,sp[0],sp[1],true)}};
 const G=PEACE.reign,log=[];let t=0,next=0;const DT=.25,LIMIT=60*60;
 while(!G.over&&t<LIMIT){update(DT);travTick(DT);t+=DT;R[0].w+=DT*.9;R[0].s+=DT*.35;// laborers bring in timber and stone, as a player's would
  {const E=G.ev;if(E&&E.cur&&pol!=='idle'&&pol!=='greedy'&&gameTime-E.cur.t0>8){const e=EVENTS.find(x=>x.k===E.cur.k);const i=e.ch.findIndex(o=>!(o.need&&o.need())&&!(o.cost&&!afford(0,o.cost)));evChoose(i<0?e.ch.length-1:i)}}// a ruler answers each card after a few seconds: the first choice he can
  if(t>=next){next=t+20;const v=PEACE.fav,f=reignFlow(),net=f.inc.field+f.inc.market+f.inc.levy+f.inc.guild+(f.inc.greed||0)-(f.out.army+f.out.house+f.out.works);
   if(pol==='careful'||pol==='shrewd'||pol==='tyrant'){
    for(const u of ents.filter(e=>!e.dead&&e.team===0&&canSettle(e)))if(R[0].g>=100&&disband(u))R[0].g-=100;
    if(G.tax.levy>0)G.tax.levy--;else if(net<0&&R[0].g<300){if(G.tax.market<2)G.tax.market++;else if(G.tax.field<2)G.tax.field++}
    else if(v<70&&net>40){const fl=pol==='tyrant'&&greedN()>=3?0:1;/* once his own gold flows, the tyrant lets the taxes go */if(G.tax.tavern>fl)G.tax.tavern--;else if(G.tax.market>fl)G.tax.market--;else if(G.tax.field>fl)G.tax.field--}
    // greed: shrewd raises only the Tax Collector's House; the tyrant raises it all
    if(pol!=='careful'&&!ents.some(e=>!e.dead&&e.team===0&&e.type==='taxhouse')&&R[0].g>450)place('taxhouse');
    if(pol==='tyrant'){if(!ents.some(e=>!e.dead&&e.team===0&&e.type==='hunt')&&afford(0,B.hunt.cost)){let hs=null;for(let r=8;r<40&&!hs;r++)for(let a=0;a<32&&!hs;a++){const tx=Math.round(k.tx+Math.cos(a/32*6.28)*r),ty=Math.round(k.ty+Math.sin(a/32*6.28)*r);if(huntSpot(tx,ty))hs=[tx,ty]}
      if(hs){huntPlace({type:'hunt',tx:hs[0],ty:hs[1]});const h=ents.find(e=>!e.dead&&e.type==='hunt');if(h){h.complete=true;h.hp=h.maxHp;h.prog=1}}}
     if(huntUp()&&ents.filter(e=>!e.dead&&e.team===0&&e.type==='toll').length<2)place('toll');
     if(!ents.some(e=>!e.dead&&e.team===0&&e.type==='dungeon')&&R[0].g>400)place('dungeon');
     const kp=k;for(const id of ['citadel','castle','palace'])if(resState(0,id,kp)==='ready'&&afford(0,RS[id].cost)&&R[0].g>RS[id].cost.g+400){startResearch(kp,id,true);break}}
    for(const b of ['granary','alms','well','tilt','mill','guild']){if(b==='alms'&&net<60)continue;if(ents.filter(e=>!e.dead&&e.team===0&&e.type===b).length<(b==='well'?3:1))place(b)}
    if(v<70&&R[0].g>700)decreeGo('feast');if(v<70&&R[0].g>500)decreeGo('alms');if(pol==='tyrant')decreeGo('pardon');
    const tl=ents.find(e=>!e.dead&&e.team===0&&e.type==='tilt'&&e.complete);if(tl&&v<72&&v>55&&R[0].g>350&&resState(0,'tourney',tl)==='ready')startResearch(tl,'tourney',true);
    const mk=ents.find(e=>!e.dead&&e.team===0&&e.type==='market'&&e.complete);if(mk&&v<72&&v>50&&R[0].g>800&&resState(0,'festival',mk)==='ready')startResearch(mk,'festival',true)}

   else if(pol==='greedy'){G.tax.levy=4;G.tax.field=3;G.tax.market=3}
   log.push(Math.round(v))}}
 TAXF=1;return{over:G.over||'timeout',title:G.title||'',greed:greedN(),res:[R[0].g,R[0].w,R[0].s].map(Math.round).join('/'),events:(G.ev||{}).n||0,hunt:ents.some(e=>!e.dead&&e.type==='hunt'),min:Math.round(t/60),avg:G.favN?Math.round(G.favSum/G.favN):0,gold:Math.round(R[0].g),curve:log.filter((x,i)=>i%6===0).join(' ')}})()`;
(async()=>{const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const res=[];
 for(let i=0;i<games;i++){const pg=await b.newPage();await pg.setViewport({width:432,height:768});
  await pg.evaluateOnNewDocument(()=>{localStorage.setItem('ashvale_ruler',JSON.stringify({title:'King',name:'Tester'}));localStorage.setItem('ashvale_tut','1')});
  await pg.goto(base+'index.html?notrack=1',{waitUntil:'load'});await w(1500);
  try{res.push(await pg.evaluate(c=>__T(c),RUN))}catch(e){res.push({err:String(e).slice(0,200)})}await pg.close()}
 await b.close();srv.close();console.log(JSON.stringify({policy,diff:DIFF,games:res},null,1))})();
