importScripts('defs.js','gen.js','places.js','mesh.js');
let G=null;
onmessage=e=>{const j=e.data;
  if(j.t==='init'){if(j.mods)addBlocks(j.mods);G=new Gen(j.seed,j.opt);return;}
  if(j.t==='cust'){setCustom(j.i,j.c);return;}
  if(j.t==='far'){const r=meshFar(G,j.x,j.z);postMessage({t:'far',x:j.x,z:j.z,d:j.d,e:j.e,r},[r]);return;}
  if(j.t==='gen'){const c=G.chunk(j.x,j.z,j.d);postMessage({t:'gen',x:j.x,z:j.z,d:j.d,e:j.e,c},[c.b.buffer,c.m.buffer,c.biome.buffer]);}
  else if(j.t==='mesh'){const r=sortMesh(meshChunk(j.nb),j.nb);postMessage({t:'mesh',x:j.x,z:j.z,d:j.d,e:j.e,v:j.v,r},[r.solid,r.trans,r.light.buffer]);}};
