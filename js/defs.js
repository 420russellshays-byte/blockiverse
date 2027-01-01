// Blockiverse registries: every block, item and recipe is data. Shared by the page and its workers.
'use strict';
const H=128, SEA=44;
const D={B:[],I:{},TEX:[],texI:{},R:[]};
function tex(n){ if(!(n in D.texI)){D.texI[n]=D.TEX.length;D.TEX.push(n);} return D.texI[n]; }
// block(id, key, name, textures, options). textures: 'a' or [side, top, bottom]
function block(id,key,name,t,o={}){
  t=Array.isArray(t)?t:[t,t,t]; if(t.length<3)t[2]=t[1];
  const b=Object.assign({id,key,name,side:tex(t[0]),top:tex(t[1]),bot:tex(t[2]),texName:t,hard:1,tool:null,tier:0,drop:id,
    solid:true,opaque:true,shape:'cube',light:null,snd:'stone',em:0,build:false,stack:99,tint:0,col:'#888888'},o);
  D.B[id]=b; D.I[id]={id,key,name,block:id,stack:99,desc:o.desc||'',cat:o.cat||'Nature'}; D[key.toUpperCase()]=id; return b;
}
const st={snd:'stone',tool:'pick'}, so={snd:'soil',tool:'spade'}, wo={snd:'wood',tool:'axe',build:true,cat:'Building'};
const br={snd:'stone',tool:'pick',tier:0,build:true,cat:'Building',hard:1.4};
const leaf={snd:'leaf',hard:.25,opaque:false,cut:true,leaf:true,wave:1}; const pl={shape:'cross',solid:false,opaque:false,cut:true,hard:.05,snd:'leaf',wave:1,plant:true};
D.B[0]={id:0,key:'air',name:'Air',solid:false,opaque:false,shape:'none'}; D.AIR=0;
block(1,'slate','Slate','slate',{...st,hard:1.6,tier:1,drop:49,build:true,col:'#7d86a0'});
block(2,'loam','Loam','loam',{...so,hard:.55,col:'#8e5c80'});
block(3,'turf','Mossturf',['turfside','turftop','loam'],{...so,hard:.6,drop:2,tint:1,col:'#5cc48a'});
block(4,'sand','Shellsand','sand',{...so,hard:.45,fall:true,col:'#f2ddb0'});
block(5,'blush','Blush Sand','blush',{...so,hard:.45,fall:true,col:'#f3a58e'});
block(6,'scree','Scree','scree',{...so,hard:.6,fall:true,col:'#8f8c99'});
block(7,'snow','Packed Snow','snow',{...so,hard:.3,snd:'snow',col:'#eef6ff'});
block(8,'ice','Rime Ice','ice',{...st,hard:.5,opaque:false,trans:true,snd:'glass',col:'#a8dcf5'});
block(9,'water','Water','water',{solid:false,opaque:false,trans:true,shape:'fluid',hard:-1,drop:0,snd:'water',tint:2,col:'#3fa7d6'});
block(10,'ember','Emberflow','ember',{solid:false,opaque:false,shape:'fluid',hard:-1,drop:0,light:[15,7,2],em:12,col:'#ff7a2d'});
block(11,'basalt','Basalt','basalt',{...st,hard:2,tier:1,build:true,col:'#4a4458'});
block(12,'nightrock','Nightrock','nightrock',{...st,hard:2.6,tier:1,build:true,col:'#3d3f63'});
block(13,'chalk','Chalkstone','chalk',{...st,hard:1.3,tier:1,build:true,col:'#e9e2d6'});
block(14,'clay','River Clay','clay',{...so,hard:.6,col:'#a9b3c9'});
block(15,'mud','Mire Mud','mud',{...so,hard:.6,col:'#5e4a63'});
block(16,'worldroot','Worldroot','worldroot',{...st,hard:-1,col:'#1d1830'});
const WOODS=[['amber','Amberwood','#c9803e'],['glass','Glasswood','#5fb7b0'],['broad','Broadwood','#9a6b4a'],['pine','Frostpine','#6f6178'],['petal','Petalwood','#a35d6e']];
WOODS.forEach(([k,n,c],i)=>{
  block(17+i*2,k+'log',n+' Log',[k+'bark',k+'ring'],{...wo,hard:1.1,log:true,col:c,cat:'Nature'});
  block(18+i*2,k+'leaf',n+' Leaves',k+'leaf',{...leaf,drop:0,sap:i,em:i==1?4:0,light:null,col:['#f0a53a','#58e0c8','#4fae62','#8fb8c9','#f59ac0'][i]});
  block(43+i,k+'plank',n+' Planks',k+'plank',{...wo,hard:.9,col:c});
});
block(27,'shroomstem','Shroom Stem','shroomstem',{...wo,hard:.6,build:false,cat:'Nature',log:true,col:'#e6d3d9'});
block(28,'shroomcap','Shroom Cap','shroomcap',{snd:'leaf',tool:'axe',hard:.4,em:5,light:[7,3,9],col:'#b05fd0'});
block(29,'coralstone','Coralstone','coralstone',{...st,hard:1.1,tier:1,build:true,col:'#e8806c'});
const ore=(id,k,n,t,tier,drop,o={})=>block(id,k,n,t,{...st,hard:2.4,tier,drop,ore:true,cat:'Nature',...o});
ore(30,'emberore','Embercoal Seam','emberore',1,256,{em:7,col:'#ff8b3d'}); ore(31,'copperore','Copper Seam','copperore',1,257,{col:'#e88b5a'});
ore(32,'ironore','Iron Seam','ironore',2,258,{col:'#d8c0b4'}); ore(33,'sunore','Sunmetal Seam','sunore',3,259,{em:6,col:'#ffd34d'});
ore(34,'sparkore','Spark Seam','sparkore',3,260,{em:12,light:[2,6,9],col:'#58d6ff'}); ore(35,'starore','Starglass Seam','starore',4,261,{em:14,light:[7,4,10],col:'#c79bff'});
block(36,'tallgrass','Wild Grass','tallgrass',{...pl,tint:1,drop:0,repl:true}); block(37,'sunbell','Sunbell','sunbell',{...pl,flower:1});
block(38,'bluewhisp','Bluewhisp','bluewhisp',{...pl,flower:1}); block(39,'glowcap','Glowcap','glowcap',{...pl,em:13,light:[3,9,8],flower:1});
block(40,'reeds','Mire Reeds','reeds',{...pl}); block(41,'berrybush','Berry Bush','berrybush',{...pl,meta:1,desc:'Pick the ripe berries; the bush grows back.'});
block(42,'dunebulb','Dune Bulb','dunebulb',{shape:'box',box:[3,0,3,13,14,13],opaque:false,hard:.4,snd:'leaf',hurt:1,col:'#6fbf8f'});
block(48,'slatebrick','Slate Brick','slatebrick',br); block(49,'rubble','Rubble','rubble',{...br,hard:1.3}); block(50,'chalkbrick','Chalk Brick','chalkbrick',br);
block(51,'basaltbrick','Basalt Brick','basaltbrick',br);
block(52,'glass','Clear Glass','glass',{opaque:false,trans:true,hard:.3,snd:'glass',cat:'Building',build:true});
block(53,'lantern','Paper Lantern','lantern',{shape:'box',box:[4,0,4,12,11,12],opaque:false,hard:.2,snd:'wood',light:[15,11,6],em:14,cat:'Light'});
block(54,'glowstick','Glowstick','glowstick',{shape:'box',box:[7,0,7,9,10,9],solid:false,opaque:false,hard:.05,snd:'wood',light:[14,10,5],em:14,cat:'Light'});
block(55,'tinker','Tinker Table',['tinkerside','tinkertop','amberplank'],{...wo,hard:1,build:false,cat:'Stations',use:'craft'});
block(56,'kiln','Kiln',['kilnside','kilntop'],{...st,hard:1.6,cat:'Stations',use:'craft',light:[9,5,2],em:9});
block(57,'forge','Star Forge',['forgeside','forgetop'],{...st,hard:2,cat:'Stations',use:'craft',light:[5,5,10],em:9});
block(58,'brewpot','Brewpot',['brewside','brewtop','brewside'],{...st,hard:1.2,cat:'Stations',use:'craft',shape:'box',box:[2,0,2,14,12,14],opaque:false,light:[3,8,5],em:6});
block(59,'crate','Crate',['crateside','cratetop'],{...wo,build:false,hard:1,cat:'Stations',use:'crate'});
block(60,'bedroll','Bedroll',['bedside','bedtop','bedside'],{shape:'box',box:[0,0,0,16,6,16],opaque:false,hard:.3,snd:'cloth',cat:'Stations',use:'bed'});
block(61,'door','Panel Door','doortex',{shape:'door',opaque:false,hard:.8,snd:'wood',tool:'axe',cat:'Building',use:'door',rot:true});
block(62,'ladder','Rope Ladder','laddertex',{shape:'ladder',solid:false,opaque:false,cut:true,hard:.3,snd:'wood',cat:'Building',climb:true,rot:true});
block(63,'sign','Way Marker',['amberplank','amberplank'],{shape:'sign',solid:false,opaque:false,hard:.3,snd:'wood',cat:'Building',use:'sign',desc:'Name a place. It shows on your map and compass.'});
const DYES=[['Cream','#f5ead6'],['Coral','#ff7a6b'],['Butter','#ffd66b'],['Fern','#69c36b'],['Teal','#36c9bd'],['Sky','#6bb1ff'],['Violet','#9d7bea'],['Ink','#3a3350']];
DYES.forEach(([n,c],i)=>block(70+i,'plaster'+i,n+' Plaster','plaster',{...br,hard:.7,snd:'soil',tool:'pick',paint:c,col:c}));
[['Warm','#ffd9a0',[15,12,8]],['Coral','#ff8576',[15,5,4]],['Teal','#5ff0dc',[3,14,12]],['Violet','#b99aff',[9,5,15]]].forEach(([n,c,l],i)=>
  block(78+i,'lamp'+i,n+' Glowblock','lampblock',{...br,hard:.4,snd:'glass',light:l,em:15,paint:c,cat:'Light',col:c}));
