// World generation. Deterministic from the seed: climate -> landform -> density -> caves -> ores -> surface -> plants -> places.
'use strict';
function hashStr(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash3(s,x,y,z){let h=s^Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1274126177);h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296;}
class Noise{
  constructor(seed){const r=rng(seed);const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]];}this.p=new Uint8Array(512);for(let i=0;i<512;i++)this.p[i]=p[i&255];}
  n2(x,y){const p=this.p,X=Math.floor(x),Y=Math.floor(y),a=X&255,b=Y&255;x-=X;y-=Y;const u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10);
    const g=(h,x,y)=>{h&=7;const q=h<4?x:y,w=h<4?y:x;return((h&1)?-q:q)+((h&2)?-.5*w:.5*w)*1;};
    const A=p[a]+b,B=p[a+1]+b;const l=g(p[A],x,y)+(g(p[B],x-1,y)-g(p[A],x,y))*u,m=g(p[A+1],x,y-1)+(g(p[B+1],x-1,y-1)-g(p[A+1],x,y-1))*u;return(l+(m-l)*v)*1.25;}
  n3(x,y,z){const p=this.p,X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),a=X&255,b=Y&255,c=Z&255;x-=X;y-=Y;z-=Z;
    const u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);
    const g=(h,x,y,z)=>{h&=15;const q=h<8?x:y,r=h<4?y:h===12||h===14?x:z;return((h&1)?-q:q)+((h&2)?-r:r);};
    const A=p[a]+b,B=p[a+1]+b,AA=p[A]+c,AB=p[A+1]+c,BA=p[B]+c,BB=p[B+1]+c,L=(t,a,b)=>a+t*(b-a);
    return L(w,L(v,L(u,g(p[AA],x,y,z),g(p[BA],x-1,y,z)),L(u,g(p[AB],x,y-1,z),g(p[BB],x-1,y-1,z))),L(v,L(u,g(p[AA+1],x,y,z-1),g(p[BA+1],x-1,y,z-1)),L(u,g(p[AB+1],x,y-1,z-1),g(p[BB+1],x-1,y-1,z-1))));}
  f2(x,y,o){let s=0,a=1,t=0;for(let i=0;i<o;i++){s+=this.n2(x+i*17.3,y-i*9.1)*a;t+=a;a*=.5;x*=2.03;y*=2.03;}return s/t;}
}
const sstep=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}, mix=(a,b,t)=>a+(b-a)*t;
function spline(p,x){if(x<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(x<=p[i][0]){const t=(x-p[i-1][0])/(p[i][0]-p[i-1][0]);return mix(p[i-1][1],p[i][1],t*t*(3-2*t));}return p[p.length-1][1];}
const ORES=[[30,13,9,14,100],[31,12,7,10,64],[32,10,6,6,46],[34,6,5,3,26],[33,4,5,3,24],[35,3,3,2,14],[14,2,16,30,44],[13,4,24,20,70],[11,3,20,3,30]];

class Gen{
  constructor(seed,opt={}){this.seed=seed;this.opt=opt;const m=k=>new Noise(hashStr(seed+k));
    this.c=m('cont');this.e=m('eros');this.r=m('ridge');this.t=m('temp');this.h=m('hum');this.w=m('weird');this.a=m('cavA');this.b=m('cavB');this.d=m('dens');this.k=m('isle');this.colC=new Map();this.stC=new Map();}
  // climate and landform for a column, before structures flatten it
  raw(x,z){
    const o=this.opt.type||'normal', wx=x+this.w.n2(x*.008,z*.008)*18, wz=z+this.w.n2(x*.008+40,z*.008)*18;
    let cont=this.c.f2(wx*.0019,wz*.0019,4)*1.7+.2; if(o==='isles')cont=cont*1.3-.35; if(o==='flat')cont=.25;
    // the first steps are always on land
    const d0=Math.hypot(x,z); if(d0<220)cont=mix(Math.max(cont,.18),cont,sstep(120,220,d0));
    const mn=this.e.f2(wx*.0026+7,wz*.0026,3)*1.6; let mask=sstep(.18,.6,mn)*sstep(.02,.2,cont); if(o==='flat')mask=0; if(d0<200)mask*=sstep(90,200,d0);
    let h=spline([[-1,12],[-.45,20],[-.2,31],[-.05,41],[.02,46],[.3,50],[.8,58]],cont);
    if(o!=='flat'){h+=this.r.f2(x*.012,z*.012,3)*sstep(-.1,.2,cont)*7;const rd=1-Math.abs(this.r.f2(wx*.0065,wz*.0065,4)*1.8);h+=mask*(12+Math.max(0,rd)*Math.max(0,rd)*34)*(o==='wild'?1.35:1);}
    // plateaus
    const pl=sstep(.35,.6,this.w.f2(x*.004+90,z*.004,2)*1.6)*(1-mask);if(cont>.1&&o!=='flat')h=mix(h,Math.round(h/7)*7+3,pl*.85);
    let river=0; if(cont>-.05&&o!=='flat'){const rn=Math.abs(this.r.n2(wx*.0032+300,wz*.0032)+.25*this.r.n2(wx*.009,wz*.009+80));river=(1-sstep(.015,.075,rn))*(1-mask*.9);h=mix(h,Math.min(h,SEA-4),river);}
    const temp=this.t.f2(x*.0021,z*.0021,2)*1.8-(h>78?.35:0), hum=this.h.f2(x*.0023,z*.0023,2)*1.8, wd=this.w.f2(x*.0031-60,z*.0031,2)*1.8;
    let b; if(h<SEA-2.2&&river<.3)b=0; else if(h<SEA+1.4&&river<.3)b=1; else if(temp<-.36)b=7; else if(mask>.45)b=8; else if(temp>.36)b=hum>.3?9:5; else if(wd>.42)b=10; else if(this.opt.v>=2&&wd<-.38)b=hum>-.05?13:12; else if(hum>.32)b=6; else if(hum>.02&&wd<.1)b=4; else if(hum<-.2)b=3; else b=2;
    return{h:Math.min(h,H-16),b,mask,river,temp};
  }
  // which places live near a point
  place(kind,cx,cz){const k=kind+cx+','+cz;let s=this.stC.get(k);if(s!==undefined)return s;
    const[size,sp,rad,prob]=PLACES[kind],q=n=>hash3(this.seed,cx*7+n,kind.charCodeAt(0),cz*13-n);
    let x=Math.floor(cx*size+sp+q(1)*(size-2*sp)),z=Math.floor(cz*size+sp+q(2)*(size-2*sp));let ok=q(3)<prob;
    if(cx===0&&cz===0){ok=true;[x,z]={spire:[58,34],hamlet:[16,96],ruin:[-1000,0],keep:[-1000,0],delve:[142,62]}[kind]||[x,z];}
    const v3=this.opt.v>=3,V=v3&&kind==='hamlet'?(cx===0&&cz===0?1:q(61)<.3?0:q(61)<.75?1:2):0;s=null;if(kind==='sink'){if(ok)s=this.sinkAt(x,z,k,q);this.stC.set(k,s);return s;}if(ok&&kind==='barge'){const c=this.raw(x,z);if(c.b===0&&c.h>24&&c.h<SEA-5){s={kind,x,z,y:Math.floor(c.h),b:0,rad,key:k,q};}this.stC.set(k,s);return s;}
    if(ok&&x>-900){const c=this.raw(x,z);if(kind!=='spire'&&(c.h<SEA+1||c.mask>.5))s=null;else s={kind,x,z,y:Math.max(SEA+2,Math.round(c.h)),b:c.b,rad:v3&&kind==='hamlet'?VRAD[V]:rad,size:V,key:k,q};}
    if(s&&kind!=='spire'){const t=this.near('spire',s.x,s.z,90).find(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.rad+s.rad+6);if(t)s=null;}
    if(s&&(kind==='ruin'&&this.opt.v>=2&&this.near('keep',s.x,s.z,60).some(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.rad+rad+4)||kind==='keep'&&this.near('hamlet',s.x,s.z,70).some(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.rad+rad+4)))s=null;
    if(s&&kind==='ruin'&&this.near('hamlet',s.x,s.z,60).some(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.rad+rad+4))s=null;
    if(s&&v3){const clear={ruin:['hamlet','keep'],keep:['hamlet'],delve:['hamlet','keep','ruin'],wild:['hamlet','keep','ruin','delve']}[kind]||[];if(clear.some(o=>this.near(o,s.x,s.z,90).some(p=>Math.hypot(p.x-s.x,p.z-s.z)<p.rad+s.rad+8)))s=null;}
    if(this.stC.size>4000)this.stC.clear();this.stC.set(k,s);return s;}
  near(kind,x,z,R){const n=PLACES[kind][0],o=[];for(let a=Math.floor((x-R)/n);a<=Math.floor((x+R)/n);a++)for(let b=Math.floor((z-R)/n);b<=Math.floor((z+R)/n);b++){const s=this.place(kind,a,b);if(s)o.push(s);}return o;}
  col(x,z){const k=x+','+z;let c=this.colC.get(k);if(c)return c;c=this.raw(x,z);
    for(const kind of this.opt.v>=3?['spire','hamlet','ruin','keep','delve','wild']:this.opt.v>=2?['spire','hamlet','ruin','keep']:['spire','hamlet','ruin'])for(const s of this.near(kind,x,z,this.opt.v>=3&&kind==='hamlet'?80:50)){const d=Math.hypot(x-s.x,z-s.z);if(d<s.rad*1.7){const t=1-sstep(s.rad*.75,s.rad*1.7,d);c.h=mix(c.h,s.y,t);if(t>.3){c.flat=true;c.mask*=1-t;c.river=0;if(c.b<2)c.b=2;}}}
    c.amp=sstep(.15,.6,c.mask)*9; c.ent=c.flat?0:sstep(.38,.5,this.w.n2(x*.021+9,z*.021)); if(this.colC.size>60000)this.colC.clear();this.colC.set(k,c);return c;}
  surf(x,z){return Math.floor(this.col(x,z).h);}
  chunk(cx,cz,dim){return dim===1?this.undersky(cx,cz):this.over(cx,cz);}
  over(cx,cz){
    const b=new Uint8Array(65536/2),m=new Uint8Array(32768),biome=new Uint8Array(256),ox=cx*16,oz=cz*16,S=this.seed;
    const C=[];for(let z=0;z<16;z++)for(let x=0;x<16;x++){const c=this.col(ox+x,oz+z);C.push(c);biome[z<<4|x]=c.b;}
    // coarse 3D lattice, trilinearly blended
    const NY=H/4+1,L=[new Float32Array(25*NY),new Float32Array(25*NY),new Float32Array(25*NY),new Float32Array(25*NY)];
    for(let j=0;j<NY;j++)for(let k=0;k<5;k++)for(let i=0;i<5;i++){const X=ox+i*4,Y=j*4,Z=oz+k*4,q=(j*5+k)*5+i;
      if(Y<92){L[0][q]=this.a.n3(X*.021,Y*.034,Z*.021);L[1][q]=this.b.n3(X*.021,Y*.034,Z*.021);L[2][q]=this.b.n3(X*.0125+50,Y*.022,Z*.0125);}
      L[3][q]=this.d.n3(X*.035,Y*.045,Z*.035)+.5*this.d.n3(X*.08,Y*.08,Z*.08);}
    const v3=this.opt.v>=3,CC=v3?C.map((c,i)=>this.caveCol(ox+(i&15),oz+(i>>4),c)):null;if(v3){L[4]=new Float32Array(25*NY);for(let j=0;j<13;j++)for(let k=0;k<5;k++)for(let i=0;i<5;i++)L[4][(j*5+k)*5+i]=this.k.n3((ox+i*4)*.019+9,j*4*.042,(oz+k*4)*.019);}
    const at=(l,x,y,z)=>{const i=x>>2,j=y>>2,k=z>>2,u=(x&3)/4,v=(y&3)/4,w=(z&3)/4,q=(j*5+k)*5+i,A=L[l];
      const a=A[q]+(A[q+1]-A[q])*u,c=A[q+5]+(A[q+6]-A[q+5])*u,d=A[q+25]+(A[q+26]-A[q+25])*u,e=A[q+30]+(A[q+31]-A[q+30])*u;const f=a+(c-a)*w,g=d+(e-d)*w;return f+(g-f)*v;};
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){
      const c=C[z<<4|x],B=BIOMES[c.b],h=c.h,X=ox+x,Z=oz+z,top=Math.max(SEA,Math.min(H-2,Math.floor(h+c.amp*1.6)+1));let depth=-1;
      for(let y=top;y>=0;y--){const i=y<<8|z<<4|x;let solid;
        if(y<2||y===2&&hash3(S,X,y,Z)<.5){b[i]=16;continue;}
        if(c.amp>0)solid=(h-y)+at(3,x,y,z)*c.amp>0;else solid=y<=Math.floor(h);
        let cave=false;if(solid){const cover=h-y,lim=h<SEA+2?7:c.ent>.2?-1:5;if(cover>lim&&y<90){const p=at(0,x,y,z),q=at(1,x,y,z);cave=p*p+q*q<.0075+(c.ent>.2&&cover<9?.012:0)||(cover>8&&at(2,x,y,z)>.36+Math.max(0,(y-34)*.012));}}
        if(v3&&solid){const k=this.caveAt(CC[z<<4|x],y,h-y,y<44?at(4,x,y,z):0);if(k===-1)cave=false;else if(k===1)cave=true;else if(k===4){b[i]=10;depth=5;continue;}else if(k>1&&(cave||k===2)){b[i]=9;depth=5;continue;}}
        if(cave){b[i]=y<10?10:0;depth=5;continue;}
        if(!solid){b[i]=y<=SEA?(y===SEA&&c.b===7?8:9):0;depth=-1;continue;}
        depth++;
        if(depth<=4&&depth>=0){
          let t; if(depth===0){t=B.top;if(y<SEA-1&&t===3)t=c.river>.3?(hash3(S,X>>2,1,Z>>2)<.3?14:4):2;if(c.b===8&&(y>84))t=7;else if(c.b===8&&c.amp>5&&hash3(S,X,y,Z)<.45)t=1;if(c.b===9&&hash3(S,X>>1,7,Z>>1)<.12&&y>SEA)t=6;}
          else{t=B.sub;if(c.b===8&&(c.amp>5||depth>2))t=1;} if(depth===4&&t!==5&&t!==4)t=c.b===5?29:1; if(c.b===5&&depth===4)t=29; b[i]=t;}
        else{b[i]=c.b===5&&y>h-14?(((y+Math.floor(this.w.n2(X*.03,Z*.03)*3))%5<2)?29:5===5?29:29):y<18+this.d.n2(X*.05,Z*.05)*4?12:1;if(c.b===9&&y>30)b[i]=11;}
      }}
    // ores and rock pockets
    const R=rng(hash3(S,cx,99,cz)*4294967296);
    for(const[id,n,size,lo,hi]of ORES)for(let v=0;v<n;v++){let x=R()*16|0,z=R()*16|0,y=lo+((R()+R())/2*(hi-lo)|0);for(let s=0;s<size;s++){if(x>=0&&x<16&&z>=0&&z<16&&y>1){const i=y<<8|z<<4|x,o=b[i];if(o===1||o===12||(o===11&&id<36)||(o===29&&id<36))b[i]=id;}const d=R()*6|0;if(d<2)x+=d?1:-1;else if(d<4)z+=d&1?1:-1;else y+=d&1?1:-1;}}
    const set=(X,Y,Z,id,mt=0,force=true)=>{const x=X-ox,z=Z-oz;if(x<0||x>15||z<0||z>15||Y<1||Y>=H)return;const i=Y<<8|z<<4|x;if(!force&&b[i]&&!D.B[b[i]].plant)return;b[i]=id;m[i]=mt;};
    const get=(X,Y,Z)=>{const x=X-ox,z=Z-oz;return x<0||x>15||z<0||z>15||Y<0||Y>=H?-1:b[Y<<8|z<<4|x];};
    // caves get their own life
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=ox+x,Z=oz+z,cz2=this.w.n2(X*.013+200,Z*.013),lim=Math.min(C[z<<4|x].h-6,70);
      for(let y=3;y<lim;y++){const i=y<<8|z<<4|x;if(b[i]!==0)continue;const u=b[i-256],o=b[i+256],q=hash3(S,X,y,Z);
        if(D.B[u].opaque&&u!==16){if(cz2>.12){if(q<.8)b[i-256]=111;if(q<.07)b[i]=39;else if(q<.2){b[i]=36;}}else if(cz2<-.22){if(q<.05)b[i]=110;}else if(q<.008)b[i]=39;else if(q>.9985)b[i]=119;}
        else if(o&&D.B[o].opaque&&cz2>.1&&q<.06){const n=1+q*60|0;for(let k=0;k<=n&&y-k>2&&!b[i-k*256];k++)b[i-k*256]=109;}}}
    if(CC&&this.opt.v>=4)this.hollowLife(b,m,CC,ox,oz);if(v3)this.caveLife(b,m,C,ox,oz,this.opt.v>=4?CC:null);
    // trees grow from neighbouring chunks too, so crowns are never cut
    for(let ccx=cx-1;ccx<=cx+1;ccx++)for(let ccz=cz-1;ccz<=cz+1;ccz++){const r=rng(hash3(S,ccx,5,ccz)*4294967296);
      for(let n=0;n<11;n++){const x=ccx*16+(r()*16|0),z=ccz*16+(r()*16|0),p=r(),q=Math.floor(r()*1e9);const c=this.col(x,z);if(c.flat||c.amp>0||c.ent>.15||c.h<SEA+1)continue;if(v3){const k=this.caveCol(x,z,c);if(k.open&&k.rm>.18&&k.rv<.075)continue;}const y=Math.floor(c.h)+1,dens=[0,0,.13,.5,.5,.12,.4,.38,.1,.14,.36,0,.05,.42][c.b];if(p>dens)continue;tree(set,c.b,x,y,z,rng(q));}}
    // ground cover
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const c=C[z<<4|x],X=ox+x,Z=oz+z;let y=Math.min(H-2,Math.floor(c.h+c.amp*1.6)+1);while(y>1&&!b[y<<8|z<<4|x])y--;const g=b[y<<8|z<<4|x],q=hash3(S,X,3,Z),pt=this.h.n2(X*.06,Z*.06),i=(y+1)<<8|z<<4|x;if(b[i]&&!(b[i]===9&&g===9))continue;
      if(g===3){const f=[0,0,.3,.22,.2,0,.3,0,.12,0,.26,0,.45,.2][c.b];if(q<f*(1+pt))b[i]=36;else if(q>.985-(pt>.25?.09:0)-(c.b===12?.3:0))b[i]=c.b===12?152:hash3(S,X>>3,8,Z>>3)<.5?37:38;else if(q>.977)b[i]=41,m[i]=1;else if(c.b===6&&q>.94)b[i]=39;else if(c.b===4&&q>.967)b[i]=39;if(c.b===6&&y<=SEA+1&&q<.3)b[i]=40;}
      else if(g===5&&c.b===5&&q>.992)b[i]=42;
      else if(g===9||y<SEA){let fy=y;while(fy>1&&b[fy<<8|z<<4|x]===9)fy--;if(SEA-fy>2&&b[fy<<8|z<<4|x]!==0){const w=(fy+1)<<8|z<<4|x;if(pt>.05&&q<.13){b[w]=114;}else if(pt<-.1&&q<.22){const n=Math.min(SEA-fy-1,2+(q*40|0));for(let k=0;k<n;k++)b[w+k*256]=115;}}}}
    // floating isles
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=ox+x,Z=oz+z,c=C[z<<4|x];const n=this.k.f2(X*.011,Z*.011,3)*1.6-.5-c.mask*2-(Math.hypot(X,Z)<70?1:0);if(n>0){const ty=102+Math.floor(this.k.n2(X*.02+9,Z*.02)*4),th=Math.ceil(Math.min(1,n*3)*3+n*34);
        for(let y=ty;y>ty-th&&y>84;y--)b[y<<8|z<<4|x]=y===ty?3:y>ty-3?2:hash3(S,X,y,Z)<.012?35:13;const q=hash3(S,X,31,Z);if(n>.04){const i=(ty+1)<<8|z<<4|x;if(q<.2)b[i]=36;else if(q<.25)b[i]=38;else if(q<.262&&x>2&&x<13&&z>2&&z<13)tree(set,10,X,ty+1,Z,rng(q*1e9));else if(q>.9994){b[i]=59;m[i]=6;}}}}
    // places
    const spawns=[];for(const s of this.near('spire',ox+8,oz+8,40))spire(set,s,spawns);if(!v3)for(const s of this.near('hamlet',ox+8,oz+8,50))hamlet(set,s,this);for(const s of this.near('ruin',ox+8,oz+8,30))ruin(set,s);
    if(this.opt.v>=2)for(const s of this.near('keep',ox+8,oz+8,36))keep(set,s);
    for(const s of this.vaults(ox+8,oz+8,30))vault(set,s,this.surf(s.x+6,s.z));
    if(v3)this.extras(set,ox,oz);
    // a cave that breaks through under the sea is shut with rock, so open water never ends in mid-air
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const q=b[SEA<<8|z<<4|x];if(q!==9&&q!==8)continue;for(let y=SEA;y>18;y--){const i=y<<8|z<<4|x,t=b[i];if(t!==9&&t!==8&&t!==114&&t!==115)break;if(x&&!b[i-1])b[i-1]=1;if(x<15&&!b[i+1])b[i+1]=1;if(z&&!b[i-16])b[i-16]=1;if(z<15&&!b[i+16])b[i+16]=1;if(!b[i-256])b[i-256]=1;}}
    return{b,m,biome};
  }
  vaults(x,z,R){const n=112,o=[];for(let a=Math.floor((x-R)/n);a<=Math.floor((x+R)/n);a++)for(let c=Math.floor((z-R)/n);c<=Math.floor((z+R)/n);c++){const q=k=>hash3(this.seed,a*3+k,77,c*5-k);if(q(1)<.75){const v={x:Math.floor(a*n+20+q(2)*72),z:Math.floor(c*n+20+q(3)*72),y:14+Math.floor(q(4)*14),q};if(this.opt.v>=3&&(this.near('delve',v.x,v.z,60).some(p=>Math.hypot(p.x-v.x,p.z-v.z)<54)||['hamlet','keep','wild'].some(k=>this.near(k,v.x+6,v.z,60).some(p=>Math.hypot(p.x-v.x-6,p.z-v.z)<p.rad+3))))continue;o.push(v);}}return o;}
  undersky(cx,cz){const b=new Uint8Array(32768),m=new Uint8Array(32768),biome=new Uint8Array(256).fill(11),ox=cx*16,oz=cz*16,S=this.seed;
    const v=new Float32Array(25*33);for(let j=0;j<33;j++)for(let k=0;k<5;k++)for(let i=0;i<5;i++){const X=ox+i*4,Y=j*4,Z=oz+k*4;v[(j*5+k)*5+i]=this.d.n3(X*.022,Y*.04,Z*.022)+.4*this.d.n3(X*.06,Y*.07,Z*.06)-Math.abs(Y-58)*.016-.06;}
    const at=(x,y,z)=>{const i=x>>2,j=y>>2,k=z>>2,u=(x&3)/4,vv=(y&3)/4,w=(z&3)/4,q=(j*5+k)*5+i;const f=(q)=>{const a=v[q]+(v[q+1]-v[q])*u,c=v[q+5]+(v[q+6]-v[q+5])*u;return a+(c-a)*w;};return f(q)+(f(q+25)-f(q))*vv;};
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=ox+x,Z=oz+z,d=Math.hypot(X,Z);let air=true;
      for(let y=110;y>8;y--){const i=y<<8|z<<4|x;let s=at(x,y,z)>0;if(d<64)s=d<34+Math.sin(Math.atan2(Z,X)*5)*4?(y<=60&&y>60-(1-d/42)*26-3):s&&d>46;
        if(s){b[i]=air?104:hash3(S,X,y,Z)<.006?105:hash3(S,X,y,Z)>.995?35:103;if(air&&d>42){const q=hash3(S,X,9,Z);if(q<.05)b[i+256]=39;else if(q<.09)b[i+256]=110;else if(q>.997&&x>2&&x<13&&z>2&&z<13){for(let k=1;k<5+q*3;k++)b[i+256*k]=105;}}air=false;}else air=true;}}
    const set=(X,Y,Z,id,mt=0)=>{const x=X-ox,z=Z-oz;if(x<0||x>15||z<0||z>15)return;const i=Y<<8|z<<4|x;b[i]=id;m[i]=mt;};
    for(let a=0;a<8;a++){const X=Math.round(Math.cos(a*Math.PI/4)*26),Z=Math.round(Math.sin(a*Math.PI/4)*26);for(let y=61;y<67+a%3*2;y++)for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])set(X+i,y,Z+j,y%4===0?102:112);}
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)set(i,60,j,Math.abs(i)===3||Math.abs(j)===3?102:112);
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)set(i,61+j,30,j===3||false?102:116);for(let j=0;j<4;j++){set(-2,61+j,30,112);set(2,61+j,30,112);}for(let i=-3;i<=3;i++)for(let k=27;k<33;k++)set(i,60,k,112);
    return{b,m,biome};}
}
const PLACES={spire:[230,50,13,.95],hamlet:[260,60,26,.7],ruin:[120,20,9,.75],keep:[420,90,15,.8]};

