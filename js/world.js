// The live world: chunk streaming, edits, block updates, fluids, Spark circuits, growth and saving.
'use strict';
const ck=(x,z)=>(x+32768)*65536+z+32768, pk=(x,y,z)=>x+','+y+','+z;
const DIR6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], OUT=[[0,-1],[1,0],[0,1],[-1,0]];
class World{
  constructor(gfx,seed,opt,bus){Object.assign(this,{gfx,seed,opt,bus,dim:0,chunks:new Map(),edits:[new Map(),new Map()],data:[{},{}],seen:[new Set(),new Set()],epoch:0,rd:8,ver:1,sched:new Map(),tick:0,plates:new Set(),mach:new Map(),nets:new Map(),far:new Map(),farR:0,cut:0,stats:{gen:0,mesh:0}});
    this.gen=new Gen(seed,opt);this.pool=[];const n=Math.max(1,Math.min(matchMedia('(pointer:coarse)').matches?2:4,(navigator.hardwareConcurrency||4)-2));
    for(let i=0;i<n;i++){try{const w=new Worker(World.workerURL||'js/worker.js');const o={w,busy:0};w.onmessage=e=>{o.busy--;o.ok=true;this.done(e.data);};w.onerror=e=>{e.preventDefault&&e.preventDefault();console.warn('worker',e.message);this.pool=this.pool.filter(p=>p!==o);w.terminate();for(const c of this.chunks.values()){if(!c.b)c.req=0;c.meshing=0;}};w.postMessage({t:'init',seed,opt,mods:window.Mods?Mods.blocks:null});this.pool.push(o);}catch(e){console.warn('No background workers here',e);}}
    this.ring=[];}
  destroy(){this.pool.forEach(p=>p.w.terminate());this.pool=[];for(const c of this.chunks.values()){this.gfx.drop(c.solid);this.gfx.drop(c.trans);}this.chunks.clear();this.dead=true;}
  setDim(d){this.epoch++;for(const c of this.chunks.values()){this.gfx.drop(c.solid);this.gfx.drop(c.trans);}this.chunks.clear();this.dim=d;this.sched.clear();this.plates.clear();}
  chunk(x,z){return this.chunks.get(ck(x,z));}
  at(x,z){return this.chunks.get(ck(x>>4,z>>4));}
  get(x,y,z){if(y<0)return this.dim?0:16;if(y>=H)return 0;const c=this.at(x,z);return c&&c.b?c.b[y<<8|(z&15)<<4|x&15]:-1;}
  meta(x,y,z){if(y<0||y>=H)return 0;const c=this.at(x,z);return c&&c.b?c.m[y<<8|(z&15)<<4|x&15]:0;}
  light(x,y,z){x=Math.floor(x);y=Math.floor(y);z=Math.floor(z);if(y>=H)return[1,0,0,0];const c=this.at(x,z);if(y<0||!c||!c.light)return[this.dim?.6:.8,0,0,0];const l=c.light[y<<8|(z&15)<<4|x&15];return[(l&15)/15,(l>>4&15)/15,(l>>8&15)/15,(l>>12)/15];}
  biome(x,z){const c=this.at(x,z);return c&&c.biome?c.biome[(z&15)<<4|x&15]:2;}
  solidAt(x,y,z){const id=this.get(x,y,z);if(id<0)return true;const b=D.B[id];if(!b.solid)return false;if(id===94&&this.meta(x,y,z)&1)return false;return true;}
  // seaweed and coral stand in water, so the block they fill counts as wet
  wet(x,y,z){const q=this.get(x,y,z);return q===9||(q===115||q===114)&&y<=SEA;}
  ground(x,z,from=H-1){for(let y=from;y>0;y--)if(this.solidAt(x,y,z)&&!D.B[this.get(x,y,z)]?.leaf)return y+1;return -1;}
  ready(x,z,r=1){for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++){const c=this.chunk((x>>4)+i,(z>>4)+k);if(!c||!c.light)return false;}return true;}
  // ---- edits ----
  set(x,y,z,id,m=0,o={}){if(y<1||y>=H)return false;const c=this.at(x,z);if(!c||!c.b)return false;const i=y<<8|(z&15)<<4|x&15,old=c.b[i],om=c.m[i];if(old===id&&om===m)return false;c.b[i]=id;c.m[i]=m;
    const k=ck(c.x,c.z);let e=this.edits[this.dim].get(k);if(!e)this.edits[this.dim].set(k,e=new Map());e.set(i,id|m<<8);this.dirtySave=true;
    const lt=JSON.stringify(lightOf(id,m))!==JSON.stringify(lightOf(old,om)),op=OPQ[id]!==OPQ[old]||(D.B[id].build&&m!==om);const X=x&15,Z=z&15;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const dx=a<0?X:a>0?15-X:0,dz=b<0?Z:b>0?15-Z:0,d=Math.max(dx,dz);if(a===0&&b===0||d<=1||(lt&&dx+dz<14)||(op&&dx+dz<7)){const n=this.chunk(c.x+a,c.z+b);if(n){n.ver=++this.ver;n.hot=d<=1?2:1;}}}
    if(old!==id&&!o.keep)delete this.data[this.dim][pk(x,y,z)];
    if(!o.quiet)this.touch(x,y,z);if(!o.net)this.bus('edit',x,y,z,id,m);return true;}
  touch(x,y,z){this.later(x,y,z,1);for(const[a,b,c]of DIR6)this.later(x+a,y+b,z+c,1);}
  later(x,y,z,t){const id=this.get(x,y,z);if(id<=0)return;const b=D.B[id];if(b.shape!=='fluid'&&!(id>=90&&id<=99)&&!b.fall&&!b.plant&&!['wire','plate','toggle','ladder','sign','rail'].includes(b.shape)&&b.shape!=='box'&&b.shape!=='door')return;if(b.shape==='fluid')t=Math.max(t,id===9?4:14);const k=pk(x,y,z);const w=this.tick+t;let s=this.sched.get(w);if(!s)this.sched.set(w,s=new Map());if(!s.has(k))s.set(k,[x,y,z]);}
  // ---- streaming ----
  stream(px,pz,dir){const cx=Math.floor(px)>>4,cz=Math.floor(pz)>>4,R=this.rd;if(this.ringR!==R){this.ringR=R;this.ring=[];for(let x=-R-1;x<=R+1;x++)for(let z=-R-1;z<=R+1;z++)if(x*x+z*z<=(R+1.5)*(R+1.5))this.ring.push([x,z,x*x+z*z]);this.ring.sort((a,b)=>a[2]-b[2]);}
    this.cx=cx;this.cz=cz;const cap=Math.max(1,this.pool.length)*2;let fly=this.pool.reduce((s,p)=>s+p.busy,0);
    if(cx!==this.lx||cz!==this.lz){this.lx=cx;this.lz=cz;for(const[k,c]of this.chunks)if(Math.max(Math.abs(c.x-cx),Math.abs(c.z-cz))>R+3){this.gfx.drop(c.solid);this.gfx.drop(c.trans);this.chunks.delete(k);Cull.ver++;this.bus('unload',c);}}
    if(fly>=cap)return;
    // urgent: blocks the player just changed
    for(const c of this.chunks.values())if(c.hot===2&&c.light&&c.mver!==c.ver&&!c.meshing){if(this.sendMesh(c)&&++fly>=cap+2)return;}
    for(const[dx,dz,d]of this.ring){const x=cx+dx,z=cz+dz;let c=this.chunk(x,z);if(!c){c={x,z,ver:1,mver:0,d};this.chunks.set(ck(x,z),c);}c.d=d;
      if(!c.b){if(!c.req){c.req=1;this.job({t:'gen',x,z,d:this.dim,e:this.epoch});if(++fly>=cap)return;}}
      else if(d<=R*R+1&&c.mver!==c.ver&&!c.meshing){if(this.sendMesh(c)&&++fly>=cap)return;}}}
  sendMesh(c){const nb=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const n=this.chunk(c.x+b,c.z+a);if(!n||!n.b)return false;nb.push({b:n.b,m:n.m,biome:n.biome});}c.meshing=1;c.hot=0;this.job({t:'mesh',x:c.x,z:c.z,d:this.dim,e:this.epoch,v:c.ver,nb});return true;}
  job(j){if(!this.pool.length){if(j.t==='gen')this.done({...j,c:this.gen.chunk(j.x,j.z,j.d)});else this.done({...j,r:sortMesh(meshChunk(j.nb),j.nb)});return;}let p=this.pool[0];for(const q of this.pool)if(q.busy<p.busy)p=q;p.busy++;p.w.postMessage(j);}
  done(r){if(r.e!==this.epoch||this.dead)return;const c=this.chunk(r.x,r.z);if(!c)return;
    if(r.t==='gen'){c.b=r.c.b;c.m=r.c.m;c.biome=r.c.biome;const e=this.edits[this.dim].get(ck(c.x,c.z));if(e)for(const[i,v]of e){c.b[i]=v&255;c.m[i]=v>>8;}this.scan(c);this.spinDirty=true;this.stats.gen++;this.bus('load',c);}
    else{c.meshing=0;c.mver=r.v;this.gfx.drop(c.solid);this.gfx.drop(c.trans);c.solid=this.gfx.mesh(r.r.solid);if(c.solid)c.solid.seg=r.r.seg;c.con=r.r.con;c.sun=r.r.sun;Cull.ver++;c.trans=this.gfx.mesh(r.r.trans);c.light=r.r.light;c.top=r.r.top;this.stats.mesh++;}}
  // ---- block simulation, 20 times a second ----
  step(){this.tick++;const s=this.sched.get(this.tick);if(s){this.sched.delete(this.tick);let n=0;for(const[x,y,z]of s.values()){if(n++>600){this.later(x,y,z,1);continue;}this.update(x,y,z);}}}
  update(x,y,z){const id=this.get(x,y,z);if(id<=0)return;const b=D.B[id],m=this.meta(x,y,z),below=this.get(x,y-1,z);
    if(b.shape==='fluid')return this.flow(x,y,z,id,m);
    if(b.fall){const d=D.B[below];if(below===0||d&&(d.shape==='fluid'||d.plant)){this.set(x,y,z,0);this.bus('fall',x,y,z,id,m);}return;}
    if(b.plant||['wire','plate','toggle','sign','rail'].includes(b.shape)&&id!==99||id===54){if(id===109){const u=this.get(x,y+1,z);if(u!==109&&!D.B[u]?.solid){this.set(x,y,z,0);}return;}if(below>=0&&!D.B[below].solid&&!(id===115&&below===115)&&!(id===41)){this.bus('drop',x,y,z,b.drop);this.set(x,y,z,id===115||id===114?9:0);return;}}
    if(id>=90&&id<=99)this.spark(x,y,z,id,m);}
  flow(x,y,z,id,m){const lv=m&7,src=lv===0,step=id===9?1:2,dn=this.get(x,y-1,z),db=D.B[dn];const other=id===9?10:9;
    for(const[a,b,c]of DIR6)if(this.get(x+a,y+b,z+c)===other){const X=id===10?x:x+a,Y=id===10?y:y+b,Z=id===10?z:z+c;this.set(X,Y,Z,this.meta(X,Y,Z)&7?49:11);this.bus('fizz',X,Y,Z);if(id===10)return;}
    if(!src){let best=this.get(x,y+1,z)===id?0:9,n=0;for(const[a,,c]of[DIR6[0],DIR6[1],DIR6[4],DIR6[5]])if(this.get(x+a,y,z+c)===id){const q=this.meta(x+a,y,z+c)&7;if(q===0)n++;best=Math.min(best,q);}
      const solidUnder=db&&(db.solid||(dn===id&&!(this.meta(x,y-1,z)&7)));let want=this.get(x,y+1,z)===id?1:best+step;if(id===9&&n>1&&solidUnder)want=0;if(want>7){this.set(x,y,z,0);return;}if(want!==lv){this.set(x,y,z,id,want);return;}}
    const can=(X,Y,Z,l)=>{const q=this.get(X,Y,Z);if(q<0)return false;if(q===id)return(this.meta(X,Y,Z)&7)>l;const w=D.B[q];return q===0||(!w.solid&&w.shape!=='fluid'&&q!==116&&q!==62);};
    if(dn!==id&&can(x,y-1,z,1)){if(dn>0)this.bus('drop',x,y-1,z,db.drop);this.set(x,y-1,z,id,1);return;}if(dn===id&&!src)return;
    const nl=lv+step;if(nl<=7&&(src||dn!==id))for(const[a,,c]of[DIR6[0],DIR6[1],DIR6[4],DIR6[5]])if(can(x+a,y,z+c,nl)){const q=this.get(x+a,y,z+c);if(q>0&&q!==id)this.bus('drop',x+a,y,z+c,D.B[q].drop);this.set(x+a,y,z+c,id,nl);}}
  // ---- Spark circuits: a whole line lights up at once, at any length ----
  gives(x,y,z,tx,ty,tz){const id=this.get(x,y,z),m=this.meta(x,y,z);if(id===91||id===92||id===99)return!!(m&1);if(id===95||id===96){const o=OUT[(m>>3)&3];return!!(m&1)&&x+o[0]===tx&&z+o[1]===tz&&y===ty;}return false;}
  wireAt(x,y,z){return this.get(x,y,z)===90;}
  wireNbrs(x,y,z){const o=[];for(const[a,b,c]of DIR6)if(this.wireAt(x+a,y+b,z+c))o.push([x+a,y+b,z+c]);for(const[a,,c]of[DIR6[0],DIR6[1],DIR6[4],DIR6[5]])for(const s of[1,-1])if(this.wireAt(x+a,y+s,z+c))o.push([x+a,y+s,z+c]);return o;}
  powered(x,y,z,skip){for(const[a,b,c]of DIR6){const X=x+a,Y=y+b,Z=z+c;if(this.gives(X,Y,Z,x,y,z))return true;if(!skip&&this.get(X,Y,Z)===90&&this.meta(X,Y,Z)&1)return true;}return false;}
  net(x,y,z){const seen=new Map([[pk(x,y,z),[x,y,z]]]),q=[[x,y,z]];let on=false;while(q.length&&seen.size<4096){const p=q.pop();if(!on&&this.powered(...p,true))on=true;for(const n of this.wireNbrs(...p)){const k=pk(...n);if(!seen.has(k)){seen.set(k,n);q.push(n);}}}
    for(const p of seen.values()){if((this.meta(...p)&1)!==(on?1:0)){this.set(...p,90,on?1:0,{quiet:true});for(const[a,b,c]of DIR6){const id=this.get(p[0]+a,p[1]+b,p[2]+c);if(id>=91&&id<=99)this.later(p[0]+a,p[1]+b,p[2]+c,1);}}}}
  spark(x,y,z,id,m){
    if(id===90)return this.net(x,y,z);
    const flip=v=>{if((m&1)!==(v?1:0)){this.set(x,y,z,id,(m&~1)|(v?1:0));return true;}};
    if(id===93||id===94){if(flip(this.powered(x,y,z)))this.bus('click',x,y,z);if(id===94)for(const[a,b,c]of DIR6)if(this.get(x+a,y+b,z+c)===94&&((this.meta(x+a,y+b,z+c)&1)!==(this.meta(x,y,z)&1))){}}
    else if(id===95||id===96){const o=OUT[(m>>3)&3],X=x-o[0],Z=z-o[1];const inn=this.gives(X,y,Z,x,y,z)||(this.get(X,y,Z)===90&&!!(this.meta(X,y,Z)&1))||false;const want=id===95?!inn:inn;if(((m&1)===1)!==want){if(id===95)flip(want);else{const k=pk(x,y,z);this.pend=this.pend||new Map();const p=this.pend.get(k);if(!p||p.want!==want){this.pend.set(k,{t:this.tick+10,want});this.later(x,y,z,10);}else if(this.tick>=p.t){this.pend.delete(k);flip(want);this.later(x,y,z,1);}else this.later(x,y,z,p.t-this.tick);}}}
    else if(id===97){if(flip(this.powered(x,y,z))&&this.meta(x,y,z)&1)this.bus('thump',x,y,z);}
    else if(id===98){if(this.powered(x,y,z))this.bus('fuse',x,y,z);}}
  // random ticks: growth, spreading turf, regrowing berries
  grow(day){const r=Math.random;for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){const c=this.chunk(this.cx+a,this.cz+b);if(!c||!c.light)continue;for(let n=0;n<10;n++){const y=1+r()*Math.min(H-2,c.top)|0,i=y<<8|r()*256,id=c.b[i];if(!id)continue;const x=c.x*16+(i&15),z=c.z*16+(i>>4&15),L=c.light[i],lit=Math.max((L&15)*day,L>>4&15,L>>8&15);this.rtick(x,y,z,id,c.m[i],lit);}}}
  rtick(x,y,z,id,m,lit){const b=D.B[id],r=Math.random;
    if(b.crop){if(lit>7&&m<3){let wet=false;for(let i=-4;i<=4&&!wet;i++)for(let k=-4;k<=4;k++)if(this.get(x+i,y-1,z+k)===9){wet=true;break;}if(r()<(wet?.95:.4)*(this.boost?this.boost(x,z):1))this.set(x,y,z,id,m+1);}}
    else if(b.sapling!==undefined){if(lit>7&&r()<.4)this.growTree(x,y,z,b.sapling);}
    else if(id===41&&!(m&1)){if(r()<.5)this.set(x,y,z,41,1);}
    else if(id===2){if(D.B[this.get(x,y+1,z)]&&!OPQ[this.get(x,y+1,z)]&&lit>6||this.get(x,y+1,z)===0)for(let k=0;k<4;k++){const X=x+(r()*3|0)-1,Y=y+(r()*3|0)-1,Z=z+(r()*3|0)-1;if(this.get(X,Y,Z)===3&&this.get(x,y+1,z)===0){this.set(x,y,z,3);break;}}}
    else if(id===3){if(OPQ[this.get(x,y+1,z)])this.set(x,y,z,2);}
    else if(id===106){if(this.get(x,y+1,z)===0&&r()<.05)this.set(x,y,z,2);}}
  growTree(x,y,z,s){this.set(x,y,z,0);tree((X,Y,Z,id,m=0,force=true)=>{const q=this.get(X,Y,Z);if(q<0)return;if(q===0||D.B[q].plant||D.B[q].leaf||(force&&D.B[q].leaf))this.set(X,Y,Z,id,m);},[3,4,2,7,10][s],x,y,z,rng(Math.random()*1e9));this.bus('grew',x,y,z);}
  // first solid box along a ray
  ray(o,d,max,fluid){let x=Math.floor(o[0]),y=Math.floor(o[1]),z=Math.floor(o[2]);const s=d.map(v=>v>0?1:-1),td=d.map(v=>Math.abs(1/v)),tm=[0,1,2].map(i=>{const c=[x,y,z][i];return d[i]===0?1e9:((d[i]>0?c+1-o[i]:o[i]-c))*td[i];});let t=0,n=0;
    while(t<=max&&n++<400){const id=this.get(x,y,z);if(id>0&&(D.B[id].shape!=='fluid'||(fluid&&(this.meta(x,y,z)&7)===0))&&!(id===94&&this.meta(x,y,z)&1&&false)){const m=this.meta(x,y,z);let best=null;for(const b of pickBoxes(id,m)){let a=0,e=max,ax=-1;let ok=true;for(let i=0;i<3;i++){const lo=[x,y,z][i]+b[i]/16,hi=[x,y,z][i]+b[i+3]/16;if(Math.abs(d[i])<1e-9){if(o[i]<lo||o[i]>hi){ok=false;break;}continue;}let t0=(lo-o[i])/d[i],t1=(hi-o[i])/d[i];if(t0>t1)[t0,t1]=[t1,t0];if(t0>a){a=t0;ax=i;}if(t1<e)e=t1;}if(ok&&a<=e&&(!best||a<best.t))best={t:a,ax};}
        if(best&&best.t<=max){const nn=[0,0,0];if(best.ax>=0)nn[best.ax]=-s[best.ax];else nn[1]=1;return{x,y,z,id,m,n:nn,t:best.t,p:o.map((v,i)=>v+d[i]*best.t)};}}
      const i=tm[0]<tm[1]?(tm[0]<tm[2]?0:2):(tm[1]<tm[2]?1:2);t=tm[i];tm[i]+=td[i];if(i===0)x+=s[0];else if(i===1)y+=s[1];else z+=s[2];}return null;}
  // axis-by-axis movement against block boxes. e: {p,v,w,h}
  move(e,dt,stepUp=0){const hw=e.w/2;const boxes=[];const v=e.v,p=e.p;const x0=Math.floor(Math.min(p[0],p[0]+v[0]*dt)-hw-.1),x1=Math.floor(Math.max(p[0],p[0]+v[0]*dt)+hw+.1),y0=Math.floor(Math.min(p[1],p[1]+v[1]*dt)-1.1),y1=Math.floor(Math.max(p[1],p[1]+v[1]*dt)+e.h+.7),z0=Math.floor(Math.min(p[2],p[2]+v[2]*dt)-hw-.1),z1=Math.floor(Math.max(p[2],p[2]+v[2]*dt)+hw+.1);
    for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const id=this.get(x,y,z);if(id<0){boxes.push([x,y,z,x+1,y+1,z+1]);continue;}if(!id||!this.solidAt(x,y,z))continue;for(const b of boxesOf(id,this.meta(x,y,z)))boxes.push([x+b[0]/16,y+b[1]/16,z+b[2]/16,x+b[3]/16,y+b[4]/16,z+b[5]/16]);}
    const hit=(q)=>boxes.some(b=>q[0]-hw<b[3]&&q[0]+hw>b[0]&&q[1]<b[4]&&q[1]+e.h>b[1]&&q[2]-hw<b[5]&&q[2]+hw>b[2]);
    const slide=(ax,d)=>{if(!d)return false;let lim=d;for(const b of boxes){let ok=true;for(let i=0;i<3;i++){if(i===ax)continue;const lo=i===1?p[1]:p[i]-hw,hi=i===1?p[1]+e.h:p[i]+hw;if(lo>=b[i+3]-1e-6||hi<=b[i]+1e-6){ok=false;break;}}if(!ok)continue;const lo=ax===1?p[1]:p[ax]-hw,hi=ax===1?p[1]+e.h:p[ax]+hw;if(d>0&&b[ax]>=hi-1e-5)lim=Math.min(lim,b[ax]-hi-1e-5);if(d<0&&b[ax+3]<=lo+1e-5)lim=Math.max(lim,b[ax+3]-lo+1e-5);}p[ax]+=lim;return Math.abs(lim-d)>1e-7;};
    const was=e.ground;e.ground=false;e.hitX=e.hitZ=false;if(slide(1,v[1]*dt)){if(v[1]<0)e.ground=true;e.vyHit=v[1];v[1]=0;}
    for(const ax of[0,2]){const d=v[ax]*dt;if(e.sneak&&(was||e.ground)&&d){const s=p.slice();const q=p.slice();q[ax]+=d;q[1]-=.6;if(!hit(q)&&hit([p[0],p[1]-.6,p[2]])){v[ax]=0;continue;}}
      const s=p.slice();if(slide(ax,d)){if(stepUp&&(was||e.ground)){const a=p.slice();p[0]=s[0];p[1]=s[1];p[2]=s[2];const up=p.slice();up[1]+=stepUp;if(!hit(up)){p[1]+=stepUp;slide(ax,d);const g=Math.abs(p[ax]-s[ax]);slide(1,-stepUp);if(g>Math.abs(a[ax]-s[ax])+1e-4){e.stepped=(e.stepped||0)+p[1]-s[1];e.ground=true;continue;}}p[0]=a[0];p[1]=a[1];p[2]=a[2];}
        if(ax)e.hitZ=true;else e.hitX=true;v[ax]=0;}}
    return e;}
  save(){const pack=m=>[...m].map(([k,e])=>[k,[...e].flat()]);return{edits:this.edits.map(pack),data:this.data,seen:this.seen.map(s=>[...s])};}
  load(s){this.edits=s.edits.map(a=>new Map(a.map(([k,f])=>{const m=new Map();for(let i=0;i<f.length;i+=2)m.set(f[i],f[i+1]);return[k,m];})));this.data=s.data;this.seen=(s.seen||[[],[]]).map(a=>new Set(a));}
}
