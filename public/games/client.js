import * as T from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {RoomEnvironment} from './RoomEnvironment.js';
import {mergeGeometries} from './BufferGeometryUtils.js';
const canvas=$('#canvas'),world=$('#world'),labels=$('#labels'),strip=$('#strip'),info=$('#info');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.025,32);
const loc=[[1.66,0],[.52,1.05],[-.52,1.05],[-1.66,0],[-.52,-1.05],[.52,-1.05]];
const plans={1:[0],2:[0,3],3:[0,2,4],4:[0,2,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const mat=(color,metalness=0,roughness=.55)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.48});
const gold=mat(0xe4ac59,.86,.27),dark=mat(0x10201e,.12),black=mat(0x090d11,.15),wood=mat(0x311e18,.1),trim=mat(0x966937,.7),wall=mat(0x10413a),light=new T.MeshBasicMaterial({color:0xffe6aa});
const ball=new T.SphereGeometry(1,32,20),block=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,48);
function mesh(parent,geo,m,x,y,z,w,h,d){
 const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
}
const box=(...a)=>mesh(a.shift(),block,...a),orb=(...a)=>mesh(a.shift(),ball,...a);
const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
let loungeBadge,renderer,focusYaw=0,yaw=0,pitch=-.19,frame=0,seat=-1,drag,ready=false;
const draw=()=>{if(!frame&&ready)frame=requestAnimationFrame(render)};
let loadingMaps=0,sceneVisible=false;
function mapFinished(){loadingMaps--;draw()}
const textureLoader=new T.TextureLoader();
function load(url,linear=false){
 loadingMaps++;
 const tex=textureLoader.load(url,mapFinished,undefined,()=>{console.error('Texture failed',url);mapFinished()});
 tex.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;tex.anisotropy=4;return tex
}
// Planar artwork on the actual recessed stone. Keep the GLB and marble UVs intact.
let cardPiles;
function placePiles(active){
 if(!active){if(cardPiles)cardPiles.visible=false;return}
 if(!cardPiles){
  cardPiles=group(scene,0,.753,0);
  const texture=load(getComputedStyle($('#myTable')).getPropertyValue('--emblem').trim().slice(4,-1).replace(/["']/g,''));
  const face=new T.MeshBasicMaterial({map:texture});
  const edge=mat(0xe5ca95,.12,.6);
  for(const sign of [-1,1]){
   // Fixed to the two painted dragon centers. Card tops point toward -X.
   const base=group(cardPiles,sign*.62,0,0);
   base.rotation.y=Math.PI/2;
   box(base,gold,0,.002,0,.17,.004,.213);
   box(base,ink,0,.005,0,.165,.003,.208);
   const stock=box(base,edge,0,.01,0,.15,.01,.19);
   const top=mesh(base,new T.PlaneGeometry(),face,0,.02,0,.15,.19,1);
   top.rotation.x=-Math.PI/2;
   base.userData={stock,top,sign}
  }
 }
 cardPiles.visible=true;
 for(const base of cardPiles.children){
  const {stock,top,sign}=base.userData;
  const n=sign<0?active.discardCount:active.drawCount;
  stock.visible=top.visible=n>0;
  stock.scale.y=.002+n*.0009;stock.position.y=.007+stock.scale.y/2;
  top.position.y=.008+stock.scale.y;
 }
}
let dragonSurface,stoneUV,stoneMap,dragonUV,dragonMap;
function setDragonTable(on){
 if(!dragonSurface)return;
 const m=materials.TableMarble,geo=dragonSurface.geometry;
 if(on&&!dragonMap){
  dragonMap=load('TableDragons_map.png');
  stoneMap=m.map;stoneUV=geo.attributes.uv;
  const p=geo.attributes.position;
  dragonUV=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++)dragonUV.setXY(i,.5+p.getX(i)/2.272,.5-p.getZ(i)/1.072);
 }
 if(!dragonMap)return;
 // The 2.12:1 print follows the long axis in every seat. Cyan at +X, fire at -X.
 dragonMap.center.set(.5,.5);
 dragonMap.rotation=Math.PI;
 m.map=on?dragonMap:stoneMap;
 geo.setAttribute('uv',on?dragonUV:stoneUV);
 m.emissiveMap=on?dragonMap:null;
 m.emissive.setHex(on?0x919191:0x000000);
 if(dragonSurface.userData.active!==on){dragonSurface.userData.active=on;m.needsUpdate=true}
}
const materials={};
function surface(name){
 const key=/marble/.test(name)?'TableMarble':/rail/.test(name)?'TableLeather':/satin/.test(name)?'TableApron':/sculpted/.test(name)?'TablePedestal':/quilted.*seat/.test(name)?'Chair_Seat':/quilted/.test(name)?'Chair_Wrap':null;
 if(!key)return /piping/.test(name)?red:/seam/.test(name)?black:gold;
 if(materials[key])return materials[key];
 const m=mat(0xffffff,key==='TableMarble'?.19:.06,key==='TableMarble'?.29:.63);
 m.map=load(''+key+'_Albedo_map.jpg');m.map.flipY=false;
 if(key.startsWith('Chair')||key==='TableLeather'){
  m.normalMap=load(''+key+'_Normal_map.jpg',true);m.normalMap.flipY=false;m.normalScale.set(.7,.7)
 }
 return materials[key]=m
}
const red=mat(0x992d21,.35);
function radial(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'white');g.addColorStop(.45,'#ffffff77');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const soft=radial(),shade=new T.MeshBasicMaterial({map:soft,color:0x000000,transparent:true,opacity:.93,depthWrite:false});
function shadow(x,z,w,d,y=.005){mesh(scene,new T.PlaneGeometry(),shade,x,y,z,w,d,1).rotation.x=-Math.PI/2}
// Static interior with a single reflection capture and a moving rain layer.
let seed=41697;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function paintMap(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');paint(ctx,w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function haze(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'#ffb24100');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
const flatMap=map=>new T.MeshBasicMaterial({map,toneMapped:false});
const skyline=flatMap(paintMap(2048,1024,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#071423');g.addColorStop(.65,'#536071');g.addColorStop(1,'#a8754a');c.fillStyle=g;c.fillRect(0,0,w,h);
 haze(c,900,740,1300,520,'#ffae5377');
 for(let layer=0;layer<4;layer++){
  let x=-30;
  while(x<w){
   const b=38+rand()*74,top=270+rand()*350+layer*70;
   c.fillStyle=['#35404c','#232e3b','#15202c','#0c151c'][layer];
   c.fillRect(x,top,b,h);
   c.fillRect(x+b*.18,top-12,b*.64,15);
   if(rand()>.59){
    c.fillRect(x+b*.5,top-53,2,51);haze(c,x+b*.5,top-53,10,10,'#ff6745')
   }
   for(let j=top+8;j<h;j+=11)for(let k=x+5;k<x+b-6;k+=8){
    if(rand()<.48)continue;
    c.fillStyle=rand()<.22?'#a2cada':'#ffce87';c.globalAlpha=.18+rand()*.82;c.fillRect(k,j,4,5);c.globalAlpha=1;
    if(rand()<.12)haze(c,k,j,13,12,'#ffc46091')
   }
   x+=b+8+rand()*48
  }
  if(layer===1){
   for(const a of [582,1346]){
    for(let i=0;i<7;i++){
     const x=a-63+i*9,y=360-i*33;
     c.fillStyle='#192330';c.fillRect(x,y,126-i*18,550);
     c.fillStyle='#ffcb73';c.fillRect(x,y,126-i*18,4);
     for(let k=x+4;k<a+63-i*9;k+=9)c.fillRect(k,y,2,148)
    }
    c.fillStyle='#ffdc96';c.fillRect(a-2,85,4,102);haze(c,a,161,96,175,'#ffa737af')
   }
  }
 }
}));
const rain=paintMap(512,1024,(c,w,h)=>{
 for(let i=0;i<730;i++){
  const x=rand()*w,y=rand()*h;
  c.fillStyle='rgba(190,219,239,'+(.07+rand()*.38)+')';c.fillRect(x,y,.5+rand(),1+rand()**5*32)
 }
});
rain.wrapS=rain.wrapT=T.RepeatWrapping;rain.repeat.set(6,1.3);
const droplets=new T.MeshBasicMaterial({transparent:true,map:rain,opacity:.7,depthWrite:false});
const silk=flatMap(paintMap(768,1024,(c,w,h)=>{
 const g=c.createRadialGradient(384,410,40,384,420,650);g.addColorStop(0,'#10332b');g.addColorStop(.72,'#091c19');g.addColorStop(1,'#031312');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<52000;i++){c.fillStyle=i%2?'#ffffff0c':'#00000014';c.fillRect(rand()*w,rand()*h,1,3)}
}));
const oak=mat(0xffffff,.07,.58);
oak.map=paintMap(256,1024,(c,w,h)=>{
 c.fillStyle='#452517';c.fillRect(0,0,w,h);
 for(let i=0;i<600;i++){
  c.strokeStyle=i%2?'#ffc18118':'#1105042a';const x=rand()*w;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+rand()*19,380,x-9,850,x,1024);c.stroke()
 }
});
const glowMat=new T.MeshBasicMaterial({map:soft,color:0xff9f38,transparent:true,opacity:.43,blending:T.AdditiveBlending,depthWrite:false});
const plane=new T.PlaneGeometry();
function panel(g,m,x,y,z,w,h){return mesh(g,plane,m,x,y,z,w,h,1)}
function sconce(g,x){
 panel(g,glowMat,x,1.88,.085,1.3,2.4);
 box(g,trim,x,1.88,.11,.21,.69,.13);for(const d of [-1,1]){box(g,gold,x,1.88+d*.356,.14,.151,.076,.125);box(g,trim,x,1.88+d*.42,.14,.061,.1,.07)}
 for(let j=-3;j<=3;j++)box(g,light,x+j*.029,1.88,.19,.017,.56-Math.abs(j)*.041,.055);
 for(const y of [1.59,1.88,2.17])box(g,gold,x,y,.21,.226,.055,.05);
 panel(g,glowMat,x,1.88,.25,.68,1.18)
}
function column(g,x){
 box(g,oak,x,1.74,.07,.24,3.52,.17);
 for(let j=-3;j<=3;j++)box(g,j===0?trim:wood,x+j*.03,1.78,.174,.017,3.32,.04);
 for(const y of [.2,3.29])box(g,trim,x,y,.12,.27,.055,.22)
}
function crest(g){
 salonSeal(g);
 panel(g,silk,0,1.94,.035,3.25,2.72);
 for(const r of [.88,.79]){
  const y=2.03;
  mesh(g,new T.TorusGeometry(r,.018,6,56,Math.PI),gold,0,y,.09,1,1,1);
  for(const sign of [-1,1]){
   box(g,gold,sign*(r+.10),y,.09,.21,.034,.032);
   box(g,gold,sign*(r+.2),1.39,.09,.034,1.31,.032)
  }
 }
 panel(g,new T.MeshBasicMaterial({map:load('mark.svg'),transparent:true}),0,1.98,.11,.59,.64);
 box(g,oak,0,.4,.26,3.35,.8,.54);
 box(g,gold,0,.82,.26,3.41,.03,.57);
 box(g,wood,0,.85,.26,3.46,.05,.6);
 for(let j=-31;j<=31;j++)box(g,wood,j*.052,.4,.54,.026,.72,.022);
 for(const x of [-2.26,2.26])sconce(g,x)
}
// Aged brass, printed cloth and inlaid walnut.
const patina=mat(0xbd8b48,.66,.42);
const lining=flatMap(paintMap(512,256,(c,w,h)=>{
 c.fillStyle='#160c08';c.fillRect(0,0,w,h);
 haze(c,255,-50,370,310,'#ca783b9c');
 for(let i=0;i<1200;i++){c.fillStyle=rand()<.5?'#150d0b1c':'#bc794914';c.fillRect(rand()*512,0,1,256)}
}));
const volumes=Array.from({length:7},(_,i)=>flatMap(paintMap(96,384,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0),colors=['#39190f','#243129','#231915','#623924','#172428','#40251c','#57322a'];
 g.addColorStop(0,'#0e0805');g.addColorStop(.24,colors[i]);g.addColorStop(.84,colors[i]);g.addColorStop(1,'#130d07');c.fillStyle=g;c.fillRect(0,0,w,h);
 c.strokeStyle='#c99252';c.lineWidth=2;
 for(const y of [26,35,76,154,328,350]){c.fillStyle='#05020080';c.fillRect(0,y+1,w,6);c.fillStyle='#dca660';c.fillRect(4,y,w-8,1.8)}
 c.fillStyle='#0f090979';c.fillRect(7,84,82,60);
 for(let j=0;j<4;j++)for(let k=0;k<8;k++){c.fillStyle='#ceac6b';c.fillRect(17+k*8,93+j*11,rand()*6,3+rand()*5)}
 c.translate(48,221);c.rotate(Math.PI/4);c.strokeRect(-14,-14,28,28);c.strokeRect(-9,-9,18,18)
})));
function shelves(g,x){
 box(g,oak,x,1.64,.15,2.24,3.2,.36);
 for(const side of [-1,1]){
  const a=x+side*1.065;
  box(g,oak,a,1.66,.35,.105,3.14,.44);
  for(const d of [-.03,0,.03])box(g,trim,a+d,1.62,.572,.008,3.09,.009);
  box(g,oak,x+side*.51,.39,.425,.997,.636,.226);
  box(g,trim,x+side*.085,.42,.562,.022,.16,.034)
 }
 for(let j=0;j<4;j++){
  const y=.71+j*.624;
  panel(g,lining,x,y+.31,.34,2.03,.62);
  box(g,oak,x,y,.411,2.1,.065,.30);box(g,trim,x,y,.562,2.04,.012,.01);
  box(g,light,x,y+.574,.471,1.93,.009,.018);
  const orient=(j+(x<0?1:0))%2?-1:1;
  let cursor=-.976;
  const count=10+(j*3+Math.round(x+3))%5;
  for(let k=0;k<count;k++){
   const h=.269+.186*rand(),width=.052+.041*rand(),bx=x+orient*(cursor+width/2);
   box(g,wood,bx,y+.035+h/2,.424,width,h,.162);
   panel(g,volumes[(k+j+Math.floor(rand()*3))%7],bx,y+.035+h/2,.506,width,h);
   cursor+=width+.004
  }
  const a=x+orient*.56;
  box(g,black,a,y+.055,.443,.39,.043,.19);
  box(g,patina,a,y+.083,.443,.36,.016,.185);
  const type=(j+Math.round(x*1.3)+6)%5;
  if(type===0)mesh(g,new T.TorusKnotGeometry(.105,.022,90,9),gold,a,y+.279,.446,1,1,1);
  if(type===1)for(let k=-3;k<=3;k++){const h=.39-Math.abs(k)*.083;box(g,patina,a+.048*k,y+.09+h/2,.45,.043,h,.097)}
  if(type===2){
   orb(g,dark,a,y+.268,.452,.143,.143,.143);
   for(const rot of [-.6,.6]){const r=mesh(g,new T.TorusGeometry(.164,.006,6,40),gold,a,y+.268,.45,1,1,1);r.rotation.set(.45,rot,0)}
  }
  if(type===3)for(let k=0;k<3;k++)mesh(g,tube,k===1?patina:black,a+(k-1)*.119,y+.09+(.21+k*.066)/2,.448,.052,.21+k*.066,.052);
  if(type===4)for(let k of [-1,1])mesh(g,new T.TorusGeometry(.111,.016,8,48),gold,a+k*.057,y+.237,.45,1,1.25,1).rotation.y=k*.45
 }
}
function brasswork(g){
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(1.15+j*.076);
   box(g,patina,x,1.9,.09,.007,1.82+j*.11,.015);
   box(g,trim,x,2.81+j*.055,.09,.036,.036,.015).rotation.z=.785
  }
  for(const d of [1.32,1.20]){
   const h=d===1.32?.24:.36;
   mesh(g,tube,black,d*side,.88+h/2,.28,.078,h,.078);
   mesh(g,tube,patina,d*side,.88+h,.28,.08,.019,.08)
  }
  for(const x of [1.78,2.74,3.15,4.07])box(g,trim,x*side,1.98,.058,.011,2.31,.014)
 }
 for(const r of [.49,.51]){
  mesh(g,new T.TorusGeometry(r,.004,6,80),patina,0,1.984,.09,1,1,1)
 }
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2;
  box(g,trim,.536*Math.sin(a),1.984+.536*Math.cos(a),.085,.006,i%4?.025:.063,.01).rotation.z=-a
 }
}


