const vm=require('vm'),fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');
const land=process.argv[3],games=+process.argv[4]||6,diff=process.argv[5]||'normal';
const res=[];
for(let g=0;g<games;g++){
const ctx=vm.createContext({console,Math,Date,JSON,Set,Map,Uint8Array,Int32Array,Float32Array,Array,Object,Number,String,isFinite});vm.runInContext(src,ctx);
const s1=g%2?'hd':'hg',s3=g%2?'hg':'hd';
res.push(vm.runInContext(`newState(${JSON.stringify(diff)},'hg',{land:${JSON.stringify(land)},ffa:true,bots:[{side:${JSON.stringify(s3)},ally:false}]});FAC[1]=${JSON.stringify(s1)};
for(const e of ents)if(e.team===0)e.dead=true;
const T2=[1,3],st={peak:[0,0],t12:null,winner:null,end:0,firstHit:null,s1:${JSON.stringify(s1)}};
const alive=t=>ents.some(e=>!e.dead&&e.team===t&&e.type==='keep')&&!(AIS[t]&&AIS[t].fallen);
let t=0;for(;t<2700;t+=1){for(let i=0;i<20;i++)simStep(.05);
 T2.forEach((k,j)=>{const n=ents.filter(e=>!e.dead&&e.team===k&&e.cat==='u'&&e.type!=='worker').length;if(n>st.peak[j])st.peak[j]=n});
 if(st.firstHit==null&&ents.some(e=>!e.dead&&e.cat==='b'&&T2.includes(e.team)&&e.hitAt!=null&&e.lastHit!=null&&T2.includes(e.lastHit)))st.firstHit=t;
 if(t===720)st.t12=T2.map(k=>ents.filter(e=>!e.dead&&e.team===k&&e.cat==='u'&&e.type!=='worker').length+'/'+ents.filter(e=>!e.dead&&e.team===k&&e.type==='worker').length+'/'+ents.filter(e=>!e.dead&&e.team===k&&e.cat==='b'&&e.type!=='wall').length);
 const a=alive(1),b=alive(3);if(!a||!b){st.winner=a?1:b?3:0;break}}
st.end=t;JSON.stringify(st)`,ctx));
}
console.log(land+'\n'+res.join('\n'));
