// 舞台: ランプの下のカード台、鍵の壁、カード、鍵、コイン
import * as THREE from 'three';
import {mat} from './people.js';
export const W=720,H=1280,V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const R=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,W/H,.1,80);scene.background=new THREE.Color('#0b0908');scene.fog=new THREE.Fog('#0b0908',14,30);
scene.add(new THREE.HemisphereLight('#8fa6d8','#3a2014',.55));
export const lamp=new THREE.SpotLight('#ffdca6',420,30,.92,.55,1.9);lamp.position.set(0,10.5,.4);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0008;lamp.shadow.normalBias=.03;lamp.shadow.camera.near=2;lamp.shadow.camera.far=22;lamp.shadow.radius=4;scene.add(lamp,lamp.target);
export const fill=new THREE.PointLight('#ffb27a',26,22,1.6),rim=new THREE.PointLight('#5f8cff',40,24,1.7),wallL=new THREE.SpotLight('#ffc98a',160,26,.8,.8,1.8);wallL.position.set(0,12,-4);wallL.target.position.set(0,4.5,-9);scene.add(fill,rim,wallL,wallL.target);
export function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
await document.fonts.load('900 40px JP','父の店鍵屋');
const M=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(p)o.position.set(...p);if(r)o.rotation.set(...r);return o};
let sd=5;const rnd=()=>{sd=sd*16807%2147483647;return sd/2147483647};
// 台
const rr=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s};
const felt=canvas(512,512,(x,w,h)=>{x.fillStyle='#1c6b4c';x.fillRect(0,0,w,h);for(let i=0;i<26000;i++){x.fillStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},${rnd()*.07})`;x.fillRect(rnd()*w,rnd()*h,1.6,1.6)}});felt.wrapS=felt.wrapT=THREE.RepeatWrapping;felt.repeat.set(.25,.25);
const top=M(new THREE.ExtrudeGeometry(rr(8.2,4.8,1.1),{depth:.3,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:felt,roughness:.95}),[0,-.3,0],[-Math.PI/2,0,0]);scene.add(top);
{const o=rr(9.1,5.7,1.5);o.holes.push(rr(8.2,4.8,1.1));scene.add(M(new THREE.ExtrudeGeometry(o,{depth:.36,bevelSize:.06,bevelThickness:.06,bevelSegments:4}),mat('#5a2d18',.38),[0,-.36,0],[-Math.PI/2,0,0]))}
const lin=M(new THREE.PlaneGeometry(1,1),mat('#2a8a64',.95));
// 壁と鍵
const wood=canvas(512,512,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=`hsl(22,38%,${13+rnd()*5}%)`;x.fillRect(i*64,0,63,h);for(let j=0;j<40;j++){x.fillStyle=`rgba(0,0,0,${rnd()*.2})`;x.fillRect(i*64+rnd()*62,0,1.5,h)}x.fillStyle='#0c0604';x.fillRect(i*64+62,0,2,h)}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(3,1.5);
scene.add(M(new THREE.PlaneGeometry(30,15),new THREE.MeshStandardMaterial({map:wood,roughness:.8}),[0,5,-9]));
const brass=new THREE.MeshStandardMaterial({color:'#d9a441',roughness:.32,metalness:.55,emissive:'#3a2205'}),steel=new THREE.MeshStandardMaterial({color:'#a9adb3',roughness:.35,metalness:.5,emissive:'#15171a'});
export function mkKey(m=brass,tag){const g=new THREE.Group();g.add(M(new THREE.TorusGeometry(.2,.055,12,30),m,[0,.52,0]),M(new THREE.CylinderGeometry(.05,.05,.95,14),m,[0,-.12,0]),M(new THREE.CylinderGeometry(.08,.08,.09,14),m,[0,.28,0]),M(new THREE.BoxGeometry(.2,.10,.055),m,[.12,-.50,0]),M(new THREE.BoxGeometry(.15,.10,.055),m,[.10,-.33,0]));
 if(tag){const t=canvas(256,160,(x,w,h)=>{x.fillStyle='#f1e3c2';x.fillRect(0,0,w,h);x.strokeStyle='#7b5a30';x.lineWidth=8;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#2a1a0e';x.font='900 76px JP';x.textAlign='center';x.fillText(tag,w/2,108)}),f=new THREE.MeshStandardMaterial({map:t,roughness:.8});const b=new THREE.Group();b.add(M(new THREE.BoxGeometry(.82,.51,.03),[mat('#e6d6b2'),mat('#e6d6b2'),mat('#e6d6b2'),mat('#e6d6b2'),f,f]));g.tag=b;g.add(b);b.position.set(0,1.02,0);g.str=M(new THREE.TorusGeometry(.13,.014,6,20),mat('#7b3a2a'),[0,.75,0]);g.add(g.str)}return g}
export const wallKeys=[];{const cols=['#b8483a','#3f7fb5','#d0a63c','#5b9a62','#8a62a8','#c9c2b2'];for(let j=0;j<5;j++)for(let i=0;i<9;i++){const x=(i-4)*1.12+(j%2)*.4-.2,y=1.7+j*1.75,k=mkKey(rnd()<.6?brass:steel);k.position.set(x,y,-8.75);k.rotation.z=(rnd()-.5)*.16;k.add(M(new THREE.BoxGeometry(.34,.5,.03),mat(cols[Math.floor(rnd()*6)],.7),[.06,.12,.09]));scene.add(k);wallKeys.push(k);scene.add(M(new THREE.CylinderGeometry(.045,.045,.35,10),mat('#888',.4),[x,y+.66,-8.85],[Math.PI/2,0,0]))}}
// 女の後ろに見える、店の奥のぼけた明かり
{const t=canvas(768,768,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#150b0a');g.addColorStop(.6,'#2a1410');g.addColorStop(1,'#0d0706');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const r=12+rnd()*26,a=rnd()*w,b=h*(.12+rnd()*.55),c=['255,170,80','255,120,70','120,160,255','255,210,140'][Math.floor(rnd()*4)],q=x.createRadialGradient(a,b,r*.2,a,b,r);q.addColorStop(0,`rgba(${c},.34)`);q.addColorStop(.8,`rgba(${c},.26)`);q.addColorStop(1,`rgba(${c},0)`);x.fillStyle=q;x.beginPath();x.arc(a,b,r,0,7);x.fill()}});
const o=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshBasicMaterial({map:t,fog:false}));o.position.set(0,5,13);o.rotation.y=Math.PI;scene.add(o)}
// ランプのかさ
const shade=M(new THREE.CylinderGeometry(.35,1.5,1.0,36,1,true),mat('#17352c',.4,{side:2}),[0,11.2,.4]);shade.castShadow=false;scene.add(shade);
// カード
const CW=1.06,CH=1.5,gs=new THREE.ExtrudeGeometry(rr(CW,CH,.10),{depth:.018,bevelEnabled:false}),pg=new THREE.ShapeGeometry(rr(CW-.004,CH-.004,.10));{const p=pg.attributes.position,u=pg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/CW+.5,p.getY(i)/CH+.5)}
const face=(c,s,e)=>new THREE.MeshStandardMaterial({roughness:.5,map:canvas(424,600,(x,w,h)=>{x.fillStyle='#f6f0e2';x.fillRect(0,0,w,h);x.fillStyle=c;x.beginPath();x.roundRect(26,26,w-52,h-52,26);x.fill();x.save();x.translate(w/2,h/2);x.fillStyle='#f6f0e2';const d=s=='♥';x.scale(1.5,1.5);if(d)x.rotate(0);x.beginPath();if(d){x.moveTo(0,70);x.bezierCurveTo(-100,-5,-62,-85,0,-35);x.bezierCurveTo(62,-85,100,-5,0,70)}else{x.moveTo(0,-80);x.bezierCurveTo(-100,0,-62,72,-8,34);x.lineTo(-24,78);x.lineTo(24,78);x.lineTo(8,34);x.bezierCurveTo(62,72,100,0,0,-80)}x.fill();x.restore()})});
export const FACE={r:face('#d3161c','♥'),b:face('#14141a','♠')},BACK=new THREE.MeshStandardMaterial({roughness:.5,map:canvas(424,600,(x,w,h)=>{x.fillStyle='#f6f0e2';x.fillRect(0,0,w,h);x.fillStyle='#24407c';x.beginPath();x.roundRect(24,24,w-48,h-48,26);x.fill();x.save();x.clip();x.strokeStyle='#8fb0ee';x.lineWidth=5;for(let i=-12;i<26;i++){x.beginPath();x.moveTo(i*44,0);x.lineTo(i*44+h,h);x.moveTo(i*44,0);x.lineTo(i*44-h,h);x.stroke()}x.restore();x.fillStyle='#24407c';x.beginPath();x.arc(w/2,h/2,76,0,7);x.fill();x.strokeStyle='#f2cf7a';x.lineWidth=9;x.stroke();x.fillStyle='#f2cf7a';x.beginPath();x.moveTo(w/2,h/2-46);x.lineTo(w/2+34,h/2);x.lineTo(w/2,h/2+46);x.lineTo(w/2-34,h/2);x.fill()})});
// カード: g の +Y が裏の面。flip 0=裏が上, 1=表が上
export class Card{constructor(k){this.g=new THREE.Group();this.i=new THREE.Group();this.g.add(this.i);this.g.rotation.order='YXZ';const e=M(gs,mat('#efe8d8',.6),[0,-.009,0],[-Math.PI/2,0,0]);this.bk=M(pg,BACK,[0,.0105,0],[-Math.PI/2,0,0]);this.fr=M(pg,FACE[k],[0,-.0105,0],[Math.PI/2,0,Math.PI]);this.i.add(e,this.bk,this.fr);scene.add(this.g);this.kind(k)}
 kind(k){this.fr.material=FACE[k];return this}
 at(x,y,z,flip=0,yaw=0){this.g.visible=true;this.i.visible=true;const a=flip*Math.PI;this.g.position.set(x,y+.02+Math.abs(Math.sin(a))*CW/2,z);this.g.rotation.set(0,yaw,-a);this.g.parent!==scene&&scene.add(this.g);return this}
 // 手に持たせる: 手の中の位置と向き
 inHand(h,p,r){this.g.visible=true;h.add(this.g);this.g.position.set(...p);this.g.rotation.set(...r);return this}}
export const cards=[0,1,2,3,4].map(()=>new Card('b'));
const coinM=new THREE.MeshStandardMaterial({color:'#e0b04a',roughness:.35,metalness:.5,emissive:'#3a2405'});
export const coins=[0,1,2,3,4].map(()=>{const g=new THREE.Group();for(let i=0;i<7;i++)g.add(M(new THREE.CylinderGeometry(.33,.33,.085,28),coinM,[(rnd()-.5)*.06,.05+i*.092,(rnd()-.5)*.06]));scene.add(g);return g});
export const deck=new THREE.Group();for(let i=0;i<10;i++){const c=M(gs,mat('#efe8d8',.6),[(rnd()-.5)*.03,.02+i*.03,0],[-Math.PI/2,0,(rnd()-.5)*.06]);deck.add(c)}deck.add(M(pg,BACK,[0,.325,0],[-Math.PI/2,0,0]));scene.add(deck);
export const key=mkKey(brass,'父の店');scene.add(key);
