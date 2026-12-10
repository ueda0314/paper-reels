// Libet et al. (1983) scene
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,mergeVertices,camera}=K;
// ================= LAB SET
const lab=new THREE.Group();scene.add(lab);
const deskM=mat(0xf2a679),legM=mat(0x3d405b),shirt=mat(0x2a9d8f),skin=mat(0xffdcbf,{roughness:.6}),pants=mat(0x3d405b),chairM=mat(0xe9c46a);
rbox(1.7,0.09,1.25,0.04,deskM,V(-0.15,0.8,0),lab);
for(const [x,z] of [[-0.9,-0.5],[0.6,-0.5],[-0.9,0.5],[0.6,0.5]]) rbox(0.07,0.78,0.07,0.03,legM,V(x,0.39,z),lab);
// chair
rbox(0.62,0.09,0.62,0.04,chairM,V(1.12,0.66,0),lab);
rbox(0.09,0.8,0.62,0.04,chairM,V(1.45,1.08,0),lab);
for(const [x,z] of [[0.86,-0.26],[1.38,-0.26],[0.86,0.26],[1.38,0.26]]) rbox(0.05,0.62,0.05,0.02,legM,V(x,0.31,z),lab);
// person
const person=new THREE.Group();lab.add(person);
mesh(new THREE.CapsuleGeometry(0.3,0.42,8,20),shirt,V(1.1,1.12,0),person);
for(const z of [-0.15,0.15]){limb(V(1.08,0.78,z),V(0.62,0.78,z),0.12,pants,person);limb(V(0.6,0.78,z),V(0.58,0.12,z),0.1,pants,person);rbox(0.26,0.09,0.14,0.04,legM,V(0.52,0.05,z),person)}
const headG=new THREE.Group();headG.position.set(1.05,1.82,0);person.add(headG);
const headM=mat(0xffdcbf,{roughness:.6,transparent:true,opacity:1});
const headMesh=mesh(new THREE.SphereGeometry(0.36,48,32),headM,V(0,0,0),headG);
const eyeM=mat(0x111111,{roughness:.3});
for(const z of [-0.12,0.12]){const e=mesh(new THREE.SphereGeometry(0.04,16,12),eyeM,V(-0.335,0.03,z),headG);e.scale.set(.6,1.2,1)}
const cheekM=mat(0xff9e9e,{transparent:true,opacity:.7});
for(const z of [-0.2,0.2]){const e=mesh(new THREE.SphereGeometry(0.045,16,12),cheekM,V(-0.3,-0.08,z),headG);e.scale.set(.4,.6,1)}
// brain
let bg=new THREE.IcosahedronGeometry(0.25,6);bg.deleteAttribute('normal');bg.deleteAttribute('uv');bg=mergeVertices(bg);{const p=bg.attributes.position;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let r=0.25*(1+0.07*Math.sin(n.x*17+n.y*5)*Math.sin(n.y*15+n.z*3)*Math.sin(n.z*16+n.x*2));v.copy(n).multiplyScalar(r);v.x*=1.22;v.y*=0.9;if(Math.abs(v.z)<0.03)v.z*=0.3;p.setXYZ(i,v.x,v.y,v.z)}bg.computeVertexNormals()}
const brainM=new THREE.MeshStandardMaterial({color:0xf7a1b5,roughness:.45,emissive:0xff6a3d,emissiveIntensity:0});
const brain=mesh(bg,brainM,V(0,0.06,0),headG);brain.visible=false;
const brainLight=new THREE.PointLight(0xff8a4d,0,2.5);headG.add(brainLight);
// electrodes
const elecM=new THREE.MeshStandardMaterial({color:0xd4a017,metalness:.6,roughness:.3,emissive:0x29ffd0,emissiveIntensity:0});
const elecs=[];for(const [th,ph] of [[0,0],[0.5,0],[0.5,Math.PI/2],[0.5,Math.PI],[0.5,-Math.PI/2],[0.9,Math.PI/4],[0.9,3*Math.PI/4],[0.9,-Math.PI/4],[0.9,-3*Math.PI/4]]){
 const n=V(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph));elecs.push(mesh(new THREE.SphereGeometry(0.042,16,12),elecM,n.multiplyScalar(0.365),headG))}