const sp={snd:'glass',hard:.2,cat:'Sparkworks',opaque:false};
block(90,'sparkline','Spark Line','sparkline',{...sp,shape:'wire',solid:false,desc:'Carries Spark any distance without fading.'});
block(91,'toggle','Toggle','toggle',{...sp,shape:'toggle',solid:false,use:'toggle',desc:'Use it to switch Spark on or off.'});
block(92,'plate','Step Plate','plate',{...sp,shape:'plate',solid:false,desc:'Gives Spark while anything stands on it.'});
block(93,'sparklamp','Spark Lamp','sparklamp',{...sp,opaque:true,desc:'Lights up while powered.'});
block(94,'sparkgate','Shimmer Gate','sparkgate',{...sp,opaque:false,trans:true,hard:1,desc:'A solid wall that fades away while powered.'});
block(95,'flipper','Flipper',['nodeside','flippertop'],{...sp,shape:'node',rot:true,desc:'Output is the opposite of its input.'});
block(96,'echo','Echo Node',['nodeside','echotop'],{...sp,shape:'node',rot:true,desc:'Repeats its input half a second later.'});
block(97,'thumper','Thumper',['thumpside','thumptop'],{...sp,opaque:true,hard:1,desc:'Launches whatever stands on top while powered.'});
block(98,'popper','Popper Charge',['popside','poptop'],{...sp,opaque:true,snd:'cloth',desc:'Bursts and clears terrain when powered or struck by a Sparkbolt.'});
block(99,'sunsensor','Sun Sensor',['nodeside','suntop'],{...sp,shape:'plate',desc:'Gives Spark during the day.'});
block(100,'chimecore','Chime Core','chimecore',{...st,hard:-1,light:[4,10,10],em:15,use:'chime',cat:'Ancient',drop:0});
block(101,'chimestone','Chimestone','chimestone',{...st,hard:2.2,tier:1,build:true,cat:'Ancient',col:'#5d6ea8'});
block(102,'chimeglyph','Chime Glyph','chimeglyph',{...st,hard:2.2,tier:1,build:true,cat:'Ancient',light:[3,9,9],em:13});
block(103,'riftstone','Riftstone','riftstone',{...st,hard:1.8,tier:1,build:true,cat:'Undersky',col:'#5a3f8a'});
block(104,'riftturf','Rift Moss',['riftside','rifttop','riftstone'],{...so,hard:.7,cat:'Undersky',col:'#e060b8',em:4});
block(105,'riftcrystal','Rift Crystal','riftcrystal',{...st,hard:1.4,tier:3,em:14,light:[11,4,13],cat:'Undersky',drop:262});
block(106,'tilled','Tilled Loam',['loam','tilled','loam'],{...so,hard:.5,drop:2,shape:'box',box:[0,0,0,16,15,16],opaque:false});
block(107,'sunwheat','Sunwheat','sunwheat0',{...pl,crop:4,drop:0}); for(let i=1;i<4;i++)tex('sunwheat'+i);
block(108,'puffroot','Puffroot','puffroot0',{...pl,crop:4,drop:0}); for(let i=1;i<4;i++)tex('puffroot'+i);
block(109,'glowvine','Glowvine','glowvine',{...pl,em:12,light:[4,9,5],climb:true}); block(110,'crystal','Crystal Cluster','crystal',{...pl,wave:0,plant:false,em:14,light:[8,5,12],snd:'glass',drop:260});
block(111,'cavemoss','Cave Moss','cavemoss',{...so,hard:.6,drop:2,col:'#3f9a7a'});
block(112,'hushstone','Hushstone','hushstone',{...st,hard:3,tier:2,build:true,cat:'Ancient',col:'#2e2942'});
block(113,'hushnest','Hush Nest','hushnest',{...st,hard:3.5,tier:1,em:13,light:[9,1,6],cat:'Ancient',drop:263});
block(114,'coral','Fan Coral','coral',{...pl,wave:1,em:5}); block(115,'kelp','Ribbon Kelp','kelp',{...pl});
block(116,'rift','Rift','rift',{shape:'cube',solid:false,opaque:false,trans:true,em:15,light:[12,4,15],hard:-1,drop:0,snd:'glass',cat:'Ancient'});
block(117,'hayroof','Thatch','hayroof',{...wo,hard:.5,snd:'leaf',col:'#e0b04e'});
block(118,'bookcase','Songbook Shelf',['bookside','amberplank'],{...wo,build:false,hard:.9});
block(119,'pot','Clay Pot',['potside','pottop'],{shape:'box',box:[3,0,3,13,13,13],opaque:false,hard:.1,snd:'glass',cat:'Ancient',drop:0,loot:'pot'});
WOODS.forEach(([k,n],i)=>block(120+i,k+'sap',n+' Sapling',k+'sap',{...pl,sapling:i}));
const fu={shape:'multi',opaque:false,rot:true,hard:.6,snd:'wood',tool:'axe',cat:'Furniture'};
block(125,'table','Round-edge Table','petalplank',{...fu,boxes:[[0,13,0,16,16,16],[1,0,1,4,13,4],[12,0,1,15,13,4],[1,0,12,4,13,15],[12,0,12,15,13,15]]});
block(126,'chair','Chair','amberplank',{...fu,use:'sit',boxes:[[2,7,2,14,9,14],[2,9,12,14,20,14],[2,0,2,4,7,4],[12,0,2,14,7,4],[2,0,12,4,7,14],[12,0,12,14,7,14]]});
block(127,'sofa','Sofa','plaster',{...fu,snd:'cloth',use:'sit',paint:'#ff7a6b',col:'#ff7a6b',boxes:[[0,2,0,16,8,16],[0,8,11,16,17,16],[0,8,0,2,12,11],[14,8,0,16,12,11]]});
block(128,'floorlamp','Floor Lamp','lantern',{...fu,light:[15,12,8],em:13,boxes:[[5,0,5,11,1,11],[7,1,7,9,9,9],[3,9,3,13,16,13]]});
const tw={cat:'Turnworks',snd:'wood',tool:'axe',hard:.8};
block(140,'axle','Axle','axle',{...tw,shape:'axle',opaque:false,desc:'Carries spin between Turnworks in any direction.'});
block(141,'sail','Wind Sail',['twframe','twframe'],{...tw,desc:'Makes 8 spin, more up high. Needs open air around it.'});
block(142,'paddle','Water Paddle',['twframe','twframe'],{...tw,desc:'Makes 10 spin while it touches water.'});
block(144,'grindmill','Grindmill',['millside','milltop'],{...tw,desc:'Uses 4 spin. Grinds raw metal in the crate beside it into twice as much grit.'});
block(145,'borer','Borer',['borerside','milltop','borerbot'],{...tw,desc:'Uses 8 spin. Digs a 5 by 5 shaft straight down and fills the crate beside it.'});
block(146,'tender','Tender',['tenderside','tendertop'],{...tw,desc:'Uses 4 spin. Harvests and replants crops within 4 blocks into the crate beside it.'});
block(147,'belt','Drift Belt',['beltside','belttop','beltside'],{...tw,shape:'box',box:[0,0,0,16,4,16],opaque:false,rot:true,desc:'Moves things and people along. Feeds into a crate at its end.'});
block(148,'catcher','Catcher',['catchside','catchtop'],{...tw,desc:'Gathers loose items within 5 blocks into the crate beside it.'});
block(149,'maker','Automaker',['makerside','makertop'],{...tw,use:'maker',desc:'Uses 4 spin. Makes one thing over and over from the crate beside it.'});
block(150,'ledger','Ledger Stone',['ledgerside','ledgertop'],{...st,cat:'Stations',use:'ledger',light:[3,6,8],em:9,desc:'Search and use every crate within 20 blocks.'});
block(151,'songlight','Songlight','songlight',{shape:'box',box:[6,6,6,10,10,10],solid:false,opaque:false,hard:.05,snd:'glass',light:[12,13,15],em:15,drop:0,cat:'Light'});
block(152,'violetbell','Downs Violet','violetbell',{...pl,flower:1});
block(153,'elderlog','Elderpine Log',['elderbark','pinering'],{...wo,hard:1.3,log:true,col:'#8a4a3a',cat:'Nature'});
block(157,'lumecrystal','Lume Crystal','lumecrystal',{...st,hard:1,tier:1,em:12,light:[6,10,13],desc:'Hums when you tap it. Found in the great hollows.'});block(158,'lumesprig','Lume Sprig','lumesprig',{...pl,em:13,light:[4,8,10],flower:1});block(159,'cinderbloom','Cinderbloom','cinderbloom',{...pl,em:13,light:[11,5,2],flower:1});
for(let i=0;i<8;i++)block(130+i,'custom'+i,'My Block '+(i+1),'custom'+i,{hard:.6,build:true,snd:'wood',cat:'My blocks',col:'#ffd66b'});
D.B.forEach(b=>{if(b&&b.id&&b.cat==='Building'&&!('desc' in b))D.I[b.id].desc=b.build?'Building block. Press R to change its shape.':'';});

