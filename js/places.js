// Things to find, made by rule instead of by hand: cave lands, many-roomed delves, whole villages, wild sites and sunken boats.
// Everything is worked out from the seed, so any chunk can draw its own part without asking its neighbours. New worlds only (opt.v 3).
'use strict';
Object.assign(PLACES,{sink:[150,24,8,1],delve:[210,46,7,.8],wild:[104,20,9,.72],barge:[170,20,9,.6]});
const VRAD=[25,34,44];
// Building materials for each land: wall, corner post, roof, floor, trim
const VPAL={1:[50,25,71,43,13],3:[72,17,117,43,48],4:[74,19,44,44,48],5:[50,29,72,43,29],6:[76,27,117,46,15],7:[46,23,45,45,48],8:[70,23,46,46,48],9:[51,11,12,43,11],10:[70,25,71,47,50],12:[76,21,45,45,48],13:[73,23,117,46,49]};
const DPAL=b=>b===5||b===1?{w:29,t:50,f:13,l:78}:b===7?{w:48,t:8,f:7,l:80}:b===9?{w:51,t:12,f:11,l:79}:b===6||b===4?{w:49,t:101,f:48,l:80}:{w:112,t:101,f:48,l:79};
const spin4=(id,m)=>{const b=D.B[id];return b&&(b.rot||(b.build&&(m&7)))?(m&~24)|((((m>>3)&3)+1)&3)<<3:m;};
// A set() that turns a building r quarter turns inside its own plot
const turned=(set,x,y,z,w,d,r)=>(i,j,k,id,m=0)=>{let a=i,b=k,W=w,E=d;for(let n=0;n<r;n++){const t=a;a=E-1-b;b=t;const q=W;W=E;E=q;m=spin4(id,m);}set(x+a,y+j,z+b,id,m);};
const doorOut=(L,o=2)=>{let a=L.w>>1,b=-o,W=L.w,E=L.d;for(let n=0;n<L.r;n++){const t=a;a=E-1-b;b=t;const q=W;W=E;E=q;}return[L.x+a,L.z+b];};

