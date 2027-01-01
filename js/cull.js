// Leaves out what cannot be seen. Each chunk is eight floors; from the one you are in, sight spreads to its neighbours only
// where there is open space to look through, and only ever away from you.
'use strict';
const Cull={on:true,ver:0,key:'',list:null,R:-1,
  order(R){if(this.R===R)return;this.R=R;const L=[];for(let y=-8;y<=8;y++)for(let z=-R;z<=R;z++)for(let x=-R;x<=R;x++)L.push([Math.abs(x)+Math.abs(y)+Math.abs(z),x,y,z]);L.sort((a,b)=>a[0]-b[0]);this.list=new Int8Array(L.length*3);L.forEach((c,i)=>{this.list[i*3]=c[1];this.list[i*3+1]=c[2];this.list[i*3+2]=c[3];});this.w=2*R+3;this.ent=new Uint8Array(this.w*this.w*9);},
  // marks c.see on every chunk: one bit for each floor
  look(W,cam){const cx=Math.floor(cam[0])>>4,cz=Math.floor(cam[2])>>4,cy=Math.max(0,Math.min(8,Math.floor(cam[1])>>4)),R=Math.min(60,W.rd+4),k=cx+','+cy+','+cz+','+R+','+this.ver+','+W.epoch;if(k===this.key&&this.W===W)return;this.key=k;this.W=W;this.order(R);
    const w=this.w,E=this.ent,L=this.list,A=w*w,at=new Array(A).fill(null);E.fill(0);for(const c of W.chunks.values()){c.see=0;const x=c.x-cx+R+1,z=c.z-cz+R+1;if(x>=0&&z>=0&&x<w&&z<w)at[z*w+x]=c;}
    for(let i=0;i<L.length;i+=3){const dx=L[i],dy=L[i+1],dz=L[i+2],y=cy+dy;if(y<0||y>8)continue;const p=(dz+R+1)*w+dx+R+1,j=y*A+p,e=E[j],me=!(dx||dy||dz);if(!e&&!me)continue;const c=at[p];let out=63;
      if(c&&y<8){c.see|=1<<y;if(!me&&c.con){out=0;for(let q=0;q<6;q++)if(e>>q&1)out|=c.con[y*6+q];}}
      if(!out)continue;if(out&1&&dx>=0)E[j+1]|=2;if(out&2&&dx<=0)E[j-1]|=1;if(out&4&&dy>=0&&y<8)E[j+A]|=8;if(out&8&&dy<=0&&y>0)E[j-A]|=4;if(out&16&&dz>=0)E[j+w]|=32;if(out&32&&dz<=0)E[j-w]|=16;}},
  // can any part of this spot be seen? Used for creatures; near ones are always drawn, so their shadows never vanish
  spot(W,x,y,z,h){if(!this.on||this.W!==W)return true;const c=W.chunk(Math.floor(x)>>4,Math.floor(z)>>4);if(!c||c.see===undefined)return true;const a=Math.max(0,Math.min(7,Math.floor(y-1)>>4)),b=Math.max(0,Math.min(7,Math.floor(y+h+1)>>4));for(let f=a;f<=b;f++)if(c.see>>f&1)return true;return y+h>126;},
  cnt:new Int32Array(64),off:new Int32Array(64),
  // draws the floors in `see` and only the faces pointing the ways in `dirs(floor)`
  draw(gx,m,see,dirs){const gl=gx.gl,S=m.seg,C=this.cnt,O=this.off;let n=0,end=-1;for(let f=0;f<8;f++){if(!(see>>f&1)||S[f*7]===S[f*7+7])continue;const D=dirs(f);if(!D)continue;for(let d=0;d<7;d++){const a=S[f*7+d],b=Math.min(90000,S[f*7+d+1]);if(a>=b||!(D>>d&1))continue;if(a===end)C[n-1]+=(b-a)*6;else{C[n]=(b-a)*6;O[n++]=a*24;}end=b;}}
    if(!n)return;gl.bindVertexArray(m.v);if(n===1)gl.drawElements(gl.TRIANGLES,C[0],gl.UNSIGNED_INT,O[0]);else if(this.md===undefined?(this.md=gl.getExtension('WEBGL_multi_draw')):this.md)this.md.multiDrawElementsWEBGL(gl.TRIANGLES,C,0,gl.UNSIGNED_INT,O,0,n);else for(let i=0;i<n;i++)gl.drawElements(gl.TRIANGLES,C[i],gl.UNSIGNED_INT,O[i]);gx.draws++;}
};
window.Cull=Cull;