// Shapes for building blocks: meta low 3 bits = shape, bits 3-4 = rotation
const SHAPES=['Cube','Slab','Top slab','Stair','Roof stair','Pillar','Panel','Post'];
function rotBox(b,r){let[x0,y0,z0,x1,y1,z1]=b;while(r-->0){const a=x0,c=x1;x0=16-z1;x1=16-z0;z0=a;z1=c;}return[x0,y0,z0,x1,y1,z1];}
const SBOX=[null,[[0,0,0,16,8,16]],[[0,8,0,16,16,16]],[[0,0,0,16,8,16],[0,8,8,16,16,16]],[[0,8,0,16,16,16],[0,0,8,16,8,16]],[[3,0,3,13,16,13]],[[0,0,12,16,16,16]],[[6,0,6,10,16,10]]];
const FULL=[[0,0,0,16,16,16]], boxCache={};
// Boxes of a block in 1/16 units, used for meshing, collision and picking
// Track drawn as small boxes: metal first, then sleepers (marked 1, they use the bottom texture). Low 4 bits: joined sides; high 4: the side that climbs
function railBoxes(m){const j=m&15,u=m>>4,o=[],has=k=>j>>k&1,sw=(b,z)=>z?[b[2],b[1],b[0],b[5],b[4],b[3],b[6]]:b,n=[0,1,2,3].filter(has);
  if(u){const k=[0,1,2,3].find(q=>u>>q&1),z=k&1,neg=k>1;for(let i=0;i<4;i++){const a=neg?12-i*4:i*4,h=i*4+1;o.push(sw([a,h+1,3,a+4,h+2,4,0],z),sw([a,h+1,12,a+4,h+2,13,0],z),sw([a+1,h,1,a+3,h+1,15,1],z));}return o;}
  if(n.length===2&&n[1]-n[0]!==2){const cx=has(0)?16:0,cz=has(1)?16:0,sx=cx?-1:1,sz=cz?-1:1,at=(r,a,w,y,h,s)=>{const x=Math.round(cx+sx*Math.cos(a)*r-w/2),z=Math.round(cz+sz*Math.sin(a)*r-w/2);o.push([Math.max(0,x),y,Math.max(0,z),Math.min(16,x+w),y+h,Math.min(16,z+w),s]);};for(let i=0;i<4;i++)at(3.5,(i+.5)/4*1.5708,2,1,1,0);for(let i=0;i<10;i++)at(12.5,(i+.5)/10*1.5708,2,1,1,0);for(const a of[.26,.785,1.31])for(const r of[2.5,5.5,8.5,11.5,14])at(r,a,3,0,1,1);return o;}
  const line=(z,a,b)=>{o.push(sw([a,1,3,b,2,4,0],z),sw([a,1,12,b,2,13,0],z));},ties=(z,L)=>{for(const a of L)o.push(sw([a,0,1,a+3,1,15,1],z));};const X=has(0)||has(2),Z=has(1)||has(3);
  if(X||!Z){line(0,X&&!has(2)&&n.length>1?8:0,X&&!has(0)&&n.length>1?8:16);ties(0,[1,6,12]);}if(Z){const a=!has(3)&&n.length>1?8:0,b=!has(1)&&n.length>1?8:16;line(1,a,b);ties(1,X?(a?[13]:b<16?[0]:[0,13]):[1,6,12]);}return o;}
