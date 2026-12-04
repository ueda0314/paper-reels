// Waber, Shiv, Carmon & Ariely (2008) price of placebo
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const legM=mat(0x3d405b),tableM=mat(0xd9a066),chairM=mat(0x8d99ae);
const GOLD=0xe9b949,CHEAP=0xb8c0c8;
// ---------- lab room: subject seated at x=0.95 facing -x, table in front
const room=new THREE.Group();scene.add(room);
rbox(0.8,0.07,1.9,0.03,tableM,V(0.2,0.78,0),room);
for(const [x,z] of [[-0.15,-0.85],[0.55,-0.85],[-0.15,0.85],[0.55,0.85]])rbox(0.06,0.76,0.06,0.02,legM,V(x,0.38,z),room);
rbox(0.6,0.08,0.6,0.04,chairM,V(1.0,0.66,0),room);rbox(0.08,0.75,0.6,0.04,chairM,V(1.33,1.05,0),room);
for(const [x,z] of [[0.75,-0.25],[1.25,-0.25],[0.75,0.25],[1.25,0.25]])rbox(0.05,0.62,0.05,0.02,legM,V(x,0.31,z),room);
const S=person({parent:room,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(0.95,0,0)});
S.pose(0,0.5,1.15);S.pose(1,0.5,1.0);
// electrode band on right wrist (arm 0, +z side)
const band=mesh(new THREE.TorusGeometry(0.085,0.025,10,24),mat(0x222222),V(0,-0.36,0),S.arms[0].fore);band.rotation.x=Math.PI/2;
// shock box on table, +z end
const box=new THREE.Group();box.position.set(0.12,0.815,0.62);room.add(box);
rbox(0.36,0.24,0.42,0.04,mat(0x4a4e69,{roughness:.4}),V(0,0.12,0),box);
const dial=new THREE.Group();dial.position.set(0.19,0.13,0.06);box.add(dial);
mesh(new THREE.CylinderGeometry(0.06,0.06,0.03,24),mat(0xe0e0e0,{metalness:.5,roughness:.3}),V(0,0,0),dial).rotation.z=Math.PI/2;
const needle=rbox(0.02,0.05,0.012,0.004,mat(0xe63946),V(0.02,0.03,0),dial);
const lampM=new THREE.MeshStandardMaterial({color:0x552222,emissive:0xff3030,emissiveIntensity:0});
mesh(new THREE.SphereGeometry(0.03,14,10),lampM,V(0.19,0.13,-0.11),box);
scene.updateMatrixWorld(true);
const wrist=wpos(band);
const wire=new THREE.CatmullRomCurve3([box.localToWorld(V(0.05,0.08,-0.2)),V(0.2,0.84,0.45),V(0.28,0.84,0.38),wrist.clone().add(V(0,-0.02,0.02))]);
mesh(new THREE.TubeGeometry(wire,40,0.012,8),mat(0x111111),null,room);
// spark at wrist
const sparkM=new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xffd000,emissiveIntensity:2});
const spark=new THREE.Group();spark.position.copy(wrist);room.add(spark);
for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const b=rbox(0.012,0.12,0.012,0.004,sparkM,V(Math.cos(a)*0.11,0.04+Math.sin(a)*0.11,Math.sin(a)*0.05),spark);b.rotation.z=a+Math.PI/2;b.castShadow=false}
spark.visible=false;
const zap=new THREE.PointLight(0xffd000,0,1.5);zap.position.copy(wrist).add(V(0,0.2,0));room.add(zap);
// pill bottle + brochure on table, -z side
function bottle(col,parent,p){const g=new THREE.Group();g.position.copy(p);parent.add(g);
 mesh(new THREE.CylinderGeometry(0.1,0.1,0.26,32),mat(col,{roughness:.35,metalness:col===GOLD?.35:0}),V(0,0.13,0),g);
 mesh(new THREE.CylinderGeometry(0.105,0.105,0.1,32),mat(0xffffff,{roughness:.6}),V(0,0.14,0),g);
 mesh(new THREE.CylinderGeometry(0.08,0.08,0.07,32),mat(col===GOLD?0x7a1f2b:0x6c757d),V(0,0.3,0),g);return g}