function windows(g){
 windowSky=panel(g,skyline,0,1.93,-1.23,11,4.2);
 panel(g,droplets,0,1.7,-.02,8.6,3.25);
 const fabric=mat(0x0b2827,.06,.87);
 for(let j=-2;j<=2;j++){
  const x=j*1.72;
  for(const dx of [-.79,0,.79])box(g,black,x+dx,1.6,.02,.043,3.22,.065);
  for(const y of [.26,1.43,2.47])box(g,trim,x,y,.045,1.72,.026,.05);
  mesh(g,new T.TorusGeometry(.786,.029,6,48,Math.PI),trim,x,2.47,.05,1,1,1)
 }
 for(let j=-2.5;j<=2.5;j++){
  const x=j*1.72;
  for(let k=-4;k<=4;k++){
   const drape=mesh(g,tube,fabric,x+k*.053,1.7,.15+.037*Math.cos(k*2),.061,3.4,.088);
   drape.rotation.z=k*.014
  }
  for(const y of [1.1,1.14])mesh(g,tube,trim,x,y,.15,.336,.024,.2)
 }
 box(g,wood,0,.1,.05,8.7,.2,.38)
}
function palm(x,z){
 const pot=group(scene,x,0,z),green=mat(0x416225,.05,.56);green.side=T.DoubleSide;
 mesh(pot,tube,trim,0,.33,0,.238,.66,.238);
 for(let i=0;i<30;i++)box(pot,gold,.24*Math.cos(i*.21),.34,.24*Math.sin(i*.21),.014,.63,.014);
 const verts=[];
 for(let i=0;i<22;i++){
  const a=i*2.4,reach=.38+rand()*.69,h=.78+rand()*.98;
  const point=(t,w)=>[Math.cos(a)*reach*t*t-Math.sin(a)*w,.58+h*(1.9*t-1.08*t*t)-Math.abs(w)*.45,Math.sin(a)*reach*t*t+Math.cos(a)*w];
  for(let j=0;j<20;j++){
   const t=j/20,u=t+.05,r=.009+.062*Math.sin(t*Math.PI);
   for(const side of [-1,1])verts.push(...point(t,0),...point(u,0),...point(t+.026,r*side),...point(u,0),...point(t+.026,r*side),...point(u+.022,r*side))
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();pot.add(new T.Mesh(geo,green))
}

function room(){
 scene.background=new T.Color(0x10191b);
 scene.fog=new T.FogExp2(0x081613,.043);
 const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment();
 const studio=pm.fromScene(env,.04);scene.environment=studio.texture;env.dispose();
 scene.add(roomAmbient=new T.HemisphereLight(0xffefd6,0x44655c,.46));
 const lamp=roomLamp=new T.PointLight(0xffdfb8,5.3,7,2);lamp.position.set(0,2.52,0);scene.add(lamp);
 const fill=new T.DirectionalLight(0xffefd6,.62);fill.position.set(1,1,-2);scene.add(fill);const edge=roomSun=new T.DirectionalLight(0xbfdfff,.63);edge.position.set(-2,3,4);scene.add(edge);
 const parquet=flatMap(paintMap(1024,1024,(ctx,w,h)=>{
  ctx.fillStyle='#100806';ctx.fillRect(0,0,w,h);
  ctx.translate(512,512);ctx.rotate(.7854);
  for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
   const x=i*128+j*32,y=i*128-j*32;
   for(const rot of [0,1]){
    ctx.save();ctx.translate(x+(rot?160:0),y);ctx.rotate(rot*Math.PI/2);
    ctx.fillStyle=['#49291b','#392115','#502e1f','#3d241b'][Math.floor(rand()*4)];ctx.fillRect(0,0,127,31);
    for(let k=0;k<55;k++){ctx.fillStyle=k%2?'#fbbb8214':'#260e082e';ctx.fillRect(rand()*90,rand()*30,rand()*38,1)}
    ctx.restore()
   }
  }
 }));
 box(scene,parquet,0,-.045,0,9,.09,9);
 for(const side of [-1,1]){
  shadow(3.35*side,0,2.4,11,.008);
  shadow(0,3.8*side,11,2.4,.008);
  shadow(3.28*side,2.62*side,1.3,1,.009)
 }
 salonFinish();
 shadow(0,0,4,2,.011);
 for(let i=0;i<4;i++){
  const g=group(scene);g.rotation.y=i*Math.PI/2;g.translateZ(-4.3);
  if(i===2)windows(g);
  else{
   box(g,wall,0,1.72,-.06,8.65,3.52,.12);
   box(g,oak,0,.36,.025,8.65,.72,.08);
   for(const y of [.12,.72,3.21])box(g,trim,0,y,.07,8.65,.032,.06);
   for(let j=-3;j<=3;j++)if(j)column(g,j*1.36+(j<0?-.3:.3));
   if(i%2){
    crest(g);brasswork(g);
    for(const x of [-3.61,3.61])sconce(g,x)
   }else{
    for(const x of [-2.32,0,2.32])shelves(g,x);
    for(const x of [-3.85,3.85])sconce(g,x)
   }
  }
 }
 palm(-3.28,-2.62);palm(3.28,2.65);
 scene.updateMatrixWorld(true);
 const batches=new Map();
 scene.traverse(o=>{if(o.material===oak||(o.isMesh&&!o.material.transparent&&!o.material.map)||o.geometry===block||o.geometry===tube||volumes.includes(o.material)||o.material===lining){
  if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o)
 }});
 for(const [m,parts] of batches){
  if(parts.length<2)continue;
  const geos=parts.map(p=>{const geom=p.geometry.clone().applyMatrix4(p.matrixWorld);return geom.index?geom.toNonIndexed():geom});
  if(geos.some(g=>!g.attributes.uv))geos.forEach(g=>g.deleteAttribute('uv'));
  const geom=mergeGeometries(geos);
  if(geom){parts.forEach(p=>p.removeFromParent());scene.add(new T.Mesh(geom,m))}
 }
 // Capture the empty room once at tabletop height. Rain moves on glass only.
 const rt=new T.WebGLCubeRenderTarget(128);
 const cube=new T.CubeCamera(.08,18,rt);
 cube.position.set(0,.82,0);cube.update(renderer,scene);
 const reflection=pm.fromCubemap(rt.texture);
 for(const m of [materials.TableMarble,gold,trim])if(m){m.envMap=reflection.texture;m.envMapIntensity=1.6}
 rt.dispose();pm.dispose();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false;
 new IntersectionObserver(entries=>visible=entries[0].isIntersecting).observe(world);
 setInterval(()=>{
  if(!visible||document.hidden||motion.matches||ecoMode||!ready)return;
  if(hearth.visible){flameMat.uniforms.t.value=performance.now()/1000;hearthLight.intensity=4.5+.65*Math.sin(performance.now()*.018)}
  travel(performance.now());rain.offset.y=(performance.now()*.000083)%1;
  draw()
 },75)
}