const pickBoxes=(id,m)=>D.B[id].shape==='rail'?[m>>4?[0,0,0,16,8,16]:[0,0,0,16,2,16]]:boxesOf(id,m);
function boxesOf(id,m){
  const b=D.B[id]; if(!b||b.shape==='none')return[];
  if(b.shape==='cube'){ if(!b.build||!(m&7))return FULL; }
  const k=id<<8|m; if(boxCache[k])return boxCache[k];
  const r=(m>>3)&3; let o;
  switch(b.shape){
    case'cube':o=SBOX[m&7].map(q=>rotBox(q,r));break;
    case'box':o=[b.box];break;
    case'multi':o=b.boxes.map(q=>rotBox(q,r));break;
    case'door':o=[rotBox((m&4)?[0,0,0,3,16,16]:[0,0,0,16,16,3],r)];break;
    case'ladder':o=[rotBox([0,0,0,16,16,1.5],r)];break;
    case'sign':o=[[7,0,7,9,9,9],[1,7,7,15,15,9]];break;
    case'wire':o=[[5,0,5,11,1,11]];break;
    case'rail':o=railBoxes(m);break;
    case'axle':o=[[5,5,5,11,11,11]];break;
    case'toggle':o=[[4,0,4,12,3,12],(m&1)?[9,3,7,11,8,9]:[5,3,7,7,8,9]];break;
    case'plate':o=[[1,0,1,15,(m&1)&&id===92?1:2,15]];break;
    case'node':o=[[1,0,1,15,4,15]];break;
    case'cross':o=[[3,0,3,13,13,13]];break;
    default:o=FULL;
  }
  return boxCache[k]=o;
}
function lightOf(id,m){ if(id===93)return m&1?[14,12,8]:null; if(id===90)return m&1?[1,4,5]:null; if(id===100)return m&1?[8,15,14]:[3,7,8]; if(id===91&&!(m&1))return null; return D.B[id].light; }

