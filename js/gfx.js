// WebGL2 renderer: sun shadows, coloured block light, bevelled edges, refracting water, light shafts, bloom and a ringed-planet sky.
'use strict';
const M4={persp(f,a,n,r){const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]);},
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),tr:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),sc:(x,y=x,z=x)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
 rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);},ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);},rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);},
 chain(...m){return m.reduce((a,b)=>M4.mul(a,b));},
 inv(m){const o=new Float32Array(16),a=m;const b=[];const s0=a[0]*a[5]-a[4]*a[1],s1=a[0]*a[6]-a[4]*a[2],s2=a[0]*a[7]-a[4]*a[3],s3=a[1]*a[6]-a[5]*a[2],s4=a[1]*a[7]-a[5]*a[3],s5=a[2]*a[7]-a[6]*a[3],c5=a[10]*a[15]-a[14]*a[11],c4=a[9]*a[15]-a[13]*a[11],c3=a[9]*a[14]-a[13]*a[10],c2=a[8]*a[15]-a[12]*a[11],c1=a[8]*a[14]-a[12]*a[10],c0=a[8]*a[13]-a[12]*a[9],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
  o[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;o[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;o[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;o[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;o[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;o[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;o[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;o[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;o[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;o[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;o[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;o[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;o[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;o[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;o[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;o[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return o;}};
const V3={dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm(a){const l=Math.hypot(...a)||1;return a.map(v=>v/l);},mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sc:(a,k)=>a.map(v=>v*k)};
const srgb=h=>hex(h).map(v=>(v/255)**2.2);

class Gfx{
  constructor(canvas,lite){
    const gl=this.gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)throw new Error('WebGL2 is not available');
    this.canvas=canvas;this.hdr=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    this.q={shadow:2048,vol:12,ssr:1,scale:1,bloom:1,shadows:true,lite:lite?1:0};this.env={};this.INST=9000;this.nLo=0;this.lo=false;this.inst=new Float32Array(this.INST*24);this.nInst=0;this.meshes=new Set();
    this.build();this.solo={};
  }
  prog(vs,fs){const gl=this.gl,p=gl.createProgram();(this.progs=this.progs||[]).push(p);for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;\n'+(this.q.lite?'#define LITE 1\n':'')+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(h)+s.split('\n').map((l,i)=>(i+3)+' '+l).slice(0,60).join('\n'));gl.attachShader(p,h);}
    ['a0','a1','a2','a3','a4','a5','a6','a7'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]={l:gl.getUniformLocation(p,a.name),t:a.type,s:a.size};}
    const set=(k,v)=>{const q=u[k];if(!q)return;switch(q.t){case gl.FLOAT:q.s>1?gl.uniform1fv(q.l,v):gl.uniform1f(q.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q.l,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(q.l,false,v);break;default:gl.uniform1i(q.l,v);}};
    return{p,u,set,use(all){gl.useProgram(p);if(all)for(const k in all)if(u[k])set(k,all[k]);}};}
  build(){this.shaders();this.buffers();}
  // phones get a lighter set of shaders with the same look but far less work for each pixel
  setLite(v){v=v?1:0;if(this.q.lite===v)return;this.q.lite=v;for(const p of this.progs||[])this.gl.deleteProgram(p);this.progs=[];this.shaders();this.shSize=0;this.shC=null;}
  shaders(){
    const SKY=`uniform vec3 uZen,uHor,uGlow,uSunD,uSunC,uAmbS,uAmbG,uFogC;uniform float uTime,uNight,uFogD,uUnder,uDim,uRain;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.62));float s=max(dot(d,uSunD),0.);c+=uGlow*(pow(s,5.)*.35+pow(s,48.)*.5)*(1.-uRain*.8);if(d.y<0.)c=mix(c,uHor*.72,min(1.,-d.y*2.));return c;}
vec3 fogIt(vec3 c,vec3 p){float d=length(p);vec3 v=p/max(d,.001);if(uUnder>2.5){return mix(c,uFogC,1.-exp(-pow(d*uFogD*1.45,2.4)));}if(uUnder>.5){float k=1.-exp(-d*(uUnder>1.5?.9:.055));return mix(c,uFogC,k);}float k=1.-exp(-pow(d*uFogD,4.2));float hz=1.-exp(-d*uFogD*.32);vec3 s=skyCol(normalize(vec3(v.x,max(v.y,.02),v.z)));c=mix(c,s,hz*.16);return mix(c,s,clamp(k,0.,1.));}`;
    const LIT=`uniform sampler2DShadow uShadow;uniform mat4 uShM;uniform float uShOn;uniform vec3 uHandP;uniform vec3 uHandC;
float shadowAt(vec3 p,vec3 n,float ndl){if(uShOn<.5)return 1.;vec3 q=p+n*(.045+.09*(1.-ndl));vec4 s=uShM*vec4(q,1.);vec3 c=s.xyz*.5+.5;float e=max(abs(s.x),abs(s.y));if(e>.98||c.z>1.)return 1.;
#ifdef LITE
return mix(texture(uShadow,c),1.,smoothstep(.8,.98,e));
#else
float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)*6.28;vec2 r=vec2(cos(a),sin(a))*(1.1/2048.);float v=0.;v+=texture(uShadow,vec3(c.xy+r,c.z));v+=texture(uShadow,vec3(c.xy-r,c.z));v+=texture(uShadow,vec3(c.xy+vec2(-r.y,r.x),c.z));v+=texture(uShadow,vec3(c.xy+vec2(r.y,-r.x),c.z));return mix(v*.25,1.,smoothstep(.8,.98,e));
#endif
}
vec3 lightUp(vec3 alb,vec3 N,vec4 l,float ao,vec3 p,float wrap,float spec){float sk=l.x*l.x;float ndl=max(dot(N,uSunD),0.);ndl=mix(ndl,ndl*.5+.5*smoothstep(-.3,.6,dot(N,uSunD)),wrap);float sh=ndl>0.?shadowAt(p,N,ndl)*smoothstep(.15,.7,l.x):0.;
 vec3 amb=mix(uAmbG,uAmbS,N.y*.5+.5)*sk*ao;amb+=vec3(.011,.012,.02)*(ao*.6+.4)*(1.+uDim*8.);vec3 b=l.yzw;b=(b*b*1.05+b*b*b*b*.75)*(.45+.55*ao)*(.82+.18*N.y);
 vec3 hd=uHandP-p;float h=max(0.,1.-length(hd)/13.);vec3 hl=uHandC*h*h*(.45+.55*max(dot(N,normalize(hd+vec3(0.,.4,0.))),0.));vec3 c=alb*(uSunC*ndl*sh+amb+b+hl);vec3 V=normalize(-p),Hh=normalize(V+uSunD);c+=uSunC*sh*spec*pow(max(dot(N,Hh),0.),40.);return c;}`;
    const VS=`in vec4 a0;in vec4 a1;in vec4 a2;in vec4 a3;uniform mat4 uVP,uM;uniform vec3 uCam;uniform float uTime2,uWind;out vec3 vP;out vec3 vUV;flat out int vNF;out vec4 vL;out vec4 vT;flat out float vEm;flat out int vFl;
void main(){vec3 q=a0.xyz/16.;vec4 w=uM*vec4(q,1.);int fl=int(a1.w+.5);vFl=fl>>4;vEm=float(fl&15)/15.;if((fl&16)!=0){vec3 W=w.xyz+uCam;float k=(a1.y>8.||int(a1.z)<6)?1.:0.;w.xz+=k*uWind*vec2(sin(uTime2*1.7+W.x*.7+W.z*.4+W.y*.5),cos(uTime2*1.4+W.z*.8+W.x*.3))*(int(a1.z)>=6?.09:.03);}
if((fl&32)!=0&&int(a1.z)==2){vec3 W=w.xyz+uCam;w.y+=sin(uTime2*1.3+W.x*.6+W.z*.35)*.028-.02;}vP=w.xyz;vUV=vec3(a1.xy/16.,a0.w);vNF=int(a1.z+.5);vL=a2;vT=a3;gl_Position=uVP*w;}`;
    const NRM=`const vec3 FN[7]=vec3[7](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,1,0));const vec3 FU[7]=vec3[7](vec3(0,0,-1),vec3(0,0,1),vec3(1,0,0),vec3(1,0,0),vec3(1,0,0),vec3(-1,0,0),vec3(1,0,0));const vec3 FV[7]=vec3[7](vec3(0,1,0),vec3(0,1,0),vec3(0,0,-1),vec3(0,0,1),vec3(0,1,0),vec3(0,1,0),vec3(0,0,1));`;
    this.pChunk=this.prog(VS,`uniform sampler2DArray uTex;uniform mat4 uM;uniform vec3 uCam;uniform vec4 uLit;uniform vec4 uChimes[8];uniform float uFlash,uFarCut,uSnow;uniform float uSL[8];uniform vec4 uTf,uLf;in vec3 vP;in vec3 vUV;flat in int vNF;in vec4 vL;in vec4 vT;flat in float vEm;flat in int vFl;out vec4 o;
${SKY}${LIT}${NRM}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// square dots with clean edges up close, smooth and steady far away
vec4 crisp(vec2 u,float l,bool one){vec2 p=u*64.,w=clamp(fwidth(p),.0001,1.),q=floor(p+.5);q+=clamp((p-q)/w,-.5,.5);if(one)q=clamp(q,.5,63.5);
#ifdef LITE
return texture(uTex,vec3(q/64.,l));
#else
return textureGrad(uTex,vec3(q/64.,l),dFdx(u),dFdy(u));
#endif
}
#ifdef LITE
#define NC 2
float vn(vec2 p){return .5+.25*sin(p.x*2.1+p.y*.8)+.25*sin(p.y*2.5-p.x*.7+1.3);}
#else
#define NC 8
uniform sampler2D uNz;float vn(vec2 p){return texture(uNz,p/128.).r;}
#endif

void main(){if(uFarCut>0.&&length(vP.xz)<uFarCut)discard;int n=vNF&7,ed=vNF>>3;vec2 uv=vUV.xy;vec3 T;vec4 t;if((vFl&2)!=0){vec2 q=uv+vec2(sin(uTime*.22+uv.y*2.),uTime*(n==2?.05:.22))*.35;t=texture(uTex,vec3(q,vUV.z));}else t=crisp(vec2(uv.x,1.-uv.y),vUV.z,n==6);
 bool cut=(vFl&1)!=0||n==6;if(t.a<.35)discard;vec3 tint=vT.rgb;if((vFl&4)!=0){tint=t.a<.9?tint:vec3(1.);}vec3 alb=t.rgb*t.rgb*tint*tint;
 vec3 W=vP+uCam;if(uLit.x<0.){float ly=vUV.z;bool turf=abs(ly-uSL[0])<.5||abs(ly-uSL[1])<.5||abs(ly-uSL[2])<.5;float lu=dot(alb,vec3(.35,.5,.15));if(turf&&(abs(ly-uSL[1])>.5||t.a<.9)){alb=mix(alb,lu*uTf.rgb*(.92+.16*vn(W.xz*.09)),uTf.w);if(abs(ly-uSL[1])<.5)alb=mix(alb,vec3(.8,.87,.97),uSnow*.95*smoothstep(.75,1.,vL.x));}
 bool lf=false;for(int i=3;i<7;i++)if(abs(ly-uSL[i])<.5)lf=true;if(lf){float g=vn(W.xz*.11+7.);vec3 k=mix(uLf.rgb,uLf.rgb.gbr*vec3(1.,.9,1.)+uLf.rgb*.35,g*.22);alb=mix(alb,lu*k*1.15,uLf.w*smoothstep(.12,.45,g+.18));}
 if(uSnow>.01&&vL.x>.7&&vEm<=0.&&abs(ly-uSL[7])>.5){if(n==2&&(vNF&7)==2){float g=vn(W.xz*.7)*.65+h2(floor(W.xz*8.))*.35;float k=smoothstep(1.02-uSnow*1.15,1.2-uSnow*1.15,g+.12)*smoothstep(.7,.95,vL.x);alb=mix(alb,vec3(.82,.88,.98)*(.93+.07*h2(floor(W.xz*16.))),k*.96);}else if(n==6)alb=mix(alb,vec3(.8,.87,.97),uSnow*.7*smoothstep(.25,.9,1.-uv.y));}}float mv=vn(W.xz*.13+W.y*.21)*.6+vn(W.xz*.51+W.y*.4)*.4;alb*=.84+.3*mv;
 vec3 N=FN[n];vec2 f=fract(uv);float bv=0.;if(ed!=0&&uLit.x<0.){float w=.085;float a=0.,b=0.;if((ed&1)!=0&&f.x<w){a-=1.-f.x/w;}if((ed&2)!=0&&f.x>1.-w){a+=1.-(1.-f.x)/w;}if((ed&4)!=0&&f.y<w){b-=1.-f.y/w;}if((ed&8)!=0&&f.y>1.-w){b+=1.-(1.-f.y)/w;}bv=max(abs(a),abs(b));N=normalize(N+(FU[n]*a+FV[n]*b)*.85);alb*=1.+bv*.22;}
 N=normalize(mat3(uM)*N);vec4 l=uLit.x<0.?vL:uLit;float ao=vT.a;if(n==6)ao=mix(.55,1.,ao);
 vec3 c=lightUp(alb,N,l,ao,vP,cut?1.:0.,cut?0.:.05+.1*bv);
 float lum=max(t.r,max(t.g,t.b)),sat=lum-min(t.r,min(t.g,t.b));float e=vEm*smoothstep(.45,.95,lum*(.5+sat*.8)+(vEm>.95?.4:0.));if(vEm>0.){float pu=.86+.14*sin(uTime*2.+W.x+W.z);c+=alb*e*2.1*pu*(1.+uNight*.5);}
 for(int i=0;i<NC;i++)if(uChimes[i].w>0.){float d=distance(W,uChimes[i].xyz),r=uChimes[i].w;float k=smoothstep(2.5,0.,abs(d-r));c+=vec3(.2,1.,.9)*k*1.6*step(r,118.);if(cut&&d<96.)c+=alb*vec3(.4,1.1,1.)*uNight*.45*(1.-d/96.);}
 c=mix(c,vec3(1.),uFlash);o=vec4(fogIt(c,vP),1.);}`);
    this.pShadow=this.prog(VS,`uniform sampler2DArray uTex;in vec3 vUV;flat in int vFl;flat in int vNF;in vec3 vP;in vec4 vL;in vec4 vT;flat in float vEm;void main(){if((vFl&1)!=0||(vNF&7)==6)if(texture(uTex,vec3(vUV.x,1.-vUV.y,vUV.z)).a<.4)discard;}`);
    this.pWater=this.prog(VS,`uniform sampler2DArray uTex;uniform sampler2D uScene,uDepth;uniform mat4 uVP,uIVP;uniform vec2 uRes;uniform vec3 uCam;uniform float uSSR;in vec3 vP;in vec3 vUV;flat in int vNF;in vec4 vL;in vec4 vT;flat in float vEm;flat in int vFl;out vec4 o;
${SKY}${LIT}${NRM}vec3 wp(vec2 s){float d=texture(uDepth,s).r;vec4 q=uIVP*vec4(vec3(s,d)*2.-1.,1.);return q.xyz/q.w;}
uniform vec3 uNF;float sz(float d){return uNF.x/(uNF.y-(2.*d-1.)*uNF.z);}
vec2 wg(vec2 p){float t=uTime,a=cos(p.x*1.1+t*1.1),b=cos(p.y*1.4-t*.9+p.x*.5),c=cos((p.x+p.y)*2.7+t*1.9),d=cos((p.x*.7-p.y)*4.3-t*2.4),e=cos((p.x*2.-p.y*3.)*3.1+t*3.1);return vec2(.33*a+.15*b+.378*c+.241*d+.217*e,.42*b+.378*c-.344*d-.3255*e);}

#ifdef LITE
void main(){int n=vNF&7;vec3 N=FN[n],V=normalize(vP);bool water=(vFl&2)!=0;if(!water){vec4 t=texture(uTex,vec3(vUV.x,1.-vUV.y,vUV.z));vec3 alb=t.rgb*t.rgb*vT.rgb*vT.rgb;vec3 c=lightUp(alb,N,vL,vT.a,vP,0.,0.);if(vEm>0.)c+=alb*vEm*1.8;float fr=pow(1.-abs(dot(V,N)),4.);o=vec4(fogIt(c,vP),clamp(t.a+fr*.3,0.,1.));return;}
 vec3 W=vP+uCam;if(n==2){vec2 g=vec2(cos(W.x*1.1+uTime*1.1),cos(W.z*1.4-uTime*.9+W.x*.5))*.045+vec2(cos((W.x+W.z)*2.7+uTime*1.9))*.03;N=normalize(vec3(-g.x,1.,-g.y));}if(dot(N,V)>0.)N=-N;vec3 wc=vT.rgb*vT.rgb;float lit=vL.x*vL.x;vec3 R=reflect(V,N);R.y=abs(R.y);float F=.04+.96*pow(1.-max(dot(-V,N),0.),5.);if((uUnder>.5&&uUnder<2.5))F*=.3;vec3 c=wc*(uAmbS*.55+uSunC*.2)*lit+wc*vL.yzw*.5;c=mix(c,skyCol(R)*lit,F);c+=uSunC*pow(max(dot(N,normalize(uSunD-V)),0.),200.)*2.*lit;o=vec4(fogIt(c,vP),(uUnder>.5&&uUnder<2.5)?.35:mix(.66,1.,F));}
#else
void main(){int n=vNF&7;vec2 s=gl_FragCoord.xy/uRes;vec3 N=FN[n],V=normalize(vP);bool water=(vFl&2)!=0;
 if(!water){vec4 t=texture(uTex,vec3(vUV.x,1.-vUV.y,vUV.z));vec3 alb=t.rgb*t.rgb*vT.rgb*vT.rgb;vec3 c=lightUp(alb,N,vL,vT.a,vP,0.,.4);if(vEm>0.)c+=alb*vEm*(1.6+sin(uTime*3.+vP.y*3.)*.4);vec3 bg=texture(uScene,s+N.xz*.004).rgb;float fr=pow(1.-abs(dot(V,N)),4.);c=mix(c,skyCol(reflect(V,N))*vL.x,fr*.5);o=vec4(mix(bg*mix(vec3(1.),t.rgb,.25),fogIt(c,vP),clamp(t.a+fr*.3,0.,1.)),1.);return;}
 vec3 W=vP+uCam;if(n==2){vec2 g=wg(W.xz)*(.095/(1.+length(vP)*.02));N=normalize(vec3(-g.x,1.,-g.y));}if(dot(N,V)>0.)N=-N;
 float dist=length(vP);vec2 off=N.xz*.06/(1.+dist*.06);vec3 bp=wp(s+off);if(length(bp)<dist-.05){off=vec2(0.);bp=wp(s);}vec3 bg=texture(uScene,s+off).rgb;float th=max(0.,length(bp)-dist);if((uUnder>.5&&uUnder<2.5))th=0.;
 vec3 wc=vT.rgb*vT.rgb;vec3 ab=exp(-th*(vec3(.62)-wc*.42)*.7);float lit=vL.x*vL.x;vec3 deep=wc*(uAmbS*.42+uSunC*.13)*lit+wc*vL.yzw*.5;vec3 c=bg*ab+deep*(1.-exp(-th*.42));
 vec3 R=reflect(V,N);R.y=abs(R.y);vec3 rc=skyCol(R)*lit;float F=.03+.97*pow(1.-max(dot(-V,N),0.),5.);if(uSSR>.5&&n==2&&uUnder<.5&&F>.06&&dist<95.){vec4 q0=uVP*vec4(vP,1.),dq=uVP*vec4(R,0.);float st=.4,T=0.;for(int i=0;i<14;i++){T+=st;st*=1.38;vec4 q=q0+dq*T;if(q.w<0.)break;vec2 u=q.xy/q.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float dd=q.w-sz(texture(uDepth,u).r);if(dd>0.&&dd<st*2.2){vec2 ed=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);rc=mix(rc,texture(uScene,u).rgb,ed.x*ed.y*smoothstep(95.,60.,dist));break;}}}
if((uUnder>.5&&uUnder<2.5))F*=.3;c=mix(c,rc,F);float sh=shadowAt(vP,vec3(0,1,0),1.);vec3 Hh=normalize(uSunD-V);c+=uSunC*sh*pow(max(dot(N,Hh),0.),260.)*3.*lit;
 float fo=smoothstep(.55,0.,th)*(.55+.45*sin(uTime*1.6+W.x*2.+W.z*2.4+th*9.))*step(.001,th)*float(n==2);c=mix(c,(uSunC*.5*sh+uAmbS+vL.yzw)*lit*.85,fo*.55);o=vec4(fogIt(c,vP),1.);}
#endif
`);
    // rounded boxes: creatures, people, particles, held items
    this.pBox=this.prog(`in vec3 a0;in vec3 a1;in vec4 a2;in vec4 a3;in vec4 a4;in vec4 a5;in vec4 a6;in vec4 a7;uniform mat4 uVP;out vec3 vP;out vec3 vN;out vec4 vC;out vec4 vL;out vec3 vO;
void main(){float r=min(a5.w,min(a5.x,min(a5.y,a5.z)));vec3 n=normalize(a1);vec3 q=a0*(a5.xyz-r)+n*r;vec4 p=vec4(q,1.);vec3 w=vec3(dot(a2,p),dot(a3,p),dot(a4,p));vN=normalize(vec3(dot(a2.xyz,n),dot(a3.xyz,n),dot(a4.xyz,n)));vP=w;vC=a6;vL=a7;vO=q;gl_Position=uVP*vec4(w,1.);}`,
`in vec3 vP;in vec3 vN;in vec4 vC;in vec4 vL;in vec3 vO;out vec4 o;${SKY}${LIT}void main(){vec3 N=normalize(vN);vec3 c;if(vC.a>=2.)c=vC.rgb*min(vC.a-1.,1.7);else{c=lightUp(vC.rgb,N,vL,1.,vP,.25,.08);float rim=pow(1.-max(dot(N,normalize(-vP)),0.),3.);c+=vC.rgb*uAmbS*rim*.35*vL.x;c+=vC.rgb*vC.a*1.15;}o=vec4(fogIt(c,vP),1.);}`);
    this.pBoxSh=this.prog(`in vec3 a0;in vec3 a1;in vec4 a2;in vec4 a3;in vec4 a4;in vec4 a5;uniform mat4 uVP;void main(){float r=min(a5.w,min(a5.x,min(a5.y,a5.z)));vec4 p=vec4(a0*(a5.xyz-r)+normalize(a1)*r,1.);gl_Position=uVP*vec4(dot(a2,p),dot(a3,p),dot(a4,p),1.);}`,`void main(){}`);
    const FV=`out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,1.,1.);}`;
    this.pSky=this.prog(FV,`in vec2 vU;out vec4 o;uniform mat4 uIVP;uniform vec3 uCam,uMoonD;${SKY}
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D uNz;float vn(vec2 p){return texture(uNz,p/128.).r;}
#ifdef LITE
float fb(vec2 p){return vn(p)*.6+vn(p*2.3+3.)*.4;}
#else
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*8.7)*.08;}
#endif

void main(){vec4 q=uIVP*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w);if(uUnder>.5){o=vec4(uFogC,1.);return;}vec3 c=skyCol(d);float up=smoothstep(-.02,.25,d.y);float nt=max(uNight,uDim);
 if(nt>.01){vec3 g=d*140.;vec3 id=floor(g);float s=h(id);vec3 f=fract(g)-.5;float st=step(.986,s)*smoothstep(.42,.05,length(f))*(.55+.45*sin(uTime*2.+s*900.));c+=mix(vec3(.7,.85,1.),vec3(1.,.75,.8),fract(s*77.))*st*nt*1.5*up;
#ifndef LITE
vec2 u=d.xz/(abs(d.y)+.35);float nb=fb(u*1.6+4.)*fb(u*3.1);c+=(vec3(.42,.12,.55)*nb+vec3(.05,.35,.42)*fb(u*2.2+9.)*nb*1.6)*nt*up*.8;
  float a=fb(vec2(u.x*1.2+uTime*.02,u.y*.4));float ar=smoothstep(.12,0.,abs(a-.5+u.y*.12))*smoothstep(.05,.3,d.y)*smoothstep(.95,.4,d.y);c+=mix(vec3(.1,.9,.6),vec3(.5,.3,1.),clamp(d.y*1.6,0.,1.))*ar*.16*uNight;
#endif
}
 // the ringed neighbour world
 vec3 pd=normalize(vec3(-.55,.42,-.72));float pr=.2;vec3 px=normalize(cross(vec3(0,1,0),pd)),py=cross(pd,px);vec2 pp=vec2(dot(d,px),dot(d,py));float front=step(0.,dot(d,pd));float vis=mix(.2,.95,nt)*(1.-uRain*.8);vec2 rr=mat2(.94,.34,-.34,.94)*pp;float rl=length(vec2(rr.x,rr.y*4.2));float ring=smoothstep(pr*1.35,pr*1.42,rl)*smoothstep(pr*2.25,pr*2.1,rl)*(.55+.45*sin(rl*190.))*step(.1,front);float dl=length(pp);
 if(front>.5&&dl<pr*2.3){float inside=smoothstep(pr,pr-.004,dl)*front;vec3 pn=vec3(pp/pr,sqrt(max(0.,1.-dl*dl/(pr*pr))));float band=fb(vec2(rr.y*22.+fb(rr*14.)*2.4,3.));vec3 pc=mix(vec3(.95,.42,.38),vec3(1.,.78,.5),band);pc=mix(pc,vec3(.42,.3,.75),smoothstep(.55,.75,fb(vec2(rr.y*30.,8.))));vec3 sl=vec3(dot(uSunD,px),dot(uSunD,py),-dot(uSunD,pd));float ph=smoothstep(-.35,.7,dot(pn,normalize(sl+vec3(.4,.5,.6))));
 float rf=ring*(1.-inside*step(0.,rr.y));c=mix(c,mix(c,pc*(.12+.8*ph),vis),inside);c=mix(c,vec3(1.,.82,.7)*.7,rf*vis*.6);}
 float s=dot(d,uSunD);float cloudy=1.-uRain;c+=uSunC*smoothstep(.9988,.9993,s)*5.*(1.-uNight)*cloudy;float m=dot(d,uMoonD);c+=vec3(.75,.95,1.)*smoothstep(.9990,.9994,m)*1.6*nt;c+=vec3(.2,.4,.5)*pow(max(m,0.),60.)*nt*.35;
 // blocky drifting clouds
 if(d.y>.015&&uDim<.5){
#ifdef LITE
for(int k=1;k<2;k++)
#else
for(int k=0;k<2;k++)
#endif
{vec2 u=(d.xz/d.y)*(150.+float(k)*9.-uCam.y)+uCam.xz+uTime*vec2(2.2,.7);vec2 cell=floor(u/11.);float n=fb(cell*.085);float cv=mix(.53,.3,uRain);float dn=smoothstep(cv,cv+.05,n);float far=smoothstep(.015,.16,d.y);vec3 cc=mix(uAmbS*1.25+uSunC*.42,uAmbS*.7+uSunC*.12,k==0?.45:0.);cc=mix(cc,skyCol(d),.18);c=mix(c,cc,dn*far*(k==0?.35:.62));}}
 o=vec4(c,1.);}`);
    this.pVol=this.prog(FV,`in vec2 vU;out vec4 o;uniform sampler2D uDepth;uniform sampler2DShadow uShadow;uniform mat4 uIVP,uShM;uniform float uSteps;${SKY}void main(){float d=texture(uDepth,vU).r;vec4 q=uIVP*vec4(vec3(vU,d)*2.-1.,1.);vec3 p=q.xyz/q.w;float L=min(length(p),64.);vec3 v=normalize(p);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float a=0.;for(float i=0.;i<uSteps;i++){vec3 s=v*L*(i+j)/uSteps;vec3 c=(uShM*vec4(s,1.)).xyz*.5+.5;a+=texture(uShadow,c);}a*=L/uSteps/64.;float g=max(dot(v,uSunD),0.);o=vec4(uSunC*a*(.02+.13*pow(g,6.)+.1*pow(g,40.))*(uUnder>.5?1.8:1.),1.);}`);
    this.pDown=this.prog(FV,`in vec2 vU;out vec4 o;uniform sampler2D uScene;uniform vec2 uPx;uniform float uFirst;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec3 s=min(texture(uScene,vU+vec2(i,j)*uPx).rgb,vec3(24.));c+=s*float((2-abs(i))*(2-abs(j)));}c/=16.;if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(1.9,4.5,l);}o=vec4(c,1.);}`);
    this.pUp=this.prog(FV,`in vec2 vU;out vec4 o;uniform sampler2D uScene;uniform vec2 uPx;uniform float uK;void main(){vec3 c=texture(uScene,vU).rgb*4.;c+=texture(uScene,vU+uPx).rgb+texture(uScene,vU-uPx).rgb+texture(uScene,vU+uPx*vec2(1,-1)).rgb+texture(uScene,vU-uPx*vec2(1,-1)).rgb;c+=2.*(texture(uScene,vU+uPx*vec2(1,0)).rgb+texture(uScene,vU-uPx*vec2(1,0)).rgb+texture(uScene,vU+uPx*vec2(0,1)).rgb+texture(uScene,vU-uPx*vec2(0,1)).rgb);o=vec4(c/16.*uK,1.);}`);
    this.pFinal=this.prog(FV,`in vec2 vU;out vec4 o;uniform sampler2D uScene,uBloom,uVol;uniform vec2 uPx;uniform float uHurt,uExp,uTime,uUnder,uSat,uCb;vec3 S(vec2 u){return texture(uScene,u).rgb;}float L(vec3 c){return dot(c/(1.+c),vec3(.3,.6,.1));}
void main(){vec2 u=vU;if(uUnder>.5&&uUnder<2.5)u+=vec2(sin(u.y*22.+uTime*2.),cos(u.x*19.+uTime*1.7))*.0022;vec3 m=S(u);
#ifdef LITE
vec3 c=m*uExp;
#else
vec3 rn=S(u+vec2(0,uPx.y)),rs=S(u-vec2(0,uPx.y)),re=S(u+vec2(uPx.x,0)),rw=S(u-vec2(uPx.x,0));float lm=L(m),n=L(rn),s=L(rs),e=L(re),w=L(rw);float mx=max(lm,max(max(n,s),max(e,w))),mn=min(lm,min(min(n,s),min(e,w)));vec3 c=m;vec3 lo=min(m,min(min(rn,rs),min(re,rw))),hi=max(m,max(max(rn,rs),max(re,rw)));if(mx-mn>max(.07,mx*.2)){vec2 d=vec2(-(n-s),e-w);d/=max(abs(d.x),abs(d.y))+.0001;d*=uPx;c=.6*m+.2*(S(u+d*.5)+S(u-d*.5));}c=clamp(c+(m-(rn+rs+re+rw)*.25)*.55,lo,hi);
 c+=texture(uBloom,u).rgb*.16+texture(uVol,u).rgb*.55;c*=uExp;
#endif
c*=.88;float l0=max(dot(c,vec3(.25,.6,.15)),.0001),lt=l0*(2.51*l0+.03)/(l0*(2.43*l0+.59)+.14);c=mix(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),min(c/l0*lt,vec3(1.)),.42);c=pow(clamp(c,0.,1.),vec3(1./2.2));float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,uSat);c=mix(c,c*c*(3.-2.*c),.22);vec2 q=vU-.5;c*=1.-dot(q,q)*.2;c=mix(c,vec3(.75,.05,.18),uHurt*smoothstep(.12,.5,dot(q,q)*1.4));
 if(uCb>.5){mat3 k=uCb<1.5?mat3(.8,.26,.0,.2,.74,.14,0.,0.,.86):mat3(.95,.0,.0,.05,.43,.47,.0,.57,.53);vec3 er=c-k*c;c+=vec3(0.,er.r*.7+er.g,er.r*.7+er.b);}o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.,1.);}`);
  }
  buffers(){const gl=this.gl;
    // block texture array
    this.tex=gl.createTexture();this.uploadTex();
    // shared quad indices
    const NQ=90000,ix=new Uint32Array(NQ*6);for(let i=0;i<NQ;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);this.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    // rounded cube
    const v=[],ii=[];for(let f=0;f<6;f++){const N=FN[f],C=FC[f],U=C[1].map((a,k)=>a-C[0][k]),V=C[3].map((a,k)=>a-C[0][k]),b=v.length/6;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const su=i<2?-1:1,sv=j<2?-1:1,eu=i===0?-1:i===3?1:0,ev=j===0?-1:j===3?1:0;v.push(...N.map((a,k)=>a+U[k]*su+V[k]*sv),...N.map((a,k)=>a+U[k]*eu+V[k]*ev));}for(let j=0;j<3;j++)for(let i=0;i<3;i++){const a=b+j*4+i;ii.push(a,a+1,a+5,a,a+5,a+4);}}
    this.nBox=ii.length;this.boxVAO=gl.createVertexArray();gl.bindVertexArray(this.boxVAO);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ii),gl.STATIC_DRAW);this.instB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.instB);gl.bufferData(gl.ARRAY_BUFFER,this.inst.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,i*16);gl.vertexAttribDivisor(2+i,1);}gl.bindVertexArray(null);
    const cv=[],ci=[];for(let f=0;f<6;f++){const b=cv.length/6;for(let k=0;k<4;k++){const c=FC[f][k].map(a=>a*2-1);cv.push(...c,...c);}ci.push(b,b+1,b+2,b,b+2,b+3);}this.cubeVAO=gl.createVertexArray();gl.bindVertexArray(this.cubeVAO);const cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cv),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}const cx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ci),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,this.instB);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,i*16);gl.vertexAttribDivisor(2+i,1);}gl.bindVertexArray(null);
    {const N=512,a=new Uint8Array(N*N),R=(q=>new Float32Array(128*128).map(()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}))(77),sm=f=>f*f*(3-2*f);for(let y=0;y<N;y++){const Y=(y+.5)/4,j=Math.floor(Y),v=sm(Y-j),j2=(j+1)%128;for(let x=0;x<N;x++){const X=(x+.5)/4,i=Math.floor(X),u=sm(X-i),i2=(i+1)%128,p=R[j*128+i],q=R[j2*128+i];a[y*N+x]=255*((p+(R[j*128+i2]-p)*u)*(1-v)+(q+(R[j2*128+i2]-q)*u)*v);}}this.nz=this.mkTex(N,N,gl.R8,gl.RED,gl.UNSIGNED_BYTE,gl.LINEAR);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RED,gl.UNSIGNED_BYTE,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);}
    this.emptyVAO=gl.createVertexArray();this.shadowTex=null;this.white=this.mkTex(1,1,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.NEAREST);
  }
  uploadTex(){const gl=this.gl,n=D.TEX.length;gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.tex);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,TS,TS,n,0,gl.RGBA,gl.UNSIGNED_BYTE,TexArt.layers);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAX_LEVEL,4);if(this.aniso)gl.texParameterf(gl.TEXTURE_2D_ARRAY,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);}
  mkTex(w,h,i,f,t,fl){const gl=this.gl,x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,fl);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x;}
  target(w,h,depth,small){const gl=this.gl,f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const c=this.hdr?this.q.lite||small?this.mkTex(w,h,gl.R11F_G11F_B10F,gl.RGB,gl.UNSIGNED_INT_10F_11F_11F_REV,gl.LINEAR):this.mkTex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,gl.LINEAR):this.mkTex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,gl.LINEAR);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);let d=null;if(depth){d=this.mkTex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.NEAREST);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);}return{f,c,d,w,h};}
  free(t){if(!t)return;const gl=this.gl;gl.deleteFramebuffer(t.f);gl.deleteTexture(t.c);if(t.d)gl.deleteTexture(t.d);}
  resize(cw,ch){const w=Math.max(2,Math.round(cw*this.q.scale)),h=Math.max(2,Math.round(ch*this.q.scale));if(this.canvas.width!==cw||this.canvas.height!==ch){this.canvas.width=cw;this.canvas.height=ch;}
    if(this.sc&&this.sc.w===w&&this.sc.h===h&&this.shSize===this.q.shadow)return;[this.sc,this.cp,this.vol,...(this.bl||[])].forEach(t=>this.free(t));this.sc=this.target(w,h,true);if(this.q.lite){this.cp=this.vol=null;this.bl=[];}else{this.cp=this.target(w,h,true);this.vol=this.target(w>>1||1,h>>1||1,false,true);this.bl=[];}let a=w>>1,b=h>>1;for(let i=0;!this.q.lite&&i<6&&a>4&&b>4;i++){this.bl.push(this.target(a,b,false,true));a>>=1;b>>=1;}
    if(this.shSize!==this.q.shadow){const gl=this.gl,s=this.shSize=this.q.shadow;if(this.shadowTex){gl.deleteTexture(this.shadowTex);gl.deleteFramebuffer(this.shF);}this.shadowTex=this.mkTex(s,s,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadowTex,0);gl.drawBuffers([gl.NONE]);}}
  mesh(ab){if(!ab.byteLength)return null;const gl=this.gl,v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,ab,gl.STATIC_DRAW);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);gl.vertexAttribPointer(0,4,gl.SHORT,false,20,0);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,false,20,8);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,12);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,20,16);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bindVertexArray(null);const m={v,b,n:Math.min(540000,ab.byteLength/80*6)};this.meshes.add(m);return m;}
  drop(m){if(m){this.gl.deleteVertexArray(m.v);this.gl.deleteBuffer(m.b);this.meshes.delete(m);}}
  soloMesh(id,m=0){const k=id<<8|m;return this.solo[k]||(this.solo[k]=this.mesh(meshSolo(id,m)));}
  // queue one rounded box. m: 4x4 relative to camera, half sizes, colour, glow (>=2 means unlit), light
  box(m,hx,hy,hz,r,c,em,l){if(this.nInst+this.nLo>=this.INST)return;const a=this.inst,i=(this.lo?this.INST-1-this.nLo++:this.nInst++)*24;a[i]=m[0];a[i+1]=m[4];a[i+2]=m[8];a[i+3]=m[12];a[i+4]=m[1];a[i+5]=m[5];a[i+6]=m[9];a[i+7]=m[13];a[i+8]=m[2];a[i+9]=m[6];a[i+10]=m[10];a[i+11]=m[14];a[i+12]=hx;a[i+13]=hy;a[i+14]=hz;a[i+15]=r;a[i+16]=c[0];a[i+17]=c[1];a[i+18]=c[2];a[i+19]=em;a[i+20]=l[0];a[i+21]=l[1];a[i+22]=l[2];a[i+23]=l[3];}
  bindTex(u,t,arr){const gl=this.gl;gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(arr?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,t);}
  // s: {cam:[x,y,z], yaw, pitch, roll, fov, chunks:[{x,z,solid,trans,top}], solos:[{m,mesh,lit,flash}], hand:[...], handBoxes:fn, env}
  // time on the graphics chip, in milliseconds; the slower of the last two, because every other frame redraws the shadows
  render(s){const gl=this.gl,T=this.tm||(this.tm={x:gl.getExtension('EXT_disjoint_timer_query_webgl2'),q:[],n:0,l:[]});let q=null;if(T.x){while(T.q.length&&gl.getQueryParameter(T.q[0],gl.QUERY_RESULT_AVAILABLE)){const o=T.q.shift(),bad=gl.getParameter(T.x.GPU_DISJOINT_EXT),v=gl.getQueryParameter(o,gl.QUERY_RESULT)/1e6;gl.deleteQuery(o);if(!bad&&v>0&&v<500){T.l.push(v);if(T.l.length>4)T.l.shift();const m=Math.max(...T.l.slice(-2));this.gpuMs=this.gpuMs?this.gpuMs+(m-this.gpuMs)*.12:m;}}if(T.q.length<4&&(++T.n%8<2)){q=gl.createQuery();gl.beginQuery(T.x.TIME_ELAPSED_EXT,q);}}
    try{this.paint(s);}finally{if(q){gl.endQuery(T.x.TIME_ELAPSED_EXT);T.q.push(q);}}}
  paint(s){const gl=this.gl,E=s.env,w=this.sc.w,h=this.sc.h,cam=s.cam;
    const P=M4.persp(s.fov*Math.PI/180,w/h,.06,s.far||1500),V=M4.chain(M4.rz(s.roll||0),M4.rx(-s.pitch),M4.ry(-s.yaw)),VP=M4.mul(P,V),IVP=M4.inv(VP);this.VP=VP;
    const pl=[];for(let i=0;i<3;i++)for(const g of[1,-1]){const a=[0,1,2,3].map(k=>VP[k*4+3]+g*VP[k*4+i]);pl.push(a);}
    const vis=(x,y0,z,y1)=>{for(let i=0;i<5;i++){const p=pl[i];if(p[0]*(p[0]>0?x+16:x)+p[1]*(p[1]>0?y1:y0)+p[2]*(p[2]>0?z+16:z)+p[3]<0)return false;}return true;};
    const vis2=c=>{const x=c.x*128-cam[0],z=c.z*128-cam[2];for(let i=0;i<4;i++){const p=pl[i];if(p[0]*(p[0]>0?x+128:x)+p[1]*(p[1]>0?110-cam[1]:-cam[1])+p[2]*(p[2]>0?z+128:z)+p[3]<0)return false;}return true;};
    const L=E.uSunD,R=this.q.shadowR||76,rt=V3.norm(V3.cross([0,0,1],L)),up=V3.cross(L,rt),tx=2*R/this.shSize,ox=V3.dot(cam,rt)%tx,oy=V3.dot(cam,up)%tx,Z=220,ShM=new Float32Array([rt[0]/R,up[0]/R,-L[0]/Z,0,rt[1]/R,up[1]/R,-L[1]/Z,0,rt[2]/R,up[2]/R,-L[2]/Z,0,ox/R,oy/R,0,1]);
    const shOn=this.q.shadows&&E.shadow>0,lite=this.q.lite;let shNew=true;if(shOn){const o=this.shC;this.shN=(this.shN||0)+1;if(o&&this.shN%(lite?3:this.q.shEvery||2)&&this.shK===this.shSize+'/'+R&&Math.hypot(cam[0]-o.c[0],cam[1]-o.c[1],cam[2]-o.c[2])<6&&V3.dot(o.L,L)>.9995){shNew=false;const d=cam.map((v,i)=>v-o.c[i]);for(let i=0;i<3;i++)o.m[12+i]=o.t[i]+o.m[i]*d[0]+o.m[4+i]*d[1]+o.m[8+i]*d[2];ShM.set(o.m);}else{this.shK=this.shSize+'/'+R;this.shC={m:new Float32Array(ShM),t:[ShM[12],ShM[13],ShM[14]],c:cam.slice(),L:L.slice()};}}
    gl.bindBuffer(gl.ARRAY_BUFFER,this.instB);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.inst,0,this.nInst*24);const nLo=this.nLo,at=this.INST-nLo;if(nLo)gl.bufferSubData(gl.ARRAY_BUFFER,at*96,this.inst,at*24,nLo*24);this.nLo=0;
    const all={...E,uShM:ShM,uShOn:shOn?1:0,uCam:cam,uTime:s.time,uTime2:s.time,uTex:0,uShadow:1,uScene:2,uDepth:3,uVP:VP,uIVP:IVP,uRes:[w,h],uSSR:this.q.ssr,uLit:[-1,0,0,0],uFlash:0,uFarCut:0,uSteps:this.q.vol,uNz:6,uNF:[2*.06*(s.far||1500),(s.far||1500)+.06,(s.far||1500)-.06]};this.bindTex(6,this.nz);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);this.bindTex(0,this.tex,true);
    const nWorld=s.nWorld===undefined?this.nInst:s.nWorld,TR=M4.id();const place=(p,c)=>{TR[12]=c.x*16-cam[0];TR[13]=-cam[1];TR[14]=c.z*16-cam[2];p.set('uM',TR);};
    this.draws=0;const inst=(vao,ni,from,n)=>{if(n<=0)return;gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.instB);for(let i=0;i<6;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,96,from*96+i*16);gl.drawElementsInstanced(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0,n);},cubes=(from,n)=>inst(this.cubeVAO,36,from,n);
    if(shOn&&shNew){gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,this.shSize,this.shSize);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);const p=this.pShadow;p.use({...all,uVP:ShM});
      const sd=64|(L[0]>0?1:L[0]<0?2:0)|(L[1]>0?4:L[1]<0?8:0)|(L[2]>0?16:L[2]<0?32:0);
      for(const c of s.chunks){if(!c.solid)continue;const x=c.x*16+8-cam[0],z=c.z*16+8-cam[2];const a=x*rt[0]+z*rt[2],yy=(c.top/2-cam[1]);const b=x*up[0]+z*up[2]+yy*up[1];if(Math.abs(a+yy*rt[1])>R+14||Math.abs(b)>R+14+c.top/2*Math.abs(up[1]))continue;place(p,c);if(c.solid.seg&&Cull.on)Cull.draw(this,c.solid,c.sun,()=>sd);else{gl.bindVertexArray(c.solid.v);gl.drawElements(gl.TRIANGLES,c.solid.n,gl.UNSIGNED_INT,0);this.draws++;}}
      for(const q of s.solos){p.set('uM',q.m);gl.bindVertexArray(q.mesh.v);gl.drawElements(gl.TRIANGLES,q.mesh.n,gl.UNSIGNED_INT,0);}
      if(nWorld||nLo){this.pBoxSh.use({uVP:ShM});cubes(0,nWorld);cubes(at,nLo);}gl.disable(gl.POLYGON_OFFSET_FILL);}
    this.bindTex(1,this.shadowTex);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.sc.f);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const drawBoxes=(from,n)=>inst(this.boxVAO,this.nBox,from,n);
    const pc=this.pChunk;
    if(this.nInst>nWorld||s.hand.length){gl.depthRange(0,.03);this.pBox.use(all);drawBoxes(nWorld,this.nInst-nWorld);if(this.sheet)this.drawSheet(VP);pc.use(all);for(const q of s.hand){pc.set('uM',q.m);pc.set('uLit',q.lit);gl.bindVertexArray(q.mesh.v);gl.drawElements(gl.TRIANGLES,q.mesh.n,gl.UNSIGNED_INT,0);}gl.depthRange(0,1);}
    pc.use(all);const vv=s.chunks.filter(c=>(c.solid||c.trans)&&!(Cull.on&&c.see===0)).filter(c=>vis(c.x*16-cam[0],-cam[1],c.z*16-cam[2],c.top-cam[1])).sort((a,b)=>a.d-b.d);this.vis=vv.length;
    for(const c of vv)if(c.solid){place(pc,c);if(c.solid.seg&&Cull.on){const x=cam[0]-c.x*16,z=cam[2]-c.z*16,xz=64|(x>-1?1:0)|(x<17?2:0)|(z>-1?16:0)|(z<17?32:0);Cull.draw(this,c.solid,c.see===undefined?255:c.see,f=>{const y=cam[1]-f*16;return vis(-x,-y-1,-z,17-y)?xz|(y>-1?4:0)|(y<17?8:0):0;});continue;}gl.bindVertexArray(c.solid.v);gl.drawElements(gl.TRIANGLES,c.solid.n,gl.UNSIGNED_INT,0);this.draws++;}
    for(const q of s.solos){pc.set('uM',q.m);pc.set('uLit',q.lit);pc.set('uFlash',q.flash||0);gl.bindVertexArray(q.mesh.v);gl.drawElements(gl.TRIANGLES,q.mesh.n,gl.UNSIGNED_INT,0);}
    if(s.farT&&s.farT.length){pc.use(all);pc.set('uFarCut',Math.max(.01,s.farCut));pc.set('uShOn',0);for(const c of s.farT){if(!vis2(c)||Math.hypot(Math.max(Math.abs(c.x*128-cam[0]),Math.abs(c.x*128+128-cam[0])),Math.max(Math.abs(c.z*128-cam[2]),Math.abs(c.z*128+128-cam[2])))<s.farCut)continue;TR[12]=c.x*128-cam[0];TR[13]=-1.2-cam[1];TR[14]=c.z*128-cam[2];pc.set('uM',TR);gl.bindVertexArray(c.m.v);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0);this.draws++;}pc.set('uFarCut',0);}
    this.pBox.use(all);drawBoxes(0,nWorld);cubes(at,nLo);
    this.pSky.use(all);gl.bindVertexArray(this.emptyVAO);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.CULL_FACE);
    // translucent blocks read a copy of the scene, so water bends what is behind it
    const tv=vv.filter(c=>c.trans);
    if(s.winds&&s.winds.length)this.drawWind(s,this.VP);
    if(lite){if(tv.length){const p=this.pWater;p.use(all);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);for(let i=tv.length-1;i>=0;i--){const c=tv[i];place(p,c);gl.bindVertexArray(c.trans.v);gl.drawElements(gl.TRIANGLES,c.trans.n,gl.UNSIGNED_INT,0);this.draws++;}gl.disable(gl.BLEND);}gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(this.emptyVAO);this.bindTex(2,this.sc.c);this.pFinal.use({...all,uPx:[1/w,1/h],uHurt:s.hurt||0,uExp:s.exp||1,uSat:s.sat||1.12,uCb:s.cb||0});gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);this.nInst=0;return;}
    if(tv.length){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.sc.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.cp.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);}
    if(tv.length){gl.bindFramebuffer(gl.FRAMEBUFFER,this.sc.f);this.bindTex(2,this.cp.c);this.bindTex(3,this.cp.d);const p=this.pWater;p.use(all);for(let i=tv.length-1;i>=0;i--){const c=tv[i];place(p,c);gl.bindVertexArray(c.trans.v);gl.drawElements(gl.TRIANGLES,c.trans.n,gl.UNSIGNED_INT,0);this.draws++;}}
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(this.emptyVAO);const full=(t,W2=t?t.w:0,H2=t?t.h:0)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.f:null);gl.viewport(0,0,W2,H2);gl.drawArrays(gl.TRIANGLES,0,3);};
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.vol.f);gl.clear(gl.COLOR_BUFFER_BIT);if(shOn&&this.q.vol){this.bindTex(3,tv.length?this.cp.d:this.sc.d);this.pVol.use(all);full(this.vol);}
    this.bindTex(2,this.sc.c);const B=this.bl;if(this.q.bloom){let src=this.sc;this.pDown.use(all);B.forEach((t,i)=>{this.bindTex(2,src.c);this.pDown.set('uPx',[1/src.w,1/src.h]);this.pDown.set('uFirst',i?0:1);full(t);src=t;});this.pUp.use(all);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=B.length-1;i>0;i--){this.bindTex(2,B[i].c);this.pUp.set('uPx',[1/B[i].w,1/B[i].h]);this.pUp.set('uK',.5);full(B[i-1]);}gl.disable(gl.BLEND);}else{gl.bindFramebuffer(gl.FRAMEBUFFER,B[0].f);gl.clear(gl.COLOR_BUFFER_BIT);}
    this.bindTex(2,this.sc.c);this.bindTex(4,B[0].c);this.bindTex(5,this.vol.c);this.pFinal.use({...all,uBloom:4,uVol:5,uPx:[1/w,1/h],uHurt:s.hurt||0,uExp:s.exp||1,uSat:s.sat||1.12,uCb:s.cb||0});full(null,this.canvas.width,this.canvas.height);
    gl.depthMask(true);this.nInst=0;}
}
