import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bbbd0);
scene.fog = new THREE.Fog(0x8bbbd0, 90, 360);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 700);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8f5ff,0x354052,2.0));
// Soft procedural clouds and a warm coastal sun
const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(13,24,16),new THREE.MeshBasicMaterial({color:0xffe2a8}));
sunDisc.position.set(-145,105,-290); scene.add(sunDisc);
const cloudMat = new THREE.MeshStandardMaterial({color:0xf3fbff,roughness:1});
for(let i=0;i<18;i++){
  const cloud=new THREE.Group();
  const cx=-240+Math.random()*480, cy=65+Math.random()*65, cz=-260+Math.random()*100;
  for(let j=0;j<4;j++){
    const puff=new THREE.Mesh(new THREE.SphereGeometry(5+Math.random()*5,10,8),cloudMat);
    puff.position.set((j-1.5)*6,Math.random()*3,Math.random()*5); cloud.add(puff);
  }
  cloud.position.set(cx,cy,cz); scene.add(cloud);
}

const sun = new THREE.DirectionalLight(0xffedcf,2.1);
sun.position.set(-70,110,55); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-150; sun.shadow.camera.right=150;
sun.shadow.camera.top=150; sun.shadow.camera.bottom=-150;
sun.shadow.bias=-0.00015; scene.add(sun);

const mat=(c,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const asphalt=mat(0x303a45), sidewalk=mat(0x9aa5a8), white=mat(0xe5e5d7), glass=mat(0x183c50,.25,.25);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat(0x718b7d)); ground.rotation.x=-Math.PI/2; ground.position.y=-.15; ground.receiveShadow=true; scene.add(ground);

// coastal water and beach edge
const sea=new THREE.Mesh(new THREE.PlaneGeometry(600,95),mat(0x168ba9,.3,.1)); sea.rotation.x=-Math.PI/2; sea.position.set(0,-.1,-210); scene.add(sea);
const beach=new THREE.Mesh(new THREE.PlaneGeometry(600,22),mat(0xd9c28f)); beach.rotation.x=-Math.PI/2; beach.position.set(0,-.08,-154); scene.add(beach);

// road grid
const roads=[];
function road(x,z,w,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.12,d),asphalt);m.position.set(x,0,z);m.receiveShadow=true;scene.add(m);roads.push(m)}
for(let x=-180;x<=180;x+=60) road(x,0,13,390);
for(let z=-180;z<=180;z+=60) road(0,z,390,13);
for(let x=-180;x<=180;x+=60) for(let z=-180;z<=180;z+=60){
  const line=new THREE.Mesh(new THREE.BoxGeometry(.22,.03,8),white);line.position.set(x,.08,z+12);scene.add(line);
  const line2=new THREE.Mesh(new THREE.BoxGeometry(8,.03,.22),white);line2.position.set(x+12,.08,z);scene.add(line2);
}

// blocks with varied towers, storefronts, palms
const buildings=[];
for(let x=-150;x<=150;x+=60) for(let z=-150;z<=150;z+=60){
 if(z < -145) continue;
 const count=1+Math.floor(Math.random()*3);
 for(let k=0;k<count;k++){
  const bx=x+(Math.random()-.5)*31, bz=z+(Math.random()-.5)*31;
  const w=12+Math.random()*15, d=12+Math.random()*15, h=10+Math.random()*42;
  const colors=[0xd8d2c4,0xb8c5c9,0x9dabb2,0xe4c9a6,0x778c9c];
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(colors[Math.floor(Math.random()*colors.length)]));
  b.position.set(bx,h/2,bz);b.castShadow=true;b.receiveShadow=true;scene.add(b);buildings.push(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.3,.5,d+.3),mat(0x465763));roof.position.set(bx,h+.15,bz);scene.add(roof);
  for(let y=3;y<h-2;y+=3.8) {
   for(let sx=-w/2+2;sx<w/2-1;sx+=3.6){
    for(const side of [-1,1]){
      const win=new THREE.Mesh(new THREE.BoxGeometry(1.45,1.35,.09),glass);
      win.position.set(bx+sx,y,bz+side*(d/2+.06));scene.add(win);
    }
   }
   for(let sz=-d/2+2;sz<d/2-1;sz+=3.6){
    for(const side of [-1,1]){
      const win=new THREE.Mesh(new THREE.BoxGeometry(.09,1.35,1.45),glass);
      win.position.set(bx+side*(w/2+.06),y,bz+sz);scene.add(win);
    }
   }
  }
  // rooftop equipment and a thin decorative facade band
  const roofUnit=new THREE.Mesh(new THREE.BoxGeometry(w*.32,1.1,d*.28),mat(0x687983));
  roofUnit.position.set(bx,h+.8,bz);scene.add(roofUnit);
  const band=new THREE.Mesh(new THREE.BoxGeometry(w+.12,.22,d+.12),mat(0x596e78));
  band.position.set(bx,h*.58,bz);scene.add(band);
 }
}