function tree(set,bi,x,y,z,r){
  const blob=(cx,cy,cz,R,Ry,id)=>{for(let i=-R;i<=R;i++)for(let j=-Ry;j<=Ry;j++)for(let k=-R;k<=R;k++)if((i*i+k*k)/(R*R+.6)+j*j/(Ry*Ry+.6)<=1&&!(i*i+k*k>=R*R&&r()<.35))set(cx+i,cy+j,cz+k,id,0,false);};
  const trunk=(n,id)=>{for(let i=0;i<n;i++)set(x,y+i,z,id);};
  switch(bi){
    case 3:{const h=6+r()*5|0;for(let k=0;k<3;k++)blob(x,y+h-3+k*2-(k&1),z,3-(k>1?1:0),1,18);blob(x+(r()*3|0)-1,y+h-1,z+(r()*3|0)-1,3,2,18);trunk(h,17);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(r()<.6)set(x+a,y,z+b,17);break;}
    case 4:{const h=9+r()*7|0;for(let i=4;i<h+3;i++){const t=(i-4)/(h-1),R=Math.max(0,Math.round(Math.sin(Math.min(1,t)*Math.PI)*2.4));for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(Math.abs(a)+Math.abs(b)<=R)set(x+a,y+i,z+b,20,0,false);}trunk(h,19);break;}
    case 5:{if(r()<.45){const s=4+r()*4|0,d=r()<.5;for(let i=-s;i<=s;i++){const hh=Math.round(Math.sqrt(s*s-i*i)*1.15);for(let t=0;t<2;t++)for(let w=0;w<2;w++)set(x+(d?i:w),y+hh+t-1,z+(d?w:i),29);if(Math.abs(i)>=s-1)for(let q=-3;q<=hh;q++)for(let w=0;w<2;w++)set(x+(d?i:w),y+q,z+(d?w:i),29);}}else{const n=2+r()*3|0;for(let i=0;i<n;i++)set(x,y+i,z,42);}break;}
    case 6:{if(r()<.5){const h=5+r()*6|0,R=3;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const d=a*a+b*b;if(d<=R*R+1){if(d<=5)set(x+a,y+h,z+b,28);else set(x+a,y+h-1,z+b,28);}}trunk(h,27);}else{const h=5+r()*3|0;blob(x,y+h,z,3,2,22);for(let i=0;i<7;i++){const a=(r()*7|0)-3,b=(r()*7|0)-3;for(let k=1;k<4;k++)set(x+a,y+h-2-k,z+b,109,0,false);}trunk(h,21);}break;}
    case 7:{const h=8+r()*6|0;for(let i=2;i<=h;i++){const R=Math.max(0,Math.max(i<h?1:0,Math.round((h-i)/h*3.4)-(i%2)));for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(a*a+b*b<=R*R+.5)set(x+a,y+i,z+b,24,0,false);}set(x,y+h+1,z,24,0,false);trunk(h,23);break;}
    case 9:{const h=3+r()*4|0;for(let i=0;i<h;i++)set(x,y+i,z,r()<.15?30:11);if(r()<.5)set(x+1,y,z,11);if(r()<.4)set(x,y,z+1,11);break;}
    case 10:{const h=5+r()*3|0;const a=r()*6.28;let X=x,Z=z;for(let i=0;i<h;i++){set(X,y+i,Z,25);if(i>1&&r()<.45){X+=Math.round(Math.cos(a));Z+=Math.round(Math.sin(a));set(X,y+i,Z,25);}}for(let i=-4;i<=4;i++)for(let k=-4;k<=4;k++){const d=i*i+k*k;if(d<17){set(X+i,y+h,Z+k,26,0,false);if(d<8)set(X+i,y+h+1,Z+k,26,0,false);if(d>9&&r()<.4)set(X+i,y+h-1,Z+k,26,0,false);}}break;}
    case 13:{const h=20+r()*10|0;for(let i=8;i<=h+1;i++){const R=Math.max(1,Math.round((h+3-i)/h*4.6)-(i%3?1:0));for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(a*a+b*b<=R*R+1&&(i%3!==1||a*a+b*b<3))set(x+a,y+i,z+b,24,0,false);}for(let i=0;i<h;i++){set(x,y+i,z,153);if(i<h*.75){set(x+1,y+i,z,153);set(x,y+i,z+1,153);set(x+1,y+i,z+1,153);}}for(const[a,b]of[[-1,0],[2,1],[0,-1],[1,2]])set(x+a,y,z+b,153);break;}
    case 8:{const h=6+r()*4|0;for(let i=2;i<=h;i++){const R=Math.max(0,Math.max(i<h?1:0,Math.round((h-i)/h*3)-(i%2)));for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(a*a+b*b<=R*R)set(x+a,y+i,z+b,24,0,false);}set(x,y+h+1,z,24,0,false);trunk(h,23);break;}
    default:{const h=4+r()*4|0;blob(x,y+h,z,3,2,22);blob(x+(r()*3|0)-1,y+h+2,z+(r()*3|0)-1,2,1,22);trunk(h,21);}
  }
}
function spire(set,s){const{x,y,z}=s;
  for(let i=-10;i<=10;i++)for(let k=-10;k<=10;k++){const d=Math.hypot(i,k);if(d<=10.3){for(let j=1;j<9;j++)set(x+i,y+j,z+k,0);set(x+i,y,z+k,d>9.2?101:(Math.round(d)%4===0?102:48));for(let j=1;j<5;j++)set(x+i,y-j,z+k,1);}}
  for(let a=0;a<6;a++){const X=x+Math.round(Math.cos(a*Math.PI/3)*8),Z=z+Math.round(Math.sin(a*Math.PI/3)*8),h=4+(s.q(20+a)*5|0);for(let j=1;j<=h;j++)set(X,y+j,Z,j===h?102:101);}
  // the spire: four leaning ribs that meet above a floating core
  for(let j=1;j<=24;j++){const R=Math.round(4.6*Math.pow(1-j/25,.7)+(j>18?0:.4));for(const[a,c]of[[1,1],[-1,1],[1,-1],[-1,-1]]){set(x+a*R,y+j,z+c*R,j%6===0?102:101);if(j<16)set(x+a*R,y+j,z+c*(R-1),101);}if(j>20)set(x,y+j,z,101);}
  set(x,y+25,z,102);for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)set(x+i,y+1,z+k,i||k?101:102,i||k?1:0);set(x,y+3,z,100);
}
function house(set,X,Y,Z,w,d,h,wall,post,door,kind){
  for(let i=-1;i<=w;i++)for(let k=-1;k<=d;k++)for(let j=0;j<h+5;j++)set(X+i,Y+1+j,Z+k,0);
  for(let i=0;i<w;i++)for(let k=0;k<d;k++){set(X+i,Y,Z+k,43);for(let j=1;j<4;j++)set(X+i,Y-j,Z+k,49);const e=i===0||k===0||i===w-1||k===d-1,c=(i===0||i===w-1)&&(k===0||k===d-1);if(e)for(let j=1;j<=h;j++)set(X+i,Y+j,Z+k,c?post:(j===2&&((i===(w>>1)&&k!==0)||(k===(d>>1))))?52:wall);}
  const dx=X+(w>>1);set(dx,Y+1,Z,61,0);set(dx,Y+2,Z,61,0);
  for(let l=0;l<=(d+1>>1);l++)for(let i=-1;i<=w;i++){const a=Z-1+l,b=Z+d-l;if(a<=b){set(X+i,Y+h+1+l,a,117,a===b?0:3);set(X+i,Y+h+1+l,b,117,a===b?0:3|2<<3);if((i===0||i===w-1))for(let k=a+1;k<b;k++)set(X+i,Y+h+1+l,k,wall);}}
  set(X+1,Y+1,Z+d-2,60);set(X+w-2,Y+1,Z+d-2,59,3);set(X+w-2,Y+1,Z+1,[55,56,118,119][kind%4]);set(X+1,Y+2,Z+1,kind%2?53:54);set(X+1,Y+1,Z+1,118);
}
function hamlet(set,s,g){const{x,y,z}=s;const wall=[70,50,72,74,71][s.q(9)*5|0],post=[17,21,25,19][s.q(8)*4|0];
  for(let i=-24;i<=24;i++)for(let k=-24;k<=24;k++){const d=Math.hypot(i,k);if((Math.abs(i)<2||Math.abs(k)<2)&&d<23||d<6){set(x+i,y,z+k,hash3(g.seed,x+i,2,z+k)<.7?6:49);set(x+i,y-1,z+k,1);for(let j=1;j<4;j++)set(x+i,y+j,z+k,0);}}
  // square: a well with a lantern
  for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){const e=Math.max(Math.abs(i),Math.abs(k));if(e===2)set(x+i,y+1,z+k,48,Math.abs(i)===2&&Math.abs(k)===2?0:1);else{set(x+i,y,z+k,9);set(x+i,y-1,z+k,48);}}
  for(const[a,b]of[[2,2],[-2,2],[2,-2],[-2,-2]])for(let j=2;j<5;j++)set(x+a,y+j,z+b,post);for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++)if(Math.max(Math.abs(i),Math.abs(k))<3||true)set(x+i,y+5,z+k,117,1);set(x,y+4,z,53);
  [[5,5],[-12,6],[6,-13],[-13,-13]].forEach(([a,b],i)=>house(set,x+a,y,z+b,7+(s.q(i+30)*2|0),7,3,wall,post,0,i+(s.q(4)*4|0)));
  // garden plot
  for(let i=0;i<7;i++)for(let k=0;k<5;k++){const X=x+15+i,Z=z+3+k;for(let j=1;j<4;j++)set(X,y+j,Z,0);set(X,y,Z,k===2?9:106,0);set(X,y-1,Z,2);if(k!==2)set(X,y+1,Z,k<2?107:108,3);}
  for(const[a,b]of[[3,12],[-3,-12],[12,-3],[-12,3]]){set(x+a,y+1,z+b,43,7);set(x+a,y+2,z+b,43,7);set(x+a,y+3,z+b,53);}
}
function ruin(set,s){const{x,y,z}=s,t=s.q(5);const w=5+(t*3|0);for(let i=-w;i<=w;i++)for(let k=-w;k<=w;k++){const e=Math.max(Math.abs(i),Math.abs(k)),q=s.q(i*31+k*7+50);if(q<.8)set(x+i,y,z+k,q<.4?48:49);if(e===w){const h=(q*6|0)-((i+k)&1);for(let j=1;j<=h;j++)set(x+i,y+j,z+k,j%3===0?101:s.q(j+i*k)<.3?49:48);}else if(q>.95)set(x+i,y+1,z+k,119);}
  if(t<.5){for(let j=1;j<7;j++)for(const[a,b]of[[2,2],[-2,2],[2,-2],[-2,-2]])set(x+a,y+j,z+b,101,5);for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++)if(s.q(i*5+k)<.75)set(x+i,y+7,z+k,48,1);}
  set(x,y+1,z,59,1);set(x+1,y+1,z,54);}
