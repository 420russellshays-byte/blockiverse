// The same animals for friends who are close together. In each group one player (the world's owner if they are there) looks after
// the creatures; the others sleep their own copies, show that player's, and send what they do to them. Apart, everyone has their own again.
// Pets, mounts and vehicles always stay their owner's, and are shown to others.
'use strict';
const MOBK=new Set(['mob','hit','kill','hurt','take','give','back','mshot','train','ttake','tgive','tback','tsave','vil','vgift','vgrow','folk','horn']);
const Mob={n:0,uid:Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>'abcdefghijklmnopqrstuvwxyz0123456789'[v%36]).join(''),lead:null,near:[],hits:new Map(),
  get g(){return window.G;},
  reset(){const g=this.g;Joint.reset(g);this.n=0;this.near=[];if(this.lead)this.stop();this.lead=null;if(g&&g.ents)g.ents.list=g.ents.list.filter(e=>!e.gh);this.hits.clear();},
  pres(g){const h=g.p.held();return{u:this.uid,hs:Net.host?1:0,fo:this.lead?this.lead.uid:0,hi:h?h.id:0,sn:g.p.sneak?1:0,al:g.p.alive&&g.mode!=='create'&&!g.p.ghost?1:0};},
  read(o,s){if(!o.uid&&typeof s.u==='string'&&/^[a-z0-9]{8}$/.test(s.u))o.uid=s.u;o.hs=s.hs===1;o.fo=typeof s.fo==='string'?s.fo:0;o.hi=Number.isInteger(s.hi)&&D.I[s.hi]?s.hi:0;o.sn=s.sn===1;o.al=s.al===1;},
  rank(o){return(o.hs?'0':'1')+o.uid;},
  send(d){if(Net.on)Net.room.emit('world',d).catch(()=>{});},
  dist(p){let b=1e9;for(const o of this.near)b=Math.min(b,Math.hypot(o.p[0]-p[0],o.p[1]-p[1],o.p[2]-p[2]));return b;},
  mine:e=>(e.tame||e.s.pet||e.s.veh||e.made||e.keep||e.loan)&&!e.cars&&!e.s.boss&&!e.wave&&!e.gh&&!e.dead,
  land:e=>e.s.hp&&!e.tame&&!e.s.pet&&!e.made&&!e.keep&&!e.loan&&!e.s.boss&&!e.wave&&!e.gh&&!e.dead,
  tick(g){if(!Net.on||g.menu||g.hold){if(this.n||this.lead)this.reset();return;}const t=performance.now(),slow=!Net.room.emitTo;
    if(t-(this.ct||0)>400){this.ct=t;this.choose(g,t);}
    Joint.tick(g,t);if(t-(this.mt||0)>(slow?340:150)){this.mt=t;Joint.tell(g);this.tell(g,slow?28:60);}},
  choose(g,t){const P=[...g.peers.entries()].filter(([,o])=>o.uid&&o.dim===g.world.dim&&o.uid!==this.uid),me=(Net.host?'0':'1')+this.uid,d=o=>Math.hypot(o.p[0]-g.p.p[0],o.p[2]-g.p.p[2]);
    const L=this.lead;if(L){const o=g.peers.get(L.peer);if(!o||o.dim!==g.world.dim||o.fo||d(o)>54||t-L.seen>4000)this.stop();}
    if(!this.lead&&t-(this.off||-1e9)>1500){const c=P.filter(([,o])=>!o.fo&&this.rank(o)<me&&d(o)<36).sort((a,b)=>this.rank(a[1])<this.rank(b[1])?-1:1)[0];if(c)this.start(c[0],c[1],t);}
    this.near=this.lead?[]:P.filter(([,o])=>o.fo===this.uid).map(([k,o])=>o);this.n=this.near.length;
    for(const e of g.ents.list)if(e.gh&&t-e.gt>2500)e.dead=true;
    // animals borrowed to feed or shear go back to the land afterwards
    for(const e of g.ents.list)if(!e.gh&&!e.dead&&!e.tame&&!e.made&&!e.ridden&&(e.loan?g.clock-e.loan>25&&!(e.love>0):this.lead&&e.baby&&e.keep&&!e.name)){if(this.lead){this.send({k:'back',to:this.lead.uid,e:g.packLife(e),brd:Math.max(0,(e.brd||0)-e.age),sh:Math.max(0,(e.sheared||0)-e.age)});e.dead=true;}else{e.loan=0;e.keep=false;e.eco=1;}}
    if(this.lead)for(const e of g.ents.list)if(this.land(e))e.dead=true;},
  start(peer,o,t){const g=this.g;for(const c of g.world.chunks.values())if(c.b)g.restLand(c);this.lead={peer,uid:o.uid,seen:t};g.ents.list=g.ents.list.filter(e=>!this.land(e));},
  stop(){const g=this.g,p=this.lead.peer;this.lead=null;this.off=performance.now();if(!g||g.menu)return;g.ents.list=g.ents.list.filter(e=>!(e.gh&&e.own===p&&!e.theirs));for(const c of g.world.chunks.values())if(c.b)g.wakeLand(c);},
  // everything others nearby should see, in one message: [id,kind,x,y,z,facing,health,flags,size,coat,name,job,home key]
  tell(g,cap){const all=[...g.peers.values()].filter(o=>o.uid&&o.dim===g.world.dim),L=[];if(!all.length)return;
    const far=(p,A)=>Math.min(...A.map(o=>Math.hypot(o.p[0]-p[0],o.p[2]-p[2])));
    for(const e of g.ents.list){const m=this.mine(e);if(!m&&!(this.n&&this.land(e)))continue;const q=far(e.p,m?all:this.near);if(q<(m?70:58))L.push([q,e,m]);}
    if(!L.length&&!this.n&&!this.told)return;this.told=L.length>0;L.sort((a,b)=>a[0]-b[0]);const r=v=>Math.round(v*50)/50;
    this.send({k:'mob',d:g.world.dim,m:L.slice(0,cap).map(([,e,m])=>{const a=[e.id,e.type,r(e.p[0]),r(e.p[1]),r(e.p[2]),Math.round(e.yaw*50)/50,Math.round(e.hp*10)/10,(m?1:0)|(e.baby?2:0)|(e.wind>0?4:0)|(e.ridden?8:0)|(e.sneak?16:0),Math.round(e.scale*100)/100,Math.max(0,COATS.indexOf(e.dye||null))];if(e.name||e.s.npc)a.push(String(e.name||'').slice(0,18),e.job|0,e.s.npc&&e.key?String(e.key):'');return a;})});},
  got(from,d){const g=this.g;if(!g||g.menu||!Net.on)return;const o=g.peers.get(from);if(!o||!o.uid)return;if(d.to!==undefined&&d.to!==this.uid)return;const fin=Number.isFinite,t=performance.now(),lead=this.lead&&this.lead.peer===from,foll=this.near.includes(o);if(Joint[d.k]){Joint[d.k](g,o,from,d);return;}
    if(d.k==='mob'){if(d.d!==g.world.dim||!Array.isArray(d.m))return;if(lead)this.lead.seen=t;const have=new Map();for(const e of g.ents.list)if(e.gh&&!e.cars&&e.own===from)have.set(e.rid,e);
      for(const a of d.m.slice(0,80)){if(!Array.isArray(a)||!a.slice(2,10).every(fin)||!Number.isInteger(a[0]))continue;const s=SPEC[a[1]],f=a[7]|0,th=!!(f&1);if(!s||s.boss||a[1]==='train'||!th&&!lead||Math.hypot(a[2]-o.p[0],a[4]-o.p[2])>140)continue;let e=have.get(a[0]);if(e&&e.type!==a[1])e=null;
        if(!e){e=g.ents.add(a[1],[a[2],a[3],a[4]],{gh:1,own:from,rid:a[0],yaw:a[5]});if(typeof a[10]==='string'&&a[10])e.name=a[10].slice(0,18);if(s.npc){e.job=Math.max(0,Math.min(13,a[11]|0));e.home=e.p.slice();if(typeof a[12]==='string'&&a[12].length<60)e.key=a[12];}}have.delete(a[0]);
        if(a[6]<e.hp-.05&&!(e.inv>0))e.flash=1;e.gt=t;e.to=[a[2],a[3],a[4]];e.ty=a[5];e.hp=Math.max(.1,Math.min(e.max,a[6]));e.theirs=th;e.baby=!!(f&2);e.wind=f&4?.3:0;e.gr=!!(f&8);e.scale=Math.max(.2,Math.min(4,a[8]));const c=COATS[a[9]|0];if(c)e.dye=c;}
      for(const e of have.values())e.dead=true;return;}
    const mineId=()=>g.ents.list.find(e=>e.id===d.id&&!e.gh&&!e.dead);
    if(d.k==='hit'&&foll){const e=mineId();if(!e||!this.land(e)||!fin(d.n)||d.n<=0)return;const p=Array.isArray(d.p)&&d.p.length===3&&d.p.every(fin)?d.p:o.p;if(Math.hypot(e.p[0]-o.p[0],e.p[2]-o.p[2])>70)return;e.inv=0;this.by={o,t};e.lh=this.by;g.ents.hurt(e,Math.min(80,d.n),p,Math.max(0,Math.min(16,+d.kb||6)),!!d.c);if(e.s.bad&&!e.dead){e.agro=12;e.st='chase';e.tt=1.5;}this.by=null;return;}
    if(d.k==='kill'&&lead){const h=this.hits.get(d.id);this.hits.delete(d.id);if(!h||t-h.t>9000||h.type!==d.y||!SPEC[d.y])return;const e=g.ents.add(d.y,h.e.p.slice(),{baby:!!h.e.baby,scale:h.e.scale});h.e.dead=true;g.ents.kill(e);return;}
    if(d.k==='hurt'&&lead){if(!fin(d.n)||typeof d.by!=='string')return;g.hurt(Math.max(0,Math.min(25,d.n)),d.by.slice(0,30),Array.isArray(d.p)&&d.p.every(fin)?d.p:null,Math.max(0,Math.min(12,+d.kb||0)));return;}
    if(d.k==='mshot'&&lead){if(!['bolt','spit'].includes(d.y)||![d.p,d.v].every(a=>Array.isArray(a)&&a.length===3&&a.every(fin))||Math.hypot(...d.v)>40)return;g.ents.shoot(d.y,d.p,d.v,{dmg:Math.max(0,Math.min(15,+d.n||0)),foe:1,gh2:1});return;}
    if(d.k==='take'&&foll){const e=mineId();if(!e||!this.land(e)||e.s.bad||e.s.npc||e.ridden||Math.hypot(e.p[0]-o.p[0],e.p[2]-o.p[2])>9)return;e.dead=true;this.send({k:'give',to:o.uid,id:e.id,e:g.packLife(e),brd:Math.max(0,(e.brd||0)-e.age),sh:Math.max(0,(e.sheared||0)-e.age)});return;}
    if(d.k==='give'&&lead){const w=this.want;this.want=null;if(!w||w.id!==d.id||t-w.t>3000)return;const e=this.unpack(d);if(!e)return;e.loan=g.clock;e.keep=true;for(const q of g.ents.list)if(q.gh&&q.own===from&&q.rid===d.id)q.dead=true;const h=g.p.held();if(!h||h.id!==w.item)return;e.d=Math.hypot(e.p[0]-g.p.p[0],e.p[2]-g.p.p[2]);const te=g.te;g.te=e;try{g.use();}finally{g.te=te;}return;}
    if(d.k==='back'&&foll){const e=this.unpack(d);if(e){e.eco=1;g.world.dirtySave=true;}}},
  unpack(d){const g=this.g,q=d.e;if(!Array.isArray(q)||!SPEC[q[0]]||SPEC[q[0]].bad||SPEC[q[0]].boss||SPEC[q[0]].npc||SPEC[q[0]].veh||SPEC[q[0]].pet||![q[1],q[2],q[3],q[4],q[5]].every(Number.isFinite)||Math.hypot(q[1]-g.p.p[0],q[3]-g.p.p[2])>90)return null;const n=g.ents.list.length;g.addLife([q[0],q[1],q[2],q[3],Math.max(.1,Math.min(SPEC[q[0]].hp,q[4])),Math.max(.2,Math.min(2.5,q[5])),q[6]|0,q[7]?1:0,0]);const e=g.ents.list[n];if(!e)return null;e.eco=0;e.brd=Math.max(0,Math.min(200,+d.brd||0));e.sheared=Math.max(0,Math.min(200,+d.sh||0));return e;},
  // glide towards where its keeper says it is
  step(e,dt){if(e.cars){Joint.glide(e,dt);return;}e.flash=Math.max(0,e.flash-dt*5);e.inv=Math.max(0,(e.inv||0)-dt);const k=1-Math.exp(-dt*10),x=e.to[0]-e.p[0],y=e.to[1]-e.p[1],z=e.to[2]-e.p[2];if(Math.hypot(x,y,z)>9){e.p=e.to.slice();return;}e.p[0]+=x*k;e.p[1]+=y*k;e.p[2]+=z*k;const v=Math.hypot(x,z)*k/Math.max(dt,.001);e.spd=(e.spd||0)+(v-(e.spd||0))*.2;if(e.spd<.08)e.spd=0;e.walk+=e.spd*dt*(e.s.hop?1:4.2/Math.max(.5,e.h));e.yaw+=Math.atan2(Math.sin(e.ty-e.yaw),Math.cos(e.ty-e.yaw))*k;e.ground=true;}
};
window.Mob=Mob;
{const t0=Net.tick;Net.tick=function(g){t0.call(this,g);Mob.tick(g);};const l0=Net.leave;Net.leave=function(){l0.call(this);Mob.reset();};
 const E=Ents.prototype,h0=E.hurt;E.hurt=function(e,dmg,from,kb=6,crit){if(!e.gh){if(!Mob.by)e.lh=null;return h0.call(this,e,dmg,from,kb,crit);}if(e.theirs||e.dead||e.inv>0||e.s.npc||e.s.veh||e.s.pet)return false;e.inv=.18;e.flash=1;const n=dmg*(1-(e.s.armor||0));this.g.float(e.p[0],e.p[1]+e.h,e.p[2],Math.round(n*10)/10,crit?'#ffd66b':'#fff');this.g.sfx('hit',e.p);this.puff([e.p[0],e.p[1]+e.h*.6,e.p[2]],crit?14:6,crit?'#ffd66b':'#ffffff',{em:crit?1.5:.2,s:4});Mob.hits.set(e.rid,{t:performance.now(),type:e.type,e});Mob.send({k:'hit',to:Mob.lead&&Mob.lead.uid,id:e.rid,n:dmg,p:from?from.map(v=>Math.round(v*10)/10):null,kb,c:crit?1:0});return true;};
 // whoever struck the last blow gets what it leaves behind
 const k0=E.kill;E.kill=function(e,quiet){if(e.gh){return;}if(e.s.big&&!quiet&&!e.dead){for(const o of Mob.near)Mob.send({k:'kill',to:o.uid,id:e.id,y:e.type});return k0.call(this,e);}if(!e.dead&&!quiet&&e.lh&&performance.now()-e.lh.t<8000){e.dead=true;this.puff([e.p[0],e.p[1]+e.h*.5,e.p[2]],22,e.s.bad?'#8a5bd6':'#fff1e2',{s:4.5,z:.1,l:1});this.g.sfx(e.s.bad?'pop':'cry',e.p,e.s.snd);Mob.send({k:'kill',to:e.lh.o.uid,id:e.id,y:e.type});return;}return k0.call(this,e,quiet);};
 // creatures notice whichever player is closest, not just the one looking after them
 const a0=E.ai;E.ai=function(e,dt,dx,dy,dz,d){if(!Mob.n||e.tame||e.made||e.keep||e.wave||e.s.boss||e.s.pet)return a0.call(this,e,dt,dx,dy,dz,d);const g=this.g,me=g.p;let b=null,bd=Math.hypot(d,dy);if(e.s.bad&&!(me.alive&&g.mode!=='create'&&!me.ghost))bd=1e9;for(const o of Mob.near){if(e.s.bad&&!o.al)continue;const q=Math.hypot(o.p[0]-e.p[0],o.p[1]-e.p[1],o.p[2]-e.p[2]);if(q<bd-.5){bd=q;b=o;}}if(!b){e.d=Math.hypot(d,dy);return a0.call(this,e,dt,dx,dy,dz,d);}
   const X=b.p[0]-e.p[0],Y=b.p[1]-e.p[1],Z=b.p[2]-e.p[2],mode=g.mode;e.d=bd;if(e.sw!==undefined||e.s.swap)e.sw=9;g.p={p:b.p.slice(),pp:b.p,v:[0,0,0],yaw:0,pitch:0,alive:b.al||!e.s.bad,ghost:false,sneak:b.sn,guard:false,ride:null,buffs:{},held:()=>b.hi?{id:b.hi,n:1}:null};g.mode=b.al?'survive':'create';
   g.hurt=(n,by,from,kb)=>{Mob.send({k:'hurt',to:b.uid,n,by:String(by||''),p:from?from.map(v=>Math.round(v*10)/10):null,kb:kb||0});};const far=g.p;for(const k of['sfx','shake'])g[k]=(...a)=>{g.p=me;try{return Game.prototype[k].apply(g,a);}finally{g.p=far;}};try{return a0.call(this,e,dt,X,Y,Z,Math.hypot(X,Z));}finally{g.p=me;g.mode=mode;delete g.hurt;delete g.sfx;delete g.shake;}};
 const s0=E.shoot;E.shoot=function(kind,p,v,o={}){if(o.foe&&!o.gh2&&Mob.n&&!o.flat)Mob.send({k:'mshot',y:kind,p:p.map(q=>Math.round(q*100)/100),v:v.map(q=>Math.round(q*100)/100),n:o.dmg||0});return s0.call(this,kind,p,v,o);};
 const P=Game.prototype,w0=P.wakeLand;P.wakeLand=function(c){if(Mob.lead)return;return w0.call(this,c);};const r0=P.restLand;P.restLand=function(c){if(Mob.lead)return;return r0.call(this,c);};const pk0=P.packEco;P.packEco=function(){return Mob.lead?[...this.eco].slice(-5000):pk0.call(this);};
 // other people's pets and rides are theirs; their animals can be fed once their keeper hands them over
 const am=P.aim;P.aim=function(){am.call(this);if(this.te&&this.te.gh&&!this.te.cars&&(this.te.theirs||this.te.gr))this.te=null;};
 const u0=P.use;P.use=function(){const e=this.te,h=this.p.held();if(e&&e.gh&&e.cars&&!this.p.ride){Joint.useTrain(this,e);return;}if(e&&e.gh&&!e.s.npc&&!e.s.bad&&!this.p.ride){const I=h&&D.I[h.id];if(h&&(h.id===e.s.food||e.type==='puffalo'&&I.tool==='blade')){this.p.useCd=.4;if(Mob.lead){Mob.want={id:e.rid,t:performance.now(),item:h.id};Mob.send({k:'take',to:Mob.lead.uid,id:e.rid});}return;}const te=this.te;this.te=null;try{return u0.call(this);}finally{this.te=te;}}return u0.call(this);};
 // night creatures also come for the friends this player is looking after
 const sp=P.spawnTick;P.spawnTick=function(){const r=sp.call(this);if(Mob.n&&!this.under&&!this.diff.peace){Mob.turn=(Mob.turn||0)+1;const o=Mob.near[Mob.turn%Mob.near.length];if(Math.hypot(o.p[0]-this.p.p[0],o.p[2]-this.p.p[2])>18){const p=this.p.p;const q=[this.seenB,this.lastB];this.p.p=o.p.slice();this.seenB=[0,1,2,3,4,5,6,7,8,9,10,11,12,13];const ui=UI.place;UI.place=()=>{};try{this.spawnBase();}finally{this.p.p=p;[this.seenB,this.lastB]=q;UI.place=ui;}}}return r;};
}