const wireM=mat(0x264653,{roughness:.4});
for(const k of [0,2,4]){const a=elecs[k].position.clone().add(headG.position);const c=new THREE.CatmullRomCurve3([a,a.clone().add(V(0.25,0.25,0)),V(1.75,1.9,a.z*0.6),V(1.85,0.9,0.25)]);mesh(new THREE.TubeGeometry(c,40,0.012,6),wireM,null,person)}
rbox(0.3,0.22,0.3,0.05,legM,V(1.85,0.11+0.0,0.25),lab);// amplifier box on floor
// right arm (camera side, +z) with flexing hand
const sh=V(1.08,1.38,0.33),el=V(0.62,0.92,0.35),wr=V(0.12,0.9,0.33);
limb(sh,el,0.085,shirt,person);limb(el,wr,0.075,shirt,person);
const hand=new THREE.Group();hand.position.copy(wr);person.add(hand);
rbox(0.2,0.07,0.15,0.03,skin,V(-0.1,0,0),hand);
const shL=V(1.08,1.38,-0.33),elL=V(0.66,0.92,-0.35),wrL=V(0.2,0.9,-0.3);limb(shL,elL,0.085,shirt,person);limb(elL,wrL,0.075,shirt,person);rbox(0.2,0.07,0.15,0.03,skin,V(0.1,0.9,-0.3),person);
// clock monitor
const monM=mat(0x2b2d42,{roughness:.35});
rbox(0.14,0.06,0.4,0.03,monM,V(-0.62,0.87,0),lab);rbox(0.05,0.32,0.05,0.02,monM,V(-0.66,1.02,0),lab);
rbox(0.1,0.92,0.92,0.06,monM,V(-0.64,1.5,0),lab);
const dial=new THREE.Group();dial.position.set(-0.585,1.5,0);dial.rotation.y=Math.PI/2;lab.add(dial);
const screenM=new THREE.MeshStandardMaterial({color:0x0e1f1b,roughness:.25,metalness:.1,emissive:0x0b2a22,emissiveIntensity:.6});
const scr=new THREE.Mesh(new THREE.CircleGeometry(0.4,64),screenM);dial.add(scr);
const tickM=new THREE.MeshBasicMaterial({color:0x9fe8d0});
for(let i=0;i<60;i++){const a=i/60*Math.PI*2;const big=i%5==0;const t=new THREE.Mesh(new THREE.PlaneGeometry(big?0.014:0.007,big?0.06:0.03),tickM);t.position.set(Math.sin(a)*(big?0.345:0.36),Math.cos(a)*(big?0.345:0.36),0.002);t.rotation.z=-a;dial.add(t)}
const dotM=new THREE.MeshBasicMaterial({color:0xfff27a});
const dot=new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),dotM);dial.add(dot);
const dotGlow=new THREE.Mesh(new THREE.CircleGeometry(0.07,32),new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:.35,depthWrite:false}));dial.add(dotGlow);
const trail=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(0.025*(1-i/16),20),new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:.5*(1-i/14),depthWrite:false}));dial.add(m);trail.push(m)}
const ghost=new THREE.Mesh(new THREE.RingGeometry(0.045,0.065,32),new THREE.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:0}));dial.add(ghost);
const dotLight=new THREE.PointLight(0xfff27a,0.6,1.2);dial.add(dotLight);
const R=0.29,PER=2.56;
// EEG panel
const panel=new THREE.Group();panel.position.set(-0.05,2.55,-0.35);panel.rotation.y=-0.05;lab.add(panel);
rbox(1.7,0.95,0.06,0.05,mat(0xffffff,{roughness:.4}),V(0,0,-0.04),panel);
const gx=t=>lerp(-0.75,0.75,(t+1.2)/1.4);
function rp(t){const n=0.018*(Math.sin(t*61)+0.6*Math.sin(t*97+1)+0.4*Math.sin(t*151+2));let y=-0.28+n;if(t>-0.55)y+=0.55*Math.pow(Math.min(1,(t+0.55)/0.55),1.5);return y}
const pts=[];for(let i=0;i<=280;i++){const t=-1.2+1.4*i/280;pts.push(V(gx(t),rp(t),0.01))}
const curve=new THREE.CatmullRomCurve3(pts);
const lineG=new THREE.TubeGeometry(curve,560,0.012,6);const lineM=new THREE.MeshBasicMaterial({color:0x0f7a70});
const line=new THREE.Mesh(lineG,lineM);panel.add(line);
const baseL=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.006),new THREE.MeshBasicMaterial({color:0xcccccc}));baseL.position.set(0,-0.28,0.005);panel.add(baseL);
function vbar(t,c){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.012,0.8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0}));m.position.set(gx(t),0,0.008);panel.add(m);return m}
const vW=vbar(-0.2,0xe63946),vM=vbar(0,0x111111),vRP=vbar(-0.55,0x0f7a70);