function vault(set,s,top){const{x,y,z}=s,W=7,L=9;for(let i=-W;i<=W;i++)for(let k=-L;k<=L;k++)for(let j=-1;j<=7;j++){const e=Math.abs(i)===W||Math.abs(k)===L||j===-1||j===7;set(x+i,y+j,z+k,e?(s.q(i*3+k*11+j)<.12?102:112):0);}
  for(const a of[-4,4])for(let k=-6;k<=6;k+=4){for(let j=0;j<7;j++)set(x+a,y+j,z+k,101);set(x+a+(a>0?-1:1),y+3,z+k,79);}
  set(x,y,z,113);set(x-1,y,z+L-1,59,2);set(x+1,y,z+L-1,59,2);for(let i=0;i<5;i++)set(x-5+i*2,y,z-L+1,119);for(let j=0;j<3;j++){set(x,y+j,z-L,0);set(x+1,y+j,z-L,0);}
  for(let Y=y;Y<=top;Y++){set(x+W-1,Y,z,62,8);if(Y>y+7)for(const[a,c]of[[1,0],[0,1],[0,-1]])set(x+W-1+a,Y,z+c,Y>top-1?49:112);if(Y>y+7)set(x+W-2,Y,z,Y>top-1?49:112);}
  for(let i=1;i<4;i++)set(x+W-1,top+i,z,0);set(x+W,top+1,z+1,54);
}