// Profiled, seated dinner jackets and engraved full-face masks.
const ivory=mat(0xe4ddca,.04,.62),satin=mat(0x10141a,.28,.35),gloves=mat(0x121417,.07,.55),voidMat=new T.MeshBasicMaterial({color:0x030403});
const beadShape=new T.SphereGeometry(1,10,7),foldShape=new T.SphereGeometry(1,18,12);
function detail(parent,m,x,y,z,w,h,d){
 return mesh(parent,Math.max(w,h,d)<.02?beadShape:foldShape,m,x,y,z,w,h,d)
}
const vec=a=>new T.Vector3(...a);
function facet(parent,m,points,indices){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 geo.setIndex(indices||points.slice(2).flatMap((_,i)=>[0,i+1,i+2]));
 geo.computeVertexNormals();m.side=T.DoubleSide;
 const o=new T.Mesh(geo,m);parent.add(o);return o
}
function loft(parent,m,rows,n=24){
 const v=[],idx=[];
 rows.forEach(([y,w,d,z=0,x=0],r)=>{
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n;v.push([x+w*Math.sin(a),y,z+d*Math.cos(a)]);
   const k=r*n+i,l=r*n+(i+1)%n;if(r)idx.push(k-n,l-n,k,k,l-n,l)
  }
 });
 return facet(parent,m,v,idx)
}
function seam(parent,m,pts,r=.0015){
 const path=new T.CatmullRomCurve3(pts.map(vec));
 const o=new T.Mesh(new T.TubeGeometry(path,Math.min(40,pts.length*2),r,5,false),m);parent.add(o)
}
function span(parent,m,p,q,r1,r2){
 const a=vec(p),b=vec(q),mid=a.clone().lerp(b,.5);
 const o=mesh(parent,new T.CylinderGeometry(r2,r1,a.distanceTo(b),16),m,...mid.toArray(),1,1,1);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
}
function bakeFigure(g){
 g.updateMatrixWorld(true);
 const byMat=new Map();
 g.traverse(o=>{
  if(!o.isMesh)return;
  const geo=o.geometry.clone();
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
  geo.deleteAttribute('uv');geo.applyMatrix4(o.matrixWorld);
  if(!byMat.has(o.material))byMat.set(o.material,[]);
  byMat.get(o.material).push(geo)
 });
 g.clear();
 for(const [m,parts] of byMat)g.add(new T.Mesh(mergeGeometries(parts),m))
}
function avatar(i,look={mask:i%3,coat:i%3,tie:i%3,cut:i%2,pin:0}){
 const color=k=>catalog[k][look[k]][1];
 const rootFigure=group(scene),g=group(rootFigure),legs=group(rootFigure),rest=group(rootFigure);
 const coat=mat(color('coat'),.025,.78);
 const porcelain=mat(color('mask'),[0,3,5].includes(look.mask)?.69:.34,.34);
 porcelain.envMapIntensity=1.12;const accent=mat(color('tie'),.27,.44);
 coat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 weft;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweft=position;');
  shader.fragmentShader='varying vec3 weft;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 threads=vec2(weft.x+weft.y*.62,weft.y-weft.x*.62)*1010.;
   float strength=1.-smoothstep(.85,3.8,max(fwidth(threads.x),fwidth(threads.y)));
   diffuseColor.rgb*=1.+.13*strength*sin(threads.x)*sin(threads.y);
   float neckline=length((weft-vec3(0.,1.099,.028))*vec3(8.,11.,6.));
   float armfold=length((vec2(abs(weft.x),weft.y)-vec2(.157,.885))*vec2(36.,6.));
   diffuseColor.rgb*=mix(.53,1.14,smoothstep(.35,1.6,neckline))*mix(.48,1.,smoothstep(.0,1.4,armfold));
   diffuseColor.rgb+=vec3(.026,.031,.042)*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);

  `)
 };
 g.userData.custom=[coat,porcelain,accent];
 loft(g,coat,[[.54,.195,.112],[.65,.18,.114],[.78,.153,.102],[.907,.185,.126],[.983,.202,.117],[1.028,.208,.092],[1.049,.183,.076],[1.076,.086,.065],[1.079,0,0]],40);
 loft(g,gloves,[[1.03,.062,.059],[1.161,.055,.057,.004]]);
 loft(g,ivory,[[1.022,.063,.071,.017],[1.079,.068,.067,.01],[1.088,.063,.062,.007]]);
 for(const a of [-1,1]){
  const pt=(x,y,z)=>[x*a,y,z];
  // Seated legs and relaxed sleeves, with gloved fingers resting in the lap.
  span(legs,satin,pt(.089,.615,0),pt(.103,.617,.402),.091,.074);
  span(legs,satin,pt(.103,.617,.402),pt(.105,.099,.44),.074,.042);
  detail(legs,gloves,...pt(.103,.066,.515),.063,.059,.148);
  dressArm(a===-1?rest:g,coat,a,i);
 }
 tailor(g,accent,look);
 const head=group(g,0,1.217,.028);
 head.rotation.y=[0,.23,.22,.07,-.22,-.23][i];
 sculpt(head,porcelain,look,accent);
 head.removeFromParent();head.position.set(0,0,0);head.rotation.set(0,0,0);
 bakeFigure(head);bakeFigure(g);bakeFigure(legs);bakeFigure(rest);g.add(head,rest);
 head.position.set(0,1.217,.028);g.userData.neutral=[0,.23,.22,.07,-.22,-.23][i];
 head.rotation.y=g.userData.neutral;g.userData.head=head;
 const pivot=group(rootFigure,0,.68,0);pivot.add(g);g.position.y=-.68;
 rootFigure.userData={...g.userData,pivot,rest,coat};return rootFigure
}

const people=[],cards=[];
function makeSeats(chair){
 for(const [i,[x,z]] of loc.entries()){
  const chairObj=chair.clone();scene.add(chairObj);chairObj.position.set(x,0,z);chairObj.rotation.y=Math.atan2(-x,-z);
  shadow(x,z,1.36,1.25,.012);
  const g=avatar(i);people.push(g);g.position.set(x,0,z);g.rotation.y=chairObj.rotation.y;
  const label=document.createElement('div');label.className='identity';label.hidden=true;labels.append(label);cards.push(label)
 }
}
let overview=false,preferredOverview=true;
function positionViewer(){
 const [x,z]=loc[seat]||[2.26,0];
 focusYaw=Math.atan2(x,z);
 if(overview)camera.position.set(3.05*Math.sin(focusYaw),2.09,3.05*Math.cos(focusYaw));
 else camera.position.set(x,seat<0?2.12:1.235,z)
}
function resize(){
 const w=world.clientWidth,h=world.clientHeight;if(!w||!h)return;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,ecoMode?1:compactScreen.matches?1.25:1.65,Math.sqrt(2350000/(w*h))));
 renderer.setSize(w,h,false);camera.aspect=w/h;
 camera.fov=T.MathUtils.clamp(2*Math.atan(Math.tan(.87)/camera.aspect)*180/Math.PI,53,82);
 if(!s||isDressing())camera.fov=isDressing()?T.MathUtils.clamp(43/camera.aspect,39,58):T.MathUtils.clamp(81/camera.aspect,46,74);
 if(overview)camera.fov=T.MathUtils.clamp(2*Math.atan(.89/camera.aspect)*180/Math.PI,46,99);
 camera.updateProjectionMatrix();draw()
}
function render(){
 frame=0;easeLook(performance.now());animateConsole(performance.now());camera.rotation.set(pitch,yaw,0,'YXZ');moveScene();animatePeers(performance.now());camera.updateMatrixWorld();
 animateLectern(performance.now());highlightKeys();aimRack();polish?.();renderer.render(scene,camera);
 if(!sceneVisible&&loadingMaps===0){
  sceneVisible=true;
  document.body.dataset.scene='visible';
  $('#load').hidden=true;
  document.body.dataset.ready='true'
 }
 const w=world.clientWidth,h=world.clientHeight,boxes=[];
 for(const [i,el] of cards.entries()){
  if(!people[i].visible){el.hidden=true;continue}
  const p=people[i].position.clone();p.y=1.371;p.project(camera);
  el.hidden=p.z>1||p.z<0||Math.abs(p.x)>1.03||Math.abs(p.y)>1.1;
  if(el.hidden)continue;
  const width=el.offsetWidth,height=el.offsetHeight;
  const x=T.MathUtils.clamp((1+p.x)*w/2,width/2+4,w-width/2-4);
  let y=Math.max(height+8,(1-p.y)*h/2);
  for(const b of boxes)if(Math.abs(x-b.x)<(width+b.width)/2+4&&Math.abs(y-b.y)<height+6)y=b.y-b.height-5;
  y=Math.max(height+4,y);
  el.style.left=x+'px';el.style.top=y+'px';boxes.push({x,y,width,height})
 }
}
// Integrate relative motion in continuous yaw space, even across +/- PI.
let pendingX=0,pendingY=0,lastLookFrame=0;
function resetMotion(){pendingX=pendingY=lastLookFrame=0}
function easeLook(now){
 if(!pendingX&&!pendingY)return;
 const dt=lastLookFrame?Math.min(40,now-lastLookFrame):12;
 lastLookFrame=now;
 const k=1-Math.exp(-dt/31);
 const dx=T.MathUtils.clamp(pendingX*k,-.20,.20),dy=T.MathUtils.clamp(pendingY*k,-.16,.16);
 yaw+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.25,1.12);
 pendingX-=dx;pendingY-=dy;
 if(Math.abs(pendingX)+Math.abs(pendingY)<.00025)resetMotion();else draw()
}
function center(){resetPhoneZoom();resetMotion();focusMove=null;portraitYaw=0;yaw=focusYaw;pitch=overview?-.34:seat<0?-.47:ballotId?-.29:s?.game==='cards'?-.314:-.093;draw()}
function look(x,y){focusMove=null;if(isDressing()){portraitYaw-=x;draw();return}oldView=null;pendingX+=x;pendingY+=y;draw()}
canvas.onkeydown=e=>{
 const step={ArrowLeft:[.085,0],ArrowRight:[-.085,0],ArrowDown:[0,-.065],ArrowUp:[0,.065]}[e.key];
 if(step){e.preventDefault();look(...step)}if(e.key==='Home')center()
};
document.addEventListener('fullscreenchange',()=>{if(ready)sync()});
document.addEventListener('keydown',e=>{if(!locked()&&e.key==='Escape'&&!document.querySelector('dialog[open]')){document.body.classList.remove('wide');sync()}});
function control(parent,text,action){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;parent.append(b);return b
}
let seatPage=0,pageCode='';
function seatList(){
 if(!s)return [];
 if(pageCode!==s.code){seatPage=0;pageCode=s.code}
 if(s.ids.length<=6)return s.ids;
 const width=watching()?6:5,others=s.ids.filter(id=>id!==s.me);
 seatPage%=Math.ceil(others.length/width);
 return (watching()?[]:[s.me]).concat(others.slice(seatPage*width,(seatPage+1)*width))
}
function sync(){
 if(!s||!compactScreen.matches||isDressing())resetPhoneZoom();
 setMode();roomMode();const ids=seatList(),plan=plans[ids.length]||plans[1],me=s?s.me:0;
 const next=!s||isDressing()?-2:watching()?-1:plan[ids.indexOf(me)]??0;
 const wantOverview=!!s&&compactScreen.matches&&!isDressing()&&preferredOverview;
 const changedView=wantOverview!==overview;
 if(seat!==next||!ready||changedView){
  overview=wantOverview;
  const keepHeading=!changedView&&!overview&&seat>=0&&next>=0&&ready,relative=yaw-focusYaw;
  seat=next;positionViewer();
  if(changedView)resize();if(keepHeading){yaw=focusYaw+relative;focusMove=oldView=null}else center()
 }
 const voting=s?.phase==='vote'&&s.votes!==null;
 const heading=!s||isDressing()?(isDressing()?tr(namesOfSlots[slot]):'Kuro Lounge'):s.phase==='lobby'?(s.game==='cards'&&s.roomName||tr(venues[s.venue])):s.phase==='end'?tr('Round complete'):s.phase==='write'?tr('Slips ready')+' '+s.ready+'/'+ids.length:voting?'? '+tr('The room disagrees'):s.game==='cards'?tr('Judge')+' · '+s.names[s.turn]:s.turn===me?tr('Your turn'):s.names[s.turn];
 info.innerHTML='<div><small>'+(!s?'KURO LABS':trGame(s.game)+' · '+tr('Room')+' '+s.code)+'</small><br><b>'+esc(heading)+'</b></div>';
 if(s&&wide()){
  const menu=$('#language').closest('label').cloneNode(true);
  const select=menu.querySelector('select');select.id='roomLanguage';select.value=lang;
  menu.querySelector('#short').removeAttribute('id');
  select.title=tr('Menu language');select.setAttribute('aria-label',select.title);
  select.onchange=()=>{const source=$('#language');source.value=select.value;source.dispatchEvent(new Event('change'))};
  info.append(menu)
 }
 if(s&&!compactScreen.matches)control(info,document.body.classList.contains('wide')?tr('Controls'):tr('Full view'),()=>{if(!wide())fullscreen();document.body.classList.toggle('wide');sync()});
 strip.innerHTML='<span>'+(isDressing()?tr('Drag to rotate the model.'):instructions())+'</span>';
 canvas.setAttribute('aria-label',instructions());
 if(s&&wide()&&document.fullscreenEnabled)control(strip,document.fullscreenElement?words('Window','Okno','Okno'):words('Fullscreen','Cel\u00e1 obrazovka','Cel\u00e1 obrazovka'),()=>document.fullscreenElement?document.exitFullscreen():fullscreen());
 if(s&&compactScreen.matches&&!isDressing()){
  const zoom=control(strip,zoomLabel(),center);
  zoom.id='phoneZoom';zoom.title=tr('Center view');
  zoom.setAttribute('aria-label',zoomLabel()+' '+zoom.title);
  control(strip,overview?words('Seat view','Ze sedadla','Zo sedadla'):words('Whole table','Cel\u00fd st\u016fl','Cel\u00fd st\u00f4l'),()=>{preferredOverview=!overview;sync()}).id='phoneCamera';
 }
 if(s&&!isDressing()&&s.phase==='lobby'&&!compactScreen.matches)control(strip,tr('Scenery'),()=>{const stars=s.venue==='stars',fire=s.venue==='ember';yaw=fire?Math.PI/2:Math.PI;pitch=stars?.59:fire?-.12:0;draw()});
 if(s?.ids.length>6)control(strip,words('Other seats','Dal\u0161\u00ed m\u00edsta','\u010eal\u0161ie miesta')+' '+(seatPage+1)+'/'+Math.ceil((s.ids.length-(watching()?0:1))/(watching()?6:5)),()=>{seatPage++;sync()});
 if(s&&wide()&&s.phase==='lobby'&&s.game==='cards'&&s.host===s.me)control(strip,words('Room settings','Nastaven\u00ed hry','Nastavenia hry'),editTable);
 if(s&&wide()&&s.phase==='lobby'&&s.host===s.me&&s.game!=='social'&&s.ids.length>=(s.game==='cards'?3:2)){
  control(strip,tr(s.game==='who'?'Start writing':'Start game'),()=>{releaseLook();send({type:'start'})}).id='seatStart'
 }
 if(s||isDressing())control(strip,'◎ '+tr('Center view'),center);
 people.forEach((g,i)=>{
  const id=ids[plan.indexOf(i)],el=cards[i];
  if(id!==undefined&&s.looks[id])g=replaceLook(i,s.looks[id]);
  g.userData.member=id;
  g.visible=!isDressing()&&id!==undefined&&id!==me;
  if(!g.visible){el.hidden=true;return}
  const name=s?s.names[id]:['Kuro','Milo','Nora','Alex','Luna','Max'][id];
  const text=s?.cards[id],active=s&&['turn','vote','answer','submit','judge','roll'].includes(s.phase)&&s.turn===id;
  el.innerHTML='<b>'+(s?seatLabel(id):esc(name))+'</b>'+(text?'<i>'+esc(text)+'</i>':'');
  el.classList.toggle('on',!!active);
  el.classList.toggle('long',!!text&&text.length>12);
  const b=control(strip,name,()=>{
   resetMotion();focusMove=null;const v=g.position.clone().sub(camera.position);yaw=Math.atan2(-v.x,-v.z);pitch=seat<0||overview?-Math.atan2(.89,v.length()):-.055;draw()
  });
  b.classList.add('lookPlayer');b.title=tr('Look at')+' '+name;b.classList.toggle('current',!!active)
 });
 const myGame=(s?s.game:page==='create'?featuredGame:null)==='cards'&&!isDressing();

 const example=cardExample();
 if(exampleRoom)control(info,tr(example?'Hide cards':'Show cards'),()=>{exampleVisible=!example;sync()}).id=example?'hideExample':'showExample';
 placePiles(myGame&&(example||s?.table));loungeBadge.visible=!myGame;setDragonTable(myGame);
 const chatAvailable=!!s&&!watching()&&document.body.classList.contains('wide');
 if(!chatAvailable)document.body.classList.remove('myChatOpen');
 if(chatAvailable){
  const chat=control(info,tr('Room chat'),()=>{document.body.classList.toggle('myChatOpen');chat.setAttribute('aria-expanded',document.body.classList.contains('myChatOpen'))});
  chat.id='myChatToggle';chat.setAttribute('aria-controls','comms');chat.setAttribute('aria-expanded',document.body.classList.contains('myChatOpen'))
 }
 updateBallot();draw();
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
 syncRack(myGame&&(example||s?.table),example);
 if(handRoot)strip.firstElementChild.textContent=instructions();
 paintMytheder(id=>{
  if(id?.face!==undefined&&faces[id.face]){
   const p=faces[id.face].getWorldPosition(new T.Vector3()).project(camera);
   return p.z>1?[50,110]:[50+50*p.x,50-50*p.y]
  }
  if(typeof id==='string'){
   const base=cardPiles.children[id==='draw'?1:0];
   const p=base.userData.top.getWorldPosition(new T.Vector3()).project(camera);
   return [50+50*p.x,50-50*p.y]
  }
  const player=people.find(p=>p.visible&&p.userData.member===id);
  if(!player)return null;
  const point=player.position.clone();point.y=.96;point.project(camera);
  return [Math.max(4,Math.min(96,50+point.x*50)),Math.max(22,Math.min(60,50-point.y*50))]
 },example);
 syncLectern(myGame&&(example||s?.table),example)
}
async function start(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
 document.body.classList.add('immersive');$('#load').textContent=tr('Loading table…');
 const loader=new GLTFLoader();
 const [table,chair]=await Promise.all(['Table.glb','Chair.glb'].map(async url=>{
  const g=(await loader.loadAsync(url)).scene;
  g.traverse(o=>{if(o.isMesh){o.material=surface(o.name.toLowerCase());if(o.material===materials.TableMarble)dragonSurface=o}});return g
 }));
 room();decorate();journeys();gamePieces();scene.add(table);
 const badge=loungeBadge=group(scene,0,.756,0);
 mesh(badge,tube,gold,0,0,0,.244,.004,.244);
 mesh(badge,tube,mat(0x071010,.02,.89),0,.003,0,.237,.004,.237);
 for(const r of [.166,.173,.224]){const rim=mesh(badge,new T.TorusGeometry(r,.0015,5,80),patina,0,.0056,0,1,1,1);rim.rotation.x=Math.PI/2}const emblem=mesh(badge,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:load('mark.svg'),transparent:true}),0,.006,0,.24,.26,1);
 emblem.rotation.order='YXZ';emblem.rotation.x=-Math.PI/2;emblem.rotation.y=Math.PI/2;
 makeSeats(chair);reflectiveStone();initTablePlay();sync();ready=true;resize();
 compactScreen.addEventListener('change',sync);window.addEventListener('klQuality',resize);new ResizeObserver(resize).observe(world);
 new MutationObserver(sync).observe(root,{childList:true});
 canvas.addEventListener('webglcontextrestored',draw);
}
// Ease jacket, shirt and lapel panels around the same chest profile.
// Strip sections are ordered from bottom to top, independent of lapel side.
function ribbon(g,m,rows,side=1,bow=0){
 const v=[],idx=[];
 for(let i=0;i<rows.length;i++){
  const [y,l,r,zl,zr]=rows[i];
  for(let j=0;j<=6;j++){
   const k=i*7+j,t=j/6;
   v.push([side*(l+(r-l)*t),y,zl+(zr-zl)*t+4*bow*t*(1-t)]);
   if(i&&j)idx.push(k-8,k-7,k,k-8,k,k-1)
  }
 }
 facet(g,m,v,idx)
}
const dressShirt=mat(0xb7afa2,.03,.77);
function tailor(g,accent,look){
 const shirt=[[.865,0,.001,.131,.126],[.91,0,.028,.138,.133],[.97,0,.052,.136,.128],[1.005,0,.058,.125,.114],[1.023,0,.062,.118,.108],[1.054,0,.063,.108,.086],[1.078,0,.049,.079,.062],[1.088,0,.039,.069,.048]];
 const lapel=[[.794,0,.001,.116,.116],[.87,.002,.048,.14,.133],[.91,.023,.072,.142,.133],[.97,.047,.108,.136,.116],[.998,.054,.123,.123,.102],[1.005,.056,.091,.119,.114],[1.018,.059,.127,.12,.092],[1.052,.062,.09,.107,.079],[1.077,.054,.072,.062,.051]];
 for(const sign of [-1,1]){
  const p=(x,y,z)=>[x*sign,y,z];
  ribbon(g,dressShirt,shirt,sign,.002);
  ribbon(g,satin,lapel,sign,.003);
  seam(g,accent,[p(.002,.80,.117),p(.047,.869,.135),p(.071,.91,.134),p(.106,.97,.118),p(.122,.998,.103)],.00093);
  seam(g,gloves,[p(.001,.794,.117),p(.002,.87,.141),p(.023,.91,.143),p(.047,.97,.137),p(.056,1.005,.12),p(.065,1.051,.102)],.00125);
  ribbon(g,ivory,[[1.006,.042,.043,.134,.134],[1.042,.016,.058,.13,.115],[1.06,.009,.057,.112,.094],[1.077,.024,.048,.087,.068],[1.087,.039,.042,.064,.061]],sign,.003);
  seam(g,dressShirt,[p(.042,1.006,.134),p(.058,1.042,.115),p(.057,1.06,.094),p(.048,1.077,.068)],.001);
  seam(g,satin,[p(.064,1.072,.062),p(.074,1.076,.007),p(.064,1.076,-.042),p(.036,1.078,-.061),p(0,1.078,-.065)],.007);
  seam(g,gloves,[p(.138,1.05,.049),p(.162,1.029,.069),p(.161,.99,.083),p(.153,.945,.077),p(.149,.906,.075)],.00125);
  if(look.cut===1){
   const wing=detail(g,accent,...p(.031,1.038,.141),.032,.024,.011);wing.rotation.z=sign*.15;
   seam(g,satin,[p(.008,1.039,.151),p(.021,1.042,.153),p(.038,1.045,.152)],.001)
  }
 }
 if(look.cut===1){
  detail(g,satin,0,1.039,.15,.014,.014,.009);
  for(const y of [.943,.976,1.005])detail(g,black,0,y,.142,.004,.004,.003)
 }else if(look.cut===2){
  loft(g,accent,[[.903,.012,.006,.136],[.96,.034,.01,.142],[1.013,.028,.011,.143],[1.029,.014,.013,.141],[1.047,.042,.016,.133]]);
  detail(g,gold,0,1.007,.154,.006,.006,.005)
 }else{
  ribbon(g,accent,[[.881,-.002,.002,.142,.142],[.92,-.021,.021,.143,.143],[.97,-.016,.016,.14,.14],[1.03,-.01,.01,.132,.132]],1,.004);
  loft(g,accent,[[1.018,.011,.013,.133],[1.04,.02,.02,.126],[1.05,.021,.023,.121],[1.055,.017,.02,.114],[1.058,.01,.018,.106],[1.058,0,0,.106]],12);
  box(g,gold,.002,.958,.146,.038,.0045,.0035);detail(g,trim,.018,.958,.149,.002,.002,.001)
 }
 for(const [y,z] of [[.748,.113],[.798,.118]])detail(g,gold,0,y,z,.006,.006,.004);
 facet(g,ivory,[[.098,.944,.124],[.114,.962,.117],[.124,.951,.117],[.145,.966,.101],[.151,.948,.097]]);
 seam(g,satin,[[.088,.94,.13],[.121,.943,.119],[.153,.946,.098]],.004);
 detail(g,trim,-.086,.989,.12,.009,.009,.006);
 detail(g,gold,-.086,.989,.126,.007,.007,.003);
 if(!look.pin)detail(g,accent,-.086,.989,.129,.0045,.0045,.002);
 if(look.pin){
  const jewel=mat(catalog.pin[look.pin][1],.28,.19);g.userData.custom.push(jewel);
  detail(g,gold,-.086,.989,.132,.014,.016,.005);detail(g,jewel,-.086,.989,.138,.01,.011,.005);
  seam(g,gold,[[-.085,.979,.134],[-.103,.957,.127],[-.121,.963,.107]],.001)
 }
}
// A continuous face across the midline, with a matching cloth cowl at the back.
// Sections run from the chin to the crown. Each carries width, temple depth,
// front and rear coordinates in the rotating head's local frame.
const form=[
 [-.112,.001,.074,.075,.073],[-.109,.021,.057,.086,.036],
 [-.098,.041,.028,.094,-.012],[-.078,.058,.004,.094,-.057],
 [-.049,.071,-.011,.095,-.096],[-.018,.080,-.016,.093,-.117],
 [.011,.084,-.016,.093,-.125],[.042,.085,-.016,.095,-.124],
 [.069,.081,-.015,.091,-.117],[.092,.071,-.014,.077,-.103],
 [.11,.055,-.013,.057,-.083],[.123,.032,-.012,.029,-.055],
 [.129,.001,-.012,-.011,-.013]
];
const sections=new Map();
function section(y){
 if(sections.has(y))return sections.get(y);
 let n=0;while(n<form.length-2&&form[n+1][0]<y)n++;
 const a=form[n],b=form[n+1],t=(y-a[0])/(b[0]-a[0]);
 const result=a.map((v,k)=>{
  const l=(form[n-1]||a)[k],r=(form[n+2]||b)[k],q=b[k];
  return v+.5*t*(q-l+t*(2*l-5*v+4*q-r+t*(3*(v-q)+r-l)))
 });
 sections.set(y,result);return result
}
function facial(x,y,r=0){
 const [,w,z,f]=section(y),a=Math.min(1,Math.abs(x)/w);
 const gaussian=(c,h)=>Math.exp(-((c/h)**2)),u=Math.abs(x);
 const nose=.025*gaussian(x,.015)*gaussian(y+.015,.022)+.014*gaussian(x,.013)*gaussian(y-.007,.039);
 const cheek=.013*gaussian(u-.047,.022)*gaussian(y+.012,.021);
 const socket=.014*gaussian(u-.038,.023)*gaussian(y-.017,.013);
 const brow=.009*gaussian(u-.036,.028)*gaussian(y-.037,.012);
 const lip=.005*gaussian(x,.027)*gaussian(y+.051,.013);
 return [x,y,z+(f-z)*Math.sqrt(1-a*a)+(1-a**6)*(nose+cheek+brow+lip-socket)+r]
}
function sculpt(head,metal,look,accent){
 const shell=[],hood=[],idx=[],rows=60,N=48;
 for(let j=0;j<=rows;j++){
  const y=.0085-.1205*Math.cos(Math.PI*j/rows),[,w,z,,rear]=section(y);
  for(let k=0;k<=N;k++){
   const angle=(k/N-.5)*Math.PI,x=w*Math.sin(angle),i=j*(N+1)+k;
   shell.push(facial(x,y));hood.push([-x,y,z+(rear-z)*Math.cos(angle)]);
   if(j&&k)idx.push(i-N-2,i-N-1,i,i-N-2,i,i-1)
  }
 }
 facet(head,metal,shell,idx);facet(head,gloves,hood,idx);
 const trace=(points,m,r)=>seam(head,m,points,r);
 for(const side of [-1,1]){
  const at=(x,y,r=.0012)=>facial(side*x,y,r);
  function stroke(path,m=gold,r=.00092,h=.0016){
   const pts=[];
   for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i];
    for(let k=0;k<3;k++)pts.push(at(x+(u-x)*k/3,y+(v-y)*k/3,h))
   }
   pts.push(at(...path.at(-1),h));trace(pts,m,r)
  }
  const rim=[],edge=[];
  for(let i=1;i<40;i++){
   const y=.0085-.1205*Math.cos(i*Math.PI/40),[,w,z]=section(y);
   rim.push([side*w,y,z]);
   if(i>=7&&i<=32)edge.push(at(w*.973,y))
  }
  trace(rim,trim,.002);trace(edge,gold,.00085);
  // Recessed enamel eyes, profiled sockets, and a bevel following the cheek.
  const v=[],ix=[],lid=[],lower=[];
  for(let i=0;i<=30;i++){
   const t=i/30,x=.012+.056*t,y=.01+.014*t,ry=Math.sin(Math.PI*t)**.86;
   const top=y+.009*ry,low=y-.011*ry;
   lid.push(at(x,top,.003));lower.push(at(x,low,.003));
   for(let j=0;j<=6;j++){
    const p=v.length;v.push(at(x,low+(top-low)*j/6,.002));
    if(i&&j)ix.push(p-8,p-7,p,p-8,p,p-1)
   }
  }
  facet(head,voidMat,v,ix);trace(lid,gloves,.002);trace(lower,trim,.0013);
  trace(lid.map(([x,y,z])=>[x,y+.0018,z+.0017]),gold,.0009);
  stroke([[.004,.024],[.018,.031],[.043,.036],[.061,.041],[.076,.054]],gloves,.0021);
  stroke([[.004,.026],[.018,.033],[.043,.038],[.061,.043],[.076,.056]],gold,.0014,.0026);
  stroke([[.011,.002],[.028,-.009],[.047,-.007],[.069,.01],[.079,.024]],trim,.00085);
  stroke([[.002,-.103],[.028,-.086],[.048,-.058],[.057,-.035],[.076,-.008]],gold,.00115);
  stroke([[.013,-.089],[.034,-.064],[.045,-.043],[.065,-.019]],trim,.00072);
  for(let n=0;n<3;n++){
   const u=n*.007;
   stroke([[.004+u,.035+u*.44],[.012+u*1.35,.055],[.021+u,.075],[.028+u*.72,.104-n*.004]],n===1?trim:gold,n===0?.00135:.00076);
  }
  if(look.mask%3!==0)stroke([[.036,.047],[.054,.053],[.073,.068],[.053,.081],[.042,.09]],gold,.0008);
  if(look.mask>=3)for(let k=0;k<4;k++)stroke([[.008,-.091+.01*k],[.026,-.07+.01*k],[.042,-.038+.006*k],[.058,-.017+.003*k]],gold,.00076);
  // Dark leather sidebands, with a stepped bronze fastening at each temple.
  for(const yy of [.024,.036]){
   const arc=[];
   for(let j=0;j<=20;j++){
    const t=j/20,y=yy-.023*Math.sin(t*1.57),[,w,z,,back]=section(y);
    arc.push([side*(w+.001)*Math.cos(t*1.571),y,z+(back-z-.001)*Math.sin(t*1.571)])
   }
   trace(arc,trim,.00125)
  }
  for(const [x,r,m] of [[.084,.018,gloves],[.086,.014,gold],[.088,.011,satin],[.09,.005,accent]]){
   detail(head,m,side*x,.023,-.026,.0028,r,r)
  }
 }
 const ridge=[];for(let i=0;i<=28;i++)ridge.push(facial(0,-.021+.143*i/28,.001));
 trace(ridge,gold,.00125);
 const gem=[facial(0,.044,.004),facial(.006,.061,.005),facial(0,.083,.004),facial(-.006,.061,.005)];
 facet(head,accent,[...gem,facial(0,.061,.009)],[0,1,4,1,2,4,2,3,4,3,0,4]);
 trace([...gem,gem[0]],gold,.00086)
}
// Cross-sections follow the sleeve from shoulder to wrist. A separate local
// frame keeps the cuff and its buttons aligned with the forearm.
function dressArm(g,coat,sign,i){
 const end=sign*(i%2?1:-1),lift=end*.006;
 const pt=(x,y,z)=>[x*sign,y,z];
 loft(g,coat,[
  [.695,.009,.013,.067,.219*sign],[.701,.034,.039,.068,.218*sign],
  [.724,.058,.068,.07,.217*sign],[.766,.063,.072,.062,.214*sign],
  [.79,.06,.065,.044,.214*sign],[.799,.063,.069,.044,.212*sign],
  [.81,.057,.058,.042,.212*sign],[.837,.065,.072,.033,.211*sign],
  [.924,.071,.074,.005,.203*sign],[.981,.072,.073,-.002,.195*sign],
  [1.01,.066,.071,-.004,.19*sign],[1.028,.051,.056,-.006,.181*sign],
  [1.043,.038,.042,-.009,.17*sign],[1.054,.003,.005,-.014,.148*sign]
 ],24);
 const sleeve=group(g,...pt(.218,.757,.068));
 const wrist=vec(pt(.125+end*.013,.738+lift,.248-end*.009));
 const direction=wrist.sub(sleeve.position),len=direction.length();
 sleeve.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());
 const rows=[[0,.054],[.11,.062],[.18,.065],[.25,.061],[.295,.064],[.34,.062],[.425,.058],[.48,.06],[.59,.055],[.79,.05],[.965,.046],[.99,.047],[1,.046],[1.001,0]];
 loft(sleeve,coat,rows.map(([t,r])=>[len*t,r,r*.973]),24);
 loft(sleeve,ivory,[[len,.041,.041],[len+.015,.041,.041],[len+.016,.038,.038],[len+.017,0,0]]);
 for(let j=0;j<4;j++)detail(sleeve,j===0?gold:satin,.042*sign,len-.013-j*.013,-.024-j*.001,.005,.005,.005);
 const hand=group(g,...pt(.125+end*.013,.738+lift,.248-end*.009));
 hand.rotation.y=sign*(-.69+end*.075);
 detail(hand,gloves,0,0,.03,.039,.025,.048);
 detail(hand,gloves,0,.003,.065,.043,.023,.04);
 for(let j=0;j<4;j++){
  const x=sign*(j-1.5)*.019,z=.078-Math.abs(j-1)*.004,y=.005-j*.001;
  const r=.0098-.00049*j,d=[.068,.076,.068,.052][j];
  const k=[x,y,z],mid=[x*1.1,y-.006,z+d*.52],tip=[x*1.14,y-.023,z+d*.92];
  span(hand,gloves,k,mid,r,r*.94);detail(hand,gloves,...mid,r,r,r);
  span(hand,gloves,mid,tip,r*.96,r*.81);detail(hand,gloves,...tip,r*.82,r*.82,r*.82);
  seam(hand,satin,[[x*.72,.024,.044],[x*.86,.024,.058],[x,.019,.072]],.00074)
 }
 const thumb=[-.047*sign,.002,.07];
 span(hand,gloves,[-.021*sign,0,.027],thumb,.017,.013);
 detail(hand,gloves,...thumb,.013,.013,.013);
 span(hand,gloves,thumb,[-.049*sign,-.009,.098],.013,.01);
 detail(hand,gloves,-.049*sign,-.009,.098,.01,.01,.01)
}
// The table is horizontal. A reflected eye and pitch map to an upside-down copy
// of the main projection, so only the material's vertical texture coordinate flips.
let polish;
function reflectiveStone(){
 const m=materials.TableMarble;if(!m)return;
 const rt=new T.WebGLRenderTarget(512,320,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const reflected=new T.PerspectiveCamera(),cut=[new T.Plane(new T.Vector3(0,1,0),-.754)];
 const amount={value:0},map={value:rt.texture};
 m.onBeforeCompile=shader=>{
  shader.uniforms.roomReflection=map;shader.uniforms.polish=amount;
  shader.vertexShader='varying vec4 projection;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n projection=gl_Position;');
  shader.fragmentShader='varying vec4 projection; uniform sampler2D roomReflection; uniform float polish;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 reflectedUV=vec2(.5)+vec2(.5,-.5)*projection.xy/projection.w;
   vec3 glint=texture2D(roomReflection,reflectedUV,1.35).rgb;
   float angle=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   outgoingLight+=glint*(.042+.24*pow(angle,3.))*polish;
   #include <opaque_fragment>`)
 };
 m.needsUpdate=true;
 let previous='',when=-Infinity;
 polish=()=>{
  const enabled=!ecoMode&&world.clientWidth>=720&&!isDressing()&&camera.position.y>.8;
  amount.value=enabled?1:0;if(!enabled)return;
  const stamp=[s?.seq,currentVenue,seat,camera.fov,camera.aspect,camera.rotation.x,camera.rotation.y,camera.position.x,camera.position.z].join();
  const t=performance.now();
  if(stamp===previous&&t-when<1200)return;
  if(stamp!==previous&&t-when<115&&drag)return;
  previous=stamp;when=t;
  reflected.copy(camera);reflected.position.y=1.508-camera.position.y;
  reflected.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ');
  const planes=renderer.clippingPlanes;
  m.visible=false;renderer.clippingPlanes=cut;renderer.setRenderTarget(rt);
  try{renderer.render(scene,reflected)}
  finally{renderer.setRenderTarget(null);renderer.clippingPlanes=planes;m.visible=true}
 }
}
// Two continuous panoramas, with a second layer close to the observation windows.
let express,cruise,alpine,coast,foreground,seaLights;
function journeys(){
 express=group(scene);cruise=group(scene);
 function horizon(sea){
  const mat=flatMap(paintMap(4096,1024,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,0,695);
   const colors=sea?['#09132c','#495572','#cd8061','#ffc278']:['#020c19','#1a3551','#406384','#96a1a7'];
   colors.forEach((v,i)=>sky.addColorStop([0,.57,.91,1][i],v));c.fillStyle=sky;c.fillRect(0,0,w,h);
   for(let j=0;j<800;j++){
    const x=rand()*w,y=rand()*500;
    if(j%2===0)haze(c,x,y,rand()*300,rand()*14,sea?'#ffbbb310':'#b9d1e30d');
    c.fillStyle='#ffeddbaa';c.fillRect(x,y,1,1)
   }
   const sx=2370,sy=sea?616:286;
   haze(c,sx,sy,450,358,sea?'#ff9b4299':'#acccee60');
   c.fillStyle=sea?'#fffbd9':'#e0e5ee';c.beginPath();c.arc(sx,sy,sea?48:38,0,7);c.fill();
   for(let layer=0;layer<4;layer++){
    const top=x=>{const u=x*2*Math.PI/w+layer*7;
     return (sea?675:481)+layer*(sea?6:77)+(sea?25:81)*(Math.cos(u*6)+.52*Math.cos(17*u)+.28*Math.sin(32*u)+.16*Math.sin(137*u)+.05*Math.cos(449*u))};
    for(let x=0;x<w;x++){
     const y=top(x);
     if(sea&&Math.abs(x-sx)<650)continue;
     c.fillStyle=(sea?['#9b6152','#62424a','#3e3542','#242538']:['#677e98','#304d67','#20374e','#0f202e'])[layer];
     c.fillRect(x,y,1,h);
     if(!sea&&layer<2){c.fillStyle='#e2e8ee70';c.fillRect(x,y,1,Math.max(0,487-y)*rand()*.45)}
     if(layer>0&&rand()<.09){
      c.fillStyle=rand()<.6?'#ffcc7b':'#ffe6c9';c.fillRect(x,Math.max(y+5,sea?688:680)+rand()*13,2,2)
     }
    }
   }
   if(sea){
    const g=c.createLinearGradient(0,701,0,1024);
    g.addColorStop(0,'#805755');g.addColorStop(.24,'#333b52');g.addColorStop(1,'#0e2031');
    c.fillStyle=g;c.fillRect(0,701,w,340);
    for(let j=0;j<44000;j++){
     const x=rand()*w,y=rand()**2*323;
     c.fillStyle=Math.abs(x-sx)<(50+y*.8)*rand()?'#ffd49499':rand()<.6?'#a5bac133':'#09141b55';
     c.fillRect(x,701+y,rand()*(7+y*.116),.65+y*.005)
    }
   }else{
    for(let i=0;i<620;i++){
     const x=rand()*w,y=710+rand()*149;
     c.fillStyle='#0a1720';c.beginPath();c.moveTo(x,y);c.lineTo(x-25,1024);c.lineTo(x+25,1024);c.fill()
    }
   }
  }));
  mat.map.wrapS=T.RepeatWrapping;mat.map.repeat.x=.75;return mat
 }
 alpine=horizon(false);coast=horizon(true);
 foreground=flatMap(paintMap(2048,512,(c,w,h)=>{
  for(let i=0;i<8;i++){
   const x=120+256*i;
   c.fillStyle='#08111a';c.fillRect(x,280,8,232);c.fillRect(x-18,288,44,4);
   haze(c,x+25,296,44,44,'#ffa653a8');c.fillStyle='#ffdfa8';c.fillRect(x+16,290,13,5)
  }
  for(let i=0;i<420;i++){
   const x=rand()*w,y=370+rand()*115;
   c.fillStyle='#09131d';c.beginPath();c.moveTo(x,y);c.lineTo(x-15,512);c.lineTo(x+15,512);c.fill()
  }
 }));
 foreground.map.wrapS=T.RepeatWrapping;foreground.transparent=true;foreground.depthWrite=false;
 panel(express,foreground,0,1.94,5.25,11,4.2).rotation.y=Math.PI;
 for(let j=-5;j<=5;j++)box(cruise,trim,j*.96,.53,4.91,.039,1.04,.04);
 for(const y of [.42,.65,.88,1.05])box(cruise,y>1?oak:trim,0,y,4.91,10,y>1?.061:.014,.048);
 // A brass ship's helm alongside the crest.
 const helm=group(cruise,-3.78,1.54,1.74);helm.rotation.y=Math.PI/2;
 for(const r of [.13,.48,.51])mesh(helm,new T.TorusGeometry(r,.024,10,64),gold,0,0,0,1,1,1);
 for(let i=0;i<10;i++){
  const spoke=group(helm);spoke.rotation.z=i*Math.PI/5;
  mesh(spoke,tube,oak,0,.32,0,.026,.64,.026);
  orb(spoke,patina,0,.58,0,.037,.089,.037)
 }
 orb(helm,gold,0,0,0,.13,.13,.045);
 const clock=group(express,-3.84,1.82,1.88);clock.rotation.y=Math.PI/2;
 const dial=flatMap(paintMap(512,512,(c,w,h)=>{
  c.translate(256,256);c.fillStyle='#ffe2a1';c.beginPath();c.arc(0,0,253,0,7);c.fill();
  c.fillStyle='#24190e';c.font='36px Georgia';c.textAlign='center';
  for(let i=1;i<=60;i++){c.rotate(Math.PI/30);c.fillRect(-2,-240,4,i%5?10:21);if(i%5===0)c.fillText(i/5,0,-177)}
  c.font='18px Georgia';c.fillText('K U R O',0,-93);
  c.rotate(-.8);c.fillRect(-8,-119,16,148);c.rotate(1.9);c.fillRect(-4,-168,8,184)
 }));dial.transparent=true;
 panel(clock,dial,0,0,0,.91,.91);
 mesh(clock,new T.TorusGeometry(.45,.036,10,64),gold,0,0,0,1,1,1);
}
function journeysAt(k){
 express.visible=k==='train';cruise.visible=k==='yacht';
 if(express.visible||cruise.visible){
  windowSky.material=express.visible?alpine:coast;
  droplets.visible=express.visible;
  wall.color.set(express.visible?0x3f1d20:0x173451);
  roomSun.color.set(express.visible?0x7dbaff:0xffae6c);
  roomLamp.color.set(express.visible?0xffbc79:0xffdfaf)
 }
}
function travel(t){
 if(express.visible){alpine.map.offset.x=t*.000012%1;foreground.map.offset.x=t*.000125%1}
 if(cruise.visible){coast.map.offset.x=Math.sin(t*.00011)*.03;windowSky.position.y=1.93+Math.sin(t*.0011)*.025}
 else windowSky.position.y=1.93
}
// Static interior trim. Built before the room's material batches and reflection probe.
function salonFinish(){
 // Keep the decorative weave independent of procedural scenery and character seeds.
 function brocade(c,w,h){
  c.fillStyle='#dedede';c.fillRect(0,0,w,h);
  c.lineWidth=1.6;
  for(let row=-2;row<=9;row++)for(let col=-1;col<=8;col++){
   c.save();c.translate(col*64+(row&1)*32,row*32);
   for(let j=1;j<=6;j++){
    c.strokeStyle=j===6?'#999':'#bcbcbc';
    c.beginPath();c.arc(0,0,j*7.54,-Math.PI*.75,-Math.PI*.25);c.stroke()
   }
   c.restore()
  }
  c.fillStyle='#ffffff32';for(let i=0;i<w;i+=3)c.fillRect(i,0,1,h);
 }
 wall.map=paintMap(512,256,brocade);
 wall.map.wrapS=wall.map.wrapT=T.RepeatWrapping;wall.map.repeat.set(5,4);
 wall.roughness=.88;
 // A woven border with mitred corners follows the original rug outline.
 const carpet=mat(0xffffff,0,.98);
 carpet.map=paintMap(1024,768,(c,w,h)=>{
  c.fillStyle='#0e302b';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=12)for(let x=(y%24)*.5;x<w;x+=12){
   c.fillStyle='#84734428';c.fillRect(x,y,2,2)
  }
  for(const d of [6,11,22,44,48,55]){
   c.strokeStyle=d===44?'#88673d':'#604c32';c.lineWidth=d===44?3:1.6;
   c.strokeRect(d,d,w-2*d,h-2*d)
  }
  c.translate(w/2,h/2);
  for(let i=0;i<4;i++){
   const a=i%2?h/2:w/2,b=i%2?w/2:h/2;
   for(let x=32-a;x<=a-32;x+=16){
    c.save();c.translate(x,32-b);c.rotate(Math.PI/4);c.strokeRect(-5,-5,10,10);c.restore()
   }
   c.save();c.translate(55-a,55-b);
   for(let j=0;j<10;j++){c.beginPath();c.arc(0,0,12+7*j,0,Math.PI/2);c.stroke()}
   c.restore();c.rotate(Math.PI/2)
  }
  for(let y=-384;y<384;y+=3){c.fillStyle='#00000022';c.fillRect(-512,y,1024,1)}
 });
 box(scene,carpet,0,.003,0,5.9,.005,4.59);
 // Brass-edged ceiling coffers. The observatory's glass sits below the plaster.
 const plaster=mat(0x261d19,.08,.84);
 plaster.map=wall.map;
 box(scene,plaster,0,3.54,0,9,.1,9);
 const opal=new T.MeshBasicMaterial({color:0xe6a45e});
 for(let i=0;i<4;i++){
  const g=group(scene);g.rotation.y=i*Math.PI/2;g.translateZ(-4.3);
  for(const [d,y,h,depth,m] of [
    [.137,3.347,.253,.28,oak],[.18,3.212,.042,.38,wood],
    [.19,3.181,.016,.41,patina],[.311,3.264,.062,.1,trim],
    [.344,3.303,.018,.058,opal],[.421,3.388,.105,.156,oak],
    [.499,3.346,.015,.033,gold],[.557,3.421,.104,.126,wood],
    [.652,3.473,.042,.081,patina],[1.44,3.392,.193,.19,oak],
    [1.44,3.298,.022,.218,trim],[1.44,3.28,.018,.16,wood],
    [1.62,3.472,.043,.033,trim]
  ]){
   // Mitre both ends so the neighbouring rails meet without overlapping faces.
   const rail=new T.BoxGeometry(8.6-2*d,h,depth),p=rail.attributes.position;
   for(let n=0;n<p.count;n++)p.setX(n,p.getX(n)-Math.sign(p.getX(n))*p.getZ(n));
   rail.computeVertexNormals();
   mesh(g,rail,m,0,y,d,1,1,1)
  }
  for(let j=-2;j<=2;j++){
   const x=j*.93;
   box(g,oak,x,3.412,1,.08,.15,.78);
   box(g,trim,x,3.334,1,.038,.009,.73)
  }
  if(i===2){
   // Fanlights and tied curtain cords.
   for(let j=-2;j<=2;j++){
    const x=j*1.72;
    for(const r of [.151,.704])mesh(g,new T.TorusGeometry(r,.012,5,28,Math.PI),patina,x,2.47,.085,1,1,1);
    for(let n=-3;n<=3;n++){
     const a=n*Math.PI/8;
     box(g,trim,x+.426*Math.sin(a),2.47+.426*Math.cos(a),.084,.014,.55,.018).rotation.z=-a
    }
    box(g,patina,x,2.47,.095,.105,.105,.022).rotation.z=Math.PI/4;
    box(g,oak,x,.232,.119,1.71,.05,.22)
   }
   for(const x of [-2.58,-.86,.86,2.58]){
    for(const s of [-1,1]){
     box(g,patina,x+s*.026,.968,.355,.009,.32,.011);
     mesh(g,new T.CylinderGeometry(.012,.036,.109,8),trim,x+s*.026,.773,.355,1,1,1)
    }
   }
  }else if(i===0){
   for(const x of [-2.32,0,2.32]){
    for(const s of [-1,1]){
     const a=x+s*.51;
     for(const sign of [-1,1]){
      box(g,trim,a+sign*.423,.388,.545,.012,.51,.017);
      box(g,trim,a,.388+sign*.255,.545,.858,.011,.017)
     }
     box(g,wood,a,.388,.55,.112,.112,.021).rotation.z=Math.PI/4;
     box(g,patina,a,.388,.563,.069,.069,.012).rotation.z=Math.PI/4
    }
    box(g,wood,x,3.182,.43,2.22,.087,.33);
    box(g,patina,x,3.132,.55,2.18,.013,.081)
   }
  }else{
   // Long walnut base panels and stepped Deco surrounds behind each lamp.
   for(const s of [-1,1])for(const bay of [2.26,3.61]){
    const x=s*bay;
    for(const side of [-1,1]){
     box(g,wood,x+side*.411,.41,.074,.038,.48,.038);
     box(g,wood,x,.41+side*.241,.074,.861,.035,.038);
     for(let j=0;j<3;j++){
      const dx=.274+j*.064,dy=.76+j*.088;
      box(g,trim,x+side*dx,1.88,.038,.009,2*dy,.015);
      for(const end of [-1,1])box(g,patina,x+side*dx/2,1.88+end*(dy+dx/2),.038,dx*Math.SQRT2,.009,.012).rotation.z=-side*end*Math.PI/4;
     }
    }
   }
  }
 }
 salonPendant(opal)
}

