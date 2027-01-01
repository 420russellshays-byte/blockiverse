// The story: why the spires went silent. Found in pieces, in any order, and kept in the Journal under Echoes.
// What has been heard lives in g.stats as plain numbers, so old saves load as they are and the quest list is not touched.
// Every line here is about the past. None of it says how to beat anything.
'use strict';
const ECHOES=[
 ['first','The First Note','A spire remembers',g=>g.chimes.length>=1,['Stand here. No, closer.','You do not make the sound. You let it through.','There. Did you hear the dark step back?']],
 ['choir','The Choir','A spire remembers',g=>g.chimes.length>=2,['A tower for every valley, and a singer awake in every tower.','We sing so the children can sleep. It is not a hard life.','Orrin has the low part. You feel it in your feet before you hear it.']],
 ['tired','Supper','A spire remembers',g=>g.chimes.length>=3,['Three singers buried this winter. Nobody has come to learn.','Orrin counted us at supper. Then he counted again.','He asked what happens when the last of us stops. I told him to eat.']],
 ['held','A Note That Never Ends','A spire remembers',g=>g.chimes.length>=4,['He has found a way to hold a note for ever.','We told him a song has to breathe.','He said, so does the dark.']],
 ['night','The Night It Stopped','A spire remembers',g=>g.chimes.length>=5,['Every tower caught the same note, and would not let it go.','Nobody heard it end. We only noticed that nothing came after.','Take the little ones. Leave the bells. Go.']],
 ['bell','The Bellmaker','An old place remembers',g=>Echo.lair(g,'furnace'),['I cast every bell in the towers. Now I cannot keep one coal alight.','The fire did not go cold. It is waiting, like everything else.','I will stand here until it starts again. Somebody should.']],
 ['glass','What He Wanted','An old place remembers',g=>Echo.lair(g,'glass'),['She sang to the flowers every morning. When the song froze, so did they.','They have not dropped a petal since.','Is this not what he wanted? Nothing here will ever end.']],
 ['drown','From the Top','An old place remembers',g=>Echo.lair(g,'choir'),['We stayed when the others ran.','If enough of us keep the old tune, his might break.','The water is at the third step. Once more, from the top.']],
 ['kept','What the Villages Kept','A village remembers',g=>g.stats.belong>0,['You are one of us now, so you should know. Our people came down from the towers.','We were the ones who ran, with the children on our backs. We were ashamed, so we stopped telling it.','That tune we hum at bedtime? That is the low part. It was his.']],
 ['under','One Breath','The Undersky remembers',g=>g.stats.rift>0,['I did not want it to end. That is all. That is the whole of it.','They left, and I kept holding. If I breathe, it is over.','The things in the dark used to be our songs. They do not know me any more.']],
 ['orrin','Another Verse','The silence remembers',g=>!!g.won,['Oh.','Is that what comes after?','There was another verse. I had forgotten there was another verse.']],
 ['lull','Lullaby','The deep remembers',g=>g.stats.coil>0,['Before the first tower, something was already asleep down here.','The song was never only to keep the dark away. It was a lullaby.','Sing softly. It turns over sometimes.']]];
const CARVED=['A row of small figures with their mouths open. Above them stands a tower, with lines coming off it like sunlight.','The same small figures, carrying baskets and children towards the hills. One has stayed behind by the tower.','Hundreds of tally marks. Under them, in careful letters: STILL NO MORNING SONG.','A face with its mouth scratched away. Later, someone else has tried to carve it back in.'];
// what people say about it. They do not agree, and most of them are a little bit right
const OLDTALK={
 before:['They got tired, that is what my father said. You try singing for a thousand years.','Something ate the song. It is still down there, being full.','Somebody loved it too much. My gran would never say who.','There was never any song. It was the wind, and people were lonelier then.','The singers quarrelled. People who live in towers always do.','It did not stop. It got stuck. Listen on a still night and tell me I am wrong.','We do not talk about the towers. We just do not. Have some soup.','One of them stayed behind. In the story there is always one who stays behind.','My gran hummed a tune from up there. Only the low part. She said that was all we had left.'],
 some:['You have been waking them. I heard one, two nights ago. I had to sit down.','So there were people up there. I always hoped it was people.','If the song went wrong, then someone must have been singing it. Poor soul.','My children asked me what that sound was. I told them the truth. I said, that is morning.'],
 won:['Orrin. So he had a name. We should have kept that, at least.','I thought I would be glad. I am glad. I am a bit sad as well.','All that time, and he was only holding his breath.','It is louder in the mornings now. I am not complaining.'],
 dawn:['You gave it back. You could have kept the sky, and you gave it back.','There is a new part in the song. Did you know? I think it is yours.','The low voice is singing again. My gran would have known it.','The nights feel shorter. They are not. I counted.']};
