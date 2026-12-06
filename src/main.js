import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createFeeder } from './feeder.js';
import './style.css';

const $ = id => document.getElementById(id);
const canvas = $('world');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'}); }
catch { $('loading').textContent='Não foi possível iniciar o 3D. Ative a aceleração gráfica do navegador e recarregue.'; throw new Error('WebGL unavailable'); }
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15;
const WORLD_SCALE=3;
const scene=new THREE.Scene(); scene.background=new THREE.Color('#c5ded8'); scene.fog=new THREE.Fog('#c5ded8',190,420);
const scenery=new THREE.Group();scenery.scale.setScalar(WORLD_SCALE);scene.add(scenery);
const camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.08,660);
scene.add(new THREE.HemisphereLight('#fff4d3','#527c66',2.4));
const sun=new THREE.DirectionalLight('#ffe4ad',3.1); sun.position.set(-75,135,60); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-165,right:165,top:165,bottom:-165,near:1,far:360});sun.shadow.normalBias=.09;scene.add(sun);
const mats=new Map();
function mat(color){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.92}));return mats.get(color);}
function mesh(geo,color,x=0,y=0,z=0,parent=scenery){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
const boxGeo=new THREE.BoxGeometry(1,1,1),sphereGeo=new THREE.IcosahedronGeometry(1,0);
const cylinderGeometries=new Map();
function box(x,y,z,w,h,d,c,parent=scenery){const m=mesh(boxGeo,c,x,y,z,parent);m.scale.set(w,h,d);return m;}
function ball(x,y,z,r,c,parent=scenery){const m=mesh(sphereGeo,c,x,y,z,parent);m.scale.setScalar(r);return m;}
function cyl(x,y,z,rt,rb,h,c,segments=8,parent=scenery){const key=[rt,rb,h,segments].join(',');if(!cylinderGeometries.has(key))cylinderGeometries.set(key,new THREE.CylinderGeometry(rt,rb,h,segments));return mesh(cylinderGeometries.get(key),c,x,y,z,parent);}
let seed=418;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}function between(a,b){return a+rand()*(b-a);}
const obstacles=[];
box(0,-.6,0,120,1,120,'#92b779');
box(0,-.04,0,7,.12,100,'#dfceb0');box(0,-.03,0,94,.14,6,'#dfceb0');
for(let z=-45;z<=45;z+=3){box(-3.8,.02,z,.35,.22,2.6,'#e9dfc5');box(3.8,.02,z,.35,.22,2.6,'#e9dfc5');}
for(let x=-45;x<46;x+=3){if(Math.abs(x)<5)continue;box(x,.02,-3.5,2.6,.2,.35,'#e9dfc5');box(x,.02,3.5,2.6,.2,.35,'#e9dfc5');}
// All scenery is built from simple geometry; no external environment assets.
function tree(x,z,size=1){const trunk=cyl(x,size*1.5,z,.24*size,.4*size,3*size,'#8a7956');const crown=ball(x,4.4*size,z,2.5*size,'#668e68');crown.scale.y*=1.2;ball(x-1.3*size,3.9*size,z+.6*size,1.8*size,'#81a576');ball(x+1.2*size,4.6*size,z+.4*size,1.7*size,'#91ad74');obstacles.push({x,z,r:.6*size,h:3*size});}
function flower(x,z,c){cyl(x,.23,z,.025,.025,.45,'#56805d',5);ball(x,.5,z,.16,c);ball(x,.58,z,.07,'#f3d892');}
function flowerBed(x,z,w,d){box(x,.04,z,w,.12,d,'#71965e');for(let i=0;i<22;i++)flower(x+between(-w*.46,w*.46),z+between(-d*.46,d*.46),['#de9b9b','#ead288','#e5c4d4','#e4b485'][i%4]);}
function gardenPlant(x,z,size=1){
 cyl(x,.65*size,z,.035,.055,1.3*size,'#4c7350',5);
 for(let i=0;i<7;i++){const a=i*2.4;const leaf=ball(x+Math.cos(a)*.25*size,(.4+i*.13)*size,z+Math.sin(a)*.25*size,1,i%2?'#629957':'#7ba962');leaf.scale.set(.16*size,.08*size,.55*size);leaf.rotation.set(-.35,a,.3);}
 for(let i=0;i<4;i++){const bud=ball(x,(1.3+i*.1)*size,z,.13*size,'#d75b6e');bud.scale.x*=.7;bud.scale.z*=.7;}
}
function encloseGarden(x,z,front){
 const wall=(wx,wz,w,d)=>{box(wx,.82,wz,w,1.64,d,'#dddbc5');box(wx,1.67,wz,w+.08,.12,d+.08,'#f1ebd5');obstacles.push({x:wx,z:wz,w,d,h:1.78,kind:'wall'});};
 wall(x-7,z+front*2, .24,15.6);wall(x+7,z+front*2,.24,15.6);wall(x,z-front*5.8,14,.24);
 // The front wall has a closed slatted gate: the bird enters by flying over it.
 wall(x-4.1,z+front*9.8,5.8,.24);wall(x+4.1,z+front*9.8,5.8,.24);
 for(let i=-1.15;i<=1.16;i+=.23)box(x+i,.73,z+front*9.8,.11,1.46,.1,'#788d80');
 box(x,.35,z+front*9.8,2.4,.1,.13,'#788d80');box(x,1.28,z+front*9.8,2.4,.1,.13,'#788d80');
 obstacles.push({x,z:z+front*9.8,w:2.4,d:.16,h:1.46,kind:'gate'});
 for(const wx of [-7,7,-1.3,1.3]){box(x+wx,.92,z+front*9.8,.4,1.84,.4,'#e5e0ca');box(x+wx,1.9,z+front*9.8,.48,.12,.48,'#f2ead3');}
 for(let i=0;i<7;i++){gardenPlant(x-5.8,z+front*(4+i*.7),.7+rand()*.35);gardenPlant(x+5.8,z+front*(4+i*.7),.7+rand()*.35);}
 return {minX:x-7,maxX:x+7,minZ:Math.min(z-front*5.8,z+front*9.8),maxZ:Math.max(z-front*5.8,z+front*9.8)};
}
const houses=[];
function house(x,z,c,roof,flip,mansion=false){const g=new THREE.Group();g.position.set(x,0,z);if(flip)g.rotation.y=Math.PI;scenery.add(g);const width=mansion?11.6:8,height=mansion?7.6:4.9;box(0,height/2,0,width,height,7,c,g);box(0,.2,0,width+.5,.4,7.5,'#e9d9b5',g);
 const roofShape=new THREE.Shape();roofShape.moveTo(-width/2-.65,0);roofShape.lineTo(0,mansion?3.2:2.8);roofShape.lineTo(width/2+.65,0);roofShape.closePath();
 const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:8.3,bevelEnabled:false});mesh(roofGeo,roof,0,height-.1,-4.15,g);
 box(-2,height+1.2,-1,1,2,1,'#e5ba9b',g);
 if(mansion){
  box(0,4.1,0,11.85,.22,7.25,'#f4ecd9',g);
  for(const wx of [-4,0,4]){box(wx,5.85,3.55,2.15,2.6,.2,'#f7efdd',g);box(wx,5.85,3.68,1.8,2.25,.08,'#739c9a',g);box(wx,5.85,3.76,.09,2.3,.08,'#ebe5cf',g);box(wx,5.85,3.76,1.8,.09,.08,'#ebe5cf',g);}
  box(0,4.35,4.25,6.6,.22,1.6,'#ece2cd',g);
  for(let i=-3.2;i<=3.2;i+=.4)box(i,4.95,5,.08,1.15,.08,'#f4eddc',g);box(0,5.53,5,6.7,.12,.16,'#e9dfca',g);
  for(const sx of [-5.15,5.15]){cyl(sx,3.7,3.8,.22,.26,7.4,'#f5eddc',10,g);box(sx,7.4,3.8,.68,.2,.7,'#e6dac2',g);}
  if(x>0){box(0,8.25,-.8,3.5,2.2,3,'#f0dfb4',g);const dome=mesh(new THREE.ConeGeometry(2.8,1.7,4),'#8b9c93',0,10.2,-.8,g);dome.rotation.y=Math.PI/4;}
  else {box(-4,5.8,-1.7,3.2,4.8,3.5,'#d2c6b5',g);for(let i=0;i<3;i++)box(-4.9+i*.9,8.4,-1.7,.6,.5,3.6,'#ede4d1',g);}
 }
 box(0,1.25,3.55,1.45,2.5,.18,'#718e7c',g);ball(.48,1.2,3.68,.07,'#e6c583',g);
 for(const wx of [-2.5,2.5]){box(wx,2.6,3.55,1.65,1.85,.2,'#f7e8ce',g);box(wx,2.6,3.68,1.3,1.5,.08,'#6f9692',g);box(wx,2.6,3.75,.08,1.5,.05,'#e9dfc7',g);box(wx,2.6,3.75,1.3,.08,.05,'#e9dfc7',g);box(wx,1.65,3.8,1.95,.3,.6,'#b77d5a',g);for(let i=0;i<5;i++)ball(wx-.7+i*.35,1.93,3.8,.22,i%2?'#e6b8b8':'#81a06c',g);}
 box(0,.08,5.6,2,.15,4.3,'#e6d8b8',g);box(0,.2,4,2,.35,.75,'#eddec0',g);
 const front=flip?-1:1;
 // Shaded porch, gravel garden, paving and hanging plants, as in the references.
 box(0,.06,6.5,10.5,.12,5.4,'#c4b498',g);box(0,.14,5.7,6,.13,4.2,'#ddd0b7',g);
 box(0,3.55,5.65,8.2,.16,4.4,'#b8c4bc',g);
 for(let i=-4;i<=4;i+=.4)box(i,3.65,5.65,.035,.035,4.4,'#d6ddd0',g);
 for(const sx of [-3.9,3.9]){box(sx,1.77,7.7,.11,3.55,.11,'#7e9288',g);box(sx,3.4,5.65,.12,.2,4.4,'#7e9288',g);}
 box(0,3.4,7.7,8,.2,.12,'#7e9288',g);
 for(const sx of [-3.1,3.1]){cyl(sx,2.7,6.4,.35,.22,.4,'#8b765c',10,g);for(let i=0;i<4;i++){const leaf=ball(sx+Math.sin(i*2)*.2,2.45-i*.12,6.4+Math.cos(i*2)*.2,.3,'#82a25f',g);leaf.scale.y=1.3;}cyl(sx,3.15,6.4,.012,.012,.6,'#778777',5,g);}
 obstacles.push({x,z,w:width+.8,d:7.8,h:mansion?11.1:7.8,kind:'house'});
 obstacles.push({x,z:z+front*5.65,w:8.2,d:4.4,h:3.68,minY:3.43,kind:'canopy'});
 const bounds=encloseGarden(x,z,front);houses.push({x,z,front,bounds,mansion});
 flowerBed(x-4.8,z+front*5.8,1.4,3);flowerBed(x+4.8,z+front*5.8,1.4,3);if(!mansion)tree(x+5.2,z-front*1,.65);
}
house(-13,-15,'#e6c58b','#bc785d',false);house(13,-15,'#b4cbbb','#ab6c54',false);house(-29,-16,'#d7b0a1','#8b9b82',false);house(29,-15,'#e9d8a8','#8b9c93',false,true);
house(-14,16,'#d7baa4','#8e9d88',true);house(14,16,'#c1cfb2','#bf8662',true);house(-30,16,'#e5dace','#9a796d',true,true);house(30,16,'#c1cfd0','#9a8268',true);
for(let i=0;i<62;i++){const angle=rand()*Math.PI*2;const radius=between(40,58);tree(Math.sin(angle)*radius,Math.cos(angle)*radius,between(.8,1.6));}
for(const [x,z] of [[-7,-31],[8,-31],[-11,32],[11,32],[-39,1],[40,2],[-22,-30],[24,30]])tree(x,z,.9);
for(let i=0;i<130;i++){let x=between(-48,48),z=between(-43,43);if((Math.abs(x)<11&&z>21&&z<42)||Math.abs(x)<5||Math.abs(z)<5||houses.some(h=>Math.abs(x-h.x)<6&&Math.abs(z-h.z)<7))continue;flower(x,z,['#f1dc9d','#e0aeaa','#e7cfdd'][i%3]);}
// The lake is the heart of a landscaped public square.
const parkBenches=[];
function bench(x,z,rotation=0,parent=scenery){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);
 for(let i=0;i<4;i++)box(0,.75,-.33+i*.22,2.7,.12,.17,'#a87d52',g);
 for(let i=0;i<3;i++)box(0,1.05+i*.22,.45,2.7,.14,.12,'#b18b5d',g);
 for(const sx of [-1.05,1.05]){box(sx,.38,0,.12,.75,.8,'#5f7569',g);box(sx,1.05,.45,.1,1.3,.1,'#5f7569',g);box(sx,.99,0,.12,.1,.8,'#5f7569',g);}
 return g;
}
const parkBase=cyl(0,.09,31,10.6,10.6,.18,'#c7bd9e',48);parkBase.scale.z=.98;
const parkPaving=cyl(0,.2,31,10.25,10.25,.12,'#e1d7bd',48);parkPaving.scale.z=.98;
const parkGrass=cyl(0,.28,31,8.65,8.65,.12,'#93b37c',48);parkGrass.scale.z=.92;
const walk=mesh(new THREE.RingGeometry(4.8,6.6,64),'#e7dcc3',0,.37,31);walk.rotation.x=-Math.PI/2;walk.scale.y=.82;
for(const [x,z,w,d] of [[0,24,2.6,6],[0,38,2.6,6],[-7.4,31,5.3,2],[7.4,31,5.3,2]])box(x,.34,z,w,.12,d,'#e7dcc3');
const pondBasin=cyl(0,.3,31,4.45,4.45,.35,'#b1b5a3',40);pondBasin.scale.z=.7;
const pond=cyl(0,.51,31,4,4,.06,'#79b8b3',40);pond.scale.z=.7;
for(let i=0;i<36;i++){const a=i*Math.PI/18;const stone=box(Math.sin(a)*4.25,.61,31+Math.cos(a)*2.98,.68,.23,.43,'#dedbc5');stone.rotation.y=a;}
for(let i=0;i<7;i++){cyl(between(-2.7,2.7),.56,31+between(-1.7,1.7),.3,.3,.03,'#73956b',7);}
for(const [x,z,r] of [[-7.3,28,-Math.PI/2],[7.3,28,Math.PI/2],[-7.3,34,-Math.PI/2],[7.3,34,Math.PI/2],[-3.6,38,0],[3.6,38,0]]){parkBenches.push(bench(x,z,r));obstacles.push({x,z,w:Math.abs(Math.cos(r))*2.7+Math.abs(Math.sin(r))*.9,d:Math.abs(Math.sin(r))*2.7+Math.abs(Math.cos(r))*.9,h:1.65,kind:'bench'});}
for(const [x,z] of [[-7,24],[7,24],[-7,38],[7,38]]){flowerBed(x,z,2.8,1.8);cyl(x,1.8,z,.065,.1,3.6,'#5b756b',8);box(x,3.7,z,.45,.55,.45,'#efdc9d');const top=mesh(new THREE.ConeGeometry(.44,.28,4),'#597368',x,4.13,z);top.rotation.y=Math.PI/4;}
for(const [x,z] of [[-8,40],[8,40]])tree(x,z,.7);
// Different courtyard objects make each address recognizable from the air.
function gardenDetails(h,index){
 const g=new THREE.Group();g.position.set(h.x,0,h.z);if(h.front<0)g.rotation.y=Math.PI;scenery.add(g);
 if(index===0){ // Reading garden: bench and a miniature book cabinet.
  bench(3.3,6.2,-Math.PI/2,g);box(-4.4,1.1,7.6,.16,2.2,.16,'#977858',g);box(-4.4,2,7.6,.9,1,.6,'#bd986e',g);box(-4.4,2,7.94,.72,.72,.03,'#759d95',g);
 }else if(index===1){ // Children's garden: swings, sandbox and colorful toys.
  box(3.4,.18,6.5,3.5,.36,2.7,'#b89064',g);box(3.4,.38,6.5,3.1,.06,2.3,'#e8cc88',g);
  for(const sx of [2,4.8])box(sx,1.7,7.5,.14,3.4,.14,'#b18b64',g);box(3.4,3.35,7.5,3.2,.16,.18,'#b18b64',g);
  for(const sx of [3,3.8])cyl(sx,2.15,7.5,.018,.018,2.3,'#68786c',6,g);box(3.4,1,7.5,1.15,.12,.55,'#da876b',g);
  ball(2.5,.65,6,.26,'#5fa9b5',g);box(4,.62,6,.4,.45,.4,'#debc67',g);
 }else if(index===2){ // Formal sculpture garden.
  cyl(3.6,.55,6.5,.65,.8,1.1,'#c8c9b6',8,g);cyl(3.6,1.15,6.5,.8,.8,.16,'#e8e4cc',8,g);
  const sculpture=mesh(new THREE.TorusKnotGeometry(.55,.15,48,6),'#a4b7b0',3.6,2.2,6.5,g);sculpture.rotation.z=.3;
 }else if(index===3){ // Mansion with a private pool and loungers.
  box(3.4,.22,6.3,3.8,.44,3.1,'#eae7d2',g);box(3.4,.46,6.3,3.35,.04,2.65,'#71bec3',g);
  for(const sx of [2.3,4.5]){box(sx,.5,8.6,.8,.18,1.6,'#e4d4ad',g);const back=box(sx,.85,9.1,.8,.7,.12,'#af9473',g);back.rotation.x=-.35;}
 }else if(index===4){ // Kitchen garden with raised beds and terracotta pots.
  for(const xx of [-3.4,3.4]){box(xx,.3,6.4,2.2,.6,2.8,'#ac8960',g);box(xx,.63,6.4,1.9,.06,2.5,'#6b6349',g);for(let j=0;j<6;j++)ball(xx+(j%2?-.5:.5),.8,5.6+Math.floor(j/2)*.8,.3,'#6c985f',g);}
 }else if(index===5){ // Tea garden: round table, chairs and large ceramic planters.
  cyl(3.5,.7,6.4,.08,.14,1.4,'#9b8263',8,g);cyl(3.5,1.4,6.4,1.05,1.05,.13,'#dbc59a',16,g);
  bench(3.5,8,0,g);for(const sx of [-4.8,4.8]){cyl(sx,.55,8,.45,.32,1.1,'#b98867',10,g);ball(sx,1.3,8,.62,'#7fa273',g);}
 }else if(index===6){ // Second mansion: sculpted hedges and a tiered fountain.
  cyl(-3.3,.2,6.4,1.25,1.3,.4,'#c9c9b6',16,g);cyl(-3.3,.43,6.4,1.1,1.1,.05,'#80bdba',16,g);cyl(-3.3,1.05,6.4,.15,.3,1.4,'#d9d8c3',10,g);cyl(-3.3,1.6,6.4,.65,.25,.3,'#e2dfcb',16,g);ball(-3.3,1.95,6.4,.23,'#d5d6c3',g);
  for(const sx of [-5,5]){cyl(sx,.35,8.5,.45,.35,.7,'#cab89a',8,g);ball(sx,1.3,8.5,.65,'#77946b',g);}
 }else{ // Family garden: picnic table, parasol and a little doghouse.
  box(3.5,1.1,6.5,2.8,.18,1.5,'#b89063',g);for(const zz of [5.3,7.7])box(3.5,.65,zz,3,.16,.45,'#b89063',g);cyl(3.5,1.7,6.5,.04,.04,3.4,'#a4906d',8,g);mesh(new THREE.ConeGeometry(1.7,.65,8),'#dda984',3.5,3.3,6.5,g);
  box(-3.8,.5,8.4,1.4,1,1.4,'#b9906a',g);const dogRoof=mesh(new THREE.ConeGeometry(1.25,.8,4),'#b57658',-3.8,1.35,8.4,g);dogRoof.rotation.y=Math.PI/4;box(-3.8,.34,9.12,.5,.68,.02,'#5b6050',g);
 }
}
houses.forEach(gardenDetails);
const home=new THREE.Vector3(0,3,39).multiplyScalar(WORLD_SCALE);const homeRing=mesh(new THREE.TorusGeometry(2.2,.07,6,48),'#f5deb1',0,.46,39);homeRing.rotation.x=-Math.PI/2;
const feederData=[
 [-15,2.05,-8.5,'Jardim das margaridas',0],
 [27,2.05,-8.5,'Varanda do sol',3],
 [-28,2.05,9.5,'Recanto das lavandas',6],
 [12,2.05,9.5,'Quintal dos ipês',5],
 [-31,2.05,-9.5,'Cantinho das rosas',2]
];
const feeders=feederData.map(([x,y,z,name,houseIndex],index)=>{
 const position=new THREE.Vector3(x,y,z).multiplyScalar(WORLD_SCALE);
 const suspension=3.4*WORLD_SCALE-position.y-2.44;
 const g=createFeeder({color:index%2?'#148b70':'#0753ae',suspension});g.position.copy(position);scene.add(g);
 const ring=mesh(new THREE.TorusGeometry(1.1,.025,5,40),'#f6dc8f',0,-.8,0,g);ring.rotation.x=-Math.PI/2;
 const marker=ball(0,2.7,0,.11,'#fff1b0',g);
 return {position,name,g,ring,marker,houseIndex,found:false,sip:0,index};
});
// Convert all scenery collision shapes once; the bird and feeders retain their own scale.
for(const o of obstacles)for(const key of ['x','z','w','d','h','r','minY'])if(o[key]!==undefined)o[key]*=WORLD_SCALE;
// Distant hills and clouds frame the playable neighborhood.
for(let i=0;i<16;i++){const a=i*Math.PI/8;let hill=ball(Math.sin(a)*90,1,Math.cos(a)*90,between(15,25),i%2?'#94b79d':'#a8c4ab');hill.scale.y*=.65;}
const clouds=[];for(let i=0;i<12;i++){const g=new THREE.Group();g.userData.dynamic=true;g.position.set(between(-80,80),between(26,38),between(-80,30));scenery.add(g);for(let j=0;j<4;j++){let m=ball(j*2,rand(),0,between(2,3),'#eff0db',g);m.castShadow=false;m.scale.y=.5;}clouds.push(g);}
const dustCount=100,dustPositions=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPositions[i*3]=between(-40,40);dustPositions[i*3+1]=between(1,12);dustPositions[i*3+2]=between(-35,35);}const dustGeo=new THREE.BufferGeometry();dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPositions,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:'#fff4c4',size:.065,transparent:true,opacity:.7}));scenery.add(dust);