// ---- items ----
function item(id,key,name,o={}){D.I[id]=Object.assign({id,key,name,stack:99,desc:'',cat:'Materials',ic:['lump','#999']},o);D['I_'+key.toUpperCase()]=id;}
item(256,'embercoal','Embercoal',{ic:['lump','#ff8b3d'],desc:'Burns hot. Fuel for the Kiln.'}); item(257,'rawcopper','Raw Copper',{ic:['lump','#e88b5a']});
item(258,'rawiron','Raw Iron',{ic:['lump','#d8c0b4']}); item(259,'rawsun','Raw Sunmetal',{ic:['lump','#ffd34d']});
item(260,'sparkdust','Spark Dust',{ic:['dust','#58d6ff'],desc:'Powers Sparkworks.'}); item(261,'starshard','Starglass Shard',{ic:['gem','#c79bff'],rare:2});
item(262,'riftshard','Rift Shard',{ic:['gem','#ff6bd6'],rare:2}); item(263,'hushheart','Hush Heart',{ic:['gem','#ff3f7f'],rare:2,desc:'Still beating, very quietly.'});
item(264,'copperbar','Copper Bar',{ic:['bar','#e88b5a']}); item(265,'ironbar','Iron Bar',{ic:['bar','#cfd3e0']}); item(266,'sunbar','Sunmetal Bar',{ic:['bar','#ffd34d']});
item(267,'stick','Twig',{ic:['stick','#b07a4a']}); item(268,'fiber','Grass Fiber',{ic:['fiber','#7fd08a']}); item(269,'fluff','Puffalo Fluff',{ic:['fluff','#fff0e0']});
item(270,'hushdust','Hush Dust',{ic:['dust','#8a5bd6'],desc:'What is left when a Hushling pops.'}); item(271,'chitin','Crag Plate',{ic:['plate','#7f8ba8']});
item(272,'spore','Spit Spore',{ic:['dust','#b5e04e']}); item(273,'rope','Rope',{ic:['fiber','#d8b47a']}); item(274,'glimwing','Glimwing',{ic:['wing','#8ff5e6']});
item(275,'coin','Lumkin Token',{ic:['coin','#ffd34d'],desc:'Lumkins trade for these.'}); item(276,'bucket','Pail',{stack:16,ic:['bucket','#cfd3e0'],cat:'Tools'});
item(277,'waterpail','Pail of Water',{stack:1,ic:['bucket','#cfd3e0','#3fa7d6'],cat:'Tools'}); item(278,'emberpail','Pail of Emberflow',{stack:1,ic:['bucket','#cfd3e0','#ff7a2d'],cat:'Tools'});
const food=(id,k,n,ic,fill,o={})=>item(id,k,n,{ic,food:fill,cat:'Food',...o});
food(280,'berries','Blushberries',['berry','#ff5d7a'],2); food(281,'rawhaunch','Raw Haunch',['meat','#f08a8a'],2); food(282,'roast','Roast Haunch',['meat','#b8693c'],7,{buff:['regen',12]});
food(283,'bread','Sunwheat Loaf',['bread','#e0a24a'],5); food(284,'puff','Puffroot',['root','#f5e6ff'],2); food(285,'stew','Trail Stew',['bowl','#d9753f'],9,{buff:['hearty',180],desc:'+4 health for three minutes.'});
food(286,'rawfish','Ribbonfin',['fish','#6fc3e0'],1); food(287,'cookfish','Seared Ribbonfin',['fish','#d99a5a'],6,{buff:['swim',90]}); food(288,'pie','Blushberry Pie',['bread','#ff7a8f'],7,{buff:['swift',90]});
food(289,'skewer','Glowcap Skewer',['meat','#5fe0c8'],4,{buff:['glow',180],desc:'You glow for three minutes.'});
item(290,'wheatseed','Sunwheat Seeds',{ic:['seed','#e8c55a'],plants:107,cat:'Farming'}); item(291,'wheat','Sunwheat',{ic:['wheat','#f2c14e'],cat:'Farming'}); item(292,'puffseed','Puffroot Eyes',{ic:['seed','#d9b8f0'],plants:108,cat:'Farming'});
item(293,'mulch','Mulch',{ic:['lump','#7a5a3a'],cat:'Farming',mulch:true,desc:'Makes crops and saplings leap forward.'});
const flask=(id,k,n,c,buff,o={})=>item(id,k,n,{ic:['flask',c],stack:16,drink:buff,cat:'Flasks',...o});
flask(300,'mend','Mending Flask','#ff6b7a',['heal',10],{desc:'Restores 10 health.'}); flask(301,'swiftf','Swift Flask','#6bd6ff',['swift',120]); flask(302,'stoneskin','Stoneskin Flask','#b8b0a0',['stone',120],{desc:'Take 40% less damage.'});
flask(303,'feather','Feather Flask','#f5f0ff',['feather',120],{desc:'Float down gently and jump high.'}); flask(304,'emberward','Emberward Flask','#ff9a3d',['ward',150],{desc:'Walk through emberflow unharmed.'}); flask(305,'gills','Gill Flask','#3fd6b0',['swim',240],{desc:'Breathe underwater.'});
const rl={shape:'rail',solid:false,opaque:false,hard:.4,snd:'wood',cat:'Vehicles',tool:'pick'};
block(154,'rail','Glide Rail',['railiron','railiron','railwood'],{...rl,desc:'Lay it in a line. It bends, climbs and forks to join what is there.'});
block(155,'loadrail','Load Stop',['railiron','railiron','railload'],{...rl,desc:'Trains wait here and fill their wagons from crates nearby.'});
block(156,'droprail','Drop Stop',['railiron','railiron','raildrop'],{...rl,desc:'Trains wait here and empty their wagons into crates nearby.'});
const TI=[['wood','Wooden','#b98552',1,60],['stone','Slate','#8b93ab',2,140],['copper','Copper','#e88b5a',3,260],['iron','Iron','#dfe3ee',4,520],['star','Starglass','#c79bff',5,1600]];
D.TIERS=TI;
const TOOLS=[['pick','Pick'],['axe','Axe'],['spade','Spade'],['blade','Blade'],['hoe','Hoe']];
TI.forEach(([k,n,c,t,d],i)=>TOOLS.forEach(([tk,tn],j)=>item(320+i*8+j,k+tk,n+' '+tn,{ic:[tk,c],stack:1,dur:d,tool:tk,tier:t,speed:[2,3.6,5.2,7.2,11][i],dmg:tk==='blade'?[4,5,6.5,8,11][i]:tk==='axe'?[3,4,5,6,8][i]:2,cat:'Tools',rare:i===4?2:0})));
item(360,'bow','Longbow',{ic:['bow','#b07a4a'],stack:1,dur:300,bow:1,cat:'Tools',desc:'Hold to draw, release to loose.'}); item(361,'arrow','Arrow',{ic:['arrow','#cfd3e0'],cat:'Tools'});
item(362,'sparkcaster','Sparkcaster',{ic:['staff','#58d6ff'],stack:1,dur:400,caster:1,cat:'Tools',rare:1,desc:'Fires Sparkbolts. Each one uses a pinch of Spark Dust.'});
item(363,'kite','Wayfarer Kite',{ic:['kite','#ff7a6b'],stack:1,cat:'Tools',rare:1,desc:'Carry it, then hold Jump in the air to glide. Ride updrafts above emberflow and spires.'});
item(364,'grapple','Grapple Reel',{ic:['hook','#36c9bd'],stack:1,dur:400,cat:'Tools',rare:1,grapple:1,desc:'Fire at a block to pull yourself to it.'});
item(365,'rod','Fishing Rod',{ic:['rod','#b07a4a'],stack:1,dur:120,rod:1,cat:'Tools',desc:'Cast into water, wait for the splash, then reel in.'});
item(366,'brush','Paint Mitt',{ic:['brush','#ff7a6b'],stack:1,brush:1,cat:'Tools',desc:'Use on Plaster to cycle its colour.'});
item(367,'songstone','Songstone',{ic:['gem','#5ff0dc'],stack:16,cat:'Tools',rare:1,home:1,desc:'Whisks you back to your bedroll or start point.'});
const suit=(id,k,n,c,a,o={})=>item(id,k,n,{ic:['suit',c],stack:1,slot:'suit',armor:a,col:c,cat:'Gear',...o});
suit(370,'fluffsuit','Fluff Coat','#fff0e0',.12,{desc:'12% less damage. Keeps out the frost.'}); suit(371,'cragsuit','Crag Plate Suit','#7f8ba8',.25,{desc:'25% less damage.'}); suit(372,'ironsuit','Iron Weave Suit','#dfe3ee',.38,{desc:'38% less damage.'}); suit(373,'starsuit','Starglass Suit','#c79bff',.52,{desc:'52% less damage.',rare:2});
const charm=(id,k,n,c,e,d)=>item(id,k,n,{ic:['charm',c],stack:1,slot:'charm',charm:e,desc:d,cat:'Gear',rare:1});
charm(380,'charmdeep','Delver Charm','#ffb35a','dig','Dig 35% faster.'); charm(381,'charmlight','Lantern Charm','#ffe08a','glow','You always glow.'); charm(382,'charmleap','Leap Charm','#9df06b','leap','Jump higher and never take small falls.'); charm(383,'charmlife','Heart Charm','#ff6b8f','life','+6 maximum health.');
item(390,'riftkey','Rift Key',{ic:['key','#ff6bd6'],stack:1,cat:'Tools',rare:2,desc:'Use on an awakened Chime Core to open a Rift to the Undersky.'}); item(391,'dawnheart','Dawnheart',{ic:['gem','#ffd66b'],stack:1,cat:'Gear',slot:'charm',charm:'dawn',rare:3,desc:'The first song. Wear it to fly: jump twice and hold.'});
item(393,'buggy','Dune Buggy',{ic:['veh','#ff7a6b'],stack:1,cat:'Vehicles',veh:'buggy',desc:'Set it down and climb in. Fast on open ground.'}); item(394,'skiff','River Skiff',{ic:['boat','#36c9bd'],stack:1,cat:'Vehicles',veh:'skiff',desc:'Set it on water.'}); item(395,'skyhopper','Skyhopper',{ic:['plane','#ffd66b'],stack:1,cat:'Vehicles',veh:'skyhopper',rare:2,desc:'A one-seat flyer. Jump climbs, Crouch dives.'}); item(396,'pipbell','Pipkit Bell',{ic:['charm','#ff9d4d'],stack:1,cat:'Tools',rare:1,pet:1,desc:'Calls a Pipkit that follows you and helps you fight.'});
item(400,'coppergrit','Copper Grit',{ic:['dust','#e88b5a'],desc:'Smelts into a Copper Bar.'});item(401,'irongrit','Iron Grit',{ic:['dust','#d8c0b4'],desc:'Smelts into an Iron Bar.'});item(402,'sungrit','Sunmetal Grit',{ic:['dust','#ffd34d'],desc:'Smelts into a Sunmetal Bar.'});
item(403,'songbook','Songbook',{ic:['book','#9d7bea'],stack:1,song:1,cat:'Tools',rare:1,desc:'Right-click to sing. Crouch and right-click to write songs.'});item(404,'trowel','Trowel',{ic:['spade','#ffb35a'],stack:1,trowel:1,cat:'Tools',desc:'Places a random building block from your hotbar. Good for paths and old walls.'});
item(406,'engine','Ember Engine',{ic:['veh','#8a6fe0'],stack:1,cat:'Vehicles',car:'engine',desc:'Set it on Glide Rail, then climb in.'});item(407,'seatcar','Carriage',{ic:['veh','#36d3c3'],stack:1,cat:'Vehicles',car:'seat',desc:'Use it on a train to hook it on.'});item(408,'holdcar','Hold Wagon',{ic:['veh','#c98a56'],stack:1,cat:'Vehicles',car:'cargo',desc:'Use it on a train to hook it on. Carries as much as a crate.'});item(405,'chart','Old Chart',{ic:['book','#e8c98a'],stack:16,cat:'Tools',rare:1,chart:1,desc:'Use it to mark the nearest place you have not found yet.'});item(392,'whistle','Loper Whistle',{ic:['horn','#ffd66b'],stack:1,cat:'Tools',whistle:1,desc:'Calls your tamed Loper.'});
item(417,'mapscroll','Map Scroll',{ic:['scroll','#ecd9ae'],stack:1,cat:'Tools',scroll:1,desc:'Hold it to see the land you have explored. Use it to raise it, and again to see further.'});item(410,'deephorn','Deep Horn',{ic:['key','#58d6ff'],stack:4,cat:'Tools',rare:2,horn:1,desc:'Blow it deep underground, and something very old will answer.'});item(411,'coilscale','Coilscale',{ic:['plate','#58c8d6'],rare:2,desc:'A scale as hard as starglass.'});item(412,'coilpick','Coil Pick',{ic:['pick','#58c8d6'],stack:1,dur:3000,tool:'pick',tier:4,speed:12,dmg:4,cat:'Tools',rare:3,wide:1,desc:'Breaks a 3 by 3 face at once. Crouch to take a single block.'});charm(413,'charmcoil','Coilheart','#58e0ff','coil','Dig twice as fast, glow in the dark, and walk unharmed by emberflow.');
D.ITEMS=Object.values(D.I).filter(i=>!['water','ember','rift','chimecore','worldroot'].includes(i.key));
D.byKey=k=>Object.values(D.I).find(i=>i.key===k);