// Hushkeep: four fighting floors, a stair that winds up the inside, and a prize under the crown
function keep(set,s){const{x,y,z}=s,R=9,FH=7;for(let f=0;f<4;f++){const Y=y+f*FH,r=f===3?7:R;for(let i=-r-1;i<=r+1;i++)for(let k=-r-1;k<=r+1;k++){const m=Math.max(Math.abs(i),Math.abs(k)),c=Math.abs(i)===Math.abs(k);if(m>r)continue;for(let j=1;j<=FH;j++)set(x+i,Y+j,z+k,m===r?(j===4&&!c&&(i+k)%4===0?52:c||j===FH?101:s.q(i*7+k*3+j+f*50)<.1?102:112):0);set(x+i,Y,z+k,m===r?101:f===0?112:s.q(i*3+k*5+f)<.08?102:48);if(f===0)for(let j=1;j<4;j++)set(x+i,Y-j,z+k,112);}
    if(f<3){set(x+3,Y+1,z,113);set(x-4,Y+1,z+(f%2?-4:4),119);set(x+5,Y+1,z+(f%2?-5:5),59,f===2?2:1);}for(const[a,b]of[[4,4],[-4,-4]])set(x+a,Y+FH-1,z+b,81);}
  // stairs go in last, so each one cuts its own gap in the floor above
  for(let f=0;f<3;f++){const Y=y+f*FH;
    if(f<3){const e=(f===2?6:R)-2,sd=f%2?1:-1;for(let j=1;j<=FH;j++){const i=-e+j;set(x+i,Y+j,z+sd*e,48,3|3<<3);for(let q=1;q<j;q++)if(q>j-3)set(x+i,Y+q,z+sd*e,48);for(let q=1;q<4;q++)set(x+i,Y+j+q,z+sd*e,0);}}
  }
  const T=y+4*FH;for(let i=-7;i<=7;i++)for(let k=-7;k<=7;k++){const m=Math.max(Math.abs(i),Math.abs(k));set(x+i,T,z+k,m===7?101:112);if(m===7&&(i+k)%2===0)set(x+i,T+1,z+k,101);}set(x,y+3*FH+1,z,59,2);set(x+1,y+3*FH+1,z,59,6);set(x-2,y+3*FH+1,z,105);for(let j=1;j<4;j++)for(let i=-1;i<2;i++)set(x+i,y+j,z-R,0);for(let i=-1;i<2;i++)set(x+i,y+4,z-R,102);}