const btl=bottle(GOLD,room,V(0.22,0.815,-0.45));
const broch=rbox(0.3,0.012,0.22,0.004,mat(0xf1faee),V(0.3,0.822,-0.1),room);broch.rotation.y=0.25;
rbox(0.2,0.004,0.04,0.002,mat(0x1d3557),V(0,0.008,-0.06),broch);
function pill(parent,p,s=1){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);
 const a=mesh(new THREE.CapsuleGeometry(0.035,0.05,8,16,),mat(0xffffff,{roughness:.3}),V(0,0,0),g);
 const half=mesh(new THREE.CylinderGeometry(0.0355,0.0355,0.04,16),mat(0x457b9d,{roughness:.3}),V(0,0.02,0),g);
 g.rotation.z=Math.PI/2.4;return g}
const pl=pill(room,V(0.4,0.86,-0.35),1.2);
// ---------- split set: two bottles + two groups of 41
const split=new THREE.Group();scene.add(split);split.visible=false;
rbox(2.0,0.06,2.0,0.04,mat(0xffffff),V(0,0.03,0.4),split);
const peds=new THREE.Group();split.add(peds);const ped=(x,col)=>{rbox(0.42,0.5,0.42,0.06,mat(col),V(x,0.33,0.9),peds)};ped(-0.5,0xffe9a8);ped(0.5,0xdfe3e8);
const bG=bottle(GOLD,peds,V(-0.5,0.58,0.9));bG.scale.setScalar(1.3);
const bC=bottle(CHEAP,peds,V(0.5,0.58,0.9));bC.scale.setScalar(1.3);
const pG=pill(peds,V(-0.5,1.18,0.9),2.0),pC=pill(peds,V(0.5,1.18,0.9),2.0);
const fig=[];
for(const side of [-1,1])for(let i=0;i<41;i++){const r=Math.floor(i/7),c=i%7;const g=new THREE.Group();g.position.set(side*0.5+(c-3)*0.12,0,0.2-r*0.15);split.add(g);
 const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.035,0.06,5,10),m,V(0,0.07,0),g);mesh(new THREE.SphereGeometry(0.035,14,10),m,V(0,0.17,0),g);fig.push({g,m,side,i})}
