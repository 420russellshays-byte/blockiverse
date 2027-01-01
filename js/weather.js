// Weather with a character of its own: blizzards in the cold, sandstorms in the dry lands, mist at dawn, and nights when stars fall.
// And music that knows where you are: a village by day, the deep, the sky, the sea, and a fight.
'use strict';
const Wea={k:{snow:0,sand:0,mist:0},
  // is this a night of falling stars? Worked out from the world and the day, so friends see it together
  stars(g){return !g.under&&!g.world.dim&&g.rain<.35&&g.dayN>1&&hash3(g.meta.seedN|0,g.dayN,8,21)<.2&&g.time>.6&&g.time<.78;},
  tick(g,dt){const W=g.world,p=g.p.p,x=Math.floor(p[0]),z=Math.floor(p[2]),b=W.biome(x,z),on=!g.under&&!W.dim,cold=b===7||p[1]>86||g.season===3&&b!==5&&b!==9,dry=b===5||b===9,K=this.k,st=g.wx.k==='storm',ease=(k,v)=>K[k]+=(v-K[k])*Math.min(1,dt*.25);
    ease('snow',on&&cold&&g.rain>.25?(st?1:.45):0);ease('sand',on&&dry&&g.rain>.25?(st?1:.55):0);const h=g.clockHour();ease('mist',on&&g.rain<.2&&(b===6||b===3||b===1)&&h>5&&h<8.5&&hash3(g.meta.seedN|0,g.dayN,4,4)<.45?.8:0);
    const say=(k,t)=>{if(K[k]>.3){if(!this['s'+k]){this['s'+k]=1;g.toast(t,'teal');}}else if(K[k]<.05)this['s'+k]=0;};say('snow',st?'A blizzard is closing in':'Snow is blowing in');say('sand','A sandstorm is rising');
    if((this.ot=(this.ot||0)-dt)<=0){this.ot=.3;let r=1;for(let j=2;j<18;j++)if(W.solidAt(x,Math.floor(p[1])+j,z)){r=0;break;}this.od=r;}this.out=(this.out||0)+(this.od-(this.out||0))*Math.min(1,dt*2);
    // the wind leans on you out in the open
    const w=Math.max(K.snow*(st?1:.4),K.sand*(st?1:.5))*this.out;if(w>.3&&!g.p.ride&&!g.p.fly&&g.mode!=='create'){const a=this.dir(g);g.p.v[0]+=Math.cos(a)*w*dt*3.4;g.p.v[2]+=Math.sin(a)*w*dt*3.4;}
    if(this.stars(g)){if(this.sd!==g.dayN){this.sd=g.dayN;this.sf=0;g.toast('The stars are falling tonight. Go and see where they land','gold');g.event('starfall');}if((this.sf-=dt)<=0){this.sf=3+Math.random()*5;this.fall(g);}}
    for(const q of this.q||[])if(g.clock>=q.t){q.d=1;const y=W.ground(Math.floor(q.x),Math.floor(q.z),Math.min(H-2,q.y+3));g.ents.puff([q.x,q.y+.5,q.z],40,'#bfe9ff',{s:6,em:1.8,g:3,l:1.4,z:.09});g.sfx('chime',[q.x,q.y,q.z]);if(Math.hypot(q.x-p[0],q.z-p[2])<14)g.shake(.25);if(y>0&&window.Echo&&Echo.newDawn(g)&&q.r<.2&&Math.hypot(q.x-p[0],q.z-p[2])<45){g.stats.dawnnext=g.dayN+3;g.ents.drop(391,1,[q.x,q.y+.6,q.z]);g.toast('One of the stars is still shining where it fell','gold');}else if(y>0)g.ents.drop(q.r<.12?157:q.r<.55?261:260,q.r<.12?1:q.r<.55?1:3,[q.x,q.y+.6,q.z]);}if(this.q)this.q=this.q.filter(q=>!q.d);},
  dir:g=>hash3(g.meta.seedN|0,g.dayN,2,9)*6.283+Math.sin(g.clock*.05)*.4,
  fall(g){const W=g.world,p=g.p.p,a=Math.random()*6.283,r=10+Math.random()*34,x=p[0]+Math.cos(a)*r,z=p[2]+Math.sin(a)*r;if(!W.ready(Math.floor(x),Math.floor(z)))return;const y=W.ground(Math.floor(x),Math.floor(z));if(y<2||Math.abs(y-p[1])>40)return;const T=1.5,v=[-16,-34,-9];for(let i=0;i<22;i++)g.ents.parts.push({p:[x-v[0]*(T+i*.022),y-v[1]*(T+i*.022),z-v[2]*(T+i*.022)],v:v.slice(),l:T+i*.022,m:0,c:i?[.55,.85,1]:[1,1,1],z:1.15-i*.046,g:0,em:2.4,ghost:1});(this.q=this.q||[]).push({x,y,z,t:g.clock+T,r:Math.random()});},
  draw(g,gx,cam){const K=this.k,n=g.set.particles,t=g.clock,a=this.dir(g),cx=Math.cos(a),cz=Math.sin(a),o=.25+.75*(this.out||0);const blow=(k,N,c,z,sp,l)=>{if(k<.06)return;const B=Math.round(N*n*k*o);for(let i=0;i<B;i++){const q=i*7.31,d=sp*(.7+(i%7)*.09),w=m=>((m%28)+28)%28-14,x=w(q*13.7+t*cx*d-cam[0]),zz=w(q*5.13+t*cz*d-cam[2]),y=((q*3.77+Math.sin(t*1.3+i)*1.2-cam[1]-t*(z>.05?1.4:.3))%12+12)%12-5;if(x*x+zz*zz<1)continue;gx.box(M4.chain(M4.tr(x,y,zz),M4.ry(-a)),z*l,z,z,0,c,1.05,[1,0,0,0]);}};
    blow(K.snow,520,V3.sc([.9,.95,1],.25+g.day*.8),.03,15,2.2);blow(K.sand,430,V3.sc([.86,.6,.4],.2+g.day*.8),.022,20,5);},
  env(g,R){const e=R.e,K=this.k,d=g.day,o=.3+.7*(this.out||0),mixc=(k,c)=>{const C=V3.sc(c,.1+d*.85);e.uHor=V3.mix(e.uHor,C,k);e.uZen=V3.mix(e.uZen,C,k*.85);e.uSunC=V3.sc(e.uSunC,1-k*.7);};if(e.uUnder>.5)return R;if(K.snow>.02){mixc(K.snow*.8*o,[.78,.84,.92]);e.uFogD*=1+K.snow*6*o;}if(K.sand>.02){mixc(K.sand*.85*o,[.8,.5,.3]);e.uFogD*=1+K.sand*7*o;}if(K.mist>.02){mixc(K.mist*.45*o,[.8,.84,.88]);e.uFogD*=1+K.mist*3.2*o;}return R;}
};
window.Wea=Wea;
{const s0=Game.prototype.tickWorld;Game.prototype.tickWorld=function(dt){s0.call(this,dt);if(!this.menu)Wea.tick(this,dt);};
 const e0=Main.env;Main.env=function(g){const R=e0.call(this,g);return g.menu?R:Wea.env(g,R);};
 const x0=Main.extras;Main.extras=function(g,gx,cam,dt){gx.lo=true;try{x0.call(this,g,gx,cam,dt);Wea.draw(g,gx,cam);}finally{gx.lo=false;}};
 FEATS.push(['starfall','Wish upon','See the stars fall',1]);}
