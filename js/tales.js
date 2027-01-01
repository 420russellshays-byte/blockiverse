// More for villages to ask, nights when they need you, and a reason to go back to the deep.
'use strict';
const BEASTS=[['hushbrute','Old Grumble',2.1],['hushbrute','Doorbreaker',2.4],['cragback','Anvilback',4.5],['mirrormask','The Pale Lady',5],['shardling','Needlefoot',6]];
Object.assign(Game.prototype,{
  askMore(V,e,q,b){const G=this.world.gen,t=q(21);
    if(t<.2){const S=G.near('hamlet',V.x,V.z,900).filter(s=>s.key!==V.key).sort((a,c)=>Math.hypot(a.x-V.x,a.z-V.z)-Math.hypot(c.x-V.x,c.z-V.z)),s=S[q(22)*Math.min(3,S.length)|0];if(s){const n=LNAMES[s.q(40)*16|0],to=n+(G.opt.v>=3?["'s Rest","'s Hollow",' Market'][s.size]:"'s Rest"),d=Math.round(Math.hypot(s.x-V.x,s.z-V.z)/10)*10;return{...b,type:'post',n:1,to,key:s.key,x:s.x,y:s.y,z:s.z,rew:8+Math.min(20,d/40|0),gift:q(23)<.5?[405,1]:[301,1],txt:'Take a letter to anyone in '+to+', about '+d+' blocks away.'};}}
    if(t<.36){const n=6+(q(22)*5|0);return{...b,type:'light',n,rew:7,gift:[53,4],txt:'Set '+n+' lights around the village. The dark keeps creeping closer.'};}
    if(t<.56&&!this.diff.peace){const B=BEASTS[q(24)*BEASTS.length|0],a=q(25)*6.28,r=70+q(26)*50;return{...b,type:'hunt',n:1,beast:B[1],b:BEASTS.indexOf(B),x:Math.round(V.x+Math.cos(a)*r),z:Math.round(V.z+Math.sin(a)*r),rew:16,gift:[[261,2],[266,3],[263,1]][q(27)*3|0],txt:B[1]+' has been seen near here. Find it and end it.'};}
    return null;},
  // the beast a hunt is after waits where it was seen
  huntTick(){if(this.under)return;for(const r of this.reqs){if(r.type!=='hunt'||r.have)continue;const d=Math.hypot(r.x-this.p.p[0],r.z-this.p.p[2]);if(d>46||!this.world.ready(r.x,r.z)||this.ents.list.some(e=>e.hunt===r.id&&!e.dead))continue;const y=this.world.ground(r.x,r.z,88);if(y<3)continue;const B=BEASTS[r.b]||BEASTS[0],hp=SPEC[B[0]].hp*(1+B[2]*.5);this.ents.add(B[0],[r.x+.5,y+.1,r.z+.5],{hunt:r.id,...(Mob.lead?{keep:true}:{}),name:B[1],hp,max:hp,scale:1.3,s:{...SPEC[B[0]],n:B[1],sun:0,xp:SPEC[B[0]].xp+30}});this.toast(B[1]+' is close','gold');this.sfx('boss');}},
  // open ground about r blocks off, near the player's own height
  raidSpot(o,r){const W=this.world;let b=null,m=99;for(let k=0;k<24;k++){const a=Math.random()*6.28,d=r+Math.random()*4,x=Math.floor(o[0]+Math.cos(a)*d),z=Math.floor(o[2]+Math.sin(a)*d);if(!W.ready(x,z))continue;const y=W.ground(x,z,Math.floor(o[1]+7)),h=Math.abs(y-o[1]);if(y<3||h>7||D.B[W.get(x,y,z)]?.solid||D.B[W.get(x,y+1,z)]?.solid||D.B[W.get(x,y,z)]?.fluid)continue;if(h<m){m=h;b=[x+.5,y+.1,z+.5];}if(h<2)break;}return b;},
  // ---- the night the Hush comes for a village ----
  raidTick(){const R=this.raid,p=this.p,W=this.world,E=this.ents;
    if(!R){if(this.diff.peace||this.mode==='create'||this.under||Net.guest&&Mob.lead||!(this.day<.12)||this.dayN<this.raidDay||!p.alive)return;const s=W.gen.near('hamlet',p.p[0],p.p[2],60).find(s=>Math.hypot(s.x-p.p[0],s.z-p.p[2])<s.rad+14&&this.repLv(s.key)>=1&&this.marks.some(m=>m.key===s.key));if(!s)return;if(Math.random()>.02)return;const lv=this.repLv(s.key),n=7+lv*3;this.raidDay=this.dayN+4;this.raid={key:s.key,x:s.x,y:s.y,z:s.z,r:s.rad,q:n,n,t:2,id:this.dayN+s.key};const m=this.marks.find(m=>m.key===s.key);this.raid.nm=m?m.n:'The village';this.toast('The Hush is coming for '+this.raid.nm+'. Stand with them!','gold');this.sfx('boss');UI.place('Night raid',this.raid.nm);return;}
    if(Math.hypot(p.p[0]-R.x,p.p[2]-R.z)>R.r+60||!p.alive){this.toast(R.nm+' faced the night alone.');this.raid=null;for(const e of E.list)if(e.raid===R.id)e.dead=true;return;}
    const live=E.list.filter(e=>e.raid===R.id&&!e.dead);R.left=R.q+live.length;R.t--;
    if(R.q&&R.t<=0&&live.length<5){R.t=3;const q=this.raidSpot(p.p,22);if(q){const i=R.n-R.q,t=i===R.n-1?'hushbrute':['hushling','hushling','fizzpod','hushling','cragback'][i%5];E.add(t,q,{raid:R.id,agro:99,s:{...SPEC[t],sun:0}});R.q--;}}
    // one that gets nowhere slips through the dark and comes out closer, so no raid hangs on a wall
    for(const e of live){e.agro=99;if(e.near===undefined||e.d<e.near-.8){e.near=e.d;e.stall=0;}else if(e.d>3.5&&++e.stall>3){const q=this.raidSpot(p.p,e.slip?6:13);e.stall=0;e.slip=1;if(q){e.p=q;if(e.pp)e.pp=q.slice();e.v=[0,0,0];e.near=Math.hypot(q[0]-p.p[0],q[2]-p.p[2]);this.sfx("pop",q);}}}
    // the dawn ends it
    if(this.day>.45){for(const e of live)e.dead=true;live.length=0;R.q=0;}
    if(!R.q&&!live.length){this.raid=null;this.toast(R.nm+' is safe. They will not forget it.','gold');this.sfx('level');this.addRep(R.key,3);this.vilOf(R).sup=Math.min(400,this.vilOf(R).sup+30);this.give(275,14+R.n);this.give(260,4);this.xp(40);this.event('raid');}}
});
{const P=Game.prototype;
 const l0=P.load;P.load=function(s){l0.call(this,s);this.raidDay=s.raidDay||0;};const c0=P.spawnTick;P.spawnTick=function(){c0.call(this);if(!this.raidDay)this.raidDay=Math.max(3,this.dayN+1);this.huntTick();this.raidTick();};
 const a0=P.askTake;P.askTake=function(r){a0.call(this,r);if(!this.reqs.includes(r))return;if((r.type==='post'||r.type==='hunt')&&!this.marks.some(m=>m.key===(r.type==='post'?r.key:r.id)))this.marks.push(r.type==='post'?{k:'hamlet',key:r.key,n:r.to,x:r.x,y:r.y,z:r.z,d:0,far:1}:{k:'wild',key:r.id,n:r.beast,x:r.x,y:SEA+4,z:r.z,d:0,far:1});if(r.type==='post')this.toast('The letter is in your care. '+r.to+' is on your map.','teal');};
 // handing a letter over, and lights counted where they are set
 const t0=UI.v_trade;UI.v_trade=function(a){const g=this.g,V=g.villageOf(a.e);if(V)for(const r of g.reqs)if(r.type==='post'&&!r.have&&r.key===V.key){r.have=1;this.dirty=true;g.sfx('quest');g.toast(a.e.name+' takes the letter and smiles. Go back and tell '+r.name+'.','teal');}t0.call(this,a);};
 const p0=P.putAt;P.putAt=function(x,y,z,id,m){const r=p0.call(this,x,y,z,id,m);if(r&&D.B[id].light)for(const q of this.reqs)if(q.type==='light'&&q.have<q.n){const s=this.world.gen.near('hamlet',x,z,90).find(s=>s.key===q.v);if(s&&Math.hypot(s.x-x,s.z-z)<s.rad+12){const S=q.at=q.at||[];if(S.some(c=>Math.hypot(c[0]-x,c[1]-z)<4))continue;S.push([x,z]);q.have++;UI.dirty=true;if(q.have===q.n)this.toast('That is bright enough. Go and tell '+q.name+'.','teal');}}return r;};
 const k0=Ents.prototype.kill;Ents.prototype.kill=function(e,q){const was=e.dead;k0.call(this,e,q);if(e.hunt&&!was&&e.dead&&!q){const g=this.g,r=g.reqs.find(r=>r.id===e.hunt);if(r){r.have=1;UI.dirty=true;g.marks=g.marks.filter(m=>m.key!==r.id);g.toast(r.beast+' will trouble no one now. Go and tell '+r.name+'.','gold');}}};
 const g0=P.askGive;P.askGive=function(r){const ok=g0.call(this,r);if(ok)this.marks=this.marks.filter(m=>m.key!==r.id);return ok;};const d0=UI.act;UI.act=function(a,b,e){if(a==='askdrop'){const r=this.g.reqs[+b.dataset.i];if(r)this.g.marks=this.g.marks.filter(m=>m.key!==r.id);}return d0.call(this,a,b,e);};
 // each time the Deepcoil is beaten it comes back a little stronger, and worth a little more
 const cc=P.callCoil;P.callCoil=function(at){const r=cc.call(this,at);if(r){const e=this.ents.list.find(e=>e.type==='deepcoil'&&!e.dead),n=Math.min(8,this.stats.coil||0);if(e&&n){e.max=e.hp=SPEC.deepcoil.hp*(1+n*.22);e.s={...SPEC.deepcoil,drop:[[411,6+n,9+n],[261,4+n,7+n],[266,n,n*2],...(n%3===0?[[413,1,1]]:[])]};this.toast('It remembers you. Strength '+(n+1)+'.','gold');}}return r;};
 const e0=P.event;P.event=function(k,a,n){if(k==='kill'&&a==='deepcoil')this.stats.coil=(this.stats.coil||0)+1;return e0.call(this,k,a,n);};
 FEATS.push(['raid','Night watch','Hold a village through 3 raids',3],['favour','Good neighbour','Do 15 favours',15],['coil','Deep friend','Beat the Deepcoil 3 times',3]);
 const h0=UI.hud;UI.hud=function(){h0.call(this);const R=this.g&&this.g.raid;if(R&&!this.g.menu&&$('#boss').hidden){$('#boss').hidden=false;$('#boss b').textContent='Defend '+R.nm;$('#boss u').style.width=(R.left===undefined?100:R.left/R.n*100)+'%';}};
}
