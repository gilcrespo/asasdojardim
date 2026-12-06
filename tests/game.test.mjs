import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as Three from 'three';
import { createFeeder } from '../src/feeder.js';

// Run the actual game update loop with rendering/DOM replaced by lightweight stubs.
// Browser QA separately covers the real renderer and supplied GLB.
const elements=new Map();
const context2d=new Proxy({}, {get:()=>()=>{},set:()=>true});
function element(id){if(!elements.has(id))elements.set(id,{hidden:false,style:{},textContent:'',innerHTML:'',addEventListener(){},setAttribute(){},getContext(){return context2d;}});return elements.get(id);}
class Renderer {constructor(){this.shadowMap={};}setPixelRatio(){}setSize(){}render(){}}
const scope=vm.createContext({console,THREE:{...Three,WebGLRenderer:Renderer},createFeeder,GLTFLoader:class{},document:{getElementById:element,querySelector:element,addEventListener(){}},devicePixelRatio:1,innerWidth:1280,innerHeight:800,addEventListener(){},requestAnimationFrame(){},performance,assert});
let source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'').replace('loadBird();','ready=true;');
source+=`
assert.equal(houses.filter(h=>h.mansion).length,2,'Neighborhood must contain exactly two mansions');
assert.equal(parkBenches.length,6,'The lake square must have benches around the water');
reset(); start();
keys.add('KeyW'); for(let i=0;i<60;i++)update(1/60);
assert(bird.position.z<home.z-24,'Faster flight must cover at least 24 units in the first second');
pause(); const stopped=bird.position.clone(); update(.05);
assert(bird.position.equals(stopped),'Pause must stop player movement');
assert.equal(keys.size,0,'Pause must clear held controls'); resume();
reset(); state='playing';
for(const f of feeders){
 bird.position.copy(f.position);keys.add('KeyE');
 for(let i=0;i<40;i++)update(.05);
 const countBefore=visits;
 for(let i=0;i<40;i++)update(.05);
 assert.equal(visits,countBefore,'Revisiting must not double-count nectar');
 keys.clear();
}
assert.equal(visits,5);assert.equal(state,'playing','Must return home before completion');
bird.position.copy(home);update(.05);assert.equal(state,'finished');assert.equal(completed,true);
assert.equal($('finish').hidden,false,'Completion dialog must appear');
reset();assert.equal(visits,0);assert.equal(completed,false);assert(feeders.every(f=>!f.found));
let beyond=new THREE.Vector3(1000,100,-1000);collide(beyond);assert.equal(beyond.x,141);assert.equal(beyond.y,54);assert.equal(beyond.z,-129);
let wall=new THREE.Vector3(-39,3,-45);collide(wall);assert(Math.abs(wall.x+39)>=13.59||Math.abs(wall.z+45)>=12.09,'House collision must push player outside');
for(const f of feeders){const b=houses[f.houseIndex].bounds;assert(f.position.x>b.minX*WORLD_SCALE&&f.position.x<b.maxX*WORLD_SCALE&&f.position.z>b.minZ*WORLD_SCALE&&f.position.z<b.maxZ*WORLD_SCALE,'Every feeder must be inside its own enclosed garden');const p=f.position.clone();collide(p);assert(p.distanceTo(f.position)<.001,'Feeder must be reachable without intersecting geometry');}
changeZoom(-500);assert(zoomDistance<6.5);changeZoom(-100000);assert.equal(zoomDistance,2.4);changeZoom(100000);assert.equal(zoomDistance,24);reset();
const sideWall=obstacles.find(o=>o.kind==='wall'&&o.w<o.d);state='playing';bird.position.set(sideWall.x-sideWall.w/2-2,2,sideWall.z);yaw=-Math.PI/2;keys.add('KeyW');for(let i=0;i<20;i++)update(.05);assert(bird.position.x<sideWall.x-sideWall.w/2,'Fast flight must not tunnel through a wall');
bird.position.y=sideWall.h+1;velocity.set(0,0,0);for(let i=0;i<6;i++)update(.05);assert(bird.position.x>sideWall.x,'Bird must be able to fly over the wall');
const cameraOrigin=new THREE.Vector3(sideWall.x-2,2,sideWall.z),behindWall=new THREE.Vector3(sideWall.x+5,2,sideWall.z);keepCameraOutsideWalls(cameraOrigin,behindWall);assert(behindWall.x<sideWall.x,'Camera must stop before the wall');
reset();state='playing';keys.clear();keys.add('KeyW');for(let i=0;i<500;i++)update(.05);assert.equal(energy,0,'Continuous flight must deplete energy in about 22 seconds');
bird.position.copy(home);velocity.set(0,0,0);yaw=0;for(let i=0;i<20;i++)update(.05);assert(bird.position.z<home.z-8,'Even without energy the bird must be able to reach nectar');
keys.clear();bird.position.copy(feeders[0].position);velocity.set(0,0,0);keys.add('KeyE');for(let i=0;i<80;i++)update(.05);assert(energy>99,'Nectar must fully restore energy');
keys.clear();const afterDrink=energy;for(let i=0;i<20;i++)update(.05);assert(energy<afterDrink,'Hovering must not recharge energy automatically');
console.log('PASS: two mansions, lake square, faster flight, zoom, garden reachability, collisions, faster energy depletion, nectar recovery, no stranding, full completion and restart.');
`;
vm.runInContext(source,scope);