Object.assign(Gen.prototype,{
  // ---- caves ----
  caveCol(X,Z,c){const rv=Math.abs(this.r.n2(X*.0105+700,Z*.0105)+.28*this.r.n2(X*.031+90,Z*.031));return{ho:this.opt.v>=4?this.hollow(X,Z,c):null,hall:this.e.n2(X*.0065+400,Z*.0065),rv,rm:this.w.n2(X*.0045+55,Z*.0045),lake:this.h.n2(X*.0095+333,Z*.0095),open:!c.flat&&c.h>SEA+6&&c.amp<2};},
  // Returns -1 for keep solid, 0 for no opinion, 1 for open air, 2 for lake water
  caveAt(q,y,cover,big){if(y<4||cover<-1)return 0;let o=0;if(q.ho){const h=q.ho;if(y>=h.fl&&y<=h.cl)return h.wet&&y<=12?(h.k===2?4:2):1;if(y>=h.fl-2&&y<h.fl)return-1;}
    if(cover>9&&y<42){const e=(y-21)/19;if(big>.33-.26*q.hall+e*e*.34)o=1;}
    if(!o&&q.rm>.12&&y>9&&cover>(q.open&&q.rm>.2?-1:7)&&q.rv<.02+.028*Math.min(1,(y-8)/34))o=1;
    if(cover>9&&y<=20){if(q.lake>.3)return o?2:3;if(q.lake>.255)return-1;}return o;},
  // The great hollows: halls big enough to get lost in. k: 0 crystal, 1 mushroom forest, 2 ember
  hollow(X,Z,c){const s=sstep(.1,.34,this.e.n2(X*.0058+900,Z*.0058+40));if(s<=0)return null;const t=this.h.n2(X*.0034-700,Z*.0034+210),k=t>.16?1:t<-.16?2:0,pl=sstep(.5,.72,this.b.n2(X*.047+70,Z*.047)),w=this.a.n2(X*.022+33,Z*.022),wet=w>.3&&s>.6;const fl=wet?10:13+Math.round(1.6+1.6*this.d.n2(X*.05,Z*.05)+pl*8);let cl=Math.round(13+s*(19+6*this.w.n2(X*.02+5,Z*.02))-pl*16);cl=Math.min(cl,Math.floor(c.h)-11);return cl-fl<3?null:{s,k,fl,cl,wet};},
  // a wide round shaft in open country above a hollow
  sinkAt(x0,z0,key,q){let b=null;for(let i=0;i<26;i++){const a=i*2.4,r=i*3.2,x=Math.round(x0+Math.cos(a)*r),z=Math.round(z0+Math.sin(a)*r),c=this.raw(x,z);if(c.h<SEA+3||c.h>82||c.mask>.35||c.b===0)continue;const h=this.hollow(x,z,c);if(!h||h.s<.75||h.wet)continue;if(['spire','hamlet','keep','ruin','delve','wild'].some(k=>this.near(k,x,z,80).some(p=>Math.hypot(p.x-x,p.z-z)<p.rad*1.7+12)))continue;b={kind:'sink',x,z,y:Math.floor(c.h),fl:h.fl,k:h.k,b:c.b,rad:8,key,q};break;}return b;},
  drawSink(set,s,ox,oz){const S=this.seed;for(let X=Math.max(ox,s.x-9);X<=Math.min(ox+15,s.x+9);X++)for(let Z=Math.max(oz,s.z-9);Z<=Math.min(oz+15,s.z+9);Z++){const i=X-s.x,k=Z-s.z,d=Math.hypot(i,k),top=this.surf(X,Z),a=Math.atan2(k,i);if(d<=6.3)for(let y=s.fl;y<=top+13;y++){if(y>top){set(X,y,Z,0);continue;}let w=((s.y-y)*.42-a)%6.283;if(w<0)w+=6.283;const step=d>2.9&&(w<.62||w>5.95)&&y<=s.y&&y>s.fl;set(X,y,Z,step?(hash3(S,X,y,Z)<.25?49:1):0);}
      if(d<=8.2&&d>6.3){for(let y=s.fl;y<=s.fl+6;y++)set(X,y,Z,0);if(hash3(S,X,9,Z)<.3)set(X,top,Z,6);for(let y=s.fl+8;y<top-2;y+=3)if(d<7.2&&hash3(S,X,y,Z)<.1)set(X,y,Z,s.k===2?30:157);}
      if(d<=8.2)set(X,s.fl-1,Z,[12,111,11][s.k]);if(d<2.7){for(let y=s.fl-4;y<s.fl;y++)set(X,y,Z,9);set(X,s.fl-5,Z,1);}else if(d<3.8)for(let y=s.fl-5;y<s.fl-1;y++)set(X,y,Z,1);}},
  hollowLife(b,m,CC,ox,oz){const S=this.seed;for(let z=0;z<16;z++)for(let x=0;x<16;x++){const h=CC[z<<4|x].ho;if(!h)continue;const X=ox+x,Z=oz+z,inn=x>0&&x<15&&z>0&&z<15;for(let y=h.fl-1;y<=h.cl+1;y++){const i=y<<8|z<<4|x;if(b[i]!==0)continue;const u=b[i-256],o=b[i+256],q=hash3(S,X,y+900,Z),fl=u&&D.B[u].opaque&&u!==16,cl=o&&D.B[o].opaque;if(!fl&&!cl)continue;
      if(fl){b[i-256]=h.k===1?111:h.k===2?11:q<.6?12:1;
        if(q>.9965){let n=2+(q*1e6|0)%5;if(h.k===2)continue;for(let j=0;j<n&&b[i+j*256]===0;j++)b[i+j*256]=h.k===1?27:157;if(h.k===1){const t=y+n;if(x>2&&x<13&&z>2&&z<13&&t<h.cl-1)for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){if(a*a+c*c>6)continue;const e=i+n*256+c*16+a;if(b[e]===0)b[e]=28;}}}
        else if((q>.9932||q>.972&&q<.985)&&h.k===0){b[i]=157;if(inn)for(const e of[1,-1,16,-16])if(b[i+e]===0&&b[i+e-256]&&hash3(S,X+e,y,Z)<.6)b[i+e]=157;}
        else if(q>.9925&&q<.9932){b[i]=59;m[i]=9;}
        else if(q<(h.k===1?.07:.045))b[i]=h.k===0?158:h.k===1?39:159;else if(q>.985&&q<.9925&&h.k===2&&b[i-512]&&D.B[b[i-512]].opaque&&inn&&[1,-1,16,-16].every(k=>D.B[b[i-256+k]]?.opaque))b[i-256]=10;}
      else if(cl){if(h.k===1&&q<.09){for(let j=0;j<2+q*70&&b[i-j*256]===0;j++)b[i-j*256]=109;}else if(q>.987){const n=1+(q*1e5|0)%4;for(let j=0;j<n&&b[i-j*256]===0;j++)b[i-j*256]=h.k===0?157:h.k===2?11:28;if(h.k===0&&q>.996)b[i+256]=35;}}}}},
  caveLife(b,m,C,ox,oz,HO){const S=this.seed;for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=ox+x,Z=oz+z,lim=Math.min(C[z<<4|x].h-7,66);if(lim<6)continue;const heat=this.t.n2(X*.0105+500,Z*.0105),fun=this.h.n2(X*.0115-300,Z*.0115);
    const hh=HO&&HO[z<<4|x].ho;for(let y=4;y<lim;y++){if(hh&&y>=hh.fl-1&&y<=hh.cl+1)continue;const i=y<<8|z<<4|x;if(b[i]!==0)continue;const u=b[i-256],o=b[i+256],q=hash3(S,X,y+500,Z),fl=u&&u!==16&&D.B[u].opaque,cl=o&&D.B[o].opaque;if(!fl&&!cl)continue;
      if(heat>.27){if(fl){b[i-256]=11;if(q<.012&&x>0&&x<15&&z>0&&z<15&&[1,-1,16,-16].every(k=>D.B[b[i-256+k]]?.opaque)&&b[i-512]&&D.B[b[i-512]].opaque)b[i-256]=10;}}
      else if(heat<-.27){if(fl){b[i-256]=q<.6?7:8;if(q>.985)b[i]=110;}if(cl&&q<.05){b[i]=1;m[i]=5;if(b[i-256]===0){b[i-256]=1;m[i-256]=7;}continue;}}
      else if(fun>.24&&fl){b[i-256]=111;if(q<.09)b[i]=39;else if(q>.988&&x>2&&x<13&&z>2&&z<13){let h=0;while(h<9&&b[i+(h+1)*256]===0)h++;if(h>=4){const t=Math.min(h-1,3+(q*1e5|0)%5);for(let k=0;k<t;k++)b[i+k*256]=27;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){if(a*a+c*c>5)continue;const n=i+t*256+c*16+a;if(b[n]===0)b[n]=28;}}}}
      if(b[i]!==0)continue;
      if(fl&&q>.972&&q<.985){b[i]=1;m[i]=5;if(q<.978&&b[i+256]===0){b[i+256]=1;m[i+256]=7;}}
      else if(cl&&!fl&&q>.955&&q<.985){b[i]=1;m[i]=q<.97?5:7;if(q<.965&&b[i-256]===0){b[i-256]=1;m[i-256]=7;}}
      else if(fl&&q>.9968&&q<.9974){b[i]=59;m[i]=4;}else if(fl&&q>.9974&&q<.9985)b[i]=119;else if(fl&&q>.9992)b[i]=105;}}},
  // ---- villages ----
  village(s){if(s.plan)return s.plan;const q=s.q,sz=s.size,R=s.rad,b=s.b,P=VPAL[b]||[[70,17,117,43,48],[50,21,45,45,49],[72,17,71,43,48],[73,25,117,47,48]][q(9)*4|0];const lots=[];let n=200;
    for(let t=9;t<R-6;t+=12)for(const[ax,az]of[[1,0],[0,1],[-1,0],[0,-1]])for(const sg of[1,-1]){n+=3;const w=7+(q(n)*3|0),d=7+(q(n+1)*2|0),gap=4+(q(n+2)*2|0);let L;if(ax){L={x:ax>0?t:-(t+w-1),z:sg>0?gap:-(gap+d-1),W:w,D:d,r:sg>0?0:2};}else{L={z:az>0?t:-(t+w-1),x:sg>0?gap:-(gap+d-1),W:d,D:w,r:sg>0?3:1};}
      Object.assign(L,{w,d,t});if([[L.x,L.z],[L.x+L.W,L.z],[L.x,L.z+L.D],[L.x+L.W,L.z+L.D]].some(c=>Math.hypot(...c)>R))continue;if(lots.some(o=>L.x<o.x+o.W+3&&o.x<L.x+L.W+3&&L.z<o.z+o.D+3&&o.z<L.z+L.D+3))continue;lots.push(L);}
    const kinds=[['cottage','store','field','cottage','smith','pen','cottage'],['inn','smith','cottage','field','store','cottage','library','pen','tower','cottage','stall','cottage'],['inn','smith','store','library','cottage','field','tall','stall','pen','tower','cottage','tall','field','cottage','library','stall','tall']][sz];
    lots.forEach((L,i)=>{L.kind=kinds[i%kinds.length];L.n=i;L.x+=s.x;L.z+=s.z;});const homes=[],pens=[];const job={smith:1,store:2,library:3,inn:4,field:0,cottage:0,tall:2};lots.forEach((L,i)=>{if(L.kind==='pen'){pens.push({x:L.x+(L.W>>1),z:L.z+(L.D>>1),t:['puffalo','snoutle','loper'][q(i+90)*3|0]});return;}if(job[L.kind]===undefined||homes.length>=14)return;const[x,z]=doorOut(L);homes.push({x,z,job:L.kind==='cottage'?(q(i+70)*5|0):job[L.kind],i});});
    return s.plan={P,lots,homes,pens,R};},
  drawVillage(set,s,ox,oz){const V=this.village(s),{P,R}=V,y=s.y,S=this.seed;
    for(let X=ox;X<ox+16;X++)for(let Z=oz;Z<oz+16;Z++){const i=X-s.x,k=Z-s.z,d=Math.hypot(i,k);if((Math.min(Math.abs(i),Math.abs(k))<2&&d<R-1)||d<7){const h=hash3(S,X,2,Z);set(X,y,Z,h<.55?6:h<.8?49:P[4]);set(X,y-1,Z,1);for(let j=1;j<5;j++)set(X,y+j,Z,0);}
      const e=Math.max(Math.abs(i),Math.abs(k));if(e<=3){set(X,y+5,Z,P[2],1);if(e===2){const c=Math.abs(i)===2&&Math.abs(k)===2;set(X,y+1,Z,48,c?0:1);if(c)for(let j=2;j<5;j++)set(X,y+j,Z,P[1]);}else if(e<2){set(X,y,Z,9);set(X,y-1,Z,9);set(X,y-2,Z,48);}if(!e)set(X,y+4,Z,53);}
      // lamps along the roads
      if((Math.abs(k)===3&&Math.abs(i)%11===8&&Math.abs(i)<R-3)||(Math.abs(i)===3&&Math.abs(k)%11===8&&Math.abs(k)<R-3)){set(X,y,Z,P[4]);set(X,y+1,Z,P[3],7);set(X,y+2,Z,P[3],7);set(X,y+3,Z,53);}}
    // gates where the roads leave
    if(s.size)for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=s.x+a*(R-2),Z=s.z+c*(R-2);for(const g of[-3,3])for(let j=0;j<6;j++)set(X+(c?g:0),y+j,Z+(a?g:0),j===5?78:P[4]);for(let g=-2;g<=2;g++)set(X+(c?g:0),y+5,Z+(a?g:0),P[2],1);}
    for(const L of V.lots)if(L.x-2<ox+16&&L.x+L.W+2>=ox&&L.z-2<oz+16&&L.z+L.D+2>=oz)this.lot(set,L,P,s);},
  lot(set,L,P,s){const{w,d,kind,n}=L,at=turned(set,L.x,s.y,L.z,w,d,L.r),q=k=>s.q(k+n*17+400);const[wall0,post,roof,floor,trim]=P,wall=q(1)<.3?[70,71,72,73,74,75,50][q(2)*7|0]:wall0;
    // a path from the door to the road
    if(!['field','pen'].includes(kind))for(let k=-1;k>-5;k--)for(let j=0;j<4;j++)at(w>>1,j,k,j?0:6);
    if(kind==='field'){for(let i=0;i<w;i++)for(let k=0;k<d;k++){const e=i===0||k===0||i===w-1||k===d-1;for(let j=1;j<4;j++)at(i,j,k,0);at(i,-1,k,2);if(e){at(i,0,k,trim);if(i!==w>>1||k)at(i,1,k,(i+k)%2?0:floor,(i+k)%2?0:7);}else{const wet=i===w>>1;at(i,0,k,wet?9:106);if(!wet)at(i,1,k,i<w>>1?107:108,1+(q(i*9+k)*3|0));}}at(0,1,0,53);return;}
    if(kind==='pen'){for(let i=0;i<w;i++)for(let k=0;k<d;k++){const e=i===0||k===0||i===w-1||k===d-1;for(let j=1;j<4;j++)at(i,j,k,0);at(i,0,k,3);at(i,-1,k,2);if(e){at(i,1,k,floor,7);at(i,2,k,floor,7);}}at(1,0,1,9);at(2,0,1,9);at(1,-1,1,2);at(2,-1,1,2);return;}
    if(kind==='stall'){for(let i=0;i<5;i++)for(let k=0;k<4;k++){for(let j=1;j<5;j++)at(i,j,k,0);at(i,0,k,trim);at(i,4,k,i%2?70:roof===117?71:roof,1);}for(const[i,k]of[[0,0],[4,0],[0,3],[4,3]])for(let j=1;j<4;j++)at(i,j,k,post,7);for(let i=1;i<4;i++)at(i,1,1,floor,2);at(1,1,3,59,7);at(3,1,3,119);at(2,3,2,53);return;}
    if(kind==='tower'){for(let i=0;i<5;i++)for(let k=0;k<5;k++){for(let j=1;j<16;j++)at(i,j,k,0);const e=i===0||k===0||i===4||k===4,c=(i===0||i===4)&&(k===0||k===4);for(let j=-2;j<1;j++)at(i,j,k,trim);for(let j=1;j<11;j++)if(e)at(i,j,k,c?post:j%4===3&&(i===2||k===2)?52:trim);at(i,6,k,e?trim:floor);at(i,11,k,floor);if(e&&(i+k)%2===0)at(i,12,k,trim);}for(let j=1;j<3;j++)at(2,j,0,0);for(let j=1;j<12;j++)at(2,j,3,62,2<<3);at(1,7,1,59,1);at(3,7,1,60);at(0,13,0,78);at(4,13,4,78);return;}
    const F=kind==='inn'||kind==='tall'?2:1,T=F*4;for(let i=-1;i<=w;i++)for(let k=-1;k<=d;k++)for(let j=1;j<T+(d>>1)+3;j++)at(i,j,k,0);
    for(let i=0;i<w;i++)for(let k=0;k<d;k++){const e=i===0||k===0||i===w-1||k===d-1,c=(i===0||i===w-1)&&(k===0||k===d-1);for(let j=1;j<4;j++)at(i,-j,k,49);for(let f=0;f<F;f++){at(i,f*4,k,e&&f?post:floor);if(e)for(let j=1;j<4;j++)at(i,f*4+j,k,c?post:j===2&&(i===0||i===w-1?k%3===2:i%3===2)?52:wall);}}
    at(w>>1,1,0,61,0);at(w>>1,2,0,61,2);at(w>>1,3,0,wall);
    if(kind==='library'||P[2]===72){for(let i=-1;i<=w;i++)for(let k=-1;k<=d;k++){const e=i<0||k<0||i===w||k===d;at(i,T,k,e?trim:roof,e?2:0);if(!e&&(i===0||k===0||i===w-1||k===d-1))at(i,T+1,k,trim,(i+k)%2?1:0);}}
    else for(let l=0;l<=(d+1>>1);l++)for(let i=-1;i<=w;i++){const a=-1+l,b=d-l;if(a<=b){at(i,T+l,a,roof,a===b?0:3);at(i,T+l,b,roof,a===b?0:3|2<<3);if(i===0||i===w-1)for(let k=a+1;k<b;k++)at(i,T+l,k,k===d>>1&&l===1?52:wall);}}
    if(q(5)<.6){for(let j=1;j<T+(d>>1)+1;j++)at(w-2,j,d-1,j<T?wall:49);}
    if(F===2){for(let j=1;j<5;j++)at(1,j,1,62,0);at(w-2,5,d-2,60);at(w-3,5,d-2,60);at(1,5,d-2,59,kind==='inn'?7:3);at(w-2,5,1,118);at(w>>1,7,d>>1,53);}
    const B=d-2,E=w-2;at(w>>1,3,d>>1,53);
    if(kind==='smith'){at(1,1,B,56);at(2,1,B,59,7);at(E,1,B,55);at(E,1,1,119);at(E,1,B-1,144);}
    else if(kind==='library'){for(let i=1;i<=E;i++)for(let j=1;j<4;j++)if(i!==w>>1)at(i,j,B,118);at(w>>1,1,B,151);at(1,1,B-2,125);at(1,1,1,59,8);}
    else if(kind==='store'){at(1,1,B,59,7);at(2,1,B,59,3);at(E,1,B,119);at(E,1,B-1,59,3);at(E,2,B,53);for(let i=2;i<E;i++)at(i,1,B-2,floor,2);}
    else if(kind==='inn'){at(E,1,B,58);at(E,1,B-1,59,3);at(2,1,B,125);at(2,1,B-1,126);at(w>>1,1,B,125);at((w>>1)+1,1,B,126,1<<3);at(E,1,1,127);}
    else{at(1,1,B,60);at(E,1,B,59,3);at(E,1,1,[55,56,58,119][q(6)*4|0]);if(F===1)at(1,1,1,q(7)<.5?118:125);at(1,1,B-1,q(8)<.5?128:119);}
    if(q(9)<.6){at(0,1,-1,37);at(w-1,1,-1,38);at(0,0,-1,3);at(w-1,0,-1,3);}},
  // ---- delves: a stair from a hut, a first floor of rooms, a second below it, and a warden at the far end ----
  delve(s){if(s.plan)return s.plan;const r=rng(hash3(this.seed,s.x,31,s.z)*4294967296),C=14,mine=r()<.34,P=DPAL(s.b),rooms=[],links=[],guards=[],nests=[];
    const grow=(y,cx,cz,n,type)=>{const L=[],K=new Map(),add=(x,z,dep,t)=>{const R={cx:x,cz:z,x:s.x+x*C,z:s.z+z*C,y,hw:3+(r()*3|0),hd:3+(r()*3|0),h:4+(r()*2|0),dep,type:t||['den','library','store','hall','crypt','forge','pool','garden'][r()*8|0],n:rooms.length};K.set(x+','+z,R);L.push(R);rooms.push(R);return R;};add(cx,cz,0,type).hw=4;L[0].hd=4;for(let t=0;t<140&&L.length<n;t++){const a=L[r()*L.length|0],[dx,dz]=[[1,0],[-1,0],[0,1],[0,-1]][r()*4|0],x=a.cx+dx,z=a.cz+dz;if(Math.abs(x)>2||Math.abs(z)>2)continue;const o=K.get(x+','+z);if(o){if(r()<.12)links.push([a,o]);continue;}links.push([a,add(x,z,a.dep+1)]);}return L.reduce((a,b)=>b.dep>a.dep?b:a);};
    const a=grow(28,0,0,7+(r()*5|0),'entry');Object.assign(a,{type:'down',hw:4,hd:4});const e=grow(16,a.cx,a.cz,6+(r()*4|0),'landing');Object.assign(e,{type:'warden',hw:5,hd:5,h:7});
    for(const R of rooms){const g=(t,dx=0,dz=0,sc)=>guards.push({t,x:R.x+dx+.5,y:R.y+1.1,z:R.z+dz+.5,sc});if(R.type==='den'){nests.push([R.x,R.y+1,R.z]);g('hushling',2,1);g('hushling',-2,1);}else if(R.type==='hall')g('cragback',0,1);else if(R.type==='crypt')g('gloomwisp',0,1);else if(R.type==='forge')g('fizzpod',1,-1);else if(R.type==='warden')g('hushbrute',0,-1,1.25);else if(R.type==='garden')g('lampsnail',1,1);}
    return s.plan={mine,P,rooms,links,guards,nests};},
  // Half-steps wound round a pillar: you can walk it both ways without jumping
  spiral(set,x,z,top,bot,wall,open){const ring=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];for(let y=bot+1;y<=top;y++)for(let i=-2;i<=2;i++)for(let k=-2;k<=2;k++){const e=Math.max(Math.abs(i),Math.abs(k));if(e===2){if(y>open&&y<top)set(x+i,y,z+k,wall);}else set(x+i,y,z+k,e?0:wall);}for(let j=1;j<4;j++)for(const[i,k]of ring)set(x+i,top+j,z+k,0);
    const N=2*(top-bot);for(let n=0;n<N;n++){const[i,k]=ring[n%8];set(x+i,top-(n>>1),z+k,n%4===3&&(top-(n>>1))%4===0?102:48,n&1?1:2);}},
  drawDelve(set,s,ox,oz){const V=this.delve(s),{P,mine}=V,S=this.seed,hit=(a,b,c,d)=>a<ox+16&&b>=ox&&c<oz+16&&d>=oz;const w=P.w,Q=(x,y,z)=>hash3(S,x,y,z);
    const each=(x0,x1,z0,z1,f)=>{for(let x=Math.max(x0,ox);x<=Math.min(x1,ox+15);x++)for(let z=Math.max(z0,oz);z<=Math.min(z1,oz+15);z++)f(x,z);};
    const run=(L,p)=>{const[a,b]=L;return[Math.min(a.x,b.x)-p,Math.max(a.x,b.x)+p,Math.min(a.z,b.z)-p,Math.max(a.z,b.z)+p];};
    for(const R of V.rooms)each(R.x-R.hw-1,R.x+R.hw+1,R.z-R.hd-1,R.z+R.hd+1,(x,z)=>{const e=Math.abs(x-R.x)>R.hw||Math.abs(z-R.z)>R.hd;for(let y=R.y;y<=R.y+R.h+1;y++)if(y===R.y||!mine||y===R.y+R.h+1){const q=Q(x,y,z);set(x,y,z,y===R.y?(mine?q<.5?43:49:q<.75?P.f:49):e&&(y-R.y)%4===0?P.t:q<.1?49:w);}else if(e&&mine&&Q(x,y,z)<.12)set(x,y,z,[30,31,32,34][Q(x,z,y)*4|0]);});
    for(const L of V.links)each(...run(L,2),(x,z)=>{const y=L[0].y;if(!mine)for(let j=0;j<5;j++)set(x,y+j,z,j===0?P.f:Q(x,y+j,z)<.12?49:w);else set(x,y,z,43);});
    for(const R of V.rooms)each(R.x-R.hw,R.x+R.hw,R.z-R.hd,R.z+R.hd,(x,z)=>{for(let y=R.y+1;y<=R.y+R.h;y++)set(x,y,z,0);});
    for(const L of V.links){each(...run(L,1),(x,z)=>{const y=L[0].y;for(let j=1;j<4;j++)set(x,y+j,z,0);});const[a,b]=L,dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z);for(let t=5;t<11;t+=4){const X=a.x+dx*t,Z=a.z+dz*t;if(mine)for(const g of[-1,1]){for(let j=1;j<3;j++)set(X+dz*g,a.y+j,Z+dx*g,21,7);set(X+dz*g,a.y+3,Z+dx*g,21,2);}if(mine)set(X,a.y+3,Z,21,2);else if(t===9)set(X+dz,a.y+3,Z+dx,53);}}
    for(const R of V.rooms){if(!hit(R.x-R.hw,R.x+R.hw,R.z-R.hd,R.z+R.hd))continue;const{x,y,z,hw:a,hd:b,h}=R,q=k=>Q(x+k*13,y,z-k*7),Y=y+1,cor=[[a,b],[-a,b],[a,-b],[-a,-b]],crate=(i,k,m)=>set(x+i,Y,z+k,59,m);
      for(const[i,k]of cor){for(let j=0;j<h;j++)set(x+i,Y+j,z+k,mine?21:P.t,mine?0:5);}for(const[i,k]of[[a-1,b],[1-a,-b]])set(x+i,Y+h-2,z+k,mine?53:P.l);
      switch(R.type){
        case'den':set(x,Y,z,113);crate(a-1,-b,5);set(x-a+1,Y,z-b,119);for(let i=0;i<6;i++)set(x+Math.round((q(i)-.5)*2*(a-1)),y,z+Math.round((q(i+9)-.5)*2*(b-1)),112);break;
        case'library':for(let i=-a+1;i<a;i++)if(Math.abs(i)>1)for(let j=0;j<3;j++){set(x+i,Y+j,z+b,118);set(x+i,Y+j,z-b,118);}set(x,Y,z,125);set(x+1,Y,z,126,1<<3);crate(-1,0,8);break;
        case'store':for(let i=0;i<5;i++){const X=Math.round((q(i)-.5)*2*(a-1)),Z=q(i+20)<.5?b:-b;if(Math.abs(X)>1)set(x+X,Y,z+Z,119);}crate(a-1,b-1,5);crate(1-a,b-1,4);break;
        case'hall':for(const[i,k]of[[2,2],[-2,2],[2,-2],[-2,-2]])for(let j=0;j<h;j++)set(x+i,Y+j,z+k,mine?21:w,mine?0:5);crate(0,0,5);break;
        case'crypt':for(const i of[-2,2])for(let k=-b+1;k<b;k+=2)if(Math.abs(k)>1){set(x+i,Y,z+k,P.t,1);set(x+i,Y,z+k+(k>0?-1:1),P.t,1);}crate(a-1,1-b,2);set(x+1-a,Y,z+b-1,105);break;
        case'forge':set(x+a-1,Y,z-b,56);set(x+a-2,Y,z-b,55);for(let i=2-a;i<0;i++){set(x+i,y,z+b-1,10);set(x+i,y-1,z+b-1,w);}crate(1-a,-b,5);break;
        case'pool':for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){set(x+i,y,z+k,9);set(x+i,y-1,z+k,80);}for(const[i,k]of cor)set(x+i*.6|0,Y,z+(k*.6|0),39);crate(a-1,b-1,6);break;
        case'garden':each(x-a+1,x+a-1,z-b+1,z+b-1,(X,Z)=>{const n=Q(X,y+7,Z);set(X,y,Z,111);if(n<.16)set(X,Y,Z,39);else if(n<.4)set(X,Y,Z,36);else if(n>.93)set(X,Y,Z,41,1);if(n>.9)for(let j=0;j<1+(n*50|0)%2;j++)set(X,y+h-j,Z,109);});crate(0,b-1,4);break;
        case'warden':for(const[i,k]of[[3,3],[-3,3],[3,-3],[-3,-3]]){for(let j=0;j<h;j++)set(x+i,Y+j,z+k,P.t);set(x+i,Y+3,z+k,P.l);}for(let i=-1;i<=1;i++)for(let k=2;k<=b;k++)set(x+i,Y,z+k,P.t,1);crate(-1,b-1,8);crate(1,b-1,8);set(x,Y,z+b,105);break;}
      if(R.type==='down')this.spiral(set,x,z,y,16,mine?49:w,16+(V.rooms.find(o=>o.y===16&&o.cx===R.cx&&o.cz===R.cz)?.h||5));}
    // the way in
    if(hit(s.x-5,s.x+5,s.z-5,s.z+5)){const{x,y,z}=s,t=mine?21:P.t,wl=mine?43:P.w===112?48:P.w;for(let i=-3;i<=3;i++)for(let k=-3;k<=3;k++){const e=Math.max(Math.abs(i),Math.abs(k)),c=Math.abs(i)===3&&Math.abs(k)===3;for(let j=-3;j<=0;j++)set(x+i,y+j,z+k,j?1:wl);for(let j=1;j<9;j++)set(x+i,y+j,z+k,0);if(e===3)for(let j=1;j<5;j++)set(x+i,y+j,z+k,c?t:j===3&&i===0?52:wl);}
      for(let l=0;l<4;l++)for(let i=-4+l;i<=4-l;i++)for(let k=-4+l;k<=4-l;k++)if(Math.max(Math.abs(i),Math.abs(k))===4-l||l===3)set(x+i,y+5+l,z+k,mine?117:t,l===3?0:1);
      for(let i=-1;i<=1;i++)for(let j=1;j<4;j++)set(x+i,y+j,z-3,j===3&&i?t:0);for(let k=-4;k>-7;k--)for(let i=-1;i<=1;i++){set(x+i,y,z+k,6);for(let j=1;j<4;j++)set(x+i,y+j,z+k,0);}set(x-2,y+1,z-4,119);set(x+2,y+1,z-4,mine?53:P.l);
      this.spiral(set,x,z,y,28,mine?49:w,28+V.rooms[0].h);}},
  // ---- small wild sites: one kind for each sort of land ----
  siteKind(s){const q=s.q(60),b=s.b;return b===5?(q<.55?'temple':'camp'):b===7||b===8?(q<.6?'lodge':'stones'):b===9?(q<.6?'forge':'stones'):b===6?(q<.6?'stilts':'stones'):[4,10,13].includes(b)?(q<.45?'treehouse':q<.7?'stones':'camp'):q<.3?'tower':q<.55?'camp':q<.75?'stones':'farm';},
  drawSite(set,s,ox,oz){const{x,y,z}=s,k=this.siteKind(s),q=s.q,P=VPAL[s.b]||VPAL[3],at=(i,j,l,id,m)=>set(x+i,y+j,z+l,id,m),S=this.seed;
    const cl=(r,h)=>{for(let i=-r;i<=r;i++)for(let l=-r;l<=r;l++)if(i*i+l*l<=r*r+2)for(let j=1;j<h;j++)at(i,j,l,0);};
    if(k==='temple'){for(let l=0;l<9;l++)for(let i=-9+l;i<=9-l;i++)for(let n=-9+l;n<=9-l;n++){const e=Math.max(Math.abs(i),Math.abs(n))===9-l;at(i,l+1,n,e?(l%3===2?101:50):13);if(!l)for(let j=0;j<4;j++)at(i,-j,n,29);}for(let i=-3;i<=3;i++)for(let n=-3;n<=3;n++){for(let j=1;j<6;j++)at(i,j,n,0);at(i,0,n,(i+n)%2?13:50);}for(let n=-9;n<-3;n++)for(let i=-1;i<=1;i++)for(let j=1;j<4;j++)at(i,j,n,0);for(const i of[-3,3])for(const n of[-3,3]){for(let j=1;j<6;j++)at(i,j,n,101);at(i,3,n,78);}at(0,1,3,59,2);at(1,1,3,119);at(-1,1,3,119);at(0,1,1,105);at(0,10,0,102);}
    else if(k==='camp'){cl(6,5);for(const[i,n]of[[0,0],[1,0],[0,1],[-1,0],[0,-1]])at(i,0,n,49);at(0,1,0,54);for(const[dx,sg]of[[-4,1],[4,-1]])for(let n=-2;n<=2;n++){at(dx-sg,1,n,dx>0?71:75,3|(sg>0?3:1)<<3);at(dx,2,n,dx>0?71:75);at(dx+sg,1,n,0);}at(-3,1,0,60);at(3,1,0,60);at(0,1,4,59,1);at(1,1,4,119);at(-1,1,-3,126);at(2,1,-3,55);}
    else if(k==='tower'){for(let i=-3;i<=3;i++)for(let n=-3;n<=3;n++){const d=Math.hypot(i,n);if(d>3.6)continue;for(let j=-3;j<17;j++){const wl=d>2.5;at(i,j,n,j<1?49:wl?(j<12-(q(i*7+n)*3|0)?(j%5===3&&(i===0||n===0)?52:q(i+j*3+n*9)<.25?49:48):0):j===6||j===11?43:0);}}for(let j=1;j<12;j++)at(0,j,2,62,2<<3);for(let j=1;j<3;j++)at(0,j,-3,0);at(-1,1,1,59,1);at(1,7,0,59,2);at(-1,12,-1,78);at(1,7,-1,119);}
    else if(k==='stones'){for(let a=0;a<9;a++){const i=Math.round(Math.cos(a*.698)*6),n=Math.round(Math.sin(a*.698)*6),h=2+(q(a)*3|0);for(let j=0;j<=h;j++)at(i,j,n,j===h&&q(a+9)<.4?102:101,j&&j===h&&q(a+9)>.8?1:0);}for(let i=-2;i<=2;i++)for(let n=-2;n<=2;n++)if(Math.abs(i)+Math.abs(n)<4){at(i,0,n,48);for(let j=1;j<4;j++)at(i,j,n,0);}at(0,1,0,151);at(1,1,1,59,6);}
    else if(k==='lodge'||k==='farm'){const L={x:x-4,z:z-4,w:8,d:7,W:8,D:7,r:q(5)*4|0,kind:'cottage',n:3};if(L.r&1){L.W=7;L.D=8;}this.lot(set,L,k==='lodge'?[23,153,117,46,48]:P,s);at(6,1,5,59,k==='lodge'?1:7);if(k==='farm')for(let i=-8;i<-4;i++)for(let n=-5;n<5;n++){for(let j=1;j<3;j++)at(i,j,n,0);at(i,0,n,n%4===0?9:106);at(i,-1,n,2);if(n%4)at(i,1,n,107+(i&1),3);}}
    else if(k==='forge'){cl(6,7);for(let i=-5;i<=5;i++)for(let n=-5;n<=5;n++)if(i*i+n*n<30)at(i,0,n,q(i*3+n)<.3?12:51);for(let i=-1;i<=1;i++)for(let n=1;n<4;n++){at(i,0,n,10);at(i,-1,n,51);}for(const[i,n]of[[-4,-2],[4,-2],[-4,4],[4,4]])for(let j=1;j<4+(q(i+n)*4|0);j++)at(i,j,n,51);at(-3,1,0,56);at(3,1,0,55);at(-3,1,-2,59,5);at(3,1,-2,59,2);}
    else if(k==='stilts'){for(const[i,n]of[[-3,-3],[3,-3],[-3,3],[3,3]])for(let j=-3;j<9;j++)at(i,j,n,27);for(let i=-4;i<=4;i++)for(let n=-4;n<=4;n++){const e=Math.max(Math.abs(i),Math.abs(n));for(let j=1;j<11;j++)if(!(Math.abs(i)===3&&Math.abs(n)===3&&j<9))at(i,j,n,0);at(i,4,n,43);if(e===3&&!(Math.abs(i)===3&&Math.abs(n)===3))for(let j=5;j<8;j++)at(i,j,n,n===-3&&Math.abs(i)<1&&j<7?0:j===6&&!(i%2)?52:76);at(i,8,n,117,e===4?1:0);if(e<3)at(i,9,n,117,1);}for(let j=1;j<5;j++)at(0,j,-4,62,2<<3);at(2,5,2,59,5);at(-2,5,2,58);at(-2,5,0,60);at(0,7,0,53);}
    else{// treehouse
      for(let j=-2;j<17;j++)for(const[i,n]of[[0,0],[1,0],[0,1],[1,1]])at(i,j,n,s.b===10?25:s.b===4?19:153);for(let i=-6;i<=7;i++)for(let n=-6;n<=7;n++)for(let j=12;j<20;j++){const d=Math.hypot(i-.5,(j-15.5)*1.5,n-.5);if(d<6.2+q(i*5+j+n*3)*.9&&!(i>=0&&i<2&&n>=0&&n<2&&j<17))at(i,j,n,s.b===10?26:s.b===4?20:22);}
      for(let i=-4;i<=5;i++)for(let n=-4;n<=5;n++){const e=Math.max(Math.abs(i-.5),Math.abs(n-.5)),tr=i>=0&&i<2&&n>=0&&n<2;if(tr)continue;at(i,8,n,43);for(let j=9;j<12;j++)at(i,j,n,0);if(e>4)at(i,9,n,43,(i+n)%2?7:1);}for(let j=1;j<10;j++)at(0,j,-1,62,2<<3);at(3,9,3,59,1);at(-3,9,3,60);at(3,9,-3,58);at(-3,9,-3,53);}},
  // ---- boats that never made it ----
  drawBarge(set,s){const{x,y,z}=s,t=s.q(7)<.5,at=(i,j,k,id,m)=>t?set(x+i,y+j,z+k,id,m):set(x+k,y+j,z+i,id,m);for(let i=-9;i<=9;i++){const w=Math.round(3.4*Math.sqrt(Math.max(0,1-(i/9.6)**2)));for(let k=-w;k<=w;k++)for(let j=0;j<5;j++){const sd=Math.abs(k)===w||Math.abs(i)===9;if(s.q(i*11+k*5+j*3)<.16)continue;if(j===0||sd)at(i,j+(i>5?1:0),k,j===4?43:21);}}for(let j=1;j<11;j++)if(s.q(j)>.1)at(-1,j,0,17);for(let i=-3;i<2;i++)at(i,8,0,70,6);at(3,1,0,59,2);at(5,2,1,59,1);at(-5,1,0,119);at(-4,1,1,105);},
  extras(set,ox,oz){for(const s of this.near('hamlet',ox+8,oz+8,VRAD[2]+14))this.drawVillage(set,s,ox,oz);for(const s of this.near('delve',ox+8,oz+8,48))this.drawDelve(set,s,ox,oz);for(const s of this.near('wild',ox+8,oz+8,22))this.drawSite(set,s,ox,oz);for(const s of this.near('barge',ox+8,oz+8,20))this.drawBarge(set,s);if(this.opt.v>=4)for(const s of this.near('sink',ox+8,oz+8,20+84))if(Math.abs(s.x-ox-8)<18&&Math.abs(s.z-oz-8)<18)this.drawSink(set,s,ox,oz);}
});