function salonPendant(opal){
 const tau=2*Math.PI;
 function bezel(r,y,t,m,stretch=1){
  mesh(scene,new T.TorusGeometry(r,t,5,r>1?80:56),m,0,y,0,stretch,1,1).rotation.x=Math.PI/2
 }
 // Ceiling rose, radial ribs and inset perimeter.
 for(const r of [.49,.58,2.41,2.48])bezel(r,3.456,.016,trim);
 for(let i=0;i<32;i++){
  const a=i*tau/32;
  box(scene,i%4?wood:patina,1.49*Math.sin(a),3.466,1.49*Math.cos(a),i%4?.027:.05,.036,1.83).rotation.y=a
 }
 mesh(scene,tube,oak,0,3.237,0,.353,.108,.353);
 bezel(.34,3.185,.018,gold);bezel(.254,3.184,.009,opal);
 for(const [r,y,count] of [[.79,2.49,48],[.54,2.355,32]]){
  const stretch=1.57;
  for(const sign of [-1,1]){
   const x=sign*r*stretch;
   box(scene,patina,x,(3.49+y+.07)/2,0,.014,3.49-y-.07,.014);
   for(const h of [3.195,y+.123])box(scene,gold,x,h,0,.044,.089,.044)
  }
  for(const dy of [-.076,.076]){
   bezel(r,y+dy,.023,gold,stretch);
   bezel(r,y+dy*.69,.009,trim,stretch)
  }
  for(let j=0;j<count;j++){
   const a=tau*j/count,x=r*stretch*Math.cos(a),z=r*Math.sin(a);
   const length=Math.hypot(stretch*Math.sin(a),Math.cos(a))*tau*r/count;
   const bulb=group(scene,x,y,z);bulb.rotation.y=Math.atan2(Math.cos(a),stretch*Math.sin(a));
   box(bulb,j%4?light:opal,0,0,0,length*.96,.137,.041);
   box(bulb,trim,0,0,.027,.009,.148,.012);
   if(j%4===0)box(bulb,gold,0,0,.036,.042,.042,.012).rotation.z=Math.PI/4
  }
 }
}
function salonSeal(g){
 // A recessed enamel seal behind the original monogram.
 mesh(g,tube,dark,0,1.984,.061,.477,.03,.477).rotation.x=Math.PI/2;
 mesh(g,new T.TorusGeometry(.459,.009,6,64),gold,0,1.984,.078,1,1,1);
 for(let j=-10;j<=10;j++){
  const a=j*Math.PI/22,r=j%2?.696:.746;
  box(g,j%2?trim:patina,(r+.59)/2*Math.sin(a),1.984+(r+.59)/2*Math.cos(a),.067,.009,r-.59,.009).rotation.z=-a
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(.62+.103*j);
   box(g,trim,x,1.52,.07,.009,1.13,.013);
   box(g,patina,x,2.105,.07,.043,.043,.014).rotation.z=Math.PI/4
  }
 }
}

