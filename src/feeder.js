import * as THREE from 'three';

// Modeled from the user's photos: blue/green molded plastic, clear reservoir,
// red liquid, scalloped trumpet flowers, three perches and a hanging hook.
export function createFeeder({color='#0753ae',suspension=1.4}={}) {
  const group=new THREE.Group();
  group.name='Bebedouro inspirado nas fotos';
  const plastic=new THREE.MeshStandardMaterial({color,roughness:.32,metalness:.05});
  const metal=new THREE.MeshStandardMaterial({color:'#515a60',roughness:.5,metalness:.65});
  function part(geo,material,x=0,y=0,z=0,parent=group){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function lathe(profile,material){return part(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),32),material);}
  function tube(points,r,material,parent=group){return part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,r,6,false),material,0,0,0,parent);}
  // Continuous sculpted base and shallow tray, with a tapered reservoir socket.
  lathe([[0,-.52],[.72,-.52],[.74,-.44],[.69,-.35],[.54,-.32],[.4,.05],[.39,.24],[.37,.29],[0,.29]],plastic);
  const red=new THREE.MeshPhysicalMaterial({color:'#d51125',roughness:.2,metalness:0,clearcoat:1});
  part(new THREE.CylinderGeometry(.352,.352,1.12,32),red,0,.88,0);
  part(new THREE.CylinderGeometry(.357,.357,.015,32),new THREE.MeshStandardMaterial({color:'#f33a46',roughness:.2}),0,1.447,0);
  const glass=new THREE.MeshPhysicalMaterial({color:'#e3f7fc',transparent:true,opacity:.21,roughness:.08,metalness:.05,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
  const reservoir=lathe([[.37,.24],[.39,.3],[.39,1.52],[.37,1.65],[.29,1.72]],glass);reservoir.castShadow=false;
  // A thin specular streak makes the clear plastic legible without expensive refraction.
  const shine=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.26,depthWrite:false});
  const stripe=part(new THREE.CylinderGeometry(.396,.396,1.15,32,1,true,.28,.045),shine,0,.98,0);stripe.castShadow=false;
  lathe([[0,1.68],[.48,1.68],[.5,1.73],[.46,1.79],[.31,1.9],[.23,2],[.22,2.06],[0,2.06]],plastic);
  // Small flutes around the cap lip and ribs down the base.
  for(let i=0;i<12;i++){const a=i*Math.PI/6;part(new THREE.SphereGeometry(.033,6,4),plastic,Math.sin(a)*.46,1.76,Math.cos(a)*.46);}
  part(new THREE.CylinderGeometry(.065,.075,.15,12),metal,0,2.13,0);
  tube([[0,2.17,0],[.04,2.25,0],[.09,2.35,0],[.04,2.44,0],[-.07,2.43,0],[-.11,2.34,0]],.022,metal);
  part(new THREE.CylinderGeometry(.009,.009,suspension,6),metal,0,2.44+suspension/2,0);
  const flowerColors=['#e43979','#f4c925','#65bec4'];
  for(let i=0;i<3;i++){
    const arm=new THREE.Group();arm.rotation.y=i*Math.PI*2/3;group.add(arm);
    const bloom=new THREE.MeshStandardMaterial({color:flowerColors[i],roughness:.42,side:THREE.DoubleSide});
    const stem=part(new THREE.ConeGeometry(.15,.3,12),plastic,0,-.07,.48,arm);stem.rotation.x=Math.PI/2;
    const verts=[],indices=[],segments=60;
    for(let ring=0;ring<4;ring++)for(let n=0;n<=segments;n++){
      const a=n/segments*Math.PI*2,t=ring/3,r=.055+t*(.245+.035*Math.cos(a*10));
      verts.push(Math.cos(a)*r,Math.sin(a)*r-.02,.59+t*.15+Math.sin(a*10)*.012*t);
    }
    for(let ring=0;ring<3;ring++)for(let n=0;n<segments;n++){const v=ring*(segments+1)+n;indices.push(v,v+1,v+segments+1,v+1,v+segments+2,v+segments+1);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();part(geo,bloom,0,0,0,arm);
    const port=part(new THREE.CylinderGeometry(.065,.065,.04,12),new THREE.MeshStandardMaterial({color:'#382e25',roughness:1}),0,-.02,.59,arm);port.rotation.x=Math.PI/2;
    tube([[-.23,-.43,.56],[-.34,-.61,.83],[-.32,-.63,1.02],[.32,-.63,1.02],[.34,-.61,.83],[.23,-.43,.56]],.029,plastic,arm);
    tube([[0,.17,.39],[0,-.08,.47],[0,-.34,.67]],.042,plastic,arm);
  }
  return group;
}
