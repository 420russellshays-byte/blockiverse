// Windwells: warm air that climbs to the sky isles. Jump into one and it carries you up and sets you down on the grass.
// They are worked out from the land as it already is, so every world has them, old ones too, and nothing is built or changed.
'use strict';
const WELL=180;
Object.assign(Gen.prototype,{
  isleAt(x,z){const n=this.k.f2(x*.011,z*.011,3)*1.6-.5-(Math.hypot(x,z)<70?1:0);return n<=0?n:n-this.col(x,z).mask*2;},
  isleTop(x,z){return 102+Math.floor(this.k.n2(x*.02+9,z*.02)*4);},
  // up to eight places beside the largest isle of this stretch of land where a well could stand, best first
  wells(a,b){const C=this.wellC=this.wellC||new Map(),key=a+','+b;let o=C.get(key);if(o)return o;if(C.size>400)C.clear();o=[];let m=.05,bx=0,bz=0;for(let x=a*WELL+6;x<(a+1)*WELL;x+=8)for(let z=b*WELL+6;z<(b+1)*WELL;z+=8){const n=this.isleAt(x,z);if(n>m){m=n;bx=x;bz=z;}}
    if(m>.05)for(let k=0;k<16;k++){const c=Math.cos(k*.3927),s=Math.sin(k*.3927);for(let d=2;d<110;d++){const x=Math.round(bx+c*d),z=Math.round(bz+s*d);if(this.isleAt(x,z)>0)continue;const X=Math.round(bx+c*(d+4)),Z=Math.round(bz+s*(d+4));let ok=true;for(let i=-3;i<4&&ok;i+=3)for(let j=-3;j<4&&ok;j+=3)if(this.isleAt(X+i,Z+j)>0)ok=false;if(!ok)continue;const e=Math.max(1,d-3),y=this.surf(X,Z);o.push({key:'well'+key,x:X,z:Z,y,top:this.isleTop(Math.round(bx+c*e),Math.round(bz+s*e)),dx:-c,dz:-s,r:(y<=SEA?500:0)+d+Math.abs(y-60)});break;}}
    o.sort((p,q)=>p.r-q.r);C.set(key,o);return o;}
});
{const P=Game.prototype;
 P.wellsNear=function(R){const G=this.world.gen,p=this.p.p,o=[];for(let a=Math.floor((p[0]-R)/WELL);a<=Math.floor((p[0]+R)/WELL);a++)for(let b=Math.floor((p[2]-R)/WELL);b<=Math.floor((p[2]+R)/WELL);b++){const s=this.wellAt(a,b);if(s&&Math.hypot(s.x-p[0],s.z-p[2])<R)o.push(s);}return o;};
 // the first of those places with open sky above it; kept for as long as the world is open
 P.wellAt=function(a,b){const M=this.wellM=this.wellM||new Map(),k=a+','+b;if(M.has(k))return M.get(k);const L=this.world.gen.wells(a,b),W=this.world;if(!L.length){M.set(k,null);return null;}for(const s of L){if(!W.ready(s.x,s.z))return null;const y=W.ground(s.x,s.z,s.top-8);let ok=y>0;for(let h=y;h<s.top+5&&ok;h++)for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(W.solidAt(s.x+i,h,s.z+j)){ok=false;break;}if(ok){const w={...s,y};M.set(k,w);return w;}}const w={...L[0],y:W.ground(L[0].x,L[0].z,L[0].top-8)};M.set(k,w);return w;};
 P.windTick=function(dt){const p=this.p,v=p.v;if(this.menu||this.under||this.world.dim||p.fly||p.ride||!p.alive||p.ghost){p.wind=0;return;}let s=null;for(const w of this.wellNow||[]){const d=Math.hypot(w.x+.5-p.p[0],w.z+.5-p.p[2]);if(d<(p.wind?6:2.9)&&p.p[1]>w.y-1.5&&p.p[1]<w.top+7)s=w;}if(!s||p.ground){if(p.wind&&p.ground&&p.p[1]>95){this.event('isle');}p.wind=0;return;}
   if(!p.wind&&!(v[1]>3||p.p[1]>s.y+3))return;if(!p.wind){p.wind=1;this.sfx('dash');UI.hint(Coach.W('Hold Down to float back to the ground','Hold '+Coach.key('crouch')+' to float back to the ground'));}const down=this.k('crouch'),cx=s.x+.5-p.p[0],cz=s.z+.5-p.p[2];p.fall=0;p.glide=false;
   if(down){v[1]+=(-5-v[1])*.2;v[0]+=(cx*2-v[0])*.1;v[2]+=(cz*2-v[2])*.1;}else if(p.p[1]<s.top+2.2){v[1]+=(11-v[1])*.2;v[0]+=(cx*2-v[0])*.12;v[2]+=(cz*2-v[2])*.12;}else{v[1]+=(1.5-v[1])*.2;v[0]+=(s.dx*8-v[0])*.2;v[2]+=(s.dz*8-v[2])*.2;}};
 const s0=P.step;P.step=function(dt){s0.call(this,dt);this.windTick(dt);};
 const t0=P.spawnTick;P.spawnTick=function(){t0.call(this);if(this.under||this.world.dim){this.wellNow=[];return;}const L=this.wellNow=this.wellsNear(96);for(const w of L)if(!this.marks.some(m=>m.key===w.key)&&Math.hypot(w.x-this.p.p[0],w.z-this.p.p[2])<70){this.marks.push({k:'well',key:w.key,n:'Windwell',x:w.x,y:w.y,z:w.z,d:0});this.toast('A Windwell rises nearby. Jump into it to reach the sky isles.','teal');}};
 const w0=P.tickWorld;P.tickWorld=function(dt){w0.call(this,dt);if(!this.wellNow||!this.wellNow.length||this.under)return;this.wellT=(this.wellT||0)+dt;if(this.wellT<.1)return;this.wellT=0;const E=this.ents,t=this.clock,p=this.p.p;for(const w of this.wellNow){const H=w.top+3-w.y;for(let i=0;i<10;i++){const f=((t*.11+i/10+Math.random()*.06)%1),a=f*26+t,y=w.y+f*H;if(Math.hypot(w.x-p[0],y-p[1],w.z-p[2])>90)continue;E.puff([w.x+.5+Math.cos(a)*2.2,y,w.z+.5+Math.sin(a)*2.2],1,i%2?'#eafcff':'#9df3ff',{em:.9,s:.5,r:.2,l:1.3});}if(Math.hypot(w.x-p[0],w.z-p[2])<30)E.puff([w.x+.5,w.y+.4,w.z+.5],2,'#c8fbff',{em:.8,s:5,r:3.4,ry:.3,up:2.5,l:1});}};
 FEATS.push(['isle','Above the clouds','Ride a Windwell to a sky isle',1]);
}