// Empty Patreon mounts. Set this to a local square QR asset including its quiet zone when published.
const patreonInsertURL='';
let mantelFrame;
function installPatreonFrames(){
 // Sweep a stepped profile around four mitred corners. One shared mesh per wall.
 const positions=[],colors=[];
 function face(a,b,c,d,hex){
  const color=new T.Color(hex);
  for(const p of [a,b,c,a,c,d]){
   positions.push(...p);colors.push(color.r,color.g,color.b)
  }
 }
 const profile=[
  [.224,0], [.224,.012,0x382317], [.218,.019,0xa46d33],
  [.214,.019,0xf1cc86], [.210,.014,0x95602d],
  [.201,.014,0x271c16], [.197,.018,0xc89650],
  [.194,.018,0xffdc98], [.190,.010,0x835025],
  [.190,.006,0x291e13]
 ];
 const square=(r,z)=>[[-r,-r,z],[r,-r,z],[r,r,z],[-r,r,z]];
 for(let i=1;i<profile.length;i++){
  const outer=square(...profile[i-1]),inner=square(...profile[i]);
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   face(outer[j],outer[k],inner[k],inner[j],profile[i][2])
  }
 }
 face(...square(.190,.006),0x10201e);
 for(const x of [-.205,.205])for(const y of [-.205,.205]){
  face([x,y-.009,.020],[x+.009,y,.020],[x,y+.009,.020],[x-.009,y,.020],0xffda94)
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 shape.computeVertexNormals();
 const brass=mat(0xffffff,.53,.36);brass.vertexColors=true;
 const insert=patreonInsertURL?flatMap(load(patreonInsertURL)):null;
 // Cabinet top .875, lowest crest tick 1.4165. Centre the frame in that gap.
 for(const side of [-1,1]){
  const mount=group(scene,side*(4.3-.036),1.14575,0);
  mount.name='Patreon frame';
  mount.rotation.y=-side*Math.PI/2;
  mount.add(new T.Mesh(shape,brass));
  if(insert)panel(mount,insert,0,0,.007,.379,.379);
  if(side<0)mantelFrame=mount
 }
}
// Environment layers are built once. Switching rooms keeps the same renderer and seats.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let night,hearth,hearthLight,flameMat,roomLamp,roof,roomSun,roomAmbient,currentVenue,roomSky,curtain,windowSky,starsWall;
const torchNoise=paintMap(256,256,(c,w,h)=>{
 for(let i=0;i<1900;i++)haze(c,rand()*w,rand()*h,2+rand()*12,rand()*34,'#ffb55533')
});
function decorate(){
 installPatreonFrames();
 night=group(scene);hearth=group(scene);
 const sky=paintMap(2048,1024,(ctx,w,h)=>{
  const background=ctx.createLinearGradient(0,0,0,h);
  background.addColorStop(0,'#030616');background.addColorStop(.64,'#111f37');background.addColorStop(1,'#365067');
  ctx.fillStyle=background;ctx.fillRect(0,0,w,h);
  for(let i=0;i<4000;i++){
   const x=rand()*w,y=h*.7-x*.22+(rand()-.5)*rand()*500;
   ctx.fillStyle=rand()<.5?'#b497eb05':'#2f86bf07';
   ctx.beginPath();ctx.arc(x,y,rand()*53,0,7);ctx.fill()
  }
  for(let i=0;i<3800;i++){
   const x=rand()*w,y=rand()*h,b=rand()**6;
   ctx.fillStyle='rgba(232,239,255,'+(.35+b*.65)+')';ctx.fillRect(x,y,.9+2*b,.9+2*b);
   if(b>.74)haze(ctx,x,y,9,9,'#a8c0ff7c')
  }
  haze(ctx,1470,364,230,230,'#b3d3f355');
  ctx.fillStyle='#fffae5';ctx.beginPath();ctx.arc(1470,364,72,0,7);ctx.fill();
  for(let j=0;j<800;j++){
   const a=rand()*6.28,r=rand()*62;ctx.fillStyle='#3144640c';ctx.beginPath();ctx.arc(1470+Math.cos(a)*r,364+Math.sin(a)*r,rand()*9,0,7);ctx.fill()
  }
 });
 starsWall=flatMap(sky);
 const roofSky=sky.clone();roofSky.repeat.set(.62,.95);roofSky.needsUpdate=true;
 const dome=panel(night,flatMap(roofSky),0,3.257,0,8.48,8.48);dome.rotation.x=Math.PI/2;
 for(let j=0;j<4;j++){
  const r=mesh(night,new T.TorusGeometry(.92+j*.93,.017,5,96),trim,0,3.24,0,1,1,1);r.rotation.x=Math.PI/2
 }
 for(let a=0;a<8;a++)box(night,trim,0,3.237,0,.026,.03,8.55).rotation.y=Math.PI*a/8;
 const planet=group(night,-3.04,1.44,2.38);
 mesh(planet,tube,black,0,-.96,0,.11,1.13,.11);
 orb(planet,gold,0,0,0,.115,.115,.115);
 for(let j=0;j<5;j++)mesh(planet,new T.TorusGeometry(.35+j*.055,.012,6,56),gold,0,0,0,1,1,1).rotation.set(.4+j*.44,j*.84,j*.35);
 const fireplace=group(hearth,-3.52,0,0);fireplace.rotation.y=Math.PI/2;
 const stone=mat(0x191410,.1,.48);
 box(fireplace,stone,0,.56,0,3.64,1.12,.64);
 box(fireplace,voidMat,0,.54,.331,2.48,.78,.02);
 for(const side of [-1,1]){
  box(fireplace,oak,side*1.52,.62,.268,.49,1.18,.32);
  for(let j=-4;j<=4;j++)box(fireplace,trim,side*1.52+j*.049,.59,.444,.012,1.06,.032);
  box(fireplace,patina,side*1.25,.57,.36,.045,.85,.047)
 }
 box(fireplace,oak,0,1.17,.08,3.88,.125,.86);
 box(fireplace,trim,0,1.101,.073,3.84,.022,.86);
 box(fireplace,stone,0,.1,.23,3.78,.2,.91);
 box(fireplace,patina,0,.953,.366,2.54,.034,.041);
 for(let j=0;j<10;j++)box(fireplace,wood,(j-4.5)*.212,.234,.412,.268,.084,.144).rotation.z=(rand()-.5)*.7;
 flameMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},cloud:{value:torchNoise}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float t;uniform sampler2D cloud;
 void main(){
  vec2 p=v*vec2(4.,.8);p.x+=.048*sin(13.*v.y+t*2.+v.x*19.);
  float a=texture2D(cloud,fract(p-vec2(0.,t*.38))).a;
  float b=texture2D(cloud,fract(p*1.7-vec2(.1,t*.74))).a;
  float h=(a*.78+b*.56)*(.85+.19*sin(v.x*40.+t))+ .12;
  float q=clamp((h-v.y)*2.1,0.,1.)*smoothstep(0.,.11,v.x)*smoothstep(0.,.11,1.-v.x);
  gl_FragColor=vec4(1.,.14+q*q*.71,.04+pow(q,5.)*.4,q);
 }`});
 panel(fireplace,flameMat,0,.568,.36,2.44,.71);
 hearthLight=new T.PointLight(0xff7624,0,5,2);hearthLight.position.set(-2.87,.63,0);scene.add(hearthLight);
 for(const a of [-1,1])for(let j=0;j<3;j++){
  const x=(1.61-j*.21)*a,h=.19+j*.11;
  mesh(fireplace,tube,ivory,x,1.23+h/2,.12,.05,h,.05);
  orb(fireplace,light,x,1.26+h,.12,.014,.036,.014)
 }
 // Baked contact and light-falloff layers at the baseboards, upholstery and ceiling.
 const vignette=flatMap(paintMap(512,512,(c,w,h)=>{
  const gr=c.createRadialGradient(256,256,80,256,256,343);
  gr.addColorStop(0,'#00000000');gr.addColorStop(1,'#000000b5');c.fillStyle=gr;c.fillRect(0,0,w,h)
 }));
 vignette.transparent=true;vignette.depthWrite=false;
 panel(scene,vignette,0,.009,0,8.56,8.56).rotation.x=-Math.PI/2;
 for(const [x,z] of loc)shadow(x,z,.72,.72,.016);
 for(const i of [1,3]){
  const side=group(scene);side.rotation.y=i*Math.PI/2;side.translateZ(-4.3);
  for(const x of [-3.61,-2.26,2.26,3.61]){
   const cone=flatMap(paintMap(128,512,(c,w,h)=>{
    haze(c,w/2,h*.2,57,137,'#e9984740');haze(c,w/2,h*.8,57,137,'#e9984740')
   }));cone.transparent=true;cone.depthWrite=false;cone.blending=T.AdditiveBlending;
   panel(side,cone,x,1.87,.10,1.16,2.38)
  }
 }
}
function venue(k){
 if(currentVenue===k)return;currentVenue=k;
 night.visible=k==='stars';hearth.visible=k==='ember';
 mantelFrame.visible=!hearth.visible;
 windowSky.material=night.visible?starsWall:skyline;
 droplets.visible=!night.visible;
 silk.color.set(night.visible?0x8dbbfa:hearth.visible?0xffbe6a:0xffffff);
 wall.color.set(night.visible?0x162f52:hearth.visible?0x421f1a:0x10413a);
 roomLamp.color.set(night.visible?0xc7ddff:hearth.visible?0xffbb75:0xffdfb8);
 roomSun.color.set(night.visible?0x789fff:hearth.visible?0xffb06a:0xbfdfff);
 roomAmbient.intensity=night.visible?.33:.46;
 hearthLight.intensity=hearth.visible?5:0;journeysAt(k);
 draw()
}
let props,die,pack,dieRolled=0,lastRoll='';
function gamePieces(){
 props=group(scene);pack=group(props);die=group(props);
 const ivoryDie=mat(0xf6e8cd,.02,.3);
 box(die,ivoryDie,0,0,0,.096,.096,.096);
 const pips=[[],[[0,0]],[[-1,1],[1,-1]],[[-1,1],[0,0],[1,-1]],[[-1,1],[1,-1],[-1,-1],[1,1]]];
 pips.push([...pips[4],[0,0]],[...pips[4],[-1,0],[1,0]]);
 for(const [n,rx,rz] of [[1,0,0],[6,Math.PI,0],[2,Math.PI/2,0],[5,-Math.PI/2,0],[3,0,Math.PI/2],[4,0,-Math.PI/2]]){
  const face=group(die);face.rotation.set(rx,0,rz);
  for(const [x,z] of pips[n])orb(face,voidMat,x*.026,.048,z*.026,.007,.0011,.007)
 }
 die.position.set(0,.813,0);
 for(const side of [-1,1]){
  const stack=group(pack,side*.117,.779,0);stack.rotation.y=side*.128;
  box(stack,side===1?ivory:dark,0,0,0,.183,.034,.126);
  for(let j=0;j<6;j++)box(stack,trim,0,-.014+j*.005,0,.184,.00065,.127);
  for(const a of [-1,1]){
   box(stack,gold,a*.082,.0175,0,.0014,.001,.108);
   box(stack,gold,0,.0175,a*.054,.166,.001,.0014)
  }
  const stamp=panel(stack,new T.MeshBasicMaterial({map:load('mark.svg'),transparent:true}),0,.0185,0,.062,.066);stamp.rotation.set(-Math.PI/2,0,Math.PI/2)
 }
}
function placePieces(){
 pack.visible=s?.game==='cards';die.visible=s?.game==='dice';
 if(die.visible){
  const d=s.table,stamp=[s.code,s.match,d?.rolls].join();
  if(lastRoll!==stamp){lastRoll=stamp;dieRolled=d?.rolls?performance.now():-1000}
 }
}
const spins=[[0,0],[0,0],[-1,0],[0,-1],[0,1],[1,0],[2,0]];
function animatePieces(time){
 if(!die.visible)return;
 const [a,b]=spins[s.table?.die||1],t=reduced.matches||ecoMode?1:Math.min(1,(time-dieRolled)/540);
 die.position.y=.206+Math.sin(t*Math.PI)*.081;die.position.z=.036;
 // The die sits on a vertical dial. Its result faces the player.
 die.rotation.set(a*Math.PI/2+2*Math.PI*t,.12,b*Math.PI/2+4*Math.PI*t,'YXZ');
 die.rotateOnWorldAxis(new T.Vector3(1,0,0),Math.PI/2-.055);
 if(t<1)draw()
}
let seatPoses=new Map();
window.seatPose=()=>{
 if(!s||seat<0||isDressing())return null;
 const turn=yaw-focusYaw;
 // A smooth periodic response returns to neutral when looking directly backward.
 return [Math.round(55*Math.sin(turn)),Math.round(T.MathUtils.clamp((-pitch-.16)*42,-20,25))]
};
window.receivePoses=peers=>{
 seatPoses=new Map(peers.filter(p=>p.pose).map(p=>[p.id,p.pose]));
 draw()
};
let portrait=null,portraitYaw=0,portraitKey='',lastPage='',lastTick=0;
const talking=()=>window.klVoice||new Map();
function replaceLook(i,look){
 const old=people[i],id=JSON.stringify(look);
 if(old.userData.id===id)return old;
 const g=avatar(i,look);g.userData.id=id;
 g.position.copy(old.position);g.rotation.copy(old.rotation);
 release(old);people[i]=g;return g
}
function release(g){
 g.removeFromParent();g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
 for(const m of g.userData.custom)m.dispose()
}
function stylePortrait(){
 const look=previewLook||profile.look,id=JSON.stringify(look);
 if(!portrait||portraitKey!==id){
  if(portrait)release(portrait);
  portrait=avatar(0,look);
  portrait.position.set(0,0,-2.36);
  portraitKey=id
 }
 portrait.rotation.y=portraitYaw;portrait.visible=true
}
let answerAt=-Infinity,answerTag='';
function moveScene(){
 const time=performance.now(),seconds=time*.001;
 const delta=Math.min(.13,(time-lastTick)*.001);lastTick=time;
 if(!s||isDressing()){
  if(isDressing()){
   camera.position.set(0,1.123,-1.34);camera.lookAt(0,1.095,-2.36);
   portrait.rotation.y=portraitYaw
  }else{
   const drift=(reduced.matches||ecoMode)?0:Math.sin(seconds*.115);
   const main=page==='main';
   camera.position.set(2.94+drift*.12,main?1.50:1.28,main?-.49+drift*.29:.03);
   camera.lookAt(-.62,1.14,main&&innerWidth>980?.94:0)
  }
 }
 animatePieces(time);
 if(reduced.matches||ecoMode){
  for(const g of people){
   if(!g.visible)continue;
   const pose=seatPoses.get(g.userData.member);
   g.userData.head.rotation.y=pose?pose[0]*Math.PI/180:g.userData.neutral;
   g.userData.head.rotation.x=pose?pose[1]*Math.PI/180:0
  }
  return
 }
 let speaker=-1,strongest=0;
 for(const [id,v] of talking()){
  if(time-v.at<600&&v.level>strongest){speaker=id;strongest=v.level}
 }
 if(s?.phase==='answer'&&answerTag!==s.code+'-'+s.match+'-'+s.ballot){
  answerTag=s.code+'-'+s.match+'-'+s.ballot;answerAt=time
 }
 const active=people.find(g=>g.visible&&g.userData.member===speaker);
 for(const [i,g] of people.entries()){
  if(!g.visible)continue;
  const {head:face,pivot}=g.userData;
  if(g.userData.reachLean){pivot.rotation.x-=g.userData.reachLean;g.userData.reachLean=0}
  const breath=Math.sin(seconds*(1.25+i*.065)+2.4*i);
  const attention=active===g||s?.turn===g.userData.member&&s?.phase==='turn';
  pivot.scale.y=1+.004*breath;
  pivot.rotation.x+=((attention?.058:.008+.016*Math.sin(i*3.86))+.006*breath-pivot.rotation.x)*Math.min(1,delta*2.7);
  pivot.rotation.z=.014*Math.sin(i*2.66+1.1)+.004*breath;
  face.rotation.z=.019*Math.sin(seconds*.56+i*1.7)-pivot.rotation.z*.4;
  const focus=s&&['turn','vote','answer','roll','judge'].includes(s.phase)?s.turn:-1;
  const target=active||((speaker>=0&&speaker===s?.me)?camera:focus===s?.me?camera:people.find(o=>o.visible&&o.userData.member===focus));
  const pose=seatPoses.get(g.userData.member);
  let bearing=g.userData.neutral;
  if(target&&target!==g){
   const f=g.worldToLocal(target.position.clone());
   bearing=T.MathUtils.clamp(Math.atan2(f.x,f.z),-.62,.62)
  }
  if(pose)bearing=pose[0]*Math.PI/180;
  pivot.rotation.y+=(bearing*.14-pivot.rotation.y)*Math.min(1,delta*2);
  bearing-=pivot.rotation.y;
  const j=(time-answerAt-i*52)/1050;
  const gesture=s?.phase==='answer'&&g.userData.member!==s.turn&&j>0&&j<1?.135*Math.sin(j*Math.PI*4)*Math.sin(j*Math.PI):0;
  if(gesture&&!s.history.at(-1)?.yes)bearing+=gesture*1.7;
  face.rotation.y+=((bearing+Math.sin(seconds*.74+i)*.033)-face.rotation.y)*Math.min(1,delta*3.9);
  face.rotation.x=-pivot.rotation.x*.74+.022*Math.sin(seconds*1.6+i)+((speaker>=0&&g===active)?.054*Math.sin(seconds*8):0);
  if(gesture&&s.history.at(-1)?.yes)face.rotation.x+=gesture;
  face.rotation.y=T.MathUtils.clamp(face.rotation.y,-.96,.96);
  g.userData.nod=((g.userData.nod||0)+((pose?pose[1]*Math.PI/180:0)-(g.userData.nod||0))*Math.min(1,delta*4));
  face.rotation.x=T.MathUtils.clamp(face.rotation.x+g.userData.nod,-.37,.46);
  face.position.y=1.217+.0026*Math.sin(seconds*1.62+i);
  cards[i].classList.toggle('speaks',speaker>=0&&g===active)
 }
 if(portrait?.visible){
  portrait.userData.pivot.scale.y=1+.004*Math.sin(seconds*1.52);
  portrait.userData.head.rotation.y=.065*Math.sin(seconds*.67);
  portrait.userData.head.rotation.x=.026*Math.sin(seconds*.92)
 }
}
function setMode(){
 document.body.dataset.page=s?'room':page;
 if(lastPage!==page){
  if(!s)document.body.classList.remove('wide');
  if(!isDressing())portraitYaw=0;
  lastPage=page;
  if(innerWidth>980||!s)window.scrollTo(0,0)
 }
 if(portrait)portrait.visible=false;
 if(isDressing())stylePortrait();else portraitYaw=0;
 venue(s?.venue||'penthouse');placePieces();
 resize()
}
// Gold leaf, engraved borders and radial brushing, drawn at texture resolution.
function lettering(c,w,h,title,yes){
 c.translate(w/2,h/2);
 const button=yes!==undefined;
 const leaf=c.createLinearGradient(-130,-125,110,170);
 ['#b98847','#fff3c9','#dfb373','#ffe8b0','#a8713b'].forEach((v,i)=>leaf.addColorStop(i/4,v));
 const glaze=c.createRadialGradient(-56,-146,0,0,0,button?278:525);
 const colors=!button?['#172d2b','#0c1a1b','#050909']:yes?['#24594b','#093b31','#041717']:['#793531','#46161b','#1b090c'];
 colors.forEach((v,i)=>glaze.addColorStop(i*.5,v));
 c.fillStyle=glaze;c.fillRect(-w/2,-h/2,w,h);
 c.strokeStyle=leaf;c.fillStyle=leaf;c.lineWidth=2;
 function line(a,b,x,y){
  c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
 }
 function diamond(x,y,r){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 if(button){
  for(const r of [237,227,207]){
   c.lineWidth=r===227?4:1.75;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  for(let j=0;j<96;j++){
   c.rotate(Math.PI/48);c.lineWidth=j%4?1:3;line(0,211,0,j%4?215:223)
  }
  for(let i=0;i<2;i++){
   c.rotate(Math.PI);diamond(0,129,8);diamond(0,157,3);
   for(const a of [-1,1]){
    c.lineWidth=2.8;line(a*22,129,a*76,129);line(a*76,129,a*108,97);
    c.lineWidth=1.5;line(a*15,142,a*72,142)
   }
  }
  c.lineWidth=3;line(-91,79,91,79);c.lineWidth=1;line(-68,87,68,87)
 }else{
  for(const d of [-1,1]){
   c.lineWidth=2;line(-492,d*77,492,d*77);line(-481,d*69,481,d*69);
   diamond(d*462,0,10);diamond(d*433,0,4)
  }
 }
 c.textAlign='center';c.textBaseline='middle';
 c.font=button?'600 133px Georgia':'normal 108px Georgia';
 const name=title.toLocaleUpperCase(lang);
 c.letterSpacing=button?'6px':'8px';
 c.shadowColor='#030404';c.shadowBlur=6;c.shadowOffsetY=6;
 c.fillText(name,0,button?4:6,button?337:797);
}
function dialArt(c,w,h){
 c.translate(w/2,h/2);
 const g=c.createRadialGradient(0,0,10,0,0,w/2);
 g.addColorStop(0,'#1d3b34');g.addColorStop(1,'#050d11');c.fillStyle=g;c.fillRect(-256,-256,512,512);
 for(let i=0;i<72;i++){
  c.rotate(Math.PI/36);c.fillStyle=i%3?'#ae84542b':'#d6a86c66';c.fillRect(-1,138,2,81);
  c.fillStyle='#ffda8b';c.fillRect(-1.5,226,3,i%3?5:13)
 }
}
function makeTray(){
 const rail=group(console3D);rail.rotation.x=-Math.PI/2;
 for(const [z,w,h,d,m] of [[0,.515,.251,.008,ink],[.009,.511,.247,.004,burnished],[.014,.504,.24,.006,ink]]){
  plaque(rail,m,w,h,d,h*.46).position.z=z
 }
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const w=.026+i*.016;box(rail,burnished,0,s*(.064+i*.016),.021,w,.002,.001)
 }
 box(rail,gold,0,0,.022,.013,.013,.004).rotation.z=Math.PI/4;
}
// Everything on the near rail is local to this seat. No vote is inferred from
// another avatar or exposed to peers before the room resolves the question.
const ease01=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
const ballotKey=()=>s?.game==='who'&&s.phase==='vote'&&s.me!==s.turn&&s.ids.includes(s.me)?
 [s.code,s.match,s.round,s.ballot,s.me].join('/'):null;
let console3D,showcase,inscription,stand,hand,reticle,aim,pressed,down,ballotId=null,oldView,focusMove,lastBadge='',languageOfKeys='',rise=0,lastTime=0;
const keys3D=[],ray=new T.Raycaster(),ink=mat(0x09151a,.24,.31),burnished=mat(0xca944a,.82,.29);
function ringAt(parent,x,y,z,r,thickness,m){
 const o=mesh(parent,new T.TorusGeometry(r,thickness,8,64),m,x,y,z,1,1,1);o.rotation.x=-Math.PI/2;return o
}
function plaque(parent,m,w,h,d,r){
 const path=new T.Shape(),a=w/2,b=h/2;
 path.moveTo(-a+r,-b);path.lineTo(a-r,-b);path.quadraticCurveTo(a,-b,a,-b+r);
 path.lineTo(a,b-r);path.quadraticCurveTo(a,b,a-r,b);
 path.lineTo(-a+r,b);path.quadraticCurveTo(-a,b,-a,b-r);
 path.lineTo(-a,-b+r);path.quadraticCurveTo(-a,-b,-a+r,-b);
 return mesh(parent,new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.0018,bevelSize:.0018,bevelSegments:3,curveSegments:6}),m,0,0,0,1,1,1)
}
function paintedFace(material,w,h,painter){
 const tex=paintMap(w,h,painter);material.map?.dispose();material.map=tex;material.needsUpdate=true
}
function makeKey(yes){
 const base=group(console3D,yes?-.132:.132,0,0);
 mesh(base,tube,ink,0,.022,0,.119,.044,.119);
 ringAt(base,0,.009,0,.116,.004,burnished);
 const shell=group(base,0,.046,0);shell.rotation.x=.22;
 mesh(shell,tube,burnished,0,0,0,.116,.039,.116);
 mesh(shell,tube,ink,0,.018,0,.108,.009,.108);
 ringAt(shell,0,.021,0,.111,.004,gold);
 const glow=new T.MeshBasicMaterial({color:0xffcf82,toneMapped:false});
 ringAt(shell,0,.024,0,.101,.0019,glow);
 const cap=group(shell,0,.033,0),enamel=mat(yes?0x0d352b:0x4a1617,.24,.21);
 mesh(cap,tube,enamel,0,0,0,.095,.03,.095);
 ringAt(cap,0,.013,0,.091,.004,burnished);
 const face=new T.MeshBasicMaterial({toneMapped:false});
 const disk=mesh(cap,new T.CircleGeometry(.09,64),face,0,.016,0,1,1,1);disk.rotation.x=-Math.PI/2;
 const hit=mesh(shell,tube,new T.MeshBasicMaterial({visible:false}),0,.031,0,.118,.043,.118);
 keys3D.push({yes,cap,glow,face,hit,shell})
}
function makeShowcase(){
 showcase=group(scene,0,.762,0);
 for(const [y,r,d,m] of [[.006,.232,.012,ink],[.014,.226,.005,burnished],[.021,.218,.01,ink]])mesh(showcase,tube,m,0,y,0,r,d,r);
 ringAt(showcase,0,.027,0,.206,.002,gold);
 stand=group(showcase,0,.081,.101);stand.rotation.x=-.24;
 plaque(stand,burnished,.47,.105,.017,.014);
 plaque(stand,ink,.458,.095,.009,.011).position.z=.017;
 inscription=new T.MeshBasicMaterial({toneMapped:false});panel(stand,inscription,0,0,.0285,.445,.085);
 const arch=group(showcase,0,.168,-.032);
 const dial=mesh(arch,tube,burnished,0,0,-.038,.125,.023,.125);dial.rotation.x=Math.PI/2;
 mesh(arch,new T.CircleGeometry(.12,80),flatMap(paintMap(512,512,dialArt)),0,0,-.025,1,1,1);
 for(const r of [.107,.122])mesh(arch,new T.TorusGeometry(r,r>.12?.004:.0018,8,72),gold,0,0,-.022,1,1,1);
 for(const sign of [-1,1])for(let j=0;j<4;j++){
  const h=.163-j*.025,x=sign*(.116+j*.022);
  box(arch,ink,x,h/2-.14,-.024,.022,h,.046);
  box(arch,burnished,x,h/2-.14,.001,.004,h,.003);
  box(arch,gold,x,h-.14,-.024,.022,.003,.047)
 }
 const mystery=group(arch);
 mystery.position.y=.008;
 const relief=mat(0xffcd6e,.68,.26);relief.emissive.set(0x513009);
 const path=new T.CatmullRomCurve3([[ -.035,.048,0],[-.029,.065,0],[0,.074,0],[.03,.061,0],[.033,.04,0],[.006,.018,0],[0,.002,0]].map(vec));
 mesh(mystery,new T.TubeGeometry(path,40,.009,10,false),relief,0,0,0,1,1,1);
 orb(mystery,relief,-.035,.048,0,.009,.009,.009);orb(mystery,relief,0,-.021,0,.012,.012,.012);
 const cardsFan=group(arch);
 for(const j of [-1,1,0]){
  const page=group(cardsFan,j*.035,.024,j===0?.016:0);page.rotation.z=-j*.38;
  plaque(page,burnished,.064,.094,.004,.006);
  plaque(page,j===0?ivory:ink,.059,.089,.002,.004).position.z=.005;
  box(page,j===0?wood:gold,0,0,.009,.022,.022,.002).rotation.z=.785
 }
 showcase.userData={arch,mystery,cardsFan};
 showcase.add(die,pack);
 pack.scale.setScalar(.54);pack.position.set(0,-.381,.152);
}
function refreshShowcase(){
 const game=s?.game;
 showcase.visible=!!s&&!isDressing()&&game!=='social'&&game!=='cards';
 if(!showcase.visible)return;
 showcase.rotation.y=focusYaw;
 const {mystery,cardsFan}=showcase.userData;
 mystery.visible=game==='who';cardsFan.visible=game==='cards';
 const title=trGame(game);
 if(title!==lastBadge){
  lastBadge=title;paintedFace(inscription,1024,176,(c,w,h)=>lettering(c,w,h,title))
 }
}
function initTablePlay(){
 makeShowcase();
 console3D=group(scene);console3D.visible=false;
 makeTray();for(const yes of [true,false])makeKey(yes);
 hand=makeGlove();hand.visible=false;
 reticle=document.createElement('span');reticle.id='aimDot';reticle.hidden=true;world.append(reticle);
 canvas.addEventListener('pointermove',pointerAim);
 canvas.addEventListener('pointerleave',()=>{aim=null;draw()});
 canvas.addEventListener('pointercancel',()=>{down=aim=null;draw()});
 canvas.addEventListener('pointerdown',e=>{
  if(!locked()&&e.isPrimary&&e.button===0){pointerAim(e);down={x:e.clientX,y:e.clientY,id:ballotId,target:aim&&pickKey(aim)}}
 });
 canvas.addEventListener('pointerup',e=>{
  if(!e.isPrimary||e.button!==0)return;
  pointerAim(e);const start=down;down=null;
  if(start?.target&&start.id===ballotId&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<7&&pickKey(aim)===start.target)pressKey(start.target);
  if(e.pointerType==='touch')aim=null
 });
 window.tableVote=yes=>{
  if(!ballotId||ballotKey()!==ballotId||!ready||!document.body.classList.contains('immersive'))return false;
  if(!pressed){pressKey(keys3D[yes?0:1])}
  return true
 }
}
function pointerAim(e){
 if(!ballotId||!e.isPrimary)return;
 if(locked()){aim=mid;return}
 const b=canvas.getBoundingClientRect();aim={x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};draw()
}
function pickKey(pt){
 if(!ballotId||!pt||rise<.82||pressed)return;
 ray.setFromCamera({x:2*pt.x-1,y:1-2*pt.y},camera);
 return keys3D.find(k=>ray.intersectObject(k.hit,false).length)
}
function pressKey(target){
 if(pressed||!ballotId||ballotKey()!==ballotId||s.myVote===target.yes)return;
 if(!reduced.matches)send({type:'reach',ballot:s.ballot,round:s.round});
 pressed={target,start:performance.now(),id:ballotId,submitted:false};
 draw()
}
function updateBallot(){
 refreshShowcase();
 const id=ballotKey();world.classList.toggle('answering',!!id);
 if(id&&languageOfKeys!==lang){
  languageOfKeys=lang;
  for(const k of keys3D)paintedFace(k.face,512,512,(c,w,h)=>lettering(c,w,h,tr(k.yes?'Yes':'No'),k.yes))
 }
 if(id!==ballotId){
  down=aim=null;
  if(id){
   oldView=null;
   pressed=null;rise=0;
   focusMove=null;
   console3D.rotation.y=focusYaw;
   const near=new T.Vector3(loc[seat][0],1.235,loc[seat][1]).add(new T.Vector3(0,0,seat%3?-.795:-.737).applyAxisAngle(new T.Vector3(0,1,0),focusYaw));
   console3D.position.set(near.x,.755,near.z);
   hand.userData.suit.color.set(catalog.coat[s.looks[s.me]?.coat||0][1]);
  }else if(!s||seat<0||oldView?.seat!==seat){
   pressed=oldView=focusMove=null;rise=0
  }
  ballotId=id
 }
 if(s?.phase==='vote'){
  const q=document.createElement('div');q.id='spokenQuestion';
  q.textContent=(s.ask.guess?tr('Am I')+' '+s.ask.text+'?':s.ask.text);info.append(q)
 }
 draw()
}
function makeGlove(remote=false){
 // The origin is the pad of the extended index finger. The hand is mirrored
 // for the left button so neither forearm crosses the other control.
 const hand=group(remote?scene:console3D),suit=remote?null:mat(0x152037,.03,.69),leather=mat(0x232226,.08,.42);
 hand.userData.suit=suit;
 function finger(joints){
  for(const [i,[x,y,z,r]] of joints.entries()){
   detail(hand,leather,x,y,z,r,r,r);
   if(i){const a=joints[i-1];span(hand,leather,a.slice(0,3),[x,y,z],a[3],r)}
  }
 }
 finger([[0,.011,0,.011],[0,.029,.019,.0116],[.002,.049,.043,.012],[.002,.058,.081,.013]]);
 for(let j=0;j<3;j++){
  const x=.023+j*.021,z=.079+j*.006,r=.012-j*.0007;
  finger([[x,.06-j*.004,z,r],[x+.002,.049,z-.023,r],[x+.005,.029,z-.018,r*.94],[x+.003,.024,z+.009,r*.86]])
 }
 detail(hand,leather,.031,.053,.114,.052,.03,.062);
 detail(hand,leather,.029,.049,.151,.044,.026,.043);
 finger([[.003,.045,.133,.022],[-.019,.038,.112,.016],[-.028,.03,.088,.013],[-.023,.024,.065,.012]]);
 for(let j=0;j<3;j++){
  const x=.008+j*.018;
  seam(hand,satin,[[x,.071,.082],[x,.08,.112],[x*.8+.006,.075,.142],[.023+j*.007,.071,.161]],.0012)
 }
 span(hand,leather,[.026,.05,.14],[.035,.059,.208],.036,.037);
 span(hand,ivory,[.032,.053,.176],[.04,.061,.215],.043,.046);
 if(!remote){
 span(hand,suit,[.038,.059,.198],[.13,-.029,.748],.05,.091);
 span(hand,satin,[.038,.059,.197],[.039,.059,.202],.051,.051);
 for(let i=0;i<3;i++)detail(hand,i===0?gold:satin,.08+i*.005,.089,.215+i*.017,.005,.005,.005);
 }
 detail(hand,gold,.04,.098,.187,.007,.003,.007);
 bakeFigure(hand);if(remote){hand.removeFromParent();hand.userData.leather=leather}return hand
}
function animateConsole(t){
 const fast=reduced.matches;
 const dt=Math.max(0,Math.min(.08,(t-lastTime)/1000));lastTime=t;
 let depression=0;
 if(pressed){
  const elapsed=t-pressed.start,k=pressed.target,side=k.yes?-1:1;
  const reach=fast?1:ease01(elapsed/370),withdraw=fast?1:ease01((elapsed-550)/400);
  const approach=1-reach+withdraw;
  depression=fast?1:ease01((elapsed-370)/95)*(1-ease01((elapsed-535)/115));
  const drop=.015*depression;
  hand.visible=!fast;
  hand.scale.x=side;
  hand.rotation.order='YXZ';
  hand.rotation.set(.33*approach,side*(.29+.3*approach),side*.085*approach);
  hand.position.set(.132*side+side*.182*approach,.046+(.049-drop)*Math.cos(.22)+.078*Math.sin(Math.PI*approach)+.012*approach,
   (.049-drop)*Math.sin(.22)+.48*approach);
  if(!pressed.submitted&&(elapsed>=445||fast)){
   pressed.submitted=true;
   if(pressed.id===ballotKey()){effect(250);send({type:'vote',yes:k.yes})}
  }
  if(fast||elapsed>=950)pressed=null;
  draw()
 }else hand.visible=false;
 const lift=!!(ballotId||pressed);
 rise=fast?Number(lift):T.MathUtils.clamp(rise+(lift?1:-1)*dt*2.7,0,1);
 console3D.visible=rise>0;
 console3D.position.y=.755-.143*(1-ease01(rise));
 if(!ballotId&&!pressed&&oldView){
  if(oldView.seat===seat&&s)focusMove={start:t,yaw,pitch,toYaw:oldView.yaw,toPitch:oldView.pitch};
  oldView=null
 }
 if(focusMove){
  const f=focusMove,u=fast?1:ease01((t-f.start)/440),d=f.toYaw-f.yaw;
  yaw=f.yaw+Math.atan2(Math.sin(d),Math.cos(d))*u;pitch=f.pitch+(f.toPitch-f.pitch)*u;
  if(u===1)focusMove=null;else draw()
 }
 if((rise>0&&rise<1)||lift&&rise===0)draw();
}
function highlightKeys(){
 const hot=pickKey(aim);
 reticle.hidden=!(ballotId&&aim&&!drag&&!pressed);
 canvas.classList.toggle('aiming',!reticle.hidden);
 if(!reticle.hidden){
  reticle.style.left=aim.x*100+'%';reticle.style.top=aim.y*100+'%';
  reticle.className=hot?hot.yes?'affirm':'deny':''
 }
 for(const k of keys3D){
  const chosen=ballotId&&s.myVote===k.yes;
  const depth=pressed?.target===k?ease01((performance.now()-pressed.start-370)/95)*(1-ease01((performance.now()-pressed.start-535)/115)):0;
  k.cap.position.y=.033-Math.max(.015*depth,chosen?.009:0);
  k.glow.color.set(chosen?0xffedb5:0xffc073).multiplyScalar(hot===k||chosen?1:.14);
  k.face.color.setScalar(hot===k?1.48:chosen?1.14:.93)
 }
}
// Observers see one neutral actuator. Its position and the arm path never
// depend on the vote. Only the server's completed ballot drives its indicator.
const peerRig=new Map(),upAxis=new T.Vector3(0,1,0);
function peerStation(index){
 const station=group(scene),body=group(station),button=group(station);
 const end=index%3===0;
 station.position.set(...[loc[index][0],0,loc[index][1]]);
 station.rotation.y=Math.atan2(-station.position.x,-station.position.z);
 const x=end?-.087:-.024,z=end?.69:.704;
 body.position.set(x,.753,z);button.position.set(x,.753,z);
 mesh(body,tube,ink,0,.017,0,.081,.034,.081);
 ringAt(body,0,.005,0,.079,.0028,burnished);
 ringAt(body,0,.035,0,.076,.004,gold);
 const signal=new T.MeshBasicMaterial({color:0x493620,toneMapped:false});
 mesh(body,tube,signal,0,.021,0,.082,.014,.082);
 mesh(button,tube,burnished,0,.045,0,.066,.032,.066);
 mesh(button,tube,ink,0,.062,0,.061,.005,.061);
 ringAt(button,0,.065,0,.054,.0018,gold);
 ringAt(button,0,.066,0,.049,.002,signal);
 box(button,gold,0,.066,0,.023,.002,.023).rotation.y=Math.PI/4;
 const arm=group(station),upper=group(arm),lower=group(arm),palm=makeGlove(true);
 arm.add(palm);
 const wool=mat(0x151d27,.025,.75);
 loft(upper,wool,[[-.055,.006,.007],[-.045,.043,.045],[-.022,.063,.065],[.019,.072,.077],[.072,.072,.076],[.155,.066,.069],[.201,.059,.059],[.209,.062,.066],[.226,.056,.061],[.265,.055,.057],[.296,.038,.038],[.308,.003,.003]]);
 loft(lower,wool,[[-.038,.017,.017],[-.024,.048,.048],[.004,.06,.06],[.031,.061,.061],[.055,.055,.056],[.077,.059,.059],[.146,.053,.054],[.202,.046,.048],[.22,.047,.048],[.223,.001,.001]]);
 loft(lower,ivory,[[.217,.041,.041],[.238,.041,.041],[.239,0,0]]);
 for(let j=0;j<3;j++)detail(lower,gold,-.039,.2-.016*j,-.027,.004,.004,.004);
 const rig={station,button,arm,upper,lower,palm,wool,signal,x,z,tag:'',stroke:0,since:-Infinity};
 peerRig.set(index,rig);return rig
}
function poseReach(r,g,amount,travel,depth){
 const {upper,lower,palm,wool,x,z}=r;
 wool.color.copy(g.userData.coat.color);
 const shoulder=vec([-.186,.987,.002]);
 // Follow the moving jacket shoulder in seat-local space.
 shoulder.y-=.68;g.userData.pivot.updateMatrix();shoulder.applyMatrix4(g.userData.pivot.matrix);
 const fingertip=vec([-.065,.711,.363]).lerp(vec([x,.819,z]),travel);
 fingertip.y+=.132*Math.sin(Math.PI*amount)+.024*amount-.036*depth;
 palm.position.copy(fingertip);
 palm.rotation.set(.08*Math.sin(Math.PI*amount),Math.PI+.39*(1-travel)+.11*travel,0,'YXZ');
 const wrist=vec([.033,.055,.194]).applyQuaternion(palm.quaternion).add(fingertip);
 const axis=wrist.clone().sub(shoulder),distance=axis.length();axis.normalize();
 const pole=vec([-.57,-1,-.17]);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const d=(.272**2-.239**2+distance**2)/(2*distance);
 const elbow=shoulder.clone().addScaledVector(axis,d).addScaledVector(pole,Math.sqrt(Math.max(0,.272**2-d*d)));
 function align(node,from,to,length){
  const delta=to.clone().sub(from);node.position.copy(from);
  node.scale.y=delta.length()/length;node.quaternion.setFromUnitVectors(upAxis,delta.normalize())
 }
 align(upper,shoulder,elbow,.272);align(lower,elbow,wrist,.239);
 r.button.position.y=.753-.012*depth
}
function animatePeers(time){
 const visible=s?.game==='who'&&s.ask&&['vote','answer','end'].includes(s.phase)&&!isDressing();
 for(const [index,g] of people.entries()){
  const id=g.userData.member,el=cards[index],pivot=g.userData.pivot;
  if(g.userData.reachLean){
   pivot.rotation.x-=g.userData.reachLean;
   g.userData.reachLean=0
  }
  let r=peerRig.get(index);
  const show=visible&&g.visible&&id!==s.turn&&s.ids.includes(id);
  if(!show){
   if(r){r.station.visible=false;r.tag=''}
   g.userData.rest.visible=true;
   if(el.hasAttribute('data-lamp')){delete el.dataset.lamp;delete el.dataset.result}
   continue
  }
  r??=peerStation(index);r.station.visible=true;
  const tag=[s.code,s.match,s.ballot,id].join('/');
  if(r.tag!==tag){r.tag=tag;r.stroke=0;r.since=-Infinity}
  const signal=s.reaches?.[id];
  if(signal&&signal.serial!==r.stroke){
   r.stroke=signal.serial;
   const age=Math.max(0,s.serverNow-signal.at);
   r.since=age<1100?time-Math.min(185,age):-Infinity
  }
  const elapsed=time-r.since,live=!reduced.matches&&elapsed<1050;
  r.arm.visible=live;g.userData.rest.visible=!live;
  if(live){
   const amount=ease01(elapsed/378)*(1-ease01((elapsed-584)/466));
   const travel=ease01((elapsed-82)/298)*(1-ease01((elapsed-560)/320));
   const depth=ease01((elapsed-377)/87)*(1-ease01((elapsed-560)/85));
   g.userData.reachLean=amount*.205;pivot.rotation.x+=g.userData.reachLean;
   poseReach(r,g,amount,travel,depth);draw()
  }else r.button.position.y=.753;
  const revealed=s.lamps?.[id],lamp=typeof revealed==='boolean'?(revealed?'yes':'no'):'';
  r.signal.color.set(lamp==='yes'?0x43f1b1:lamp==='no'?0xff5349:live?0xffdb94:0x55391c);
  if(lamp){
   const label=tr(revealed?'Yes':'No');
   const b=el.querySelector('b');if(b&&b.dataset.result!==label)b.dataset.result=label;
   if(el.dataset.lamp!==lamp||el.dataset.result!==label){el.dataset.lamp=lamp;el.dataset.result=label}
  }else if(el.hasAttribute('data-lamp')){delete el.dataset.lamp;delete el.dataset.result}
 }
}
// Mytheder: one local lectern per seat, in world space above the recessed stone.
let lectern;
function guardian(parent,sign){
 const g=group(parent);
 const scales=mat(sign>0?0x92371b:0x075258,.64,.27);
 const fire=new T.MeshBasicMaterial({color:sign>0?0xff9638:0x57f9ec});
 const path=new T.CatmullRomCurve3([[.14,.02,.077],[.245,.04,.08],[.325,.022,.073],[.395,.044,.042],[.404,.11,.015],[.362,.157,.028],[.353,.197,.038],[.365,.218,.048]].map(vec));
 const size=t=>.002+.027*Math.sin(Math.PI*t*.88);
 const skin=new T.TubeGeometry(path,42,1,10,false);
 const pos=skin.attributes.position;
 for(let i=0;i<=42;i++){
  const p=path.getPointAt(i/42),v=new T.Vector3();
  for(let j=0;j<=10;j++){
   const k=i*11+j;v.fromBufferAttribute(pos,k).sub(p).normalize().multiplyScalar(size(i/42)).add(p);
   pos.setXYZ(k,v.x,v.y,v.z)
  }
 }
 skin.computeVertexNormals();
 mesh(g,skin,scales,0,0,0,1,1,1);
 // Overlapping leaf-shaped armor following the spine, with gilded dorsal edges.
 const facets=[],gilt=[];
 const enamel=mat(sign>0?0xc65624:0x13888b,.57,.28);
 for(let i=2;i<32;i++){
  const t=i/34,axis=path.getTangentAt(t),p=path.getPointAt(t),r=size(t);
  const a=new T.Vector3().crossVectors(axis,new T.Vector3(0,0,1)).normalize();
  const b=new T.Vector3().crossVectors(a,axis);
  const point=(angle,R,L)=>p.clone().addScaledVector(axis,L).addScaledVector(a,R*Math.cos(angle)).addScaledVector(b,R*Math.sin(angle));
  for(let j=0;j<5;j++){
   const h=.29+j*.64+(i%2?.13:-.13);
   const v=[point(h,r*.97,.014),point(h-.4,r*1.03,0),point(h,r*1.09,-.02),point(h+.4,r*1.03,0)];
   const crown=point(h,r*1.19,.001);
   for(let k=0;k<4;k++)(j===4&&k===1?gilt:facets).push(...v[k].toArray(),...v[(k+1)%4].toArray(),...crown.toArray())
  }
  if(i%2===0&&t>.49){
   const start=point(Math.PI,r*.8,0),tip=point(Math.PI,r+.012+(t-.49)*.03,-.013);
   span(g,burnished,start.toArray(),tip.toArray(),.006,.0004)
  }
 }
 for(const [positions,material] of [[facets,enamel],[gilt,burnished.clone()]]){
  material.side=T.DoubleSide;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.computeVertexNormals();
  mesh(g,geo,material,0,0,0,1,1,1)
 }
 // Swept, ribbed wings with a scalloped trailing edge.
 const elbow=[.448,.143,-.019],shoulder=[.383,.13,.006];
 const tips=[[.512,.226,-.055],[.502,.148,-.063],[.486,.093,-.055],[.441,.062,-.026],[.39,.077,0]];
 const membrane=scales.clone();membrane.side=T.DoubleSide;membrane.metalness=.32;
 const fan=[];
 for(let j=1;j<tips.length;j++){
  const a=vec(tips[j-1]),b=vec(tips[j]),mid=a.clone().lerp(b,.5).lerp(vec(elbow),.31);
  mid.z+=.009;fan.push(...elbow,...a.toArray(),...mid.toArray(),...elbow,...mid.toArray(),...b.toArray())
 }
 const wing=new T.BufferGeometry();wing.setAttribute('position',new T.Float32BufferAttribute(fan,3));wing.computeVertexNormals();
 mesh(g,wing,membrane,0,0,0,1,1,1);
 span(g,burnished,shoulder,elbow,.014,.009);
 for(const [j,tip] of tips.entries())span(g,gold,elbow,tip,j===0?.008:.004,.0005);
 span(g,scales,shoulder,[.452,.108,-.023],.018,.004);
 const head=group(g,.365,.216,.047);head.rotation.z=-.15;head.rotation.y=-.32;
 head.scale.set(1.13,1.14,1.12);
 orb(head,scales,0,0,0,.033,.026,.025);
 orb(head,burnished,.032,-.005,0,.028,.011,.016);
 orb(head,scales,.034,-.021,0,.025,.005,.012);
 for(const side of [-1,1]){
  const z=side*.018;
  span(head,burnished,[-.008,.01,z],[-.03,.04,z*1.4],.011,.005);
  span(head,gold,[-.03,.04,z*1.4],[-.048,.071,z*1.45],.005,.00035);
  span(head,enamel,[.002,-.008,z*1.12],[-.031,-.018,z*1.28],.009,.0005);
  span(head,ink,[.007,.002,z*1.29],[.023,-.003,z*1.05],.006,.004);
  span(head,gold,[.025,.004,z],[-.027,.023,z*1.35],.005,.002);
  orb(head,fire,.015,.001,z*1.40,.006,.0028,.0023);
  for(const x of [.027,.044])span(head,ivory,[x,-.011,z*.6],[x+.002,-.021,z*.6],.0026,.0001);
 }
 for(let j=0;j<4;j++)span(head,burnished,[-.011,.023-j*.008,0],[-.048,.038-j*.015,0],.009,.0001);
 orb(head,ink,.05,0,.009,.004,.004,.004);
 bakeFigure(g);g.scale.x=sign
}
function makeLectern(){
 const root=group(scene),base=group(root);
 for(const [w,h,d,y,m] of [[.72,.013,.165,.008,burnished],[.706,.024,.154,.023,ink],[.69,.005,.146,.036,gold],[.675,.015,.123,.046,black]]){
  const pl=plaque(base,m,w,d,h,.028);pl.rotation.x=-Math.PI/2;pl.position.y=y-h/2
 }
 for(const z of [-.018,.018]){
  box(base,burnished,0,.059,z,.667,.016,.018);
  box(base,gold,0,.068,z,.663,.002,.018)
 }
 box(base,ink,0,.058,0,.645,.009,.017);
 for(const side of [-1,1]){
  box(base,burnished,.095*side,.024,.078,.132,.002,.003);
  box(base,gold,.021*side,.024,.079,.006,.006,.003).rotation.z=Math.PI/4
 }
 box(base,gold,0,.024,.078,.021,.021,.004).rotation.z=Math.PI/4;
 box(base,ink,0,.024,.081,.015,.015,.004).rotation.z=Math.PI/4;
 bakeFigure(base);guardian(root,-1);guardian(root,1);
 mesh(root,new T.PlaneGeometry(),shade,0,.001,0,1.05,.34,1).rotation.x=-Math.PI/2;
 const glow=new T.MeshBasicMaterial({map:soft,color:0xff9a34,transparent:true,opacity:.43,blending:T.AdditiveBlending,depthWrite:false});
 mesh(root,new T.PlaneGeometry(),glow,0,.002,0,.94,.33,1).rotation.x=-Math.PI/2;
 const leaf=group(root,0,.057,0);
 const paper=plaque(leaf,burnished,.641,.293,.003,.012);
 paper.position.set(0,.1465,-.002);
 const texture=paintMap(1400,630,()=>{});
 const face=mesh(leaf,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:texture,toneMapped:false}),0,.147,.0032,.637,.287,1);
 root.position.y=.753;root.scale.setScalar(.81);
 const dialog=document.createElement('dialog');dialog.id='readPrompt';
 const close=document.createElement('button');close.type='button';
 close.append(texture.image);dialog.append(close);document.body.append(dialog);
 dialog.onclick=()=>dialog.close();
 return {root,leaf,face,texture,dialog,close}
}
function printPrompt(l,el){
 const c=l.texture.image.getContext('2d'),w=1400,h=630;
 c.clearRect(0,0,w,h);
 const paper=c.createLinearGradient(0,0,w,h);
 paper.addColorStop(0,'#1c3231');paper.addColorStop(.58,'#081212');paper.addColorStop(1,'#23170e');
 c.fillStyle=paper;c.beginPath();c.roundRect(0,0,w,h,24);c.fill();
 for(const inset of [18,29]){
  c.strokeStyle=inset===18?'#f0c983':'#916f44';c.lineWidth=inset===18?5:2;
  c.beginPath();c.roundRect(inset,inset,w-inset*2,h-inset*2,18);c.stroke()
 }
 // Fine engraved corners and foil highlights retain a clean reading area.
 const foil=c.createLinearGradient(0,0,w,h);
 for(const [p,col] of [[0,'#a36b2e'],[.24,'#ffe7a7'],[.5,'#bc8039'],[.78,'#ffe8b5'],[1,'#875020']])foil.addColorStop(p,col);
 for(const x of [0,w])for(const y of [0,h]){
  c.save();c.translate(x,y);c.scale(x?-1:1,y?-1:1);
  c.strokeStyle=foil;c.lineWidth=4;c.beginPath();c.moveTo(36,126);c.quadraticCurveTo(51,51,126,36);
  c.lineTo(220,36);c.moveTo(50,91);c.bezierCurveTo(81,76,108,77,100,56);c.bezierCurveTo(93,41,71,63,90,64);c.stroke();
  c.translate(51,51);c.rotate(Math.PI/4);c.fillStyle='#ffda91';c.fillRect(-6,-6,12,12);c.restore()
 }
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffda91';
 c.font='600 40px "Segoe UI"';c.letterSpacing='5px';c.fillText(el.firstChild.textContent.toUpperCase(),700,94,1190);c.letterSpacing='0px';
 for(const y of [145,560]){
  c.fillRect(412,y,246,2);c.fillRect(742,y,246,2);
  c.save();c.translate(700,y);c.rotate(Math.PI/4);c.fillRect(-10,-10,20,20);c.restore()
 }
 const parts=[...el.lastChild.childNodes].flatMap(n=>n.textContent.match(/\s+|[^\s]+/g)?.map(word=>({word,lit:n.className==='myGold'}))||[]);
 let lines,size;
 const font=lit=>(lit?'italic ':'')+size+'px Georgia';
 for(size=103;size>=32;size-=2){
  lines=[{width:0,runs:[]}];
  for(const run of parts){
   c.font=font(run.lit);run.width=c.measureText(run.word).width;
   let line=lines.at(-1);
   if(line.width+run.width>1230&&line.width){line={width:0,runs:[]};lines.push(line)}
   if(!line.width&&!run.word.trim())continue;
   line.runs.push(run);line.width+=run.width
  }
  if(lines.length*size*1.14<=373&&lines.every(line=>line.width<=1230))break
 }
 c.textAlign='left';
 lines.forEach((line,i)=>{
  let x=(w-line.width)/2;
  for(const run of line.runs){
   c.font=font(run.lit);c.fillStyle=run.lit?'#ffcd72':'#fff5df';
   c.fillText(run.word,x,350+(i-(lines.length-1)/2)*size*1.14);x+=run.width
  }
 });
 l.texture.needsUpdate=true;
 l.close.dataset.caption=tr("Return card");l.close.setAttribute('aria-label',el.textContent+' '+tr('Return card'))
}
function syncLectern(d,example){
 if(!d){if(lectern){lectern.root.visible=false;lectern.dialog.close();lectern.key=null}return}
 const l=lectern??=makeLectern(),prompt=$('.myBoard .myPrompt');
 const key=[s.code,s.match,example?'demo':'live',example?d.number:s.round,d.prompt].join('/');
 const now=performance.now();
 l.root.visible=true;l.root.rotation.y=focusYaw;
 l.leaf.rotation.x=seat<0?-.75:-.64;
 if(l.key!==key){
  l.dialog.close();l.key=key;l.out=Infinity;l.won=false;
  const count=Object.values(d.dealt||{}).reduce((a,b)=>a+b,0);
  l.start=now+(count&&!d.total?350+count*(count>12?25:80):0)
 }
 if(l.print!==prompt.innerHTML){l.print=prompt.innerHTML;printPrompt(l,prompt)}
 if(d.chosen>=0&&!l.won){l.won=true;if(example||s.phase==='roundResult'){l.out=now+3500;setTimeout(draw,3510)}}
 l.hit=prompt;prompt.onclick=()=>{if(!l.dialog.open)l.dialog.showModal()};
 animateLectern(now)
}
function animateLectern(now){
 const l=lectern;if(!l?.root.visible)return;
 const t=reduced.matches?1:ease01((now-l.start)/550)*(1-ease01((now-l.out)/460));
 l.leaf.visible=t>.001;
 l.leaf.scale.y=Math.max(t,.001);
 l.texture.repeat.y=t;l.texture.offset.y=1-t;
 if(!l.leaf.visible&&now>=l.out)l.dialog.close();
 if(!reduced.matches&&(now<l.start+550||now>=l.out&&now<l.out+460))draw();
 const r=l.hit;
 const corners=[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].map(([x,y])=>l.face.localToWorld(new T.Vector3(x,y,0)).project(camera));
 const xs=corners.map(v=>50+50*v.x),ys=corners.map(v=>50-50*v.y);
 const left=Math.min(...xs),top=Math.min(...ys);
 const placement='left:'+left+'%;top:'+top+'%;width:'+(Math.max(...xs)-left)+'%;height:'+(Math.max(...ys)-top)+'%';
 if(r.dataset.placement!==placement){r.dataset.placement=placement;r.style.cssText=placement}
 const off=t<.95||corners.some(v=>Math.abs(v.z)>1);if(r.disabled!==off)r.disabled=off
}
// Seated first-person controls. The desktop pointer is captured only from a user gesture.
const wide=()=>document.body.classList.contains('wide');
const locked=()=>document.pointerLockElement===canvas;
const words=(en,cs,sk)=>({en,cs,sk})[lang];
const mouseLook=()=>s&&wide()&&!isDressing()&&matchMedia('(any-pointer:fine)').matches&&canvas.requestPointerLock;
const releaseLook=()=>{if(locked())document.exitPointerLock()};
function fullscreen(){
 if(compactScreen.matches)return;
 if(!document.fullscreenElement&&document.fullscreenEnabled)
  document.documentElement.requestFullscreen().catch(()=>{});
}
window.loungeScreen=fullscreen;
let roomView='',viewPhase='',rackPoint=null,tap=null,hotCard=null,handRoot=null,rackKey='',faces=[];
const sight=document.createElement('i'),caption=document.createElement('div');
sight.id='lookSight';caption.id='rackCaption';world.append(sight,caption);
const mid={x:.5,y:.5};
function roomMode(){
 const id=s?s.code+'/'+s.me:'';
 if(id!==roomView){
  releaseLook();roomView=id;viewPhase='';
  document.body.classList.toggle('wide',!!s&&!compactScreen.matches);
  if(!s&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
 }
 document.body.classList.toggle('seatActions',!!s&&!watching()&&(
  s.phase==='write'||s.phase==='answer'||s.phase==='end'||
  (s.phase==='turn'||s.phase==='roll')&&s.me===s.turn||
  s.phase==='vote'&&(s.me===s.turn||s.votes!==null)));
 const phase=s?[s.game,s.phase,s.turn].join('/'):'';
 if(viewPhase!==phase){
  viewPhase=phase;
  if(s&&['write','turn','answer','end','roll','judge','lobby'].includes(s.phase))releaseLook();
  if(s&&!compactScreen.matches&&['submit','vote'].includes(s.phase))document.body.classList.add('wide');
 }
 if(!s||!wide()||isDressing())releaseLook();
 if(!s){canvas.classList.remove('overCard');rackPoint=null}
}
function grab(){
 if(handOpen||!mouseLook()||locked()||document.querySelector('dialog[open]'))return;
 canvas.focus({preventScroll:true});
 try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function instructions(){
 if(handRoot)return words('Right click: hand  /  LMB: select  /  Tab: cursor','Prav\u00e9: karty  /  Lev\u00e9: vybrat  /  Tab: kurzor','Prav\u00e9: karty  /  \u013dav\u00e9: vybra\u0165  /  Tab: kurzor');
 return locked()?words('LMB · Select   /   Right click or Tab · Cursor','LTM · Vybrat   /   Pravé tlačítko nebo Tab · Kurzor','ĽTM · Vybrať   /   Pravé tlačidlo alebo Tab · Kurzor'):
 mouseLook()?words('Click the table to look around','Klikni na stůl pro rozhlížení','Klikni na stôl pre rozhliadnutie'):tr('Drag to look around')
}
document.addEventListener('pointerlockchange',()=>{
 if(locked()&&!mouseLook())return releaseLook();
 resetMotion();drag=tap=rackPoint=null;aim=locked()?mid:null;
 document.body.classList.toggle('looking',locked());
 if(strip.firstElementChild&&!isDressing())strip.firstElementChild.textContent=instructions();
 draw()
});
document.addEventListener('mousemove',e=>{
 if(locked()){
  if(e.movementX||e.movementY)look(-e.movementX*.0021,-e.movementY*.0021);
  aim=mid
 }
});
let handOpen=false,resumeAim=false,readingDeal='';
function showHand(open,restore=false){
 if(open===handOpen||open&&!handRoot)return;
 handOpen=open;
 if(open){
  resumeAim=locked();resetMotion();releaseLook();rackPoint=tap=drag=null;
  document.body.classList.remove('myChatOpen');
  $('#myChatToggle')?.setAttribute('aria-expanded','false');
 }
 world.classList.toggle('readHand',open);
 for(const face of faces)face.parent.visible=!open;
 if(open&&!reduced.matches)$('#myTable .myFan')?.animate([
  {transform:'translateY(38%) scale(.48)',opacity:.15},{transform:'none',opacity:1}
 ],{duration:245,easing:'cubic-bezier(.2,.8,.25,1)'});
 if(!open&&restore&&resumeAim)grab();
 draw()
}
world.addEventListener('contextmenu',e=>{if(wide())e.preventDefault()});
world.addEventListener('mousedown',e=>{
 if(e.button!==2||!wide())return;
 e.preventDefault();
 if(handRoot&&!$('#myTable .myReading'))showHand(!handOpen,true);
 else releaseLook()
},true);
document.addEventListener('keydown',e=>{
 if(handOpen&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();showHand(false)}
},true);
world.addEventListener('click',e=>{
 if(handOpen&&e.target.closest('.myAction button,#info button'))showHand(false)
},true);
function seatRail(parent,index){
 // The inset is a capsule with 0.536 m radius and a 1.2 m straight section.
 const [x,z]=loc[index],rail=group(parent,Math.sign(x)*(z?.42:.895),.752,Math.sign(z)*.42);
 rail.rotation.y=z?(z>0?0:Math.PI):Math.atan2(x,z);
 return rail
}
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'&&locked()){e.preventDefault();releaseLook()}
 if(locked()&&e.key==='Enter'&&!e.repeat)$('#myTable .myAction button')?.click()
},true);
function pointerPoint(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}
}
function rackHit(pt){
 if(handOpen||!handRoot||!pt||!wide())return;
 ray.setFromCamera({x:pt.x*2-1,y:1-pt.y*2},camera);
 return ray.intersectObjects(faces,false)[0]?.object
}
function getButton(face){return face&&$('#myTable .myFan [data-card="'+face.userData.id+'"]')}
function selectAtCenter(){
 const card=rackHit(mid);
 if(card){getButton(card)?.click();return}
 if(ballotId){const key=pickKey(mid);if(key)pressKey(key);return}
 const b=canvas.getBoundingClientRect();
 const target=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('#myTable button');
 if(target){releaseLook();target.click()}
}
// Pinch belongs to the canvas only. Capture before the rack and voting handlers.
const fingers=new Map();
let pinch=null;
function zoomLabel(){return Math.round(camera.zoom*100)+'%'}
function setPhoneZoom(value){
 camera.zoom=T.MathUtils.clamp(value,.75,3);
 camera.updateProjectionMatrix();
 const button=$('#phoneZoom');
 if(button){
  button.textContent=zoomLabel();
  button.setAttribute('aria-label',zoomLabel()+' '+button.title)
 }
 draw()
}
function resetPhoneZoom(){
 fingers.clear();pinch=null;
 if(camera.zoom!==1)setPhoneZoom(1)
}
function cancelTouch(){
 fingers.clear();pinch=null;
 tap=drag=down=aim=rackPoint=null;
 resetMotion();draw()
}
function pinchSpan(){
 const [a,b]=fingers.values();
 return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
}
function onPinch(e){
 if(e.pointerType!=='touch')return;
 const id=e.pointerId;
 if(e.type==='pointerdown'){
  if(!s||!ready||!compactScreen.matches||isDressing())return;
  fingers.set(id,{x:e.clientX,y:e.clientY});
  canvas.setPointerCapture(id);
  if(fingers.size===2){
   tap=drag=down=aim=rackPoint=null;
   resetMotion();focusMove=null;
   const [a,b]=fingers.values(),rect=canvas.getBoundingClientRect();
   const unit=Math.tan(camera.fov*Math.PI/360)/rect.height;
   pinch={span:pinchSpan(),zoom:camera.zoom,yaw,pitch,
    x:(a.x+b.x-2*rect.left-rect.width)*unit,
    y:(2*rect.top+rect.height-a.y-b.y)*unit};
   draw()
  }
 }
 if(!fingers.has(id))return;
 if(pinch){
  e.stopImmediatePropagation();
  if(e.cancelable)e.preventDefault();
  if(e.type==='pointermove'&&fingers.size===2){
   fingers.set(id,{x:e.clientX,y:e.clientY});
   setPhoneZoom(pinch.zoom*pinchSpan()/pinch.span);
   // Keep the content near the initial midpoint in view as the lens changes.
   const delta=v=>Math.atan(v/pinch.zoom)-Math.atan(v/camera.zoom);
   yaw=pinch.yaw-delta(pinch.x);
   pitch=T.MathUtils.clamp(pinch.pitch+delta(pinch.y),-1.25,1.12)
  }
 }
 if(e.type==='pointerup'||e.type==='pointercancel'||e.type==='lostpointercapture'){
  fingers.delete(id);
  // Suppress the remaining finger until the whole gesture ends.
  if(!fingers.size)pinch=null;
  else if(fingers.size===2)pinch={...pinch,span:pinchSpan(),zoom:camera.zoom,yaw,pitch}
 }
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])
 canvas.addEventListener(type,onPinch,{capture:true,passive:false});
window.addEventListener('blur',()=>{if(fingers.size)cancelTouch()});
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;
 if(e.button===2||handOpen)return
 if(e.button!==0)return;
 if(locked()){selectAtCenter();return}
 tap=[e.clientX,e.clientY];drag=[...tap];canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})
};
canvas.onpointermove=e=>{
 if(locked()||!e.isPrimary)return;
 if(faces.length){rackPoint=pointerPoint(e);draw()}
 if(!drag)return;
 const k=2.6/Math.min(700,world.clientWidth)/camera.zoom;
 look((drag[0]-e.clientX)*k,(drag[1]-e.clientY)*k);drag=[e.clientX,e.clientY]
};
canvas.onpointerleave=()=>{rackPoint=null;draw()};
canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=tap=null};
canvas.onpointerup=e=>{
 if(!tap||!e.isPrimary||e.button!==0)return;
 const click=Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)<7;
 drag=tap=null;if(!click)return;
 const pt=pointerPoint(e),card=rackHit(pt);
 if(card){getButton(card)?.click();return}
 if(e.pointerType==='mouse'&&!pickKey(pt))grab()
};

function rackArt(text,num,order){
 return paintMap(320,512,(c,w,h)=>{
  const wash=c.createLinearGradient(0,0,w,h);wash.addColorStop(0,'#fffae7');wash.addColorStop(1,order?'#f0bf6b':'#e8d2aa');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  c.strokeStyle='#a47639';c.lineWidth=3;c.strokeRect(12,12,w-24,h-24);c.lineWidth=1;c.strokeRect(20,20,w-40,h-40);
  c.textAlign='center';c.fillStyle='#784716';c.font='bold 27px Georgia';c.fillText(order?'◆  '+order+'  ◆':'—  '+String(num).padStart(2,'0')+'  —',160,69);
  let lines,size=38;
  for(;size>=14;size--){
   c.font='bold '+size+'px Georgia';lines=[''];
   for(const word of text.split(/\s+/)){
    const row=(lines.at(-1)+' '+word).trim();
    if(c.measureText(row).width>257&&lines.at(-1))lines.push(word);else lines[lines.length-1]=row
   }
   if(lines.length*size*1.17<305&&lines.every(v=>c.measureText(v).width<=257))break
  }
  c.fillStyle='#281a13';lines.forEach((v,i)=>c.fillText(v,160,243+(i-(lines.length-1)/2)*size*1.17,260));
  c.fillStyle='#946937';c.font='22px Georgia';c.fillText('M Y T H E D E R',160,435)
 })
}
function syncRack(d,example){
 syncOtherHands(d);
 const own=wide()&&seat>=0&&d?.hand?.length&&!isDressing();
 const sel=example?d.picks:picks;
 const key=own?[seat,cardLanguage(),d.hand.join(','),sel.join(','),s.ids.join(',')].join('/'):'';
 const deal=own?[s.code,s.match,s.deal,example?.number,example?.step||s.phase,d.submitted].join('/'):'';
 if(deal!==readingDeal){showHand(false);readingDeal=deal}
 world.classList.toggle('hasRack',!!key);
 if(key&&!$('#handToggle'))control(strip,words('Hand','Karty','Karty'),()=>showHand(!handOpen,true)).id='handToggle';
 if(locked()&&(example?.step==='judge'||own&&sel.length===d.count&&sel.length))releaseLook();
 if(key===rackKey)return;
 if(locked())aim=mid;
 rackKey=key;
 if(handRoot)handRoot.removeFromParent();
 canvas.classList.remove('overCard');sight.classList.remove('onCard');
 for(const f of faces){f.material.map.dispose();f.material.dispose()}
 handRoot=hotCard=null;faces=[];caption.textContent='';
 if(!key)return;
 handRoot=group(scene);
 const rail=seatRail(handRoot,seat);
 box(rail,ink,0,.012,0,.731,.023,.078);
 box(rail,burnished,0,.024,0,.732,.004,.079);
 box(rail,wood,0,.034,.022,.718,.018,.022);
 box(rail,gold,0,.044,.022,.718,.002,.023);
 box(rail,black,0,.041,-.015,.716,.034,.014);
 for(const sign of [-1,1]){
  box(rail,burnished,.359*sign,.032,0,.013,.046,.078);
  box(rail,ink,.359*sign,.056,0,.011,.003,.065)
 }
 d.hand.forEach((id,i)=>{
  const order=sel.indexOf(id)+1,word=answerCard(id);
  const slot=group(rail,(i-(d.hand.length-1)/2)*.070,.085+(order?.019:0),-.006);
  slot.rotation.x=-.30;slot.visible=!handOpen;
  const edge=box(slot,order?light:trim,0,0,0,.068,.111,.002);
  const face=panel(slot,flatMap(rackArt(word,i+1,order)),0,0,.0013,.065,.108);
  face.userData={id,word,edge,order};faces.push(face)
 });
 handRoot.updateMatrixWorld(true)
}
function aimRack(){
 const hit=rackHit(locked()?mid:rackPoint)||null;
 sight.hidden=!locked()||!!ballotId;
 if(hotCard===hit)return;
 if(hotCard){
  const u=hotCard.userData;u.edge.material=u.order?light:trim;hotCard.material.color.setHex(0xffffff)
 }
 hotCard=hit;
 canvas.classList.toggle('overCard',!!hit);sight.classList.toggle('onCard',!!hit);
 caption.textContent=hit?.userData.word||'';
 if(hit){hit.userData.edge.material=light;hit.material.color.setHex(0xffdf8b)}
}


// Other seats show only the backs. Never synthesize or transmit another player's hand.
let distantHands,backMaterial,lastSeats='';
function syncOtherHands(d){
 const occupied=s&&s.game==='cards'&&!isDressing()&&(d||s.phase==='lobby')?seatList().map((id,i,visible)=>id===s.me?-1:plans[visible.length][i]).filter(n=>n>=0):[];
 const key=occupied.join(',');
 if(lastSeats===key)return;
 lastSeats=key;
 if(distantHands){
  distantHands.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
  distantHands.removeFromParent();distantHands=null
 }
 if(!key)return;
 distantHands=group(scene);
 if(!backMaterial){
  const url=getComputedStyle($('#myTable')).getPropertyValue('--emblem').trim().slice(4,-1).replace(/["']/g,'');
  backMaterial=flatMap(load(url));
 }
 const backs=new T.InstancedMesh(block,backMaterial,occupied.length*10);
 const borders=new T.InstancedMesh(block,burnished,occupied.length*10);
 distantHands.add(borders);
 distantHands.add(backs);
 let n=0;
 for(const index of occupied){
  const rail=seatRail(distantHands,index);
  box(rail,ink,0,.02,0,.731,.04,.078);box(rail,burnished,0,.041,0,.735,.005,.081);
  box(rail,gold,0,.012,-.04,.724,.002,.002);
  for(const sign of [-1,1])box(rail,burnished,sign*.358,.027,0,.014,.052,.08);
  rail.updateMatrix();
  for(let i=0;i<10;i++){
   const j=i-4.5;
   const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(-.18,-j*.025,-j*.009,'YXZ'));
   m.setPosition(j*.070,.101-.00048*j*j,-.002+.00065*j*j);
   m.premultiply(rail.matrix);
   borders.setMatrixAt(n,m.clone().scale(new T.Vector3(.068,.143,.003)));
   backs.setMatrixAt(n++,m.scale(new T.Vector3(.063,.137,.0035)));
  }
 }
}
start().catch(e=>{console.error(e);window.classicLounge()})