// Crosswalk stripes at major intersections
const stripeMat=mat(0xf4f0dc);
for(let x=-180;x<=180;x+=60) for(let z=-180;z<=180;z+=60){
  for(let k=-3;k<=3;k++){
    const a=new THREE.Mesh(new THREE.BoxGeometry(.9,.035,5.5),stripeMat);
    a.position.set(x+k*1.35,.12,z-9.5);scene.add(a);
    const b=new THREE.Mesh(new THREE.BoxGeometry(5.5,.035,.9),stripeMat);
    b.position.set(x-9.5,.12,z+k*1.35);scene.add(b);
  }
}
// Coastal promenade, benches and low planters
const boardwalk=new THREE.Mesh(new THREE.BoxGeometry(600,.28,7),mat(0x9b8060));
boardwalk.position.set(0,.05,-139);scene.add(boardwalk);
for(let x=-260;x<=260;x+=26){
  const planter=new THREE.Mesh(new THREE.BoxGeometry(5,.65,2.2),mat(0x8c9b82));
  planter.position.set(x,.35,-132);scene.add(planter);
  const bench=new THREE.Group();
  const seat=new THREE.Mesh(new THREE.BoxGeometry(2.6,.18,.7),mat(0x79583e));seat.position.y=.8;bench.add(seat);
  for(const xx of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.8,.16),mat(0x303b42));leg.position.set(xx,.4,0);bench.add(leg);}
  bench.position.set(x+9,0,-132);scene.add(bench);
}
\n// street lamps
for(let x=-180;x<=180;x+=30) for(let z=-180;z<=180;z+=60){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,6,8),mat(0x303b42));pole.position.set(x,3,z+9);scene.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(2,.12,.12),mat(0x303b42));arm.position.set(x+1,5.8,z+9);scene.add(arm);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.28,8,8),new THREE.MeshBasicMaterial({color:0xffe7a1}));bulb.position.set(x+1.8,5.7,z+9);scene.add(bulb);
}

// palms near coast
function palm(x,z){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,8,7),mat(0x806044));trunk.position.set(x,4,z);trunk.rotation.z=.08;scene.add(trunk);
 for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.65,6,5),mat(0x1b7654));leaf.position.set(x+Math.cos(i)*2,8.1,z+Math.sin(i)*2);leaf.rotation.z=Math.PI/2.7;leaf.rotation.y=i;scene.add(leaf)}
}
for(let x=-270;x<=270;x+=22) palm(x,-145+Math.random()*5);

// player pedestrian
const person=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(0x19a6bb));body.position.y=1.25;person.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xd7a47c));head.position.y=2.15;person.add(head);
scene.add(person); person.position.set(0,0,8);

// player car
const car=new THREE.Group();
const chassis=new THREE.Mesh(new THREE.BoxGeometry(2.2,.65,4.3),mat(0x12a9c7,.3,.35));chassis.position.y=.65;car.add(chassis);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.8,2.0),glass);cabin.position.set(0,1.35,-.25);car.add(cabin);
for(const x of [-1.05,1.05])for(const z of [-1.35,1.35]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.25,12),mat(0x15191d));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.42,z);car.add(wheel);
}

for(const side of [-.7,.7]){
  const headlamp=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,.08),new THREE.MeshStandardMaterial({color:0xfff3cc,emissive:0xffd36b,emissiveIntensity:1.4}));
  headlamp.position.set(side,.78,-2.17);car.add(headlamp);
  const tail=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.08),new THREE.MeshStandardMaterial({color:0xff3028,emissive:0xff1208,emissiveIntensity:.8}));
  tail.position.set(side,.78,2.17);car.add(tail);
}
\nscene.add(car);car.position.set(4,0,8);car.visible=false;

// ambient traffic
const traffic=[];
for(let i=0;i<9;i++){
 const v=new THREE.Group();const c=new THREE.Mesh(new THREE.BoxGeometry(1.7,.65,3.2),mat([0xe7e7e7,0xc34d48,0x253b58,0xd8b84e][i%4]));c.position.y=.6;v.add(c);
 const top=new THREE.Mesh(new THREE.BoxGeometry(1.35,.65,1.5),glass);top.position.set(0,1.2,-.1);v.add(top);
 v.position.set(-175+Math.random()*350,0,-180+Math.random()*340);v.userData.speed=5+Math.random()*5;scene.add(v);traffic.push(v);
}