// ---- music by place and mood ----
const MOOD={day:{b:.62,n:.62,o:1,r:.35,c:900,w:'sine'},night:{b:.78,n:.45,o:1,r:.35,c:520,w:'sine'},village:{b:.36,n:.72,o:1,r:.28,c:1300,w:'triangle',pluck:1,waltz:1},deep:{b:1.05,n:.3,o:0,r:.4,c:340,w:'sine',low:1},sky:{b:.7,n:.55,o:2,r:.3,c:1500,w:'sine',air:1},sea:{b:.9,n:.42,o:1,r:.35,c:420,w:'sine',air:1},storm:{b:.58,n:.4,o:0,r:.25,c:480,w:'triangle',low:1},tense:{b:.42,n:.3,o:0,r:0,c:520,w:'triangle',low:1,pulse:1},fight:{b:.3,n:.5,o:1,r:0,c:1100,w:'sawtooth',low:1,drum:1},boss:{b:.27,n:.62,o:1,r:0,c:1300,w:'sawtooth',low:1,drum:2}};
Snd.mood=function(g){if(!g||g.menu)return'day';const p=g.p.p;if(g.boss||g.ents.list.some(e=>e.s.big&&!e.dead))return'boss';if(g.wave||g.raid||g.feud&&Object.keys(g.feud.help).length||Object.values(g.folk&&g.folk.rd?g.folk.rd.t:{}).some(T=>T.hold))return'fight';let n=0;for(const e of g.ents.list)if(!e.dead&&e.d<16&&(e.s.bad&&e.st==='chase'||e.s.scout&&e.mad>0))n++;if(n>2)return'fight';if(n)return'tense';if(g.world.wet(Math.floor(p[0]),Math.floor(p[1]+1),Math.floor(p[2])))return'sea';if(g.under||g.eyeL<.25&&p[1]<SEA+2)return'deep';if(Wea.k.snow>.6||Wea.k.sand>.6||g.rain>.7&&g.wx.k==='storm')return'storm';if(p[1]>92)return'sky';if(g.day>.35&&g.marks.some(m=>(m.k==='hamlet'||m.k==='van')&&!m.far&&Math.hypot(m.x-p[0],m.z-p[2])<44))return'village';return g.day<.3?'night':'day';};
Snd.music=function(g){const C=this.ctx;if(!C||this.vol.music<=0)return;const t=C.currentTime;
  // a fight does not wait for the end of a quiet phrase
  if(t<this.next){if(t-(this.mc||0)>1){this.mc=t;const k=this.mood(g);if((k==='fight'||k==='boss')&&this.md!==k&&this.next-t>.6)this.next=t+.3;}return;}
  const k=this.mood(g),q=MOOD[k],ch0=this.md!==k;this.md=k;const b=g?g.lastB||2:2,sc=this.modes[b]||this.modes[2],root=[45,48,50,47,52,46,43,45,50,41,53,44,52,43][b]-(q.low?5:0);this.ph=(this.ph||0)+1;const N=(n,oct=0)=>440*2**((root+oct*12+sc[((n%5)+5)%5]+12*Math.floor(n/5)-69)/12);
  if(!ch0&&this.ph%5===0&&Math.random()<q.r){this.next=t+8+Math.random()*13;return;}
  const B=q.b,bars=q.waltz?12:8,ch=(q.drum?[0,0,3,4]:[0,3,1,4,2])[this.ph%(q.drum?4:5)],D2=B*bars;
  for(const i of q.low?[0,2]:[0,2,4]){const o=C.createOscillator(),o2=C.createOscillator(),f=C.createBiquadFilter(),g2=C.createGain();o.type=q.drum?'sawtooth':'triangle';o2.type='sine';o.frequency.value=N(ch+i);o2.frequency.value=N(ch+i)*(q.air?1.007:1.004);f.type='lowpass';f.frequency.value=q.c*(q.drum?.5:1);g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(q.drum?.028:q.waltz?.03:.05,t+D2*.35);g2.gain.linearRampToValueAtTime(0,t+D2*1.15);o.connect(f);o2.connect(f);f.connect(g2);g2.connect(this.mus);o.start(t);o2.start(t);o.stop(t+D2*1.2);o2.stop(t+D2*1.2);}
  let m=this.mel===undefined?4:this.mel;const T=(f,d,o)=>{this.bus=this.mus;this.tone(f,d,o);},Z=(f,d,o)=>{this.bus=this.mus;this.nz(f,d,o);};
  // a tune worth remembering: half of each phrase comes back from the one before
  const old=this.tune&&this.tuk===k&&Math.random()<.55?this.tune:null,tune=[];
  for(let i=0;i<bars;i++){const d=i*B;
    if(q.drum){T(N(ch+(i%4===3?2:0),-1),.17,{w:'sawtooth',v:.06,d});if(i%2===0)Z(110,.13,{v:.32,k:'lowpass',d});else if(q.drum>1||i%4===3)Z(1900,.07,{v:.1,d});if(q.drum>1)Z(5200,.03,{v:.05,d:d+B/2});}
    if(q.pulse&&i%2===0)Z(90,.16,{v:.2,k:'lowpass',d});
    if(q.waltz){if(i%3===0){T(N(ch,-1),.5,{w:'triangle',v:.07,d});}else T(N(ch+(i%3)*2),.22,{w:'triangle',v:.032,d});if(i%6===0)Z(2600,.03,{v:.05,d});}
    const on=old&&i<bars/2?old[i]!==null&&old[i]!==undefined:Math.random()<q.n;if(on){if(old&&i<bars/2)m=old[i];else{m+=(Math.random()*5|0)-2;m=Math.max(0,Math.min(11,m));}tune[i]=m;const f=N(m,q.o),e=d+(!q.drum&&Math.random()<.15?B/2:0),v=q.drum?.036:.075;T(f,q.pluck?.5:q.drum?.24:1.7,{v,d:e,w:q.w});T(f*2,q.pluck?.3:.7,{v:v*.3,d:e});if(!q.drum)T(f*3.01,.25,{v:v*.16,d:e});if(q.air&&Math.random()<.4)T(f*1.5,2.4,{v:.02,d:e+B});}else tune[i]=null;}
  this.tune=tune;this.tuk=k;this.mel=m;this.next=t+D2;};
