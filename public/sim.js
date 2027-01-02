// Ashvale Wars: game rules and state. No drawing, no DOM.
// Loaded by the phone (before the main game script) and by the multiplayer server (one sandbox per match).
'use strict';
const T=32,TAU=Math.PI*2;let MW=72,MH=72,N=MW*MH;
const U={
 worker:{name:'Laborer',pl:'Laborers',hp:30,dmg:3,armor:0,range:0,speed:58,cd:1.2,sight:5,cost:{g:50,w:0},time:11,r:9},
 spear:{name:'Footman',pl:'Footmen',hp:62,dmg:9,armor:2,range:0,speed:52,cd:1.1,sight:5,cost:{g:70,w:0},time:14,r:10},
 cart:{name:'Supply Wagon',pl:'Supply Wagons',hp:220,dmg:0,armor:2,range:0,speed:44,cd:1,sight:5,cost:{g:60,w:150},time:20,r:14,civ:true},/* Ashvale (Dec 20): rolls out to a far patch of timber or stone; laborers fill it there and it drives the load home itself */
 guard:{name:'Guard',pl:'Guards',hp:70,dmg:9,armor:3,range:0,speed:50,cd:1.1,sight:7,cost:{g:90,w:0},time:12,r:10,guard:true},/* peacetime only: keeps the streets, and the people resent every one */
 archer:{name:'Archer',pl:'Archers',hp:40,dmg:7,armor:0,range:150,speed:55,cd:1.4,sight:7,cost:{g:60,w:30},time:15,r:9},
 knight:{name:'Knight',pl:'Knights',hp:125,dmg:13,armor:4,range:0,speed:80,cd:1.2,sight:6,cost:{g:125,w:30},time:22,r:12},
 warden:{name:'Warden',pl:'Wardens',hp:105,dmg:12,armor:4,range:0,speed:52,cd:1.1,sight:5,cost:{g:110,w:25},time:18,retired:true,r:11,elite:true},
 ranger:{name:'Ranger',pl:'Rangers',hp:52,dmg:9,armor:1,range:195,speed:58,cd:1.3,sight:9,cost:{g:90,w:50},time:18,retired:true,r:9,elite:true},
 champion:{name:'Champion',pl:'Champions',hp:175,dmg:16,armor:6,range:0,speed:76,cd:1.25,sight:6,cost:{g:200,w:55},time:28,retired:true,r:13,elite:true,splash:true},
 dragon:{name:'Dragon',pl:'Dragons',hp:440,dmg:16,armor:5,range:115,speed:88,cd:1.5,sight:9,cost:{g:500,w:160},time:40,r:21,fly:true,aoe:56},
 giant:{name:'Colossus',pl:'Colossi',hp:950,dmg:34,armor:6,range:0,speed:28,cd:1.5,sight:7,cost:{g:600,w:240},time:45,r:40,splash:true,splashR:62,hero:true,cit:true},
 catapult:{name:'Catapult',pl:'Catapults',hp:150,dmg:24,armor:2,range:235,speed:30,cd:4.5,sight:8,cost:{g:240,w:160,s:110},time:34,r:13,siege:true},
 ram:{name:'Battering Ram',pl:'Battering Rams',hp:560,dmg:64,armor:9,range:0,speed:32,cd:2.6,sight:5,cost:{g:280,w:255,s:90},time:36,r:14,bOnly:true},
 cleric:{name:'Cleric',pl:'Clerics',hp:45,dmg:0,armor:0,range:0,speed:50,cd:1,sight:6,cost:{g:160,w:40},time:34,r:9,healer:true},
 wagon:{name:'Archer Wagon',pl:'Archer Wagons',hp:320,dmg:12,armor:5,range:165,speed:72,cd:1.05,sight:7,cost:{g:300,w:210,s:70},time:34,r:14},
 eagle:{name:'Eagle',pl:'Eagles',hp:1,dmg:0,armor:0,range:0,speed:150,cd:9,sight:10,cost:{g:0,w:0},time:1,r:10,fly:true,scout:true},/* allies mode: a fallen player's spirit, free to scout for their ally; it can't fight or be hurt */
 wyrm:{name:'Elder Dragon',pl:'Elder Dragons',hp:2800,dmg:20,armor:5,range:120,speed:42,cd:2,sight:-1,cost:{g:0,w:0},time:1,r:39,aoe:60}
};
const BASE={guard:'spear',warden:'spear',ranger:'archer',champion:'knight',giant:'spear'};
const FEST_LEN=480;
const RS={
 longhouse:{name:'Hut',cost:{g:0,w:400,s:150},time:45},
 manor:{name:'Longhouse',cost:{g:150,w:700,s:350},time:75,needs:'longhouse'},
 keephall:{name:'Keep',cost:{g:600,w:1200,s:700},time:120,needs:'manor'},
 citadel:{name:'Citadel',cost:{g:1400,w:720,s:400},time:165,reqB:'barracks'},
 castle:{name:'Castle',cost:{g:2200,w:1120,s:700},time:210,needs:'citadel'},
 palace:{name:'Gilded Palace',cost:{g:3000,w:500,s:600},time:120,needs:'castle'},
 weap1:{name:'Weapons 1',cost:{g:180,w:70},time:60},
 weap2:{name:'Weapons 2',cost:{g:280,w:120},time:80,needs:'weap1'},
 weap3:{name:'Weapons 3',cost:{g:440,w:210,s:80},time:100,needs:'weap2',cit:true},
 weap4:{name:'Weapons 4',cost:{g:620,w:305,s:160},time:120,needs:'weap3',cit:true},
 weap5:{name:'Weapons 5',cost:{g:900,w:420,s:260},time:140,needs:'weap4',cas:true},
 arm1:{name:'Armor 1',cost:{g:180,w:70},time:60},
 arm2:{name:'Armor 2',cost:{g:280,w:120},time:80,needs:'arm1'},
 arm3:{name:'Armor 3',cost:{g:440,w:210,s:80},time:100,needs:'arm2',cit:true},
 arm4:{name:'Armor 4',cost:{g:620,w:305,s:160},time:120,needs:'arm3',cit:true},
 arm5:{name:'Armor 5',cost:{g:900,w:420,s:260},time:140,needs:'arm4',cas:true},
 bastion:{name:'Bastion',cost:{g:150,w:80,s:120},time:60,cit:true},
 tourney:{name:'Hold a Tourney',cost:{g:300},time:15},
 /* peace upgrades that replaced buildings (Shane, Nov 27: fewer buildings, more upgrades) */
 flour:{name:'Flour Mill',cost:{g:320,w:160},time:40},stores:{name:'Grain Stores',cost:{g:260,w:120,s:60},time:35},guilds:{name:'Craft Guilds',cost:{g:600,w:240,s:120},time:50},taxmen:{name:'Royal Tax Collectors',cost:{g:1000,w:300,s:200},time:45},
 festival:{name:'Harvest Festival',cost:{g:700,w:250},time:60},
 mexp1:{name:'Spice Row',cost:{g:500,w:200,s:80},time:40},mexp2:{name:'Trade Hall',cost:{g:1000,w:300,s:200},time:60},/* peacetime expansions: more trade, more taxes */
 texp1:{name:'Guest Rooms',cost:{g:400,w:200},time:35},texp2:{name:'Coaching Inn',cost:{g:800,w:300,s:150},time:55},
 balloon:{name:'Weather Balloon',cost:{g:300,w:150},time:60},
 masonry:{name:'Masonry',cost:{g:320,w:175},time:40}
};
const B={
 keep:{name:'Keep',w:3,h:3,hp:1400,armor:5,cost:{g:400,w:200},time:60,sight:8,supply:6,trains:['worker'],desc:'Trains laborers. Gold and timber are delivered here.'},
 farm:{name:'Farm',w:2,h:2,hp:320,armor:2,cost:{g:80,w:30},time:18,sight:4,supply:5,desc:'Feeds 5 more troops.'},
 barracks:{name:'Barracks',w:3,h:3,hp:760,armor:4,cost:{g:160,w:65},time:32,sight:5,trains:['spear','archer'],desc:'Trains infantry and archers. Better gear comes from the Forge.'},
 stable:{name:'Stable',w:3,h:3,hp:640,armor:4,cost:{g:150,w:95},time:32,sight:5,trains:['knight'],req:'barracks',desc:'Trains cavalry.'},
 tower:{name:'Watchtower',w:2,h:2,hp:420,armor:5,cost:{g:140,w:100},time:28,sight:8,range:200,dmg:9,cd:1.4,archers:3,desc:'A timber lookout with a lantern under its roof. The watchman’s bow keeps wolves, bears and night creatures away from the homes nearby.'},
 forge:{name:'Forge',w:2,h:2,hp:520,armor:4,cost:{g:120,w:80},time:26,sight:4,req:'barracks',desc:'Researches weapons and armor for all troops.'},
 workshop:{name:'Siege Workshop',w:3,h:3,hp:820,armor:4,cost:{g:300,w:200,s:100},time:40,sight:5,trains:['catapult','ram','wagon'],req:'barracks',desc:'Builds catapults, battering rams and archer wagons.'},
 roost:{name:'Dragon Roost',w:3,h:3,hp:1100,armor:6,cost:{g:600,w:400},time:50,sight:7,trains:['dragon'],req:'barracks',desc:'Dragons come from the frozen far north. For each one, a rider flies north to steal an egg from the high nests and brings it home to hatch here.'},
 chapel:{name:'Chapel',w:2,h:2,hp:480,armor:3,cost:{g:180,w:90},time:30,sight:5,trains:['cleric'],req:'barracks',desc:'Trains Clerics, who slowly mend wounded troops. Only 3 Clerics allowed at a time, however many Chapels thou hast.'},
 cabin:{name:'Cabin',w:2,h:2,hp:300,armor:2,cost:{g:0,w:0},time:22,sight:4,desc:'A retired soldier\'s home, with a fire pit out front.'},
 lodge:{name:'Giant\'s Lodge',w:6,h:5,hp:1500,armor:6,cost:{g:0,w:0},time:28,sight:4,desc:'A retired Colossus built this lodge with his own hands, tree by tree.'},
 paddock:{name:'Paddock',w:2,h:2,hp:100,armor:0,cost:{g:0,w:0},time:12,sight:2,desc:'A settler\'s fenced pen, built from wood he chopped himself. His horse grazes here while he works on foot.'},
 plot:{name:'Garden Plot',w:2,h:2,hp:120,armor:0,cost:{g:0,w:0},time:14,sight:2,desc:'A settler\'s little farm. The kingdom takes a share of its harvest.'},
 tavern:{name:'Tavern',w:3,h:3,hp:700,armor:3,cost:{g:800,w:300},time:45,sight:5,legacy:1,desc:'Where the people blow off steam. It sees no trade and costs the crown to run, but the people love it. Build more across the realm: each one far from the others cheers them more.'},
 garden:{name:'Royal Garden',w:4,h:4,hp:700,armor:2,cost:{g:0,w:0},time:35,sight:4,desc:'Flower beds, clipped hedges and a fountain, raised at thy spouse\u2019s wish.'},
 market:{name:'Marketplace',w:3,h:3,hp:900,armor:3,cost:{g:500,w:200,s:50},time:45,sight:6,legacy:1,desc:'The farmers sell what they grow beyond their own table, and townsfolk spend their coin at the stalls. The crown takes a cut: the bigger the town, the more it earns. A growing town soon asks for one.'},
 old:{name:'Old Place',w:3,h:3,hp:900,armor:6,cost:{g:0,w:0},time:30,sight:7,desc:'A home of its own.'},/* a restored Old Place: a second town center for deliveries (Shane, Dec 28) */
 healer:{name:'Healer’s Hut',w:2,h:2,hp:360,armor:2,cost:{g:90,w:120},time:30,sight:4,desc:'An old woman, her herbs and her pots. The sick come here and walk out well, and fever spreads half as fast.'},
 hlodge:{name:'Hunter’s Lodge',w:2,h:2,hp:400,armor:2,cost:{g:60,w:140},time:30,sight:6,desc:'A hunter brings deer home to the stores.'},
 granary:{name:'Granary',w:2,h:2,hp:500,armor:3,cost:{g:80,w:160},time:30,sight:3,legacy:1,reign:1,desc:'A round stone storehouse for grain. Bread in the larders keeps the farmers calm.'},
 mill:{name:'Flour Mill',w:2,h:2,hp:420,armor:3,cost:{g:220,w:240,s:80},time:34,sight:4,legacy:1,desc:'A windmill among the farms grinds the settlers’ grain into flour, which sells for more than grain: the field tax brings in a quarter more. Build it near the settlers’ fields.'},
 guild:{name:'Guildhall',w:3,h:3,hp:800,armor:4,cost:{g:600,w:240,s:120},time:45,sight:5,legacy:1,reign:1,desc:'The craftsmen’s guilds meet and trade here: 60 gold a minute in crafts, taxed with the market.'},
 alms:{name:'Almshouse',w:2,h:2,hp:400,armor:3,cost:{g:300,w:120},time:30,sight:3,legacy:1,reign:1,desc:'The crown feeds and shelters the poor here. The townsfolk love it; it costs 30 gold a minute to run.'},
 tilt:{name:'Arena',w:4,h:3,hp:700,armor:3,cost:{g:700,w:300},time:45,sight:5,legacy:1,reign:1,desc:'A stone arena with stands and banners. The people love their games, and when thou holdest a tourney here the whole realm cheers.'},
 taxhouse:{name:'Tax House',w:3,h:3,hp:900,armor:4,cost:{g:200,w:100,s:0},time:30,sight:5,legacy:1,desc:'Thy settlers pay their field tax here: without a Tax House, they pay nothing. Set the tax here, Light, Fair or Heavy. Later the Royal Tax Collectors work from it.'},
 dungeon:{name:'Dungeon',w:3,h:2,hp:1100,armor:6,cost:{g:1500,w:200,s:500},time:45,sight:4,legacy:1,reign:1,greed:1,desc:'The king’s own. Fewer riots, and an uprising takes twice as long to boil over. The people fear it.'},
 hunt:{name:'Royal Hunting Grounds',w:8,h:8,hp:1400,armor:3,cost:{g:900,w:300},time:70,sight:7,legacy:1,reign:1,greed:1,desc:'The king’s own. Goes anywhere on land and clears what lies beneath. Nobles bring 90 gold a minute.'},
 toll:{name:'Toll Gate',w:2,h:2,hp:450,armor:4,cost:{g:300,w:100,s:50},time:20,sight:4,reign:1,greed:1,desc:'Every cart through it pays the crown, up to 30 gold a minute. Wall in the town so the only road in runs through the gate, or most carts go round it. People walk straight through.'},
 ruin:{name:'Ruins of War',w:2,h:2,hp:300,armor:2,cost:{g:0,w:0},time:1,sight:2,noBuild:1,desc:'A burnt-out shell from the war. Tap Clear: thy laborers haul it away and salvage timber and stone.'},
 school:{name:'Schoolhouse',w:3,h:2,hp:600,armor:3,cost:{g:250,w:150,s:50},time:30,sight:4,legacy:1,desc:'The settlers’ children learn their letters here. Mothers walk them over in the morning and fetch them home in the afternoon: give them roads to walk on. The people love it.'},
 well:{name:'Well',w:2,h:2,hp:320,armor:3,cost:{g:120,w:40,s:40},time:16,sight:3,legacy:1,desc:'A stone well with a little roof and a bucket. The townsfolk gather here, and like their ruler a little more for it.'},
 sages:{name:'House of Learning',w:2,h:2,hp:700,armor:3,cost:{g:600,w:200,s:150},time:50,sight:7,legacy:1,citB:1,desc:'Scholars and physicians study here. Its physicians cure the sick for certain when a petition asks for one, and its scholars can send up a weather balloon to warn of storms. Needs a Citadel.'},
 statue:{name:'Statue of the Ruler',w:2,h:2,hp:900,armor:6,cost:{g:2000,w:150,s:200},time:50,sight:4,legacy:1,desc:'Thy likeness in stone, for all of Ashvale to remember.'},
 bridge:{name:'Bridge',w:1,h:1,hp:1,armor:0,cost:{g:0,w:20,s:0},time:1,sight:1,line:1,desc:'A wooden bridge over a river: straight across, up to 5 tiles of water, with solid land at both ends. Drag from bank to bank. Needs the Citadel.'},
 road:{name:'Cobbled Road',w:1,h:1,hp:1,armor:0,cost:{g:0,w:0,s:5},time:1,sight:1,line:1,desc:'Everyone travels faster on cobbles, laborers and settlers most of all. Drag along the ground to lay it.'},
 flowers:{name:'Flower Bed',w:1,h:1,hp:40,armor:0,cost:{g:5,w:5},time:4,sight:2,legacy:1,desc:'A bed of bright flowers. Cheap and cheerful: each one lifts the people a little.'},
 board:{name:'Notice Board',w:1,h:1,hp:120,armor:1,cost:{g:0,w:20},time:8,sight:3,desc:'Stands by the Town Center, where every family comes first. While its sign says Hiring, each new family’s eldest son signs on for a fixed wage.'},/* Ashvale (Dec 20) */
 pen:{name:'Livestock Pen',w:3,h:3,hp:300,armor:1,cost:{g:120,w:60},time:25,sight:3,desc:'Up to six beasts, any mix. A laborer tends it. A torch nearby keeps wolves off.'},
 ditch:{name:'Ditch',w:1,h:1,hp:1,armor:0,cost:{g:4,w:0},time:1,sight:1,desc:'Leads river water to the wheat. Nobody can cross it without a road or a bridge over it.'},/* Ashvale (Dec 21) */
 field:{name:'Wheat Field',w:1,h:1,hp:1,armor:0,cost:{g:6,w:0},time:1,sight:1,desc:'The crown’s wheat, sown tile by tile. Every four tiles of ripe wheat feed one of the crown’s men.'},/* Ashvale (Dec 21) */
 campsite:{name:'Camp',w:3,h:3,hp:1,time:1,cost:{g:0,w:0,s:0},desc:'Drag the camp where thou want it.'},
 graveyard:{name:'Graveyard',w:4,h:4,hp:1,armor:0,cost:{g:0,w:0},time:0,sight:0,desc:'Where our dead are laid to rest.'},
 icehole:{name:'Fishing Hole',w:1,h:1,hp:1,armor:0,cost:{g:0,w:0},time:0,sight:0,desc:'A hole in the ice. Winter only.'},
 torch:{name:'Torch',w:1,h:1,hp:120,armor:1,cost:{g:0,w:20},time:6,sight:7,light:4,desc:'Lights the dark and keeps watch: clears the fog around it and lets you see far at night. Night creatures shun its light.'},
 wall:{name:'Palisade',w:1,h:1,hp:220,armor:3,cost:{g:0,w:15},time:5,sight:2,desc:'A timber palisade. Wolves, bears and night creatures can’t get through it: wall in the homes and fields to keep them safe.'}
};
for(const k in B)B[k].time=Math.round(B[k].time*1.25);// buildings take a bit longer to raise
const ATK_K=1.6;// troops strike this much more often, each blow this much lighter (same damage over time, armour included): busier fights
for(const k in U)if(!U[k].siege&&!U[k].bOnly&&U[k].cd)U[k].cd=Math.round(U[k].cd*1.8/ATK_K*100)/100;// swings and shots come 1.8x slower: fights last longer when armies meet
const BUILDS=['board','field','pen','ditch','farm','barracks','stable','tower','torch','wall','road','bridge','forge','chapel','workshop','keep','roost','tavern','market','statue','sages','well','school','flowers','granary','mill','guild','alms','tilt','taxhouse','dungeon','hunt','toll','hlodge','healer','cabin'];// the last three are legacy builds, only offered in peace after victory
const DIFFS={
 easy:{pushAt:1200,pushGap:300,pushMin:18,label:'Recruit',popCap:80,scout0:160,sGap:110,sGrow:420,sMax:2,dragons:1,forgeAt:560,citAt:900,mult:.75,workers:8,arch:.3,stableAt:620,towerAt:420,towers:1,bar2:99999,firstWave:400,wave0:4,grow:2,gap:160},
 normal:{pushAt:960,pushGap:270,pushMin:22,label:'Veteran',popCap:80,scout0:105,sGap:85,sGrow:300,sMax:4,dragons:2,forgeAt:380,citAt:660,mult:1,workers:11,arch:.4,stableAt:420,towerAt:300,towers:1,bar2:620,firstWave:270,wave0:6,grow:2,gap:105},
 hard:{pushAt:780,pushGap:240,pushMin:26,label:'Legend',popCap:80,scout0:70,sGap:65,sGrow:220,sMax:5,dragons:3,forgeAt:270,citAt:520,mult:1.15,workers:13,arch:.45,stableAt:300,towerAt:230,towers:2,bar2:380,firstWave:230,wave0:7,grow:2,gap:100}
};
const FDEF={hg:{id:'hg',name:'Highguard',c:'#4a8be0',c2:'#2b5ca6',lt:'#b4d0f5',mm:'#5fa0ff'},hd:{id:'hd',name:'Ashen Horde',c:'#cf4b3c',c2:'#8c2a20',lt:'#f2aaa0',mm:'#ff5a48'}};
const TEAM=[FDEF.hg,FDEF.hd,{id:'wild',name:'Elder Dragon',c:'#b8863e',c2:'#6e4a1c',lt:'#ecd09a',mm:'#e0a24a'}];
let FAC=['hg','hd'];
// second colours, used when both players pick the same side
const ALT={hg:{id:'hg',name:'Highguard',c:'#4fae5a',c2:'#2f7a3a',lt:'#bfe6c4',mm:'#6fdc7a'},hd:{id:'hd',name:'Ashen Horde',c:'#9b5bd6',c2:'#6a3a9c',lt:'#dcc3f2',mm:'#b77cff'}};
function setFactions(p,p2){FAC=p2?[p,p2]:p==='hd'?['hd','hg']:['hg','hd'];TEAM[0]=FDEF[FAC[0]];TEAM[1]=FAC[1]===FAC[0]?ALT[FAC[1]]:FDEF[FAC[1]]}
/* ---------- kingdoms ----------
   Teams 0 (you) and 1 (main opponent) always exist; extra bot camps are teams 3 and 4 (2 is the Elder Dragon).
   ALLY[t] is the alliance a kingdom belongs to; kingdoms in the same alliance never fight. */
const PAL={hg:[FDEF.hg,ALT.hg,{id:'hg',name:'Highguard',c:'#2fa9a6',c2:'#1d726f',lt:'#b3e6e4',mm:'#47d6d2'}],
 hd:[FDEF.hd,ALT.hd,{id:'hd',name:'Ashen Horde',c:'#df8a2c',c2:'#9c5814',lt:'#f6d0a2',mm:'#ffa94a'}]};
let KINGS=[0,1],ALLY=[0,1,-1,-1,-1];
function setKingdoms(bots,ffa){// bots: [{side,ally}] for teams 3,4 ; team 1 is always an enemy
 KINGS=[0,1];ALLY=[0,1,-1,-1,-1];let g=1;
 (bots||[]).slice(0,2).forEach((b,i)=>{const t=3+i;KINGS.push(t);FAC[t]=b.side==='hd'?'hd':'hg';ALLY[t]=b.ally?0:(ffa?++g+1:1)});
 if(ffa)ALLY[1]=1;
 const used=new Set();for(const t of KINGS){const f=FAC[t];let pal=t===0?FDEF[f]:(PAL[f].find(p=>!used.has(p.c))||[...PAL.hg,...PAL.hd].find(p=>!used.has(p.c)));
  if(t===1&&KINGS.length===2)pal=FAC[1]===FAC[0]?ALT[FAC[1]]:FDEF[FAC[1]];
  TEAM[t]={...pal,id:f,name:f==='hd'?'Ashen Horde':'Highguard'};used.add(TEAM[t].c)}}
/* allies mode: the two players share alliance 0, the computer kingdoms fight together as alliance 1 */
function setAllies(){ALLY[0]=0;ALLY[1]=0;for(const t of KINGS)if(t>2)ALLY[t]=1}
const hostile=(a,b)=>a!==b&&a>=0&&b>=0&&(a===2||b===2||ALLY[a]!==ALLY[b]);
// a kingdom stands while it has a real building or a soldier; walls and torches left standing don't count
const benignB=e=>e.type==='wall'||e.type==='torch';
// a kingdom stands while it has a real building (walls and torches don't count). Units don't keep an enemy alive, so one
// stray dragon in the fog can't drag a won battle on: when its last building falls, the rest of it gives up. The solo
// player is the exception: their army alone still counts (a mission can start with no buildings, just a company of troops).
const kingAlive=t=>ents.some(e=>!e.dead&&e.team===t&&((e.cat==='b'&&!benignB(e))||(t===0&&!PVP&&e.cat==='u'&&e.type!=='worker')));
const isHorde=t=>t>=0&&FAC[t]==='hd';
/* Horde beasts that squeal: Boar Riders, Tusk Lords and the boar-drawn Hunter Cart */const isHog=u=>!!u&&FAC[u.team]==='hd'&&(u.type==='knight'||u.type==='champion'||u.type==='wagon');
const HN={guard:['Enforcer','Enforcers'],cleric:['Shaman','Shamans'],giant:['Mountain Brute','Mountain Brutes'],catapult:['Bonehurler','Bonehurlers'],ram:['Skull Ram','Skull Rams'],wagon:['Hunter Cart','Hunter Carts'],wyrm:['Elder Dragon','Elder Dragons'],worker:['Drudge','Drudges'],spear:['Brute','Brutes'],archer:['Hunter','Hunters'],knight:['Boar Rider','Boar Riders'],warden:['Ironhide','Ironhides'],ranger:['Stalker','Stalkers'],champion:['Tusk Lord','Tusk Lords'],dragon:['Dragon','Dragons']};
const HORSE_G=45; // a settler's own savings buy his horse (a few minutes of his first field)
let TAXF=1;/* the field-tax rate in the Long Reign (1 = fair) */
const PLOT_TAX=5,CABIN_REBUILD=4;// loads of firewood a settler chops to raise a new cabin // gold a minute each settler field pays the kingdom
const HB={bridge:'Log Bridge',garden:'Chieftain\'s Garden',lodge:'Brute\'s Den',road:'Trail',tavern:'Grog Den',market:'Bazaar',statue:'Warlord Idol',sages:'Seer’s Hut',well:'Watering Hole',granary:'Grain Pit',mill:'Grinding Wheel',guild:'Trade Hall',alms:'Feeding Hut',tilt:'Fighting Ring',taxhouse:'Tribute Hut',dungeon:'Bone Pit',hunt:'Warlord’s Hunting Grounds',toll:'Tribute Gate',cabin:'Hut',paddock:'Boar Pen',plot:'Root Patch',chapel:'Spirit Totem',workshop:'Siege Pit',keep:'Bonehall',farm:'Root Farm',barracks:'Fighting Pit',stable:'Boar Pen',tower:'Spike Tower',forge:'Bloodforge',roost:'Dragon Roost',wall:'Palisade',torch:'Brazier'};
const uName=(t,team)=>isHorde(team)?HN[t][0]:U[t].name;
const uPl=(t,team)=>isHorde(team)?HN[t][1]:U[t].pl;
const bName=(t,team)=>t==='keep'&&team===0&&hallLv(0)<3?HALL_NM[hallLv(0)]:t==='road'?(isHorde(team)?'Stone Trail':'Cobbled Road'):isHorde(team)?HB[t]:B[t].name;
const HBD={well:'A dug watering hole ringed with stones and skulls. The clans gather here, and grumble a little less.',sages:'Old seers read the bones and the winds here. Research a weather balloon to see storms coming. Needs a Dread Fortress.',lodge:'A retired Mountain Brute raised this den with his own hands, tree by tree.',road:'Packed stone trail. Warriors and drudges travel faster on it. Drag along the ground to lay it.',tavern:'Wanderers come from afar to drink and spend their coin.',market:'Traders haggle over spoils and pay the warlord his cut.',statue:'Thy likeness carved tall, for all the clans to remember.',workshop:'Builds bonehurlers, skull rams and war carts.',keep:'Trains drudges. Gold and timber are delivered here.',barracks:'Trains infantry and hunters. Elite troops need a Stronghold.',stable:'Trains boar riders. Tusk Lords need a Stronghold.',wall:'Blocks enemy troops. Turns to stone when you raise a Stronghold.'};
const HALL_D=['Where the travellers set down the wagon and lit the first fire. Timber, gold and stone are brought here. Hire laborers from thy settlers here and set their wages. Raise it into a Hut to grow.','A first roof over thy head, of woven wattle and straw. Hire laborers here from thy settlers, and set their wages. Opens the Marketplace, Granary and Flour Mill. Everything gathered is brought here.','A long timber hall where thy people eat and sleep together. Hire laborers, set their wages and train guards here. Opens the Tavern and Schoolhouse. Everything gathered is brought here.'];
const bDesc=(t,team)=>t==='mill'&&team===0&&typeof HK!=='undefined'&&HK.millDesc&&HK.fresh&&HK.fresh()?HK.millDesc():t==='hlodge'&&team===0&&typeof HK!=='undefined'&&HK.hlodgeDesc?HK.hlodgeDesc():t==='pen'&&team===0&&typeof HK!=='undefined'&&HK.penDesc?HK.penDesc():t==='keep'&&team===0&&hallLv(0)<3?HALL_D[hallLv(0)]:t==='farm'&&typeof LP==='function'&&LP().farm?'Feeds '+LP().farm+' more troops. The ash makes poor soil.':(isHorde(team)&&HBD[t])||B[t].desc;
const rsName=(id,team)=>isHorde(team)?({citadel:'Stronghold',castle:'Dread Fortress',bastion:'Bonewatch',festival:'Harvest Feast',palace:'Golden Warhall'}[id]||RS[id].name):RS[id].name;

/* ---------- hooks: the phone and the server each fill these in ---------- */
const HK={kingFell(){},note(){},noteSeen(){},sfx(){},sfxAt(){},attacked(){},trained(){},mineEmpty(){},spotted(){},tile(){},fx(){},decal(){},changed(){},mapSize(){},wyrmLast(){return null},wyrmSave(){}};
function note(t,m,al){HK.note(t,m,al)}
// settlers, retired giants and dragons and soldiers marching home to disband act on their own: their troubles aren't the player's to hear about
const selfRun=u=>!!(u&&(u.settler||u.muster||u.retire||u.lair));
const fmtTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
/* ---------- random ---------- */
let seed=1,seedBase=1,seedPhase=0;
function rng(){seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function hash(x,y){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(seedBase,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function makeNoise(cell){const gw=Math.ceil(MW/cell)+2,gh=Math.ceil(MH/cell)+2,g=new Float32Array(gw*gh);for(let i=0;i<g.length;i++)g[i]=rng();
 return(x,y)=>{const fx=x/cell,fy=y/cell,ix=Math.floor(fx),iy=Math.floor(fy),ax=fx-ix,ay=fy-iy,sx=ax*ax*(3-2*ax),sy=ay*ay*(3-2*ay);
  const a=g[iy*gw+ix],b=g[iy*gw+ix+1],c=g[(iy+1)*gw+ix],d=g[(iy+1)*gw+ix+1];return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- state ---------- */
let terrain,treeWood,occ,vis,explored,deco;
let ents=[],byId=new Map(),nextId=1,R,projs=[],gameTime=0;
let diff='normal',cfg=DIFFS.normal,ai,stats,stats1,AIOFF=false,PVP=false,COOP=false,QUAD=false,STQ=null,BOON=false,DN=true;/* QUAD: four people, two against two (teams 0 and 1 against 3 and 4); STQ: each one's battle tally *//* COOP: two people on one side (teams 0 and 1, allied) against computer kingdoms 3 and 4 */
/* ---------- day and night ----------
   A day lasts 6 minutes and a night 3, with half-minute dusks and dawns; battles start in the morning.
   At night troops see less (buildings and torches are lit and keep their full sight). It always runs. */
const DAY_LEN=360,NIGHT_LEN=180,CYCLE=DAY_LEN+NIGHT_LEN,TWI=30;
function nightK(t){if(!DN)return 0;const p=(t==null?gameTime:t)%CYCLE;
 if(p<DAY_LEN-TWI)return 0;if(p<DAY_LEN)return(p-(DAY_LEN-TWI))/TWI;if(p<CYCLE-TWI)return 1;return 1-(p-(CYCLE-TWI))/TWI}
const dayFrac=t=>Math.min(1,((t==null?gameTime:t)%CYCLE)/DAY_LEN);// 0 sunrise .. 1 sunset
const fogK=()=>typeof RAIN!=='undefined'&&RAIN.on&&RAIN.fog?[1,.8,.6,.45][RAIN.fogL||2]:1;// Thornwood's fog comes in two thicknesses: light (most often) and thick
function sightOf(e){if(e.cat==='u')return U[e.type].sight*(e.lamp?1.35:1-.4*nightK())*fogK();/* a man with a lantern sees farther, most of all at night */return (B[e.type].sight+e.w/2)*(fogK()<1?.5+fogK()*.5:1)}// BOON: Medal of Honor replay, player builds and trains twice as fast
function newTech(){return{citadel:false,castle:false,weap:0,arm:0,masonry:false}}
/* Peacetime's fresh start: the home base grows with the ruler, campfire (0), Longhouse (1), Manor Hall (2), Keep (3). A save without it is a Keep already (Shane, Dec 19) */
const HALL_GATE=['granary',null,null]/* Dec 26: no Tax House or Toll Gate (no gold); only the Granary gates the Hut *//* Ashvale: Granary for the Hut, Tax House for the Longhouse, Toll Gate for the Keep (Shane, Dec 23) */;/* the Keep waits on a Granary now, not the Royal Hunting Grounds (Dec 22) */const HALL_NM=['Campfire','Hut','Longhouse','Keep'],HALL_UP=['longhouse','manor','keephall'],HALL_HP=[400,600,900,1400];/* Camp, Hut, Longhouse, Keep (Shane, Dec 20); the research ids stay as they were so saves keep working */
function hallLv(team){const t=tech[team],v=t&&t.hall;return v==null?3:v}
let tech=[newTech(),newTech(),newTech(),newTech(),newTech()],heroCD=[0,0,0,0,0],AIS={};let dang=new Uint8Array(N);
function setMapSize(w){MW=MH=w;N=w*w;dang=new Uint8Array(N);G=new Float32Array(N);CF=new Int32Array(N);ST=new Int32Array(N);CL=new Int32Array(N);HI=new Int32Array(N*8);HF=new Float32Array(N*8);stamp=0;ACAP=Math.max(ACAP_MIN,Math.round(N*.6));HK.mapSize()}

/* ---------- map ---------- */
const idx=(x,y)=>y*MW+x;
const inMap=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH;
/* gates in the walls (Shane, Dec 27): tile -> wall id. Ours walk through; while FOE is set (a beast or raider is moving) they count as wall */
const GT=new Map();let FOE=0,BT=0,BOATS=0;/* rowing boats (Shane, Dec 27): BOATS while the town has them and the water isn't frozen */
const wet=(x,y)=>{const i=y*MW+x;return terrain[i]===2&&!(deco[i]>=30&&deco[i]<=31)&&!(HK.isDitch&&HK.isDitch(i))},rower=e=>!!BOATS&&e.cat==='u'&&e.team===0&&!e.settler&&(e.type==='worker'||!!e.capt);
/* a man only takes a boat when he's told to: sent onto the water, sent to fish, already afloat, or sent somewhere there's no way to on foot (Shane, Dec 28) */
const rowNow=e=>rower(e)&&(!!e.bf||!!(e.order&&e.order.row)||wet(Math.max(0,Math.min(MW-1,Math.floor(e.x/T))),Math.max(0,Math.min(MH-1,Math.floor(e.y/T)))));
function onFoot(sx,sy,goal){const n=MW*MH,seen=new Uint8Array(n),Q=[sy*MW+sx];seen[Q[0]]=1;for(let h=0;h<Q.length;h++){const c=Q[h],x=c%MW,y=(c/MW)|0;if(goal(x,y))return true;for(let k=0;k<4;k++){const X=x+DIRS[k][0],Y=y+DIRS[k][1];if(!inMap(X,Y))continue;const j=Y*MW+X;if(!seen[j]&&walk(X,Y)){seen[j]=1;Q.push(j)}}}return false}
function walk(x,y){if(!inMap(x,y))return false;const i=y*MW+x;if(FOE&&GT.size&&GT.has(i))return false;if(BT&&terrain[i]===2&&occ[i]===0&&wet(x,y))return true;return (terrain[i]===0||terrain[i]===4||terrain[i]===6||terrain[i]===7||(terrain[i]===2&&deco[i]>=30&&deco[i]<=31))&&occ[i]===0&&!(HOT&&HOT[i])}
/* bridges: wooden, straight over at most 5 tiles of water, solid land at both ends; built by laborers like roads, once the Citadel stands (Shane, Nov 29) */
const isBridge=i=>terrain[i]===2&&deco[i]>=30&&deco[i]<=31,BRIDGE_MAX=5,BRIDGE_T=6;
const FLW=new Set();/* flower beds are walked around (Shane, Nov 27) */// HOT: next to open lava, too hot to walk
const tileOf=v=>Math.floor(v/T);
function genMap(){
 SYM4=false;FREE=false;const W=MW,n1=makeNoise(7),n2=makeNoise(3),n3=makeNoise(5),n4=makeNoise(10),n5=makeNoise(4);
 const treeT=.55+rng()*.08,rockT=.69+rng()*.06,pondT=.79+rng()*.05,rw=1.8+rng()*1.3,wa=.8+rng()*1.4,wf=.1+rng()*.15;
 deco.fill(0);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
  const i=idx(x,y);let t=0;const v=n1(x,y)*.72+n2(x,y)*.28;
  if(v>treeT)t=1;else if(n3(x,y)>rockT)t=3;
  if(n4(x,y)>pondT)t=2;
  const s=x+y,d=x-y,wig=Math.sin(s*wf+seedPhase)*wa*1.3+Math.sin(s*.07+1)*1.2;
  if(Math.abs(d+wig)<rw)t=2;
  terrain[i]=t;
  if(t===0){if(n5(x,y)>.72&&hash(x,y)<.55)deco[i]=1;else if(hash(x+7,y+3)<.03)deco[i]=4}
 }
 const clearC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){terrain[idx(x,y)]=0;if(deco[idx(x,y)]===4)deco[idx(x,y)]=0}};
 const forest=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-cx,y+.5-cy)<r*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=1;deco[idx(x,y)]=0}};
 const kx=7,ky=MH-13,kc=[kx+1.5,ky+1.5];
 for(let i=0;i<3;i++){const an=-Math.PI*.9+rng()*Math.PI*1.1,dd=9.5+rng()*2.5;forest(kc[0]+Math.cos(an)*dd,kc[1]+Math.sin(an)*dd,2.6+rng()*1.6)}
 forest(kc[0]-6,kc[1]+7,2.5);
 {const an=-Math.PI*.9+rng()*Math.PI*1.1,dd=10.5+rng()*2;const rx=kc[0]+Math.cos(an)*dd,ry=kc[1]+Math.sin(an)*dd;for(let y=Math.floor(ry-2);y<=ry+2;y++)for(let x=Math.floor(rx-2);x<=rx+2;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-rx,y+.5-ry)<1.9*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=3;deco[idx(x,y)]=0}}
 clearC(kx+3.5,ky+3,7.5);
 const fords=[W-1,Math.round(W*(1.17+rng()*.12)),Math.round(W*(1.5+rng()*.16))];
 const fordC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){const j=idx(x,y);terrain[j]=terrain[j]===2?4:0;if(terrain[j]===4)deco[j]=0}};
 for(const f of fords)fordC(f/2,f/2,3.6);
 const road=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),st=Math.ceil(L*2.2),amp=1.2+rng()*1.6,ph=rng()*6;
  for(let i=0;i<=st;i++){const t=i/st,w=Math.sin(t*Math.PI*2+ph)*amp*Math.sin(t*Math.PI),px=x0+(x1-x0)*t+w*.7,py=y0+(y1-y0)*t-w*.7,tx=Math.floor(px),ty=Math.floor(py);
   if(!inMap(tx,ty))continue;const j=idx(tx,ty);if(terrain[j]===2||terrain[j]===4)continue;terrain[j]=0;deco[j]=2}};
 const stream=()=>{const left=rng()<.5;let x=left?.5:W*(.3+rng()*.45),y=left?W*(.58+rng()*.32):MH-.5;const ph=rng()*6,amp=1.5+rng()*2;
  for(let i=0;i<180;i++){const dx=(W-1)/2-x,dy=(W-1)/2-y,L=Math.hypot(dx,dy);if(L<2)break;const ux=dx/L,uy=dy/L,w=Math.sin(i*.18+ph)*amp*.25;x+=(ux-uy*w)*.5;y+=(uy+ux*w)*.5;
   const tx=Math.floor(x),ty=Math.floor(y);if(!inMap(tx,ty)||ty<(W>>1))break;const j=idx(tx,ty);if(terrain[j]===2)break;if(Math.hypot(tx+.5-kc[0],ty+.5-kc[1])<9)continue;terrain[j]=4;deco[j]=0}};
 road(kc[0],kc[1],(W-1)/2,(W-1)/2);
 {const ns=rng()<.4?2:1;for(let i=0;i<ns;i++)stream()}
 const exps=[];const cnt=2+(rng()<.6?1:0);
 for(let tr=0;tr<600&&exps.length<cnt;tr++){
  const tx=2+Math.floor(rng()*(W-6)),ty=(W>>1)+1+Math.floor(rng()*((W>>1)-4));
  if(tx-ty>-8)continue;if(Math.hypot(tx+1-kc[0],ty+1-kc[1])<14)continue;
  if(exps.some(e=>Math.hypot(e[0]-tx,e[1]-ty)<11))continue;
  exps.push([tx,ty,Math.round((3500+rng()*1500)/100)*100]);clearC(tx+1,ty+1,3.6);
 }
 if(exps.length)road(kc[0],kc[1],exps[0][0]+1,exps[0][1]+1);
 for(let i=0,n=3+Math.floor(rng()*3);i<n;i++){
  for(let tr=0;tr<40;tr++){const tx=1+Math.floor(rng()*(W-3)),ty=(W>>1)+1+Math.floor(rng()*((W>>1)-3));
   if(Math.hypot(tx-kc[0],ty-kc[1])<10||terrain[idx(tx,ty)]!==0)continue;
   for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]])if(inMap(tx+dx,ty+dy)&&terrain[idx(tx+dx,ty+dy)]===0&&(dx+dy===0||rng()<.6))deco[idx(tx+dx,ty+dy)]=3;break}
 }
 clearC(kx+3.5,ky+3,7.5);
 for(let i=N>>1;i<N;i++){terrain[N-1-i]=terrain[i];deco[N-1-i]=deco[i]}
 const flip=rng()<.5;
 if(flip)for(let y=0;y<MH;y++)for(let x=0;x<MW>>1;x++){const p=idx(x,y),q=idx(MW-1-x,y);let tt=terrain[p];terrain[p]=terrain[q];terrain[q]=tt;tt=deco[p];deco[p]=deco[q];deco[q]=tt}
 const fx=(p,w)=>flip?[MW-p[0]-w,p[1]]:[p[0],p[1]];
 {const k=fx([kx,ky],3);openPaths(Math.floor(k[0]+1.5),Math.floor(k[1]+1.5))}
 for(let i=0;i<N;i++)treeWood[i]=terrain[i]===1?50:terrain[i]===3?60:0;
 return{keep:fx([kx,ky],3),mine:fx([kx+6,ky+4],2),exps:exps.map(e=>[...fx(e,2),e[2]])};
}

/* ---------- Ashvale's one land (Shane, Dec 20) ----------
   Every game rolls a new map of the same land, as big as the largest war map, patched with biomes the way Minecraft does it.
   Each biome has its own reason to go there: 0 meadow (open ground, the start), 1 forest (thick timber, the wolves' home),
   2 hills (quarries, and the only stone with gold veins), 3 wetland (ponds and bog, but farms there feed two more),
   4 highland (snow: slow going, but its stone is worth a third more). BIO is null on war maps and old saves. */
let BIO=null;const BIOME_NM=['Meadow','Forest','Hills','Wetland','Highland'];
const bioAt=(x,y)=>BIO&&inMap(x,y)?BIO[idx(x,y)]:0;
function genPeace(){
 SYM4=false;FREE=true;const W=MW;BIO=new Uint8Array(N);
 const ne=makeNoise(26),ne2=makeNoise(9),nm=makeNoise(22),nm2=makeNoise(8),n1=makeNoise(7),n2=makeNoise(3),n3=makeNoise(5),n4=makeNoise(10),n5=makeNoise(4),nj=makeNoise(2);
 const E=new Float32Array(N),M=new Float32Array(N);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=idx(x,y),j=(nj(x,y)-.5)*.06;E[i]=ne(x,y)*.8+ne2(x,y)*.2+j;M[i]=nm(x,y)*.8+nm2(x,y)*.2-j}
 // biome by share of the land, so every map has all five: the highest ground is highland, then hills; of the rest, the wettest is wetland, then forest
 const q=(a,f)=>{const s=Float32Array.from(a).sort();return s[Math.min(s.length-1,Math.floor(s.length*f))]};
 const LP=HK.landPick&&HK.landPick()||'',RV=LP==='river',FO=LP==='forest',HI=LP==='hills';/* the land he chose: by the river, in the forest, under the hills (Shane, Jan 1) */
 const eHi=Infinity,eHill=q(E,RV?.88:FO?.85:HI?.5:.72);/* all lowland now: no snowy highland, since winter comes with the seasons (Shane, Dec 22) */
 const low=[];for(let i=0;i<N;i++)if(E[i]<eHill)low.push(M[i]);low.sort((a,b)=>a-b);const mWet=low[Math.floor(low.length*(RV?.84:FO?.95:HI?.93:.84))],mFor=low[Math.floor(low.length*(RV?.66:FO?.36:HI?.64:.58))];
 for(let i=0;i<N;i++)BIO[i]=E[i]>=eHi?4:E[i]>=eHill?2:M[i]>=mWet?3:M[i]>=mFor?1:0;
 deco.fill(0);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=idx(x,y),b=BIO[i],v=n1(x,y)*.72+n2(x,y)*.28,r=n3(x,y),p=n4(x,y);let t=0;
  if(b===0){if(v>.73)t=1;else if(r>.82)t=3;if(p>.86)t=2}
  else if(b===1){if(v>(FO?.50:.47))t=1;/* glades in the woods: room to build (Shane, Jan 2) */else if(r>.86)t=3;if(p>.9)t=2}
  else if(b===2){if(r>.57)t=3;else if(v>.70)t=1}
  else if(b===3){if(p>.56)t=2;else if(p>.49)t=4;else if(v>.72)t=1}
  else{if(r>.56)t=3;else if(v>.62)t=1}
  terrain[i]=t;if(t===0&&b!==4){if(n5(x,y)>(b===0?.66:.76)&&hash(x,y)<.55)deco[i]=1;else if(hash(x+7,y+3)<.03)deco[i]=4}}
 // one winding river right across the land, with fords
 const c0=(W-1)/2,ra=rng()*Math.PI,nx=Math.cos(ra),ny=Math.sin(ra),roff=(rng()-.5)*W*.3,rw=(RV?2.6:HI?1.1:1.6)+rng()*.9,wa=.8+rng()*1.4,wf=.08+rng()*.1;
 const sd=(x,y)=>(x-c0)*nx+(y-c0)*ny-roff,al=(x,y)=>-(x-c0)*ny+(y-c0)*nx,wig=t=>Math.sin(t*wf+seedPhase)*wa*1.6+Math.sin(t*.05+1)*2;
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(Math.abs(sd(x,y)+wig(al(x,y)))<rw){const i=idx(x,y);terrain[i]=2;deco[i]=0}
 const clearC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){const j=idx(x,y);terrain[j]=0;if(deco[j]===4)deco[j]=0}};
 const fordC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){const j=idx(x,y);if(terrain[j]===2){terrain[j]=4;deco[j]=0}}};
 for(let k=0;k<5;k++){const t=(k-2)*W*.22+(rng()-.5)*8,o=roff-wig(t);fordC(c0+nx*o-ny*t,c0+ny*o+nx*t,3.4)}
 // the start: open meadow, well in from the edge, away from the high ground, with wood and stone within reach
 let best=null,bs=-1e9;
 for(let tr=0;tr<900;tr++){const x=25+((rng()*(W-53))|0),y=25+((rng()*(W-53))|0);let mead=0,hi=0,wet=0;/* room to look round on every side (Shane, Jan 1) */
  for(let dy=-7;dy<=7;dy+=2)for(let dx=-7;dx<=7;dx+=2){const b=BIO[idx(x+dx,y+dy)];if(b===0)mead++;else if(b===4)hi++;else if(b===3)wet++}
const ds=Math.abs(sd(x+1.5,y+1.5));let nr=0;if(LP)for(let a=0;a<16;a++)for(const q of [9,13,17]){const X=Math.round(x+Math.cos(a/16*TAU)*q),Y=Math.round(y+Math.sin(a/16*TAU)*q);if(inMap(X,Y)){const t=terrain[idx(X,Y)];nr+=FO?(t===1?1:0):HI?(t===3?1:0):t===2?1:0}}
const sc=mead*(LP?1:2)-hi*4-wet*2+(ds<7?-60:0)+(RV?nr*3-(ds>15?(ds-15)*4:0):FO?nr*3-(ds>26?(ds-26)*2:0):HI?nr*3-Math.abs(ds-19)*2.5:0)+rng()*3;if(sc>bs){bs=sc;best=[x,y]}}
 const [kx,ky]=best,kc=[kx+1.5,ky+1.5];
 const forest=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-cx,y+.5-cy)<r*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=1;deco[idx(x,y)]=0}};
 for(let i=0;i<3;i++){const an=rng()*TAU,dd=12+rng()*2.5;forest(kc[0]+Math.cos(an)*dd,kc[1]+Math.sin(an)*dd,2.4+rng()*1.4)}
 {const an=rng()*TAU,dd=12+rng()*2,rx=kc[0]+Math.cos(an)*dd,ry=kc[1]+Math.sin(an)*dd;for(let y=Math.floor(ry-2);y<=ry+2;y++)for(let x=Math.floor(rx-2);x<=rx+2;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-rx,y+.5-ry)<1.9*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=3;deco[idx(x,y)]=0}}
 clearC(kc[0]+1,kc[1]+1,10);for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++)if(Math.hypot(x,y)<10.5&&inMap(kx+x,ky+y))BIO[idx(kx+x,ky+y)]=0;/* the clearing is meadow */
 openPaths(Math.floor(kc[0]),Math.floor(kc[1]));
 for(let i=0;i<N;i++)treeWood[i]=terrain[i]===1?(BIO[i]===1?80:50):terrain[i]===3?(BIO[i]===2||BIO[i]===4?90:60):0;/* the deep forest's trees and the hills' rock hold more */
 return{peace:true,keep:[kx,ky]};
}
/* Four-corner map for 3-4 kingdoms: one corner quarter is generated, then copied by quarter turns,
   so every kingdom gets the same land. A cross-shaped river splits the quarters, with a ford on each
   arm and a big open crossing in the middle (where the Elder Dragon sleeps). Base = bottom-left. */
function genMap4(){
 FREE=false;const W=MW,H=W>>1,n1=makeNoise(7),n2=makeNoise(3),n3=makeNoise(5),n4=makeNoise(10),n5=makeNoise(4);
 const treeT=.55+rng()*.08,rockT=.69+rng()*.06,pondT=.8+rng()*.05,rw=1.7+rng()*.8;
 deco.fill(0);terrain.fill(0);
 const inQ=(x,y)=>x>=0&&x<H&&y>=H&&y<W;
 for(let y=H;y<W;y++)for(let x=0;x<H;x++){
  const i=idx(x,y);let t=0;const v=n1(x,y)*.72+n2(x,y)*.28;
  if(v>treeT)t=1;else if(n3(x,y)>rockT)t=3;
  if(n4(x,y)>pondT)t=2;
  const wy=Math.sin(x*.21+seedPhase)*.8,wx=Math.sin(y*.19+seedPhase*1.3)*.8;
  if(y-H<rw+wy||H-1-x<rw+wx)t=2;// the river arms along the quarter's inner edges
  terrain[i]=t;
  if(t===0){if(n5(x,y)>.72&&hash(x,y)<.55)deco[i]=1;else if(hash(x+7,y+3)<.03)deco[i]=4}
 }
 const clearC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inQ(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){terrain[idx(x,y)]=0;if(deco[idx(x,y)]===4)deco[idx(x,y)]=0}};
 const forest=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inQ(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-cx,y+.5-cy)<r*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=1;deco[idx(x,y)]=0}};
 const kx=7,ky=W-13,kc=[kx+1.5,ky+1.5];
 for(let i=0;i<3;i++){const an=-Math.PI*.9+rng()*Math.PI*1.1,dd=9.5+rng()*2.5;forest(kc[0]+Math.cos(an)*dd,kc[1]+Math.sin(an)*dd,2.6+rng()*1.6)}
 forest(kc[0]-6,kc[1]+7,2.5);
 {const an=-Math.PI*.9+rng()*Math.PI*1.1,dd=10.5+rng()*2;const rx=kc[0]+Math.cos(an)*dd,ry=kc[1]+Math.sin(an)*dd;for(let y=Math.floor(ry-2);y<=ry+2;y++)for(let x=Math.floor(rx-2);x<=rx+2;x++)if(inQ(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-rx,y+.5-ry)<1.9*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=3;deco[idx(x,y)]=0}}
 clearC(kx+3.5,ky+3,7.5);
 // fords: same distance from the centre on both arms, so neighbouring quarters line up
 const fd=Math.round(H*(.42+rng()*.2));
 const fordAt=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inQ(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){const j=idx(x,y);terrain[j]=terrain[j]===2?4:(terrain[j]===4?4:0);if(terrain[j]===4)deco[j]=0}};
 fordAt(H-fd,H+1,3.4);fordAt(H-1,H+fd,3.4);
 const road=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),st=Math.ceil(L*2.2),amp=1.2+rng()*1.6,ph=rng()*6;
  for(let i=0;i<=st;i++){const t=i/st,w=Math.sin(t*Math.PI*2+ph)*amp*Math.sin(t*Math.PI),px=x0+(x1-x0)*t+w*.7,py=y0+(y1-y0)*t-w*.7,tx=Math.floor(px),ty=Math.floor(py);
   if(!inQ(tx,ty))continue;const j=idx(tx,ty);if(terrain[j]===2||terrain[j]===4)continue;terrain[j]=0;deco[j]=2}};
 road(kc[0],kc[1],H-1,H);road(kc[0],kc[1],H-fd,H+2);road(kc[0],kc[1],H-2,H+fd);
 const exps=[];const cnt=3+(rng()<.6?1:0);
 for(let tr=0;tr<800&&exps.length<cnt;tr++){
  const tx=2+Math.floor(rng()*(H-6)),ty=H+3+Math.floor(rng()*(H-7));
  if(Math.hypot(tx+1-kc[0],ty+1-kc[1])<13)continue;if(tx>H-6||ty<H+5)continue;
  if(exps.some(e=>Math.hypot(e[0]-tx,e[1]-ty)<9))continue;
  exps.push([tx,ty,Math.round((5500+rng()*2000)/100)*100]);clearC(tx+1,ty+1,3.6);
 }
 if(exps.length)road(kc[0],kc[1],exps[0][0]+1,exps[0][1]+1);
 for(let i=0,n=3+Math.floor(rng()*3);i<n;i++){
  for(let tr=0;tr<40;tr++){const tx=1+Math.floor(rng()*(H-4)),ty=H+3+Math.floor(rng()*(H-5));
   if(Math.hypot(tx-kc[0],ty-kc[1])<10||terrain[idx(tx,ty)]!==0)continue;
   for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]])if(inQ(tx+dx,ty+dy)&&terrain[idx(tx+dx,ty+dy)]===0&&(dx+dy===0||rng()<.6))deco[idx(tx+dx,ty+dy)]=3;break}
 }
 clearC(kx+3.5,ky+3,7.5);
 // the middle: a wide dry crossing joining all four quarters
 for(let y=H;y<W;y++)for(let x=0;x<H;x++){const d=Math.hypot(x+.5-H,y+.5-H);if(d<8.5){const j=idx(x,y);terrain[j]=0;deco[j]=0}}
 // copy the quarter around by quarter turns
 for(let y=H;y<W;y++)for(let x=0;x<H;x++){let i=idx(x,y);const t=terrain[i],d=deco[i];for(let k=0;k<3;k++){i=rotI(i);terrain[i]=t;deco[i]=d}}
 SYM4=true;openPaths(Math.floor(kc[0]),Math.floor(kc[1]));
 for(let i=0;i<N;i++)treeWood[i]=terrain[i]===1?50:terrain[i]===3?60:0;
 return{keep:[kx,ky],mine:[kx+6,ky+4],exps:exps.map(e=>[e[0],e[1],e[2]]),mid:[H-6,H+4]};
}

/* Make sure every open area can be walked to from the start, and that no forest
   or rock wall forces a huge detour. Cuts 2-wide trails through the cheapest
   trees/rock (never the main river, which has fords). Mirrored so both sides stay fair. */
let SYM4=false,CLASSIC=false,FREE=false;
/* free battles: the whole map is rolled at once, no mirror and no corners. Fairness comes from the gold instead:
   every kingdom gets the same home mine and the same set of nearby mines (same count, same amounts), plus woods and stone close by. */
function genFree(nK){
 SYM4=false;FREE=true;const W=MW,n1=makeNoise(7),n2=makeNoise(3),n3=makeNoise(5),n4=makeNoise(10),n5=makeNoise(4);
 const treeT=.55+rng()*.08,rockT=.69+rng()*.06,pondT=.79+rng()*.05,rw=1.8+rng()*1.3,wa=.8+rng()*1.4,wf=.1+rng()*.15;
 const river=nK===2||rng()<.5,ra=rng()*Math.PI,nx=Math.cos(ra),ny=Math.sin(ra),roff=(rng()-.5)*W*.14,c0=(W-1)/2;
 const sd=(x,y)=>(x-c0)*nx+(y-c0)*ny-roff,al=(x,y)=>-(x-c0)*ny+(y-c0)*nx,wig=t=>Math.sin(t*wf+seedPhase)*wa*1.3+Math.sin(t*.07+1)*1.2;
 deco.fill(0);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=idx(x,y);let t=0;const v=n1(x,y)*.72+n2(x,y)*.28;
  if(v>treeT)t=1;else if(n3(x,y)>rockT)t=3;if(n4(x,y)>pondT)t=2;
  if(river&&Math.abs(sd(x,y)+wig(al(x,y)))<rw)t=2;
  terrain[i]=t;if(t===0){if(n5(x,y)>.72&&hash(x,y)<.55)deco[i]=1;else if(hash(x+7,y+3)<.03)deco[i]=4}}
 const clearC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){terrain[idx(x,y)]=0;if(deco[idx(x,y)]===4)deco[idx(x,y)]=0}};
 const forest=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-cx,y+.5-cy)<r*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=1;deco[idx(x,y)]=0}};
 const fordC=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inMap(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<r){const j=idx(x,y);terrain[j]=terrain[j]===2?4:0;if(terrain[j]===4)deco[j]=0}};
 const road=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),st=Math.ceil(L*2.2),amp=1.2+rng()*1.6,ph=rng()*6;
  for(let i=0;i<=st;i++){const t=i/st,w=Math.sin(t*Math.PI*2+ph)*amp*Math.sin(t*Math.PI),px=x0+(x1-x0)*t+w*.7,py=y0+(y1-y0)*t-w*.7,tx=Math.floor(px),ty=Math.floor(py);
   if(!inMap(tx,ty))continue;const j=idx(tx,ty);if(terrain[j]===2||terrain[j]===4)continue;terrain[j]=0;deco[j]=2}};
 // keeps: random spots, well apart (and on both banks when two kingdoms share a river)
 const mg=9,ks=[];let minD=nK===2?W*.56:W*.44;
 for(let tries=0;ks.length<nK;tries++){if(tries>3000)return null;if(tries%600===599){minD*=.93;ks.length=0}
  const x=mg+Math.floor(rng()*(W-2*mg-3)),y=mg+Math.floor(rng()*(W-2*mg-3)),cx=x+1.5,cy=y+1.5,s0=sd(cx,cy);
  if(river&&Math.abs(s0)<(nK===2?11:7))continue;if(river&&nK===2&&ks.length&&Math.sign(s0)===Math.sign(sd(ks[0][0]+1.5,ks[0][1]+1.5)))continue;
  if(ks.some(k=>Math.hypot(k[0]-x,k[1]-y)<minD))continue;ks.push([x,y])}
 const kc=ks.map(k=>[k[0]+1.5,k[1]+1.5]);
 for(const [cx,cy] of kc){for(let i=0;i<3;i++){const an=rng()*TAU,dd=9.5+rng()*2.5;forest(cx+Math.cos(an)*dd,cy+Math.sin(an)*dd,2.6+rng()*1.6)}
  {const an=rng()*TAU,dd=10.5+rng()*2;const rx=cx+Math.cos(an)*dd,ry=cy+Math.sin(an)*dd;for(let y=Math.floor(ry-2);y<=ry+2;y++)for(let x=Math.floor(rx-2);x<=rx+2;x++)if(inMap(x,y)&&terrain[idx(x,y)]!==2&&Math.hypot(x+.5-rx,y+.5-ry)<1.9*(.8+hash(x,y)*.4)){terrain[idx(x,y)]=3;deco[idx(x,y)]=0}}
  clearC(cx+2,cy+1.5,7.5)}
 // fords across the river
 if(river){const nf=nK===2?3:4;for(let i=0;i<nf;i++){const t=(i-(nf-1)/2)*W*(nK===2?.3:.24)+(rng()-.5)*6,o=roff-wig(t),fx=c0+nx*o-ny*t,fy=c0+ny*o+nx*t;fordC(fx,fy,3.6)}}
 for(const [cx,cy] of kc)road(cx,cy,c0,c0);
 // the same mines for everyone: a home mine beside the keep and a matching set nearby
 const cnt=nK===2?3:3+(rng()<.5?1:0),golds=[...Array(cnt)].map(()=>Math.round(((nK===2?3500:5500)+rng()*(nK===2?1500:2000))/100)*100);
 const mines=[];const okSpot=(tx,ty)=>!mines.some(m=>Math.hypot(m[0]-tx,m[1]-ty)<9)&&!ks.some(k=>Math.hypot(k[0]-tx,k[1]-ty)<8)&&tx>=2&&ty>=2&&tx<W-3&&ty<W-3;
 const homes=ks.map(k=>{const m=[k[0]+6,k[1]+4];mines.push(m);return{keep:k,mine:m,exps:[]}});
 for(let j=0;j<cnt;j++)for(let h=0;h<nK;h++){const [cx,cy]=kc[h];let got=null;
  for(let tr=0;tr<900&&!got;tr++){const relax=tr>500?1.35:1,a=rng()*TAU,d=13+rng()*((nK===2?W*.3:W*.22)*relax-13),tx=Math.floor(cx+Math.cos(a)*d)-1,ty=Math.floor(cy+Math.sin(a)*d)-1;
   if(!okSpot(tx,ty))continue;if(kc.some((o,i)=>i!==h&&Math.hypot(o[0]-tx-1,o[1]-ty-1)<d+7))continue;got=[tx,ty]}
  if(!got)return null;mines.push(got);homes[h].exps.push([got[0],got[1],golds[j]]);clearC(got[0]+1,got[1]+1,3.6)}
 for(const hm of homes)if(hm.exps.length)road(hm.keep[0]+1.5,hm.keep[1]+1.5,hm.exps[0][0]+1,hm.exps[0][1]+1);
 // a few rich mines out where kingdoms meet, for whoever dares
 const mid=[];if(nK>2)for(let tr=0;tr<3000&&mid.length<4;tr++){const tx=3+Math.floor(rng()*(W-6)),ty=3+Math.floor(rng()*(W-6));if(!okSpot(tx,ty))continue;
  const ds=kc.map(k=>Math.hypot(k[0]-tx-1,k[1]-ty-1)).sort((a,b)=>a-b);if(ds[0]<16||ds[1]-ds[0]>4)continue;mid.push([tx,ty,7000]);mines.push([tx,ty]);clearC(tx+1,ty+1,3.6)}
 // scattered stones for looks
 for(let i=0,n=(3+Math.floor(rng()*3))*nK;i<n;i++)for(let tr=0;tr<40;tr++){const tx=1+Math.floor(rng()*(W-3)),ty=1+Math.floor(rng()*(W-3));
  if(kc.some(k=>Math.hypot(tx-k[0],ty-k[1])<10)||terrain[idx(tx,ty)]!==0)continue;
  for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]])if(inMap(tx+dx,ty+dy)&&terrain[idx(tx+dx,ty+dy)]===0&&(dx+dy===0||rng()<.6))deco[idx(tx+dx,ty+dy)]=3;break}
 for(const [cx,cy] of kc)clearC(cx+2,cy+1.5,7.5);
 for(const m of mines)clearC(m[0]+1,m[1]+1,2.2);
 openPaths(Math.floor(kc[0][0]),Math.floor(kc[0][1]));
 {// every keep and mine must be reachable from the first keep, or roll again
  const seen=new Uint8Array(N),q=[idx(Math.floor(kc[0][0]),Math.floor(kc[0][1]))];seen[q[0]]=1;
  while(q.length){const i=q.pop(),x=i%MW,y=(i/MW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(!inMap(X,Y))continue;const j=idx(X,Y);if(!seen[j]&&(terrain[j]===0||terrain[j]===4)){seen[j]=1;q.push(j)}}}
  const near=(cx,cy)=>{for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const X=Math.floor(cx)+dx,Y=Math.floor(cy)+dy;if(inMap(X,Y)&&seen[idx(X,Y)])return true}return false};
  if(kc.some(k=>!near(k[0],k[1]))||mines.some(m=>!near(m[0]+1,m[1]+1)))return null}
 for(let i=0;i<N;i++)treeWood[i]=terrain[i]===1?50:terrain[i]===3?60:0;
 return{homes,mid}}// CLASSIC: the campaign's fixed corner layout
const rotI=i=>{const x=i%MW,y=(i/MW)|0;return idx(MW-1-y,x)};
function symOf(i){if(FREE)return[i];if(!SYM4)return[i,N-1-i];const a=rotI(i),b=rotI(a),c=rotI(b);return[i,a,b,c]}
function openPaths(sx,sy){
 const D4=[[1,0],[-1,0],[0,1],[0,-1]],open=i=>terrain[i]===0||terrain[i]===4;
 const dist=new Int32Array(N),q=new Int32Array(N);
 const bfs=()=>{dist.fill(-1);let h=0,t=0;const s=idx(sx,sy);dist[s]=0;q[t++]=s;
  while(h<t){const i=q[h++],x=i%MW,y=(i/MW)|0;for(const [dx,dy] of D4){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny))continue;const j=idx(nx,ny);if(dist[j]<0&&open(j)){dist[j]=dist[i]+1;q[t++]=j}}}};
 const clear=i=>{if(terrain[i]===2)terrain[i]=4;else if(terrain[i]!==4)terrain[i]=0;if(deco[i]!==2)deco[i]=0};
 const cut=(x,y)=>{if(!inMap(x,y))return;for(const j of symOf(idx(x,y)))clear(j)};
 const carve=goal=>{ // cheapest 4-way path start->goal; trees/rock cost more, water much more
  const cost=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),hp=[];const s=idx(sx,sy);cost[s]=0;hp.push([0,s]);
  const push=e=>{hp.push(e);let c=hp.length-1;while(c>0){const p=(c-1)>>1;if(hp[p][0]<=hp[c][0])break;[hp[p],hp[c]]=[hp[c],hp[p]];c=p}};
  const pop=()=>{const top=hp[0],last=hp.pop();if(hp.length){hp[0]=last;let c=0;for(;;){const l=c*2+1,r=l+1;let m=c;if(l<hp.length&&hp[l][0]<hp[m][0])m=l;if(r<hp.length&&hp[r][0]<hp[m][0])m=r;if(m===c)break;[hp[m],hp[c]]=[hp[c],hp[m]];c=m}}return top};
  hp.length=0;push([0,s]);
  while(hp.length){const [c,i]=pop();if(c>cost[i])continue;if(i===goal)break;const x=i%MW,y=(i/MW)|0;
   for(const [dx,dy] of D4){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny))continue;const j=idx(nx,ny),tt=terrain[j];
    const nc=c+(open(j)?1:tt===1?5:tt===3?7:40);if(nc<cost[j]){cost[j]=nc;from[j]=i;push([nc,j])}}}
  let i=goal,guard=N;while(i>=0&&i!==s&&guard--){const p=from[i];if(p<0)break;const x=i%MW,y=(i/MW)|0,px=p%MW,py=(p/MW)|0;
   if(!open(i)||(p!==s&&!open(p))){cut(x,y);if(px!==x)cut(x,y+1);else cut(x+1,y)} // 2 wide so armies don't jam
   i=p}
 };
 const step=Math.max(5,Math.round(MW/12));
 for(let pass=0;pass<40;pass++){
  bfs();let best=-1,bs=-1;
  // 1) open ground nobody can reach (pockets of 6+ tiles)
  const seen=new Uint8Array(N);
  for(let i=0;i<N&&best<0;i++){if(seen[i]||dist[i]>=0||!open(i))continue;
   const comp=[i];seen[i]=1;for(let h=0;h<comp.length;h++){const c=comp[h],x=c%MW,y=(c/MW)|0;for(const [dx,dy] of D4){const nx=x+dx,ny=y+dy;if(!inMap(nx,ny))continue;const j=idx(nx,ny);if(!seen[j]&&open(j)&&dist[j]<0){seen[j]=1;comp.push(j)}}}
   if(comp.length>=6)best=comp[comp.length>>1]}
  // 2) spots reachable only by a big detour around a wall
  if(best<0)for(let y=step>>1;y<MH;y+=step)for(let x=step>>1;x<MW;x+=step){const i=idx(x,y);if(!open(i)||dist[i]<0)continue;
   const m=Math.abs(x-sx)+Math.abs(y-sy),over=dist[i]-(m*1.45+10);if(over>bs){bs=over;best=over>0?i:best}}
  if(best<0)break;
  carve(best);
 }
}

function quarryOk(x,y){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(walk(x+dx,y+dy))return true;return false}
/* Thornwood: thickets (terrain 7) start in patches at the forest edges and creep over the open ground, the trodden paths
   and toward the kingdoms, never over a paved road or onto a building. Anyone can walk through, but troops bleed doing it,
   and the pathing would rather go round. A laborer cuts a thicket in under two seconds for a little timber.
   Felled trees grow back after a few minutes. */
let THORNS=false,REGROW=[],thornT=0;
function clearThicket(i){if(terrain[i]!==7)return;terrain[i]=0;treeWood[i]=0;HK.tile(i%MW,(i/MW)|0,i)}
function thornOk(i){const x=i%MW,y=(i/MW)|0;if(terrain[i]!==0||occ[i]!==0||deco[i]===10||(deco[i]>=6&&deco[i]<=9))return false;
 for(const e of ents)if(!e.dead&&(e.cat==='b'||e.cat==='m')){const d=rectDist((x+.5)*T,(y+.5)*T,e);if(d<(e.type==='keep'?4:1.6)*T)return false}return true}
function makeThickets(){THORNS=!!LP().thorn&&!CLASSIC;REGROW=[];thornT=5;if(!THORNS)return;
 const homes=ents.filter(e=>e.type==='keep'),mines=ents.filter(e=>e.cat==='m');let seeds=Math.round(N/260),tries=0;
 while(seeds>0&&tries++<4000){const x=2+((rng()*(MW-4))|0),y=2+((rng()*(MH-4))|0),i=idx(x,y);if(terrain[i]!==0)continue;
  let wood=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]===1)wood++;if(!wood)continue;
  if(homes.some(k=>Math.hypot(k.x/T-x,k.y/T-y)<11)||mines.some(m=>Math.hypot(m.x/T-x,m.y/T-y)<5))continue;
  seeds--;const blob=[i];const size=5+((rng()*10)|0);
  for(let n=0;n<size*3&&blob.length<size;n++){const b=blob[(rng()*blob.length)|0],d=[[1,0],[-1,0],[0,1],[0,-1]][(rng()*4)|0],nx=b%MW+d[0],ny=((b/MW)|0)+d[1];if(!inMap(nx,ny))continue;const j=idx(nx,ny);
   if(terrain[j]===0&&!homes.some(k=>Math.hypot(k.x/T-nx,k.y/T-ny)<10)&&!blob.includes(j))blob.push(j)}
  for(const j of blob){terrain[j]=7;deco[j]=0}}
 /* every kingdom sees thorns from home on the first look: a small patch 4 to 6 tiles out, clear of mines and the paths between keeps */
 for(const k of homes){const kx=k.x/T,ky=k.y/T;let done=false;
  for(let t=0;t<80&&!done;t++){const a=rng()*TAU,r=4.5+rng()*1.8,x=Math.round(kx+Math.cos(a)*r),y=Math.round(ky+Math.sin(a)*r);if(!inMap(x,y)||terrain[idx(x,y)]!==0)continue;
   if(mines.some(m=>Math.hypot(m.x/T-x,m.y/T-y)<4)||homes.some(h=>h!==k&&Math.hypot(h.x/T-x,h.y/T-y)<12))continue;
   const blob=[idx(x,y)];for(let n=0;n<30&&blob.length<7;n++){const b=blob[(rng()*blob.length)|0],d=[[1,0],[-1,0],[0,1],[0,-1]][(rng()*4)|0],nx=b%MW+d[0],ny=((b/MW)|0)+d[1];if(!inMap(nx,ny))continue;const j=idx(nx,ny);
    if(terrain[j]===0&&Math.hypot(nx-kx,ny-ky)>=4&&!mines.some(m=>Math.hypot(m.x/T-nx,m.y/T-ny)<4)&&!blob.includes(j))blob.push(j)}
   if(blob.length<4)continue;for(const j of blob){terrain[j]=7;deco[j]=0}done=true}}}
function thornTick(dt){if(!THORNS){if(HK.fresh&&HK.fresh())regrowTick();return}regrowTick();
 if(gameTime<150)return;thornT-=dt;if(thornT>0)return;thornT=4;THORN2(dt)}
/* felled trees grow back: in Ashvale too, so the forest can keep up with the firewood (Shane, Dec 25) */
function regrowTick(){const fr=HK.fresh&&HK.fresh();
 for(let k=REGROW.length-1;k>=0;k--){const r=REGROW[k];if(gameTime<r[1])continue;const i=r[0],x=i%MW,y=(i/MW)|0;
  if(fr&&HK.winterOn&&HK.winterOn()){r[1]=gameTime+30;continue}/* nothing grows under the snow */
  if(terrain[i]!==0||deco[i]===10||deco[i]===2||occ[i]!==0||(HK.noRegrow&&HK.noRegrow(i))){REGROW.splice(k,1);continue}
  if(ents.some(e=>!e.dead&&((e.cat==='u'&&!U[e.type].fly&&Math.abs(e.x/T-x-.5)<1&&Math.abs(e.y/T-y-.5)<1)||((e.cat==='b'||e.cat==='m')&&rectDist((x+.5)*T,(y+.5)*T,e)<3.5*T)))){if(ents.some(e=>!e.dead&&(e.cat==='b'||e.cat==='m')&&rectDist((x+.5)*T,(y+.5)*T,e)<3.5*T)){REGROW.splice(k,1);continue}r[1]=gameTime+20;continue}/* never regrow within 3 tiles of a building or mine, so no one gets walled in by new forest */
  if(fr&&HK.choke&&HK.choke(i)){r[1]=gameTime+60;continue}/* a way through stays a way through */
  terrain[i]=1;treeWood[i]=50;deco[i]=0;HK.tile(x,y,i);REGROW.splice(k,1)}}
function THORN2(dt){
 const th=[];let open=0;for(let i=0;i<N;i++){if(terrain[i]===7)th.push(i);else if(terrain[i]===0)open++}
 if(!th.length||th.length>open*.14)return;
 const keeps=ents.filter(e=>!e.dead&&e.type==='keep'),near=(x,y)=>{let b=1e9;for(const k of keeps)b=Math.min(b,Math.hypot(k.x/T-x,k.y/T-y));return b};
 const grow=1+KINGS.length;
 for(let n=0;n<grow;n++){const push=n%2===0;let b=th[(rng()*th.length)|0];
  if(push)for(let q=0;q<5;q++){const c2=th[(rng()*th.length)|0];if(near(c2%MW,(c2/MW)|0)<near(b%MW,(b/MW)|0))b=c2}// every other shoot grows from a thicket nearest a kingdom
  const bx=b%MW,by=(b/MW)|0;
  const c=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[bx+dx,by+dy]).filter(([x,y])=>inMap(x,y)&&thornOk(idx(x,y)));if(!c.length)continue;
  if(rng()<(push?.8:.4))c.sort((a,b2)=>near(a[0],a[1])-near(b2[0],b2[1]));else c.sort(()=>rng()-.5);// creep toward the kingdoms
  const [x,y]=c[0],j=idx(x,y);terrain[j]=7;deco[j]=0;HK.tile(x,y,j)}}
function fellTree(i){terrain[i]=0;if(deco)deco[i]=0;treeWood[i]=0;HK.tile(i%MW,(i/MW)|0,i);if(LP().regrow&&!CLASSIC)REGROW.push([i,gameTime+150+rng()*120]);else if(HK.fresh&&HK.fresh())REGROW.push([i,gameTime+300+Math.random()*120])}/* Jan 2: 5-7 minutes, and never within seven tiles of a building (1.5-2.5 before: no ground could be cleared) */
/* ---------- entities ---------- */
function addEnt(e){e.id=nextId++;ents.push(e);byId.set(e.id,e);return e}
function setOcc(e,v){const gate=v&&e.type==='toll'&&HK.fresh&&HK.fresh();for(let y=e.ty;y<e.ty+e.h;y++)for(let x=e.tx;x<e.tx+e.w;x++){if(gate&&x===e.tx+1)continue;if(e.gate){if(v)GT.set(idx(x,y),e.id);else GT.delete(idx(x,y));occ[idx(x,y)]=0;continue}occ[idx(x,y)]=v}}/* Peacetime: the Toll Gate's opening stays open, so people walk through it (Shane, Dec 20) */
function mkUnit(type,team,x,y){const d=U[type],H=Math.round(d.hp*hpMul(type,team));return addEnt({cat:'u',type,team,x,y,hp:H,maxHp:H,order:{k:'idle'},path:null,pi:0,cd:0,carry:null,hidden:false,fa:team?Math.PI*.75:-Math.PI*.25,scan:Math.random()*.3,anim:0,lunge:0,hurt:0,mv:false})}
function mkBuilding(type,team,tx,ty,done){const d=B[type],st=type==='wall'&&tech[team].citadel,HP=st?600:d.hp;const b=addEnt({cat:'b',type,team,tx,ty,stone:st||undefined,w:d.w,h:d.h,x:(tx+d.w/2)*T,y:(ty+d.h/2)*T,hp:done?HP:Math.round(HP*.1),maxHp:HP,btime:st?7:d.time,complete:done,prog:done?1:0,queue:[],qt:0,rally:null,builder:0,cd:0,hurt:0,seen:team===0});setOcc(b,b.id);if(type==='flowers')FLW.add(b.id);return b}
/* richer hills: mines hold 60% more gold in battles (30% more in the campaign, whose missions are shorter), so there's gold enough to climb to the top of the build tree (Shane, Nov 29) */
function mkMine(tx,ty,gold){gold=Math.round(gold*(HK.camp&&HK.camp()?1.3:1.6));const m=addEnt({cat:'m',type:'mine',team:-1,tx,ty,w:2,h:2,x:(tx+1)*T,y:(ty+1)*T,gold,hp:1,maxHp:1});setOcc(m,m.id);return m}
function rectDist(px,py,e){const x0=e.tx*T,y0=e.ty*T,x1=x0+e.w*T,y1=y0+e.h*T;const dx=Math.max(x0-px,0,px-x1),dy=Math.max(y0-py,0,py-y1);return Math.hypot(dx,dy)}
function adjRect(u,e){return rectDist(u.x,u.y,e)<T*.95}
// the path ran out a little short of the job (a laborer shoved off his spot by passing troops ends up a step away): walk the last bit straight in, instead of giving up
function creep(u,e,dt,sp){if(adjRect(u,e))return false;const px=clamp(u.x,e.tx*T,(e.tx+e.w)*T),py=clamp(u.y,e.ty*T,(e.ty+e.h)*T),dx=px-u.x,dy=py-u.y,d=Math.hypot(dx,dy);if(d<1||d>T*2.5)return false;
 const st=Math.min(sp*dt,d),nx=u.x+dx/d*st,ny=u.y+dy/d*st,tx=tileOf(nx),ty=tileOf(ny),inR=tx>=e.tx&&tx<e.tx+e.w&&ty>=e.ty&&ty<e.ty+e.h;if(!inR&&!walk(tx,ty))return false;
 u.x=nx;u.y=ny;u.fa=Math.atan2(dy,dx);u.mv=true;return true}
function adjTile(u,i){const tx=i%MW,ty=(i/MW)|0;return Math.abs(u.x-(tx+.5)*T)<T*1.35&&Math.abs(u.y-(ty+.5)*T)<T*1.35}
function edgeDist(u,t){return t.cat==='u'||t.cat==='c'?Math.hypot(t.x-u.x,t.y-u.y):rectDist(u.x,u.y,t)}
function nearestWalk(x,y,maxR=14){x=clamp(x,0,MW-1);y=clamp(y,0,MH-1);if(walk(x,y))return[x,y];
 for(let r=1;r<=maxR;r++){let best=null,bd=1e9;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;if(walk(x+dx,y+dy)){const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[x+dx,y+dy]}}}if(best)return best}return null}
function placeOutRect(u,e,toX,toY){
 let best=null,bd=1e18;
 for(let r=1;r<=5&&!best;r++){
  for(let y=e.ty-r;y<e.ty+e.h+r;y++)for(let x=e.tx-r;x<e.tx+e.w+r;x++){
   if(!(x===e.tx-r||x===e.tx+e.w+r-1||y===e.ty-r||y===e.ty+e.h+r-1))continue;
   if(!walk(x,y))continue;
   const cx=(x+.5)*T,cy=(y+.5)*T,d=toX==null?Math.random():(cx-toX)**2+(cy-toY)**2;
   if(d<bd){bd=d;best=[cx,cy]}
  }
 }
 if(best){u.x=best[0]+(Math.random()-.5)*6;u.y=best[1]+(Math.random()-.5)*6}
}
function canPlace(tx,ty,w,h,margin){if(HK.parked&&HK.parked(tx,ty,w,h))return false;
 for(let y=ty-margin;y<ty+h+margin;y++)for(let x=tx-margin;x<tx+w+margin;x++){
  const inner=x>=tx&&x<tx+w&&y>=ty&&y<ty+h;
  if(!inMap(x,y))return false;const i=idx(x,y);
  if(GT.has(i))return false;if(inner){if(terrain[i]!==0||occ[i]!==0||(HK.isField&&HK.isField(i))||(!canPlace.wall&&HK.isRoadIn&&HK.isRoadIn(i))||(HK.isGrave&&HK.isGrave(i)))return false}else if(occ[i]!==0)return false;
 }
 // buildings keep a tile of dry land between them and open water (the drawn shoreline would cut into them); walls may still line a bank
 if(w*h>1)for(let y=ty-1;y<=ty+h;y++)for(let x=tx-1;x<=tx+w;x++)if(inMap(x,y)&&terrain[idx(x,y)]===2)return false;
 return true;
}
const isStoneW=e=>e.type==='wall'&&(e.stone||e.maxHp>=600);
function stoneWalls(team){for(const e of ents)if(!e.dead&&e.team===team&&e.type==='wall'&&!isStoneW(e)){const r=e.hp/e.maxHp;e.stone=true;e.maxHp=600;e.hp=Math.round(600*r)}}
/* Forge upgrades: Weapons +1 damage per level (max +4). Armor +1 armor per level for 1-3 (max +3); Armor 4 adds +15% health instead, so armor never stacks high enough to make troops immune to archers. */
const armB=team=>Math.min(3,tech[team].arm),hpMul=(type,team)=>type!=='worker'&&U[type]&&tech[team]&&tech[team].arm>=4?(tech[team].arm>=5?1.3:1.15):1;/* Armor 4 and 5: +15% health each */
const costOf=(t,team)=>t==='wall'&&tech[team].citadel?{g:5,w:5,s:15}:B[t].cost;/* roads are cobbles from the start: dirt tracks already cross the land (Shane, Nov 30) */
// roads: packed dirt with log edging to start (2 timber a tile); after the Citadel they're cobbled (stone), and cobbles can be laid over old dirt
const roadKind=team=>10;
const afford=(t,c)=>R[t].g>=c.g&&R[t].w>=c.w&&(R[t].s||0)>=(c.s||0);
const lack=(t,c)=>R[t].g<c.g?'Not enough gold':R[t].w<c.w?'Not enough timber':'Not enough stone';
function spend(t,c){R[t].g-=c.g;R[t].w-=c.w;R[t].s=(R[t].s||0)-(c.s||0)}
function refund(t,c){R[t].g+=c.g;R[t].w+=c.w;R[t].s=(R[t].s||0)+(c.s||0)}
const popCap=()=>(cfg&&cfg.popCap)||80;/* one limit on every difficulty, sized for most phones (Shane, Nov 27) */
function supply(team){let cap=0,used=0;for(const e of ents){if(e.dead||e.team!==team||e.lost)continue;if(e.cat==='u'){if(!e.settler&&e.type!=='cart')used++}/* Ashvale: families grow their own food on their plots; only the crown's men eat the crown's wheat (Shane, Dec 21) *//* Peacetime: every family eats from the farms, so food is what limits who comes (Shane, Dec 20) *//* soldiers who went home are farmers now: they eat their own bread, not the army's */else if(e.cat==='b'){if(e.complete&&bSup(e.type))cap+=bSup(e.type)+(e.type==='farm'&&BIO&&BIO[idx(e.tx,e.ty)]===3?2:0);/* wetland soil feeds two more */if(e.queue.length&&U[e.queue[0]]&&e.qt>0)used++}}if(team===0&&HK.fieldCap)cap+=HK.fieldCap();/* the crown's wheat and the wagon's stores */return{cap:Math.min(cap,popCap()),used}}
// how fast the computer opponent works (gathering, building, training) compared with the player
const gm=t=>t!==0&&t!==2&&!PVP?(cfg.mult<1?cfg.mult+(1-cfg.mult)*Math.min(1,Math.max(0,gameTime-600)/1500):cfg.mult):1;/* Recruit starts gentle, then catches up to full pace between 10 and 35 minutes */
// building and training speed: the same, plus the Medal of Honor doubling for the player
let WEDPERK=null;// the spouse's lasting gift to the realm (set by the wedding in a solo game)
const bm=t=>gm(t)*(t===0&&BOON&&!PVP?2:1)*(t===0&&WEDPERK==='mason'?1.25:1);
const wm=t=>t===0&&WEDPERK==='miner'?1.2:1;
function nearestKeep(u){let best=null,bd=1e18;for(const e of ents)if(!e.dead&&e.cat==='b'&&(e.type==='keep'||e.type==='old'&&u.team===0)&&e.complete&&e.team===u.team){const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;best=e}}return best}
function nearestMine(p,maxD){let best=null,bd=maxD*maxD;for(const e of ents)if(!e.dead&&e.cat==='m'&&e.type!=='hoard'&&e.gold>0){const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;best=e}}return best}
function treeOk(x,y){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(walk(x+dx,y+dy))return true;return false}
function nearestTree(cx,cy,Rr,kind){kind=kind||1;let best=-1,bd=1e9;for(let y=Math.max(0,cy-Rr);y<=Math.min(MH-1,cy+Rr);y++)for(let x=Math.max(0,cx-Rr);x<=Math.min(MW-1,cx+Rr);x++){const i=idx(x,y);if(terrain[i]!==kind||!treeOk(x,y))continue;const d=(x-cx)**2+(y-cy)**2;if(d<bd){bd=d;best=i}}return best}
const walkFor=(u,x,y)=>walk(x,y);
/* the forest is cut back from the town side instead of a lane carved deep into the woods, and one laborer to a spot (ported from Ashvale Wars, Dec 13) */
function homeTree(cx,cy,Rr,kx,ky){let best=-1,bd=1e9;for(let y=Math.max(0,cy-Rr);y<=Math.min(MH-1,cy+Rr);y++)for(let x=Math.max(0,cx-Rr);x<=Math.min(MW-1,cx+Rr);x++){const i=idx(x,y);if(terrain[i]!==1||!treeOk(x,y)||(x-cx)**2+(y-cy)**2>Rr*Rr)continue;const d=(x-kx)**2+(y-ky)**2;if(d<bd){bd=d;best=i}}return best}
function freeTree(u,i,kind){const cx=i%MW,cy=(i/MW)|0;let best=-1,bd=1e9;for(let y=cy-6;y<=cy+6;y++)for(let x=cx-6;x<=cx+6;x++){if(!inMap(x,y)||terrain[y*MW+x]!==kind||(kind===1&&!treeOk(x,y)))continue;const dd=(x-cx)**2+(y-cy)**2;if(dd>=bd||dd>36)continue;if(standFor(u,y*MW+x)<0)continue;bd=dd;best=y*MW+x}return best}
function standFor(u,i){const tx=i%MW,ty=(i/MW)|0,taken=new Set();for(const e of ents)if(e!==u&&!e.dead&&e.cat==='u'&&e.order&&e.order.k==='gather'&&e.order.st!=null)taken.add(e.order.st);
 let best=-1,bd=1e18;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=tx+dx,y=ty+dy;if(!inMap(x,y)||!walkFor(u,x,y)||occ[y*MW+x]||BT&&wet(x,y))continue;const j=y*MW+x;if(taken.has(j))continue;const dd=((x+.5)*T-u.x)**2+((y+.5)*T-u.y)**2+(dx&&dy?T*T*.5:0);if(dd<bd){bd=dd;best=j}}return best}
/* the way in to buried iron: of all the rock a man can walk up to, the piece nearest the iron, and where he stands to dig it */
function oreWay(u,ore){const ox=ore%MW,oy=(ore/MW)|0,sx=tileOf(u.x),sy=tileOf(u.y),seen=new Uint8Array(N),Q=[idx(sx,sy)];seen[Q[0]]=1;const taken=new Set();for(const e of ents)if(e!==u&&!e.dead&&e.cat==='u'&&e.order&&e.order.k==='gather'&&e.order.st!=null)taken.add(e.order.st);
 let best=null,bd=1e9;for(let h=0;h<Q.length&&h<9000;h++){const c=Q[h],x=c%MW,y=(c/MW)|0;for(let k=0;k<4;k++){const nx=x+DIRS[k][0],ny=y+DIRS[k][1];if(!inMap(nx,ny))continue;const j=ny*MW+nx;if(terrain[j]===3){if(taken.has(c)||occ[c]||h===0&&!walk(x,y))continue;const d=Math.hypot(nx-ox,ny-oy);if(d<bd-.01){bd=d;best=[j,c]}}else if(!seen[j]&&walkFor(u,nx,ny)&&!(BT&&wet(nx,ny))){seen[j]=1;Q.push(j)}}if(bd===0)break}return best}
function standTaken(u,j){for(const e of ents)if(e!==u&&!e.dead&&e.cat==='u'&&e.order&&e.order.k==='gather'&&e.order.st===j)return true;return false}

/* ---------- pathfinding ---------- */
let G=new Float32Array(N),CF=new Int32Array(N),ST=new Int32Array(N),CL=new Int32Array(N);let stamp=0;
let HI=new Int32Array(N*8),HF=new Float32Array(N*8);let hs=0;
function hpush(i,f){let k=hs++;while(k>0){const p=(k-1)>>1;if(HF[p]<=f)break;HI[k]=HI[p];HF[k]=HF[p];k=p}HI[k]=i;HF[k]=f}
function hpop(){const r=HI[0];hs--;if(hs>0){const li=HI[hs],lf=HF[hs];let k=0;for(;;){let c=2*k+1;if(c>=hs)break;if(c+1<hs&&HF[c+1]<HF[c])c++;if(HF[c]>=lf)break;HI[k]=HI[c];HF[k]=HF[c];k=c}HI[k]=li;HF[k]=lf}return r}
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
let astarPartial=false;const ACAP_MIN=2600;let ACAP=2600;// search budget: grows with the map so troops find long detours around walls instead of stalling at them
function astar(sx,sy,goal,gx,gy){
 stamp++;hs=0;const start=idx(sx,sy);
 if(goal(sx,sy))return[];
 const hf=(x,y)=>{const dx=Math.abs(x-gx),dy=Math.abs(y-gy);return dx+dy-.586*Math.min(dx,dy)};
 ST[start]=stamp;G[start]=0;CF[start]=-1;hpush(start,hf(sx,sy));
 let best=start,bh=1e9,n=0,found=-1;
 while(hs>0){
  const cur=hpop();if(CL[cur]===stamp)continue;CL[cur]=stamp;
  const cx=cur%MW,cy=(cur/MW)|0;
  if(goal(cx,cy)){found=cur;break}
  const hh=hf(cx,cy);if(hh<bh){bh=hh;best=cur}
  if(++n>ACAP)break;
  for(let k=0;k<8;k++){const dx=DIRS[k][0],dy=DIRS[k][1],nx=cx+dx,ny=cy+dy;
   if(!walk(nx,ny))continue;
   if(k>3&&(!walk(cx+dx,cy)||!walk(cx,cy+dy)))continue;
   const ni=ny*MW+nx;if(CL[ni]===stamp)continue;
   const ng=G[cur]+(k>3?1.414:1)*(deco&&(deco[ni]===2||deco[ni]===10)?.75:1)+(dang[ni]?8:0)+(terrain[ni]===4?.6:terrain[ni]===7?3:BT&&wet(nx,ny)?.9:0);/* rowing only when it's the shorter way *//* a road is quicker going, so paths keep to the roads */
   if(ST[ni]!==stamp||ng<G[ni]){ST[ni]=stamp;G[ni]=ng;CF[ni]=cur;hpush(ni,ng+hf(nx,ny))}}
 }
 astarPartial=found<0;let c=found>=0?found:best;const out=[];while(c!==start&&c>=0){out.push(c);c=CF[c]}out.reverse();return out;
}
function goTo(u,t){
 if(U[u.type]&&U[u.type].fly){let px,py;if(t.rect){px=(t.rect.tx+t.rect.w/2)*T;py=(t.rect.ty+t.rect.h/2)*T}else if(t.tile!=null){px=(t.tile%MW+.5)*T;py=(((t.tile/MW)|0)+.5)*T}else{px=clamp(t.x,8,MW*T-8);py=clamp(t.y,8,MH*T-8)}u.path=[[px,py]];u.pi=0;return}
 const sx=clamp(tileOf(u.x),0,MW-1),sy=clamp(tileOf(u.y),0,MH-1);
 let goal,gx,gy,exact=null;
 if(t.rect){const e=t.rect;gx=e.tx+(e.w>>1);gy=e.ty+(e.h>>1);goal=(x,y)=>walk(x,y)&&!(BT&&wet(x,y))&&x>=e.tx-1&&x<=e.tx+e.w&&y>=e.ty-1&&y<=e.ty+e.h}
 else if(t.tile!=null){gx=t.tile%MW;gy=(t.tile/MW)|0;goal=(x,y)=>walk(x,y)&&!(BT&&wet(x,y))&&Math.abs(x-gx)<=1&&Math.abs(y-gy)<=1}
 else{gx=clamp(tileOf(t.x),0,MW-1);gy=clamp(tileOf(t.y),0,MH-1);if(!walk(gx,gy)){const n=nearestWalk(gx,gy);if(n){gx=n[0];gy=n[1]}}else exact=[t.x,t.y];const X=gx,Y=gy;goal=(x,y)=>x===X&&y===Y}
 let p=astar(sx,sy,goal,gx,gy);if(astarPartial&&!BT&&rower(u)&&u.order&&!u.patrol&&!(u.order.k==='attack'&&!u.order.byMe)&&!onFoot(sx,sy,goal)){BT=1;const p2=astar(sx,sy,goal,gx,gy);if(astarPartial){BT=0;astarPartial=true}else{p=p2;u.order.row=1}}u.partial=astarPartial;
 u.path=p.map(i=>[(i%MW+.5)*T,(((i/MW)|0)+.5)*T]);u.pi=0;
 if(exact){const last=p.length?p[p.length-1]:idx(sx,sy);if(last===idx(gx,gy)){if(u.path.length)u.path[u.path.length-1]=exact;else u.path=[exact]}}
}
function stepPath(u,dt,sp){
 if(!u.path||u.pi>=u.path.length)return true;
 let step=sp*dt*(BOON&&!PVP&&u.team===0&&u.type==='worker'?2:1);{const ti=idx(clamp(tileOf(u.x),0,MW-1),clamp(tileOf(u.y),0,MH-1));if(BT&&terrain[ti]===2&&wet(ti%MW,(ti/MW)|0))step*=.85;else if(terrain[ti]===4&&!(U[u.type]&&U[u.type].fly))step*=.6;else if(deco&&(deco[ti]===10||deco[ti]===2)&&!(U[u.type]&&U[u.type].fly))step*=u.type==='worker'?(deco[ti]===10?1.6:1.3):deco[ti]===10?1.3:1.15;/* laborers and settlers: +30% on dirt, +60% on cobbles (Shane, Nov 24); troops +15% / +30% */else if(LAND==='peaks'&&deco[ti]!==23&&terrain[ti]!==6&&u.cat==='u'&&u.type!=='worker'&&!(U[u.type]&&U[u.type].fly))step*=RAIN.on&&RAIN.snow?.65:.85;else if(BIO&&BIO[ti]===4&&deco[ti]!==23&&!(U[u.type]&&U[u.type].fly))step*=.75}if(u.sick)step*=.55;if(u.chill)step*=.75;if(HK.footK&&u.team===0&&u.type==='worker'&&!u.settler)step*=HK.footK();if(HK.cartK&&u.type==='cart'&&u.team===0)step*=HK.cartK();/* the cold slows a man (Shane, Dec 23) *//* a man down with the fever shuffles (Shane, Dec 21) *//* Ashvale's highland: everyone wades the snow off the roads (Dec 20) *//* deep snow: troops wade (roads are cleared); a snowstorm makes it worse */
 while(step>0&&u.pi<u.path.length){
  const p=u.path[u.pi],dx=p[0]-u.x,dy=p[1]-u.y,d=Math.hypot(dx,dy);
  if(d<=step){u.x=p[0];u.y=p[1];u.pi++;step-=d}
  else{u.x+=dx/d*step;u.y+=dy/d*step;u.fa=Math.atan2(dy,dx);step=0}
 }
 u.mv=true;u.anim+=dt;
 return u.pi>=u.path.length;
}

/* ---------- combat ---------- */
/* idle troops leave creatures of the night alone unless one is going for one of ours (anything it strikes rallies help through hit()) */
function nightPass(u,e){if(e.cat!=='c'||!CR[e.type]||!CR[e.type].mon)return false;const v=e.tgt!=null&&byId.get(e.tgt);if(v&&!v.dead&&v.team>=0&&!hostile(u.team,v.team))return false;return true}
function findEnemy(u,rad,unitsOnly){
 let best=null,bs=1e18;const r2=rad*rad;if(u.type==='eagle')return null;
 for(const e of ents){if(e.type==='eagle'||e.soar)continue;// the Elder Dragon soaring high over the Peaks is out of everyone's reach
  const sg=u.cat==='u'&&(U[u.type].siege||U[u.type].bOnly),bo=u.cat==='u'&&U[u.type].bOnly;
  const mon=e.cat==='c'&&!e.dead&&CR[e.type].mon&&!e.fade;
  if(e.dead||(!mon&&(e.team<0||!hostile(u.team,e.team)))||(e.type==='wall'&&!sg))continue;
  if((u.type==='dragon'&&e.type==='wyrm')||(u.type==='wyrm'&&e.type==='dragon'))continue;
  if((u.type==='dragon'||u.type==='wyrm')&&e.cat==='u'&&(e.settler||e.muster||(e.type==='worker'&&HK.peace&&HK.peace())))continue;/* a dragon only minds fighting men: in peace she lets settlers and laborers pass (Shane, Nov 28) */// dragons and the Elder Dragon leave each other be
  if((e.friendW&&u.team===0)||(u.friendW&&e.team===0))continue;/* the Elder Dragon, befriended in peace, and Ashvale leave each other be */
  if(mon){if(bo)continue}else if(e.cat==='u'){if(bo||e.hidden||e.lost)continue;if((U[e.type].fly||e.raidCtl)&&!hitsAir(u))continue}else if(unitsOnly&&!(unitsOnly==='tow'&&e.cat==='b'&&B[e.type].dmg&&e.complete))continue;// a computer army on the march still stops to pull down a tower that can shoot it
  const d2=e.cat==='b'||e.cat==='m'?rectDist(u.x,u.y,e)**2:u.type==='tower'?rectDist(e.x,e.y,u)**2:(e.x-u.x)**2+(e.y-u.y)**2;/* a tower's reach counts from its walls, just as an archer's reach to it does, so its archers up high always outrange those below (Shane, Nov 26) */
  if(d2>r2)continue;
  const s=d2+(e.cat==='b'?(sg?-r2*.5:r2*.7):0)+(e.cat==='u'&&e.type==='worker'?r2*.25:0);
  if(s<bs){bs=s;best=e}
 }
 return best;
}
function hit(a,t,dmg,sc){
 if(t.dead||t.type==='eagle')return;if(t.cat==='b'||t.type==='wyrm')t.hitAt=gameTime;if(a&&a.team!=null){t.lastHit=a.team;t.lastBy=a.id}
 const arm=t.cat==='c'?(CR[t.type].armor||0):t.cat==='u'?U[t.type].armor+(t.type!=='worker'?armB(t.team):0)-(t.raidCtl?2:0):t.cat==='b'?B[t.type].armor+(t.citadel||t.bastion?2:0)+(t.castle?2:0)+(isStoneW(t)?3:0):0;
 const v=Math.max(1,Math.round(dmg*(.8+Math.random()*.4))-arm)/(sc||(a&&a.cat==='u'&&U[a.type]&&!U[a.type].siege&&!U[a.type].bOnly?ATK_K:1));
 if(t.type==='woodwose')return;if(t.type==='wyrm'&&a&&(t.roarT==null||gameTime-t.roarT>20)){t.roarT=gameTime;HK.sfxAt('wyrm_roar',t.x,t.y)}t.hp-=v;t.hurt=.18;if(t.minHp&&t.hp<t.minHp)t.hp=t.minHp;// the Elder Dragon can't be finished off on an early raidif(t.type==='bear'&&bearFears(a)){t.flee=2.5;t.fx=a.x;t.fy=a.y;t.tgt=0}
 else if(t.type==='wolf'&&a&&a.cat==='u'){if(bearFears(a)){t.flee=2.5;t.fx=a.x;t.fy=a.y;t.tgt=0}else{if(!t.tgt||Math.random()<.3)t.tgt=a.id;packCall(t,a)}}
 else if((t.type==='bear'||(t.cat==='c'&&CR[t.type].mon))&&a&&a.cat==='u'){if(!t.tgt||Math.random()<.3){t.tgt=a.id;t.home=false}}else if(t.cat==='c'&&a){t.run=1.4+Math.random()*.5;t.rest=0;t.ax=a.x;t.ay=a.y}
 HK.fx({k:'spark',x:t.x+(Math.random()-.5)*12,y:t.y-6+(Math.random()-.5)*12,t:0,d:.28});
 if(!TSTRIKE)HK.attacked(t);
 if(a&&!a.dead){
  /* no turning on a flyer they can't reach, and a player's tapped march doesn't stop for a tower's arrows */if(t.cat==='u'&&t.type!=='worker'&&!U[t.type].bOnly&&!t.muster&&!(a.cat==='u'&&(U[a.type]&&U[a.type].fly||a.soar)&&!hitsAir(t))){const o=t.order;if(o.k==='idle'||(o.k==='move'&&(o.amove||botMarch(t,o))&&!(o.amove===2&&a.cat==='b'&&human(t.team))))t.order={k:'attack',t:a.id,auto:o.k==='idle',home:t.lair||{x:t.x,y:t.y},resume:o.k==='move'?o:null}}
  if(gameTime-(t.help||0)>1.2){t.help=gameTime;
   for(const e of ents){if(e.dead||e.cat!=='u'||e.team!==t.team||e.type==='worker'||U[e.type].bOnly||e.order.k!=='idle'||e.hidden)continue;
    // anything hit inside the base rallies idle troops from across the base; out in the field only those close by
    const R2=(e.x-t.x)**2+(e.y-t.y)**2;if(R2<(7*T)**2||(R2<(22*T)**2&&inBase(t.team,t.x,t.y)&&inBase(e.team,e.x,e.y)))e.order={k:'attack',t:a.id,auto:true,home:{x:e.x,y:e.y}}}}
 }
 if(t.hp<=0)kill(t);
}
function breathe(u,t,dm){
 const tx=t.x,ty=t.y,R2=U[u.type].aoe,mo=HK.mouth?HK.mouth(u):null,mx=mo?mo[0]:u.x+Math.cos(u.fa)*24,my=mo?mo[1]:u.y-24+Math.sin(u.fa)*24;
 for(let i=0;i<15;i++)HK.fx({k:'flame',x:mx,y:my,tx:tx+(Math.random()-.5)*R2*1.5,ty:ty+(Math.random()-.5)*R2*1.1,t:-i*.012,d:1+Math.random()*.5,fly:.28+Math.random()*.14,s:4+Math.random()*5});
 for(const e of ents){if(e.dead||(e!==t&&e.cat!=='c'&&(e.team<0||!hostile(u.team,e.team)))||(e.cat==='m')||(e.cat==='u'&&e.hidden))continue;
  const dd=e.cat==='b'?rectDist(tx,ty,e):Math.hypot(e.x-tx,e.y-ty);if(dd<=R2)hit(u,e,e===t?dm:dm*.75)}
 HK.fx({k:'breath',x:mx,y:my,tx,ty,r:R2*.7,t:0,d:.55});
 HK.decal({k:'scorch',x:tx,y:ty,t:0,life:25,r:R2*.8});HK.sfxAt(u.type==='wyrm'?'wyrmfire':'fire',u.x,u.y);
}
function lob(u,t,dm){const tx=t.x+(Math.random()-.5)*14,ty=t.y+(Math.random()-.5)*14,L=Math.hypot(tx-u.x,ty-u.y);
 projs.push({rock:true,sx:u.x,sy:u.y-8,x:u.x,y:u.y,tx,ty,k:0,dur:Math.max(.5,L/230),h:Math.min(90,L*.35),dmg:dm,a:u.id,team:u.team});HK.sfxAt('catapult',u.x,u.y)}
/* a Watchtower holds three archers: each looses an arrow every volley, spreading over up to three enemies in range (all at one if it's alone) */
function towerVolley(b,first,ts){const r2=ts.range*ts.range,more=[];
 for(const e of ents){if(e===first||e.dead||e.cat!=='u'||e.hidden||e.lost||e.team<0||!hostile(b.team,e.team))continue;const d2=rectDist(e.x,e.y,b)**2;if(d2<=r2)more.push([d2,e])}
 more.sort((a,c)=>a[0]-c[0]);const tg=[first,more[0]?more[0][1]:first,more[1]?more[1][1]:first];
 b.aim=Math.atan2(first.y-b.y,first.x-b.x);
 for(let k=0;k<ts.archers;k++){const t=tg[k],ox=(k-1)*9;projs.push({x:b.x+ox*1.1,y:b.y-(isHorde(b.team)?50:43),t:t.id,dmg:ts.dmg,a:b.id,tx:t.x,ty:t.y,k2:1})}HK.sfxAt('volley',b.x,b.y)}
function shoot(a,t,dmg){projs.push({x:a.x,y:a.y-(a.cat==='b'?26:8),t:t.id,dmg,a:a.id,tx:t.x,ty:t.y,k2:a.cat==='u'&&!U[a.type].siege?ATK_K:1});HK.sfxAt(a.cat==='b'?'volley':'arrow',a.x,a.y)}
// take buildings down for half their cost back (and anything queued in them)
const demoMsg=r=>(r.names[0]==='wall'?'Dismantled ':'Demolished ')+(r.names[0]==='wall'?r.n+' wall'+(r.n>1?'s':''):r.names[0])+(r.g+r.w+r.s?' · got back '+[r.g?r.g+'g':'',r.w?r.w+'w':'',r.s?r.s+'s':''].filter(Boolean).join(' '):'');
// demolishing: a building still going up is simply cancelled on the spot, full refund. A finished one is torn down by its own
// people (no laborer needed) over DEMO_T seconds, then half its cost comes back, unless it was under attack: a building hit in the
// last UNDER_FIRE seconds before it comes down gives nothing back, so nobody cashes out a tower the enemy is about to take.
const DEMO_T=6,UNDER_FIRE=6;
const underFire=b=>b.hitAt!=null&&gameTime-b.hitAt<UNDER_FIRE;
function orderDemolish(team,ids){
 const list=ids.map(id=>byId.get(id)).filter(e=>e&&!e.dead&&e.team===team&&e.cat==='b');if(!list.length)return null;
 const half=list.filter(e=>!e.complete),done=list.filter(e=>e.complete&&!(e.demoT>0));
 if(half.length){const r=simDismantle(team,half.map(e=>e.id));if(r)note(team,demoMsg(r))}
 for(const e of done){e.demoT=DEMO_T;e.demoQ=true;e.queue=e.queue||[]}
 return'ok'}
function demoTick(b,dt){b.demoT-=dt;if(b.demoT>0)return false;b.demoT=0;
 const hot=underFire(b),r=simDismantle(b.team,[b.id],hot);if(r)note(b.team,hot?(r.names[0]==='wall'?'Dismantled':'Demolished')+' '+r.names[0]+' · nothing back, it was under attack':demoMsg(r));return true}
function doDemo(u,o,d,dt){
 while(o.list.length){const e=byId.get(o.list[0]);if(e&&!e.dead&&e.team===u.team&&e.complete)break;o.list.shift();o.tm=0;u.path=null}
 if(!o.list.length){u.order={k:'idle'};u.path=null;return}
 const b=byId.get(o.list[0]),dur=b.type==='wall'?2:Math.max(4,(b.btime||B[b.type].time)*.2);
 if(adjRect(u,b)){u.path=null;u.fa=Math.atan2(b.y-u.y,b.x-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);o.tm=(o.tm||0)+dt;b.dprog=Math.min(1,o.tm/dur);b.dpT=gameTime;
  o.ht=(o.ht||0)-dt;if(o.ht<=0){o.ht=.9+Math.random()*.4;HK.sfxAt('hammer',b.x,b.y,b.team)}
  if(o.tm>=dur){o.list.shift();o.tm=0;const r=simDismantle(u.team,[b.id]);if(r)note(u.team,demoMsg(r))}
  return}
 if(!u.path)goTo(u,{rect:b});
 if((stepPath(u,dt,d.speed)&&!creep(u,b,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4){o.list.shift();o.f=0}}
}
function simDismantle(team,ids,noRefund){let g=0,w=0,st=0,n=0,names=[];
 for(const id of ids){const e=byId.get(id);if(!e||e.dead||e.team!==team||e.cat!=='b')continue;const c=e.type==='ruin'?{g:0,w:120,s:80}:costOf(e.type,team),f=e.type==='ruin'?1:e.complete&&!(peaceOn(team)&&WAR_SELL.includes(e.type))?.5:1;/* ruins of war: salvage 120 timber and 80 stone *//* at peace, the war machine sells for its full cost */g+=Math.floor(c.g*f);w+=Math.floor(c.w*f);st+=Math.floor((c.s||0)*f);n++;
  for(const q of e.queue||[]){const qc=(U[q]||RS[q]).cost;g+=qc.g;w+=qc.w;st+=qc.s||0}e.queue=[];
  names.push(e.type==='wall'?'wall':bName(e.type,team));
  if(e.type!=='wall'){e.demo=true;kill(e);continue}
  e.dead=true;e.hp=0;setOcc(e,0);for(let i=0;i<4;i++)HK.fx({k:'puff',x:e.x+(Math.random()-.5)*T*.6,y:e.y+(Math.random()-.5)*T*.6,t:0,d:.6+Math.random()*.4});
  const bw=byId.get(e.builder);if(bw&&!bw.dead&&bw.hidden){bw.hidden=false;placeOutRect(bw,e);bw.order={k:'idle'}}}
 if(!n)return null;if(noRefund){g=0;w=0;st=0}else refund(team,{g,w,s:st});HK.sfx('hammer',team);
 return{n,names,g,w,s:st}}
let BANE={};// who struck each kingdom's last blows, for the 'X defeats Y' herald
function kill(e){if(HK.fell&&e.team===0&&e.cat==='u')HK.fell(e);
 if(e.dead)return;e.dead=true;e.hp=0;if(e.carry&&e.carry.r==='egg'){const n=byId.get(e.carry.from);if(n&&!n.dead){n.egg=true;if(e.team>=0&&human(e.team))note(e.team,'Thy laborer fell and the egg rolled back into its nest.',true)}}if(e.team>=0&&e.lastHit!=null&&e.lastHit>=0&&e.lastHit!==e.team)BANE[e.team]=e.lastHit;
 if(e.cat==='u'){
  if(!U[e.type].scout){const mech=U[e.type].siege||U[e.type].bOnly||e.type==='wagon';/* the fallen lie where they drop, in a little pool of blood, and fade after about 16 seconds (Shane, Nov 26: twice as long); siege engines leave splintered wood instead */
   HK.decal({k:mech?'debris':'corpse',x:Math.round(e.x),y:Math.round(e.y),team:e.team,type:e.type,id:e.id,t:0,life:16,a:Math.random()<.5?1:-1})}
  if(QUAD){const a=STQ[e.team],b=STQ[e.lastHit];if(a)a.lost++;if(b&&e.lastHit!==e.team&&hostile(e.lastHit,e.team))b.kills++}
  else if(COOP){if(e.team===0)stats.lost++;else if(e.team===1)stats1.lost++;else if(e.team>2){if(e.lastHit===1)stats1.kills++;else stats.kills++}}
  else if(e.team===0){stats.lost++;if(stats1&&e.lastHit!==-1)stats1.kills++}else if(e.team!==2&&hostile(0,e.team)){stats.kills++;if(stats1)stats1.lost++}
  if(U[e.type].hero&&e.team>=0&&e.team!==2)heroCD[e.team]=gameTime+120;
  if(e.type==='wyrm'){const w=e.lastHit;if(w>=0&&w!==2&&R[w]){const h=ents.find(x=>!x.dead&&x.type==='hoard');const gold=h?h.gold:3500;if(h){h.dead=true;setOcc(h,0);for(let i=0;i<14;i++)HK.fx({k:'puff',x:h.x+(Math.random()-.5)*50,y:h.y+(Math.random()-.5)*40,t:0,d:.6+Math.random()*.5})}R[w].g+=gold;R[w].w+=1500;for(const kt of KINGS)note(kt,'The Elder Dragon has fallen! '+(w===0?'You claim':TEAM[w].name+' claims')+' its treasure.',w!==kt);HK.sfx('fanfare')}}
  HK.sfxAt(U[e.type].fly||e.team===2?'die':(FAC[e.team]==='hd'?'die_hd':'die_hg'),e.x,e.y);if(isHog(e))HK.sfxAt('hog',e.x,e.y,1);
 }else if(e.cat==='b'){
  if(e.team>0&&!e.demo&&!['wall','torch','road','plot'].includes(e.type)&&RUINS.length<40)RUINS.push([e.tx,e.ty,B[e.type].w,B[e.type].h]);
  setOcc(e,0);{const st=e.complete?1:Math.min(1,e.prog||0),bb={id:e.id,type:e.type,team:e.team,citadel:e.citadel,castle:e.castle,bastion:e.bastion,w:e.w,h:e.h},r={tx:e.tx,ty:e.ty,w:e.w,h:e.h};
  // walls just crumble; a dismantled building comes apart neatly and leaves a salvage pile; a destroyed one collapses in flames and leaves a burning wreck
  if(e.type==='wall')HK.decal({k:'rubble',...r,t:-1,life:50,s:e.id});
  else if(['torch','flowers','road','plot'].includes(e.type)){for(let i=0;i<5;i++)HK.fx({k:'puff',x:e.x+(Math.random()-.5)*T*.7,y:e.y+(Math.random()-.5)*T*.5,t:0,d:.6+Math.random()*.4})}/* small things have no painted sprite: the teardown drew the default one, a forge (Shane, Nov 27) */
  else if(e.demo){if(st>.02)HK.decal({k:'teardown',...r,t:0,life:3.2,st,b:bb});HK.decal({k:'salvage',...r,t:-2.2,life:45,s:e.id})}
  else{if(st>.02)HK.decal({k:'collapse',...r,t:0,life:1.4,st,b:bb});HK.decal({k:'wreck',...r,t:-.9,life:110,s:e.id,team:e.team,fire:st>.3?1:.4})}}
  for(let i=0;i<12;i++)HK.fx({k:'puff',x:e.x+(Math.random()-.5)*e.w*T*.8,y:e.y+(Math.random()-.5)*e.h*T*.8,t:0,d:.8+Math.random()*.6});
  const w=byId.get(e.builder);if(w&&!w.dead&&w.hidden){w.hidden=false;placeOutRect(w,e);w.order={k:'idle'}}
  if(QUAD){const b=STQ[e.lastHit];if(b&&hostile(e.lastHit,e.team))b.razed++}
  else if(COOP){if(e.team>2){if(e.lastHit===1)stats1.razed++;else stats.razed++}}else if(e.team!==0&&e.team!==2&&hostile(0,e.team))stats.razed++;else if(e.team===0&&stats1)stats1.razed++;
  HK.sfxAt('crash',e.x,e.y);
 }else if(e.cat==='c'){
  const w=e.lastHit,gold=CR[e.type].gold;HK.decal({k:'carcass',type:e.type,x:e.x,y:e.y,a:e.fa||0,t:0,life:22});
  if(w===0&&e.type==='bear'&&stats)stats.bears=(stats.bears||0)+1;
  if(HK.fresh&&HK.fresh()){if(w===0&&HK.meat)HK.meat(e);return}// Ashvale: game is meat for the stores, never gold (Shane, Dec 26)
  {const k=byId.get(e.lastBy);if(k&&k.settler&&!k.dead){k.settler.gold=(k.settler.gold||0)+gold;HK.fx({k:'gold',x:e.x,y:e.y-10,n:gold,team:-1,t:0,d:1.6});return}}
  if(w>=0&&w!==2&&R[w]){R[w].g+=gold;if(QUAD&&w>2&&STQ[w])STQ[w].gold+=gold;if(w===0)stats.gold=(stats.gold||0)+gold;else if(w===1&&stats1)stats1.gold=(stats1.gold||0)+gold;
   HK.fx({k:'gold',x:e.x,y:e.y-10,n:gold,team:w,t:0,d:1.6});HK.sfxAt('coin',e.x,e.y,w)}
 }else if(e.cat==='m'){
  setOcc(e,0);if(e.type==='mine'&&deco)for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const tx=e.tx+dx,ty=e.ty+dy;if(inMap(tx,ty)){const i=idx(tx,ty);deco[i]=6+dx+dy*2;HK.tile(tx,ty,i)}}// a caved-in pile of rubble from now on
  for(const u of ents)if(u.cat==='u'&&!u.dead&&u.hidden&&u.order.k==='gather'&&u.order.m===e.id){u.hidden=false;placeOutRect(u,e);u.order.ph=null;u.path=null}
  HK.noteSeen(e,'A gold mine has run dry');
 }
}

/* ---------- wildlife ----------
   Deer and rabbits graze near the woods by day and slip away at dusk. Nobody attacks them on their own;
   order troops onto one to hunt it, and whoever lands the killing blow gets a little gold. */
const CR={deer:{name:'Deer',hp:40,r:9,walk:20,run:76,fear:5,gold:15,max:9,herd:[2,4]},rabbit:{name:'Rabbit',hp:8,r:5,walk:14,run:68,fear:3.2,gold:5,max:14,herd:[1,3]}};
let critT=4;
// the Woodwose: the wild man of the woods (some call him Bigfoot). One per map, rarely seen, can't be harmed.
// bears: a few per map, far from the starting keeps. They charge anyone who comes near their den, hit very hard, and pay 200 gold to whoever kills one.
CR.bear={name:'Bear',hp:620,r:13,walk:18,run:72,fear:0,gold:200,max:2,herd:[1,1],armor:3,dmg:29,cd:1.5,aggro:4.5,leash:9};
let bearT=0;
function bearTick(dt){bearT-=dt;if(bearT>0)return;bearT=HK.fresh&&HK.fresh()?420:90;// a slain bear is replaced slowly
 const cap=HK.fresh&&HK.fresh()?3:Math.max(1,Math.round(CR.bear.max*MW*MH/5184));/* few, tough and worth it (Shane, Dec 28) */let have=ents.filter(e=>!e.dead&&e.type==='bear'&&!e.oldG).length;
 for(let n=0;n<(gameTime<5?cap:1)&&have<cap;n++){const p=wwSpot(14,5);if(!p)break;have++;
  addEnt({cat:'c',type:'bear',team:-1,x:p[0],y:p[1],hp:CR.bear.hp,maxHp:CR.bear.hp,fa:rng()*TAU,anim:0,mv:false,wt:2,go:0,run:0,rest:0,sc:0,hurt:0,cd:0,lunge:0,born:gameTime,den:{x:p[0],y:p[1]}})}}
/* ---------- rain and lightning ----------
   Showers come and go (the same for every player). Some are thunderstorms: every so often a bolt hits near a random spot,
   and like real lightning it takes the tallest thing there: a tower or keep, a big building, a Colossus, a tree, then anyone.
   Struck trees and buildings catch fire; the rain puts it out before long (trees burn down and are gone).
   A Colossus that takes a bolt is storm-charged for good: twice as fast on his feet and with his hammer. */
let RAIN={on:false,next:420,end:0,storm:false,bt:0},FIRES=[],RUINS=[];/* RUINS: where enemy buildings fell in the war, for Act II's ruins */
/* ---------- lands ----------
   Every land is one profile the whole game reads (see the Lands design doc in the Ashvale Wars project).
   The Highguard Lowlands is today's map and has no twists. The campaign is always fought in the Lowlands. */
let LAND='low';
const LANDS={
 low:{name:'Ashvale',boost:null,cons:[],storm:'Rain, thunderstorms and the odd tornado'},
 reach:{name:'The Ashen Reach',goldMul:1.3,farm:3,ash:true,lava:true,noTorn:true,
  boost:'Rich ore: every load of gold is worth 30% more',
  cons:['Poor soil: each farm feeds only 3 people','Unstable ground: lava splits the earth'],
  storm:'Ash storms: drifting embers set buildings alight'},
 peaks:{name:'The Frozen Peaks',stoneMul:1.3,snow:true,noTorn:true,
  boost:'Rich quarries: every load of stone is worth 30% more',
  cons:['Deep snow: everyone walks slower until paths are worn','Wild young dragons nest in the heights'],
  storm:'Snowstorms: everyone slows even more while they blow',nests:true},
 thorn:{name:'Thornwood',woodMul:1.3,regrow:true,thorn:true,fog:true,noTorn:true,
  boost:'Living forest: every load of timber is worth 30% more, and felled trees grow back',
  cons:['Creeping thorns: thickets spread over paths and toward thy homes','Thorns bleed: anyone walking through a thicket gets hurt'],
  storm:'Fog: everyone sees less while it lies over the wood'}
};
const LP=()=>LANDS[LAND]||LANDS.low;
const bSup=t=>t==='farm'&&LP().farm?LP().farm:B[t].supply;
/* lava fissures (the Ashen Reach): a crack glows and smokes for 10 s, then splits open. The lava burns anyone on it and blocks
   the way for about a minute, then cools into black rock. Only ever on open ground or roads, never under or beside a building. */
let FISS=[],fissT=260,HOT=null;
// how many lava tiles touch each tile (lava counts itself): anything above zero is deadly to stand on
function hotAdd(i,d){if(!HOT||HOT.length!==N)HOT=new Uint8Array(N);const x=i%MW,y=(i/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(x+dx,y+dy)){const j=idx(x+dx,y+dy);HOT[j]=Math.max(0,HOT[j]+d)}}
function hotRebuild(){HOT=new Uint8Array(N);for(let i=0;i<N;i++)if(terrain[i]===5)hotAdd(i,1)}
function fissOk(x,y){if(!inMap(x,y))return false;const i=idx(x,y);if(terrain[i]!==0||occ[i]!==0||deco[i]===20)return false;
 for(const e of ents){if(e.dead||(e.cat!=='b'&&e.cat!=='m'))continue;const pad=e.type==='keep'?8:2;if(x>=e.tx-pad&&x<e.tx+e.w+pad&&y>=e.ty-pad&&y<e.ty+e.h+pad)return false}return true}
function newFiss(){
 for(let tr=0;tr<80;tr++){const x=2+Math.floor(rng()*(MW-4)),y=2+Math.floor(rng()*(MH-4));if(!fissOk(x,y))continue;
  const a=rng()*TAU,len=5+Math.floor(rng()*5),tiles=[];let fx=x+.5,fy=y+.5;
  for(let k=0;k<len*2&&tiles.length<len;k++){const tx=Math.floor(fx),ty=Math.floor(fy);if(!fissOk(tx,ty)&&!tiles.includes(idx(tx,ty)))break;const i=idx(tx,ty);if(!tiles.includes(i))tiles.push(i);const b=a+(rng()-.5)*.9;fx+=Math.cos(b)*.7;fy+=Math.sin(b)*.7}
  if(tiles.length<4)continue;
  const prev=tiles.map(i=>deco[i]);for(const i of tiles)deco[i]=20;for(const i of tiles)HK.tile(i%MW,(i/MW)|0,i);// all first, then redraw, so each piece joins its neighbours
  FISS.push({tiles,prev,ph:'warn',t:10});
  // the warning is the phone's to give, and only if the crack is on screen (see redrawTile)
  return true}
 return false}
function fissTick(dt){if(!LP().lava||CLASSIC)return;if(FISS.length&&(!HOT||HOT.length!==N))hotRebuild();
 coolFade(dt);
 fissT-=dt;if(fissT<=0){fissT=40+rng()*40;if(FISS.length<5)newFiss()}// about one a minute, up to five open at once
 for(let k=FISS.length-1;k>=0;k--){const f=FISS[k];f.t-=dt;if(f.ph!=='warn'&&!f.gen){f.gen=f.tiles.map(()=>0);f.n0=f.tiles.length;f.st=3}
  if(f.ph==='warn'){
   botDodge(f.tiles);
   if(f.t<=0){f.ph='flow';f.t=50+rng()*20;f.gen=[];f.st=2.5;f.n0=f.tiles.length;const add=f.tiles.filter(i=>occ[i]===0);f.tiles=[];lavaOn(f,add,0);
    const c=f.tiles[f.tiles.length>>1];if(c!=null){HK.sfxAt('crash',(c%MW+.5)*T,(((c/MW)|0)+.5)*T);for(let q=0;q<8;q++){const j=f.tiles[(q*7)%f.tiles.length];HK.fx({k:'puff',x:(j%MW+.5)*T+(rng()-.5)*20,y:(((j/MW)|0)+.5)*T+(rng()-.5)*20,t:0,d:.6+rng()*.5})}}}}
  else if(f.ph==='flow'){if(((gameTime*5)|0)%2===0)lavaBurn();
   // the lava wells out of the crack and spreads, a ring at a time, slow enough to walk away from
   // the lava wells out and spreads a ring at a time: the next ring glows for 2 s first, so there's time to step back
   if(f.pend&&f.pend.length){botDodge(f.pend);f.pt-=dt;if(f.pt<=0){const p=f.pend.filter(i=>deco[i]===20&&terrain[i]===0);f.pend=[];lavaOn(f,p,f.g)}}
   f.st-=dt;const g=(f.g||0);if(f.st<=0&&!(f.pend&&f.pend.length)&&g<5&&f.tiles.length<f.n0*3){f.st=3+rng()*1.5;f.g=g+1;const cand=new Set();
    for(const i of f.tiles){const x=i%MW,y=(i/MW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(fissOk(nx,ny)&&terrain[idx(nx,ny)]===0)cand.add(idx(nx,ny))}}
    const pick=[...cand].filter(()=>rng()<(g<2?.5:.3)).slice(0,Math.max(0,f.n0*3-f.tiles.length));if(pick.length){for(const i of pick)deco[i]=20;redrawLava(pick);f.pend=pick;f.pt=2}}
   // then it cools from the edges in
   if(f.t<=0){f.ph='cool';f.t=0}}
  else if(f.ph==='cool'&&f.t<=0){if(f.pend&&f.pend.length){const p=f.pend.filter(i=>deco[i]===20);for(const i of p)deco[i]=0;redrawLava(p);f.pend=[]}f.t=1.4;const mg=Math.max(...f.gen);const cool=f.tiles.filter((i,q)=>f.gen[q]===mg&&terrain[i]===5);
   for(const i of cool){terrain[i]=0;deco[i]=21;hotAdd(i,-1)}const keep=f.tiles.map((i,q)=>[i,f.gen[q]]).filter(([i,gq])=>gq!==mg);f.tiles=keep.map(x=>x[0]);f.gen=keep.map(x=>x[1]);
   redrawLava(cool);if(!f.tiles.length)FISS.splice(k,1)}}}
// turn tiles to lava: anyone standing there is burned and thrown clear, anyone whose path crosses it finds another way
/* cooled lava sits black for a while, then weathers back through three lighter shades to plain ground */
let coolT=0;function coolFade(dt){coolT-=dt;if(coolT>0)return;coolT=5;const ch=[];
 for(let i=0;i<N;i++){const d=deco[i];if(d!==21&&(d<24||d>26))continue;if(rng()>(d===21?.05:.1))continue;deco[i]=d===21?24:d===26?0:d+1;ch.push(i)}
 for(const i of ch)HK.tile(i%MW,(i/MW)|0,i)}
function lavaOn(f,add,gen){const set=new Set();for(const i of add){if(occ[i]!==0||terrain[i]===5)continue;terrain[i]=5;deco[i]=0;treeWood[i]=0;set.add(i);f.tiles.push(i);f.gen.push(gen);hotAdd(i,1)}
 if(!set.size)return;redrawLava([...set]);
 for(const u of ents)if(!u.dead&&u.cat==='u'&&u.path)for(let q=u.pi;q<u.path.length;q++){const p=u.path[q];if(HOT[idx(clamp(tileOf(p[0]),0,MW-1),clamp(tileOf(p[1]),0,MH-1))]){u.path=null;break}}// find a way round
 lavaBurn()}
/* lava is so hot that anything on it or within a tile of it catches fire and burns to death in a couple of seconds (flyers are high enough to be safe) */
function lavaBurn(){if(!HOT)return;for(const u of ents){if(u.dead||u.fire||(u.cat!=='u'&&u.cat!=='c'))continue;if(u.cat==='u'&&(U[u.type].fly||u.hidden))continue;
  const i=idx(clamp(tileOf(u.x),0,MW-1),clamp(tileOf(u.y),0,MH-1));if(!HOT[i])continue;u.fire=1.8;
  if(u.cat==='u'&&u.team>=0&&human(u.team))note(u.team,'Thy '+(u.settler?'settler':uName(u.type,u.team))+' got too close to the lava and caught fire!',true)}}
function fireTick(dt){for(const u of ents){if(u.dead||!u.fire)continue;u.fire-=dt;if(rng()<dt*3)HK.fx({k:'puff',x:u.x,y:u.y-10,t:0,d:.5});if(u.fire<=0){u.fire=0;TSTRIKE=true;hit(null,u,(u.hp||1)+999);TSTRIKE=false;if(!u.dead){u.hp=0;kill(u)}}}}
// redraw changed tiles and their neighbours, so the cracks join up (and break apart) cleanly
function redrawLava(list){const all=new Set();for(const i of list){const x=i%MW,y=(i/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(x+dx,y+dy))all.add(idx(x+dx,y+dy))}for(const i of all)HK.tile(i%MW,(i/MW)|0,i)}
// the computer's troops see the glow too and step well clear of it
function botDodge(tiles){if(!tiles.length||((gameTime*4)|0)%4!==0)return;for(const u of ents){if(u.dead||u.cat!=='u'||human(u.team)||U[u.type].fly||u.team<0)continue;const tx=clamp(tileOf(u.x),0,MW-1),ty=clamp(tileOf(u.y),0,MH-1);if(!tiles.some(i=>Math.abs(i%MW-tx)<=1&&Math.abs(((i/MW)|0)-ty)<=1))continue;const s=safeNear(u,tiles);if(s){u.x+=(s[0]-u.x)*.5;u.y+=(s[1]-u.y)*.5;u.path=null}}}
// the nearest open tile off a fissure (to step or be thrown clear)
function safeNear(u,tiles){const tx=tileOf(u.x),ty=tileOf(u.y);let best=null,bd=1e9;
 for(let y=ty-3;y<=ty+3;y++)for(let x=tx-3;x<=tx+3;x++){if(!walk(x,y))continue;const i=idx(x,y);if(tiles.some(j=>Math.abs(j%MW-x)<=1&&Math.abs(((j/MW)|0)-y)<=1))continue;const d=(x-tx)**2+(y-ty)**2;if(d<bd){bd=d;best=[(x+.5)*T,(y+.5)*T]}}
 return best}
/* ---------- the Frozen Peaks: old dragon nests, eggs to steal, wild young dragons, and the Elder Dragon on the wing ----------
   Nests sit about as far from every Keep as each other (fair to all), well away from bases. About half hold an egg, and each egg
   has a young dragon guarding it: it attacks anything that comes close but never hunts bases. A laborer can carry an egg home
   to a finished Dragon Roost, where it hatches into a dragon of thine own. */
let PK={next:0,fly:0};const HATCH=180;// seconds an egg takes to hatch in the Roost (one at a time)
// the Peaks' streams, rivers and ponds are frozen and can be walked on; only the middle of a big lake stays open water
function freezeWater(){if(!LP().nests||CLASSIC)return;const deep=(tx,ty)=>{for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=tx+dx,y=ty+dy;if(!inMap(x,y)||(terrain[idx(x,y)]!==2&&terrain[idx(x,y)]!==6))return false}return true};
 const ice=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=idx(x,y);if(terrain[i]===4||(terrain[i]===2&&!deep(x,y)))ice.push(i)}for(const i of ice){terrain[i]=6;if(deco[i]===2)deco[i]=0}}
/* paths worn through the snow: tiles walked over again and again show the dirt underneath (and lose the snow's slowdown);
   left alone they fill back in with snow, faster in a snowstorm */
let WEAR=new Map(),wearT=0;
function wearTick(dt){wearT-=dt;if(wearT>0)return;wearT=.5;
 for(const u of ents){if(u.dead||u.cat!=='u'||u.hidden||U[u.type].fly)continue;const m=u.wx!=null&&Math.hypot(u.x-u.wx,u.y-u.wy)>4;u.wx=u.x;u.wy=u.y;if(!m)continue;
  const tx=tileOf(u.x),ty=tileOf(u.y);if(!inMap(tx,ty))continue;const i=idx(tx,ty);if(terrain[i]!==0||(deco[i]!==0&&deco[i]!==1&&deco[i]!==23))continue;
  const w=Math.min(40,(WEAR.get(i)||0)+1);WEAR.set(i,w);if(w>=12&&deco[i]!==23){deco[i]=23;wearDraw(i)}}
 const fade=(RAIN.on&&RAIN.snow?.35:.09)*.5*4;// every 2 s
 if(((gameTime*2)|0)%4===0)for(const [i,w] of WEAR){const v=w-fade;if(v<=4&&deco[i]===23){deco[i]=0;wearDraw(i)}if(v<=0)WEAR.delete(i);else WEAR.set(i,v)}}
function wearDraw(i){const x=i%MW,y=(i/MW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(x+dx,y+dy))HK.tile(x+dx,y+dy,idx(x+dx,y+dy))}
function makeNests(){if(!LP().nests||CLASSIC)return;
 // fair to every kingdom: each gets an egg nest the same distance out from its own Keep (and farther from everyone else's);
 // with two kingdoms one more egg sits halfway between them; a few empty, broken nests are scattered for show
 const ks=KINGS.map(t=>ents.find(e=>e.type==='keep'&&e.team===t)).filter(Boolean),wy=ents.find(e=>e.type==='wyrm'),used=[];
 const free=(x,y)=>walk(x,y)&&walk(x+1,y)&&walk(x,y+1)&&walk(x+1,y+1)&&terrain[idx(x,y)]===0&&terrain[idx(x+1,y+1)]===0&&deco[idx(x,y)]!==2&&!used.some(q=>Math.hypot(q[0]-x,q[1]-y)<9)&&!(wy&&Math.hypot((x+1)*T-wy.x,(y+1)*T-wy.y)<11*T);
 const pick=test=>{const c=[];for(let y=4;y<MH-5;y++)for(let x=4;x<MW-5;x++)if(free(x,y)&&test((x+1)*T,(y+1)*T))c.push([x,y]);return c.length?c[(rng()*c.length)|0]:null};
 const D=Math.min(26,Math.max(18,Math.round(Math.min(MW,MH)*.24))),eggs=[];
 for(const k of ks){const p=pick((px,py)=>{const d=Math.hypot(px-k.x,py-k.y)/T;return d>=D-2&&d<=D+2&&ks.every(o=>o===k||Math.hypot(px-o.x,py-o.y)/T>=d+6)});if(p){used.push(p);eggs.push(p)}}
 if(ks.length===2){const p=pick((px,py)=>{const a=Math.hypot(px-ks[0].x,py-ks[0].y)/T,b=Math.hypot(px-ks[1].x,py-ks[1].y)/T;return Math.abs(a-b)<2.5&&Math.min(a,b)>=18});if(p){used.push(p);eggs.push(p)}}
 const empties=[];for(let i=0;i<(MW>=100?3:2);i++){const p=pick((px,py)=>ks.every(o=>Math.hypot(px-o.x,py-o.y)>=15*T));if(p){used.push(p);empties.push(p)}}
 for(const [x,y,egg] of [...eggs.map(p=>[p[0],p[1],true]),...empties.map(p=>[p[0],p[1],false])]){const nest=addEnt({cat:'n',type:'nest',team:-1,tx:x,ty:y,w:2,h:2,x:(x+1)*T,y:(y+1)*T,egg,hp:1,maxHp:1});
  if(egg){const d=mkUnit('dragon',2,nest.x+T*1.5,nest.y-T);d.wild=true;d.sc=.8;d.maxHp=d.hp=300;d.lair={x:nest.x,y:nest.y};d.guardR=6*T;d.nest=nest.id;d.fa=rng()*TAU}}
 PK={next:300+rng()*120,fly:0}}
function eggRoost(t,u){let best=null,bd=1e18;for(const e of ents)if(!e.dead&&e.cat==='b'&&e.type==='roost'&&e.complete&&e.team===t){const d=u?(e.x-u.x)**2+(e.y-u.y)**2:0;if(d<bd){bd=d;best=e}}return best}
function doEgg(u,o,d,dt){
 if(!u.carry||u.carry.r!=='egg'){const n=byId.get(o.n);
  if(!n||n.dead||!n.egg){if(u.team>=0&&human(u.team)&&!o.told)note(u.team,'There is no egg left in that nest');u.order={k:'idle'};u.path=null;return}
  if(!eggRoost(u.team)){if(human(u.team))note(u.team,'Build a Dragon Roost first: that is where the egg can hatch');u.order={k:'idle'};u.path=null;return}
  if(Math.hypot(u.x-n.x,u.y-n.y)<T*1.3){u.path=null;u.fa=Math.atan2(n.y-u.y,n.x-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);o.tm=(o.tm||0)+dt;
   if(o.tm>=2.5){n.egg=false;u.carry={r:'egg',n:1,from:n.id};o.tm=0;HK.sfxAt('sel',n.x,n.y,u.team);if(human(u.team))note(u.team,'Thy laborer has the egg! Get him home to the Roost.')
    for(const w of ents)if(!w.dead&&w.wild&&w.nest===n.id&&w.order.k==='idle'){w.order={k:'attack',t:u.id,auto:true,home:w.lair}}}// the mother notices
   return}
  if(!u.path)goTo(u,{x:n.x,y:n.y});if(stepPath(u,dt,d.speed)){u.path=null;o.f=(o.f||0)+1;if(o.f>6){u.order={k:'idle'}}}return}
 const r=eggRoost(u.team,u);if(!r){if(human(u.team))note(u.team,'Thy Dragon Roost is gone: the egg goes back to its nest');const n=byId.get(u.carry.from);if(n&&!n.dead)n.egg=true;u.carry=null;u.order={k:'idle'};return}
 if(adjRect(u,r)){u.carry=null;u.path=null;u.order={k:'idle'};(r.hatch=r.hatch||[]).push(HATCH);HK.sfxAt('sel',r.x,r.y,u.team);if(human(u.team))note(u.team,'The egg is safe in thy Roost. It will hatch in about '+Math.round(HATCH*r.hatch.length/60)+' minutes.');return}
 if(!u.path)goTo(u,{rect:r});if((stepPath(u,dt,d.speed)&&!creep(u,r,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>6)u.order={k:'idle'}}}
function peaksTick(dt){if(!LP().nests||CLASSIC)return;wearTick(dt);
 // eggs hatch slowly in the Roost's warmth
 for(const b of ents){if(b.dead||b.type!=='roost'||!b.hatch||!b.hatch.length)continue;b.hatch[0]-=dt;if(b.hatch[0]<=0){b.hatch.shift();const dr=mkUnit('dragon',b.team,b.x,b.y);placeOutRect(dr,b,null,null);HK.fx({k:'puff',x:b.x,y:b.y,t:0,d:.8});HK.sfxAt('dragon_roar',b.x,b.y,b.team);if(human(b.team))note(b.team,'The egg has hatched at thy Roost! A dragon of thine own.',true)}}
 // the computer kingdoms go after eggs too, once they have a Roost
 PK.ai=(PK.ai||0)-dt;if(PK.ai<=0){PK.ai=12;for(const t of KINGS){if(human(t)||!eggRoost(t))continue;if(ents.some(u=>!u.dead&&u.team===t&&u.order&&u.order.k==='egg'))continue;
   const k=ents.find(e=>!e.dead&&e.team===t&&e.type==='keep');if(!k)continue;const nests=ents.filter(n=>!n.dead&&n.cat==='n'&&n.egg).sort((a,b)=>Math.hypot(a.x-k.x,a.y-k.y)-Math.hypot(b.x-k.x,b.y-k.y));if(!nests.length||rng()<.5)continue;
   const w=ents.filter(u=>!u.dead&&u.team===t&&u.type==='worker'&&!u.carry&&!u.hidden).sort((a,b)=>Math.hypot(a.x-nests[0].x,a.y-nests[0].y)-Math.hypot(b.x-nests[0].x,b.y-nests[0].y))[0];if(w){w.order={k:'egg',n:nests[0].id};w.path=null}}}
 // the Elder Dragon: this is her country, so now and then she takes wing over it (she only fights if someone attacks her)
 const wy=ents.find(e=>!e.dead&&e.type==='wyrm');if(!wy||wy.raidCtl)return;
 if(wy.tour){wy.soar=true;wy.order={k:'idle'};wy.path=null;if(!wy.tw){wy.tw=wy.tour.shift();if(!wy.tw){wy.tour=null;wy.soar=false;wy.fa=rng()*TAU;return}}
  /* in the air: straight over troops, trees and walls */const dx=wy.tw[0]-wy.x,dy=wy.tw[1]-wy.y,dd=Math.hypot(dx,dy),st=Math.min(dd,80*dt);if(dd<4)wy.tw=null;else{wy.x+=dx/dd*st;wy.y+=dy/dd*st;wy.fa=Math.atan2(dy,dx);wy.mv=true;wy.anim=(wy.anim||0)+dt}return}
 if(gameTime>=PK.next&&wy.order.k==='idle'&&wy.hp>=wy.maxHp*.8&&wy.lair){PK.next=gameTime+260+rng()*160;PK.fly++;
  const c=[MW*T/2,MH*T/2];wy.tour=[0,1,2].map(()=>{const a=rng()*TAU,r=T*(8+rng()*Math.min(MW,MH)*.25);return[clamp(c[0]+Math.cos(a)*r,3*T,MW*T-3*T),clamp(c[1]+Math.sin(a)*r,3*T,MH*T-3*T)]});wy.tour.push([wy.lair.x,wy.lair.y]);
  HK.sfxAt('wyrm_roar',wy.x,wy.y,-1);for(const t of KINGS)if(human(t))note(t,'The Elder Dragon takes wing over the Peaks!',true)}}
/* ash storms (the Ashen Reach, instead of rain): dark ash drifts over the land and now and then an ember sets a building alight */
function ember(){const bs=ents.filter(b=>!b.dead&&b.cat==='b'&&b.complete&&b.team>=0&&!b.burn&&!['wall','road','plot','torch','paddock','garden'].includes(b.type));if(!bs.length)return;
 const b=bs[(rng()*bs.length)|0];b.burn=12+rng()*12;TSTRIKE=true;hit(null,b,b.maxHp*.04);TSTRIKE=false;if(b.type==='keep'&&!b.dead)b.hp=Math.max(b.hp,Math.round(b.maxHp/3));
 HK.fx({k:'puff',x:b.x,y:b.y-b.h*T*.3,t:0,d:.8});if(!b.dead&&human(b.team))note(b.team,'Embers on the ash wind set thy '+bName(b.type,b.team)+' alight!',true)}
const TALL={tower:7,keep:6,castle:6,wyrmlair:0,wall:1,torch:1.5,road:0,plot:0,paddock:.5};
/* the realm's hidden mood (set by the page from favour, Shane, Dec 8): a happy realm gets less rain and more game, a despairing one more rain and less */
let RAIN_GAP=1,RAIN_LEN=1,WILD_MUL=1;
function rainTick(dt){
 if(TORN&&TORN.ph!=='fade'&&!RAIN.on){RAIN.on=true;RAIN.end=gameTime+30;RAIN.bt=12+rng()*8}// let the rain roll in before the first bolt
 if(TORN&&TORN.ph!=='fade')RAIN.storm=!!TORN.lt;// only some tornadoes bring lightning (about 1 in 3, and those are milder)
 if(TORN)RAIN.torn=true;// a tornado's storm (lightning only kindles buildings away from the funnel, see TORN_CALM)
 if(TORN&&TORN.ph!=='fade')RAIN.end=Math.max(RAIN.end,gameTime+20);
 if(!RAIN.on&&gameTime>=RAIN.next){RAIN.on=true;RAIN.end=gameTime+(35+rng()*150)*RAIN_LEN;RAIN.ash=!!LP().ash;RAIN.snow=!!LP().snow;RAIN.fog=!!LP().fog;RAIN.fogL=RAIN.fog?(rng()<.68?1:2):0;RAIN.storm=!RAIN.ash&&!RAIN.snow&&!RAIN.fog&&rng()<.45;RAIN.bt=RAIN.ash?8+rng()*10:12+rng()*10}// the first bolt waits until the rain is plainly falling
 if(RAIN.on&&RAIN.ash){RAIN.bt-=dt;if(RAIN.bt<=0){RAIN.bt=14+rng()*22;ember()}}
 if(RAIN.on&&gameTime>=RAIN.end){RAIN.on=false;RAIN.storm=false;RAIN.torn=false;RAIN.ash=false;RAIN.snow=false;RAIN.fog=false;RAIN.next=gameTime+(300+rng()*600)*RAIN_GAP}
 if(RAIN.on&&RAIN.storm){RAIN.bt-=dt;if(RAIN.bt<=0){RAIN.bt=10+rng()*22;bolt()}}
 for(let i=FIRES.length-1;i>=0;i--){const f=FIRES[i];f.t-=dt;if(f.t<=0){FIRES.splice(i,1);if(terrain[f.i]===1){fellTree(f.i);HK.decal({k:'scorch',x:(f.i%MW+.5)*T,y:(((f.i/MW)|0)+.5)*T,t:0,life:90,r:22})}}}
 for(const b of ents)if(b.burn>0&&!b.dead&&b.cat==='b'){b.burn-=dt;TSTRIKE=true;if(rng()<dt)hit(null,b,Math.max(3,b.maxHp*.005));TSTRIKE=false;if(b.type==='keep'&&!b.dead)b.hp=Math.max(b.hp,Math.round(b.maxHp/3));if(b.burn<=0)b.burn=0}}
function bolt(){let cx=0,cy=0;for(let k=0;k<20;k++){cx=(2+rng()*(MW-4))*T;cy=(2+rng()*(MH-4))*T;if(terrain[idx(tileOf(cx),tileOf(cy))]!==2)break}
 const R=3.5*T;let best=null,bh=-1;const pick=(h,o)=>{h+=rng()*.3;if(h>bh){bh=h;best=o}};
 for(const e of ents){if(e.dead||e.hidden||e.cat==='m')continue;
  if(e.cat==='b'){if(rectDist(cx,cy,e)>R)continue;pick(TALL[e.type]!=null?TALL[e.type]:Math.max(e.w,e.h)+1,e);continue}
  if(Math.hypot(e.x-cx,e.y-cy)>R)continue;if(e.cat==='u'&&U[e.type].fly)continue;
  pick(e.type==='giant'?4.5:e.cat==='u'&&(e.type==='knight'||e.horse)?1.6:1,e)}
 const ctx_=tileOf(cx),cty=tileOf(cy);for(let y=cty-3;y<=cty+3;y++)for(let x=ctx_-3;x<=ctx_+3;x++)if(inMap(x,y)&&terrain[idx(x,y)]===1&&Math.hypot((x+.5)*T-cx,(y+.5)*T-cy)<R)pick(2.5,{tree:idx(x,y),x:(x+.5)*T,y:(y+.5)*T});
 let x=cx,y=cy;TSTRIKE=true;
 if(best&&best.tree!=null){x=best.x;y=best.y;if(!FIRES.some(f=>f.i===best.tree))FIRES.push({i:best.tree,t:14+rng()*10})}
 else if(best&&best.cat==='b'){x=best.x;y=best.y-best.h*T*.3;const keep=best.type==='keep';hit(null,best,best.maxHp*(keep?.07:.14));if(!best.dead&&!(TORN&&Math.hypot(best.x-TORN.x,best.y-TORN.y)<TORN_CALM)){best.burn=16+rng()*12;if(keep)best.hp=Math.max(best.hp,Math.round(best.maxHp/3))}
  if(best.team>=0)note(best.team,'Lightning struck thy '+bName(best.type,best.team)+(best.dead?' and brought it down!':best.burn>0?'! It has caught fire.':'!'),true)}
 else if(best){x=best.x;y=best.y;
  if(best.team>=0&&!selfRun(best)&&!(best.type==='giant'&&!best.charged))note(best.team,'Lightning struck thy '+(best.settler?'settler':uName(best.type,best.team))+'!',true);
  if(best.type==='giant'){hit(null,best,40);if(!best.dead&&!best.charged){best.charged=true;if(best.team>=0)HK.note(best.team,uName('giant',best.team)+' was struck by lightning and lives! Storm-charged, he now moves and swings twice as fast.',true)}}
  else hit(null,best,70)}
 TSTRIKE=false;HK.fx({k:'bolt',x,y,t:0,d:.6,s:(rng()*1e6)|0});HK.sfxAt('thunder',x,y,-1)}
/* ---------- tornadoes ----------
   Rare (about one in a long game, never in the first 12 minutes or in the campaign). One forms over the land for ~15 s
   (everyone is warned and it shows on the minimap), then touches down and wanders across the map for a minute,
   tearing up trees, flinging troops and battering what it crosses (buildings are left standing, and its lightning starts no fires). Where it goes is luck: some miss every kingdom.
   A keep is battered but never brought below a third of its walls by the wind alone. Flyers are caught too: whirled round, hurt and flung out, still aloft. */
let TORN=null,tornT=720,TSTRIKE=false;const TORN_CALM=6*T;// near the funnel the wind and rain snuff fires and lightning won't kindle a building; farther off it burns as usual
function tornTick(dt){if(CLASSIC||LP().noTorn)return;
 if(!TORN){tornT-=dt;if(tornT>0)return;tornT=60;if(rng()<1/28&&!(HK.noTorn&&HK.noTorn()))tornSpawn();return}/* no tornadoes in the snow (Shane, Dec 23) */
 const o=TORN;o.t+=dt;
 if(o.ph==='form'){if(o.t>=(typeof __balloon==='function'&&__balloon()?40:15)){o.ph='go';o.t=0;for(const t of [0,1])HK.note(t,'The tornado has touched down!',true)}return}
 if(o.ph==='go'){o.a+=(rng()-.5)*1.4*dt+Math.sin(gameTime*.3+o.seed)*.25*dt;const sp=o.sp*T;
  o.x+=Math.cos(o.a)*sp*dt;o.y+=Math.sin(o.a)*sp*dt;
  const m=2*T;if(o.x<m||o.y<m||o.x>MW*T-m||o.y>MH*T-m){o.a+=Math.PI*(.6+rng()*.4);o.x=Math.max(m,Math.min(MW*T-m,o.x));o.y=Math.max(m,Math.min(MH*T-m,o.y))}
  o.pt-=dt;if(o.pt<=0){o.pt=.4;tornStrike(o)}
  o.tt-=dt;if(o.tt<=0){o.tt=1;o.trail.push([Math.round(o.x),Math.round(o.y)]);if(o.trail.length>140)o.trail.shift()}
  if(o.t>o.life){o.ph='fade';o.t=0;for(const t of [0,1])HK.note(t,'The tornado has blown itself out.')}return}
 if(o.ph==='fade'&&o.t>5){TORN=null;tornT=60*18}}
function tornSpawn(){const keeps=ents.filter(e=>!e.dead&&e.type==='keep');
 for(let k=0;k<40;k++){const tx=4+((rng()*(MW-8))|0),ty=4+((rng()*(MH-8))|0);if(terrain[idx(tx,ty)]===2)continue;
  const x=(tx+.5)*T,y=(ty+.5)*T;if(keeps.some(b=>Math.hypot(b.x-x,b.y-y)<14*T))continue;
  // aim it across the middle of the map, give or take: sometimes it finds a kingdom, sometimes only forest
  const a=Math.atan2(MH*T/2-y,MW*T/2-x)+(rng()-.5)*1.6;
  TORN={ph:'form',t:0,x,y,a,sp:.75+rng()*.35,life:45+rng()*35,pt:0,tt:0,trail:[],seed:rng()*9,lt:rng()<.3};TORN.pow=TORN.lt?.45+rng()*.3:.6+rng()*.6;// each tornado is different: a weak one now and then, a fierce one now and then; one that brings lightning is always on the mild side, so the two seldom flatten a town together
  for(const t of [0,1])HK.note(t,'A tornado is forming! Watch the minimap and keep clear of its path.',true);return}}
function tornStrike(o){const R=1.7*T;TSTRIKE=true;for(const b of ents)if(b.burn>0&&Math.hypot(b.x-o.x,b.y-o.y)<TORN_CALM)b.burn=0;
 for(const e of ents){if(e.dead||e.cat==='m'||e.hidden)continue;
  if(e.cat==='b'){const d=rectDist(o.x,o.y,e);if(d>R*.7)continue;const keep=e.type==='keep',fl=e.type==='cabin'?0:Math.round(e.maxHp*(keep?1/3:.2));if(fl&&e.hp<=fl)continue;const pw=o.pow||1,pm=e.minHp;e.minHp=fl;hit(null,e,(keep?20:50)*pw);e.minHp=pm;continue}// wind batters buildings but never flattens them (a keep keeps a third of its walls, anything else a fifth), except a settler's cabin, which can be blown away
  if(e.type==='woodwose')continue;const fly=e.cat==='u'&&U[e.type].fly;
  const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy);if(d>R)continue;
  hit(null,e,(e.type==='giant'?7:14)*(o.pow||1));if(e.dead)continue;
  // flung around the funnel and outward
  const a=Math.atan2(dy,dx)+1.2,f=T*(fly?.9+rng()*.6:.55+rng()*.4),nx=e.x+Math.cos(a)*f,ny=e.y+Math.sin(a)*f;if(fly?inMap(tileOf(nx),tileOf(ny)):walk(tileOf(nx),tileOf(ny))){e.x=nx;e.y=ny;e.path=null}}
 TSTRIKE=false;
 const cx=tileOf(o.x),cy=tileOf(o.y);for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)if(inMap(x,y)&&terrain[idx(x,y)]===1&&rng()<.3)fellTree(idx(x,y))}
/* ---------- the wolf pack ----------
   One pack of 5-6 wolves dens deep in the woods. By day they rest near the den and only snap at those who come too close.
   At night they range far and hunt together: when one goes for a soldier, the whole pack follows. Like the night creatures,
   they won't step into firelight, and they scatter from Colossi and dragons. A wiped-out pack is replaced after a while. */
CR.wolf={name:'Wolf',hp:75,r:9,walk:24,run:94,fear:0,gold:30,max:0,herd:[1,1],armor:0,dmg:8,cd:1.05,aggro:6.5,leash:20};
let WOLF={den:null,wiped:-999,pup:0,rx:0,ry:0,rt:0,howl:0};
function wolfTick(dt){if(WOLF.chk>0){WOLF.chk-=dt;return}WOLF.chk=20;
 const pack=ents.filter(e=>!e.dead&&e.type==='wolf'&&!e.oldG);
 if(!pack.length){if(WOLF.den&&WOLF.wiped<0)WOLF.wiped=gameTime;if(WOLF.den&&gameTime-WOLF.wiped<420)return;
  let p=wwSpot(16,6);if(p&&HK.fresh&&HK.fresh()){const k=ents.find(e=>!e.dead&&e.team===0&&e.type==='keep'),far=w=>{const d=Math.hypot(w[0]/T-k.x/T,w[1]/T-k.y/T);return d<28?200-d:d};if(k)for(let z=0;z<25&&(far(p)>48);z++){const w=wwSpot(16,6);if(w&&far(w)<far(p))p=w}}/* within a hunt's walk of the town, never on its doorstep (Shane, Dec 28: pelts come from wolves) */if(!p)return;WOLF.den={x:p[0],y:p[1]};WOLF.wiped=-1;WOLF.pup=gameTime;const WF=HK.homeLand&&HK.homeLand()==='forest'?2:0,n=5+WF+((rng()*2)|0);
  for(let i=0;i<n;i++)mkWolf(p[0]+(rng()-.5)*T*2,p[1]+(rng()-.5)*T*2);return}
 if(pack.length<5+(HK.homeLand&&HK.homeLand()==='forest'?2:0)&&gameTime-WOLF.pup>200&&WOLF.den){WOLF.pup=gameTime;mkWolf(WOLF.den.x,WOLF.den.y)}}// the pack slowly grows back
function mkWolf(x,y){const C=CR.wolf,tx=tileOf(x),ty=tileOf(y);if(!inMap(tx,ty)||!walk(tx,ty)){x=WOLF.den.x;y=WOLF.den.y}
 addEnt({cat:'c',type:'wolf',team:-1,x,y,hp:C.hp,maxHp:C.hp,fa:rng()*TAU,anim:0,mv:false,wt:rng()*4,go:0,run:0,rest:0,sc:rng()*.5,hurt:0,cd:0,lunge:0,born:gameTime,den:WOLF.den,ox:(rng()-.5)*T*3,oy:(rng()-.5)*T*3})}
function packCall(c,t){for(const e of ents)if(!e.dead&&e.type==='wolf'&&e!==c&&!e.tgt&&!(e.flee>0)&&(e.x-c.x)**2+(e.y-c.y)**2<(11*T)**2)e.tgt=t.id}
/* Ashvale (Shane, Dec 26): a beast shies from a guard's torch until he goes for it; then it turns and fights him, torch or no torch, and so does any packmate already after him */
function brawl(c,dt){if(!(HK.fresh&&HK.fresh()))return false;const C=CR[c.type];if(C.mon&&(c.fade||nightK()<.25)||c.flee>0)return false;
 let t=null,bd=(5*T)**2;for(const e of ents){if(e.dead||e.cat!=='u'||e.team!==0||!armedU(e)||e.hidden||!e.order||e.order.k!=='attack')continue;if(e.order.t!==c.id){if(c.tgt!==e.id)continue;const o=byId.get(e.order.t);if(!o||o.cat!=='c')continue}
  const d=(e.x-c.x)**2+(e.y-c.y)**2;if(d<bd){bd=d;t=e}}
 if(!t)return false;c.tgt=t.id;c.cd-=dt;if(c.lunge>0)c.lunge-=dt;const d=Math.sqrt(bd),a=Math.atan2(t.y-c.y,t.x-c.x);
 if(d<=C.r+U[t.type].r+6){c.fa=a;c.mv=false;if(c.cd<=0){c.cd=C.cd;c.lunge=.3;hit(c,t,C.dmg);HK.sfxAt('hit',c.x,c.y)}}else critStep(c,a,C.run,dt);return true}
function updWolf(c,dt){if(brawl(c,dt))return;
 const C=CR.wolf,night=nightK()>.5,den=c.den||WOLF.den||{x:c.x,y:c.y},wW=night&&HK.wolfWinter&&HK.wolfWinter()?2.2:1;/* hungry winter wolves range down to the cabins (Shane, Dec 23) */c.cd-=dt;if(c.lunge>0)c.lunge-=dt;
 for(const o of ents){if(o===c||o.dead||o.type!=='wolf')continue;const dx=c.x-o.x,dy=c.y-o.y,d2=dx*dx+dy*dy,m=C.r*1.7;if(d2<m*m&&d2>.01){const d=Math.sqrt(d2),p=(m-d)*.5;const nx=c.x+dx/d*p,ny=c.y+dy/d*p;if(walk(tileOf(nx),tileOf(ny))){c.x=nx;c.y=ny}}}// packmates don't stand on top of each other
 c.fs=(c.fs||0)-dt;if(c.fs<=0){c.fs=.4;for(const e of ents)if(bearFears(e)&&(e.x-c.x)**2+(e.y-c.y)**2<(7*T)**2){c.flee=2.5+Math.random();c.fx=e.x;c.fy=e.y;c.tgt=0;break}}
 if(c.flee>0){c.flee-=dt;const a=Math.atan2(c.y-c.fy,c.x-c.fx)+(Math.random()-.5)*.5;if(!critStep(c,a,C.run,dt))critStep(c,a+(Math.random()<.5?1.2:-1.2),C.run,dt);return}
 {const L=(night||(HK.fresh&&HK.fresh()))&&inLight(c.x,c.y,0);if(L){c.tgt=0;/* Ashvale: a wolf never walks into firelight, day or night (Shane, Dec 25: wolves in the middle of town) */const a=Math.atan2(c.y-L[1],c.x-L[0]);if(!critStep(c,a,C.run,dt))critStep(c,a+(rng()<.5?1.6:-1.6),C.run,dt);return}}/* caught in firelight (a torch lit beside it, or it chased prey in): it runs straight out, rather than freezing because every step is into the light (Shane, Nov 27) */
 let t=c.tgt&&byId.get(c.tgt);
 // break off: target gone, ran too far from the den, or the prey reached firelight
 if(t&&(t.dead||t.hidden||Math.hypot(c.x-den.x,c.y-den.y)>C.leash*T*(night?1.5*wW:.6)||inLight(t.x,t.y,4))){t=null;c.tgt=0;c.back=night?0:1}
 if(!t){c.sc-=dt;if(c.sc<=0){c.sc=.45;let bd=((night?C.aggro*wW:2.6)*T)**2;
  for(const e of ents){if(e.dead||e.cat!=='u'||e.team<0||e.hidden||U[e.type].fly||e.type==='giant')continue;const d=(e.x-c.x)**2+(e.y-c.y)**2;if(d<bd&&!inLight(e.x,e.y,4)){bd=d;t=e}}
  if(t){c.tgt=t.id;packCall(c,t);HK.sfxAt('wolf_growl',c.x,c.y)}}}
 if(t){const d=Math.hypot(t.x-c.x,t.y-c.y),reach=C.r+U[t.type].r+5;
  if(d<=reach){c.fa=Math.atan2(t.y-c.y,t.x-c.x);if(c.cd<=0){c.cd=C.cd*(.85+Math.random()*.3);c.lunge=.3;hit(c,t,C.dmg);HK.sfxAt('hit',c.x,c.y)}}
  else{const a=Math.atan2(t.y-c.y,t.x-c.x),nx=c.x+Math.cos(a)*T*.6,ny=c.y+Math.sin(a)*T*.6;if(inLight(nx,ny,0)){c.tgt=0;return}critStep(c,a,C.run,dt)}return}
 if(c.hp<c.maxHp)c.hp=Math.min(c.maxHp,c.hp+(night?1:4)*dt);
 /* caught in a pocket between houses and fields: stuck making no headway for a few seconds, the wolf trots off another way for a moment, then tries again (Shane, Nov 24: a pack stuck by a house) */
 if(c.dtr>0){c.dtr-=dt;if(!critStep(c,c.dta,C.walk*1.4,dt))c.dta+=1.3+rng();return}
 {const gx=night?(WOLF.rx||den.x)+c.ox:den.x,gy=night?(WOLF.ry||den.y)+c.oy:den.y,dg=Math.hypot(gx-c.x,gy-c.y);c.stT=(c.stT||0)+dt;
  const trying=night?dg>2.5*T:dg>6*T;/* only a wolf that's actually trying to get somewhere can be stuck */if(!trying){c.stD=null;c.stT=0}if(c.stT>2){if(trying&&c.stD!=null&&c.stD-dg<T*.75){c.dtr=2+rng()*2;c.dta=Math.atan2(gy-c.y,gx-c.x)+(rng()<.5?1:-1)*(1.6+rng()*1.2)}c.stT=0;c.stD=dg}}
 if(night){// the pack ranges together toward a shared spot in the dark, each wolf a little off to one side
  if(gameTime>WOLF.rt||!WOLF.rx){WOLF.rt=gameTime+25+rng()*20;for(let k=0;k<30;k++){const a=rng()*TAU,r=(5+rng()*16)*T,x=den.x+Math.cos(a)*r,y=den.y+Math.sin(a)*r,tx=tileOf(x),ty=tileOf(y);if(inMap(tx,ty)&&walk(tx,ty)&&!inLight(x,y,6)){WOLF.rx=x;WOLF.ry=y;break}}
   if(gameTime>WOLF.howl){WOLF.howl=gameTime+50+rng()*60;HK.sfxAt('wolf_howl',c.x,c.y)}}
  const gx=WOLF.rx+c.ox,gy=WOLF.ry+c.oy,d=Math.hypot(gx-c.x,gy-c.y);
  if(d>T*.8){const a=Math.atan2(gy-c.y,gx-c.x),nx=c.x+Math.cos(a)*T*.7,ny=c.y+Math.sin(a)*T*.7;if(!inLight(nx,ny,0))critStep(c,a,C.walk*1.7,dt)}else c.fa+=Math.sin(gameTime+c.id)*dt;return}
 // by day: drift back to the den and lie about
 const dd=Math.hypot(c.x-den.x,c.y-den.y);if(c.back||dd>4*T){if(dd<2*T)c.back=0;else if(!critStep(c,Math.atan2(den.y-c.y,den.x-c.x),C.walk*1.4,dt))c.back=0;return}
 c.wt-=dt;if(c.go>0){c.go-=dt;if(!critStep(c,c.fa,C.walk*.7,dt))c.go=0}else if(c.wt<=0){c.wt=6+Math.random()*10;c.go=Math.random()<.5?1+Math.random()*1.5:0;c.fa=Math.random()*TAU}
}
// a bear stands its ground against anyone, except the truly huge: Colossi and dragons send it running
const armedU=u=>u.type==='guard'||u.type==='worker'&&u.team===0&&!u.settler&&!!(HK.fresh&&HK.fresh());/* Ashvale: laborers and guards are the same men (Shane, Dec 26) */
const bearFears=e=>e&&!e.dead&&e.cat==='u'&&(e.type==='giant'||e.type==='dragon'||e.type==='wyrm');
/* a bear that wanders into your town, or mauls one of your people, is fair game for anyone standing guard nearby */
function bearIntruder(u,rad){let best=null,bd=rad*rad;for(const b of ents){if(b.dead||b.type!=='bear'||b.flee>0)continue;const d=(b.x-u.x)**2+(b.y-u.y)**2;if(d>bd)continue;
 const v=b.tgt&&byId.get(b.tgt);if((v&&!v.dead&&v.team>=0&&!hostile(u.team,v.team))||ents.some(e=>!e.dead&&e.cat==='b'&&e.team>=0&&!hostile(u.team,e.team)&&rectDist(b.x,b.y,e)<6*T)){bd=d;best=b}}return best}
function updBear(c,dt){if(brawl(c,dt))return;
 const C=CR.bear;c.cd-=dt;if(c.lunge>0)c.lunge-=dt;
 c.fs=(c.fs||0)-dt;if(c.fs<=0){c.fs=.4;for(const e of ents)if(bearFears(e)&&(e.x-c.x)**2+(e.y-c.y)**2<(6*T)**2){c.flee=2+Math.random();c.fx=e.x;c.fy=e.y;c.tgt=0;break}}
 if(c.flee>0){c.flee-=dt;const a=Math.atan2(c.y-c.fy,c.x-c.fx)+(Math.random()-.5)*.4;if(!critStep(c,a,C.run,dt))critStep(c,a+(Math.random()<.5?1.2:-1.2),C.run,dt);if(c.flee<=0)c.home=true;return}
 let t=c.tgt&&byId.get(c.tgt);
 if(t&&(t.dead||t.hidden||Math.hypot(c.x-c.den.x,c.y-c.den.y)>C.leash*T*1.4||inLight(t.x,t.y,4))){t=null;c.tgt=0;c.home=true}/* the prey reached firelight: a lit road is a safe road */
 /* a town has grown up around the den: the bear gives up the spot and finds a quieter wood */
 c.dc=(c.dc||0)-dt;if(c.dc<=0){c.dc=3;if(ents.some(e=>!e.dead&&e.cat==='b'&&e.team>=0&&rectDist(c.den.x,c.den.y,e)<9*T)){let p=null,pd=1e18;for(let i=0;i<30;i++){const q=wwSpot(14,5);if(!q)break;const dq=Math.hypot(q[0]-c.x,q[1]-c.y);if(dq<pd){pd=dq;p=q}}if(p){c.den={x:p[0],y:p[1]};c.trek=90;const gx=tileOf(p[0]),gy=tileOf(p[1]);const P=astar(clamp(tileOf(c.x),0,MW-1),clamp(tileOf(c.y),0,MH-1),(x,y)=>x===gx&&y===gy,gx,gy);c.bp=P.map(i=>[(i%MW+.5)*T,(((i/MW)|0)+.5)*T]);c.bi=0;if(!t)c.home=true}}}
 if(!t&&!c.home){c.sc-=dt;if(c.sc<=0){c.sc=.4;let bd=(C.aggro*T)**2;
  for(const e of ents){if(e.dead||e.cat!=='u'||e.team<0||e.hidden||U[e.type].fly)continue;const d=(e.x-c.x)**2+(e.y-c.y)**2;if(d<bd&&Math.hypot(e.x-c.den.x,e.y-c.den.y)<C.leash*T&&!inLight(e.x,e.y,4)){bd=d;t=e}}
  if(t){c.tgt=t.id;HK.sfxAt('bear',c.x,c.y)}}}
 if(t){const d=Math.hypot(t.x-c.x,t.y-c.y),reach=C.r+U[t.type].r+6;
  if(d<=reach){c.fa=Math.atan2(t.y-c.y,t.x-c.x);if(c.cd<=0){c.cd=C.cd;c.lunge=.35;hit(c,t,C.dmg);HK.sfxAt('hit',c.x,c.y)}}
  else{const a=Math.atan2(t.y-c.y,t.x-c.x);if(inLight(c.x+Math.cos(a)*T*.6,c.y+Math.sin(a)*T*.6,0)){c.tgt=0;c.home=true;return}critStep(c,a,C.run,dt)}return}
 if(c.trek>0)c.trek-=dt;
 if(c.det>0){c.det-=dt;if(!critStep(c,c.da,C.walk*1.6,dt))c.da=Math.random()*TAU;return}
 if(c.home&&c.bp&&c.bi<c.bp.length){const w=c.bp[c.bi];if(Math.hypot(w[0]-c.x,w[1]-c.y)<T*.45)c.bi++;else if(!critStep(c,Math.atan2(w[1]-c.y,w[0]-c.x),C.walk*1.6,dt)){c.det=.4;c.da=Math.random()*TAU}return}
 if(c.home){const d=Math.hypot(c.den.x-c.x,c.den.y-c.y);if(d<T)c.home=false;else if(!critStep(c,Math.atan2(c.den.y-c.y,c.den.x-c.x),C.walk*1.6,dt)){if(c.trek>0){c.det=1+Math.random()*1.5;c.da=Math.random()*TAU}else c.home=false}
  if(c.hp<c.maxHp)c.hp=Math.min(c.maxHp,c.hp+6*dt);return}
 if(c.hp<c.maxHp)c.hp=Math.min(c.maxHp,c.hp+2*dt);
 c.wt-=dt;if(c.go>0){c.go-=dt;const away=Math.hypot(c.x-c.den.x,c.y-c.den.y)>3*T;const a=away?Math.atan2(c.den.y-c.y,c.den.x-c.x):c.fa;if(!critStep(c,a,C.walk,dt))c.go=0}
 else if(c.wt<=0){c.wt=4+Math.random()*6;c.go=1+Math.random()*2;c.fa=Math.random()*TAU}
}
/* ---------- night creatures ----------
   Bone Walkers, Thicket Spiders and Barrow Wights come out in the dark, a couple at a time. They hunt anyone caught
   outside the light, never set foot in firelight (buildings and torches keep your people safe), and crumble at dawn. */
CR.walker={name:'Bone Walker',hp:60,r:9,walk:20,run:44,armor:1,dmg:7,cd:1.3,aggro:5,gold:10,mon:true};
CR.spider={name:'Thicket Spider',hp:40,r:9,walk:26,run:60,armor:0,dmg:6,cd:1,aggro:5,gold:8,mon:true};
CR.wight={name:'Barrow Wight',hp:95,r:10,walk:18,run:40,armor:2,dmg:10,cd:1.6,aggro:6,gold:20,mon:true};
for(const k of ['bear','walker','spider','wight'])CR[k].cd=Math.round(CR[k].cd*1.8*100)/100;// beasts fight at the same slower pace
// how far a building's fire reaches (the phone draws exactly this)
function lightR(b){return(b.type==='torch'||(b.type==='cabin'&&b.complete)?B.torch.light:/* every home has a torch by its door (Shane, Nov 30) */b.type==='keep'?5:b.type==='pen'&&HK.fresh&&HK.fresh()?.01:/* no fire in a pen */Math.max(b.w,b.h)/2+1.9)*T}
let litAt=-1,lit=[];
function inLight(x,y,pad){if(litAt!==gameTime){litAt=gameTime;lit=[];for(const b of ents)if(!b.dead&&b.cat==='b'&&(b.complete||b.type==='cabin')&&b.team>=0)lit.push([b.x,b.type==='torch'?b.y-6:b.y,lightR(b)*.85]);for(const u of ents)if(u.lamp&&!u.dead&&!u.hidden)lit.push([u.x,u.y,T*3.2]);/* beasts keep out of a lantern's light, day or night */if(peaceOn(0)&&nightK()>.05)for(const u of ents)if(!u.dead&&u.team===0&&armedU(u)&&!u.hidden)lit.push([u.x,u.y,u.capt&&u.bwatch?T*6:T*2.6]);/* Bram on his night watch: the beasts keep well clear (Shane, Dec 25) */if(HK.bellOn&&HK.bellOn()&&nightK()>.05)for(const b of ents)if(!b.dead&&b.team===0&&b.type==='tower'&&b.complete)lit.push([b.x,b.y,T*6])}/* the Bell Tower rings them off *//* in peace the guards carry torches at night: the beasts keep clear of them (Shane, Nov 30) */
 for(const l of lit)if((l[0]-x)**2+(l[1]-y)**2<(l[2]+(pad||0))**2)return l;return null}
let monT=0;
function monTick(dt){monT-=dt;if(monT>0)return;monT=18+Math.random()*12;if(nightK()<.6)return;
 const cap=Math.max(2,Math.round(6*MW*MH/5184)),have=ents.filter(e=>!e.dead&&e.cat==='c'&&CR[e.type].mon).length;if(have>=cap)return;
 const wights=ents.filter(e=>!e.dead&&e.type==='wight').length,r=rng(),type=r<.2&&wights<2?'wight':r<.6?'spider':'walker',n=Math.min(cap-have,type==='wight'?1:1+((rng()*2)|0));
 const spawn=(px,py)=>{for(let i=0;i<n;i++){const C=CR[type];addEnt({cat:'c',type,team:-1,x:px+(i?(rng()-.5)*T:0),y:py+(i?(rng()-.5)*T:0),hp:C.hp,maxHp:C.hp,fa:rng()*TAU,anim:0,mv:false,wt:1,go:0,run:0,rest:0,sc:0,hurt:0,cd:0,lunge:0,born:gameTime})}};
 // most of the time they creep up just past a player's firelight, close enough to be seen lurking from the torches
 const homes=ents.filter(b=>!b.dead&&b.cat==='b'&&b.complete&&(b.team===0||(PVP&&b.team===1)));
 if(homes.length&&rng()<.7)for(let tries=0;tries<60;tries++){const b=homes[(rng()*homes.length)|0],a=rng()*TAU,r=lightR(b)*.85+(1.5+rng()*2.5)*T;
  const px=b.x+Math.cos(a)*r,py=b.y+Math.sin(a)*r,x=tileOf(px),y=tileOf(py);if(!inMap(x,y)||!walk(x,y)||terrain[idx(x,y)]!==0)continue;
  if(inLight(px,py,T))continue;
  if(ents.some(e=>!e.dead&&e.cat==='u'&&e.team>=0&&Math.hypot(e.x-px,e.y-py)<5*T))continue;
  spawn(px,py);return}
 for(let tries=0;tries<200;tries++){const x=(rng()*MW)|0,y=(rng()*MH)|0;if(!walk(x,y)||terrain[idx(x,y)]!==0)continue;if(BIO&&tries<400&&BIO[idx(x,y)]!==1)continue;/* Ashvale: the beasts live in the forest */const px=(x+.5)*T,py=(y+.5)*T;
  if(inLight(px,py,3*T))continue;
  if(type!=='walker'){let near=false;const want=type==='spider'?1:3;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(inMap(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]===want){near=true;break}if(!near)continue}
  if(ents.some(e=>!e.dead&&e.cat==='u'&&e.team>=0&&Math.hypot(e.x-px,e.y-py)<8*T))continue;
  spawn(px,py);return}}
function monStep(c,a,sp,dt){for(const off of [0,.5,-.5,1.1,-1.1,1.8,-1.8]){const b=a+off,nx=c.x+Math.cos(b)*sp*dt,ny=c.y+Math.sin(b)*sp*dt;
  if(critOk(nx,ny)&&!inLight(nx,ny)){c.x=nx;c.y=ny;c.fa=b;c.mv=true;c.anim+=dt*(sp/30);return true}}return false}
function updMonster(c,dt){if(brawl(c,dt))return;
 const C=CR[c.type];c.cd-=dt;if(c.lunge>0)c.lunge-=dt;
 if(c.fade||nightK()<.25){c.fade=(c.fade||0)+dt;if(c.fade>=1.5)c.dead=true;return}// dawn: they crumble away
 const L=inLight(c.x,c.y);if(L){critStep(c,Math.atan2(c.y-L[1],c.x-L[0]),C.run,dt);c.tgt=0;return}// caught in firelight: flee it
 let t=c.tgt&&byId.get(c.tgt);
 if(t&&(t.dead||t.hidden||inLight(t.x,t.y)||Math.hypot(t.x-c.x,t.y-c.y)>C.aggro*T*2)){t=null;c.tgt=0}
 if(!t){c.sc-=dt;if(c.sc<=0){c.sc=.4;let bd=(C.aggro*T)**2;
  for(const e of ents){if(e.dead||e.cat!=='u'||e.team<0||e.hidden||U[e.type].fly)continue;const d=(e.x-c.x)**2+(e.y-c.y)**2;if(d<bd&&!inLight(e.x,e.y)){bd=d;t=e}}
  if(t)c.tgt=t.id}}
 if(t){const d=Math.hypot(t.x-c.x,t.y-c.y),reach=C.r+U[t.type].r+6;
  if(d<=reach){c.fa=Math.atan2(t.y-c.y,t.x-c.x);if(c.cd<=0){c.cd=C.cd;c.lunge=.3;hit(c,t,C.dmg);HK.sfxAt('hit',c.x,c.y)}}
  else if(!monStep(c,Math.atan2(t.y-c.y,t.x-c.x),C.run,dt))c.tgt=0;return}
 c.wt-=dt;if(c.go>0){c.go-=dt;if(!monStep(c,c.fa,C.walk,dt))c.go=0}else if(c.wt<=0){c.wt=1.5+Math.random()*3;c.go=1+Math.random()*2;c.fa=Math.random()*TAU}
}
CR.woodwose={name:'Woodwose',hp:9999,r:14,walk:16,run:46,fear:0,gold:0,max:0,herd:[1,1]};
let WW={at:0,done:false};
function wwSpot(far,near){far=far||12;near=near||6;for(let tries=0;tries<500;tries++){const x=(rng()*MW)|0,y=(rng()*MH)|0;if(!walk(x,y)||terrain[idx(x,y)]!==0)continue;
  let wood=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(inMap(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]===1)wood++;
  if(wood<near)continue;const cx=(x+.5)*T,cy=(y+.5)*T;
  if(ents.some(e=>!e.dead&&((e.cat==='b'&&rectDist(cx,cy,e)<far*T)||(e.cat==='u'&&e.team>=0&&Math.hypot(e.x-cx,e.y-cy)<9*T))))continue;if(HK.nearRoadIn&&HK.nearRoadIn(cx,cy))continue;return[cx,cy]}return null}
function wwTick(dt){
 if(HK.fresh&&HK.fresh()){for(const e of ents)if(e.type==='woodwose'&&!e.dead)e.dead=true;return}// no Woodwose in Ashvale (Shane, Dec 26)
 if(WW.done||gameTime<WW.at||nightK()>.3)return;
 let w=ents.find(e=>!e.dead&&e.type==='woodwose');
 if(!w){const p=wwSpot();if(!p){WW.at=gameTime+30;return}
  w=addEnt({cat:'c',type:'woodwose',team:-1,x:p[0],y:p[1],hp:9999,maxHp:9999,fa:rng()*TAU,anim:0,mv:false,wt:2,go:0,run:0,rest:0,sc:0,hurt:0,born:gameTime,stay:200+rng()*80});return}
 if(w.fade||w.leave)return;
 w.sc-=dt;if(w.sc>0)return;w.sc=.5;
 // spotted by a player (not a bot): he stops, looks right at you, then strides off into the trees for good
 const humans=QUAD?[0,1,3,4]:PVP?[0,1]:[0];
 for(const t of humans){for(const e of ents){if(e.dead||e.team!==t||(e.cat!=='u'&&e.cat!=='b')||(e.cat==='u'&&e.hidden)||(e.cat==='b'&&!e.complete))continue;
   const s=sightOf(e)*T,d=e.cat==='b'?rectDist(w.x,w.y,e):Math.hypot(e.x-w.x,e.y-w.y);
   if(d<=s){w.leave=t;w.glance=10+rng()*4;/* he stands and stares a good while, so the player can find him */w.fa=Math.atan2(e.y-w.y,e.x-w.x);WW.done=true;if(t===0&&stats)stats.woodwose=1;R[t].g+=50;if(t===0)stats.gold=(stats.gold||0)+50;else if(stats1)stats1.gold=(stats1.gold||0)+50;
    note(t,'A Woodwose, the Bigfoot of Ashvale! He’s marked on thy map. Thy painter rushes to capture it. (+50 gold)');
    HK.fx({k:'gold',x:w.x,y:w.y-46,n:50,team:t,t:0,d:2.2});HK.sfxAt('coin',w.x,w.y,t);return}}}
 if(gameTime-w.born>w.stay){w.fade=.01;WW.at=gameTime+150+rng()*200}// unseen: he melts back into the forest and turns up somewhere else later
}
function wwMove(w,dt){
 if(w.glance>0){w.glance-=dt;return}
 if(w.leave!=null){// walk to the nearest trees, then vanish
  if(w.tx==null){let best=null,bd=1e9;const cx=tileOf(w.x),cy=tileOf(w.y);for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){const x=cx+dx,y=cy+dy,dd=dx*dx+dy*dy;if(dd>=16&&inMap(x,y)&&terrain[idx(x,y)]===1&&dd<bd){bd=dd;best=[(x+.5)*T,(y+.5)*T]}}w.tx=best?best[0]:w.x+T*5;w.ty=best?best[1]:w.y}// a slow walk to trees a few tiles off
  const a=Math.atan2(w.ty-w.y,w.tx-w.x),d=Math.hypot(w.tx-w.x,w.ty-w.y);
  w.lt=(w.lt||0)+dt;if(d<20||w.lt>9){w.fade=w.fade||.01;return}/* he walks straight into the trees (the forest is his): no sidestepping along its edge, which flipped him left and right every frame */const sp=CR.woodwose.walk;w.x+=Math.cos(a)*sp*dt;w.y+=Math.sin(a)*sp*dt;w.fa=a;w.mv=true;w.anim+=dt*(sp/30);if(d<T*1.2)w.fade=w.fade||.01;return}
 w.wt-=dt;if(w.go>0){w.go-=dt;if(!critStep(w,w.fa,CR.woodwose.walk,dt))w.go=0}else if(w.wt<=0){w.wt=3+Math.random()*5;w.go=1.5+Math.random()*2.5;w.fa=Math.random()*TAU}
}
function critOk(x,y){const tx=tileOf(x),ty=tileOf(y);return inMap(tx,ty)&&walk(tx,ty)}
function spawnCritters(){
 if(nightK()>.25)return;const first=!ents.some(e=>e.type==='deer'||e.type==='rabbit');// the map starts (and each morning begins) well stocked
 const sc=Math.sqrt(MW*MH/5184);// grows with map width, not area, so big 4-kingdom maps don't overflow with game
 for(const type of ['deer','rabbit']){const C=CR[type],have=ents.filter(e=>!e.dead&&e.cat==='c'&&e.type===type).length,cap=Math.max(1,Math.round(C.max*sc*WILD_MUL*(type==='deer'&&HK.homeLand&&HK.homeLand()==='forest'?1.6:1)));
  let herds=first?12:2,cnt=have;
  for(let tries=0;tries<(first?400:60)&&herds>0&&cnt<cap;tries++){const x=(rng()*MW)|0,y=(rng()*MH)|0;if(!walk(x,y)||terrain[idx(x,y)]!==0)continue;
   let wood=false;for(let dy=-2;dy<=2&&!wood;dy++)for(let dx=-2;dx<=2;dx++)if(inMap(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]===1){wood=true;break}
   if(!wood)continue;const px=(x+.5)*T,py=(y+.5)*T;
   if(ents.some(e=>!e.dead&&((e.cat==='b'&&rectDist(px,py,e)<6*T)||(e.cat==='u'&&e.team>=0&&Math.hypot(e.x-px,e.y-py)<5*T))))continue;
   const n=Math.min(cap-cnt,C.herd[0]+((rng()*(C.herd[1]-C.herd[0]+1))|0));
   for(let i=0;i<n;i++){const ox=px+(rng()-.5)*T*1.4,oy=py+(rng()-.5)*T*1.4;if(critOk(ox,oy))addEnt({cat:'c',type,team:-1,x:ox,y:oy,hp:C.hp,maxHp:C.hp,fa:rng()*TAU,anim:0,mv:false,wt:rng()*3,go:0,run:0,rest:0,sc:0,hurt:0,born:gameTime});cnt++}
   herds--}}
}
function critStep(c,a,sp,dt){for(const off of [0,.5,-.5,1.1,-1.1,1.8,-1.8]){const b=a+off,nx=c.x+Math.cos(b)*sp*dt,ny=c.y+Math.sin(b)*sp*dt;
  if(critOk(nx,ny)){c.x=nx;c.y=ny;c.fa=b;c.mv=true;c.anim+=dt*(sp/30);return true}}return false}
function updCritter(c,dt){
 const C=CR[c.type];c.mv=false;
 if(c.type==='bear'){updBear(c,dt);return}
 if(c.type==='wolf'){updWolf(c,dt);return}
 if(C.mon){updMonster(c,dt);return}
 if(c.type==='woodwose'){if(c.fade){c.fade+=dt;if(c.fade>=2.5)c.dead=true;return}if(nightK()>.5){c.fade=.01;if(!WW.done)WW.at=gameTime+60;return}wwMove(c,dt);return}
 if(nightK()>.5||c.fade){c.fade=(c.fade||0)+dt;if(c.fade>=1.5)c.dead=true;return}// slips off into the woods for the night
 if(c.rest>0)c.rest-=dt;
 c.sc-=dt;if(c.sc<=0&&c.run<=0&&c.rest<=0){c.sc=.3;let best=null,bd=(C.fear*T)**2;
  for(const e of ents){if(e.dead||e.cat!=='u'||e.team<0||e.hidden||U[e.type].fly)continue;const d=(e.x-c.x)**2+(e.y-c.y)**2;if(d<bd){bd=d;best=e}}
  if(best){c.run=1.2+Math.random()*.6;c.ax=best.x;c.ay=best.y}}
 if(c.run>0){c.run-=dt;const a=Math.atan2(c.y-c.ay,c.x-c.ax)+(Math.random()-.5)*.3;critStep(c,a,C.run,dt);if(c.run<=0)c.rest=.9+Math.random()*.6;if(c.graze!=null&&HK.graze)HK.graze.spooked(c);return}// bolts, then has to catch its breath
 if(c.graze!=null&&HK.graze&&c.type==='deer'){const G=HK.graze;if(!G.ok(c.graze)){c.graze=G.next(c)}if(c.graze!=null){const gx=(c.graze%MW+.5)*T,gy=((c.graze/MW|0)+.5)*T,d=Math.hypot(gx-c.x,gy-c.y);c.gT=(c.gT||0)+dt;if(c.gT>40){c.graze=null;return}
   if(d>T*.35){if(!critStep(c,Math.atan2(gy-c.y,gx-c.x),C.walk,dt))c.gT+=dt*3}else{c.eat=(c.eat||0)+dt;c.anim+=dt*.6;if(c.eat>8){c.eat=0;c.gT=0;G.eat(c.graze,c);c.graze=G.next(c)}}return}}/* deer slip in to eat the crown's wheat where a field lies open (Shane, Dec 21) */
 c.wt-=dt;
 if(c.go>0){c.go-=dt;if(!critStep(c,c.fa,C.walk,dt))c.go=0}
 else if(c.wt<=0){c.wt=2.5+Math.random()*4;c.go=.8+Math.random()*1.6;c.fa=Math.random()*TAU}
}

/* ---------- the Supply Wagon (Shane, Dec 20) ----------
   Tap it, then tap near far timber or stone: it rolls there and parks. Laborers gathering nearby drop their loads into it
   instead of walking home. Full, it drives to the Town Center by itself, unloads and goes back. Guards sent to it ride along
   and walk the work site. Alone on the road at night it may be robbed of half its load. */
const WG_CAP=200,WG_NEAR=10*T,WGC=()=>HK.wgCap?HK.wgCap():WG_CAP;/* a second horse from the trading post carries more (Dec 21) */
const wgLoad=w=>w.wg?(w.wg.load.w||0)+(w.wg.load.s||0):0;
function wgOf(w){if(!w.wg)w.wg={st:'idle',load:{w:0,s:0},px:null,py:null};return w.wg}
function wgGuarded(w){for(const e of ents)if(!e.dead&&e.type==='guard'&&e.team===w.team&&e.esc===w.id&&Math.hypot(e.x-w.x,e.y-w.y)<9*T)return true;return false}
function wagonFor(u,k){if(u.team!==0)return null;const kd=k?(k.x-u.x)**2+(k.y-u.y)**2:1e18;let best=null,bd=Math.min(WG_NEAR**2,kd);
 for(const w of ents)if(!w.dead&&w.type==='cart'&&w.team===u.team&&w.wg&&w.wg.st==='park'&&wgLoad(w)<WGC()){const d=(w.x-u.x)**2+(w.y-u.y)**2;if(d<bd){bd=d;best=w}}return best}
function wgHome(w,W){const k=nearestKeep(w);if(!k){W.st='park';return}W.st='home';W.robT=null;if(rng()<.45)W.robT=gameTime+5+rng()*8;W.idleT=0;
 w.order={k:'move',dest:{x:k.x,y:k.y+(B[k.type].h/2+1.2)*T},wgAuto:1};w.path=null}
function wagonTick(w,o,d,dt){const W=wgOf(w);for(const e of ents){if(e===w||e.dead||e.type!=='cart')continue;const dx=w.x-e.x,dy=w.y-e.y,dd=Math.hypot(dx,dy)||.1;if(dd<2*T){const k=Math.min(1,(2*T-dd)*dt*3)/dd,nx=w.x+dx*k,ny=w.y+dy*k;if(walk(tileOf(nx),tileOf(ny))){w.x=nx;w.y=ny}}}/* two wagons never sit on top of each other */if(o.amove)o.amove=false;if(o.k==='attack'){w.order={k:'idle'};w.path=null;return}
 if(o.k==='move'){if(!o.wgAuto&&W.st!=='out'){W.st='out';W.px=null}doMove(w,o,d,dt);
  if(W.st==='home'&&W.robT&&gameTime>=W.robT){W.robT=null;if(!(HK.fresh&&HK.fresh())&&nightK()>.5&&wgLoad(w)>=40){if(!wgGuarded(w)){const lw=Math.floor((W.load.w||0)/2),ls=Math.floor((W.load.s||0)/2);W.load.w-=lw;W.load.s-=ls;if(HK.wagonRob)HK.wagonRob(w,lw,ls,false)}else if(HK.wagonRob)HK.wagonRob(w,0,0,true)}}
  return}
 if(W.st==='out'||W.st==='back'){W.st='park';if(W.px==null){W.px=w.x;W.py=w.y}W.idleT=0;return}
 if(W.st==='home'){const k=nearestKeep(w);if(k&&Math.hypot(k.x-w.x,k.y-w.y)<(B[k.type].w/2+2.6)*T){const lw=W.load.w||0,ls=W.load.s||0;R[w.team].w=(R[w.team].w||0)+lw;R[w.team].s=(R[w.team].s||0)+ls;
   if(w.team===0&&stats){stats.wood=(stats.wood||0)+lw;stats.stone=(stats.stone||0)+ls}if(W.load.fe&&HK.iron)HK.iron(W.load.fe,w.x,w.y-16);W.load={w:0,s:0};if(HK.wagonIn&&(lw||ls))HK.wagonIn(w,lw,ls);
   if(W.px!=null){W.st='back';w.order={k:'move',dest:{x:W.px,y:W.py},wgAuto:1};w.path=null}else W.st='idle';return}
  if(k)wgHome(w,W);return}
 if(W.st==='park'){const L=wgLoad(w);if(L>=WGC()){wgHome(w,W);return}
  let busy=false;for(const e of ents)if(!e.dead&&e.type==='worker'&&e.team===w.team&&(e.order.k==='gather'||e.order.k==='return')&&Math.hypot(e.x-w.x,e.y-w.y)<WG_NEAR){busy=true;break}
  if(busy)W.idleT=0;else if((W.idleT=(W.idleT||0)+dt)>25&&L>0)wgHome(w,W)}}/* nobody filling it for a while: it brings home what it has */
function escortTick(u,o,dt){const w=byId.get(u.esc);if(!w||w.dead){u.esc=null;u.guardR=null;return}u.guardR=6*T;if(o.k==='attack')return;
 const W=wgOf(w),dd=Math.hypot(w.x-u.x,w.y-u.y);u.escT=(u.escT||0)-dt;if(u.escT>0)return;
 if(W.st==='park'){u.escT=4+Math.random()*3;if(dd>7*T||o.k==='idle'){const a=Math.random()*TAU,r=(2+Math.random()*3.5)*T,p=nearestWalk(clamp(tileOf(w.x+Math.cos(a)*r),1,MW-2),clamp(tileOf(w.y+Math.sin(a)*r),1,MH-2));if(p&&Math.hypot((p[0]+.5)*T-w.x,(p[1]+.5)*T-w.y)<6.5*T){u.order={k:'move',dest:{x:(p[0]+.5)*T,y:(p[1]+.5)*T},amove:true,esc:1};u.path=null}}}
 else{u.escT=.7;if(dd>1.8*T){u.order={k:'move',dest:{x:w.x-Math.cos(w.fa||0)*T*1.2,y:w.y-Math.sin(w.fa||0)*T*1.2},amove:true,esc:1};u.path=null}}}
/* ---------- unit behaviour ---------- */
function updUnit(u,dt){
 if(u.raidCtl){u.cd-=dt;return}// the Elder Dragon's raids are flown by the mission itself
 if(u.type==='wyrm'&&gameTime-(u.hitAt||-99)<5){}/* she can't mend while she's being hit: keep up the pressure (Shane, Nov 27) */else if(u.type==='wyrm'&&u.order.k==='idle'&&u.hp<(u.healCap||u.maxHp))u.hp=Math.min(u.healCap||u.maxHp,u.hp+20*dt);else if(u.type==='wyrm'&&!u.raidCtl&&u.lair&&u.hp<u.maxHp&&Math.hypot(u.x-u.lair.x,u.y-u.lair.y)<6*T)u.hp=Math.min(u.maxHp,u.hp+6*dt);/* she keeps mending slowly while fighting at her lair */// healCap: after a raid she only mends part of her wounds
 let d=U[u.type];u.cd-=dt;if(u.lunge>0)u.lunge-=dt;u.mv=false;
 if(THORNS&&u.type!=='worker'&&!d.fly&&!u.hidden&&terrain[idx(clamp(tileOf(u.x),0,MW-1),clamp(tileOf(u.y),0,MH-1))]===7){u.thb=(u.thb||0)+dt;if(u.thb>=1){u.thb=0;u.hp-=3;u.hurt=.18;u.bled=gameTime;HK.fx({k:'bleed',x:u.x,y:u.y-10,t:0,d:.7,mine:u.team===0});if(u.hp<=0){kill(u);return}}}else u.thb=0;// Thornwood: the thorns tear at anyone marching through
 if(d.healer){if(u.order.k==='attack'){const t=byId.get(u.order.t);u.order=t&&!t.dead?{k:'move',dest:{x:t.x,y:t.y}}:{k:'idle'};u.path=null}healerHold(u,dt);healTick(u,dt)}
 if(u.muster){musterTick(u,dt);return}
 if(u.retire){if(retireTick(u,dt))return}
 if(u.type==='worker'&&!u.settler&&u.team>=0)fleeTick(u,dt,true);
 if(u.type==='guard'&&u.team>=0&&!(u.order&&u.order.k==='attack'&&u.order.byMe&&(t=>t&&t.type==='wyrm')(byId.get(u.order.t))))fleeTick(u,dt,true);/* guards keep clear of the Elder Dragon unless thou sendest them at her (Shane, Nov 30) */
 if(u.settler){if(settlerTick(u,dt))return;d={...d,speed:u.horse&&u.settler.ride?78:d.speed*.5}}
 if(u.order&&u.order.flee)d={...d,speed:Math.max(d.speed,U.worker.speed)*1.25};/* running for their lives */
 if(u.shel)d={...d,speed:d.speed*(u.settler?2.4:1.5)};/* they run for shelter */
 if(u.twFast)d={...d,speed:d.speed*1.7,cd:d.cd/1.7};/* the invaders after a Golden Age march and strike fast, so watching it burn doesn't drag (Shane, Nov 27) */
 if(u.charged)d={...d,speed:d.speed*2,cd:d.cd/2};if(u.patrol&&u.order.k!=='attack')d={...d,speed:d.speed*.6};/* a guard on patrol walks his rounds slowly */// storm-charged Colossus
 const o=u.order;
 if(u.type==='cart'){wagonTick(u,o,d,dt);return}
 if(u.esc&&u.type==='guard')escortTick(u,o,dt);
 switch(o.k){
  case 'idle':
   if(u.type!=='worker'&&!d.healer&&!u.settler){u.scan-=dt;if(u.scan<=0){u.scan=.35+Math.random()*.1;const sr=u.type==='wyrm'?7*T:(u.guardR||(d.sight+3)*T)*fogK()/* at her lair she turns on anyone attacking from range too (Shane, Nov 27) */;let e=findEnemy(u,sr);if(e&&nightPass(u,e))e=null;if(!e)e=bearIntruder(u,sr);if(e){u.order={k:'attack',t:e.id,auto:true,home:u.lair||{x:u.x,y:u.y}};HK.spotted(u,e)}}}
   break;
  case 'move':doMove(u,o,d,dt);break;
  case 'attack':doAttack(u,o,d,dt);break;
  case 'gather':doGather(u,o,d,dt);break;
  case 'return':doReturn(u,o,d,dt);break;
  case 'build':doBuild(u,o,d,dt);break;
  case 'repair':doRepair(u,o,d,dt);break;
  case 'help':doHelp(u,o,d,dt);break;
  case 'demo':doDemo(u,o,d,dt);break;
  case 'egg':doEgg(u,o,d,dt);break;
 }
}
// the computer's troops never just walk: any soldier of theirs on the move (marching to a rally point, heading home after a chase,
// or attacking) fights like a player's tapped move: takes on enemies within sight, chases a few tiles, then carries on
const human=t=>t===0||(PVP&&t===1)||(QUAD&&(t===3||t===4));
const botMarch=(u,o)=>!human(u.team)&&!o.retreat&&!o.run&&!o.job&&!u.settler&&!selfRun(u);
function doMove(u,o,d,dt){
 const am=botMarch(u,o)?2:o.amove;
 // a tap on the ground (amove 2): march there, taking on enemies within sight, but chase only a few tiles before marching on
 // Charge (amove true, used by the computer): looks farther and chases as far as it takes
 if(am&&u.type!=='worker'&&!d.healer&&!u.settler){u.scan-=dt;if(u.scan<=0){u.scan=.35;const tap=am===2;let e=findEnemy(u,(d.sight+(tap?0:3))*T,tap&&!human(u.team)?'tow':tap);/* a tapped march stops for enemy troops, not for every building it passes */if(e&&u.ignT>gameTime&&e.id===u.ignId)e=null;
  if(e){u.order=tap?{k:'attack',t:e.id,resume:o,from:{x:u.x,y:u.y},lim:T*5,t0:gameTime}:{k:'attack',t:e.id,resume:o};u.path=null;HK.spotted(u,e);return}}}
 // a plain move: troops still stop to fight an enemy that comes close or hits them, then wait for new orders (no resuming the march)
 else if(!am&&!o.retreat&&!o.run&&!o.flee&&!u.settler&&u.type!=='worker'&&!d.healer&&d.dmg){u.scan-=dt;if(u.scan<=0){u.scan=.3;let e=findEnemy(u,(u.hurt>0?d.sight:3)*T);if(e&&o.dest&&o.dest.x!=null&&Math.hypot(o.dest.x-e.x,o.dest.y-e.y)>Math.hypot(u.x-e.x,u.y-e.y)+T*.5)e=null;// ordered away from the enemy: obey, don't turn back to fight
  if(e){u.order=o.post?{k:'attack',t:e.id,auto:true,home:o.post}:{k:'attack',t:e.id,auto:true,home:{x:u.x,y:u.y},stay:true};u.path=null;HK.spotted(u,e);return}}}
 if(!u.path)goTo(u,o.dest);
 if(stepPath(u,dt,d.speed)){if(am&&u.partial&&u.type!=='worker'){const w=blocker(u);if(w){u.order={k:'attack',t:w.id,resume:o};u.path=null;return}}settlerArrived(u,o);u.order={k:'idle'};u.path=null}
}
function blocker(u){let best=null,bd=(T*4)**2;for(const e of ents){if(e.dead||e.cat!=='b'||e.team<0||!hostile(u.team,e.team))continue;const d=rectDist(u.x,u.y,e)**2+(e.type==='wall'?0:T*T);if(d<bd){bd=d;best=e}}return best}
const ROAD_T=4;// seconds for one laborer to pave a tile
function nextBuild(u,o){if(o&&o.k==='build'&&o.queue&&o.queue.length){const n=o.queue.shift();u.order={k:'build',type:o.type,tx:n[0],ty:n[1],queue:o.queue};u.path=null}else u.order={k:'idle'}}
function endAttack(u,o){
 if(u.type!=='worker'){const e=findEnemy(u,U[u.type].sight*T,!!o.lim);if(e&&!(o.auto&&o.home&&Math.hypot(e.x-o.home.x,e.y-o.home.y)>leash(U[u.type])+U[u.type].sight*T*.5&&!homeFight(u,o,e.x,e.y))){u.order={k:'attack',t:e.id,resume:o.resume,auto:o.auto,home:o.home,stay:o.stay,from:o.from,lim:o.lim,t0:gameTime};u.path=null;return}}
 if(o.resume){u.order=o.resume;u.path=null}else if(o.auto&&o.home&&!o.stay&&Math.hypot(u.x-o.home.x,u.y-o.home.y)>T*1.5){goHome(u,o)}else{u.order={k:'idle'};u.path=null}
}
const leash=d=>Math.max(4*T,(d.range||0)+2.5*T);
// "the base": anywhere within a few tiles of the team's own buildings (refreshed every couple of seconds)
let baseC={t:-9,p:{}};
function inBase(team,x,y){if(gameTime-baseC.t>2){baseC={t:gameTime,p:{}};for(const e of ents)if(!e.dead&&e.cat==='b'&&e.complete&&!['wall','torch','cabin','plot','paddock'].includes(e.type))(baseC.p[e.team]||(baseC.p[e.team]=[])).push(e)}
 const L=baseC.p[team];if(!L)return false;for(const b of L)if((b.x-x)**2+(b.y-y)**2<(T*(5+b.w))**2)return true;return false}
const homeFight=(u,o,x,y)=>inBase(u.team,o.home.x,o.home.y)&&inBase(u.team,x,y);
function goHome(u,o){if(o.stay){u.order={k:'idle'};u.path=null;return}u.order={k:'move',dest:{x:o.home.x,y:o.home.y},post:{x:o.home.x,y:o.home.y}};u.path=null}
function doAttack(u,o,d,dt){
 if(o.lim&&o.from&&o.resume&&(Math.hypot(u.x-o.from.x,u.y-o.from.y)>o.lim||(gameTime-(o.t0||0)>8&&(()=>{const t=byId.get(o.t);return t&&edgeDist(u,t)>(d.range||d.r+20)+T})()))){u.ignId=o.t;u.ignT=gameTime+5;u.order=o.resume;u.path=null;return}// chased far enough: back to the march
 const t=byId.get(o.t);
 if(t&&!t.dead&&((u.type==='dragon'&&t.type==='wyrm')||(u.type==='wyrm'&&t.type==='dragon'))){if(u.type==='dragon'&&u.team>=0&&!u.wyN){u.wyN=1;note(u.team,'Your '+uName('dragon',u.team)+' will not raise a claw against the Elder Dragon. Out of fear or out of respect, it will not say.',true)}endAttack(u,o);return}
 if(!t||t.dead||(t.cat==='u'&&t.hidden)||(t.cat==='u'&&(U[t.type].fly||t.raidCtl)&&!hitsAir(u))||((t.cat==='u'||t.cat==='c')&&d.bOnly)||t.type==='woodwose'){endAttack(u,o);return}
 // troops that were jumped where they stood only chase a few tiles, then go back to their post
 // at home they'll go anywhere inside the base to deal with it, then return to their post
 if(o.auto&&o.home&&Math.hypot(u.x-o.home.x,u.y-o.home.y)>leash(d)&&!homeFight(u,o,t.x,t.y)){goHome(u,o);return}
 if(t.cat==='c'&&u.team===0&&HK.spear&&HK.spear(u,t,o))return;/* men throw spears rather than run up to it (Shane, Dec 27) */
 const reach=(d.range||(t.cat==='u'?d.r+U[t.type].r+5:t.cat==='c'?d.r+CR[t.type].r+5:d.r+16))+(u.type==='giant'?(t.cat==='b'?-14:10):0);// the Colossus: long arms and a long hammer reach a little past the usual (he shoves his own ranks aside to get there)
 // fighting the Elder Dragon on the ground: swordsmen spread out in a ring around her (so the second rank isn't stuck behind the first), and archers hang back near their full range
 if(t.type==='wyrm'&&!t.raidCtl&&!d.fly&&!d.siege&&u.type!=='worker'){const cdist=Math.hypot(u.x-t.x,u.y-t.y)||1,ca=Math.atan2(u.y-t.y,u.x-t.x);let nx=u.x,ny=u.y,go=false;
  if(d.range){if(cdist<=reach&&cdist<Math.min(reach-10,U.wyrm.r+d.range*.78)){/* back off to a spot still inside their range, or they'd dance at the edge and never loose an arrow */nx=u.x+Math.cos(ca)*d.speed*dt;ny=u.y+Math.sin(ca)*d.speed*dt;go=true}}
  else if(cdist<=reach+40){o.sl=o.sl||0;const R=U.wyrm.r+d.r+2;let da=(u.id*2.399)%TAU-ca;da=Math.atan2(Math.sin(da),Math.cos(da));if(o.sl<6&&Math.abs(da)>.18){o.sl+=dt;const rr=Math.max(R,cdist-d.speed*dt*.5),na=ca+Math.sign(da)*Math.min(Math.abs(da),d.speed*dt/rr);nx=t.x+Math.cos(na)*rr;ny=t.y+Math.sin(na)*rr;go=true}}
  if(go){if(walk(tileOf(nx),tileOf(ny))){u.x=nx;u.y=ny;u.mv=true;u.anim+=dt;u.path=null;if(cdist>reach){u.fa=ca+Math.PI;return}}else if(!d.range)o.sl=9}}
 if(edgeDist(u,t)<=reach){
  u.path=null;u.fa=Math.atan2(t.y-u.y,t.x-u.x);
  if(u.cd<=0){u.cd=d.cd;const dm=atk(u);
   if(d.siege)lob(u,t,dm);
   else if(d.aoe){// up close a dragon also rakes with its claws: quicker and single-target, so it doesn't only breathe fire
    const W_=u.type==='wyrm',CR_=d.r+34;
    // the Elder Dragon swipes at whoever has come close, not only the one she's breathing on: anyone on the ground in claw reach
    let ct=null;if(W_){if(edgeDist(u,t)<=CR_&&!(t.cat==='u'&&U[t.type].fly))ct=t;else{let bd=CR_;for(const e of ents){if(e.dead||e.hidden||e.cat!=='u'||U[e.type].fly||!hostile(u.team,e.team))continue;const dd=Math.hypot(e.x-u.x,e.y-u.y);if(dd<bd){bd=dd;ct=e}}}}
    let crowd=0;if(W_)for(const e of ents){if(e.dead||e.hidden||e.cat!=='u'||!hostile(u.team,e.team))continue;if(Math.hypot(e.x-t.x,e.y-t.y)<=d.aoe)crowd++}
    if(ct&&(W_?crowd<3&&Math.random()<.55:Math.random()<.75)){/* a crowd round her gets the fire, not the claw: a real boss fight */// only a dragon on the ground can claw; flyers breathe fire
    hit(u,ct,dm*2.4);u.cd=d.cd*.6;u.lunge=.28;u.clawAt=gameTime;u.clawSd=u.clawSd===1?-1:1;u.fa=Math.atan2(ct.y-u.y,ct.x-u.x);HK.fx({k:'claw',x:ct.x,y:ct.y-(ct.cat==='b'?10:4),tid:ct.id,t:0,d:1.3,a:u.fa,s:1.5});HK.sfxAt('clash',ct.x,ct.y);
    // a sweeping blow: the troops either side of him get raked too
    let n=0;for(const e of ents){if(n>=2||e===ct||e.dead||e.hidden||e.cat!=='u'||U[e.type].fly||!hostile(u.team,e.team))continue;const dx=e.x-u.x,dy=e.y-u.y,dd=Math.hypot(dx,dy);if(dd>CR_+10)continue;let da=Math.atan2(dy,dx)-u.fa;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<1.1){hit(u,e,dm*.8);HK.fx({k:'claw',x:e.x,y:e.y-4,tid:e.id,t:0,d:1,a:u.fa,s:1.1});n++}}}
    else breathe(u,t,W_?dm*1.6:dm)}/* her fire at the lair burns hot */
   else if(d.range){if(u.type==='wagon'){/* all three archers on the cart loose together: you see three arrows fly (one carries the cart's damage, so armor counts once, as before) */shoot(u,t,dm);for(const o of [-7,7])projs.push({x:u.x+o,y:u.y-8-Math.abs(o)*.3,t:t.id,dmg:0,a:u.id,tx:t.x+o*.6,ty:t.y})}else shoot(u,t,dm)}
   else{if(d.splash){const tx=t.x,ty=t.y,tm=t.team;for(const e of ents)if(e!==t&&!e.dead&&e.cat==='u'&&!e.hidden&&e.team===tm&&hostile(u.team,tm)&&(e.x-tx)**2+(e.y-ty)**2<(d.splashR||30)**2)hit(u,e,dm*.5)}
    hit(u,t,u.type==='giant'&&t.cat==='b'?dm*4:dm);// the Colossus smashes walls and buildings: 4x damage to them
    u.lunge=u.type==='giant'?.75:.18;// the Colossus's hammer comes round slow and heavy
    HK.sfxAt(u.type==='giant'?'giant_hit':u.type==='ram'?'ramhit':u.type==='worker'||t.cat!=='u'?'hit':'clash',u.x,u.y);if(isHog(u)&&Math.random()<.2)HK.sfxAt('hog',u.x,u.y)}}
  return;
 }
 o.rp=(o.rp||0)-dt;
 if(!u.path||o.rp<=0){o.rp=.6;goTo(u,t.cat==='u'||t.cat==='c'?{x:t.x,y:t.y}:{rect:t})}
 if(stepPath(u,dt,d.speed)){
  if(u.partial&&u.type!=='worker'&&!d.fly){const w=blocker(u);if(w&&w!==t){u.order={k:'attack',t:w.id,resume:o};u.path=null;return}}
  const a=Math.atan2(t.y-u.y,t.x-u.x),s=d.speed*dt,nx=u.x+Math.cos(a)*s,ny=u.y+Math.sin(a)*s;
  if(d.fly||walk(tileOf(nx),tileOf(ny))){u.x=nx;u.y=ny;u.mv=true;u.fa=a;u.anim+=dt}
 }
}
function doGather(u,o,d,dt){
 if(u.carry&&o.ph!=='work'){u.order={k:'return',next:{k:'gather',res:o.res,m:o.m,tile:o.tile}};u.path=null;return}
 if(o.res==='g'){
  let m=byId.get(o.m);
  if(m&&m.type==='hoard'){note(u.team,'The Elder Dragon guards this gold. Slay it to claim the treasure.');u.order={k:'idle'};u.path=null;if(u.hidden){u.hidden=false;placeOutRect(u,m)}return}
  if(!m||m.dead||m.gold<=0){
   if(u.hidden)u.hidden=false;
   const nm=nearestMine(u,26*T);if(!nm){u.order={k:'idle'};note(u.team,'No gold left nearby');return}
   o.m=nm.id;o.ph=null;u.path=null;m=nm;
  }
  if(o.ph==='work'){o.tm-=dt;u.pk=(u.pk||0)+dt;if(u.pk>=.9){u.pk=0;HK.sfxAt('pick',m.x,m.y,u.team)}if(o.tm<=0){
   m.gold-=10;u.carry={r:'g',n:Math.round(10*gm(u.team)*wm(u.team)*(LP().goldMul||1))};u.hidden=false;
   const k=nearestKeep(u);placeOutRect(u,m,k?k.x:null,k?k.y:null);
   if(m.gold<=0){kill(m);note(u.team,'A gold mine has run dry');HK.mineEmpty(u)}
   u.order={k:'return',next:{k:'gather',res:'g',m:m.id}};u.path=null}
   return}
  if(adjRect(u,m)){o.ph='work';o.tm=1.8;u.hidden=true;u.path=null;u.x=m.x;u.y=m.y;return}
  if(!u.path)goTo(u,{rect:m});
  if((stepPath(u,dt,d.speed)&&!creep(u,m,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4)u.order={k:'idle'}}
 }else{
  let i=o.tile;const kind=o.res==='s'?3:o.res==='t'?7:1;
  if(o.ore!=null&&o.ph!=='work'&&terrain[o.ore]!==3){const nx=HK.oreNext?HK.oreNext(o.ore):-1;if(nx>=0){o.ore=o.tile=i=nx;o.st=null;o.ph=null;u.path=null}else o.ore=null}else if(o.ore!=null&&terrain[i]!==kind){o.tile=i=o.ore;o.st=null;o.ph=null;u.path=null}/* sent for iron, he digs through whatever stone is in the way (Shane, Dec 28) */
  if(o.res==='w'&&o.at==null)o.at=i;/* where thou sent him: he stays near there */
   if(terrain[i]!==kind){const k=o.res==='w'&&(wagonFor(u,null)&&Math.hypot(wagonFor(u,null).x-(o.at%MW+.5)*T,wagonFor(u,null).y-(((o.at/MW)|0)+.5)*T)<WG_NEAR?wagonFor(u,null):nearestKeep(u)),ni=k?homeTree(o.at%MW,(o.at/MW)|0,8,tileOf(k.x),tileOf(k.y)):-1,n2=ni>=0?ni:nearestTree(i%MW,(i/MW)|0,o.res==='t'?6:10,kind);if(ni<0&&o.res==='w'&&n2>=0)o.at=n2;if(n2<0){u.order={k:'idle'};return}o.tile=i=n2;o.ph=null;u.path=null}
  if(o.ph==='work'){
   u.fa=Math.atan2(((i/MW|0)+.5)*T-u.y,(i%MW+.5)*T-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);o.tm-=dt*(o.res==='s'&&u.team===0&&HK.stoneToolK?HK.stoneToolK():1)*(u.team===0&&!u.settler&&HK.workK?HK.workK()*(HK.gatherK?HK.gatherK():1):1)*(u.sick?.5:1)*(u.chill?.5:1);/* Bram's quarter is in the load now, not the swing: most of a trip is walking (Dec 27) *//* axes and picks from the wagon (Dec 21) *//* well-paid men work faster (Dec 20) */
   u.pk=(u.pk||0)+dt;if(u.pk>=.9){u.pk=0;HK.sfxAt(o.res==='s'?'pick':'chop',(i%MW+.5)*T,((i/MW|0)+.5)*T,u.team)}
   if(o.tm<=0){if(o.res==='t'){clearThicket(i);u.carry={r:'w',n:Math.round(5*wm(u.team)*(LP().woodMul||1))}}else{const fe=o.res==='s'&&u.team===0&&HK.isOre&&HK.isOre(i)?1:0;treeWood[i]=Math.max(0,treeWood[i]-10);if(treeWood[i]<=0)fellTree(i);
    u.carry={r:o.res,b:BIO?BIO[i]:-1,n:Math.round(10*gm(u.team)*wm(u.team)*(o.res==='s'&&LP().stoneMul||o.res==='w'&&LP().woodMul||1)*(o.res==='s'&&BIO&&BIO[i]===4?1.3:1))}/* highland stone is worth a third more */;if(fe)u.carry.fe=1}if(u.fore)u.carry.n=Math.floor(u.carry.n*1.25+Math.random());u.chop=0;u.order={k:'return',next:{k:'gather',res:o.res,tile:o.ore!=null&&terrain[o.ore]===3?o.ore:i,at:o.at,ore:o.ore}};u.path=null}
   return}
  /* one laborer to a spot (Shane, Dec 13: two stood in each other chopping): each claims his own free tile beside the tree or rock, and if the tree has none left he takes the next tree that does */
  if(o.ore!=null&&(o.st==null&&gameTime>=(o.stR||0)||o.st!=null&&standTaken(u,o.st))){const w=oreWay(u,o.ore);u.path=null;if(w){o.tile=i=w[0];o.st=w[1]}else{o.st=null;o.stR=gameTime+1}}
  if(o.res!=='t'&&!(o.ore!=null&&o.st==null)){if(o.st==null?gameTime>=(o.stR||0):standTaken(u,o.st)){let st=standFor(u,i);if(st<0){const alt=freeTree(u,i,kind);if(alt>=0){o.tile=i=alt;st=standFor(u,i)}}o.st=st>=0?st:null;if(st<0)o.stR=gameTime+1;u.path=null}
   if(o.st!=null){const sx=(o.st%MW+.5)*T,sy=(((o.st/MW)|0)+.5)*T;if(Math.abs(u.x-sx)<T*.6&&Math.abs(u.y-sy)<T*.6){const dd=Math.hypot(sx-u.x,sy-u.y),stp=d.speed*dt;if(dd>T*.12){u.x+=(sx-u.x)*Math.min(1,stp/dd);u.y+=(sy-u.y)*Math.min(1,stp/dd);u.fa=Math.atan2(sy-u.y,sx-u.x);u.path=null;return}/* step onto the middle of his own spot */o.ph='work';o.tm=o.res==='s'?4.2:3.4;u.path=null;return}
    if(!u.path)goTo(u,{x:sx,y:sy});if(stepPath(u,dt,d.speed)){u.path=null;o.f=(o.f||0)+1;if(o.f>4){o.st=null;if(o.f>8)u.order={k:'idle'}}}return}}
  if(adjTile(u,i)||(o.res==='t'&&tileOf(u.x)===i%MW&&tileOf(u.y)===((i/MW)|0))){o.ph='work';o.tm=o.res==='s'?4.2:o.res==='t'?1.8:3.4;u.path=null;return}
  if(!u.path)goTo(u,{tile:i});
  if(stepPath(u,dt,d.speed)){u.path=null;o.f=(o.f||0)+1;if(o.f>4)u.order={k:'idle'}}
 }
}
function doReturn(u,o,d,dt){
 if(u.carry&&u.carry.r==='egg'){u.order={k:'egg',n:u.carry.from};u.path=null;return}
 if(!u.carry){u.order=o.next?{...o.next,ph:null}:{k:'idle'};u.path=null;return}
 if(o.wid==null&&u.team===0&&(u.carry.r==='w'||u.carry.r==='s')){const w=wagonFor(u,nearestKeep(u));o.wid=w?w.id:0}
 if(o.wid){const w=byId.get(o.wid);if(!w||w.dead||!w.wg||w.wg.st!=='park'||wgLoad(w)>=WGC()){o.wid=0;u.path=null}
  else{if(Math.hypot(w.x-u.x,w.y-u.y)<1.7*T){const W=w.wg;W.load[u.carry.r]=(W.load[u.carry.r]||0)+u.carry.n;if(u.carry.fe)W.load.fe=(W.load.fe||0)+1;
    
    u.carry=null;u.order=o.next?{...o.next,ph:null}:{k:'idle'};u.path=null;return}
   if(!u.path)goTo(u,{x:w.x,y:w.y});if(stepPath(u,dt,d.speed)){u.path=null;o.f=(o.f||0)+1;if(o.f>4){o.wid=0;o.f=0}}return}}/* a parked Supply Wagon nearer than home takes the load (Dec 20) */
 let k=byId.get(o.k2);
 if(!k||k.dead||!k.complete){k=nearestKeep(u);if(!k){u.order={k:'idle'};note(u.team,'Build a '+bName('keep',u.team)+' to deliver goods');return}o.k2=k.id;u.path=null}
 if(adjRect(u,k)){
  if(u.carry.fe&&HK.iron)HK.iron(1,u.x,u.y);R[u.team][u.carry.r]=(R[u.team][u.carry.r]||0)+u.carry.n;/* Peacetime: a little vein of gold in the quarry stone, now and then (Shane, Dec 20) */
  if(u.team===0)stats[u.carry.r==='g'?'gold':u.carry.r==='s'?'stone':'wood']=(stats[u.carry.r==='g'?'gold':u.carry.r==='s'?'stone':'wood']||0)+u.carry.n;
  u.carry=null;u.order=o.next?{...o.next,ph:null}:{k:'idle'};u.path=null;return;
 }
 if(!u.path)goTo(u,{rect:k});
 if((stepPath(u,dt,d.speed)&&!creep(u,k,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4)u.order={k:'idle'}}
}
const REP_MAX=3,REP_SLOW=3;// at most 3 laborers on one building; one laborer takes 3x the build time to fix it from scratch
function repCount(b,team,skip){let n=0;for(const e of ents)if(e!==skip&&!e.dead&&e.team===team&&e.cat==='u'&&e.order&&e.order.k==='repair'&&e.order.b===b.id&&e.order.on)n++;return n}
function doRepair(u,o,d,dt){
 const b=byId.get(o.b);if(!b||b.dead||!b.complete||b.hp>=b.maxHp){u.order={k:'idle'};u.path=null;return}
 if(!o.on){if(repCount(b,u.team,u)>=REP_MAX){if(!o.quiet)note(u.team,'Max repair team: 3 laborers per building');u.order={k:'idle'};u.path=null;return}o.on=true}
 if(adjRect(u,b)){u.path=null;u.fa=Math.atan2(b.y-u.y,b.x-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);
  const c=costOf(b.type,u.team),rate=b.maxHp/((b.btime||B[b.type].time)*REP_SLOW),hp=Math.min(rate*dt,b.maxHp-b.hp),f=.3*hp/b.maxHp,cg=c.g*f,cw=c.w*f;
  const own=o.quiet&&u.settler;/* a settler mends his own home and fields with his own timber: the crown pays nothing (Shane, Nov 30) */
  if(!own&&(R[u.team].g<cg||R[u.team].w<cw)){note(u.team,'Not enough to keep repairing');u.order={k:'idle'};return}
  if(!own){R[u.team].g-=cg;R[u.team].w-=cw}b.hp+=hp;if(own&&!o.free){o.acc=(o.acc||0)+hp;if(o.acc>=100){o.acc-=100;u.settler.wood=Math.max(0,(u.settler.wood||0)-1);if(!u.settler.wood&&b.hp<b.maxHp){u.order={k:'idle'};return}}}b.repT=gameTime;o.ht=(o.ht||0)-dt;if(o.ht<=0){o.ht=.9;HK.sfxAt('hammer',b.x,b.y)}
  if(b.hp>=b.maxHp){b.hp=b.maxHp;u.order={k:'idle'};if(!o.quiet)note(u.team,nameOf(b)+' repaired')}return}
 if(!u.path)goTo(u,{rect:b});
 if((stepPath(u,dt,d.speed)&&!creep(u,b,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4)u.order={k:'idle'}}
}
function doBuild(u,o,d,dt){
 const bd=B[o.type];
 // a laborer sent to build while he's down a mine or inside a building steps out first (otherwise he can't path and the tile gets skipped)
 if(u.hidden&&o.ph!=='in'){const tx=clamp(tileOf(u.x),0,MW-1),ty=clamp(tileOf(u.y),0,MH-1),b=byId.get(occ[idx(tx,ty)]);u.hidden=false;if(b){if(b.cat==='b'&&!b.complete&&b.builder===u.id)b.builder=0;placeOutRect(u,b)}u.path=null}
 if(o.ph==='go'){const b=byId.get(o.b);if(!b||b.dead||b.complete||b.team!==u.team){u.order={k:'idle'};u.path=null;return}
  const w=byId.get(b.builder);if(w&&w!==u&&!w.dead&&w.hidden&&w.order.k==='build'&&w.order.b===b.id){note(u.team,'Someone is already building that');u.order={k:'idle'};u.path=null;return}
  if(adjRect(u,b)){b.builder=u.id;u.hidden=true;u.x=b.x;u.y=b.y;u.path=null;o.ph='in';o.tx=b.tx;o.ty=b.ty;b.hamT=1.2;HK.sfxAt('start',b.x,b.y,u.team);return}
  if(!u.path)goTo(u,{rect:b});
  if((stepPath(u,dt,d.speed)&&!creep(u,b,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4){if(!selfRun(u))note(u.team,"Can't reach that spot");u.order={k:'idle'}}}
  return}
 if(o.ph==='in'&&u.bld){const b=byId.get(o.b);if(b&&!b.dead&&!b.complete){u.fa=Math.atan2(b.y-u.y,b.x-u.x);u.bt=(u.bt||0)-dt;if(u.bt<=0){u.bt=.85+Math.random()*.3;u.lunge=.18}return}u.bld=null}
 if(o.ph==='in'){const b=byId.get(o.b);if(!b||b.dead||b.complete){if(u.hidden){u.hidden=false;placeOutRect(u,{tx:o.tx,ty:o.ty,w:bd.w,h:bd.h})}nextBuild(u,o)}return}
 const r={tx:o.tx,ty:o.ty,w:bd.w,h:bd.h};
 // road tiles: close enough is fine (another laborer paving the next tile can block the exact spot)
 if(o.type==='road'?rectDist(u.x,u.y,r)<T*1.7:o.type==='bridge'?rectDist(u.x,u.y,r)<T*1.2:adjRect(u,r)){
  // paving takes a laborer a few seconds a tile: pay when he starts, the cobbles go down when he's done
  if(o.type==='bridge'){const i=idx(o.tx,o.ty);u.path=null;
   if(terrain[i]!==2||isBridge(i)){nextBuild(u,o);return}
   if(!tech[u.team].citadel&&!(HK.isDitch&&HK.isDitch(i))){note(u.team,'Needs a '+rsName('citadel',u.team));u.order={k:'idle'};return}/* a plank bridge over a ditch needs no Citadel (Dec 21) */
   if(!o.pave){if(!afford(u.team,costOf('bridge',u.team))){note(u.team,'Not enough timber for the bridge');u.order={k:'idle'};return}spend(u.team,costOf('bridge',u.team));o.pave=1e-3}
   u.fa=Math.atan2((o.ty+.5)*T-u.y,(o.tx+.5)*T-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);o.pave+=dt*bm(u.team)/BRIDGE_T;
   if(Math.random()<dt*1.2)HK.fx({k:'puff',x:(o.tx+.2+Math.random()*.6)*T,y:(o.ty+.3+Math.random()*.5)*T,t:0,d:.5});
   if(o.pave>=1){deco[i]=o.dir==='v'?31:30;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(o.tx+dx,o.ty+dy))HK.tile(o.tx+dx,o.ty+dy,idx(o.tx+dx,o.ty+dy));HK.sfxAt('start',(o.tx+.5)*T,(o.ty+.5)*T,u.team);
    if(o.queue&&o.queue.length){const n=o.queue.shift();u.order={k:'build',type:'bridge',tx:n[0],ty:n[1],queue:o.queue,dir:o.dir}}else u.order={k:'idle'}}
   return}
  if(o.type==='road'){const i=idx(o.tx,o.ty);u.path=null;
   const RK=roadKind(u.team),DT=HK.isDitch&&HK.isDitch(i)&&terrain[i]===2&&!(deco[i]>=30&&deco[i]<=31);if(deco[i]===10||deco[i]===RK||(terrain[i]!==0&&!DT)||occ[i]){nextBuild(u,o);return}/* a road can be laid over a ditch (Dec 21) */
   if(!o.pave){if(!afford(u.team,costOf('road',u.team))){note(u.team,'Not enough stone to lay cobbles');u.order={k:'idle'};return}spend(u.team,costOf('road',u.team));o.pave=1e-3}
   u.fa=Math.atan2((o.ty+.5)*T-u.y,(o.tx+.5)*T-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);o.pave+=dt*bm(u.team)/(RK===10?ROAD_T:ROAD_T*.5);
   if(Math.random()<dt*1.5)HK.fx({k:'puff',x:(o.tx+.2+Math.random()*.6)*T,y:(o.ty+.3+Math.random()*.5)*T,t:0,d:.5});
   if(o.pave>=1){if(DT&&HK.culvert)HK.culvert(i);deco[i]=RK;if(u.team===0&&typeof stats!=='undefined'&&stats){stats.roadN=(stats.roadN||0)+1;const L=stats.roadT||(stats.roadT=[]);if(!L.includes(i)&&L.length<600)L.push(i)}/* counted for peace and the people's favour */for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inMap(o.tx+dx,o.ty+dy))HK.tile(o.tx+dx,o.ty+dy,idx(o.tx+dx,o.ty+dy));nextBuild(u,o)}
   return}
  canPlace.wall=o.type==='wall'||o.type==='toll';const cpOk=canPlace(o.tx,o.ty,bd.w,bd.h,0);canPlace.wall=false;/* a wall or toll gate may cross the road in (Shane, Dec 25) */
  if(!cpOk){if(u.settler){u.settler.site=null;u.order={k:'idle'};u.path=null;return}if(!(o.queue&&o.queue.length))note(u.team,'Something is in the way');nextBuild(u,o);return}
  if(o.type==='keep'&&nearMine(o.tx,o.ty,bd.w,bd.h)){note(u.team,ROCKY);u.order={k:'idle'};return}
  const MV=o.mv?byId.get(o.mv):null;if(o.mv&&(!MV||MV.dead||MV.team!==u.team)){u.order={k:'idle'};return}/* moving a building (Shane, Dec 8): a small fee, and the old one stands until the new one is up */
  const BC=MV?moveFee(MV):costOf(o.type,u.team);if(!afford(u.team,BC)){note(u.team,MV?'Not enough gold to move the '+bName(o.type,u.team):'Not enough to build a '+bName(o.type,u.team));u.order={k:'idle'};return}
  if(o.type==='roost'&&!MV){const l=roostLock(u.team,true);if(l){note(u.team,l);u.order={k:'idle'};return}}
  if(bd.req&&!ents.some(e=>!e.dead&&e.team===u.team&&e.type===bd.req&&e.complete)){note(u.team,'Needs a finished '+B[bd.req].name);u.order={k:'idle'};return}
  if(bd.castle&&!tech[u.team].castle){note(u.team,'Needs a '+rsName('castle',u.team));u.order={k:'idle'};return}
  if(bd.citB&&!tech[u.team].citadel&&!peaceOn(u.team)){note(u.team,'Needs a '+rsName('citadel',u.team));u.order={k:'idle'};return}
  spend(u.team,BC);const b=mkBuilding(o.type,u.team,o.tx,o.ty,false);if(MV){b.moveOf=MV.id;b.prog=.5;b.hp=Math.round(b.maxHp*.5)}
  b.builder=u.id;u.hidden=true;u.x=b.x;u.y=b.y;u.path=null;o.ph='in';o.b=b.id;b.hamT=1.2;
  HK.sfxAt('start',b.x,b.y,u.team);
  return;
 }
 if(!u.path)goTo(u,{rect:r});
 if((stepPath(u,dt,d.speed)&&!creep(u,r,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4){if(!(o.queue&&o.queue.length)&&!selfRun(u))note(u.team,"Can't reach that spot");nextBuild(u,o)}}
}
// construction: the builder inside and every laborer helping from outside each add the same progress
function buildTick(b,dt){const bt2=(b.btime||B[b.type].time)/bm(b.team)/(b.team===0&&HK.workK?HK.workK()*(HK.buildK?HK.buildK():1)*(HK.foreB?HK.foreB(b):1):1);b.prog+=dt/bt2;/* the Master Builder (Dec 21) */b.hp=Math.min(b.maxHp,b.hp+b.maxHp*.9*dt/bt2)}
/* a moved building: the fee is a share of what it cost, the work half a new build */
const MOVE_SKIP=new Set(['id','tx','ty','x','y','w','h','prog','complete','builder','moveOf','dead','hurt','blaze','cracked','hp','maxHp','btime','hamT','demoT','demoQ','seen','queue','qt','rally']);
function moveFee(b){const c=costOf(b.type,b.team)||{};if(HK.fresh&&HK.fresh())return{g:0,w:Math.max(10,Math.round((c.w||0)*.15)),s:0};return{g:Math.max(20,Math.round((c.g||0)*.15)),w:0,s:0}}/* Ashvale: no gold, so moving costs a little timber (Dec 26) */
function moveFinish(o,b){for(const k of Object.keys(o))if(!MOVE_SKIP.has(k))b[k]=o[k];b.maxHp=o.maxHp;b.hp=o.maxHp;b.rally=o.rally;b.queue=o.queue||[];b.qt=o.qt||0;
 for(const u of ents)if(!u.dead&&u.cat==='u'&&u.hidden&&u.shel&&u.shel.b===o.id)u.shel.b=b.id;
 o.dead=true;setOcc(o,0);if(typeof FLW!=='undefined')FLW.delete(o.id);delete b.moveOf;HK.sfx('built',b.team)}
function buildDone(b){if(b.complete)return;b.prog=1;b.complete=true;if(b.moveOf){const o0=byId.get(b.moveOf);if(o0&&!o0.dead)moveFinish(o0,b);else delete b.moveOf}const w=byId.get(b.builder);
 if(w&&!w.dead&&w.bld===b.id){w.bld=null;nextBuild(w,w.order)}
 else if(w&&!w.dead&&w.hidden){w.hidden=false;placeOutRect(w,b);nextBuild(w,w.order)}
 if(b.type!=='wall'&&b.type!=='cabin'&&b.type!=='plot'&&b.type!=='paddock'&&b.type!=='lodge'){note(b.team,bName(b.type,b.team)+' complete');HK.sfx('built',b.team)}}// settlers' cabins and fields go up quietly
function doHelp(u,o,d,dt){
 // sent along with the builder to a spot that isn't laid out yet: wait there until the foundation appears
 if(o.b==null&&o.tx!=null){const id=occ[idx(clamp(o.tx,0,MW-1),clamp(o.ty,0,MH-1))],e=id&&byId.get(id);
  if(e&&e.cat==='b'&&e.team===u.team&&!e.complete)o.b=id;
  else{o.wt=(o.wt||0)+dt;if(o.wt>45||(e&&e.cat==='b'&&e.complete)){u.order={k:'idle'};u.path=null;return}
   const r={tx:o.tx,ty:o.ty,w:o.w||2,h:o.h||2};if(adjRect(u,r)){u.path=null;return}
   if(!u.path)goTo(u,{rect:r});if((stepPath(u,dt,d.speed)&&!creep(u,r,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4){u.order={k:'idle'}}}return}}
 const b=byId.get(o.b);if(!b||b.dead||b.team!==u.team||b.complete){u.order=o.resume&&o.resume.k!=='help'?o.resume:{k:'idle'};u.path=null;return}/* called away (the royal garden): back to what they were doing */
 if(adjRect(u,b)){u.path=null;u.fa=Math.atan2(b.y-u.y,b.x-u.x);u.chop=(u.chop||0)+dt*(u.fore?1.5:1);buildTick(b,dt);
  o.ht=(o.ht||0)-dt;if(o.ht<=0){o.ht=1.1+Math.random()*.5;HK.sfxAt('hammer',b.x,b.y,b.team)}
  if(b.prog>=1)buildDone(b);return}
 if(!u.path)goTo(u,{rect:b});
 if((stepPath(u,dt,d.speed)&&!creep(u,b,dt,d.speed))){u.path=null;o.f=(o.f||0)+1;if(o.f>4)u.order={k:'idle'}}
}
function updBuilding(b,dt){
 if(b.complete&&b.hp<b.maxHp&&b.hp>b.maxHp-.5)b.hp=b.maxHp;// a sliver short from rounding counts as full (no false 'needs repair')
 const d=B[b.type];
 if(b.demoT>0){if(demoTick(b,dt))return;if(Math.random()<dt*3)HK.fx({k:'puff',x:b.x+(Math.random()-.5)*b.w*T*.8,y:b.y+(Math.random()-.5)*b.h*T*.6,t:0,d:.7})}
 if(!b.complete){
  const w=byId.get(b.builder);
  const atIt=w&&!w.dead&&(w.hidden||w.bld===b.id);
  if(atIt){b.hamT=(b.hamT||1)-dt;if(b.hamT<=0){b.hamT=1.1+Math.random()*.7;HK.sfxAt('hammer',b.x,b.y,b.team)}}
  if(atIt)buildTick(b,dt);
  if(b.prog>=1)buildDone(b);
  return;
 }
 if(d.dmg){const ts=b.bastion?{range:230,dmg:13,cd:1.05,archers:3}:d;b.cd-=dt;if(b.cd<=0){const e=findEnemy(b,ts.range,true);if(e){b.cd=ts.cd;if(ts.archers)towerVolley(b,e,ts);else shoot(b,e,ts.dmg)}else b.cd=.3}}
 if(b.queue.length){
  const ty=b.queue[0],it=U[ty]||RS[ty];
  if(U[ty]&&b.qt===0){const sp=supply(b.team);if(sp.used+1>sp.cap){if(!b.wait)note(b.team,sp.cap>=popCap()?'Army is at its '+popCap()+' limit':'Need food: build a '+bName('farm',b.team));b.wait=true;return}}
  b.wait=false;b.qt+=dt*bm(b.team);
  if(b.qt>=it.time){b.queue.shift();b.qt=0;if(U[ty])spawnFrom(b,ty);else applyResearch(b,ty)}
 }
}
function spawnFrom(b,type){
 const u=mkUnit(type,b.team,b.x,b.y),rp=b.rally;
 const dir=b.team===0?1:-1;
 placeOutRect(u,b,rp?rp.x:b.x+dir*T*3,rp?rp.y:b.y-dir*T*3);
 if(rp){
  if(type==='worker'&&rp.m){u.order={k:'gather',res:'g',m:rp.m}}
  else if(type==='worker'&&rp.tile!=null){u.order={k:'gather',res:terrain[rp.tile]===3?'s':terrain[rp.tile]===7?'t':'w',tile:rp.tile}}
  else u.order={k:'move',dest:{x:rp.x,y:rp.y}};
 }
 HK.sfx('ready',b.team);HK.trained(u);
}
// every troop is open to players on every difficulty; the computer opponent keeps its own per-difficulty limits
const WAR_SELL=['barracks','stable','forge','workshop','roost'];
const peaceOn=team=>team===0&&typeof __peaceOn==='function'&&__peaceOn();// thy realm at peace: no soldiers trained, no war upgrades
function trainsFor(b){if(peaceOn(b.team))return b.type==='keep'?(HK.fresh&&HK.fresh()&&b.team===0?[]/* Ashvale: guards sign on at the notice board (Shane, Dec 22) */:hallLv(b.team)<1?[]:hallLv(b.team)<2?['worker']:['worker','guard']):[];/* Peacetime: laborers are hired from the settlers, never trained (Shane, Dec 20) *//* nobody is trained at a campfire: the travellers are all there is *//* at peace the Keep trains guards; the Barracks is a war building, to be pulled down (Shane, Nov 26) */const L=[...(B[b.type].trains||[])];if(b.type==='keep')L.push('giant');return L}
function heroLock(team){if(ents.some(e=>!e.dead&&e.team===team&&(e.type==='giant'||(e.cat==='b'&&e.queue.includes('giant')))))return uName('giant',team)+' already raised';
 if(gameTime<(heroCD[team]||0))return'Returns in '+fmtTime(heroCD[team]-gameTime);return null}
function train(b,type,quiet){
 const d=U[type],s=supply(b.team);
 const fail=m=>{if(!quiet)note(b.team,m);return false};
 if(b.queue.length>=5)return fail('Queue is full');
 if((d.elite||d.cit)&&!tech[b.team].citadel)return fail('Needs a '+rsName('citadel',b.team));
 if(d.hero){const hl=heroLock(b.team);if(hl)return fail(hl)}
 if(d.healer){const hl=healLock(b.team);if(hl)return fail(hl)}
 if(!afford(b.team,d.cost))return fail(lack(b.team,d.cost));
 spend(b.team,d.cost);b.queue.push(type);return true;
}
// healers: at most 3 per kingdom, counting ones in training
const HEAL_MAX=3;
function healLock(team){const n=ents.filter(e=>!e.dead&&e.team===team&&U[e.type]&&U[e.type].healer).length+ents.reduce((a,b)=>a+(!b.dead&&b.team===team&&b.queue?b.queue.filter(q=>U[q]&&U[q].healer).length:0),0);return n>=HEAL_MAX?'Only '+HEAL_MAX+' '+uPl('cleric',team)+' allowed':null}
// a healer mends the most hurt friendly soldier nearby, a little at a time. Slow on purpose: it helps between fights, not much during one
const HEAL_AMT=5.4,HEAL_CD=3,HEAL_RANGE=2.6*T,HEAL_LEASH=6*T;
const healable=e=>e.cat==='u'&&!e.dead&&!e.hidden&&U[e.type]&&!U[e.type].siege&&!U[e.type].bOnly&&e.type!=='wagon'&&e.hp<e.maxHp;/* healers mend one another too, never themselves (Shane, Nov 29) */
/* clerics hang back like archers: marching in, they stop short of the fight, just near enough to heal, and step back if a foe closes in (Shane, Nov 26) */
function healerHold(u,dt){u.hhT=(u.hhT||0)-dt;if(u.hhT>0)return;u.hhT=.3;let nd=1e9,ne=null;
 if(u.order.k==='move'&&!u.order.heal&&!u.order.back&&!u.order.ret){u.cpost=null;if(u.order.dest)u.chome={x:u.order.dest.x,y:u.order.dest.y}}/* thy own order is the new post */
 if(!u.chome&&u.order.k==='idle')u.chome={x:u.x,y:u.y};
 for(const e of ents){if(e.dead||e.hidden||e.cat!=='u'||e.team<0||!hostile(u.team,e.team)||!U[e.type].dmg||U[e.type].fly&&!U[e.type].range)continue;const dd=Math.hypot(e.x-u.x,e.y-u.y);if(dd<nd){nd=dd;ne=e}}
 if(!ne)return;
 if(nd<2.2*T){if(!u.cpost)u.cpost={x:u.x,y:u.y};const a=Math.atan2(u.y-ne.y,u.x-ne.x);u.order={k:'move',dest:{x:u.x+Math.cos(a)*T*2.5,y:u.y+Math.sin(a)*T*2.5},back:1};u.path=null;return}
 if(u.order.k==='move'&&!u.order.back&&!u.order.heal&&nd<3.5*T){u.order={k:'idle'};u.path=null}}/* a healer on her way to the wounded keeps going, right up behind the line (Shane, Nov 29) */
/* is a foe that can hurt you within r of this spot? clerics won't walk up to a soldier who's still in the thick of it (Shane, Nov 27: clerics kept rushing to the front) */
function foeNear(team,x,y,r){for(const e of ents){if(e.dead||e.hidden||e.cat!=='u'||e.team<0||!hostile(team,e.team)||!U[e.type].dmg)continue;if((e.x-x)**2+(e.y-y)**2<r*r)return true}return false}/* walking up to mend a wounded soldier may bring it a little nearer */
/* where to stand to mend a soldier in a fight: just behind him, on the side away from the foe nearest him, within reach of the heal */
function healSpot(u,e){let fd=1e9,f=null;for(const o of ents){if(o.dead||o.hidden||o.cat!=='u'||o.team<0||!hostile(u.team,o.team)||!U[o.type].dmg)continue;const d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<fd){fd=d;f=o}}
 const a=f&&fd<64*T*T?Math.atan2(e.y-f.y,e.x-f.x):Math.atan2(u.y-e.y,u.x-e.x);return[e.x+Math.cos(a)*T*1.9,e.y+Math.sin(a)*T*1.9]}
function healTick(u,dt){
 u.hcd=(u.hcd||0)-dt;if(u.hcd>0)return;
 let best=null,bp=1,near=null,nd=(U[u.type].sight*T)**2;
 for(const e of ents){if(e.team!==u.team&&hostile(u.team,e.team))continue;if(e.team<0||e===u||!healable(e))continue;
  const d2=(e.x-u.x)**2+(e.y-u.y)**2,p=e.hp/e.maxHp;
  if(d2<=HEAL_RANGE*HEAL_RANGE){if(p<bp){bp=p;best=e}}else if(d2<nd&&p<.9&&!foeNear(u.team,...healSpot(u,e),1.8*T)&&(!u.chome||Math.hypot(e.x-u.chome.x,e.y-u.chome.y)<HEAL_LEASH)){nd=d2;near=e}}/* only those within reach of the post: a healer doesn't follow the chase out of camp */
 if(best){best.hp=Math.min(best.maxHp,best.hp+HEAL_AMT);u.hcd=HEAL_CD;u.fa=Math.atan2(best.y-u.y,best.x-u.x);HK.fx({k:'heal',x:best.x,y:best.y-6,t:0,d:.9,sx:u.x,sy:u.y-10});return}
 /* nobody near needs mending: a healer may tend her own wounds (Shane, Nov 29) */
 if(!near&&u.hp<u.maxHp){u.hp=Math.min(u.maxHp,u.hp+HEAL_AMT);u.hcd=HEAL_CD;HK.fx({k:'heal',x:u.x,y:u.y-6,t:0,d:.9,sx:u.x,sy:u.y-10});return}
 u.hcd=.5;
 // nobody close enough: an idle healer walks over to the nearest badly hurt soldier it can see
 if(near&&(u.order.k==='idle'||u.order.heal)){if(!u.cpost)u.cpost={x:u.x,y:u.y};const [sx,sy]=healSpot(u,near);if(u.order.heal&&u.order.dest&&Math.hypot(u.order.dest.x-sx,u.order.dest.y-sy)<T)return;u.order={k:'move',dest:{x:sx,y:sy},heal:1};u.path=null;return}
 /* the fighting's over and nobody near needs mending: walk back to where thou left them, as the soldiers do (Shane, Nov 27: clerics stayed out past the line) */
 /* mending done: always back to the post, the safe place thou left them (Shane, Nov 29: they wandered out of camp after the foe was gone) */
 const home=u.chome||u.cpost;if(!near&&u.order.k==='idle'&&home){if(Math.hypot(u.x-home.x,u.y-home.y)<T*1.2){u.cpost=null;return}if(!foeNear(u.team,u.x,u.y,3.5*T)&&!foeNear(u.team,home.x,home.y,3*T)){u.order={k:'move',dest:{x:home.x,y:home.y},ret:1};u.path=null;u.cpost=null}}
}
/* ---------- settlers: disbanded soldiers living out their lives (after a victory, Stay in Ashvale) ----------
   Each finds an empty cabin or builds one near the woods, adds a garden plot, and by day wanders, fishes or hunts
   deer and rabbits (a bear now and then, which rarely ends well). At night they go inside until morning. */
// the fields beside a cabin: left and right of it, touching
function plotsBy(home){return ents.filter(e=>!e.dead&&e.type==='plot'&&e.team===home.team&&e.ty>=home.ty-2&&e.ty<=home.ty+2&&(e.tx===home.tx-2||e.tx===home.tx-3||e.tx===home.tx+home.w||e.tx===home.tx+home.w+1))}
// his horse's pen: a fenced square he builds from his own firewood once he owns a horse
function penBy(home){return ents.find(e=>!e.dead&&e.type==='paddock'&&e.team===home.team&&Math.hypot(e.tx-home.tx,e.ty-home.ty)<5)||null}
function penSpot(home){for(const [x,y] of [[home.tx,home.ty-3],[home.tx-1,home.ty-3],[home.tx+1,home.ty-3],[home.tx+home.w,home.ty+home.h+1],[home.tx-3,home.ty-3],[home.tx+home.w+1,home.ty-3],[home.tx+home.w+1,home.ty+home.h+1]])if(canPlace(x,y,2,2,0)&&!nearMine(x,y,2,2))return[x,y];return null}
function plotSpot(home,have,side){const L=home.tx-2,Rt=home.tx+home.w,used=have.map(p=>p.tx<home.tx?-1:1);
 for(const sd of [side,-side]){if(used.includes(sd))continue;const x0=sd<0?L:Rt;
  for(const [gx,dy] of [[0,0],[0,-1],[0,1],[sd,0],[sd,-1],[sd,1]]){const x=x0+gx,y=home.ty+dy;if(canPlace(x,y,2,2,0)&&!nearMine(x,y,2,2))return[x,y]}}
 return null}
// the yard in front of a cabin (fire pit, hitching rail): open ground, no trees, water or buildings
const FRONT=(tx,ty,f)=>{for(let y=ty+2;y<=ty+3;y++)for(let x=tx-1;x<=tx+3;x++)if(inMap(x,y))f(x,y,idx(x,y))};
function frontOpen(tx,ty){let ok=true;FRONT(tx,ty,(x,y,i)=>{if(terrain[i]===1||terrain[i]===2||terrain[i]===3||occ[i])ok=false});return ok}
/* relax 1-2: a settler who keeps finding no room settles for less (fewer trees, cabins closer together) */
function settleSpot(u,relax=0){const k=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep')||u;
 const near=!!(HK.settleNear&&HK.settleNear()),wid=near?Math.min(30,((u.settler&&u.settler.ff)||0)*1.5):0,far=near?10+wid:Math.max(26,MW*.3),span=near?10:Math.max(12,MW*.28);/* the land near camp fills up: each failed look goes a little further out, so families never pile up on the road (Shane, Dec 25) *//* Ashvale: families settle within reach of the camp, not out among the wolves (Shane, Dec 23) */
 for(let i=0;i<220;i++){const a=Math.random()*TAU,r=(i<160?far:near?(i<190?16+wid:20+wid):14)+Math.random()*span,tx=Math.round(k.x/T+Math.cos(a)*r),ty=Math.round(k.y/T+Math.sin(a)*r);
  if(!canPlace(tx,ty,2,2,1)||!canPlace(tx-2,ty,6,2,0)||nearMine(tx-2,ty,6,2))continue;if(!frontOpen(tx,ty))continue;{let rock=false;for(let y=ty-2;y<ty+6&&!rock;y++)for(let x=tx-4;x<tx+6;x++)if(inMap(x,y)&&terrain[idx(x,y)]===3){rock=true;break}if(rock)continue}/* never hard against the rocks: nobody walks over them or lights a fire on them (Shane, Dec 23) */let trees=0;for(let y=ty-3;y<ty+5;y++)for(let x=tx-3;x<tx+5;x++)if(inMap(x,y)&&terrain[idx(x,y)]===1)trees++;
  if(trees<(relax||(near&&i>=60)?0:i<120?6:2))continue;if(dang[idx(tx,ty)]||ents.some(e=>!e.dead&&(e.type==='wyrm'||e.type==='bear')&&Math.hypot(e.x/T-tx,e.y/T-ty)<11))continue;if(ents.some(e=>!e.dead&&(e.type==='cabin'||e.type==='keep'||e.type==='farm')&&Math.hypot(e.tx-tx,e.ty-ty)<(e.type==='cabin'?8-relax*2:7-relax)))continue;
  if(ents.some(e=>e!==u&&!e.dead&&e.settler&&e.settler.site&&Math.hypot(e.settler.site[0]-tx,e.settler.site[1]-ty)<8-relax*2))continue;return[tx,ty]}return null}
// send a settler to chop at the nearest tree (each load of firewood: +1 for him, +2 timber for the kingdom)
function chopNear(u,cx,cy){let best=null,bd=1e9;const hx=tileOf(cx),hy=tileOf(cy);for(let y=hy-10;y<=hy+10;y++)for(let x=hx-10;x<=hx+10;x++){if(!inMap(x,y)||terrain[idx(x,y)]!==1)continue;const d=Math.hypot(x-hx,y-hy);if(d<bd){bd=d;best=[x,y]}}
 if(!best)return false;const n=nearestWalk(best[0],best[1]);if(!n)return false;u.order={k:'move',dest:{x:(n[0]+.5)*T,y:(n[1]+.5)*T},job:{k:'chop',t:10+Math.random()*10,fx:(best[0]+.5)*T,fy:(best[1]+.5)*T}};u.path=null;return true}
/* a settler's ride ends on open ground, never inside a field or a pen (Shane, Nov 29: a rider stuck against a farm) */
function openDest(x,y){const p=nearestWalk(tileOf(x),tileOf(y),6);return p?{x:(p[0]+.5)*T,y:(p[1]+.5)*T}:{x,y}}
/* the folk run from bears, wolves and the creatures of the night, and everyone who isn't a soldier runs from the Elder Dragon (Shane, Nov 30) */
function dangerNear(x,y,wyrmOnly){let best=null,bd=1e18;for(const e of ents){if(e.dead||e.hidden)continue;let r=0;if(e.type==='wyrm'){if(!e.friendW&&!e.retire)r=11*T}else if(!wyrmOnly&&((e.cat==='c'&&(e.type==='bear'||e.type==='wolf'||(CR[e.type]&&CR[e.type].mon)))||e.raider))r=6*T;else if(!wyrmOnly&&e.type==='woodwose'&&!e.fade)r=4*T;/* folk give the wild man a wide berth instead of walking through him (Shane, Nov 30) */if(!r)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<r*r&&d<bd){bd=d;best=e}}return best}
function fleeTick(u,dt,wyrmOnly){if(u.hidden||u.shel)return false;const o=u.order||{};u.fc=(u.fc||0)-dt;if(u.fc>0)return false;u.fc=.5;const e=dangerNear(u.x,u.y,wyrmOnly);
 if(!e){if(u.fleePrev&&!o.flee){if(o.k==='idle'){u.order=u.fleePrev;u.path=null}u.fleePrev=null}return false}
 const a=Math.atan2(u.y-e.y,u.x-e.x),p=nearestWalk(tileOf(u.x+Math.cos(a)*6*T),tileOf(u.y+Math.sin(a)*6*T),6);if(!p)return false;
 if(!o.flee)u.fleePrev=o.k&&o.k!=='idle'&&o.k!=='move'?o:null;u.order={k:'move',dest:{x:(p[0]+.5)*T,y:(p[1]+.5)*T},flee:1};u.path=null;return true}
function settlerTick(u,dt){const S=u.settler;if(u.shel){S.job=null;return false}/* running for shelter: no stopping */
 if(S.come){S.job=null;return false}/* on the way to her first home: nothing else first (Shane, Jan 2) */
 if(u.mob)return false;/* the uprising: he marches with the mob, torch in hand */
 if(u.team>=0&&!S.consort&&fleeTick(u,dt)){S.job=null;S.ride=false}const o=u.order;if(o.flee)return false;
 /* stuck on the way somewhere (5 seconds without getting anywhere): give it up and think again */
 if(o&&o.k==='move'){const m=Math.hypot(u.x-(u.skX||0),u.y-(u.skY||0));if(m>T*.5){u.skX=u.x;u.skY=u.y;u.skT=0}else if((u.skT=(u.skT||0)+dt)>1.5){/* turn round quickly when blocked (Shane, Nov 30) */u.skT=0;u.order={k:'idle'};u.path=null;S.ride=false;return false}}else u.skT=0;
 if(S.consort)return consortTick(u,dt);
 if(u.pet&&!u.hidden&&u.team===0){u.path=null;u.mv=0;return true}/* a villager with a petition stops and waits for the king, so he's easy to tap, even on horseback (Shane, Nov 24) */
 if(u.team===0&&S.home==null&&S.site&&!u.hideBeast&&HK.earlyTax&&HK.earlyTax()){S.taxF=(S.taxF||0)+dt*PLOT_TAX*TAXF/60;if(S.taxF>=1&&R[0]){const n=Math.floor(S.taxF);S.taxF-=n;R[0].g+=n;if(stats)stats.tax=(stats.tax||0)+n}}/* Ashvale: a family pays its field tax from the day it picks its plot (Shane, Dec 23) */
  if(S.plot&&S.home!=null&&!S.fallow&&!u.hideBeast){S.crop=(S.crop||0)+dt*S.plot*15/60;if(S.crop>=1){const n=Math.floor(S.crop);S.crop-=n;S.gold=(S.gold||0)+n}
  // the kingdom takes a small share of every settler field, so there's still income once the mines run dry
  {const due=dt*S.plot*PLOT_TAX*(u.team===0?TAXF*(typeof WED!=='undefined'&&WED&&WEDPERK==='farmer'?1.25:1):1)/60,hf=u.team===0&&HK.taxHide?HK.taxHide():0;S.taxF=(S.taxF||0)+due*(1-hf);if(hf&&HK.taxHid)HK.taxHid(due*hf)}/* in a big town some families hide their field tax (Dec 20) */if(S.taxF>=1&&R[u.team]){const n=Math.floor(S.taxF);S.taxF-=n;R[u.team].g+=n;if(u.team===0&&stats)stats.tax=(stats.tax||0)+n}}
 if(!u.hidden&&(o.k==='build'||o.k==='move')){if(Math.hypot(u.x-(S.lx||0),u.y-(S.ly||0))>T*.4){S.lx=u.x;S.ly=u.y;S.stk=0}else if((S.stk=(S.stk||0)+dt)>8){S.stk=0;if(o.k==='build'&&o.type==='cabin')S.site=null;u.order={k:'idle'};u.path=null;return true}}
 if(o.k==='build'&&o.type==='cabin'&&!o.b){S.bT=(S.bT||0)+dt;if(S.bT>45){S.bT=0;S.site=null;S.ff=(S.ff||0)+4;u.order={k:'idle'};u.path=null;return true}}else S.bT=0;// a cabin site he can't get started on in 45 seconds: he looks elsewhere, and settles for less
 if(o.k==='build')return false;// let the normal build order run (also while tucked inside the half-built cabin)
 let home=S.home!=null?byId.get(S.home):null;if(home&&home.dead){home=null;S.home=null}
 if(S.home==null&&S.site){const b=ents.find(e=>!e.dead&&e.type==='cabin'&&e.team===u.team&&e.tx===S.site[0]&&e.ty===S.site[1]);if(b){S.home=b.id;home=b}S.site=null}
 const night=nightK()>.3;// head in at dusk, before the night creatures come out
 if(!(HK.fresh&&HK.fresh())&&u.hidden&&!u.horse&&(S.gold||0)>=HORSE_G&&home){S.gold-=HORSE_G;u.horse=true}
 if(u.hidden){S.job=null;if(!night){u.hidden=false;placeOutRect(u,home||{tx:tileOf(u.x),ty:tileOf(u.y),w:1,h:1});u.order={k:'idle'}}return true}
 if(night&&home&&home.complete){if(adjRect(u,home)){u.hidden=true;S.ride=false;u.x=home.x;u.y=home.y;u.order={k:'idle'};u.path=null;return true}
  S.job=null;if(!(o.k==='move'&&o.home)){u.order={k:'move',dest:{x:home.x,y:home.y+T*1.4},home:true};u.path=null}return false}
 if(S.fish>0){S.job={k:'fish',t:S.fish};S.fish=0}
 // at work: he stands at his task a good while (farming, fishing, chopping firewood, warming by the fire...)
 if(S.job&&S.job.k==='fish'&&!fishOk(u,S.job))S.job=null;
 if(S.job){const J=S.job;J.t-=dt;
  if(J.ix!=null){const out=J.t<1.2,tx=out?J.ex:J.ix,ty=out?J.ey:J.iy,dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);if(d>1.5){const st=Math.min(d,26*dt);u.x+=dx/d*st;u.y+=dy/d*st;u.mv=true;if(!out||d>4)u.fa=Math.atan2(dy,dx)}else if(!out)u.fa=Math.atan2(J.fy-u.y,J.fx-u.x);if(out&&J.t<=0&&d>1.5){J.ot=(J.ot||0)+dt;if(J.ot<4)J.t=.01}}
  if(J.k==='fire'&&!u.mv){u.chop=(u.chop||0)+dt*.5}// poking the fire
  if((J.k==='farm'&&!u.mv)||J.k==='chop'){u.chop=(u.chop||0)+dt*(u.fore?1.5:1);if(Math.random()<dt*.8)HK.fx({k:'puff',x:u.x+Math.cos(u.fa)*12,y:u.y+4+Math.sin(u.fa)*6,t:0,d:.45})}
  else if(J.k==='fish'&&Math.random()<dt*.3)HK.fx({k:'puff',x:u.x+Math.cos(u.fa)*28,y:u.y+Math.sin(u.fa)*28,t:0,d:.8});
  if(J.k==='chop'&&J.t<=0){if(R[u.team])R[u.team].w+=2;S.wood=(S.wood||0)+1}// a little firewood finds its way to the kingdom
  if(J.t<=0||(J.k==='fire'&&nightK()<.08))S.job=null;return true}
 if(o.k!=='idle')return false;
 S.t=(S.t||0)-dt;if(S.t>0)return true;S.t=.4+Math.random()*.8;// barely a pause between tasks: settlers keep busy
 if(!home){const mine=ents.filter(e=>!e.dead&&e.settler&&e.settler.home!=null).map(e=>e.settler.home);
  const sites=ents.filter(e=>!e.dead&&e.settler&&e.settler.site).map(e=>e.settler.site[0]+','+e.settler.site[1]);
  const empty=ents.find(b=>!b.dead&&b.type==='cabin'&&b.team===u.team&&b.complete&&!b.vacant&&!mine.includes(b.id)&&!sites.includes(b.tx+','+b.ty));
  if(empty){S.home=empty.id;u.order={k:'move',dest:{x:empty.x,y:empty.y+T*1.4}};u.path=null;return false}
  // his first cabin is free; one lost to storm or raid he rebuilds from timber he chops himself
  if(S.had&&!S.paid){if((S.wood||0)<CABIN_REBUILD){chopNear(u,u.x,u.y);return false}S.wood-=CABIN_REBUILD;S.paid=1}
  const sp=settleSpot(u,Math.min(2,(S.ff||0)/4|0));if(!sp)S.ff=(S.ff||0)+1;if(sp){S.ff=0;S.site=sp;u.order={k:'build',type:'cabin',tx:sp[0],ty:sp[1]};u.path=null}return false}
 if(!home.complete)return true;
 S.had=1;S.paid=0;
 /* a settler takes a wife a few minutes after his cabin stands; she keeps the home (Shane, Nov 30) */
 if(!S.wife&&!S.fem&&u.team===0&&HK.wed){if(S.wedAt==null)S.wedAt=gameTime+150+Math.random()*300;else if(gameTime>=S.wedAt){S.wife=1;HK.wed(u,home)}}
 else if(S.wife&&!S.fem&&S.kids==null){if(S.kidAt==null)S.kidAt=gameTime+90+Math.random()*150;else if(gameTime>=S.kidAt)S.kids=1+(Math.random()*2.2|0)}/* and before long, children (Shane, Nov 30) */
 // one family to a cabin: if someone else moved in first, he goes off to raise his own
 if(ents.some(e=>e!==u&&!e.dead&&e.settler&&e.settler.home===home.id&&e.id<u.id)){S.home=null;S.site=null;return true}
 // he clears the trees from his front yard so his fire and his horse have room
 if(!home.clr){home.clr=1;FRONT(home.tx,home.ty,(x,y,i)=>{if(terrain[i]===1)fellTree(i)})}
 const nearHome=Math.hypot(u.x-home.x,u.y-home.y)<T*4;
 if(S.ride){if(!nearHome){u.order={k:'move',dest:openDest(home.x+T*1.4,home.y+T*1.3)};u.path=null;return false}S.ride=false}// rode back: the horse goes back on the rail (or in his pen)
 if(!S.plot){S.plot=1;S.side=Math.random()<.5?1:-1}
 if(S.plot===1&&(S.gold||0)>=40){S.plot=2;S.gold-=40}
 // every field he's owed sits right beside his cabin, one on each side; if one is missing (blocked earlier), he tries again
 if(!(HK.fresh&&HK.fresh()))/* Ashvale families plant no plot: the town feeds them (Shane, Dec 26) */{const have=plotsBy(home);if(have.length<S.plot){const sp=plotSpot(home,have,S.side||1);if(sp){const old=ents.find(e=>!e.dead&&e.type==='plot'&&e.team===u.team&&Math.hypot(e.x-home.x,e.y-home.y)<T*9&&!ents.some(c=>!c.dead&&c.type==='cabin'&&plotsBy(c).includes(e)));if(old){old.dead=true;old.hp=0;setOcc(old,0)}// an older field that ended up off on its own is moved beside the cabin
   u.order={k:'build',type:'plot',tx:sp[0],ty:sp[1]};u.path=null;return false}}}
 // by day he mends his own cabin, fields and horse pen first, with timber he chops himself (1 load per 100 of damage)
 {const mine=[home,...plotsBy(home),penBy(home)].filter(b=>b&&!b.dead&&b.complete&&b.hp<b.maxHp&&!b.blaze);if(mine.length&&nightK()<.12){if((S.wood||0)<1&&chopNear(u,home.x,home.y))return false;u.order={k:'repair',b:mine[0].id,quiet:true,free:(S.wood||0)<1?1:0};u.path=null;return false}}/* he always mends his own: no trees about, he makes do (Shane, Nov 30) */
 if(!(HK.fresh&&HK.fresh())&&!u.horse&&(S.gold||0)>=HORSE_G){/* Ashvale has no gold: nobody buys a horse, so nobody builds a paddock (Shane, Dec 26) */S.gold-=HORSE_G;u.horse=true}
 if(u.horse&&nearHome&&!penBy(home)&&(S.wood||0)>=2){const sp=penSpot(home);if(sp){S.wood-=2;u.order={k:'build',type:'paddock',tx:sp[0],ty:sp[1]};u.path=null;return false}}
 if(u.horse&&nearHome&&Math.random()<.15){const others=ents.filter(e=>!e.dead&&e.type==='cabin'&&e.team===u.team&&e.complete&&e.id!==home.id);if(others.length){const c=others[(Math.random()*others.length)|0];S.ride=true;u.order={k:'move',dest:openDest(c.x+T*1.2,c.y+T*1.6),job:{k:'visit',t:20+Math.random()*25,fx:c.x,fy:c.y}};u.path=null;return false}}
 // dusk: sit by his fire pit until it's time to go in
 const pit={x:home.tx*T-4,y:home.ty*T+74};
 if(nightK()>.12&&Math.random()<.8){u.order={k:'move',dest:{x:pit.x+15,y:pit.y+3},job:{k:'fire',t:999,fx:pit.x,fy:pit.y}};u.path=null;return false}
 const r0=Math.random();
 // tend his fields: walk into one and work the rows
 if(r0<.32){const ps=plotsBy(home);if(ps.length){const p=ps[(Math.random()*ps.length)|0];const ix=(p.tx+.35+Math.random()*1.3)*T,iy=(p.ty+.35+Math.random()*1.3)*T,ex=ix,ey=(p.ty+2)*T+8;u.order={k:'move',dest:{x:ex,y:ey},job:{k:'farm',t:18+Math.random()*24,fx:ix+(Math.random()<.5?-12:12),fy:iy+4,ix,iy,ex,ey}};u.path=null;return false}}
 // chop firewood at the nearest tree
 if(r0<.47&&chopNear(u,home.x,home.y))return false;
 // now and then he goes to see the sights of the realm: the tavern, the market, the ruler's statue
 // (the tavern and market draw them most: a pint, a bit of haggling; the statue now and then)
 if(r0<.68){const sights=ents.filter(e=>!e.dead&&e.team===u.team&&e.complete&&(e.type==='tavern'||e.type==='market'||e.type==='statue'));const fav=sights.filter(e=>e.type!=='statue');if(sights.length){const b=fav.length&&Math.random()<.8?fav[(Math.random()*fav.length)|0]:sights[(Math.random()*sights.length)|0];const x=b.x+(Math.random()-.5)*T*1.5,y=b.y+B[b.type].h*T*.5+T*.7;S.ride=!!u.horse&&nearHome&&Math.random()<.7;u.order={k:'move',dest:openDest(x,y),job:{k:'visit',t:16+Math.random()*18,fx:b.x,fy:b.y}};u.path=null;return false}}
 const r=r0<.68?.99:(r0-.68)/.32*.75;// the rest of the time: hunting, fishing, a stroll
 if(r<.3){const prey=ents.filter(e=>!e.dead&&e.cat==='c'&&(e.type==='deer'||e.type==='rabbit'||(e.type==='bear'&&Math.random()<.05))&&Math.hypot(e.x-u.x,e.y-u.y)<12*T);
  const kp=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep'),bears=ents.filter(e=>!e.dead&&e.type==='bear'),far=e=>(!kp||Math.hypot(e.x-kp.x,e.y-kp.y)>18*T)&&(e.type==='bear'||!bears.some(b=>Math.hypot(b.x-e.x,b.y-e.y)<8*T));
  if(prey.length&&prey.some(far)){const pp=prey.filter(far),t=pp[(Math.random()*pp.length)|0];u.order={k:'attack',t:t.id};u.path=null;return false}}
 if(r<.55){let best=-1,bd=1e9;const hx=tileOf(home.x),hy=tileOf(home.y);for(let y=hy-10;y<=hy+10;y++)for(let x=hx-10;x<=hx+10;x++){if(!inMap(x,y)||terrain[idx(x,y)]!==2||(HK.isDitch&&HK.isDitch(idx(x,y))))continue;const d=Math.hypot(x-hx,y-hy);if(d<bd){bd=d;best=idx(x,y)}}
  if(best>=0){const wx=best%MW,wy=(best/MW)|0,n=nearestWalk(wx,wy);if(n){S.fish=0;u.order={k:'move',dest:{x:(n[0]+.5)*T,y:(n[1]+.5)*T},fish:{x:(wx+.5)*T,y:(wy+.5)*T}};u.path=null;return false}}}
 const a=Math.random()*TAU,rr=(1.5+Math.random()*5)*T;u.order={k:'move',dest:{x:clamp(home.x+Math.cos(a)*rr,T,MW*T-T),y:clamp(home.y+Math.sin(a)*rr,T,MH*T-T)}};u.path=null;return false}
/* a line is only cast from the bank into real water (Shane, Dec 28: families were fishing in the grass) */
function fishOk(u,J){return J.fx!=null&&inMap(tileOf(J.fx),tileOf(J.fy))&&terrain[idx(tileOf(J.fx),tileOf(J.fy))]===2&&Math.hypot(J.fx-u.x,J.fy-u.y)<T*2.3}
// arriving at the water's edge to fish: face the water and stand a while
function settlerArrived(u,o){if(!u.settler)return;if(o.fish){u.fa=Math.atan2(o.fish.y-u.y,o.fish.x-u.x);u.settler.job={k:'fish',t:18+Math.random()*24,fx:o.fish.x,fy:o.fish.y}}
 else if(o.job){u.fa=Math.atan2(o.job.fy-u.y,o.job.fx-u.x);u.settler.job={...o.job}}}
const canSettle=u=>u&&u.cat==='u'&&!u.dead&&u.type!=='worker'&&u.type!=='guard'&&U[u.type]&&!U[u.type].siege&&!U[u.type].bOnly&&!U[u.type].fly&&!U[u.type].hero&&u.type!=='wagon'&&!u.settler&&!u.muster;
// disbanding: the soldier marches back to the keep in his gear, hands it in, and comes out a settler
function disband(u){if(!canSettle(u)||u.muster)return false;let k=null,bd=1e18;for(const e of ents)if(!e.dead&&e.team===u.team&&e.type==='keep'&&e.complete){const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;k=e}}
 u.wave=false;u.scout=false;u.home=false;if(!k)return settle(u);u.muster={b:k.id,t:0};u.order={k:'muster'};u.path=null;return true}
function musterTick(u,dt){const M=u.muster,k=byId.get(M.b);
 if(!k||k.dead){if(u.hidden){u.hidden=false}delete u.muster;settle(u);return}
 if(u.hidden){M.t-=dt;if(M.t<=0&&M.enlist){u.dead=true;u.hp=0;const g=mkUnit('guard',u.team,k.x,k.y);placeOutRect(g,k);g.order={k:'idle'};return}/* a settler who takes up the sword goes in plain and comes out a guard */if(M.t<=0){delete u.muster;settle(u);u.hp=u.maxHp;// rested, fed and patched up at the keep: he walks out whole
   u.hidden=false;placeOutRect(u,k);u.order={k:'idle'};u.path=null}return}
 if(adjRect(u,k)){u.hidden=true;u.x=k.x;u.y=k.y;u.path=null;M.t=2+Math.random()*2;return}
 if(!u.path)goTo(u,{rect:k});if(stepPath(u,dt,U[u.type].speed)){u.path=null;M.f=(M.f||0)+1;if(M.f>6){if(M.enlist){u.x=k.x;u.y=k.y;u.hidden=true;M.t=1;return}delete u.muster;settle(u);u.order={k:'idle'}}}}
/* ---------- retiring the great ones (peace only) ----------
   A Colossus asks for timber and builds himself a lodge at the forest's edge; a dragon is given a feast and flies off
   to the far reaches to make a lair, circling over the realm now and then. Neither fights or takes orders again. */
const RETIRE_COST={giant:{g:0,w:500},dragon:{g:500,w:0}};
const canRetire=u=>u&&u.cat==='u'&&!u.dead&&(u.type==='giant'||u.type==='dragon')&&!u.retire;
function retire(u){if(!canRetire(u)||!afford(u.team,RETIRE_COST[u.type]))return false;spend(u.team,RETIRE_COST[u.type]);
 u.wave=false;u.scout=false;u.home=false;u.retire={ph:'go',t:0};u.order={k:'idle'};u.path=null;
 // the Colossus first marches to the keep like any soldier, hands in his hammer and cape, and comes out in settler's clothes
 if(u.type==='giant'){let k=null,bd=1e18;for(const e of ents)if(!e.dead&&e.team===u.team&&e.type==='keep'&&e.complete){const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;k=e}}if(k){u.retire.ph='keep';u.retire.k=k.id}else u.retire.civ=true}
 return true}
function lodgeSpot(u){const k=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep')||u;const far=Math.max(22,MW*.26),span=Math.max(10,MW*.25);
 for(let i=0;i<300;i++){const a=Math.random()*TAU,r=(i<200?far:12)+Math.random()*span,tx=Math.round(k.x/T+Math.cos(a)*r),ty=Math.round(k.y/T+Math.sin(a)*r);
  if(!canPlace(tx,ty,6,5,1)||nearMine(tx,ty,6,5)||dang[idx(clamp(tx,0,MW-1),clamp(ty,0,MH-1))])continue;let trees=0;for(let y=ty-3;y<ty+8;y++)for(let x=tx-3;x<tx+8;x++)if(inMap(x,y)&&terrain[idx(x,y)]===1)trees++;
  if(trees<(i<200?8:2))continue;if(ents.some(e=>!e.dead&&(e.cat==='b'&&e.type!=='wall'&&e.type!=='torch')&&Math.hypot(e.tx-tx,e.ty-ty)<9))continue;return[tx,ty]}return null}
function lairSpot(u){const k=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep')||u;let best=null,bs=-1;
 for(let i=0;i<500;i++){const x=(Math.random()*MW)|0,y=(Math.random()*MH)|0,t=terrain[idx(x,y)];if(t===2||t===4)continue;let rock=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(inMap(x+dx,y+dy)&&terrain[idx(x+dx,y+dy)]===3)rock++;
  const sc=Math.hypot(x-k.x/T,y-k.y/T)+rock*1.5-(ents.some(e=>!e.dead&&e.cat==='b'&&Math.hypot(e.tx-x,e.ty-y)<8)?40:0);if(sc>bs){bs=sc;best=[(x+.5)*T,(y+.5)*T]}}return best}
function retireTick(u,dt){const Rt=u.retire,o=u.order;Rt.t-=dt;
 if(u.type==='giant'){
  if(Rt.ph!=='keep'&&!Rt.civ)Rt.civ=true;// a Colossus retired in a save from before he handed in his arms at the keep: he's still a woodsman now
  if(Rt.ph==='keep'){const k=byId.get(Rt.k),out=()=>{Rt.civ=true;Rt.ph='go';Rt.t=1;u.order={k:'idle'};u.path=null};
   if(!k||k.dead){if(u.hidden){u.hidden=false}out();return true}
   if(u.hidden){if(Rt.t<=0){u.hidden=false;placeOutRect(u,k);u.hp=u.maxHp;out();note(u.team,uName('giant',u.team)+' has handed in his arms. He heads off to build himself a home.')}return true}
   if(adjRect(u,k)){u.hidden=true;u.x=k.x;u.y=k.y;u.path=null;Rt.t=3;return true}
   if(!u.path)goTo(u,{rect:k});if(stepPath(u,dt,U.giant.speed)){u.path=null;Rt.f=(Rt.f||0)+1;if(Rt.f>6)out()}return true}
  if(Rt.ph==='go'){if(!Rt.site){if(Rt.t>0)return true;Rt.site=lodgeSpot(u);if(!Rt.site){Rt.t=20;return true}}
   const [tx,ty]=Rt.site,dx=(tx+2.5)*T,dy=(ty+5.8)*T;
   if(Math.hypot(u.x-dx,u.y-dy)<T*1.6){if(!canPlace(tx,ty,6,5,0)){Rt.site=null;return true}const b=mkBuilding('lodge',u.team,tx,ty,false);Rt.b=b.id;Rt.ph='build';u.order={k:'idle'};u.path=null;u.fa=Math.atan2(b.y-u.y,b.x-u.x);return true}
   if(o.k!=='move'){u.order={k:'move',dest:{x:dx,y:dy}};u.path=null}return false}
  if(Rt.ph==='build'){const b=byId.get(Rt.b);if(!b||b.dead){Rt.ph='go';Rt.site=null;return true}u.fa=Math.atan2(b.y-u.y,b.x-u.x);
   if(Rt.t<=0){Rt.t=1.6;u.lunge=.75;HK.fx({k:'puff',x:b.x+(Math.random()-.5)*T*2,y:b.y+T*.8,t:0,d:.6});HK.sfxAt('hammer',b.x,b.y)}
   buildTick(b,dt);if(b.prog>=1){buildDone(b);Rt.ph='live';Rt.t=2;note(u.team,uName('giant',u.team)+' has raised his lodge at the forest’s edge. He’ll live out his days there in peace.')}return true}
  // at home: fell trees for the realm, tend his great fire, wander the clearing
  const b=byId.get(Rt.b);if(!b||b.dead){Rt.ph='go';Rt.site=null;return true}
  if(b.w<B.lodge.w){setOcc(b,0);b.w=B.lodge.w;b.x=(b.tx+b.w/2)*T;setOcc(b,b.id)}// older lodges: the woodpile now stands on its own ground, so nobody walks through it
  if(Rt.job){Rt.job.t-=dt;u.fa=Math.atan2(Rt.job.fy-u.y,Rt.job.fx-u.x);if(Rt.job.k==='chop'&&Rt.t<=0){Rt.t=2.2;u.lunge=.75;HK.fx({k:'puff',x:Rt.job.fx,y:Rt.job.fy,t:0,d:.6});if(R[u.team])R[u.team].w+=3}if(Rt.job.t<=0)Rt.job=null;return true}
  if(o.k==='move')return false;
  if(o.k==='idle'&&Rt.go){const j=Rt.go;Rt.go=null;Rt.job=j;return true}
  if(Rt.t>0)return true;Rt.t=.8;const r=Math.random(),hx=b.x,hy=b.y+T*3.4;
  if(nightK()>.15||r<.25){Rt.go={k:'fire',t:20+Math.random()*20,fx:b.tx*T-10,fy:b.ty*T+T*5.8};u.order={k:'move',dest:{x:b.tx*T+30,y:b.ty*T+T*6}};u.path=null;return false}
  if(r<.7){let best=null,bd=1e9;const cx=tileOf(hx),cy=tileOf(hy);for(let y=cy-9;y<=cy+9;y++)for(let x=cx-9;x<=cx+9;x++){if(!inMap(x,y)||terrain[idx(x,y)]!==1)continue;const d=Math.hypot(x-cx,y-cy);if(d<bd){bd=d;best=[x,y]}}
   if(best){const n=nearestWalk(best[0],best[1]);if(n){Rt.go={k:'chop',t:12+Math.random()*10,fx:(best[0]+.5)*T,fy:(best[1]+.5)*T};u.order={k:'move',dest:{x:(n[0]+.5)*T,y:(n[1]+.5)*T}};u.path=null;return false}}}
  u.order={k:'move',dest:{x:hx+(Math.random()-.5)*T*5,y:hy+(Math.random()-.3)*T*3}};u.path=null;return false}
 // the dragon: flies to the far reaches, lands, builds a nest in three stages, walks a circle and curls up in it like a dog;
 // now and then she takes off for a tour over the realm. A she-dragon lays eggs in time, and her young fly with her once they hatch.
 if(Rt.fem==null)Rt.fem=Math.random()<.5;
 if(Rt.ph==='rest'){Rt.ph='curl';if(Rt.np==null)Rt.np=1}// older saves: the dragon who used to hover over her lair now sleeps in it
 const [lx,ly]=Rt.lair||[u.x,u.y],stand=()=>{u.order={k:'idle'};u.path=null};
 if(Rt.ph==='go'){if(!Rt.lair)Rt.lair=lairSpot(u)||[u.x,u.y];const [gx,gy]=Rt.lair;
  if(Math.hypot(u.x-gx,u.y-gy)<T){Rt.ph='land';Rt.lk=0;stand();return true}
  if(o.k!=='move'){u.order={k:'move',dest:{x:gx,y:gy}};u.path=null}return false}
 if(Rt.ph==='land'){Rt.lk=Math.min(1,(Rt.lk||0)+dt/1.8);stand();if(Rt.lk>=1){u.landed=true;if(Rt.np==null){Rt.ph='nest';Rt.np=0;Rt.na=0}else{Rt.ph='circle';Rt.ca=Math.atan2(u.y-ly,u.x-lx)}}return true}
 if(Rt.ph==='nest'){// pacing round the nest, laying stones, then twigs, then her gold
  Rt.np=Math.min(1,Rt.np+dt/18);Rt.na=(Rt.na||0)+dt*.9;u.x=lx+Math.cos(Rt.na)*T*1.15;u.y=ly+Math.sin(Rt.na)*T*.6;u.fa=Rt.na+Math.PI/2;u.mv=true;stand();
  const st=Math.min(3,1+Math.floor(Rt.np*3));if(st!==Rt.ns){Rt.ns=st;if(Rt.np<1)HK.fx({k:'puff',x:lx,y:ly,t:0,d:.6})}
  if(Rt.np>=1){Rt.ph='circle';Rt.ca=Rt.na;if(stats)stats.lair=1;note(u.team,'Thy dragon has built '+(Rt.fem?'her':'his')+' nest in the far reaches of Ashvale, on a bed of gold.');HK.notice&&HK.notice(u.team)}return true}
 if(Rt.ph==='circle'){// one turn round the nest, like a dog before it lies down
  Rt.ca+=dt*2.1;Rt.cs=(Rt.cs||0)+dt*2.1;u.x=lx+Math.cos(Rt.ca)*T*.5;u.y=ly+Math.sin(Rt.ca)*T*.3;u.fa=Rt.ca+Math.PI/2;u.mv=true;stand();
  if(Rt.cs>=TAU){Rt.cs=0;Rt.ph='curl';Rt.t=60+Math.random()*70;u.x=lx;u.y=ly}return true}
 if(Rt.ph==='curl'){u.landed=true;u.curl=true;u.x=lx;u.y=ly;stand();
  if(Rt.fem&&!Rt.eggs&&!Rt.kids&&(Rt.sl=(Rt.sl||0)+dt)>50){Rt.eggs=2+(Math.random()<.4?1:0);Rt.hatch=gameTime+120+Math.random()*60;note(u.team,'Thy dragon has laid '+Rt.eggs+' eggs in her nest.');HK.notice&&HK.notice(u.team)}
  if(Rt.eggs&&gameTime>=Rt.hatch){Rt.kids=[];for(let i=0;i<Rt.eggs;i++)Rt.kids.push({id:u.id*10+i+1,x:lx+(i-1)*14,y:ly+12,fa:Math.random()*TAU});note(u.team,'Thy dragon’s eggs have hatched! '+(Rt.eggs===3?'Three':'Two')+' young dragons now fly with their mother.');HK.notice&&HK.notice(u.team);Rt.eggs=0}
  if(Rt.t<=0){u.curl=false;Rt.ph='lift';Rt.lk=1}return true}
 if(Rt.ph==='lift'){u.curl=false;u.landed=false;Rt.lk=Math.max(0,Rt.lk-dt/1.5);stand();
  if(Rt.lk<=0){const k=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep');const c=k||{x:MW*T/2,y:MH*T/2};Rt.way=[0,1,2].map(i=>{const a=Math.random()*TAU,r=T*(6+Math.random()*12);return[clamp(c.x+Math.cos(a)*r,T,MW*T-T),clamp(c.y+Math.sin(a)*r,T,MH*T-T)]});Rt.way.push(Rt.lair);Rt.ph='tour'}return true}
 if(Rt.ph==='tour'){u.landed=false;u.curl=false;const w=Rt.way[0];if(!w){Rt.ph='land';Rt.lk=0;return true}
  if(Math.hypot(u.x-w[0],u.y-w[1])<T){Rt.way.shift();stand();return true}if(o.k!=='move'||o.dest.x!==w[0]){u.order={k:'move',dest:{x:w[0],y:w[1]}};u.path=null}return false}
 return true}
/* ---------- the royal spouse ----------
   After a wedding the spouse lives in the realm: strolls about the keep, asks (in the UI) for a garden, stands by to direct
   the laborers while it goes up, then spends much of the day in it, out of sight among the flowers. */
function consortTick(u,dt){const S=u.settler,o=u.order;S.t=(S.t||0)-dt;
 const k=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='keep'),gd=ents.find(e=>!e.dead&&e.team===u.team&&e.type==='garden');
 if(u.hidden){// strolling in the garden
  if(!gd||!gd.complete||S.t<=0){u.hidden=false;S.inG=0;if(gd){u.x=gd.x+(Math.random()-.5)*T;u.y=(gd.ty+gd.h)*T+T*.5}S.t=2+Math.random()*3;u.order={k:'idle'};u.path=null}return true}
 if(o.k==='move'){if(Math.hypot(u.x-o.dest.x,u.y-o.dest.y)<T*.6){u.order={k:'idle'};u.path=null;if(S.goG&&gd&&gd.complete){S.goG=0;u.hidden=true;S.inG=1;S.t=25+Math.random()*35}}return false}
 if(S.t>0)return true;
 if(gd&&!gd.complete){// overseeing the work from the edge of the site
  const dx=gd.x+T*2.6,dy=(gd.ty+gd.h)*T+T*.6;if(Math.hypot(u.x-dx,u.y-dy)>T){u.order={k:'move',dest:{x:dx,y:dy}};u.path=null;return false}
  u.fa=Math.atan2(gd.y-u.y,gd.x-u.x);S.t=2;return true}
 if(gd&&gd.complete&&Math.random()<.7){S.goG=1;const gx=gd.x,gy=(gd.ty+gd.h)*T+T*.45;u.order={k:'move',dest:{x:gx,y:gy}};u.path=null;S.t=1;return false}
 if(k){const a=Math.random()*TAU,r=T*(2.5+Math.random()*3);u.order={k:'move',dest:{x:k.x+Math.cos(a)*r,y:k.y+Math.abs(Math.sin(a))*r+T}};u.path=null}
 S.t=6+Math.random()*8;return false}
// spouse's garden: find a free 4x4 spot near the keep, lay the foundation and send the 2-3 laborers nearest the keep to build it
function gardenSpot(team){const k=ents.find(e=>!e.dead&&e.team===team&&e.type==='keep');if(!k)return null;let best=null,bd=1e9;
 for(let ty=k.ty-12;ty<=k.ty+12;ty++)for(let tx=k.tx-12;tx<=k.tx+12;tx++){if(!canPlace(tx,ty,4,4,1)||nearMine(tx,ty,4,4))continue;const d=Math.hypot(tx+2-(k.tx+k.w/2),ty+2-(k.ty+k.h/2));if(d<5||d>=bd)continue;bd=d;best=[tx,ty]}return best}
function startGarden(team,at){const k=ents.find(e=>!e.dead&&e.team===team&&e.type==='keep');if(!k)return null;let best=at&&canPlace(at[0],at[1],4,4,1)?at:null,bd=at?-1:1e9;
 if(!at)for(let ty=k.ty-12;ty<=k.ty+12;ty++)for(let tx=k.tx-12;tx<=k.tx+12;tx++){if(!canPlace(tx,ty,4,4,1)||nearMine(tx,ty,4,4))continue;const d=Math.hypot(tx+2-(k.tx+k.w/2),ty+2-(k.ty+k.h/2));if(d<5||d>=bd)continue;bd=d;best=[tx,ty]}
 if(!best)return null;const b=mkBuilding('garden',team,best[0],best[1],false);
 const ws=ents.filter(e=>!e.dead&&e.team===team&&e.cat==='u'&&e.type==='worker'&&!e.settler&&!e.hidden&&!e.lost).sort((a,c)=>Math.hypot(a.x-k.x,a.y-k.y)-Math.hypot(c.x-k.x,c.y-k.y)).slice(0,2+(Math.random()<.5?1:0));
 for(const w of ws){const was=w.order&&w.order.k!=='idle'&&w.order.k!=='help'?w.order:null;w.order={k:'help',b:b.id,resume:was};w.path=null}return{b,n:ws.length}}
function settle(u){const f=u.hp/u.maxHp,was=u.type;u.type='worker';u.maxHp=U.worker.hp;u.hp=Math.max(1,Math.round(U.worker.hp*f));u.carry=null;u.settler={t:Math.random()*4,gold:0,was};u.order={k:'idle'};u.path=null;u.wave=false;u.scout=false;return true}
const hitsAir=u=>u.cat==='b'||(!!U[u.type].range&&!U[u.type].siege);
/* the Forge: weapons +1, +2, then +4, +6, +8 damage; this is now how an army grows stronger, in place of the old elite troops (Shane, Nov 26) */
const WEAP_B=[0,1,2,4,6,8],weapB=team=>WEAP_B[Math.min(5,tech[team].weap)]||0;
const atk=u=>u.settler?8:U[u.type].dmg+(u.type!=='worker'?weapB(u.team):0);
const nameOf=e=>e.cat==='b'?(e.castle?rsName('castle',e.team):e.citadel?rsName('citadel',e.team):e.bastion?rsName('bastion',e.team):isStoneW(e)?'Stone Wall':bName(e.type,e.team)):e.cat==='u'?uName(e.type,e.team):'Gold mine';
function researchesFor(b){
 if(b.type==='keep'&&hallLv(b.team)<3)return[HALL_UP[hallLv(b.team)]];/* campfire, then Longhouse, then Manor Hall, then the Keep */
 if(b.type==='keep')return b.team===0&&peaceOn(0)?['citadel','castle','palace']:['citadel','castle'];if(b.type==='taxhouse')return b.team===0&&peaceOn(0)?['taxmen']:[];/* the Royal Tax Collectors work from the Tax House (Shane, Nov 29) *//* in peace the Keep can rise all the way to the Gilded Palace */
 if(peaceOn(b.team)&&(b.type==='tower'||b.type==='forge'))return[];
 if(b.type==='tower')return['bastion'];
 if(b.type==='sages')return['balloon'];
 if(b.type==='market')return peaceOn(b.team)?['festival',...((b.exp||0)<2?[(b.exp||0)?'mexp2':'mexp1']:[]),'guilds']:['festival'];
 if(b.type==='tavern')return peaceOn(b.team)&&(b.exp||0)<2?[(b.exp||0)?'texp2':'texp1']:[];
 if(b.type==='tilt')return['tourney'];
 if(b.type==='forge'){const t=tech[b.team];return['weap'+Math.min(5,t.weap+1),'arm'+Math.min(5,t.arm+1)]}
 return[];
}
function roostLock(team,atSite){
 if(diff==='easy'&&team!==0&&!PVP)return'Not on Recruit';
 const t=tech[team];
 if(!t.castle)return'Needs a '+rsName('castle',team);// dragons come with the third Keep tier
 if(ents.some(e=>!e.dead&&e.team===team&&e.type==='roost'))return'Only one Roost allowed';
 if(!atSite&&ents.some(e=>e.cat==='u'&&!e.dead&&e.team===team&&e.order.k==='build'&&e.order.type==='roost'&&e.order.ph!=='in'))return'A Roost is already planned';
 return null;
}
function resState(team,id,b){
 const r=RS[id],t=tech[team];
 if(id==='tourney'){if(b.tourney&&gameTime<b.tourney)return'done';if(b.queue.includes(id))return'busy';return'ready'}
 if(id==='festival'){if(b.festival&&gameTime<b.festival)return'done';if(b.queue.includes(id))return'busy';return'ready'}
 if(/^[mt]exp/.test(id)){const n=+id[4];if((b.exp||0)>=n)return'done';if(b.queue.includes(id))return'busy';return'ready'}
 if(id==='balloon'){if(b.balloon)return'done';if(b.queue.includes(id))return'busy';return'ready'}
 if(id==='bastion'){if(b.bastion)return'done';if(b.queue.includes(id))return'busy';return t.citadel?'ready':'needs:Citadel'}
 {const hi=HALL_UP.indexOf(id);if(hi>=0){if(hallLv(team)>hi)return'done';if(b&&b.queue.includes(id))return'busy';if(hallLv(team)<hi)return'needs:'+HALL_NM[hi];if(HK.fresh&&HK.fresh()&&team===0){const fn=HK.famNeed&&HK.famNeed[hi];if(fn&&HK.famN&&HK.famN()<fn)return'needs:'+fn+' families ('+HK.famN()+' now)';const g=HALL_GATE[hi];if(g&&!ents.some(e=>!e.dead&&e.team===team&&e.type===g&&e.complete))return'needs:a '+B[g].name}return'ready'}}/* Peacetime: each raise needs one of the crown's hard works first (Shane, Dec 20) */
 if(id==='citadel'&&t.citadel)return'done';
 if(id==='citadel'&&hallLv(team)<3)return'needs:a Keep';
 if(id==='castle'&&t.castle)return'done';
 if(id==='palace'&&t.palace)return'done';
 if(id.startsWith('weap')&&t.weap>=+id[4])return'done';
 if(id.startsWith('arm')&&t.arm>=+id[3])return'done';
 if(id==='masonry'&&t.masonry)return'done';
 if(['flour','stores','guilds','taxmen'].includes(id)){if(t[id])return'done';if(b&&b.queue.includes(id))return'busy';if(id==='taxmen'&&!ents.some(e=>!e.dead&&e.team===team&&e.type==='toll'&&e.complete))return'needs:a Toll Gate';if(id!=='taxmen'&&!(typeof __reignOn==='function'&&__reignOn()))return'needs:Ashvale rebuilt'/* the crown's greedy works are open from the start of peace (Shane, Nov 29) */;return'ready'}
 if(ents.some(e=>!e.dead&&e.team===team&&e.cat==='b'&&e.queue.includes(id)))return'busy';
 if(r.needs&&resState(team,r.needs,b)!=='done')return'needs:'+RS[r.needs].name;
 if(r.cit&&!t.citadel)return'needs:Citadel';
 if(r.cas&&!t.castle)return'needs:'+rsName('castle',team);
 if(r.reqB&&!(typeof __reignOn==='function'&&__reignOn()&&team===0)&&!ents.some(e=>!e.dead&&e.team===team&&e.type===r.reqB&&e.complete))return'needs:'+B[r.reqB].name;/* in the Golden Age there are no barracks to build, so the Citadel needs none */
 return'ready';
}
const KEEP_UP=['citadel','castle','palace'];
function rsCost(team,id){return RS[id].cost}/* full price again: taxes earn more in peace instead (Shane, Nov 27) */
function startResearch(b,id,quiet){
 const fail=m=>{if(!quiet)note(b.team,m);return false};
 const s=resState(b.team,id,b);
 if(s==='done')return fail('Already researched');if(s==='busy')return fail('Already in progress');if(s.startsWith('needs:'))return fail(s[6]==='@'?'Unlocks at '+s.slice(7)+' of play':'Needs '+s.slice(6));
 if(b.queue.length>=5)return fail('Queue is full');
 const c=rsCost(b.team,id);if(!afford(b.team,c))return fail(lack(b.team,c));
 spend(b.team,c);b.queue.push(id);return true;
}
function applyResearch(b,id){
 const t=tech[b.team];HK.sfx('upgraded',b.team);
 if(HALL_UP.includes(id)){const lv=HALL_UP.indexOf(id)+1;t.hall=lv;const add=HALL_HP[lv]-b.maxHp;b.maxHp+=add;b.hp+=add;HK.changed&&HK.changed()}
 else if(id==='citadel'){t.citadel=true;b.citadel=true;b.maxHp+=600;b.hp+=600;stoneWalls(b.team)}
 else if(id==='castle'){t.castle=true;b.castle=true;b.maxHp+=800;b.hp+=800}
 else if(id==='palace'){t.palace=true;b.gilded=true;b.maxHp+=400;b.hp+=400}/* the Gilded Palace: the king's last vanity */
 else if(id==='bastion'){b.bastion=true;b.maxHp+=300;b.hp+=300}
 else if(id==='balloon'){b.balloon=1}
 else if(/^[mt]exp/.test(id)){b.exp=+id[4];b.maxHp+=200;b.hp+=200}
 else if(id==='tourney'){b.tourney=gameTime+180}
 else if(['flour','stores','guilds','taxmen'].includes(id)){t[id]=true}/* knights joust for about 3 minutes */
 else if(id==='festival'){b.festival=gameTime+FEST_LEN}/* the Marketplace becomes a harvest fair for about 8 minutes: richer, and the folk come to dance; it can be held again after *//* ready on the tower: the player launches it */
 else if(id.startsWith('weap'))t.weap=+id[4];
 else if(id.startsWith('arm')){t.arm=+id[3];if(t.arm>=4)for(const e of ents)if(!e.dead&&e.cat==='u'&&e.team===b.team&&e.type!=='worker'){const k=t.arm===5?1.3/1.15:1.15;e.maxHp=Math.round(e.maxHp*k);e.hp=Math.min(e.maxHp,e.hp*k)}}
  note(b.team,rsName(id,b.team)+' complete');HK.sfx('done',b.team);
 if(id==='citadel'||id==='castle')HK.noteSeen(b,'The '+TEAM[b.team].name+' has raised a '+rsName(id,b.team),true);
 HK.changed();
}

/* ---------- physics & vision ---------- */
function physics(){
 const us=[];for(const e of ents)if(e.cat==='u'&&!e.dead&&!e.hidden&&!U[e.type].fly&&!e.raidCtl&&!e.soar&&!e.onIce)us.push(e);
 for(let i=0;i<us.length;i++){const a=us[i],ra=U[a.type].r;
  for(let j=i+1;j<us.length;j++){const b=us[j],dx=b.x-a.x,dy=b.y-a.y,m=(ra+U[b.type].r)*.85;
   if(dx>m||dx<-m||dy>m||dy<-m)continue;let d=Math.hypot(dx,dy);if(d>=m)continue;
   let nx,ny;if(d<.01){const an=Math.random()*TAU;nx=Math.cos(an);ny=Math.sin(an)}else{nx=dx/d;ny=dy/d}
   if(a.mv&&b.mv)continue;const p=(m-d)*.25;
   // a unit walking into an enemy stops against it instead of shoving it across the field (knights used to bulldoze)
   if(a.team!==b.team&&hostile(a.team,b.team)){if(a.mv)nudge(a,-nx*p*2,-ny*p*2);else if(b.mv)nudge(b,nx*p*2,ny*p*2);else{nudge(a,-nx*p,-ny*p);nudge(b,nx*p,ny*p)}continue}
   // the Colossus shoulders his own troops out of the way when he needs to get through (enemies still stop him)
   {const ga=a.type==='giant',gb=b.type==='giant';if(ga!==gb){if(ga)nudge(b,nx*p*3,ny*p*3);else nudge(a,-nx*p*3,-ny*p*3);continue}}
   // friends: a soldier on the march slips past a comrade who's standing his ground in a fight (archers loosing, a shield
   // line) instead of being turned back, so troops squeeze through narrow gaps; an idle comrade just gets nudged aside
   if(a.mv){if(!planted(b))nudge(b,nx*p*2,ny*p*2)}else if(b.mv){if(!planted(a))nudge(a,-nx*p*2,-ny*p*2)}
   else if(planted(a)!==planted(b)){if(planted(a))nudge(b,nx*p*2,ny*p*2);else nudge(a,-nx*p*2,-ny*p*2)}else{nudge(a,-nx*p,-ny*p);nudge(b,nx*p,ny*p)}}}
 for(const u of us){if(u.settler&&u.settler.job&&u.settler.job.ix!=null)continue;// a settler working in his field stands among the rows
  const tx=tileOf(u.x),ty=tileOf(u.y);if((rower(u)||u.team===0&&!u.settler&&HK.rowed&&HK.rowed())&&inMap(tx,ty)&&wet(tx,ty))continue;if(!walk(tx,ty)){const n=nearestWalk(tx,ty);if(n){u.x=(n[0]+.5)*T;u.y=(n[1]+.5)*T}}}
}
const planted=u=>u.order&&u.order.k==='attack'&&!u.mv&&!u.settler;// in the thick of a fight
function nudge(u,dx,dy){const nx=u.x+dx,ny=u.y+dy;if(walk(tileOf(nx),tileOf(ny))||rower(u)&&inMap(tileOf(nx),tileOf(ny))&&wet(tileOf(u.x),tileOf(u.y))&&wet(tileOf(nx),tileOf(ny))){u.x=nx;u.y=ny}}

/* ---------- AI ---------- */
function segDist(px,py,ax,ay,bx,by){const vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1;const t=clamp(((px-ax)*vx+(py-ay)*vy)/l,0,1);return Math.hypot(px-ax-t*vx,py-ay-t*vy)}
// keeps need at least two tiles of clear ground between them and any gold mine
const ROCKY='Too rocky here. Build farther from the mine.';
function nearMine(tx,ty,w,h){for(const m of ents){if(m.dead||m.cat!=='m')continue;const gx=Math.max(m.tx-(tx+w),tx-(m.tx+m.w)),gy=Math.max(m.ty-(ty+h),ty-(m.ty+m.h));if(Math.max(gx,gy)<2)return true}return false}
function findSpotNear(type,cx,cy){
 const d=B[type];
 for(let r=3;r<9;r++){
  const c=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.max(Math.abs(dx),Math.abs(dy))===r)c.push([cx+dx-(d.w>>1),cy+dy-(d.h>>1)]);
  c.sort((p,q)=>Math.hypot(p[0]-cx,p[1]-cy)-Math.hypot(q[0]-cx,q[1]-cy));
  for(const p of c){if(!canPlace(p[0],p[1],d.w,d.h,1))continue;if(type==='keep'&&nearMine(p[0],p[1],d.w,d.h))continue;return p}
 }
 return null;
}
function findSpot(team,type){
 const k=ents.find(e=>!e.dead&&e.team===team&&e.type==='keep');if(!k)return null;
 const d=B[type],cx=k.tx+1,cy=k.ty+1;
 const mines=ents.filter(e=>e.cat==='m'&&!e.dead&&Math.hypot(e.tx-cx,e.ty-cy)<12);
 for(let r=3;r<15;r++){
  const c=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.max(Math.abs(dx),Math.abs(dy))===r)c.push([cx+dx-(d.w>>1),cy+dy-(d.h>>1)]);
  for(let i=c.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[c[i],c[j]]=[c[j],c[i]]}
  for(const p of c){
   if(!canPlace(p[0],p[1],d.w,d.h,1))continue;
   if(type==='keep'&&nearMine(p[0],p[1],d.w,d.h))continue;
   const mx=p[0]+d.w/2,my=p[1]+d.h/2;
   if(mines.some(m=>segDist(mx,my,cx+.5,cy+.5,m.tx+1,m.ty+1)<2.6+d.w/2))continue;
   return p;
  }
 }
 return null;
}
/* computer kingdoms scout like a player: they only know the enemy buildings their own (or an ally's) troops and buildings have laid eyes on,
   remember where they saw them, and forget one when they see its spot standing empty. Until they find someone, they explore. */
const XC=6;// exploration cells are 6x6 tiles
function aiSee(me,A){if(!A.kn)A.kn={};if(!A.ex||A.ex.length!==Math.ceil(MW/XC)*Math.ceil(MH/XC))A.ex=new Array(Math.ceil(MW/XC)*Math.ceil(MH/XC)).fill(0);
 const cw=Math.ceil(MW/XC),eyes=[];
 for(const e of ents){if(e.dead||e.hidden||e.team<0||(e.team!==me&&(e.team===2||hostile(me,e.team))))continue;if(e.cat!=='u'&&e.cat!=='b')continue;if(e.cat==='b'&&!e.complete&&e.type!=='keep')continue;
  const r=sightOf(e)*T+(e.cat==='b'?T:0);eyes.push([e.x,e.y,r*r]);
  if(e.team===me&&e.cat==='u'){const cx=Math.floor(e.x/T/XC),cy=Math.floor(e.y/T/XC);A.ex[cy*cw+cx]=1}}
 const seen=(x,y,pad)=>{for(const k of eyes){const dx=x-k[0],dy=y-k[1];if(dx*dx+dy*dy<k[2]+pad)return true}return false};
 for(const e of ents)if(!e.dead&&e.cat==='b'&&e.team!==2&&hostile(me,e.team)){const pad=((e.w||2)*T*.5)**2;if(seen(e.x,e.y,pad))A.kn[e.id]=[Math.round(e.x),Math.round(e.y),e.team,e.type]}
 for(const id in A.kn){const k=A.kn[id],e=byId.get(+id);if(e&&!e.dead){if(!hostile(me,e.team))delete A.kn[id];continue}if(seen(k[0],k[1],0))delete A.kn[id]}
 return eyes}
function aiKnown(me){const A=AIS[me],out=[];if(!A||!A.kn)return out;for(const id in A.kn){const k=A.kn[id];if(!hostile(me,k[2]))continue;out.push({id:+id,x:k[0],y:k[1],team:k[2],type:k[3],cat:'b'})}return out}
/* somewhere this kingdom hasn't looked yet, leaning toward the far side of the map where enemies are likely to be */
function aiExplorePt(me,home){const A=AIS[me];if(!A||!A.ex)return null;const cw=Math.ceil(MW/XC),ch=Math.ceil(MH/XC);let best=null,bs=-1;
 for(let cy=0;cy<ch;cy++)for(let cx=0;cx<cw;cx++){if(A.ex[cy*cw+cx])continue;const x=(cx+.5)*XC*T,y=(cy+.5)*XC*T,d=home?Math.hypot(x-home.x,y-home.y):1;const sc=d*(.55+Math.random()*.9);if(sc>bs){bs=sc;best={x,y}}}
 if(!best)A.ex.fill(0);/* seen it all: start looking again */
 return best?{x:clamp(best.x,T,MW*T-T),y:clamp(best.y,T,MH*T-T)}:null}
function aiFoeKeep(me,keep){let best=null,bd=1e18;for(const e of aiKnown(me))if(e.type==='keep'){const d=(e.x-keep.x)**2+(e.y-keep.y)**2;if(d<bd){bd=d;best=e}}
 return best||{x:MW*T/2,y:MH*T/2}/* no enemy found yet: guard the side that faces the middle of the map */}
function aiThink(me){
 const A=AIS[me];if(!A||A.fallen)return;
 aiSee(me,A);const known=aiKnown(me);
 const my=ents.filter(e=>!e.dead&&e.team===me);
 const bs=my.filter(e=>e.cat==='b'),workers=my.filter(e=>e.cat==='u'&&e.type==='worker'),army=my.filter(e=>e.cat==='u'&&e.type!=='worker'&&!e.guard);
 const keep=bs.find(b=>b.type==='keep'&&b.complete);
 const s=supply(me);
 const count=t=>bs.filter(b=>b.type===t).length;
 const going=t=>workers.some(w=>w.order.k==='build'&&w.order.type===t&&w.order.ph!=='in');
 const has=t=>count(t)>0||going(t);
 let want=null,expo=null;
 // expand: when no keep has a gold mine close by any more (or it's nearly dry), raise a new keep beside the next mine
 const keeps=bs.filter(b=>b.type==='keep');
 const mineNear=m=>keeps.some(k=>Math.hypot(m.x-k.x,m.y-k.y)<9*T);
 const liveM=ents.filter(e=>!e.dead&&e.cat==='m'&&e.type!=='hoard'&&e.gold>0);
 const homeGold=liveM.filter(mineNear).reduce((a,m)=>a+m.gold,0);
 if(keep&&gameTime>180&&homeGold<1500&&keeps.length<4&&!keeps.some(k=>!k.complete)&&!going('keep')){
  let best=null,bd=1e18;
  for(const m of liveM){if(mineNear(m))continue;
   if(known.some(e=>Math.hypot(e.x-m.x,e.y-m.y)<12*T))continue;
   const d=Math.hypot(m.x-keep.x,m.y-keep.y);if(d<bd){bd=d;best=m}}
  if(best){const sp=findSpotNear('keep',best.tx+1,best.ty+1);if(sp)expo=sp}
 }
 if(keep&&!workers.some(w=>w.order.k==='build'&&w.order.ph!=='in')){
  // wish list in priority order; take the first one we can pay for so one blocked item (e.g. short on stone) can't freeze the whole build order
  const done=t=>bs.some(b=>b.type===t&&b.complete),wl=[];
  if(s.cap-s.used<=(LP().farm?3:2)&&s.cap<popCap()&&bs.filter(b=>b.type==='farm'&&!b.complete).length<(LP().farm?2:1))wl.push('farm');// poor soil (the Ashen Reach): plan ahead, two farms at a time
  if(expo)wl.push('keep');
  if(!has('barracks'))wl.push('barracks');
  if(gameTime>cfg.stableAt&&!has('stable')&&done('barracks'))wl.push('stable');
  if(gameTime>cfg.towerAt&&count('tower')<cfg.towers)wl.push('tower');
  if(gameTime>cfg.forgeAt&&!has('forge')&&done('barracks'))wl.push('forge');
  if(diff!=='easy'&&gameTime>cfg.forgeAt+120&&!has('workshop')&&done('forge'))wl.push('workshop');
  if(gameTime>cfg.forgeAt+200&&!has('chapel')&&done('forge'))wl.push('chapel');
  if(!roostLock(me))wl.push('roost');
  if(gameTime>cfg.bar2&&count('barracks')<2)wl.push('barracks');
  // gold piling up: put it to work with more barracks/stables
  const maxBar={easy:2,normal:3,hard:4}[diff]||3;
  if(R[me].g>1500&&count('barracks')<maxBar&&done('barracks'))wl.push('barracks');
  if(R[me].g>2500&&diff!=='easy'&&count('stable')<2&&done('stable'))wl.push('stable');
  // a new keep by fresh gold beats everything except a farm we need right now
  want=expo&&!(wl[0]==='farm'&&afford(me,B.farm.cost))?'keep':(wl.find(t=>afford(me,B[t].cost))||wl[0]||null);
  if(want&&afford(me,B[want].cost)){
   const spot=want==='keep'&&expo?expo:findSpot(me,want);
   const cands=workers.filter(w=>!w.hidden&&(w.order.k==='idle'||(w.order.k==='gather'&&w.order.ph!=='work')||w.order.k==='return'));
   cands.sort((a,b)=>((a.x-keep.x)**2+(a.y-keep.y)**2)-((b.x-keep.x)**2+(b.y-keep.y)**2));
   if(spot&&cands[0]){cands[0].order={k:'build',type:want,tx:spot[0],ty:spot[1]};cands[0].path=null;want=null}
  }
 }
 const citGoal=keep&&!tech[me].citadel&&gameTime>cfg.citAt&&!keep.queue.includes('citadel');
 // home guard: a share of the army always stays to defend the camp, so beating back a wave doesn't leave the camp empty
 if(keep){const homeN=Math.min(14,({easy:4,normal:6,hard:8}[diff]||6)+Math.floor(gameTime/240));let homes=army.filter(a=>a.home);
  if(homes.length<homeN){const c=army.filter(a=>!a.home&&!a.wave&&!a.scout&&!U[a.type].fly&&!U[a.type].siege&&!U[a.type].healer&&!U[a.type].hero).sort((a,b)=>((a.x-keep.x)**2+(a.y-keep.y)**2)-((b.x-keep.x)**2+(b.y-keep.y)**2));
   for(const a of c.slice(0,homeN-homes.length))a.home=true;homes=army.filter(a=>a.home)}
  const tg=aiFoeKeep(me,keep),ang=tg?Math.atan2(tg.y-keep.y,tg.x-keep.x):0;
  homes.forEach((a,i)=>{if(a.order.k!=='idle')return;const hx=keep.x+Math.cos(ang)*T*4.5,hy=keep.y+Math.sin(ang)*T*4.5;if(Math.hypot(a.x-hx,a.y-hy)>T*5){const o=(i%5-2)*T*.9;a.order={k:'move',dest:{x:hx-Math.sin(ang)*o,y:hy+Math.cos(ang)*o},amove:true};a.path=null}})}
 // a palisade across the approach, with a gate gap in the middle (turns to stone with the Citadel)
 if(keep&&!A.walled&&gameTime>cfg.towerAt+90&&R[me].w>=200&&gameTime>(A.wallTry||0)){A.wallTry=gameTime+30;
  const tg=aiFoeKeep(me,keep);if(tg){const ang=Math.atan2(tg.y-keep.y,tg.x-keep.x);let tiles=[];
   for(const R0 of [8,9,10,7,11]){const cx=keep.x/T+Math.cos(ang)*R0,cy=keep.y/T+Math.sin(ang)*R0,tl=[],seen=new Set();
    for(let k=-8;k<=8;k+=.5){if(Math.abs(k)<=1.6)continue;const x=Math.floor(cx-Math.sin(ang)*k),y=Math.floor(cy+Math.cos(ang)*k),key=x+','+y;if(seen.has(key)||!inMap(x,y))continue;seen.add(key);
     if(canPlace(x,y,1,1,0)&&!nearMine(x,y,1,1)&&!ents.some(e=>!e.dead&&e.cat==='b'&&rectDist((x+.5)*T,(y+.5)*T,e)<T*1.5))tl.push([x,y])}
    if(tl.length>tiles.length)tiles=tl;if(tiles.length>=14)break}
   const w=workers.filter(w=>!w.hidden&&(w.order.k==='gather'||w.order.k==='idle'||w.order.k==='return'))[0];
   if(tiles.length<8){A.wallN=(A.wallN||0)+1;A.wallTry=gameTime+60;if(A.wallN>5)A.walled=true}else if(w){A.walled=true;const [f,...rest]=tiles;w.order={k:'build',type:'wall',tx:f[0],ty:f[1],queue:rest};w.path=null}}}
 // save up for buildings/the Citadel only while the army is big enough for its next wave; otherwise keep training (bots used to stall forever here)
 // gold already promised to a laborer walking out to build: don't spend it on troops before he gets there
 let resG=0,resW=0,resS=0;for(const w of workers)if(w.order.k==='build'&&w.order.ph!=='in'&&w.order.ph!=='go'&&B[w.order.type]){const c=costOf(w.order.type,me);resG+=c.g||0;resW+=c.w||0;resS+=c.s||0}
 const reserved=resG>0&&(R[me].g<resG+60||R[me].w<resW||(R[me].s||0)<resS);
 const saving=reserved||(want==='keep'&&expo&&!afford(me,B.keep.cost))||(army.length>=A.waveSize&&want&&!afford(me,B[want].cost))||(citGoal&&!afford(me,RS.citadel.cost)&&army.filter(a=>a.home).length>=Math.min(14,({easy:4,normal:6,hard:8}[diff]||6)+Math.floor(gameTime/240)));// a new keep by fresh gold always comes first
 // gold far from every keep: train extra laborers to make up for the long walks (up to +60%)
 let mineD=0;{let bd=1e9;for(const m of liveM)for(const k of keeps){const d=Math.hypot(m.x-k.x,m.y-k.y)/T;if(d<bd)bd=d}mineD=bd<1e9?bd:0}
 const wantW=Math.round(cfg.workers*(1+.6*Math.max(0,Math.min(1,(mineD-8)/14)))*(1+(diff==='hard'?0:.5)*Math.min(1,gameTime/1800)));/* the kingdom keeps growing: up to half again as many laborers by 30 minutes */
 for(const k of bs)if(k.type==='keep'&&k.complete&&!k.queue.length&&workers.length<wantW&&!(k===keep&&citGoal&&R[me].g>=900))train(k,'worker',true);
 const citHold=citGoal&&army.filter(a=>a.home).length>=6&&(R[me].w<RS.citadel.cost.w+150||(R[me].s||0)<RS.citadel.cost.s);// timber and stone for the Citadel come before more troops
 if(!citHold&&(!saving||(!reserved&&R[me].g>(want?B[want].cost.g:RS.citadel.cost.g)+150))){
  for(const b of bs){if(!b.complete||b.queue.length>=2)continue;
   {if(diff==='hard'&&b.type==='keep'&&gameTime>420&&bs.some(x=>x.type==='barracks'&&x.complete)&&!heroLock(me))train(b,'giant',true);if(diff!=='easy'&&b.type==='workshop'&&!citGoal){const n=t=>my.filter(e=>e.type===t).length+b.queue.filter(q=>q===t).length;if(n('catapult')<2)train(b,'catapult',true);else if(n('ram')<(diff==='hard'?2:1))train(b,'ram',true);else if(n('wagon')<(diff==='hard'?3:1))train(b,'wagon',true)}}
   if(b.type==='barracks'&&my.filter(e=>['spear','archer'].includes(e.type)).length>=Math.round(popCap()*.55)){}
   else if(b.type==='barracks'){const ar=Math.random()<cfg.arch;train(b,ar?'archer':'spear',true)}
   else if(b.type==='stable'&&Math.random()<.7)train(b,'knight',true)
   else if(b.type==='chapel'&&!healLock(me)&&my.filter(e=>e.type==='cleric').length+b.queue.length<({easy:1,normal:2,hard:3}[diff]||2))train(b,'cleric',true)
   else if(b.type==='roost'&&my.filter(e=>e.type==='dragon').length+b.queue.length<cfg.dragons)train(b,'dragon',true)}
 }
 if(!saving){
  if(keep&&!tech[me].citadel&&gameTime>cfg.citAt&&!keep.queue.length)startResearch(keep,'citadel',true);
  if(keep&&tech[me].citadel&&!tech[me].castle&&gameTime>cfg.citAt+420&&!keep.queue.length&&R[me].g>RS.castle.cost.g+200)startResearch(keep,'castle',true);
  const fo=bs.find(b=>b.type==='forge'&&b.complete);
  if(fo&&!fo.queue.length&&!(citGoal&&tech[me].weap+tech[me].arm>=2)){const t=tech[me],opts=[];const top=t.castle?5:4;if(t.weap<top)opts.push('weap'+(t.weap+1));if(t.arm<top)opts.push('arm'+(t.arm+1));
   for(const id of opts)if(resState(me,id,fo)==='ready'&&R[me].g>RS[id].cost.g+120){startResearch(fo,id,true);break}}
  if(tech[me].citadel)for(const tw of bs)if(tw.type==='tower'&&tw.complete&&!tw.bastion&&!tw.queue.length&&R[me].g>400)startResearch(tw,'bastion',true);
 }
 if(keep){
  const onWood=workers.filter(w=>(w.order.k==='gather'&&w.order.res==='w')||(w.order.k==='return'&&w.order.next&&w.order.next.res==='w')).length;
  let woodN=onWood;
  const onStone=workers.filter(w=>(w.order.k==='gather'&&w.order.res==='s')||(w.order.k==='return'&&w.order.next&&w.order.next.res==='s')).length;let stoneN=onStone;
  const wantStone=gameTime>cfg.forgeAt*.6&&(R[me].s||0)<600?(citGoal&&(R[me].s||0)<RS.citadel.cost.s?4:diff==='hard'?3:2):0;
  // enough stone banked: send stone cutters back to gold
  if((R[me].s||0)>=700)for(const w of workers)if(w.order.k==='gather'&&w.order.res==='s'&&w.order.ph!=='work'&&!w.carry){w.order={k:'idle'};w.path=null;stoneN--}
  const woodShare=(citGoal&&R[me].w<RS.citadel.cost.w)||(R[me].w<400&&R[me].g>1200)?.6:R[me].w<200&&R[me].g>500?.5:R[me].w>900||(R[me].g<200&&R[me].w>400)?.2:.35;
  // rebalance: move a couple of gatherers when one resource piles up and the other runs dry
  {const free=r=>workers.filter(w=>w.order.k==='gather'&&w.order.res===r&&w.order.ph!=='work'&&!w.carry&&!w.hidden);
   let from=null;if(R[me].w<200&&R[me].g>800&&woodN<workers.length*woodShare)from='g';else if(R[me].g<200&&R[me].w>400)from='w';
   if(from)for(const w of free(from).slice(0,2)){w.order={k:'idle'};w.path=null;if(from==='w')woodN--}}
  for(const w of workers){if(w.order.k!=='idle'||w.hidden)continue;
   if(stoneN<wantStone){let ti=-1;for(const k of keeps){if(!k.complete)continue;ti=nearestTree(tileOf(k.x),tileOf(k.y),22,3);if(ti>=0)break}if(ti<0)ti=nearestTree(tileOf(keep.x),tileOf(keep.y),40,3);if(ti>=0){w.order={k:'gather',res:'s',tile:ti};w.path=null;stoneN++;continue}}
   if(THORNS&&!workers.some(x=>x!==w&&(x.order.res==='t'||(x.order.next&&x.order.next.res==='t')))){let ti=-1;for(const k of keeps){if(!k.complete)continue;ti=nearestTree(tileOf(k.x),tileOf(k.y),10,7);if(ti>=0)break}if(ti>=0){w.order={k:'gather',res:'t',tile:ti};w.path=null;woodN++;continue}}
   if(woodN<workers.length*woodShare){let ti=-1;for(const k of keeps){if(!k.complete)continue;ti=nearestTree(tileOf(k.x),tileOf(k.y),18);if(ti>=0)break}if(ti<0)ti=nearestTree(tileOf(keep.x),tileOf(keep.y),34);if(ti>=0){w.order={k:'gather',res:'w',tile:ti};w.path=null;woodN++;continue}}
   let m=null,bd=1e18;for(const k of keeps){if(!k.complete)continue;const c=nearestMine(k,60*T)||nearestMine(k,999*T);if(c){const d=(c.x-k.x)**2+(c.y-k.y)**2+(c.x-w.x)**2*.0001;if(d<bd){bd=d;m=c}}}if(m){w.order={k:'gather',res:'g',m:m.id};w.path=null}}
 }
 let threat=null;
 const foe=t=>t!==2&&hostile(me,t);
 for(const e of ents){if(e.dead||!foe(e.team)||e.cat!=='u'||e.hidden)continue;
  if(bs.some(b=>(b.x-e.x)**2+(b.y-e.y)**2<(10*T)**2)){threat=e;break}}
 if(threat){for(const a of army)if(a.order.k==='idle'||(a.order.k==='move'&&!a.order.amove)){a.order={k:'move',dest:{x:threat.x,y:threat.y},amove:true};a.path=null}}
 const target=()=>{let best=null,bd=1e18;const o=keep||army[0];if(!o)return null;
  // aim for real buildings; walls and torches only get hit when they're in the way
  for(const e of known)if(e.type!=='wall'&&e.type!=='torch'){const d=(e.x-o.x)**2+(e.y-o.y)**2;if(d<bd){bd=d;best=e}}
  if(!best)for(const e of known){const d=(e.x-o.x)**2+(e.y-o.y)**2;if(d<bd){bd=d;best=e}}
  if(!best&&!bs.length)for(const e of ents)if(!e.dead&&foe(e.team)&&e.cat==='u'&&!e.hidden){best=e;break}/* nothing left at home: hunt down whoever is left */
  return best};
 const field=army.filter(a=>!a.home);
 if(!threat&&gameTime>=A.nextWave&&field.length>=A.waveSize&&gameTime<(cfg.pushAt||1200)-60){/* early raids; later the army gathers for great pushes instead of trickling in */
  const t=target();
  const ep=t?null:aiExplorePt(me,keep||army[0]),d0=t||ep;/* no enemy found yet: the wave marches out to search */
  if(d0){for(const a of field){a.wave=true;a.order={k:'move',dest:{x:d0.x+(t?0:(Math.random()-.5)*60),y:d0.y+(t?0:(Math.random()-.5)*60)},amove:true};a.path=null}
   A.waveSize=Math.min(A.waveSize+cfg.grow,24);A.nextWave=gameTime+cfg.gap}
 }
 /* the great push: later on, every few minutes, the whole army marches together, leaving only a small guard at home */
 if(A.nextPush==null)A.nextPush=cfg.pushAt||1200;
 if(!threat&&gameTime>=A.nextPush){const homes=army.filter(a=>a.home&&!U[a.type].fly),keepHome=Math.max(6,Math.ceil(homes.length/2)),/* half the home guard stays behind when the army marches, so a counter-attack meets a real defence (Shane, Nov 29) */go=field.concat(homes.slice(keepHome));
  if(go.length>=(cfg.pushMin||14)){const t=target();if(t){for(const a of go){a.home=false;a.scout=false;a.wave=true;a.order={k:'move',dest:{x:t.x,y:t.y},amove:true};a.path=null}A.nextPush=gameTime+(cfg.pushGap||300);A.nextWave=Math.max(A.nextWave,gameTime+cfg.gap)}}
  else A.nextPush=gameTime+20}
 if(A.nextScout==null){A.nextScout=gameTime+30;A.scoutGap=cfg.sGap}
 const tg0=target(),pBase=known.filter(e=>e.type!=='wall'&&e.type!=='torch'&&(!tg0||e.team===tg0.team));
 const scoutPt=()=>{const k=pBase.length?pBase[(Math.random()*pBase.length)|0]:null;if(!k)return aiExplorePt(me,keep||army[0]);
  const an=Math.random()*TAU,rr=(Math.random()<.6?3+Math.random()*5:8+Math.random()*10)*T;return{x:clamp(k.x+Math.cos(an)*rr,T,MW*T-T),y:clamp(k.y+Math.sin(an)*rr,T,MH*T-T)}};
 if(!threat&&gameTime>=A.nextScout){
  const pool=army.filter(a=>!a.home&&!a.wave&&!a.scout&&a.order.k==='idle'&&!U[a.type].fly);
  const n=Math.min(pool.length,cfg.sMax,1+Math.floor(gameTime/cfg.sGrow)),pt=scoutPt();
  if(n>0&&pt){for(const a of pool.slice(0,n)){a.scout=true;a.order={k:'move',dest:{x:pt.x+(Math.random()-.5)*40,y:pt.y+(Math.random()-.5)*40},amove:true};a.path=null}
   A.nextScout=gameTime+A.scoutGap;A.scoutGap=Math.max(35,A.scoutGap*.93)}
  else A.nextScout=gameTime+8;
 }
 for(const a of army)if(a.scout&&!a.wave&&a.order.k==='idle'){const pt=scoutPt();if(pt){a.order={k:'move',dest:pt,amove:true};a.path=null}}
 {const wy=ents.find(e=>!e.dead&&e.type==='wyrm');if(wy&&!threat&&gameTime>({easy:1500,normal:1200,hard:1000}[diff])&&army.length>=(diff==='easy'?16:20)&&gameTime>(A.wyrmT||0)){A.wyrmT=gameTime+300;for(const a of army.filter(a=>!a.home)){a.order={k:'move',dest:{x:wy.x,y:wy.y},amove:true};a.path=null}}}
 if(!bs.length){for(const a of army){a.wave=true;a.home=false}}
 const t=target();
 if(t)for(const a of army)if(a.wave&&a.order.k==='idle'){a.order={k:'move',dest:{x:t.x,y:t.y},amove:true};a.path=null}
 if(!t){let ep=null;for(const a of army)if(a.wave&&a.order.k==='idle'){if(!ep)ep=aiExplorePt(me,keep||a);if(ep){a.order={k:'move',dest:{x:ep.x+(Math.random()-.5)*60,y:ep.y+(Math.random()-.5)*60},amove:true};a.path=null}}}
}

/* ---------- game setup ---------- */
function markLair(tx,ty){dang.fill(0);for(let y=ty-5;y<=ty+5;y++)for(let x=tx-5;x<=tx+5;x++)if(inMap(x,y)&&Math.hypot(x-tx,y-ty)<5)dang[idx(x,y)]=1}
function spawnWyrm(){
 const ks=KINGS.map(t=>ents.find(e=>e.type==='keep'&&e.team===t)).filter(Boolean);if(ks.length<2)return;const pk=ks[0],ak=ks[1];
 const last=HK.wyrmLast();
 // spots about equally far from both keeps (fair to both sides); widen the band if needed to find dry ground
 const cands=band=>{const c=[];for(let y=6;y<MH-6;y++)for(let x=6;x<MW-6;x++){const px=(x+.5)*T,py=(y+.5)*T,ds=ks.map(k=>Math.hypot(px-k.x,py-k.y)),d0=Math.min(...ds),d1=Math.max(...ds);
  if(d1-d0>band*T||d0<16*T)continue;const i=idx(x,y);if(terrain[i]===2||terrain[i]===4||occ[i]||deco[i]===2)continue;
  if(last&&Math.hypot(x/MW-last[0],y/MH-last[1])<.15)continue;c.push([x,y])}return c};
 let c=cands(3.5);if(!c.length)return;
 // prefer dry ground so the rock ring and lair floor are whole
 const dryIn=r=>c.filter(([x,y])=>{const R=Math.ceil(r);for(let yy=y-R;yy<=y+R;yy++)for(let xx=x-R;xx<=x+R;xx++)if(inMap(xx,yy)&&Math.hypot(xx-x,yy-y)<r&&(terrain[idx(xx,yy)]===2||terrain[idx(xx,yy)]===4||occ[idx(xx,yy)]))return false;return true});
 let pool=dryIn(5);if(!pool.length)pool=dryIn(3.6);if(!pool.length){const c0=c;c=cands(7);pool=dryIn(3.6);if(!pool.length){c=c0;pool=c}}
 const [tx,ty]=pool[(Math.random()*pool.length)|0];
 // scorched rock floor, then a broken ring of boulders with openings toward each keep
 const gaps=SYM4?[0,Math.PI/2,Math.PI,-Math.PI/2,Math.PI/4,-Math.PI*3/4]:[...ks.map(k=>Math.atan2(k.y/T-(ty+.5),k.x/T-(tx+.5))),Math.random()*TAU];
 const inGap=a=>gaps.some(g=>{let d=Math.abs(a-g)%TAU;if(d>Math.PI)d=TAU-d;return d<.42});
 for(let y=ty-5;y<=ty+5;y++)for(let x=tx-5;x<=tx+5;x++){if(!inMap(x,y))continue;const i=idx(x,y),dd=Math.hypot(x-tx,y-ty);if(terrain[i]===2||occ[i]||deco[i]===2)continue;
  if(dd<3.3){terrain[i]=0;treeWood[i]=0;deco[i]=5}
  else if(dd<4.4&&!inGap(Math.atan2(y-ty,x-tx))&&hash(x,y)<.85){terrain[i]=3;treeWood[i]=0;deco[i]=0}
  else if(dd<4.4){terrain[i]=0;treeWood[i]=0;deco[i]=5}}
 const w=mkUnit('wyrm',2,(tx+.5)*T,(ty+.5)*T);w.fa=Math.random()*TAU;w.lair={x:w.x,y:w.y};markLair(tx,ty);
 // the hoard: in plain sight, but it only pays out when the Wyrm falls
 {const h=addEnt({cat:'m',type:'hoard',team:-1,tx:tx+1,ty:ty+1,w:2,h:2,x:(tx+2)*T,y:(ty+2)*T,gold:3500,hp:1,maxHp:1});setOcc(h,h.id)}
 HK.wyrmSave([tx/MW,ty/MH]);
}

// fresh battle. side: player 0's faction. opts.pvp: two people, no computer opponent.
function newState(d,side,opts){
 opts=opts||{};RUINS=[];CLASSIC=!!opts.classic;LAND=!CLASSIC&&!opts.peace&&LANDS[opts.land]?opts.land:'low';FISS=[];HOT=null;fissT=150+Math.random()*60;BANE={};critT=1;bearT=0;monT=5;WOLF={den:null,wiped:-999,pup:0,rx:0,ry:0,rt:0,howl:0,chk:2};TORN=null;tornT=720;RAIN={on:false,next:240+Math.random()*420,end:0,storm:false,bt:0};FIRES=[];WW={at:240+Math.random()*600,done:false};PVP=!!opts.pvp;QUAD=PVP&&!!opts.quad;COOP=PVP&&(!!opts.coop||QUAD);AIOFF=PVP&&(!COOP||QUAD);BOON=!PVP&&!!opts.boon;DN=true;
 diff=d;cfg=PVP&&!COOP?{...DIFFS.normal,label:'Multiplayer'}:{...DIFFS[d]||DIFFS.normal,label:COOP?'Allies':(DIFFS[d]||DIFFS.normal).label};
 seedBase=(HK.daySeed&&HK.daySeed())||((Math.random()*1e9)|0);seed=seedBase;seedPhase=rng()*TAU;
 setFactions(side,PVP?opts.side2:null);setKingdoms(PVP&&!COOP?null:opts.bots,!!opts.ffa);if(COOP)setAllies();
 const nK=KINGS.length;setMapSize(opts.peace?116:opts.mw||(CLASSIC?(nK>3?[104,108][(Math.random()*2)|0]:nK>2?[94,96,98][(Math.random()*3)|0]:[68,72,76][(Math.random()*3)|0]):nK>3?[112,116][(Math.random()*2)|0]:nK>2?[104,106,108][(Math.random()*3)|0]:[80,82,84,86][(Math.random()*4)|0]));
 terrain=new Uint8Array(N);treeWood=new Uint8Array(N);occ=new Int32Array(N);GT.clear();vis=new Uint8Array(N);explored=new Uint8Array(N);deco=new Uint8Array(N);
 ents=[];byId=new Map();nextId=1;R=[0,1,2,3,4].map(()=>({g:600,w:300,s:0}));tech=[0,1,2,3,4].map(newTech);heroCD=[0,0,0,0,0];projs=[];gameTime=0;
 stats={kills:0,lost:0,gold:0,wood:0,stone:0,razed:0};stats1=PVP?{kills:0,lost:0,gold:0,wood:0,stone:0,razed:0}:null;STQ=QUAD?{0:stats,1:stats1,3:{kills:0,lost:0,gold:0,wood:0,stone:0,razed:0},4:{kills:0,lost:0,gold:0,wood:0,stone:0,razed:0}}:null;
 AIS={};for(const t of KINGS)if(t!==0)AIS[t]={think:2+t*.3,nextWave:cfg.firstWave+(t>1?40:0),waveSize:cfg.wave0,nextScout:cfg.scout0,scoutGap:cfg.sGap};ai=AIS[1];
 let m=null;BIO=null;if(opts.peace)m=genPeace();if(!m&&!CLASSIC)for(let a=0;a<8&&!m;a++)m=genFree(nK);if(!m)m=nK>2?genMap4():genMap();
 if(m.peace){const k=mkBuilding('keep',0,m.keep[0],m.keep[1],true);for(let i=0;i<4;i++){const u=mkUnit('worker',0,k.x,k.y);placeOutRect(u,k,null,null)}freezeWater();makeNests();makeThickets();WEAR=new Map();return}/* Ashvale: one ruler on the whole land */
 // corners for 4-corner maps: you bottom-left (0), main enemy opposite (2), others beside you (1, then 3)
 const corner={};{const qs=[0,1,2,3];if(CLASSIC){qs[1]=2;qs[2]=1}else for(let i=3;i>0;i--){const j=(rng()*(i+1))|0;[qs[i],qs[j]]=[qs[j],qs[i]]}KINGS.forEach((t,i)=>corner[t]=qs[i])}// quarters dealt at random
 if(COOP){const want=(corner[0]+1)%4,o=KINGS.find(t=>corner[t]===want);if(o!==undefined&&o!==1){corner[o]=corner[1];corner[1]=want}}// allies start side by side
 const used=new Set(Object.values(corner));
 const rotK=(p,w,k)=>{let q=[p[0],p[1]];for(let i=0;i<k;i++)q=[MW-q[1]-w,q[0]];return q};
 if(nK>2&&!m.homes)for(const k of [0,1,2,3])if(!used.has(k)){// empty corner: its mines are free for anyone
  const mt=rotK(m.mine,2,k);mkMine(mt[0],mt[1],8000);for(const e of m.exps){const q=rotK(e,2,k);mkMine(q[0],q[1],e[2])}}
 if(m.mid&&!m.homes)for(let k=0;k<4;k++){const q=rotK(m.mid,2,k);mkMine(q[0],q[1],7000)}// four rich mines around the crossing in the middle, for whoever dares
 if(m.homes){const hs=m.homes.slice();for(let i=hs.length-1;i>0;i--){const j=(rng()*(i+1))|0;[hs[i],hs[j]]=[hs[j],hs[i]]}
  if(COOP){let j=1,bd=1e9;for(let i=1;i<hs.length;i++){const d=Math.hypot(hs[i].keep[0]-hs[0].keep[0],hs[i].keep[1]-hs[0].keep[1]);if(d<bd){bd=d;j=i}}[hs[1],hs[j]]=[hs[j],hs[1]]}
  for(const e of m.mid)mkMine(e[0],e[1],e[2]);
  KINGS.forEach((t,i)=>{const h=hs[i],k=mkBuilding('keep',t,h.keep[0],h.keep[1],true);mkMine(h.mine[0],h.mine[1],nK>2?8000:5000);for(const e of h.exps)mkMine(e[0],e[1],e[2]);
   for(let n=0;n<4;n++){const u=mkUnit('worker',t,k.x,k.y);placeOutRect(u,k,null,null)}})}
 else for(const t of KINGS){
  const rot=nK>2?(p,w)=>rotK(p,w,corner[t]):(p,w,h)=>t?[MW-p[0]-w,MH-p[1]-h]:p;
  const kt=rot(m.keep,3,3),mt=rot(m.mine,2,2);
  const k=mkBuilding('keep',t,kt[0],kt[1],true);mkMine(mt[0],mt[1],nK>2?8000:5000);
  for(const e of m.exps){const p=rot(e,2,2);mkMine(p[0],p[1],e[2])}
  for(let i=0;i<4;i++){const u=mkUnit('worker',t,k.x,k.y);placeOutRect(u,k,null,null)}
 }
 if((!PVP||COOP)&&!QUAD&&diff!=='easy')for(const bt of KINGS){/* computer kingdoms' head start; never for people */if(bt===0||(COOP&&bt===1))continue;const k=ents.find(e=>e.type==='keep'&&e.team===bt),hs=diff==='hard';
  R[bt].g+=hs?300:150;R[bt].w+=hs?200:100;
  for(let i=0;i<(hs?4:2);i++){const u=mkUnit('worker',bt,k.x,k.y);placeOutRect(u,k,null,null)}
  const put=t=>{const p=findSpot(bt,t);if(p)mkBuilding(t,bt,p[0],p[1],true)};
  put('barracks');if(hs){put('farm');for(const t of ['spear','spear','archer']){const u=mkUnit(t,bt,k.x,k.y);placeOutRect(u,k,null,null)}}}
 if(!opts.noWyrm)spawnWyrm();
 freezeWater();makeNests();makeThickets();WEAR=new Map();
}
// everything needed to carry on later (the phone adds its own camera, squads and map knowledge)
function simState(){return{v:1,quad:QUAD,stq:STQ?{3:STQ[3],4:STQ[4]}:null,ruins:RUINS,land:LAND,bio:BIO?Array.from(BIO):null,regrow:REGROW,thornT,pk:PK,wear:[...WEAR],fiss:FISS,fissT,torn:TORN,tornT,rain:RAIN,fires:FIRES,fac:FAC[0],fac2:FAC[1],pvp:PVP,coop:COOP,mw:MW,kings:KINGS,ally:ALLY,facs:FAC,sym4:SYM4,boon:BOON,dn:DN,ww:WW,ais:AIS,deco:Array.from(deco),diff,seedBase,seedPhase,terrain:Array.from(terrain),tree:Array.from(treeWood),
   R,tech,heroCD,gameTime,stats,stats1,ai,nextId,
   ents:ents.filter(e=>!e.dead).map(e=>{const c={...e};c.path=null;c.pi=0;return c})}}
function loadState(d){
 LAND=LANDS[d.land]?d.land:'low';THORNS=!!LP().thorn&&!d.classic;REGROW=d.regrow||[];thornT=d.thornT||5;PK=d.pk||{next:(d.gameTime||0)+300,fly:0};WEAR=new Map(d.wear||[]);FISS=d.fiss||[];HOT=null;fissT=d.fissT!=null?d.fissT:240;TORN=d.torn||null;tornT=d.tornT!=null?d.tornT:720;RAIN=d.rain||{on:false,next:(d.gameTime||0)+300,end:0,storm:false,bt:0};if(RAIN.on)RAIN.bt=Math.max(RAIN.bt||0,12);FIRES=d.fires||[];RUINS=d.ruins||[];/* a game loaded mid-storm: the rain fades back in before the next bolt */
 PVP=!!d.pvp;QUAD=PVP&&!!d.quad;COOP=PVP&&(!!d.coop||QUAD);AIOFF=PVP&&(!COOP||QUAD);BOON=!PVP&&!!d.boon;DN=true;diff=d.diff;cfg=PVP&&!COOP?{...DIFFS.normal,label:'Multiplayer'}:{...DIFFS[diff]||DIFFS.normal,label:COOP?'Allies':(DIFFS[diff]||DIFFS.normal).label};seedBase=d.seedBase;seedPhase=d.seedPhase;
 setFactions(d.fac||'hg',PVP?d.fac2:null);KINGS=[0,1];ALLY=[0,1,-1,-1,-1];SYM4=!!d.sym4;
 if(d.kings&&d.kings.length>2){const bots=d.kings.filter(t=>t>2).map(t=>({side:d.facs[t],ally:d.ally[t]===0}));const ffa=d.kings.some(t=>t>2&&d.ally[t]>1);setKingdoms(bots,ffa);if(d.ally)ALLY=d.ally.slice();if(COOP)setAllies()}
 setMapSize(d.mw||56);deco=d.deco?Uint8Array.from(d.deco):new Uint8Array(N);BIO=d.bio&&d.bio.length===N?Uint8Array.from(d.bio):null;
 terrain=Uint8Array.from(d.terrain);treeWood=Uint8Array.from(d.tree);explored=d.explored?Uint8Array.from(d.explored):new Uint8Array(N);
 occ=new Int32Array(N);GT.clear();vis=new Uint8Array(N);ents=[];byId=new Map();
 for(const e of d.ents){ents.push(e);byId.set(e.id,e);if(e.cat==='b'||e.cat==='m')setOcc(e,e.id)}BANE={};critT=6;WW=d.ww||{at:(d.gameTime||0)+300,done:false};
 nextId=d.nextId;R=d.R;R.forEach(r=>{r.s=r.s||0});tech=d.tech||[newTech(),newTech()];while(tech.length<5)tech.push(newTech());while(R.length<5)R.push({g:0,w:0,s:0});heroCD=d.heroCD||[0,0];while(heroCD.length<5)heroCD.push(0);gameTime=d.gameTime;stats=d.stats;stats1=d.stats1||null;STQ=QUAD?{0:stats,1:stats1,3:(d.stq&&d.stq[3])||{kills:0,lost:0,gold:0,wood:0,stone:0,razed:0},4:(d.stq&&d.stq[4])||{kills:0,lost:0,gold:0,wood:0,stone:0,razed:0}}:null;
 AIS=d.ais||{1:d.ai};ai=AIS[1];projs=[];
 {const wy=ents.find(e=>e.type==='wyrm'&&!e.dead);if(wy)markLair(tileOf(wy.lair?wy.lair.x:wy.x),tileOf(wy.lair?wy.lair.y:wy.y))}
}
// one tick of the world
function simStep(dt){
 gameTime+=dt;BOATS=HK.boats&&HK.boats()?1:0;
 for(let i=0;i<ents.length;i++){const e=ents[i];if(e.dead)continue;if(e.hurt>0)e.hurt-=dt;if(e.cat==='u'){BT=rowNow(e)?1:0;try{updUnit(e,dt)}finally{BT=0}}else if(e.cat==='b')updBuilding(e,dt);else if(e.cat==='c'){FOE=1;try{updCritter(e,dt)}finally{FOE=0}}}
 wwTick(dt);bearTick(dt);wolfTick(dt);tornTick(dt);rainTick(dt);fissTick(dt);peaksTick(dt);thornTick(dt);if(FISS.length||HOT)fireTick(dt);monTick(dt);critT-=dt;if(critT<=0){critT=6+Math.random()*4;spawnCritters()}
 for(const p of projs){if(p.rock){p.k+=dt/p.dur;p.x=p.sx+(p.tx-p.sx)*Math.min(1,p.k);p.y=p.sy+(p.ty-p.sy)*Math.min(1,p.k);
   if(p.k>=1){p.done=true;const a=byId.get(p.a)||null;for(let q=0;q<10;q++)HK.fx({k:'puff',x:p.tx+(Math.random()-.5)*30,y:p.ty+(Math.random()-.5)*20,t:0,d:.5+Math.random()*.4});HK.sfxAt('crash',p.tx,p.ty);
    for(const e of ents){if(e.dead||(e.cat!=='c'&&(e.team<0||!hostile(p.team,e.team)))||(e.cat==='u'&&(e.hidden||U[e.type].fly||e.raidCtl)))continue;const dd=e.cat==='b'?rectDist(p.tx,p.ty,e):Math.hypot(e.x-p.tx,e.y-p.ty);if(dd<=34)hit(a,e,e.cat==='b'?p.dmg*2.4:p.dmg*.6)}}continue}
  const t=byId.get(p.t);if(t&&!t.dead){p.tx=t.x;p.ty=t.y-(t.cat==='u'&&U[t.type].fly?24:4)}
  const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),s=440*dt;
  if(d<=s+4){p.done=true;if(t&&!t.dead&&!(t.cat==='u'&&t.hidden)&&p.dmg>0){hit(byId.get(p.a)||null,t,p.dmg,p.k2);if(Math.random()<.5)HK.sfxAt('arrowhit',p.x,p.y)}}else{p.x+=dx/d*s;p.y+=dy/d*s}}
 projs=projs.filter(p=>!p.done);
 physics();
 if(!AIOFF)for(const t of KINGS){if(t===0||(COOP&&t===1))continue;const A=AIS[t];if(!A||A.fallen)continue;A.think-=dt;if(A.think<=0){A.think=1;aiThink(t)}}
 if((!PVP||COOP)&&KINGS.length>2)fallenCheck();
 if(ents.some(e=>e.dead)){ents=ents.filter(e=>{if(e.dead){byId.delete(e.id);return false}return true})}
}
// 0 or 1 when a side has been wiped out, otherwise -1
// 0 = you (and your allies) won, 1 = you lost, -1 = still going. In PVP: 0 or 1 is the side left standing.
function winner(){if(COOP){if(!kingAlive(0)&&!kingAlive(1))return 1;return KINGS.some(t=>t>2&&kingAlive(t))?-1:0}if(!kingAlive(0))return 1;if(!KINGS.some(t=>hostile(0,t)&&kingAlive(t)))return 0;return -1}
// a bot kingdom that has lost everything: its last workers give up (so the map is not cluttered with orphans)
function fallenCheck(){for(const t of KINGS){if((t===0&&!COOP)||AIS[t]&&AIS[t].fallen)continue;/* in allies mode a player who loses everything gives up too, and watches their ally fight on */if(!kingAlive(t)){if(!AIS[t])AIS[t]={};AIS[t].fallen=true;
 const by=BANE[t];let sx=null,sy=null;for(const e of ents)if(!e.dead&&e.team===t){if(sx===null){sx=e.x;sy=e.y}kill(e)}
  if(COOP&&(t===0||t===1||(QUAD&&(t===3||t===4)))){/* the fallen ruler's spirit takes wing as an eagle, to scout for their ally; in two against two, the far side's players too (Shane, Nov 30) */const pt=t<2?1-t:7-t,ak=ents.find(e=>!e.dead&&e.team===pt&&e.type==='keep');if(sx===null){sx=ak?ak.x:MW*T/2;sy=ak?ak.y:MH*T/2}const eg=mkUnit('eagle',t,sx,sy);eg.fa=-Math.PI/2}
  HK.kingFell(t,by)}}}

/* ---------- player commands (used by the multiplayer server; solo play calls the same rules directly) ---------- */
const ORDER_KEYS={demo:['list'],help:['b','tx','ty','w','h','resume'],idle:[],move:['dest','amove'],attack:['t','auto','home','resume'],gather:['res','m','tile','ph','next'],return:['next','k2'],repair:['b'],raid:[],build:['type','tx','ty','queue','b','ph'],egg:['n']};
function cleanOrder(o,depth){
 if(!o||typeof o!=='object'||!ORDER_KEYS.hasOwnProperty(o.k))return{k:'idle'};depth=depth||0;
 const c={k:o.k},num=v=>typeof v==='number'&&isFinite(v)?v:undefined,pt=v=>v&&typeof v==='object'&&num(v.x)!==undefined&&num(v.y)!==undefined?{x:clamp(v.x,0,MW*T),y:clamp(v.y,0,MH*T)}:undefined;
 if(o.k==='move'){c.dest=pt(o.dest)||{x:0,y:0};c.amove=o.amove===2?2:!!o.amove;if(o.run&&!o.amove)c.run=true;if(o.retreat&&!o.amove)c.retreat=true}
 else if(o.k==='attack'){c.t=num(o.t);c.auto=!!o.auto;if(o.stay)c.stay=true;const h=pt(o.home);{const f=pt(o.from);if(f&&num(o.lim)!==undefined){c.from=f;c.lim=clamp(o.lim,0,T*20);if(num(o.t0)!==undefined)c.t0=o.t0}}if(h)c.home=h;if(o.resume&&depth<1)c.resume=cleanOrder(o.resume,depth+1)}
 else if(o.k==='gather'){c.res=o.res==='w'||o.res==='s'?o.res:'g';if(num(o.m)!==undefined)c.m=o.m;if(num(o.tile)!==undefined)c.tile=clamp(o.tile|0,0,N-1)}
 else if(o.k==='return'){c.next=o.next&&depth<1?cleanOrder(o.next,depth+1):null}
 else if(o.k==='repair'){c.b=num(o.b);if(o.quiet)c.quiet=true;if(o.free)c.free=1}
 else if(o.k==='egg'){c.n=num(o.n)}
 else if(o.k==='demo'){c.list=Array.isArray(o.list)?o.list.slice(0,60).filter(v=>num(v)!==undefined):[]}
 else if(o.k==='help'){if(num(o.b)!==undefined)c.b=o.b;if(num(o.tx)!==undefined){c.tx=clamp(o.tx|0,0,MW-1);c.ty=clamp(o.ty|0,0,MH-1);c.w=clamp(o.w|0,1,4);c.h=clamp(o.h|0,1,4)}if(o.resume&&depth<1)c.resume=cleanOrder(o.resume,depth+1)}
 else if(o.k==='build'){if(!B[o.type])return{k:'idle'};c.type=o.type;c.tx=clamp(o.tx|0,0,MW-1);c.ty=clamp(o.ty|0,0,MH-1);c.queue=Array.isArray(o.queue)?o.queue.slice(0,24).map(q=>[clamp(q[0]|0,0,MW-1),clamp(q[1]|0,0,MH-1)]):[];if(o.ph==='go'&&num(o.b)!==undefined){c.ph='go';c.b=o.b}}
 return c;
}
function applyCmd(team,c){
 if(!c||typeof c!=='object')return;
 const mine=id=>{const e=byId.get(id);return e&&!e.dead&&e.team===team?e:null};
 if(c.k==='orders'&&Array.isArray(c.list)){for(const [id,o] of c.list.slice(0,80)){const u=mine(id);if(!u||u.cat!=='u'||u.hidden)continue;u.order=cleanOrder(o);if(u.type==='eagle'&&u.order.k!=='move'){const t=u.order.t!=null&&byId.get(u.order.t);u.order=t?{k:'move',dest:{x:t.x,y:t.y}}:{k:'idle'}}u.path=null;u.wave=false}}
 else if(c.k==='rally'){const b=mine(c.b);if(b&&b.cat==='b'){const r=c.rally;if(r&&typeof r.x==='number'){b.rally={x:clamp(r.x,0,MW*T),y:clamp(r.y,0,MH*T)};if(typeof r.m==='number')b.rally.m=r.m;else if(typeof r.tile==='number')b.rally.tile=clamp(r.tile|0,0,N-1)}else b.rally=null}}
 else if(c.k==='train'){const b=mine(c.b);if(b&&b.cat==='b'&&b.complete&&U[c.type]&&trainsFor(b).includes(c.type))train(b,c.type)}
 else if(c.k==='res'){const b=mine(c.b);if(b&&b.cat==='b'&&b.complete&&RS[c.id]&&researchesFor(b).includes(c.id))startResearch(b,c.id)}
 else if(c.k==='dequeue'){const b=mine(c.b);if(b&&b.cat==='b'&&b.queue.length){const t=b.queue.pop();refund(team,(U[t]||RS[t]).cost);if(!b.queue.length)b.qt=0}}
 else if(c.k==='dismantle'&&Array.isArray(c.ids)){const m=orderDemolish(team,c.ids.slice(0,60));if(m&&m!=='ok')note(team,m)}
}

