// Phones and tablets: a layout where thumbs, map and bars do not cover each other, and words that name the buttons you really have.
'use strict';
{const p0=Main.pads;Main.pads=function(){document.body.classList.add('touch');const t=$('#touch');if(t.firstChild)return;p0.call(this);t.querySelectorAll('button').forEach(b=>b.dataset.t=b.textContent.toLowerCase());};
 const W=[[/hold the left mouse button|hold left[- ]click/gi,m=>m[0]==='H'?'Hold Dig':'hold Dig'],[/right[- ]click/gi,m=>'Use'],[/left[- ]click/gi,()=>'Dig'],[/Shift-click/g,()=>'Tap']];
 const say=e=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){let s=n.data;for(const[r,f]of W)s=s.replace(r,f);if(s!==n.data)n.data=s;}};
 let at=0;const f0=Main.tick;Main.tick=function(g,dt){f0.call(this,g,dt);const t=performance.now();if(this.touch&&t-at>200){at=t;for(const q of['#quest','#tlabel','#hint','#toasts','#place'])say($(q));if(UI.cur)say($('#screen'));}};
 // a device whose only pointer is a finger gets the buttons before the first touch
 if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)addEventListener('DOMContentLoaded',()=>{},{once:true}),Main.coarse=true;
 const b0=Main.boot;Main.boot=async function(...a){const v=await b0.apply(this,a);if(this.coarse&&!this.touch){this.touch=true;this.pads();}return v;};}
