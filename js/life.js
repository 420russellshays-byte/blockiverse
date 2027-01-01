// Life that belongs to the land. Each chunk is asked once what lives there; after that its creatures sleep and wake with it,
// keeping their health, size, colour and place, and are written into the save. Works in old worlds too.
'use strict';
Object.assign(MODELS,{
 rimehorn:{r:.09,parts:[...legs(.2,.32,.6,.6,.09,'#c9d8ea','#4a5878'),{p:[0,.92,0],b:[bx(0,0,0,.36,.34,.56,'#f4fbff'),bx(0,.24,-.05,.3,.16,.46,'#d5e8f7'),bx(0,-.24,0,.32,.14,.5,'#e2eef8'),bx(0,.12,-.6,.1,.12,.07,'#ffffff')]},{p:[0,1.12,.5],a:'head',b:[bx(0,.12,.14,.2,.22,.22,'#dfeefa'),bx(0,.02,.4,.13,.11,.1,'#a9bfd8'),bx(0,-.18,.3,.08,.14,.06,'#f4fbff'),bx(-.24,.32,0,.07,.07,.2,'#6fc7ee',.35),bx(.24,.32,0,.07,.07,.2,'#6fc7ee',.35),bx(-.3,.36,-.22,.06,.17,.07,'#a5e4ff',.6),bx(.3,.36,-.22,.06,.17,.07,'#a5e4ff',.6),...eyes(.13,.16,.365,.035)]}]},
 sandskip:{r:.07,parts:[{p:[-.16,.4,-.08],a:'l0',b:[bx(0,-.12,0,.09,.16,.12,'#e8a35f'),bx(0,-.34,.12,.07,.05,.22,'#8a5a42')]},{p:[.16,.4,-.08],a:'l1',b:[bx(0,-.12,0,.09,.16,.12,'#e8a35f'),bx(0,-.34,.12,.07,.05,.22,'#8a5a42')]},{p:[0,.58,0],b:[bx(0,0,0,.2,.2,.28,'#ffc98a'),bx(0,-.05,.12,.15,.14,.2,'#fff0d6')]},{p:[0,.74,.2],a:'head',b:[bx(0,.08,.06,.16,.14,.16,'#ffc98a'),bx(0,.02,.24,.07,.06,.06,'#fff0d6'),bx(-.17,.36,-.02,.07,.28,.03,'#ff9d6b'),bx(.17,.36,-.02,.07,.28,.03,'#ff9d6b'),...eyes(.1,.1,.225,.035)]},{p:[0,.52,-.26],a:'tail',b:[bx(0,0,-.2,.045,.045,.22,'#e8a35f'),bx(0,.08,-.44,.1,.1,.08,'#ff7a6b')]}]},
 bogback:{r:.1,parts:[...legs(.42,.45,.34,.34,.13,'#5f7a6a','#3f4f58'),{p:[0,.6,0],b:[bx(0,0,0,.52,.24,.66,'#7a9a72'),bx(0,.24,0,.58,.16,.7,'#5a4a78'),bx(0,.42,0,.42,.14,.52,'#6d5a92'),bx(-.18,.62,.1,.05,.12,.05,'#f5ead6'),bx(-.18,.76,.1,.13,.06,.13,'#ff8ab8',.5),bx(.2,.6,-.2,.05,.1,.05,'#f5ead6'),bx(.2,.72,-.2,.17,.06,.17,'#36d3c3',.6)]},{p:[0,.62,.68],a:'head',b:[bx(0,.04,.12,.22,.16,.2,'#8fb084'),bx(0,-.05,.3,.18,.07,.06,'#a8c79a'),...eyes(.15,.1,.325,.04)]},{p:[0,.55,-.66],a:'tail',b:[bx(0,0,-.12,.08,.06,.14,'#7a9a72')]}]},
 emberling:{r:.08,parts:[...legs(.16,.24,.26,.26,.08,'#3a2f4a','#ff8b3d'),{p:[0,.46,0],b:[bx(0,0,0,.27,.2,.42,'#4a3a58'),bx(0,.2,.2,.05,.12,.08,'#ff9d4d',1.6),bx(0,.24,0,.06,.16,.09,'#ffb35a',1.8),bx(0,.2,-.2,.05,.12,.08,'#ff9d4d',1.6)]},{p:[0,.54,.42],a:'head',b:[bx(0,.04,.12,.2,.17,.2,'#5a4668'),bx(0,-.03,.33,.13,.08,.05,'#ff9d4d',.8),...eyes(.12,.1,.32,.035,'#ffe08a',1.6)]},{p:[0,.5,-.42],a:'tail',b:[bx(0,.04,-.18,.08,.08,.2,'#4a3a58'),bx(0,.1,-.42,.11,.11,.08,'#ff8b3d',2)]}]},
 lampsnail:{r:.1,parts:[{p:[0,.14,0],b:[bx(0,0,.05,.22,.12,.5,'#d8c6f0'),bx(0,.02,.48,.17,.14,.12,'#e8daf8')]},{p:[0,.5,-.1],a:'pulse',b:[bx(0,0,0,.27,.32,.34,'#5fe0d0',1.1),bx(0,0,0,.31,.12,.38,'#3aa89c',.3),bx(0,.02,0,.12,.38,.38,'#8ff5e6',.8)]},{p:[0,.26,.5],a:'head',b:[bx(-.1,.2,.04,.03,.18,.03,'#d8c6f0'),bx(.1,.2,.04,.03,.18,.03,'#d8c6f0'),bx(-.1,.4,.04,.06,.06,.06,'#fff2b0',1.8),bx(.1,.4,.04,.06,.06,.06,'#fff2b0',1.8)]}]}
});
Object.assign(SPEC,{
 rimehorn:{n:'Rimehorn',hp:16,w:.8,h:1.5,sp:2.1,food:280,drop:[[269,1,2],[281,1,2]],xp:2,snd:[210,.3],biomes:[7,8]},
 sandskip:{n:'Sandskip',hp:6,w:.5,h:.95,sp:3.1,food:280,shy:1,hop:1,drop:[[268,1,2],[281,0,1]],xp:1,snd:[760,.08],biomes:[5,1]},
 bogback:{n:'Bogback',hp:22,w:1.1,h:1,sp:.8,food:291,drop:[[281,2,3]],xp:3,snd:[95,.5],biomes:[6,9]},
 emberling:{n:'Emberling',hp:12,w:.6,h:.85,sp:2.3,food:256,shy:1,drop:[[256,1,3]],xp:2,light:[9,5,2],snd:[360,.18],biomes:[9]},
 lampsnail:{n:'Lampsnail',hp:9,w:.6,h:.8,sp:.5,food:290,cave:1,drop:[[274,1,1],[260,0,2]],xp:2,light:[3,9,8],snd:[620,.25]}
});
SPEC.puffalo.biomes.push(12);SPEC.hopplet.biomes.push(12,13);SPEC.mossdeer.biomes.push(13);SPEC.loper.biomes.push(12);
// Every herd wears one of these coats; the empty one is the kind's own colour
const COATS=[null,null,null,'#f5ead6','#c9845a','#8f7ab8','#6fa8a0','#d8a34a','#5a5470'];
{const c0=Game;const m0=Game.prototype.load;Game.prototype.load=function(s){m0.call(this,s);this.eco=new Map(Array.isArray(s.eco)?s.eco:[]);this.away=s.away||{};};}
const WILDG=new Set([2,3,4,5,6,7,8,11,13,14,15,29]);
const packE=e=>({type:e.type,p:e.p.map(v=>Math.round(v*100)/100),hp:e.hp,o:{tame:e.tame,keep:true,baby:e.baby,scale:e.scale,name:e.name,stay:e.stay,yaw:e.yaw,...(e.made?{made:true,still:e.still,calm:e.calm,dye:e.dye,job:e.job,home:e.home}:{}),...(e.cars?{cars:e.cars,trail:e.trail,ht:e.ht,rev:e.rev,auto:e.auto,at:e.at,sp:0}:{})}});
const keptE=e=>(e.tame||e.keep||e.s.pet||e.s.veh)&&!e.eco&&!e.dead&&!e.wave&&!e.s.boss&&(!e.s.npc||e.made)&&e.s.n&&!e.gh&&!e.hunt&&!e.s.scout;
Object.assign(Game.prototype,{
  ek(x,z){return this.world.dim+':'+x+':'+z;},
  packLife(e){return[e.type,Math.round(e.p[0]*10)/10,Math.round(e.p[1]*10)/10,Math.round(e.p[2]*10)/10,Math.round(e.hp*10)/10,Math.round(e.scale*100)/100,Math.max(0,COATS.indexOf(e.dye||null)),e.baby?1:0,e.g0?1:0];},
  setLife(k,v){this.eco.delete(k);this.eco.set(k,v);if(this.eco.size>5000)this.eco.delete(this.eco.keys().next().value);},
  addLife(q){const[t,x,y,z,hp,sc,co,bb,g0]=q;if(!SPEC[t]||![x,y,z,hp,sc].every(Number.isFinite))return;this.ents.add(t,[x,y,z],{eco:1,hp,scale:sc,...(COATS[co]?{dye:COATS[co]}:{}),...(bb?{baby:true,age:60}:{}),...(g0?{g0:1}:{})});},
  // a chunk has arrived
  wakeLand(c){if(this.noSpawn&&!this.eco.has(this.ek(c.x,c.z)))return;const k=this.ek(c.x,c.z),r=this.eco.get(k);let L;if(r&&(r[1].length||this.dayN-r[0]<4))L=r[1];else L=this.genLife(c,!!r);c.quiet=null;for(const q of L){if(this.diff.peace&&SPEC[q[0]]?.bad)(c.quiet=c.quiet||[]).push(q);else this.addLife(q);}if(!r)this.setLife(k,[this.dayN,L]);},
  // a chunk is leaving: its creatures go to sleep with it
  restLand(c){const L=c.quiet?c.quiet.slice():[],k=this.ek(c.x,c.z);this.ents.list=this.ents.list.filter(e=>{if(!e.eco||e.dead||Math.floor(e.p[0])>>4!==c.x||Math.floor(e.p[2])>>4!==c.z)return true;if(e.ridden||e.tame){e.eco=0;e.keep=true;return true;}L.push(this.packLife(e));return false;});this.setLife(k,[this.dayN,L]);},
  // what the save should hold: sleeping chunks as they are, waking ones as they stand now
  packEco(){const o=new Map(this.eco);for(const c of this.world.chunks.values())if(c.b)o.set(this.ek(c.x,c.z),[this.dayN,c.quiet?c.quiet.slice():[]]);for(const e of this.ents.list){if(!e.eco||e.dead)continue;const k=this.ek(Math.floor(e.p[0])>>4,Math.floor(e.p[2])>>4);const r=o.get(k);if(r)r[1]===this.eco.get(k)?.[1]?o.set(k,[r[0],[...r[1],this.packLife(e)]]):r[1].push(this.packLife(e));else o.set(k,[this.dayN,[this.packLife(e)]]);}return[...o].slice(-5000);},
  genLife(c,again){const W=this.world,G=W.gen,R=rng(hash3(this.meta.seedN,c.x,777+(again?this.dayN:0),c.z)*4294967296),L=[],ox=c.x*16,oz=c.z*16,get=(x,y,z)=>c.b[y<<8|z<<4|x];
    const put=(t,x,y,z,sc=1,co=0,bb=0,g0=0)=>L.push([t,x,y,z,SPEC[t].hp,sc,co,bb,g0]);
    if(W.dim){if(R()<.05)put('driftjelly',ox+8,88+R()*14,oz+8,.8+R()*.7,R()*COATS.length|0);return L;}
    const top=(x,z)=>{for(let y=H-3;y>4;y--){const id=get(x,y,z);if(id===9)return[y,9];const b=D.B[id];if(b.solid&&!b.leaf&&!b.log)return[y,id];}return[0,0];};
    const x0=2+(R()*12|0),z0=2+(R()*12|0),bi=c.biome[z0<<4|x0],[y0,id0]=top(x0,z0);
    // a herd on the ground
    if(R()<.13&&y0<100&&id0!==9&&WILDG.has(id0)){const K=Object.keys(SPEC).filter(t=>SPEC[t].biomes&&SPEC[t].biomes.includes(bi));if(K.length){const t=K[R()*K.length|0],n=t==='loper'?1+(R()*2|0):t==='bogback'?1+(R()*2|0):2+(R()*4|0),co=R()*COATS.length|0;for(let i=0;i<n;i++){const x=Math.max(1,Math.min(14,x0+(R()*9|0)-4)),z=Math.max(1,Math.min(14,z0+(R()*9|0)-4)),[y,id]=top(x,z);if(!WILDG.has(id)||y<5||Math.abs(y-y0)>5)continue;const bb=i>1&&R()<.3;put(t,ox+x+.5,y+1.05,oz+z+.5,bb?.55:Math.round((.85+R()*.35)*100)/100,co,bb?1:0);}}}
    // a shoal in the water
    if(id0===9&&R()<.3){let d=0;while(y0-d>2&&get(x0,y0-d,z0)===9)d++;if(d>3){const co=R()*COATS.length|0;for(let i=0;i<3+(R()*4|0);i++)put('ribbonfin',ox+x0+R(),y0-1-R()*Math.min(6,d-2),oz+z0+R(),.8+R()*.8,co);}}
    // something small in the caves
    if(R()<.3)for(let t=0;t<10;t++){const x=1+(R()*14|0),z=1+(R()*14|0);let y=11+(R()*26|0);if(get(x,y,z)!==0)continue;while(y>5&&get(x,y-1,z)===0)y--;const f=get(x,y-1,z);if(!f||f===9||f===10||!D.B[f].solid||get(x,y+1,z)!==0)continue;put('lampsnail',ox+x+.5,y+.05,oz+z+.5,.7+R()*.8,R()<.4?R()*COATS.length|0:0);if(R()<.4)put('lampsnail',ox+x+.5,y+.05,oz+z+.5,.5,0,1);break;}
    if(G.opt.v>=3){const inn=(x,z)=>Math.floor(x)>>4===c.x&&Math.floor(z)>>4===c.z;
      for(const s of G.near('delve',ox+8,oz+8,50))for(const q of G.delve(s).guards)if(inn(q.x,q.z)&&!again)put(q.t,q.x,q.y,q.z,q.sc||1,0,0,1);
      for(const s of G.near('hamlet',ox+8,oz+8,60))for(const q of G.village(s).pens)if(inn(q.x,q.z)){const co=s.q(q.x&31)*COATS.length|0;for(let i=0;i<3;i++)put(q.t,q.x+.5+(i-1)*.9,s.y+1.05,q.z+.5+(i%2)*.8,i===2?.55:.95,co,i===2?1:0);}
      if(!again)for(const s of G.near('wild',ox+8,oz+8,14))if(inn(s.x,s.z)&&G.siteKind(s)==='temple')put('cragback',s.x+.5,s.y+1.1,s.z-1.5,1,0,0,1);}
    return L;},
  // people and discoveries
  placesTick(){const W=this.world,G=W.gen,p=this.p,E=this.ents;if(this.under||G.opt.v<3)return;const at=(s,r)=>Math.hypot(s.x-p.p[0],s.z-p.p[2])<r;
    const found=(s,k,n,say)=>{const m=this.marks.find(m=>m.key===s.key);if(m&&!m.far)return;if(m){m.far=0;m.n=n;}else this.marks.push({k,key:s.key,n,x:s.x,y:s.y,z:s.z,d:0});this.toast(say);this.xp(10);this.event('place_'+k);};
    for(const s of G.near('delve',p.p[0],p.p[2],40))if(at(s,34))found(s,'delve',DELVN[s.q(40)*DELVN.length|0]+(G.delve(s).mine?' Diggings':' Delve'),G.delve(s).mine?'Old diggings. The stair in the hut goes down to them.':'A delve. The stair in the hut goes down two floors.');
    for(const s of G.near('wild',p.p[0],p.p[2],30))if(at(s,20))found(s,'wild',SITEN[G.siteKind(s)],'You found: '+SITEN[G.siteKind(s)]);
    for(const s of G.near('barge',p.p[0],p.p[2],30))if(at(s,16))found(s,'wild','Sunken barge','Something is lying on the sea floor here');
    for(const s of G.near('hamlet',p.p[0],p.p[2],90)){if(!at(s,s.rad+30))continue;const V=G.village(s);if(at(s,s.rad+8))found(s,'hamlet',LNAMES[s.q(40)*16|0]+["'s Rest","'s Hollow",' Market'][s.size],'You found '+LNAMES[s.q(40)*16|0]+["'s Rest, a hamlet","'s Hollow, a village",' Market, a town'][s.size]);
      for(const h of V.homes){const key=s.key+':'+h.i;if(!W.ready(h.x,h.z)||E.list.some(e=>e.key===key)||!this.folkHere(s,key))continue;E.add('lumkin',[h.x+.5,s.y+1.1,h.z+.5],{key,job:h.job,name:LNAMES[(s.q(50+h.i)*16)|0],home:[h.x+.5,s.y+1,h.z+.5]});}}
    if(this.diff.peace||this.mode==='create')return;
    for(const s of G.near('delve',p.p[0],p.p[2],50))for(const[x,y,z]of G.delve(s).nests)if(Math.abs(p.p[1]-y)<4&&Math.hypot(p.p[0]-x,p.p[2]-z)<11&&W.get(x,y,z)===113&&Math.random()<.22&&E.near([x,y,z],10,e=>e.s.bad).length<4){E.add(Math.random()<.7?'hushling':'fizzpod',[x+.5,y+1.1,z+1.5],{agro:9});E.puff([x+.5,y+1,z+.5],16,'#ff2f6f',{em:1.4});}},
  // an old chart points at the nearest place you have not seen
  readChart(){const G=this.world.gen,p=this.p;if(this.under){this.toast('The chart shows nothing down here');return false;}const K=G.opt.v>=4?['delve','sink','wild','hamlet','barge']:G.opt.v>=3?['delve','wild','hamlet','barge']:['hamlet','ruin'].concat(G.opt.v>=2?['keep']:[]);let b=null,bd=1e9;for(const k of K)for(const s of G.near(k,p.p[0],p.p[2],700)){if(this.marks.some(m=>m.key===s.key))continue;const d=Math.hypot(s.x-p.p[0],s.z-p.p[2])*(k==='delve'?.7:1);if(d<bd){bd=d;b=[k,s];}}if(!b){this.toast('You have already seen everything on this chart');return false;}const[k,s]=b;this.marks.push({k:k==='barge'||k==='sink'?'wild':k,key:s.key,n:'On an old chart',x:s.x,y:s.y,z:s.z,d:0,...(k==='ruin'?{}:{far:1})});this.toast('The chart shows a place '+Math.round(Math.hypot(s.x-p.p[0],s.z-p.p[2]))+' blocks away. It is on your map.','teal');this.sfx('quest');return true;}
});
const DELVN=['Hollowdeep','Emberfold','Longstair','Quietstone','Ninelamp','Coldwell','Tallow','Undermoss','Greywick','Oldbell'],SITEN={temple:'Sand temple',camp:'Traveller’s camp',lodge:'Winter lodge',stones:'Singing stones',forge:'Cinder forge',stilts:'Stilt house',treehouse:'Tree house',tower:'Broken tower',farm:'Lost farm'};
{const b0=Game.prototype.bus;Game.prototype.bus=function(k,...a){if(k==='load')this.wakeLand(a[0]);else if(k==='unload'){if(a[0].b)this.restLand(a[0]);}return b0.call(this,k,...a);};
 const sp=Game.prototype.spawnTick;Game.prototype.spawnBase=sp;Game.prototype.spawnTick=function(){if(!this.noSpawn||this.world.gen.opt.v>=3)this.placesTick();
   // anything that wandered into land that is asleep joins it
   for(const e of this.ents.list)if(e.eco&&!e.dead&&!e.ridden){const x=Math.floor(e.p[0])>>4,z=Math.floor(e.p[2])>>4,c=this.world.chunk(x,z);if(!c||!c.b){const k=this.ek(x,z),r=this.eco.get(k);if(r){r[1]=[...r[1],this.packLife(e)];e.dead=true;}}if(e.tame){e.eco=0;e.keep=true;}}
   return sp.call(this);};
 const sd=World.prototype.setDim;World.prototype.setDim=function(d){for(const c of this.chunks.values())if(c.b)this.bus('unload',c);return sd.call(this,d);};
 // creatures you keep wait for you when you travel between lands
 const gt=Game.prototype.goTo;Game.prototype.goTo=function(pos,dim){const from=this.world.dim;let back=null;if(dim!==from){this.away[from]=this.ents.list.filter(e=>keptE(e)&&!e.s.pet).map(packE);back=this.away[dim]||[];delete this.away[dim];}const r=gt.call(this,pos,dim);if(back)for(const e of back)this.ents.add(e.type,e.p,{...e.o,hp:e.hp});return r;};
 const us=Game.prototype.use;Game.prototype.use=function(){const s=this.p.held();if(s&&D.I[s.id].chart&&!(this.te&&this.te.s.npc)&&!this.p.ride){this.p.useCd=.4;if(this.readChart())this.spend();return;}return us.call(this);};}
Object.assign(LOOT,{4:[[54,3,8],[256,3,8],[264,1,4],[361,6,14],[283,1,3],[300,1,2],[260,2,6],[405,1,1]],5:[[264,3,8],[265,2,6],[361,8,20],[303,1,2],[300,1,3],[260,4,10],[266,1,3],[405,1,1],[261,1,2]],7:[[275,2,6],[264,1,4],[283,2,5],[291,2,6],[361,4,12],[405,1,1],[280,2,5]],8:[[266,4,9],[261,3,8],[263,1,2],[367,1,2],[382,1,1],[383,1,1],[380,1,1],[362,1,1],[303,2,3],[364,1,1]]});