// ================= TIMELINE SET (result)
const tl=new THREE.Group();scene.add(tl);tl.visible=false;
const SX=4.5, tx=t=>t*SX+1.24;
rbox(3.4,0.12,0.5,0.06,mat(0xffffff,{roughness:.5}),V(tx(-0.3),0.06,0),tl);
for(let i=-6;i<=1;i++){rbox(0.03,0.04,0.3,0.01,mat(0xbbbbbb),V(tx(i/10),0.13,0),tl)}
function pillar(t,c){const g=new THREE.Group();g.position.set(tx(t),0.12,0);tl.add(g);const m=rbox(0.36,1,0.36,0.08,mat(c,{roughness:.45}),V(0,0.5,0),g);const s=mesh(new THREE.SphereGeometry(0.2,32,20),mat(c,{roughness:.35}),V(0,1.12,0),g);return g}
const pRP=pillar(-0.55,0x2a9d8f),pW=pillar(-0.2,0xe63946),pM=pillar(0,0x3d405b);
const brM=new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffb000,emissiveIntensity:.3});
const bracket=new THREE.Group();tl.add(bracket);
const brBar=rbox(1.575,0.06,0.06,0.03,brM,V(0,0,0),bracket);bracket.position.set((tx(-0.55)+tx(-0.2))/2,1.75,0);
rbox(0.06,0.25,0.06,0.03,brM,V(-0.79,-0.1,0),bracket);rbox(0.06,0.25,0.06,0.03,brM,V(0.79,-0.1,0),bracket);
const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-1.0,2.15,1.45),V(1.0,1.95,0),V(-0.65,2.05,1.1),V(1.0,1.93,0),'dark',34],
 hook2:[V(-1.9,2.5,4.6),V(0.5,1.75,0.1),V(-1.6,2.35,4.1),V(0.5,1.7,0.1),'dark',38],
 title:[V(3.8,3.8,7.0),V(0.3,1.1,0),V(2.0,2.9,6.2),V(0.3,1.15,0),'cream',34],
 wrist:[V(-0.45,1.45,2.2),V(0.15,1.05,0.3),V(-0.35,1.35,1.85),V(0.1,1.0,0.3),'cream',36],
 clock:[V(1.1,1.75,1.9),V(-0.55,1.45,0),V(0.85,1.65,1.55),V(-0.55,1.45,0),'cream',34],
 mark:[V(2.6,2.5,3.8),V(0.1,1.6,0),V(2.3,2.4,3.4),V(0.1,1.6,0),'cream',40],
 eeg:[V(0.0,2.7,5.2),V(0.15,2.05,0),V(-0.25,2.65,4.8),V(0.15,2.05,0),'cream',40],
 expect:[V(0.1,3.0,11.0),V(0.0,1.0,0),V(0.0,2.8,10.5),V(0.0,1.0,0),'mint',34],
 result:[V(0.1,3.0,11.0),V(0.0,1.0,0),V(-0.1,2.6,10.0),V(0.0,1.0,0),'mint',34],
 q:[V(-1.6,2.15,1.0),V(1.05,1.9,0),V(-1.4,2.05,-0.9),V(1.05,1.9,0),'dark',34],
 end:[V(-1.8,2.4,3.8),V(0.4,1.4,0),V(-3.6,4.7,7.8),V(0.2,1.2,0),'lav',34],
 cite:[V(-3.6,4.7,7.8),V(0.2,1.2,0),V(-4.0,5.1,8.4),V(0.2,1.2,0),'lav',34],
};
const PERIOD=PER;
function update(id,u,t,s){
 lab.visible=!['result','expect'].includes(id);tl.visible=['result','expect'].includes(id);
 // clock dot always running
 const a=2*Math.PI*(t/PER);dot.position.set(Math.sin(a)*R,Math.cos(a)*R,0.01);dotGlow.position.set(dot.position.x,dot.position.y,0.006);dotLight.position.copy(dot.position).setZ(0.1);
 trail.forEach((m,j)=>{const b=a-(j+1)*0.06;m.position.set(Math.sin(b)*R,Math.cos(b)*R,0.005)});
 // defaults
 headM.opacity=1;headM.depthWrite=true;brain.visible=false;brainM.emissiveIntensity=0;brainLight.intensity=0;elecM.emissiveIntensity=0;
 hand.rotation.z=0;ghost.material.opacity=0;
 line.geometry.setDrawRange(0,0);[vW,vM,vRP].forEach(m=>m.material.opacity=0);panel.visible=false;
 headG.rotation.set(0,0,0);
 const L={};// labels: key -> [txt,cls,world,op,dy,scale,bub]
 if(id==='hook'||id==='q'){
  headM.opacity=0.28;headM.depthWrite=false;brain.visible=true;
  const pulse=0.5+0.5*Math.sin(t*5);brainM.emissiveIntensity=id==='hook'?0.5+0.9*pulse:0.3+0.6*pulse;brainLight.intensity=1.5+2*pulse;
  brain.rotation.y=Math.sin(t*0.7)*0.15;
  elecM.emissiveIntensity=0.4+0.6*pulse;
  if(id==='q'){L.you=['あなた？','y',wpos(headG).add(V(0,0.62,0)),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)];L.br=['脳？','red',wpos(brain).add(V(0,-0.1,0.0)),eout((u-1.1)/0.3),90,back((u-1.1)/0.35)]}
 }
 if(id==='hook2'){
  headM.opacity=0.3;headM.depthWrite=false;brain.visible=true;
  const g=eout((u-0.4)/1.4);const flick=Math.max(0,Math.sin((u-0.4)*14))*g;
  brainM.emissiveIntensity=0.1+2.2*g+0.6*flick;brainLight.intensity=4*g;elecM.emissiveIntensity=g*1.2;
  L.prep=['脳の準備スタート','teal',wpos(headG).add(V(0.35,-0.05,-0.75)),eout((u-0.6)/0.25),0,back((u-0.6)/0.3)];
  L.will=['動こう！','',wpos(headG).add(V(-0.45,0.15,0.35)),eout((u-2.3)/0.2),0,back((u-2.3)/0.3),true];
  hand.rotation.z=-0.8*flex(u-2.9);
 }
 if(id==='title'){L.t=['Libet et al. (1983)','',V(0.0,2.9,0.2),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='wrist'){hand.rotation.z=-0.85*(flex(u-1.2)+flex(u-2.6));L.w=['クイッ','y',wpos(hand).add(V(-0.12,0.28,0)),Math.max(flex(u-1.2),flex(u-2.6))*1,0,1]}
 if(id==='clock'){L.c=['2.56秒で1周','y',V(-0.58,2.05,0.1),eout((u-1.95)/0.3),0,back((u-1.95)/0.35)]}
 if(id==='mark'){
  const tm=s.start+1.6;const am=2*Math.PI*(tm/PER);
  if(u>1.6){ghost.position.set(Math.sin(am)*R,Math.cos(am)*R,0.012);ghost.material.opacity=1;ghost.scale.setScalar(1+0.6*Math.max(0,1-(u-1.6)/0.5))}
  L.wb=['動こう！','',wpos(headG).add(V(-0.3,0.3,0.3)),eout((u-1.5)/0.2),0,back((u-1.5)/0.3),true];
  const gw=ghost.getWorldPosition(new THREE.Vector3());L.here=['ここ！','red',gw.clone().add(V(0.05,0.18,0)),eout((u-1.8)/0.2),0,back((u-1.8)/0.3)];
  hand.rotation.z=-0.8*flex(u-1.9);
 }
 if(id==='eeg'){
  panel.visible=true;const pulse=0.5+0.5*Math.sin(t*7);elecM.emissiveIntensity=0.6+1.0*pulse;
  const f=eout((u-0.4)/3.4);const n=Math.floor(f*560)*6*6;line.geometry.setDrawRange(0,n);
  L.rp=['準備電位','teal',panel.localToWorld(V(gx(-0.62),-0.05,0.02)),eout((u-2.6)/0.3),0,back((u-2.6)/0.35)];
 }
 if(id==='expect'||id==='result'){
  const rise=(g,d)=>{const q=back((u-d)/0.55);g.scale.set(1,Math.max(0.001,q),1)};
  const xR=tx(-0.55),xW=tx(-0.2);
  if(id==='expect'){rise(pW,0.5);rise(pRP,1.5);rise(pM,2.5);pW.position.x=xR;pRP.position.x=xW;pRP.position.y=pW.position.y=0.12;bracket.scale.set(.001,.001,1);
   L.a=['① 思う','red',V(xR,0.6,0.3),eout((u-0.6)/0.3),0,back((u-0.6)/0.35)];
   L.b=['② 脳が準備','teal',V(xW,0.6,0.3),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)];
   L.c=['③ 動く','',V(tx(0),0.6,0.3),eout((u-2.6)/0.3),0,back((u-2.6)/0.35)];}
  else{[pRP,pW,pM].forEach(g=>g.scale.set(1,1,1));const k=eio((u-1.4)/0.9);const hop=Math.sin(Math.PI*clamp((u-1.4)/0.9))*0.6;
   pW.position.x=lerp(xR,xW,k);pRP.position.x=lerp(xW,xR,k);pRP.position.y=0.12+hop;pW.position.y=0.12;
   const bs=back((u-7.95)/0.4);bracket.scale.set(Math.max(.001,bs),Math.max(.001,bs),1);
   L.a=['準備電位\n−0.55秒','teal',V(xR,0.6,0.3),eout((u-3.3)/0.3),0,back((u-3.3)/0.35)];
   L.b=['動こうと\n思う −0.2秒','red',V(xW,0.6,0.3),eout((u-6.75)/0.3),0,back((u-6.75)/0.35)];
   L.c=['動く\n0秒','',V(tx(0),0.6,0.3),eout((u-3.1)/0.3),0,back((u-3.1)/0.35)];
   L.d=['順番が逆！','y',bracket.position.clone().add(V(0,0.35,0)),eout((u-8.05)/0.3),0,1.3*back((u-8.05)/0.35)]}
 }
 if(id==='end'||id==='cite'||id==='outro'){panel.visible=true;line.geometry.setDrawRange(0,Infinity);vRP.material.opacity=1;vW.material.opacity=1;vM.material.opacity=1}
 return L;
}
return {SHOTS,update};
}