// Instance repeated static scenery so the larger, planted gardens remain lightweight.
function batchScenery(){
 scenery.updateMatrixWorld(true);
 const inverseWorld=scenery.matrixWorld.clone().invert(),batches=new Map();
 scenery.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return;
  for(let p=o;p&&p!==scenery;p=p.parent)if(p.userData.dynamic)return;
  const key=o.geometry.uuid+o.material.uuid;
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
 });
 for(const objects of batches.values()){
  if(objects.length<3)continue;
  const instanced=new THREE.InstancedMesh(objects[0].geometry,objects[0].material,objects.length);
  instanced.castShadow=true;instanced.receiveShadow=true;
  objects.forEach((o,i)=>{instanced.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(inverseWorld,o.matrixWorld));o.removeFromParent();});
  instanced.computeBoundingSphere();scenery.add(instanced);
 }
}
batchScenery();

const bird=new THREE.Group();scene.add(bird);bird.position.copy(home);let mixer,model;
let state='intro',ready=false,yaw=0,pitch=0,energy=100,visits=0,completed=false,returned=false;
let zoomDistance=6.5,smoothedZoom=6.5;
function changeZoom(delta,mode=0){const pixels=delta*(mode===1?16:mode===2?innerHeight:1);zoomDistance=THREE.MathUtils.clamp(zoomDistance*Math.exp(pixels*.0015),2.4,24);}
const velocity=new THREE.Vector3(),keys=new Set(),clock=new THREE.Clock();let elapsed=0;
const temp=new THREE.Vector3(),targetCamera=new THREE.Vector3(),lookAt=new THREE.Vector3();
async function loadBird(){try{const gltf=await new GLTFLoader().loadAsync('/models/hummingbird.glb');model=gltf.scene;
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.material){o.material.side=THREE.DoubleSide;o.material.roughness=.68;}}});
 const container=new THREE.Group();container.add(model);bird.add(container);container.rotation.y=Math.PI;
 const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 model.position.sub(center);container.scale.setScalar(1.9/Math.max(size.x,size.y,size.z));
 // The source uses a posed rig. Keep the wing/tail animation, excluding animated world rotation.
 if(gltf.animations.length){mixer=new THREE.AnimationMixer(model);const clip=gltf.animations[0].clone();clip.tracks=clip.tracks.filter(t=>!t.name.startsWith('Armature.')&&!t.name.startsWith('Bone.position')&&!t.name.startsWith('Bone.quaternion'));mixer.clipAction(clip).play();mixer.timeScale=8;}
 ready=true;$('start').disabled=false;$('start').textContent='Começar a voar';$('loading').textContent='Seu jardim está pronto. Voe no seu ritmo.';
 }catch(err){console.error(err);$('loading').textContent='Não foi possível carregar a ave. Recarregue a página para tentar novamente.';}}