// decorative pedestrians
const walkers=[];
for(let i=0;i<22;i++){
 const p=new THREE.Group();const shirt=mat([0xe35f55,0xf1c75b,0x4c85b8,0x5a9b73][i%4]);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.65,3,6),shirt);torso.position.y=.95;p.add(torso);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),mat(0xc9916b));h.position.y=1.65;p.add(h);
 p.position.set(-170+Math.random()*340,0,-170+Math.random()*340);p.userData.phase=Math.random()*6.28;p.userData.dir=Math.random()*6.28;scene.add(p);walkers.push(p);
}

let inCar=false, speed=0, heading=0, joy={x:0,y:0}, gas=false, brake=false, jump=0;
const mode=document.querySelector('#mode'), speedEl=document.querySelector('#speed');
document.querySelector('#enterCar').onclick=()=>{inCar=!inCar;person.visible=!inCar;car.visible=inCar;if(inCar){car.position.copy(person.position);car.rotation.y=heading;}else{person.position.copy(car.position);person.position.x+=2;heading=car.rotation.y;speed=0;}mode.textContent=inCar?'ЗА РУЛЁМ':'ПЕШКОМ';};
document.querySelector('#drive').addEventListener('touchstart',e=>{e.preventDefault();gas=true},{passive:false});
document.querySelector('#drive').addEventListener('touchend',()=>gas=false);
document.querySelector('#drive').addEventListener('mousedown',()=>gas=true);document.querySelector('#drive').addEventListener('mouseup',()=>gas=false);
document.querySelector('#brake').addEventListener('touchstart',e=>{e.preventDefault();brake=true},{passive:false});document.querySelector('#brake').addEventListener('touchend',()=>brake=false);
document.querySelector('#brake').addEventListener('mousedown',()=>brake=true);document.querySelector('#brake').addEventListener('mouseup',()=>brake=false);
document.querySelector('#jump').onclick=()=>{if(!inCar)jump=5;};
const stick=document.querySelector('#stick'),nub=document.querySelector('#nub');
let activeTouch=null;
stick.addEventListener('pointerdown',e=>{activeTouch=e.pointerId;stick.setPointerCapture(activeTouch);moveJoy(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===activeTouch)moveJoy(e)});
function moveJoy(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const len=Math.hypot(dx,dy),max=37;if(len>max){dx*=max/len;dy*=max/len}joy.x=dx/max;joy.y=dy/max;nub.style.transform=`translate(${dx}px,${dy}px)`}
function resetJoy(){activeTouch=null;joy={x:0,y:0};nub.style.transform='translate(0,0)'}
stick.addEventListener('pointerup',resetJoy);stick.addEventListener('pointercancel',resetJoy);

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 const actor=inCar?car:person;
 if(inCar){
  if(gas)speed=Math.min(speed+22*dt,34);else speed*=Math.pow(.45,dt);
  if(brake)speed*=Math.pow(.03,dt);
  heading-=joy.x*1.8*dt*(Math.abs(speed)/10+.35);
  car.rotation.y=heading;
  car.position.x+=Math.sin(heading)*speed*dt;
  car.position.z+=Math.cos(heading)*speed*dt;
  car.position.x=THREE.MathUtils.clamp(car.position.x,-188,188);car.position.z=THREE.MathUtils.clamp(car.position.z,-188,188);
  speedEl.textContent=Math.round(Math.abs(speed)*3.6)+' км/ч';
 }else{
  const move=-joy.y;heading-=joy.x*2.4*dt;
  person.rotation.y=heading;
  person.position.x+=Math.sin(heading)*move*8*dt;
  person.position.z+=Math.cos(heading)*move*8*dt;
  if(jump>0){person.position.y=Math.sin((5-jump)/5*Math.PI)*1.1;jump-=dt*5}else person.position.y=0;
  speedEl.textContent='ПЕШКОМ';
 }
 for(const p of walkers){p.userData.phase+=dt*2;p.position.x+=Math.sin(p.userData.dir)*dt*1.1;p.position.z+=Math.cos(p.userData.dir)*dt*1.1;p.rotation.y=p.userData.dir;p.position.y=Math.abs(Math.sin(p.userData.phase))*.035;}
 for(const v of traffic){v.position.z+=v.userData.speed*dt;if(v.position.z>190)v.position.z=-190;}
 const target=actor.position.clone();target.y+=inCar?2.2:2.0;
 const back=new THREE.Vector3(-Math.sin(heading)*9,5.5,-Math.cos(heading)*9);
 camera.position.lerp(target.clone().add(back),1-Math.pow(.001,dt));
 camera.lookAt(target.clone().add(new THREE.Vector3(0,.4,0)));
 renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#loading').remove();