// ---- recipes: r(output, count, station, {ingredient:count}) ; '*log' and '*plank' match any wood
const r=(out,n,at,ing,time=0)=>D.R.push({out:D.byKey(out).id,n,at,ing:Object.entries(ing).map(([k,c])=>[k[0]==='*'?k:D.byKey(k).id,c]),time});
D.GROUP={'*log':[17,19,21,23,25,27,153],'*plank':[43,44,45,46,47],'*stone':[49,1,12,11],'*flower':[37,38,152]};
D.GNAME={'*log':'Any log','*plank':'Any planks','*stone':'Rubble or stone','*flower':'Any flower'};
WOODS.forEach(([k])=>r(k+'plank',4,'',{[k+'log']:1})); r('stick',4,'',{'*plank':1}); r('rope',1,'',{fiber:3}); r('tinker',1,'',{'*plank':4}); r('glowstick',4,'',{stick:1,embercoal:1}); r('glowstick',2,'',{stick:1,glowcap:1});
r('mulch',2,'',{fiber:4}); r('mapscroll',1,'',{fiber:6,stick:2}); r('skewer',1,'',{stick:1,glowcap:2}); r('sparkline',8,'',{sparkdust:1});
{const T='tinker',K='kiln',F='forge',P='brewpot';
[['wood','*plank'],['stone','*stone'],['copper','copperbar'],['iron','ironbar'],['star','starshard']].forEach(([k,m],i)=>{const at=i>3?F:T;r(k+'pick',1,at,{[m]:3,stick:2});r(k+'axe',1,at,{[m]:3,stick:2});r(k+'spade',1,at,{[m]:1,stick:2});r(k+'blade',1,at,{[m]:2,stick:1});r(k+'hoe',1,at,{[m]:2,stick:2});});
r('kiln',1,T,{'*stone':8}); r('crate',1,T,{'*plank':6}); r('bedroll',1,T,{fluff:3,'*plank':2}); r('bedroll',1,T,{fiber:12,'*plank':2}); r('door',1,T,{'*plank':3}); r('ladder',4,T,{rope:1,stick:4}); r('sign',2,T,{'*plank':2,stick:1}); r('hayroof',4,T,{fiber:6}); r('hayroof',4,T,{wheat:2}); r('bookcase',1,T,{'*plank':4,fiber:4});
r('lantern',2,T,{stick:2,fiber:2,embercoal:1}); r('bow',1,T,{stick:3,rope:2}); r('arrow',8,T,{stick:2,rubble:1}); r('rod',1,T,{stick:3,rope:1}); r('bucket',1,T,{ironbar:2}); r('brush',1,T,{stick:1,fluff:1});
r('kite',1,T,{rope:4,stick:6,fluff:4,glimwing:2}); r('grapple',1,T,{ironbar:4,rope:4,sparkdust:2}); r('fluffsuit',1,T,{fluff:8,rope:2}); r('cragsuit',1,T,{chitin:8,rope:3}); r('whistle',1,T,{copperbar:2,'*flower':2});
r('rail',16,T,{ironbar:2,stick:6});r('loadrail',1,T,{rail:1,sparkdust:2});r('droprail',1,T,{rail:1,copperbar:1});r('engine',1,T,{ironbar:8,copperbar:4,kiln:1,sparkdust:4});r('seatcar',1,T,{ironbar:3,'*plank':6,fluff:2});r('holdcar',1,T,{ironbar:3,crate:1,'*plank':4});r('axle',6,T,{'*plank':2,stick:4});r('sail',1,T,{'*plank':4,fluff:4,axle:2});r('paddle',1,T,{'*plank':8,axle:2});r('grindmill',1,T,{'*stone':8,copperbar:3,axle:1});r('borer',1,T,{ironbar:8,copperbar:4,sparkdust:4,axle:2});r('tender',1,T,{ironbar:3,'*plank':4,axle:1,copperhoe:1});r('belt',6,T,{rope:2,'*plank':3,copperbar:1});r('catcher',1,T,{copperbar:4,sparkdust:2,rope:1});r('maker',1,T,{tinker:1,ironbar:4,sparkdust:4,axle:1});r('ledger',1,T,{crate:1,sparkdust:6,chimestone:4});
r('songbook',1,T,{'*plank':2,fiber:6,sparkdust:4,'*flower':2});r('trowel',1,T,{copperbar:1,stick:1});r('copperbar',1,K,{coppergrit:1},2);r('ironbar',1,K,{irongrit:1},2);r('sunbar',1,K,{sungrit:1},3);r('pineplank',4,'',{elderlog:1});
r('table',1,T,{'*plank':4});r('chair',2,T,{'*plank':3});r('sofa',1,T,{fluff:3,'*plank':2});r('floorlamp',1,T,{lantern:1,stick:2});r('buggy',1,T,{ironbar:8,'*plank':6,sparkdust:6,chitin:2});r('skiff',1,T,{'*plank':8,rope:2});r('skyhopper',1,F,{ironbar:10,fluff:8,glimwing:6,sunbar:4});r('pipbell',1,T,{copperbar:3,rope:1,berries:6});
for(let i=0;i<8;i++)r('custom'+i,8,T,{clay:1,'*plank':2});
r('slatebrick',4,T,{'*stone':4}); r('chalkbrick',4,T,{chalk:4}); r('basaltbrick',4,T,{basalt:4});
DYES.forEach((d,i)=>r('plaster'+i,8,T,{clay:2,sand:2,...([{},{berries:1},{sunbell:1},{fiber:1},{glowcap:1},{bluewhisp:1},{hushdust:1},{embercoal:1}][i])}));
r('stew',1,T,{roast:1,puff:1,glowcap:1}); r('pie',1,T,{wheat:2,berries:4}); r('songstone',1,T,{chimestone:1,sparkdust:2});
r('copperbar',1,K,{rawcopper:1},3); r('ironbar',1,K,{rawiron:1},4); r('sunbar',1,K,{rawsun:1},5); r('glass',2,K,{sand:2},2); r('slate',2,K,{rubble:2},2); r('roast',1,K,{rawhaunch:1},3); r('cookfish',1,K,{rawfish:1},3); r('bread',1,K,{wheat:3},3); r('embercoal',1,K,{'*log':2},3);
r('forge',1,T,{ironbar:6,sunbar:2,basalt:8}); r('brewpot',1,T,{copperbar:4,clay:4}); r('charmdeep',1,F,{sunbar:3,sparkdust:4}); r('charmlight',1,F,{sunbar:3,glowcap:6}); r('charmleap',1,F,{sunbar:3,glimwing:4}); r('charmlife',1,F,{sunbar:3,hushheart:1});
r('deephorn',1,T,{chitin:4,starshard:2,sunbar:2});r('coilpick',1,F,{coilscale:5,sunbar:2,stick:2});r('lamp3',2,T,{glass:1,lumecrystal:1});r('ironsuit',1,F,{ironbar:12,fluff:4}); r('starsuit',1,F,{starshard:10,ironbar:4,hushheart:1}); r('sparkcaster',1,F,{sunbar:2,sparkdust:10,stick:2}); r('riftkey',1,F,{starshard:3,hushheart:2,sunbar:2});
[['toggle',{stick:1,rubble:1,sparkdust:1},2],['plate',{slate:2,sparkdust:1},2],['sparklamp',{glass:1,sparkdust:2},2],['sparkgate',{glass:2,sparkdust:2},2],['flipper',{slate:1,sparkdust:2},2],['echo',{slate:1,sparkdust:2,copperbar:1},2],['thumper',{'*plank':4,ironbar:1,sparkdust:2},1],['popper',{sand:4,embercoal:2,sparkdust:1},2],['sunsensor',{glass:1,sunbar:1,sparkdust:1},1]].forEach(([o,i,n])=>r(o,n,T,i));
[0,1,2,3].forEach(i=>r('lamp'+i,4,T,{glass:2,...([{embercoal:2},{berries:3},{glowcap:2},{sparkdust:2}][i])}));
r('mend',2,P,{berries:4,'*flower':2},3); r('swiftf',1,P,{bluewhisp:2,sparkdust:1},3); r('stoneskin',1,P,{chitin:2,clay:1},3); r('feather',1,P,{glimwing:1,'*flower':1},3); r('emberward',1,P,{embercoal:3,spore:2},3); r('gills',1,P,{kelp:4,rawfish:1},3);}

