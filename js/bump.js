// Bodies take up room. Creatures, villagers, wagons, you and other players push each other apart instead of passing through.
// It is a push and not a wall, so a crowd in a doorway squeezes by rather than getting stuck for good.
'use strict';
const Bump={
  r:e=>e.s.npc?.3:Math.max(.16,Math.min(1.1,(e.w||.5)*(e.scale||1)*.5)),
  h:e=>(e.h||1)*(e.scale||1),
  // how hard something is to shove: a wagon does not budge, a Hopplet does
  m(e){if(e.s.inert&&!e.pet1)return 1e4;const r=this.r(e),q=r*r*this.h(e);return e.s.boss?1e3:Math.max(.12,q*9);},
  solid(e){const s=e.s;return!(e.dead||e.in||e.ridden||!s||!(s.hp||s.npc||s.inert||s.pet)||s.veh||s.swim||e.cars||e.type==='campfire'||s.fly&&(e.h||1)<1.3||s.fly&&!s.bad||e.type==='deepcoil'||e.hp<=0);},
  // wagons and big long-bodied animals are a row of circles, everything else is one
  parts(e){const r=this.r(e),L=e.type==='housewagon'||e.type==='marketcart'?[-1,0,1].map(k=>k*.72):null;if(!L)return[[e.p[0],e.p[2],r]];const a=e.yaw,R=e.type==='housewagon'?.82:.74;return L.map(k=>[e.p[0]+Math.sin(a)*k,e.p[2]+Math.cos(a)*k,R]);},
  // move a body sideways only where there is room for it, sliding along a wall if one way is shut
  nudge(W,b,x,z,r,h){const ok=(X,Z)=>{const y=b[1];for(const i of[-r,r])for(const k of[-r,r])for(let j=.55;j<h;j+=.8)if(W.solidAt(Math.floor(X+i),Math.floor(y+j),Math.floor(Z+k)))return false;return true;};r+=.02;if(ok(b[0]+x,b[2]+z)){b[0]+=x;b[2]+=z;}else if(ok(b[0]+x,b[2]))b[0]+=x;else if(ok(b[0],b[2]+z))b[2]+=z;},
  step(g,dt){const W=g.world,P=g.p,L=[],grid=new Map(),S=2.6;
    for(const e of g.ents.list){if(!(e.d<46)||!this.solid(e))continue;const q={e,c:this.parts(e),h:this.h(e),m:this.m(e)};L.push(q);const k=Math.floor(e.p[0]/S)+','+Math.floor(e.p[2]/S);const a=grid.get(k);if(a)a.push(q);else grid.set(k,[q]);}
    const deep=(a,b)=>{let best=0,nx=0,nz=0;for(const p of a)for(const q of b){const x=p[0]-q[0],z=p[1]-q[1],d=Math.hypot(x,z),o=p[2]+q[2]-d;if(o>best){best=o;if(d>.01){nx=x/d;nz=z/d;}else{nx=1;nz=0;}}}return best>0?[best,nx,nz]:null;};
    const soft=.28;
    for(const q of L){const e=q.e,X=Math.floor(e.p[0]/S),Z=Math.floor(e.p[2]/S);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const A=grid.get((X+i)+','+(Z+j));if(A)for(const o of A){const f=o.e;if(f.id<=e.id||e.van&&e.van===f.van&&e.s.inert&&f.s.inert)continue;if(e.p[1]>f.p[1]+o.h*.85||f.p[1]>e.p[1]+q.h*.85)continue;const k=deep(q.c,o.c);if(!k)continue;const t=q.m+o.m,s=k[0]*soft,a=e.gh?0:s*o.m/t,b=f.gh?0:s*q.m/t;if(a>.0005)this.nudge(W,e.p,k[1]*a,k[2]*a,(e.w||.5)/2,q.h);if(b>.0005)this.nudge(W,f.p,-k[1]*b,-k[2]*b,(f.w||.5)/2,o.h);}}}
    // other players are bodies too: they move themselves, and everyone moves round them
    const body=(p,me)=>{const c=[[p[0],p[2],.3]];for(const q of L){const e=q.e;if(Math.abs(e.p[0]-p[0])>3.4||Math.abs(e.p[2]-p[2])>3.4)continue;if(me&&(P.ride===e))continue;if(p[1]>e.p[1]+q.h*.85||e.p[1]>p[1]+1.5)continue;const k=deep(c,q.c);if(!k)continue;const pet=e.s.pet||e.tame&&q.m<1,w=pet?0:q.m/(q.m+1.1);if(me&&w>.02){const s=k[0]*(q.m>50?.6:.4)*w;this.nudge(W,P.p,k[1]*s,k[2]*s,.3,1.7);const v=P.v[0]*k[1]+P.v[2]*k[2];if(v<0&&w>.3){P.v[0]-=k[1]*v*w;P.v[2]-=k[2]*v*w;}}if(!e.gh&&!(e.s.inert&&!e.pet1)){const s=k[0]*.4*(1-w);this.nudge(W,e.p,-k[1]*s,-k[2]*s,(e.w||.5)/2,q.h);}c[0][0]=p[0];c[0][1]=p[2];}};
    const free=P.alive&&!P.ghost&&!P.ride&&!P.sit;if(free)body(P.p,true);
    if(g.peers)for(const o of g.peers.values()){if(!o.p||o.dim!==W.dim||o.al===false)continue;body(o.p,false);if(free&&Math.abs(o.p[1]-P.p[1])<1.5){const x=P.p[0]-o.p[0],z=P.p[2]-o.p[2],d=Math.hypot(x,z);if(d<.58&&d>.001){const s=(.58-d)*.3;this.nudge(W,P.p,x/d*s,z/d*s,.3,1.7);}}}}
};
{const u0=Ents.prototype.update;Ents.prototype.update=function(dt){const r=u0.call(this,dt);if(!this.g.menu&&!this.g.hold)Bump.step(this.g,dt);return r;};}
window.Bump=Bump;
