// Lumkin talk. A made-up language, sung through a small synthesised throat: every villager has a voice of their own, and it
// follows the words on screen: a beat for each syllable, a rise for a question, a jump for a shout.
'use strict';
const Chatter={cur:null,
  // the shapes of five vowels: three resonances each
  V:{a:[760,1250,2600],e:[520,1850,2550],i:[310,2250,3000],o:[480,880,2500],u:[340,950,2300]},
  who(id,kid){const h=hashStr(String(id)+'v')>>>0,r=n=>(h>>>n&255)/255;return{f:kid?330+r(0)*90:r(8)<.5?118+r(0)*55:205+r(0)*85,z:kid?1.28:r(8)<.5?.94+r(16)*.12:1.1+r(16)*.14,sp:.88+r(4)*.28,w:r(12)<.5?'sawtooth':'square',wob:.03+r(20)*.05};},
  // [vowel, hard start?, gap before, loudness, pitch]
  beats(t,max=34){const o=[];let gap=0;const S=String(t).split(/(?<=[.!?,])\s+/);for(const s of S){const q=/\?$/.test(s),x=/!$/.test(s),n=o.length;for(const w of s.toLowerCase().match(/[a-z']+/g)||[]){const y=w.match(/[^aeiouy]*[aeiouy]+/g)||[w];y.slice(0,4).forEach((k,i)=>{const v=(k.match(/[aeiouy]/)||['e'])[0];o.push([v==='y'?'i':v,/[bcdgkpqt]/.test(k[0]),i?0:gap,i?.8:1,1]);gap=.035;});if(o.length>=max)break;}
      const m=o.length-n;for(let i=n;i<o.length;i++){const u=m>1?(i-n)/(m-1):1;o[i][4]=(x?1.16:1)*(1.08-.16*u)*(q&&u>.7?1+.4*(u-.7)/.3:1);}gap=/,$/.test(s)?.14:.26;if(o.length>=max)break;}return o;},
  stop(){const c=this.cur;this.cur=null;if(c)try{c.g.gain.cancelScheduledValues(0);c.g.gain.setTargetAtTime(0,Snd.ctx.currentTime,.02);c.o.stop(Snd.ctx.currentTime+.12);}catch(e){}},
  // says it; returns how long it takes. near: 0 to 1, pan: -1 to 1
  say(t,id,{kid,near=1,pan=0,max,C=Snd.ctx,out}={}){if(!C||!out&&(!Voice.on()||near<=.02))return 0;const B=this.beats(t,max);if(!B.length)return 0;if(!out){this.stop();Voice.stop();if(C.state!=='running')try{C.resume();}catch(e){}if(!Voice.g){Voice.g=C.createGain();Voice.g.connect(Snd.out);}Voice.vol();out=Voice.g;}
    const w=this.who(id,kid),o=C.createOscillator(),n=C.createBufferSource(),ng=C.createGain(),g=C.createGain(),m=C.createGain(),F=[0,1,2].map(i=>{const f=C.createBiquadFilter(),k=C.createGain();f.type='bandpass';f.Q.value=[6,9,10][i];k.gain.value=[1,.75,.3][i];o.connect(f);ng.connect(f);f.connect(k);k.connect(g);return f;}),lo=C.createBiquadFilter();
    o.type=w.w;o.frequency.value=w.f*B[0][4];F.forEach((f,i)=>f.frequency.value=this.V[B[0][0]][i]*w.z);lo.type='lowpass';lo.frequency.value=420;const lg=C.createGain();lg.gain.value=.16;o.connect(lo);lo.connect(lg);lg.connect(g);n.buffer=Snd.noise;n.loop=true;n.connect(ng);ng.gain.value=0;g.gain.value=0;m.gain.value=near*(w.w==='square'?1.3:1.6);g.connect(m);if(C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=pan;m.connect(p);p.connect(out);}else m.connect(out);
    const t0=C.currentTime+.04;let x=t0;for(const[v,hard,gap,l,p]of B){if(gap>.1)g.gain.setTargetAtTime(0,x,.025);x+=gap/w.sp;const d=(.095+Math.random()*.035)/w.sp,f=w.f*p*(1+(Math.random()-.5)*.1);this.V[v].forEach((h,i)=>F[i].frequency.setTargetAtTime(h*w.z,x,.016));o.frequency.setTargetAtTime(f,x,.02);o.frequency.setTargetAtTime(f*(1-w.wob),x+d*.55,.03);
      if(hard){ng.gain.setValueAtTime(.55*l,x);ng.gain.exponentialRampToValueAtTime(.001,x+.03);}g.gain.setTargetAtTime(l,x+(hard?.014:0),.01);g.gain.setTargetAtTime(.12,x+d*.72,.018);x+=d;}
    g.gain.setTargetAtTime(0,x,.03);o.start(t0);n.start(t0);o.stop(x+.25);n.stop(x+.25);const c={o,g};if(out===Voice.g){this.cur=c;Voice.duck(near>.6);o.onended=()=>{if(this.cur===c){this.cur=null;Voice.duck(false);}try{m.disconnect();}catch(e){}};}return x-t0;},
  // people passing the time of day as you walk by
  HI:['Oh, hello!','Good day to you.','Mind the step.','Have you eaten?','Lovely weather.','There you are!','Careful out there.','Mm, yes, I thought so.'],CHAT:['And then what did she say?','No, he never did!','I told them it would rain.','Well, you know how it is.','Did you hear about the bridge?','That is what I said, too.'],
  tick(g,dt){if((this.w=(this.w??3)-dt)>0)return;this.w=1;if(UI.cur||g.under||!g.p.alive||g.wave||g.raid||g.boss||Voice.src||this.cur||Echo.now||!Voice.on())return;const P=g.p.p,L=[];for(const e of g.ents.list)if(e.pid&&e.s.npc&&!e.dead&&!e.in){const d=Math.hypot(e.p[0]-P[0],e.p[1]-P[1],e.p[2]-P[2]);if(d<15&&!(e.cht>g.clock))L.push([d,e]);}if(!L.length)return;L.sort((a,b)=>a[0]-b[0]);
    const h=g.clockHour(),[d,e]=L[Math.random()<.65?0:Math.min(L.length-1,Math.random()*3|0)];if(h>=21||h<6)return;const A=Math.atan2(e.p[0]-P[0],e.p[2]-P[2]),f=g.dir(),pan=Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(f[0],f[2])-A)*.8)),T=d<5?this.HI:this.CHAT,s=this.say(T[Math.random()*T.length|0],e.pid,{kid:this.kid(g,e),near:Math.max(0,1-d/16)**1.4*.8,pan});e.cht=g.clock+14+Math.random()*16;this.w=s+2.5+Math.random()*4;},
  kid:(g,e)=>{const p=g.folk&&g.folk.p&&g.folk.p[e.pid];return!!(p&&p.kid);}
};
window.Chatter=Chatter;
{const s0=Voice.stop;Voice.stop=function(){Chatter.stop();return s0.call(this);};
 const say0=Voice.say;Voice.say=function(...a){Chatter.stop();return say0.apply(this,a);};
 // whoever you are talking to answers out loud
 const t0=UI.v_talk;UI.v_talk=function(a){const r=t0.call(this,a),L=this.tk,n=L&&L.length;if(this.cur==='talk'&&L&&(L!==this.chL||n!==this.chN)){const q=L[n-1];if(q&&!q[0])Chatter.say(q[1],a.e.pid,{kid:Chatter.kid(this.g,a.e)});}this.chL=L;this.chN=n;return r;};
 // tapping someone opens their shop first: they greet you there
 const r0=UI.open;UI.open=function(v,a,...z){const was=this.cur,r=r0.call(this,v,a,...z);if(v==='trade'&&was!=='trade'&&was!=='talk'&&a&&a.e&&a.e.pid&&this.cur==='trade')Chatter.say(this.trG||'Hello there!',a.e.pid,{kid:Chatter.kid(this.g,a.e)});return r;};
 const y0=Story.talk;Story.talk=function(g,w){y0.call(this,g,w);const q=g.saying&&g.saying[0];if(!UI.cur&&q&&q.at===g.clock)Chatter.say(q.t,'sto'+w);};
 const c0=UI.close;UI.close=function(...a){if(this.cur==='talk'||this.cur==='trade'){Chatter.stop();Voice.duck(false);}return c0.apply(this,a);};
 const w0=Game.prototype.tickWorld;Game.prototype.tickWorld=function(dt){w0.call(this,dt);if(!this.menu)Chatter.tick(this,dt);};}