// relief order: 35 of 41 (gold), 25 of 41 (cheap)
const ord=[...Array(41).keys()].sort((a,b)=>(Math.sin(a*91.7)*43758%1)-(Math.sin(b*91.7)*43758%1));
const relieved=(f)=>ord.indexOf(f.i)<(f.side<0?35:25);
// ---------- result bars
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(2.4,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const barC=new THREE.Group();barC.position.set(-0.55,0.1,0);st.add(barC);rbox(0.6,1,0.6,0.08,mat(0x9aa5b1),V(0,0.5,0),barC);
const barG=new THREE.Group();barG.position.set(0.55,0.1,0);st.add(barG);rbox(0.6,1,0.6,0.08,mat(GOLD,{metalness:.3,roughness:.4}),V(0,0.5,0),barG);
const SH=S.head;
const SHOTS={
 hook:[V(-1.9,2.0,-1.9),V(0.55,1.15,0.0),V(-1.6,1.9,-1.6),V(0.55,1.15,0.0),'dark',38],
 hook2:[V(0,2.6,5.0),V(0,0.55,0.2),V(0,2.4,4.5),V(0,0.55,0.2),'dark',36],
 title:[V(-3.6,3.4,3.6),V(0.4,0.9,0),V(-3.2,3.1,3.2),V(0.4,0.9,0),'cream',36],
 shock:[V(-2.0,2.5,-1.4),V(0.5,1.1,0.3),V(-1.75,2.35,-1.2),V(0.5,1.1,0.3),'rose',40],
 pill:[V(-1.7,1.95,-1.8),V(0.45,1.15,-0.2),V(-1.5,1.85,-1.55),V(0.5,1.15,-0.15),'sky',40],
 price:[V(0,3.6,4.6),V(0,0.45,0.0),V(0,3.3,4.2),V(0,0.45,0.0),'cream',36],
 predict:[V(0,1.8,5.4),V(0,0.8,0.9),V(0,1.7,5.0),V(0,0.8,0.9),'lav',36],
 result:[V(0,1.9,6.6),V(0,0.95,0),V(0,1.8,6.0),V(0,0.95,0),'mint',36],
 why:[V(-2.5,2.1,-1.2),V(0.8,1.3,0),V(-2.2,2.0,-1.0),V(0.8,1.35,0),'lav',40],
 but:[V(0,3.6,3.0),V(0,0.1,-0.4),V(0,3.3,2.7),V(0,0.1,-0.4),'gray',38],
 end:[V(-1.9,2.0,-1.9),V(0.55,1.15,0.0),V(-1.5,1.85,-1.5),V(0.55,1.15,0.0),'dark',40],
};
function update(id,u,t,s){
 const L={};
 const inSplit=['hook2','price','predict','but'].includes(id);
 room.visible=!inSplit&&id!=='result';split.visible=inSplit;peds.visible=id!=='but';st.visible=id==='result';
 spark.visible=false;zap.intensity=0;lampM.emissiveIntensity=0;SH.rotation.set(0,0,0);S.pose(1,0.5,1.0);
 pl.visible=true;pl.position.set(0.4,0.86,-0.35);pl.scale.setScalar(1.2);needle.parent.rotation.x=0;
 fig.forEach(f=>{f.m.color.set(0x9aa5b1);f.m.emissive.set(0);f.g.position.y=0;f.g.visible=true});
 pG.rotation.y=pC.rotation.y=t*1.2;
 const shockAt=(a,b)=>{const on=u>a&&u<b&&Math.sin(t*40)>-0.2;spark.visible=on;zap.intensity=on?3:0;lampM.emissiveIntensity=u>a&&u<b?2:0;spark.rotation.y=t*7;
  needle.parent.rotation.x=u>a&&u<b?-1.2:0;if(u>a&&u<b)SH.rotation.z=0.05*Math.sin(t*30)};
 const tag=(txt,cls,w,at,k='tag')=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,back((u-at)/0.35)]};
 if(id==='hook'){shockAt(-1,2.2);L.q=['?','y',wpos(SH).add(V(0,0.45,0)),1,0,1];
  L.p=['$2.50','y',btl.localToWorld(V(0,0.5,0)),eout((u-0.6)/0.2),0,back((u-0.6)/0.3)]}
 if(id==='hook2'){
  tag('$2.50','y',bG.localToWorld(V(0,0.55,0)),0.5,'a');tag('10¢','',bC.localToWorld(V(0,0.55,0)),0.9,'b');
  tag('中身は同じ','teal',V(0,1.18,0.9),1.6,'c');
  if(u>3.4){const k=clamp((u-3.4)/2.2);fig.forEach(f=>{if(f.side<0&&ord.indexOf(f.i)<Math.floor(k*35)){f.m.color.set(0xffd23f);f.m.emissive.set(0x553c00)}})}
  tag('85%が「効いた」','red',V(-0.5,0.45,-0.75),5.8,'d')}
 if(id==='title'){L.t=['Waber ほか (2008)','',V(0.2,1.65,0),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='shock'){shockAt(2.0,4.0);L.w=['手首に電極','',wrist.clone().add(V(0,-0.15,0.15)),eout((u-1.4)/0.25),0,back((u-1.4)/0.3)];
  if(u>2.4)L.o=['痛っ！','',wpos(SH).add(V(0,0.42,0.05)),eout((u-2.4)/0.15),0,back((u-2.4)/0.3),true];
  L.m=['痛さは？','y',wpos(SH).add(V(0,-0.55,-0.6)),eout((u-4.3)/0.25),0,back((u-4.3)/0.3)]}
 if(id==='pill'){L.n=['新しい痛み止め','teal',btl.localToWorld(V(0,0.5,0)),eout((u-0.9)/0.25),0,back((u-0.9)/0.3)];
  const k=eio((u-2.6)/1.4);const mouth=wpos(SH).add(V(-0.36,-0.12,0));pl.position.lerpVectors(V(0.4,0.86,-0.35),mouth,k);pl.position.y+=Math.sin(k*Math.PI)*0.25;pl.scale.setScalar(1.2*(1-0.85*clamp((u-3.7)/0.4)));pl.visible=u<4.15;
  L.x=['中身は偽薬','red',btl.localToWorld(V(0,-0.05,-0.05)),eout((u-4.6)/0.25),0,back((u-4.6)/0.3)]}
 if(id==='price'){fig.forEach(f=>{const on=f.side<0?u>0.6:u>3.4;f.g.visible=on;f.g.position.y=on?Math.max(0,0.15*Math.sin(clamp(((f.side<0?u-0.6:u-3.4)-f.i*0.015)/0.3)*Math.PI)):0});
  tag('1錠 $2.50','y',bG.localToWorld(V(0,-0.42,0.3)),0.8,'a');tag('10¢ に値引き','red',bC.localToWorld(V(0,-0.42,0.3)),3.5,'b');
  tag('41人','',V(-0.5,0.4,-0.75),1.4,'c');tag('41人','',V(0.5,0.4,-0.75),4.0,'d')}
 if(id==='predict'){tag('$2.50','y',bG.localToWorld(V(0,0.55,0)),0.2,'a');tag('10¢','',bC.localToWorld(V(0,0.55,0)),0.2,'b');
  tag('中身は同じ','',V(0,1.18,0.9),0.6,'e');tag('効き目も同じはず','teal',V(0,0.3,1.4),2.0,'c')}
 if(id==='result'){const a=0.61*1.25*back((u-2.6)/0.6)+0.001,b=0.85*1.25*back((u-5.4)/0.7)+0.001;barC.scale.set(1,a,1);barG.scale.set(1,b,1);
  L.a=['10¢\n61%','',V(-0.55,0.1+0.61*1.25+0.3,0.35),eout((u-3.0)/0.3),0,back((u-3.0)/0.35)];
  L.b=['$2.50\n85%','red',V(0.55,0.1+0.85*1.25+0.3,0.35),eout((u-5.8)/0.3),0,back((u-5.8)/0.35)];
  L.c=['痛みが減ったと答えた人','',V(0,-0.25,0.4),eout((u-1.0)/0.3),0,back((u-1.0)/0.35)]}
 if(id==='why'){pl.visible=false;L.b=['高い薬なら\n効くはず','',wpos(SH).add(V(-0.3,-0.45,-0.2)),eout((u-0.6)/0.2),0,back((u-0.6)/0.3),true];
  L.d=['痛み ↓','teal',wpos(SH).add(V(0,-0.5,0.55)),eout((u-3.4)/0.25),0,back((u-3.4)/0.3)];
  SH.rotation.z=u>3.4?-0.08:0}
 if(id==='but'){if(u>0.5)fig.forEach(f=>{f.g.position.y=0});
  tag('健康な大人 82人','',V(0,0.5,-0.4),1.2,'a');tag('軽い電気ショック','',V(0,0.3,0.6),3.2,'b');
  tag('本当の病気の痛みは？','red',V(0,0.3,1.2),6.0,'c')}
 if(id==='end'){pl.visible=true;L.a=['中身？','teal',pl.position.clone().add(V(0,0.2,0)),eout((u-1.0)/0.25),0,back((u-1.0)/0.3)];
  L.b=['値段？','y',btl.localToWorld(V(0,0.55,0)),eout((u-2.0)/0.25),0,back((u-2.0)/0.3)];SH.rotation.y=0.25*Math.sin(t*1.3)}
 if(id==='cite'||id==='outro'){/* keep room */}
 return L;
}
return {SHOTS,update};
}
