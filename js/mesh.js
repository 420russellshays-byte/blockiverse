// Lighting and meshing. Light is worked out from scratch over a 48x48 area each time, so it can never go stale.
'use strict';
const W=48,LEAFATT=1;
const OPQ=new Uint8Array(256),TRN=new Uint8Array(256),CUT=new Uint8Array(256),ATT=new Uint8Array(256),FLD=new Uint8Array(256),EM=new Uint8Array(256);
D.B.forEach(b=>{if(!b)return;OPQ[b.id]=b.opaque?1:0;TRN[b.id]=b.trans?1:0;CUT[b.id]=b.leaf?1:0;ATT[b.id]=b.leaf?2:b.id===9||b.id===8?2:1;FLD[b.id]=b.shape==='fluid'?1:0;EM[b.id]=b.em||0;});
const isOpq=(id,m)=>OPQ[id]&&!(D.B[id].build&&(m&7));
const FN=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const FC=[[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
const GT=BIOMES.map(b=>hex(b.g)),WT=BIOMES.map(b=>hex(b.w)),PAINT={};D.B.forEach(b=>{if(b&&b.paint)PAINT[b.id]=hex(b.paint);});
class Buf{constructor(q){this.cap=q;this.ab=new ArrayBuffer(q*80);this.s=new Int16Array(this.ab);this.b=new Uint8Array(this.ab);this.n=0;}
  need(){if(this.n+8<this.cap*4)return;const o=this.b;this.cap*=2;this.ab=new ArrayBuffer(this.cap*80);this.s=new Int16Array(this.ab);this.b=new Uint8Array(this.ab);this.b.set(o);}
  v(x,y,z,layer,u,v,nf,fl,s,r,g,bl,tr,tg,tb,ao){const i=this.n++,p=i*10,q=i*20;this.s[p]=x;this.s[p+1]=y;this.s[p+2]=z;this.s[p+3]=layer;const b=this.b;b[q+8]=u;b[q+9]=v;b[q+10]=nf;b[q+11]=fl;b[q+12]=s;b[q+13]=r;b[q+14]=g;b[q+15]=bl;b[q+16]=tr;b[q+17]=tg;b[q+18]=tb;b[q+19]=ao;}
  out(){return this.ab.slice(0,this.n*20);}}
const solidB=new Buf(16000),transB=new Buf(4000);
let P,M,SK,LR,LG,LB,Q=new Int32Array(1<<20);
// nb: nine {b,m,biome} chunks in z,x order. Returns vertex buffers plus the light of the middle chunk
function meshChunk(nb,under){
  let top=0;for(const c of nb){let i=32767;while(i>0&&!c.b[i])i--;top=Math.max(top,i>>8);}
  const HH=Math.min(H,top+3),A=W*W,N=A*HH;
  if(!P||P.length<A*H){P=new Uint8Array(A*H);M=new Uint8Array(A*H);SK=new Uint8Array(A*H);LR=new Uint8Array(A*H);LG=new Uint8Array(A*H);LB=new Uint8Array(A*H);}
  SK.fill(0);LR.fill(0);LG.fill(0);LB.fill(0);
  for(let cz=0;cz<3;cz++)for(let cx=0;cx<3;cx++){const c=nb[cz*3+cx];for(let y=0;y<HH;y++)for(let z=0;z<16;z++){const s=y<<8|z<<4,d=(y*W+cz*16+z)*W+cx*16;for(let x=0;x<16;x++){P[d+x]=c.b[s+x];M[d+x]=c.m[s+x];}}}
  // sky light: full columns first, then spread sideways from their edges
  let h=0,t=0;const QM=Q.length-1;
  for(let z=0;z<W;z++)for(let x=0;x<W;x++){let i=(HH-1)*A+z*W+x,l=15;for(let y=HH-1;y>=0&&l>0;y--,i-=A){const id=P[i];if(OPQ[id]&&isOpq(id,M[i]))break;if(id&&ATT[id]>1)l-=ATT[id]-1;else if(id&&D.B[id].build)l-=0;if(l<=0)break;SK[i]=l;}}
  for(let y=0;y<HH;y++)for(let z=0;z<W;z++)for(let x=0;x<W;x++){const i=(y*W+z)*W+x,l=SK[i];if(l>1&&((x&&SK[i-1]<l-1)||(x<W-1&&SK[i+1]<l-1)||(z&&SK[i-W]<l-1)||(z<W-1&&SK[i+W]<l-1)||(y&&SK[i-A]<l-1)))Q[t++&QM]=i;}
  while(h<t){const i=Q[h++&QM],l=SK[i],x=i%W,z=(i/W|0)%W,y=i/A|0;if(l<2)continue;
    for(let d=0;d<6;d++){let j;if(d===0){if(x===W-1)continue;j=i+1;}else if(d===1){if(!x)continue;j=i-1;}else if(d===2){if(y===HH-1)continue;j=i+A;}else if(d===3){if(!y)continue;j=i-A;}else if(d===4){if(z===W-1)continue;j=i+W;}else{if(!z)continue;j=i-W;}
      const id=P[j];if(OPQ[id]&&isOpq(id,M[j]))continue;const n=l-ATT[id];if(n>SK[j]){SK[j]=n;Q[t++&QM]=j;}}}
  // coloured block light
  h=t=0;for(let i=0;i<N;i++){const id=P[i];if(!id)continue;const L=lightOf(id,M[i]);if(L){LR[i]=L[0];LG[i]=L[1];LB[i]=L[2];Q[t++&QM]=i;}}
  while(h<t){const i=Q[h++&QM],r=LR[i],g=LG[i],b=LB[i],x=i%W,z=(i/W|0)%W,y=i/A|0;if(r<2&&g<2&&b<2)continue;
    for(let d=0;d<6;d++){let j;if(d===0){if(x===W-1)continue;j=i+1;}else if(d===1){if(!x)continue;j=i-1;}else if(d===2){if(y===HH-1)continue;j=i+A;}else if(d===3){if(!y)continue;j=i-A;}else if(d===4){if(z===W-1)continue;j=i+W;}else{if(!z)continue;j=i-W;}
      const id=P[j];if(OPQ[id]&&isOpq(id,M[j]))continue;const a=ATT[id];let ch=0;if(r-a>LR[j]){LR[j]=r-a;ch=1;}if(g-a>LG[j]){LG[j]=g-a;ch=1;}if(b-a>LB[j]){LB[j]=b-a;ch=1;}if(ch)Q[t++&QM]=j;}}
  // biome tints blended over a 5x5 area
  const tint=T=>{const o=new Uint8Array(17*17*3);for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){let r=0,g=0,b=0;for(let dz=-3;dz<3;dz+=1)for(let dx=-3;dx<3;dx+=1){const X=16+x+dx,Z=16+z+dz,c=T[nb[(Z>>4)*3+(X>>4)].biome[(Z&15)<<4|(X&15)]];r+=c[0];g+=c[1];b+=c[2];}const i=(z*17+x)*3;o[i]=r/36;o[i+1]=g/36;o[i+2]=b/36;}return o;};
  const gt=tint(GT),wt=tint(WT);solidB.n=0;transB.n=0;
  const op=i=>i<0||i>=N?0:(OPQ[P[i]]&&isOpq(P[i],M[i])?1:0);
  const vs=[0,0,0,0],vr=[0,0,0,0],vg=[0,0,0,0],vb=[0,0,0,0],va=[0,0,0,0],last=[null,null,null,null,null,null];
  const face=(B,x,y,z,i,d,layer,tm,fl,ytop)=>{ // full block face with smooth light, corner shading and edge highlights
    const n=FN[d],C=FC[d],c0=C[0],c1=C[1],c3=C[3],off=(a,b,c)=>a+(b*W+c)*W,no=off(n[0],n[1],n[2]),uo=off(c1[0]-c0[0],c1[1]-c0[1],c1[2]-c0[2]),vo=off(c3[0]-c0[0],c3[1]-c0[1],c3[2]-c0[2]),f=i+no;let same=true;
    for(let k=0;k<4;k++){const su=k===1||k===2?uo:-uo,sv=k>1?vo:-vo,a=op(f+su),b=op(f+sv),c=op(f+su+sv);va[k]=a&&b?0:3-a-b-c;let cnt=0,s=0,r=0,g=0,bl=0;const add=j=>{if(j<0||j>=N){s+=15;cnt++;return;}cnt++;s+=SK[j];r+=LR[j];g+=LG[j];bl+=LB[j];};add(f);if(!a)add(f+su);if(!b)add(f+sv);if(!c&&!(a&&b))add(f+su+sv);vs[k]=s*17/cnt|0;vr[k]=r*17/cnt|0;vg[k]=g*17/cnt|0;vb[k]=bl*17/cnt|0;if(k&&(vs[k]!==vs[0]||vr[k]!==vr[0]||vg[k]!==vg[0]||vb[k]!==vb[0]||va[k]!==va[0]))same=false;}
    let e=0;if(!CUT[P[i]]){const cv=o=>!op(i+o)&&!op(f+o)&&P[i+o]!==P[i];if(cv(-uo))e|=1;if(cv(uo))e|=2;if(cv(-vo))e|=4;if(cv(vo))e|=8;}
    const T=tm===1?gt:tm===2?wt:null,pc=PAINT[P[i]],tq=(k)=>{if(pc)return pc;if(!T)return[255,255,255];const q=((z+C[k][2])*17+x+C[k][0])*3;return[T[q],T[q+1],T[q+2]];};
    const t0=tq(0);if(T&&same)for(let k=1;k<4;k++){const q=tq(k);if(q[0]!==t0[0]||q[1]!==t0[1]||q[2]!==t0[2])same=false;}
    const L=last[d];
    if(d>1&&same&&!e&&va[0]===3&&L&&L.B===B&&L.x===x-1&&L.y===y&&L.z===z&&L.layer===layer&&L.n<14&&L.s===vs[0]&&L.r===vr[0]&&L.g===vg[0]&&L.b===vb[0]&&L.t[0]===t0[0]&&L.t[1]===t0[1]&&L.t[2]===t0[2]&&L.fl===fl){
      const v=L.v,S=B.s,b=B.b;if(d===5){S[v*10]+=16;S[(v+3)*10]+=16;}else{S[(v+1)*10]+=16;S[(v+2)*10]+=16;}b[(v+1)*20+8]+=16;b[(v+2)*20+8]+=16;L.x=x;L.n++;return;}
    B.need();const v0=B.n,fp=va[0]+va[2]<va[1]+va[3]?1:0,nf=d|e<<3;
    for(let q=0;q<4;q++){const k=(q+fp)&3,c=C[k],tt=tq(k);B.v((x+c[0])*16,ytop!==undefined&&c[1]?y*16+ytop:(y+c[1])*16,(z+c[2])*16,layer,k===1||k===2?16:0,k>1?16:0,nf,fl,vs[k],vr[k],vg[k],vb[k],tt[0],tt[1],tt[2],[95,150,205,255][va[k]]);}
    last[d]=same&&!e&&!fp&&va[0]===3?{B,x,y,z,layer,n:1,s:vs[0],r:vr[0],g:vg[0],b:vb[0],t:t0,fl,v:v0}:null;};
  const boxFace=(B,x,y,z,i,bx,d,layer,t,fl)=>{const C=FC[d],n=FN[d];const s=Math.min(255,SK[i]*17),r=LR[i]*17,g=LG[i]*17,b=LB[i]*17;B.need();
    for(let k=0;k<4;k++){const c=C[k],px=c[0]?bx[3]:bx[0],py=c[1]?bx[4]:bx[1],pz=c[2]?bx[5]:bx[2];let u,v;if(d<2){u=d?pz:16-pz;v=py;}else if(d<4){u=px;v=d===2?16-pz:pz;}else{u=d===4?px:16-px;v=py;}
      B.v(x*16+px,y*16+py,z*16+pz,layer,Math.max(0,u),Math.max(0,v),d,fl,s,r,g,b,t[0],t[1],t[2],255);}};
  const WHITE=[255,255,255],spark=id=>id>=90&&id<=99;
  for(let y=0;y<HH-1;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){
    const i=((y*W)+z+16)*W+x+16,id=P[i];if(!id)continue;const b=D.B[id],m=M[i];const cube=b.shape==='cube'&&!(b.build&&(m&7));
    let em=EM[id];if((id===93||id===90)&&!(m&1))em=0;else if(id===93||id===90)em=15;if(id===113)em=13;
    if(cube){const B=TRN[id]?transB:solidB;
      for(let d=0;d<6;d++){const n=FN[d];if(y===0&&d===3)continue;const j=i+n[0]+(n[1]*W+n[2])*W,q=P[j];if(op(j))continue;if(q===id&&TRN[id])continue;if(CUT[id]&&q===id&&d!==2&&((x+y+z)&1))continue;
        const layer=d===2?b.top:d===3?b.bot:b.side;const side=id===3&&d!==2;face(B,x,y,z,i,d,layer,b.tint===1?(d===2?1:side&&d!==3?1:0):0,em|(CUT[id]?16:0)|(id===3&&d!==2&&d!==3?64:0));}
      continue;}
    if(b.shape==='fluid'){const w=id===9,B=w?transB:solidB,S=q=>{const t=P[q];return t===id||w&&(t===115||t===114);},up=S(i+A);const lv=(q)=>S(q)?(S(q+A)?16:P[q]!==id?14:14-(M[q]&7)*1.7):-1;
      const hc=[0,0,0,0];for(let k=0;k<4;k++){const c=[[0,0],[1,0],[1,1],[0,1]][k];let s=0,n=0,full=false;for(let a=-1;a<=0;a++)for(let e=-1;e<=0;e++){const v=lv(i+c[0]+a+(c[1]+e)*W);if(v===16)full=true;if(v>=0){s+=v;n++;}else if(!op(i+c[0]+a+(c[1]+e)*W)){s+=1;n+=.4;}}hc[k]=up||full?16:Math.max(1,s/n);}
      const hh=(cx,cz)=>hc[cx?(cz?2:1):(cz?3:0)]|0;const T=w?wt:null;const fl=em|32;
      for(let d=0;d<6;d++){const n=FN[d],j=i+n[0]+(n[1]*W+n[2])*W,q=P[j];if(S(j))continue;if(d===2?up:op(j))continue;if(y===0&&d===3)continue;if(w&&q===8)continue;const C=FC[d];
        const f=d===2&&op(j)?i:j;for(let pass=0;pass<(w&&d===2?2:1);pass++){B.need();for(let k0=0;k0<4;k0++){const k=pass?3-k0:k0,c=C[k];const q3=((z+c[2])*17+x+c[0])*3;B.v((x+c[0])*16,y*16+(c[1]?hh(c[0],c[2]):0),(z+c[2])*16,b.side,k===1||k===2?16:0,k>1?16:0,d,fl,Math.max(SK[f],SK[i])*17,LR[f]*17,LG[f]*17,LB[f]*17,T?T[q3]:255,T?T[q3+1]:255,T?T[q3+2]:255,255);}}}
      continue;}
    if(b.shape==='cross'){let layer=b.side;if(b.crop)layer+=0,layer=D.texI[b.key+Math.min(3,m&3)];if(id===41)layer=(m&1)?b.side:D.texI.bushbare;const q=(z*17+x)*3,t=b.tint?[gt[q],gt[q+1],gt[q+2]]:WHITE;const s=SK[i]*17,r=LR[i]*17,g=LG[i]*17,bl=LB[i]*17;
      const hs=((x*7349+z*9151+y*31)>>2)&7,ox=b.crop||id===110?0:(hs&3)-1.5,oz=b.crop?0:(hs>>1)-1.5,hgt=id===36?13+(hs&3):16;const fl=em|(b.wave&&id!==110?16:0);const yb=P[i-A]===106?-1:0;
      for(const[a,e]of[[[1,1],[15,15]],[[15,1],[1,15]]])for(let s2=0;s2<2;s2++){solidB.need();const p=s2?[e,a]:[a,e];for(let k=0;k<4;k++){const c=k===1||k===2?p[1]:p[0],v=k>1;solidB.v(x*16+c[0]+ox,y*16+(v?hgt:0)+yb,z*16+c[1]+oz,layer,k===1||k===2?16:0,v?16:0,6,fl|(v?0:0),s,r,g,bl,t[0],t[1],t[2],v?255:150);}}
      continue;}
    if(b.shape==='wire'){const c=m&1?[255,255,255]:[90,110,140],con=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(n=>spark(P[i+n[0]+n[2]*W])||spark(P[i+n[0]+n[2]*W-A])||spark(P[i+n[0]+n[2]*W+A]));
      const bs=[[6,0,6,10,1,10]];if(con[0])bs.push([10,0,7,16,1,9]);if(con[1])bs.push([0,0,7,6,1,9]);if(con[2])bs.push([7,0,10,9,1,16]);if(con[3])bs.push([7,0,0,9,1,6]);
      [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].forEach((n,k)=>{const j=i+n[0]+n[2]*W;if(op(j)&&spark(P[j+A]))bs.push([[15,0,7,16,17,9],[0,0,7,1,17,9],[7,0,15,9,17,16],[7,0,0,9,17,1]][k]);});
      for(const q of bs)for(let d=0;d<6;d++)if(d!==3)boxFace(solidB,x,y,z,i,q,d,b.side,c,em);continue;}
    if(b.shape==='axle'){const bs=[[6,6,6,10,10,10]];FN.forEach((n,k)=>{const q=P[i+n[0]+(n[1]*W+n[2])*W];if(q>=140&&q<=149&&q!==147&&q!==148)bs.push([[10,7,7,16,9,9],[0,7,7,6,9,9],[7,10,7,9,16,9],[7,0,7,9,6,9],[7,7,10,9,9,16],[7,7,0,9,9,6]][k]);});for(const q of bs)for(let d=0;d<6;d++)boxFace(solidB,x,y,z,i,q,d,b.side,WHITE,0);continue;}
    // everything else is made of boxes
    const t=PAINT[id]||WHITE,B=TRN[id]?transB:solidB;if(id===94&&(m&1)){continue;}
    boxesOf(id,m).forEach((q,qi)=>{for(let d=0;d<6;d++){const n=FN[d],edge=[q[3]>=16,q[0]<=0,q[4]>=16,q[1]<=0,q[5]>=16,q[2]<=0][d];const j=i+n[0]+(n[1]*W+n[2])*W;if(edge&&op(j))continue;let layer=d===2?b.top:d===3?b.bot:b.side,e2=em;if(id===91){e2=qi&&m&1?15:0;layer=qi?D.texI.lampblock:b.side;}if(q[6])layer=b.bot;
      boxFace(B,x,y,z,i,q,d,layer,t,e2);}
      });
    if(b.shape==='node'){const r=(m>>3)&3;boxFace(solidB,x,y,z,i,rotBox([6,4,2,10,6,5],r),2,D.texI.lampblock,m&1?[90,240,255]:[70,80,110],m&1?15:0);for(const d of[0,1,4,5])boxFace(solidB,x,y,z,i,rotBox([6,4,2,10,6,5],r),d,D.texI.lampblock,m&1?[90,240,255]:[70,80,110],m&1?15:0);}
  }
  const light=new Uint16Array(32768).fill(0xF000&0);for(let y=0;y<H;y++)for(let z=0;z<16;z++)for(let x=0;x<16;x++){const o=y<<8|z<<4|x;if(y>=HH){light[o]=15;continue;}const i=(y*W+z+16)*W+x+16;light[o]=SK[i]|LR[i]<<4|LG[i]<<8|LB[i]<<12;}
  return{solid:solidB.out(),trans:transB.out(),light,top:HH};
}
tex('bushbare');
// Mesh of one block on its own, for items, hands and falling blocks
function meshSolo(id,m=0){const mk=()=>({b:new Uint8Array(32768),m:new Uint8Array(32768),biome:new Uint8Array(256).fill(2)});const n=[];for(let i=0;i<9;i++)n.push(mk());const at=1<<8|8<<4|8;n[4].b[at]=id;n[4].m[at]=m;const o=meshChunk(n);const s=new Int16Array(o.solid.byteLength?o.solid:o.trans);for(let i=0;i<s.length;i+=10){s[i]-=136;s[i+1]-=24;s[i+2]-=136;}return s.buffer;}

// player-made blocks can glow
// blocks that came with an add-on, told to the page and to every worker in the same order
function addBlocks(L){for(const[id,key,name,t,o]of L){const b=block(id,key,name,t,o);b.mod=1;OPQ[id]=b.opaque?1:0;TRN[id]=b.trans?1:0;CUT[id]=b.leaf?1:0;ATT[id]=b.leaf?2:1;FLD[id]=0;EM[id]=b.em||0;}}
function setCustom(i,c){const b=D.B[130+i];b.light=c.glow?hexLight(c.glow):null;b.em=c.glow?14:0;EM[130+i]=b.em;if(c.name){b.name=c.name;D.I[130+i].name=c.name;}}
function hexLight(h){const v=hex(h),m=Math.max(...v,1);return v.map(a=>Math.max(1,Math.round(a/m*14)));}

// Far lands: a light, stepped picture of a 128-block square, 8 blocks to a step
function meshFar(G,tx,tz){const S=8,N=16,B=new Buf(1400),T={};const get=(i,k)=>{const q=i+','+k;return T[q]||(T[q]=G.col(tx*128+i*S+4,tz*128+k*S+4));};const Wh=[255,255,255];
  const f=(x0,y0,z0,x1,y1,z1,lay,t,skip)=>{for(let d=0;d<6;d++){if(d===3||skip&&skip[d])continue;const C=FC[d];B.need();for(let k=0;k<4;k++){const c=C[k];B.v((c[0]?x1:x0)*16,(c[1]?y1:y0)*16,(c[2]?z1:z0)*16,lay,k===1||k===2?64:0,k>1?64:0,d,0,255,0,0,0,t[0],t[1],t[2],d===2?255:205);}}};
  for(let k=0;k<N;k++)for(let i=0;i<N;i++){const c=get(i,k),bi=BIOMES[c.b],x=i*S,z=k*S,water=c.h<SEA,h=water?SEA+.8:Math.floor(c.h)+1;const nb=[[1,0],[-1,0],null,null,[0,1],[0,-1]].map(q=>{if(!q)return false;const n=get(i+q[0],k+q[1]);return(n.h<SEA?SEA+.8:Math.floor(n.h)+1)>=h;});
    const lay=water?D.texI.water:c.b===8&&c.h>84?D.texI.snow:c.b===8&&c.amp>5?D.texI.slate:D.B[bi.top].top,t=water?hex(bi.w).map(v=>v*.8):bi.top===3&&!(c.b===8&&c.h>84)?hex(bi.g):Wh;f(x,h-20,z,x+S,h,z+S,lay,t,nb);
    const den=[0,0,.13,.5,.5,0,.4,.38,.05,.1,.36,0,.05,.6][c.b]||0,q=hash3(G.seed,tx*16+i,61,tz*16+k);if(!water&&c.amp<=0&&!c.flat&&q<den*1.5){const lf=[22,22,22,18,20,22,28,24,24,11,26,22,22,24][c.b],tall=[7,7,7,8,13,6,9,12,9,4,7,7,7,24][c.b],w=[5,5,5,5,3,4,5,4,4,2,6,4,5,6][c.b],ox=x+1+q*20%3,oz=z+1+q*70%3;f(ox,h+tall*.4,oz,ox+w,h+tall,oz+w,D.B[lf].side,Wh);f(ox+w/2-.5,h,oz+w/2-.5,ox+w/2+.5,h+tall*.5,oz+w/2+.5,D.texI.broadbark,Wh);}}
  return B.out();}

// Sorts the faces of a finished chunk by height (eight floors of 16) and by the way they point, and works out which sides of
// each floor can be seen from which others. The game uses that to leave out everything that cannot be seen: the backs of
// blocks, and caves closed in by rock.
function sortMesh(r,nb){
  const n=r.solid.byteLength/80,src=new Uint32Array(r.solid),b=new Uint8Array(r.solid),s=new Int16Array(r.solid),key=new Uint8Array(n),seg=new Uint32Array(57);let sun=0;
  for(let q=0;q<n;q++){const p=q*80;let y0=32767,y1=-32768;for(let k=0;k<4;k++){const y=s[q*40+k*10+1];if(y<y0)y0=y;if(y>y1)y1=y;}let d=b[p+10]&7;if(b[p+11]&32||d>5)d=6;
    const f=Math.max(0,Math.min(7,((y0+y1)/2+(d===2?-1:d===3?1:0))>>8));key[q]=f*7+d;seg[key[q]+1]++;if(b[p+12]|b[p+32]|b[p+52]|b[p+72])sun|=1<<f;}
  for(let i=0;i<56;i++)seg[i+1]+=seg[i];const at=seg.slice(),out=new Uint32Array(src.length);for(let q=0;q<n;q++){const o=at[key[q]]++*20,a=q*20;for(let i=0;i<20;i++)out[o+i]=src[a+i];}
  // which sides of a floor are joined by open space: a flood through everything that is not solid
  const c=nb[4],con=new Uint8Array(48),seen=new Uint8Array(4096),st=new Int16Array(4096);
  for(let f=0;f<8;f++){const B=f<<12;let open=0;for(let i=0;i<4096;i++){const o=isOpq(c.b[B+i],c.m[B+i])?1:0;seen[i]=o;open+=1-o;}
    if(open>3840){con.fill(63,f*6,f*6+6);continue;} // a sixteenth or less of it is solid: too little to hide anything
    for(let i0=0;i0<4096;i0++){const x0=i0&15,z0=i0>>4&15,y0=i0>>8;if(seen[i0]||!(x0===0||x0===15||z0===0||z0===15||y0===0||y0===15))continue;let t=0,m=0;st[t++]=i0;seen[i0]=1;
      while(t){const i=st[--t],x=i&15,z=i>>4&15,y=i>>8;
        if(x===15)m|=1;else if(!seen[i+1]){seen[i+1]=1;st[t++]=i+1;}if(x===0)m|=2;else if(!seen[i-1]){seen[i-1]=1;st[t++]=i-1;}
        if(y===15)m|=4;else if(!seen[i+256]){seen[i+256]=1;st[t++]=i+256;}if(y===0)m|=8;else if(!seen[i-256]){seen[i-256]=1;st[t++]=i-256;}
        if(z===15)m|=16;else if(!seen[i+16]){seen[i+16]=1;st[t++]=i+16;}if(z===0)m|=32;else if(!seen[i-16]){seen[i-16]=1;st[t++]=i-16;}}
      for(let e=0;e<6;e++)if(m>>e&1)con[f*6+e]|=m;}}
  r.solid=out.buffer;r.seg=seg;r.con=con;r.sun=sun;return r;}