const Echo={
  q:[],now:null,
  lair(g,k){const s=g.folk&&g.folk.la&&g.folk.la.s[k];return!!(s&&s.won);},
  has(g,k){return g.stats['echo_'+k]>0;},
  n(g){return ECHOES.filter(e=>this.has(g,e[0])).length;},
  carved(g){return Math.min(CARVED.length,g.stats.carved||0);},
  // once a second: has anything happened that a place would remember?
  tick(g){
    if(this.g!==g){this.g=g;this.q=[];this.now=null;this.hide();
      // a world from before the story, or one that closed mid-echo: what was already earned is simply there
      let n=0;for(const e of ECHOES)if(!this.has(g,e[0])&&e[3](g)){g.stats['echo_'+e[0]]=g.dayN;n++;}
      if(n){g.stats.echo=this.n(g);g.world.dirtySave=true;g.toast('Your Journal has '+n+(n===1?' new Echo':' new Echoes')+' from what you have already done','teal');}return;}
    if(this.newDawn(g)&&g.stats.dawntold!==g.stats.dawnback){g.stats.dawntold=g.stats.dawnback;g.toast('Something is shining on the spires you have woken','gold');g.sfx('chime');}
    for(const e of ECHOES)if(!this.has(g,e[0])&&e[3](g)){g.stats['echo_'+e[0]]=g.dayN;g.event('echo');g.xp(10);g.world.dirtySave=true;this.q.push({t:e[1],s:e[2],l:e[4],w:e[0]==='under'?9:6});}
    this.carve(g);},
  carve(g){const n=g.stats.carved||0;if(n>=CARVED.length||g.under||g.world.dim||g.world.gen.opt.flat)return;const P=g.p.p;for(const k of['ruin','keep','wild']){let L=[];try{L=g.world.gen.near(k,P[0],P[2],40);}catch(e){continue;}for(const s of L){const id='at_'+k+Math.round(s.x)+'_'+Math.round(s.z);if(g.stats[id]||Math.hypot(s.x-P[0],s.z-P[2])>(s.rad||7)+4||Math.abs((s.y||P[1])-P[1])>14)continue;g.stats[id]=1;g.stats.carved=n+1;g.xp(5);g.world.dirtySave=true;this.q.push({t:'A carving',s:'Worn almost smooth',l:[CARVED[n]],w:2.5,c:1});return;}}},
  // ---- hearing one: words in the air, nothing stops, nothing to press ----
  busy(g){return!g.p.alive||g.wave||g.boss||g.raid||UI.cur||g.ents.list.some(e=>e.lair&&!e.dead&&!e.gh);},
  box(){let b=document.getElementById('echo');if(!b){const s=document.createElement('style');s.textContent='#echo{position:absolute;left:0;right:0;top:25%;text-align:center;padding:0 7vw;opacity:0;transition:opacity .7s;pointer-events:none}#echo.on{opacity:1}#echo b{display:block;color:var(--teal);font:400 18px "Lilita One",Nunito,system-ui,sans-serif;margin-bottom:5px}#echo p{margin:0 auto;max-width:620px;font:700 clamp(17px,2.3vw,23px)/1.35 Nunito,system-ui,sans-serif;text-shadow:0 2px 8px #160b28,0 0 3px #160b28}body.coach #echo{opacity:0}.ech p{margin:0 0 5px}.ech.no{opacity:.5}body.touch #echo{top:23%;padding:0 26vw}@media(orientation:portrait){body.touch #echo{top:30%;padding:0 22px}}';document.head.append(s);b=document.createElement('div');b.id='echo';b.setAttribute('role','status');document.getElementById('hud').append(b);}return b;},
  hide(){const b=document.getElementById('echo');if(b)b.classList.remove('on');},
  frame(g,dt){const N=this.now;if(!N){if(this.g===g&&this.q.length&&!this.busy(g)){const q=this.q[0];if((q.w-=dt)<=0){this.q.shift();this.now={...q,i:-1,left:0};}}return;}
    if(UI.cur)return;if(this.busy(g)){this.now=null;this.hide();return;}
    if(!N.c&&g.set.calm!==true&&Math.random()<dt*14)this.ghosts(g,N);
    if((N.left-=dt)>0){if(N.left<.7)this.hide();return;}
    if(++N.i>=N.l.length){this.now=null;this.hide();g.toast(N.c?'Carving kept in your Journal':'Echo kept in your Journal','teal');return;}
    const b=this.box(),l=N.l[N.i];b.innerHTML='<b></b><p></p>';b.firstChild.textContent=N.t;b.lastChild.textContent=N.c?l:'“'+l+'”';b.classList.add('on');N.left=2.6+l.length*.055;if(!N.c)g.sfx('sing');},
  // five shapes made of light, standing in a ring around you, singing
  ghosts(g,N){const P=g.p.p;if(!N.at)N.at=P.slice();const i=Math.random()*5|0,a=i*1.2566+.6,h=Math.random()*1.7;g.ents.puff([N.at[0]+Math.cos(a)*5+(Math.random()-.5)*.5,N.at[1]+.1+h,N.at[2]+Math.sin(a)*5+(Math.random()-.5)*.5],1,h>1.35?'#fff6c0':'#8ffff0',{s:.15,em:1.4,g:-.25,l:1.3,z:.08});},
  // ---- the Journal page ----
  page(g){const n=this.n(g),c=this.carved(g),row=(t,s,L,no)=>`<div class="rc ech${no?' no':''}" style="grid-template-columns:minmax(0,1fr)"><div>${esc(t)}<small>${esc(s)}</small>${L.map(l=>`<p>${esc(l)}</p>`).join('')}</div></div>`;
    return`<p class="dim" style="margin-bottom:12px">${n||c?`${n} of ${ECHOES.length} Echoes heard, ${c} of ${CARVED.length} carvings found.`:'Old places remember what happened in them. Nothing has spoken to you yet.'}</p><div class="col">${ECHOES.map(e=>this.has(g,e[0])?row(e[1],e[2]+', day '+g.stats['echo_'+e[0]],e[4].map(l=>'“'+l+'”')):row('Not heard yet',e[2],[],1)).join('')}${CARVED.slice(0,c).map(t=>row('A carving','Worn almost smooth',[t])).join('')}</div>`;},
  // ---- asking about it ----
  ask(g,p){const S=g.stats.dawnback?'dawn':g.won?'won':g.chimes.length>=2&&(hashStr(p.id+'s')>>>0)%3?'some':'before',L=OLDTALK[S];return L[(hashStr(p.id+'o')>>>0)%L.length];},
  // ---- the last choice: keep the note he was holding, or let it go ----
  dawnAt(g){if(g.inv.charm&&g.inv.charm.id===391)return'charm';const i=g.inv.s.findIndex(s=>s&&s.id===391);return i<0?null:i;},
  canGive(g){return!!g.won&&!g.stats.dawnback&&this.dawnAt(g)!==null;},
  // you gave it back, so the song makes another. From the next day one waits on every woken spire, and a falling star may carry one too
  // (telling the game about it adds one, so the number is the day after)
  newDawn(g){return g.stats.dawnback>0&&this.dawnAt(g)===null&&g.dayN>=g.stats.dawnback&&!(g.stats.dawnnext>g.dayN);},
  take(g){if(!this.newDawn(g))return false;g.stats.dawnnext=g.dayN+3;g.give(391,1);const P=g.p.p;g.sfx('chime');g.ents.puff([P[0],P[1]+1.5,P[2]],70,'#ffd66b',{s:7,em:1.8,g:-2,l:1.6});g.toast('The song has given you a new Dawnheart','gold');g.save();return true;},
  give(g){const at=this.dawnAt(g);if(at===null||!this.canGive(g))return false;if(at==='charm')g.inv.charm=null;else g.inv.s[at]=null;if(g.mode!=='create')g.p.fly=false;g.stats.dawnback=g.dayN;UI.dirty=true;const P=g.p.p;for(let i=0;i<4;i++)setTimeout(()=>{if(window.G!==g)return;g.sfx('chime');g.ents.puff([P[0],P[1]+1+i*2,P[2]],60,i%2?'#ffd66b':'#8ffff0',{s:10,em:1.8,g:-2,l:1.8});},i*520);g.shake(.5);g.event('dawnback');g.xp(60);g.save();return true;}
};
window.Echo=Echo;
{const P=Game.prototype;
 const s0=P.spawnTick;P.spawnTick=function(){s0.call(this);if(!this.menu)Echo.tick(this);};
 const t0=P.tickWorld;P.tickWorld=function(dt){t0.call(this,dt);if(!this.menu)Echo.frame(this,dt);};
 // the returned note: every woken spire keeps twice as much land safe, and breath comes back as if someone sang beside you
 const c0=P.calm;P.calm=function(x,z){return c0.call(this,x,z)||!!this.stats.dawnback&&!this.under&&this.chimes.some(c=>Math.hypot(c.x-x,c.z-z)<192);};
 const h0=P.has;P.has=function(k){return k==='wind'&&!!this.stats.dawnback||h0.call(this,k);};
 // Journal
 const j0=UI.v_journal;UI.v_journal=function(...a){j0.apply(this,a);const s=document.querySelector('#screen .pan .seg'),on=this.jt==='echo';if(!s)return;s.insertAdjacentHTML('beforeend',`<button data-a="jt" data-v="echo" class="${on?'on':''}">Echoes</button>`);if(on){Echo.box();s.insertAdjacentHTML('afterend',Echo.page(this.g));}};
 // villagers
 const v0=UI.v_talk;UI.v_talk=function(a){v0.call(this,a);const b=document.querySelector('#screen [data-a=tks][data-k=joke]');if(b)b.insertAdjacentHTML('beforebegin','<button data-a="tks" data-k="old">What happened to the spires?</button>');};
 const a0=Minds.act;Minds.act=function(g,p,e,k){if(k!=='old')return a0.call(this,g,p,e,k);UI.tk.push([1,'What happened to the spires?'],[0,this.lv(g,p.id)<1?'Ask someone who likes you.':Echo.ask(g,p)]);};
 // the ending
 UI.v_win=function(){this.show(this.pan('The worlds are singing',`<div class="col"><p>Old Quiet is only a mask now, lying in the moss. Behind it was a singer named Orrin, who could not bear for the song to end, and so held one note until there was nothing else.</p><p>Above you, every spire has found the next one.</p><p>The note he was holding is still warm. It is called the Dawnheart. Wear it as a charm and jump twice and hold to fly. Or carry it to a woken spire and let it go.</p><p class="dim">Day ${this.g.dayN}. The rift behind you leads home. There is plenty left to build.</p><button class="go" data-a="close">Carry on</button></div>`,500));};
 const r0=UI.v_travel;UI.v_travel=function(a){r0.call(this,a);const c=document.querySelector('#screen .pan .col');if(c&&Echo.newDawn(this.g))c.insertAdjacentHTML('afterbegin','<button class="go" data-a="dawntake">Take the new Dawnheart</button>');if(c&&Echo.canGive(this.g))c.insertAdjacentHTML('beforeend','<button class="alt" data-a="dawnask">Give the Dawnheart back to the song</button>');};
 UI.v_dawnask=function(){this.show(this.pan('Let it go?',`<div class="col"><p>This is the note Orrin could not stop holding. If you let it go, the song can finish, and start again.</p><p>This Dawnheart will be gone. But a song that goes on makes new light: from tomorrow, look for another on any spire you have woken. Every spire you have woken will keep twice as much land safe, and your stamina will always come back faster.</p><button class="go" data-a="dawngive">Let it go</button><button data-a="close">Keep it</button></div>`,480));};
 UI.v_dawn=function(){this.show(this.pan('The next verse',`<div class="col"><p>It leaves your hands without any weight at all.</p><p>For a moment there is no sound anywhere. Then, far down, someone takes a breath.</p><p>The low part comes in, and it is not afraid of ending.</p><p class="dim">From tomorrow, look for a new light on the spires you have woken.</p><button class="go" data-a="close">Listen</button></div>`,460));};
 const u0=UI.act;UI.act=function(a,b,ev){if(a==='dawntake'){Echo.take(this.g);this.close();return;}if(a==='dawnask'){this.open('dawnask');return;}if(a==='dawngive'){if(Echo.give(this.g))this.open('dawn');else this.close();return;}return u0.call(this,a,b,ev);};
 FEATS.push(['echo','Listener','Hear all 12 Echoes',12],['dawnback','The next verse','Let the song go on',1]);
}