// Biomes: name, turf tint, water tint, ground, sub-ground, music mode
const BIOMES=[
 {n:'Lull Sea',g:'#55c9a4',w:'#2f9ed8',top:4,sub:4},{n:'Shellstrand',g:'#86cf8a',w:'#38c0d8',top:4,sub:4},
 {n:'Meadowlight',g:'#55cfa4',w:'#3fa9e0',top:3,sub:2},{n:'Amberwold',g:'#e3b04a',w:'#4a9fc4',top:3,sub:2},
 {n:'Glasswood',g:'#3fbfa6',w:'#36cbbd',top:3,sub:2},{n:'Blushdunes',g:'#e8a06a',w:'#4cc4cf',top:5,sub:5},
 {n:'Mirefen',g:'#8b74c4',w:'#7a68c0',top:3,sub:15},{n:'Frosthollow',g:'#cfe6f2',w:'#5a9fe0',top:7,sub:2},
 {n:'Skyreach',g:'#6cc4b4',w:'#4a9fe0',top:3,sub:2},{n:'Cinderwaste',g:'#a5564a',w:'#6a5f9a',top:11,sub:11},
 {n:'Petalgrove',g:'#9ed67a',w:'#5ab8e8',top:3,sub:2},{n:'The Undersky',g:'#e060b8',w:'#9a5fe0',top:104,sub:103},
 {n:'Violet Downs',g:'#8fc98a',w:'#7f9bf0',top:3,sub:2},{n:'Elderwood',g:'#4f9f78',w:'#3f9fb8',top:3,sub:2}];
const GRIND={257:[400,2],258:[401,2],259:[402,2],49:[6,1],6:[4,1]},SMELT={257:264,258:265,259:266};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