loadBird();

function reset(){feeders.forEach(f=>{f.found=false;f.sip=0;f.ring.material=mat('#f6dc8f');});visits=0;energy=100;completed=false;returned=false;bird.position.copy(home);velocity.set(0,0,0);yaw=0;pitch=0;zoomDistance=6.5;smoothedZoom=6.5;updateProgress();}
function start(){if(!ready)return;state='playing';$('intro').hidden=true;$('scene-label').hidden=true;$('hud').hidden=false;$('pause').hidden=false;$('pause-panel').hidden=true;$('finish').hidden=true;keys.clear();camera.position.copy(bird.position).add(new THREE.Vector3(0,2.4,7));}
function pause(){if(state!=='playing')return;state='paused';keys.clear();$('pause-panel').hidden=false;}
function resume(){state='playing';$('pause-panel').hidden=true;keys.clear();}
$('start').onclick=()=>{reset();start();};$('pause').onclick=pause;$('resume').onclick=resume;
for(const id of ['restart','again'])$(id).onclick=()=>{reset();start();};
$('continue').onclick=()=>{$('finish').hidden=true;state='playing';};
document.querySelector('.brand').onclick=e=>{e.preventDefault();if(state==='playing')pause();};
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Escape'){state==='playing'?pause():state==='paused'?resume():null;return;}if(state==='playing')keys.add(e.code);});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
let dragging=false,lastMouseX=0,lastMouseY=0;
canvas.addEventListener('wheel',e=>{if(state==='playing'){e.preventDefault();changeZoom(e.deltaY,e.deltaMode);}},{passive:false});
canvas.addEventListener('pointerdown',e=>{if(state==='playing'){dragging=true;lastMouseX=e.clientX;lastMouseY=e.clientY;canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener('pointermove',e=>{if(dragging&&state==='playing'){yaw-=(e.clientX-lastMouseX)*.005;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastMouseY)*.003,-.5,.55);lastMouseX=e.clientX;lastMouseY=e.clientY;}});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('lostpointercapture',()=>dragging=false);
function updateProgress(){$('count').textContent=`${visits} / 5`;$('flowers').innerHTML=feeders.map(f=>`<span class="${f.found?'found':''}">✿</span>`).join('');$('quest-title').textContent=visits===5?'Leve as descobertas para casa':'Siga o perfume das flores';$('quest-text').textContent=visits===5?'Volte à praça junto ao lago para concluir o passeio.':'Descubra os bebedouros escondidos nos jardins.';}
function collide(next){for(const o of obstacles){if(next.y>o.h+.3||next.y<(o.minY??0)-.3)continue;if(o.r){const dx=next.x-o.x,dz=next.z-o.z;const d=Math.hypot(dx,dz);if(d<o.r+.45){next.x=o.x+dx/(d||1)*(o.r+.45);next.z=o.z+dz/(d||1)*(o.r+.45);}}else if(Math.abs(next.x-o.x)<o.w/2+.4&&Math.abs(next.z-o.z)<o.d/2+.4){const dx=next.x-o.x,dz=next.z-o.z,px=o.w/2+.4-Math.abs(dx),pz=o.d/2+.4-Math.abs(dz);if(px<pz){next.x=o.x+Math.sign(dx||1)*(o.w/2+.4);velocity.x=0;}else{next.z=o.z+Math.sign(dz||1)*(o.d/2+.4);velocity.z=0;}}}next.x=THREE.MathUtils.clamp(next.x,-47*WORLD_SCALE,47*WORLD_SCALE);next.z=THREE.MathUtils.clamp(next.z,-43*WORLD_SCALE,43*WORLD_SCALE);next.y=THREE.MathUtils.clamp(next.y,.9,18*WORLD_SCALE);}
let audioCtx,soundOn=false,lastChirp=0;
function tone(freq,at,duration,volume){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(freq*.7,at+duration);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(volume,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(audioCtx.destination);o.start(at);o.stop(at+duration+.02);}
$('sound').onclick=()=>{audioCtx??=new AudioContext();audioCtx.resume();soundOn=!soundOn;$('sound').textContent=soundOn?'Som ligado':'Som desligado';$('sound').setAttribute('aria-label',soundOn?'Desativar sons do jardim':'Ativar sons do jardim');if(soundOn)tone(1300,audioCtx.currentTime,.18,.025);};
function chime(){if(!soundOn)return;[660,880,1100].forEach((n,i)=>tone(n,audioCtx.currentTime+i*.13,.4,.045));}
function update(dt){elapsed+=dt;if(mixer && state!=='paused')mixer.update(dt);clouds.forEach(c=>{c.position.x+=dt*.12;if(c.position.x>95)c.position.x=-95;});feeders.forEach(f=>{f.marker.position.y=2.7+Math.sin(elapsed*2+f.index)*.15;f.ring.rotation.z=elapsed*.3;});dust.rotation.y=elapsed*.003;
 if(state==='intro'){bird.position.set(8,14+Math.sin(elapsed*1.8)*.08,44);bird.rotation.set(0,-.55,0);camera.position.set(45+Math.sin(elapsed*.06)*3,34,91);camera.lookAt(-3,7,-15);return;}
 if(state!=='playing')return;
 const turn=(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)-(keys.has('KeyD')||keys.has('ArrowRight')?1:0);yaw+=turn*dt*1.55;
 const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
 const vertical=(keys.has('Space')?1:0)-(keys.has('ShiftLeft')||keys.has('ShiftRight')?1:0);
 const fatigue=THREE.MathUtils.lerp(.4,1,THREE.MathUtils.clamp(energy/25,0,1));
 const flightSpeed=keys.has('KeyE')?3:30*fatigue;
 temp.set(-Math.sin(yaw)*forward*flightSpeed,vertical*10*fatigue,-Math.cos(yaw)*forward*flightSpeed);velocity.lerp(temp,1-Math.exp(-dt*(forward||vertical?7:12)));
 // Substeps prevent the faster flight from tunneling through thin garden walls.
 const steps=Math.max(1,Math.ceil(velocity.length()*dt/.2));
 for(let step=0;step<steps;step++){const next=bird.position.clone().addScaledVector(velocity,dt/steps);collide(next);bird.position.copy(next);}bird.rotation.set(forward*.06,yaw,turn*-.13);
 energy=THREE.MathUtils.clamp(energy-(forward||vertical?4.5:.5)*dt,0,100);
 let nearest=null,dist=Infinity;for(const f of feeders){const d=bird.position.distanceTo(f.position);if(d<dist){dist=d;nearest=f;}}
 let hint='Solte as teclas para pairar. O jardim não tem pressa.';
 if(dist<2.1){hint=`${nearest.name} · segure E para beber`;
  if(keys.has('KeyE')){velocity.multiplyScalar(Math.exp(-dt*10));nearest.sip+=dt;energy=Math.min(100,energy+32*dt);hint=`Saboreando o néctar… ${Math.min(100,Math.round(nearest.sip/1.5*100))}%`;if(nearest.sip>=1.5){if(!nearest.found){nearest.found=true;visits++;nearest.ring.material=mat('#a7cf9c');updateProgress();chime();}hint='Que delícia. Suas asas estão renovadas!';}}
  else nearest.sip=0;
 }else{feeders.forEach(f=>f.sip=0);const unseen=feeders.filter(f=>!f.found).sort((a,b)=>bird.position.distanceTo(a.position)-bird.position.distanceTo(b.position))[0];if(unseen){const delta=unseen.position.y-bird.position.y;hint=`${unseen.name} · ${Math.round(bird.position.distanceTo(unseen.position))} m${delta>1.8?' · um pouco mais alto':delta<-1.8?' · um pouco mais baixo':''}`;}}
 if(visits===5){hint='Volte à praça do lago, no círculo dourado.';if(bird.position.distanceTo(home)<3&&!completed){completed=true;state='finished';keys.clear();$('finish').hidden=false;chime();}else if(completed)hint='Todos os jardins descobertos. Voe à vontade.';}
 if(Math.abs(bird.position.x)>46*WORLD_SCALE||Math.abs(bird.position.z)>42*WORLD_SCALE)hint='O bairro termina aqui. Há mais jardins na outra direção.';
 if(energy<25&&dist>=2.1)hint='Fôlego baixo · procure néctar. '+hint;
 $('energy').style.background=energy<25?'#ce7953':'#80a579';
 $('hint').textContent=hint;$('energy').style.width=`${energy}%`;$('energy-value').textContent=`${Math.round(energy)}%`;
 smoothedZoom=THREE.MathUtils.lerp(smoothedZoom,zoomDistance,1-Math.exp(-dt*9));
 targetCamera.set(Math.sin(yaw)*smoothedZoom,smoothedZoom*(.32+pitch*.5),Math.cos(yaw)*smoothedZoom).add(bird.position);targetCamera.y=Math.max(targetCamera.y,.6);
 lookAt.copy(bird.position).add(new THREE.Vector3(0,.2,0));
 camera.position.lerp(targetCamera,1-Math.exp(-dt*10));
 keepCameraOutsideWalls(lookAt,camera.position);camera.lookAt(lookAt);
 if(soundOn&&elapsed-lastChirp>4){lastChirp=elapsed;tone(1600+rand()*900,audioCtx.currentTime,.2,.018);tone(2100,audioCtx.currentTime+.25,.12,.012);}
}
const cameraRay=new THREE.Ray(),cameraBox=new THREE.Box3(),cameraHit=new THREE.Vector3();
function keepCameraOutsideWalls(origin,destination){
 const direction=destination.clone().sub(origin),distance=direction.length();if(distance<.1)return;
 cameraRay.set(origin,direction.normalize());let limit=distance;
 for(const o of obstacles){if(o.r)continue;
  cameraBox.min.set(o.x-o.w/2-.12,(o.minY??0)-.12,o.z-o.d/2-.12);
  cameraBox.max.set(o.x+o.w/2+.12,o.h+.12,o.z+o.d/2+.12);
  if(!cameraBox.containsPoint(origin)&&cameraRay.intersectBox(cameraBox,cameraHit))limit=Math.min(limit,Math.max(.35,origin.distanceTo(cameraHit)-.2));
 }
 destination.copy(origin).addScaledVector(direction,limit);
}
const mapCtx=$('map').getContext('2d');
function drawMap(){const c=mapCtx,scale=1.65/WORLD_SCALE,px=x=>90+x*scale,pz=z=>90+z*scale;c.clearRect(0,0,180,180);c.fillStyle='#dce7ca';c.beginPath();c.roundRect(0,0,180,180,8);c.fill();c.strokeStyle='#faf1d7';c.lineWidth=8;c.beginPath();c.moveTo(90,8);c.lineTo(90,172);c.moveTo(8,90);c.lineTo(172,90);c.stroke();c.fillStyle='#a0b694';houses.forEach(h=>{c.fillStyle='#a0b694';c.fillRect(px(h.x*WORLD_SCALE)-6,pz(h.z*WORLD_SCALE)-6,12,11);c.strokeStyle='#b4b59f';c.lineWidth=.8;c.strokeRect(px(h.bounds.minX*WORLD_SCALE),pz(h.bounds.minZ*WORLD_SCALE),(h.bounds.maxX-h.bounds.minX)*1.65,(h.bounds.maxZ-h.bounds.minZ)*1.65);});c.strokeStyle='#bc9861';c.lineWidth=1.5;c.beginPath();c.arc(px(home.x),pz(home.z),5,0,Math.PI*2);c.stroke();feeders.forEach(f=>{c.fillStyle=f.found?'#6a9867':'#c26c50';c.beginPath();c.arc(px(f.position.x),pz(f.position.z),3.4,0,Math.PI*2);c.fill();});c.save();c.translate(px(bird.position.x),pz(bird.position.z));c.rotate(-yaw);c.fillStyle='#244c40';c.beginPath();c.moveTo(0,-6);c.lineTo(-4,5);c.lineTo(0,3);c.lineTo(4,5);c.closePath();c.fill();c.restore();}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.1);update(dt);drawMap();renderer.render(scene,camera);}frame();
