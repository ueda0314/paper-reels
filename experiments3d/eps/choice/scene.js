// Johansson et al. (2005) choice blindness
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const room=new THREE.Group();scene.add(room);
const legM=mat(0x3d405b),seatM=mat(0xe9c46a),wood=mat(0xc68b59,{roughness:.7});
// table: participant at +x (faces -x), experimenter at -x (faces +x)
const TOP=0.98;
rbox(1.3,0.08,1.4,0.03,wood,V(0,TOP-0.04,0),room);
for(const [a,b] of [[-0.55,-0.6],[0.55,-0.6],[-0.55,0.6],[0.55,0.6]])rbox(0.07,TOP-0.08,0.07,0.02,legM,V(a,(TOP-0.08)/2,b),room);
function chair(P){rbox(0.6,0.08,0.6,0.04,seatM,V(0.05,0.66,0),P.g);rbox(0.08,0.7,0.6,0.04,seatM,V(0.38,1.05,0),P.g);
 for(const [a,b] of [[-0.2,-0.25],[0.3,-0.25],[-0.2,0.25],[0.3,0.25]])rbox(0.05,0.62,0.05,0.02,legM,V(a,0.31,b),P.g)}
const subj=person({parent:room,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(1.25,0,0)});chair(subj);
const expr=person({parent:room,shirt:0xf1f1f1,pants:0x52576b,hair:0x222222,glasses:true,pos:V(-1.25,0,0),rotY:Math.PI});chair(expr);
const SH=subj.head;

// ---- face photo textures
function faceTex(kind){const c=document.createElement('canvas');c.width=360;c.height=500;const g=c.getContext('2d');
 g.fillStyle=kind==='A'?'#cfe3f5':'#f6dccb';g.fillRect(0,0,360,500);
 const hair=kind==='A'?'#2b1d14':'#d9a441';
 g.fillStyle=hair;
 if(kind==='A'){g.beginPath();g.ellipse(180,220,128,135,0,0,Math.PI*2);g.fill();g.fillRect(52,220,256,110)}
 else{g.beginPath();g.ellipse(180,215,135,140,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(45,215);g.quadraticCurveTo(20,430,70,470);g.lineTo(290,470);g.quadraticCurveTo(340,430,315,215);g.fill()}
 g.fillStyle='#4a6fa5';g.beginPath();g.ellipse(180,520,150,110,0,0,Math.PI*2);g.fill();
 g.fillStyle='#ffdcbf';g.fillRect(150,330,60,70);
 g.beginPath();g.ellipse(180,250,98,118,0,0,Math.PI*2);g.fill();
 g.fillStyle=hair;// bangs
 if(kind==='A'){g.beginPath();g.ellipse(180,165,104,62,0,Math.PI,0);g.fill();g.fillRect(76,160,208,22)}
 else{g.beginPath();g.moveTo(80,200);g.quadraticCurveTo(150,110,285,190);g.quadraticCurveTo(200,120,80,200);g.fill();g.beginPath();g.ellipse(190,150,100,48,0.15,Math.PI,0);g.fill()}
 g.fillStyle='#222';for(const x of [140,220]){g.beginPath();g.ellipse(x,250,11,15,0,0,Math.PI*2);g.fill()}
 g.strokeStyle='#222';g.lineWidth=6;g.lineCap='round';
 for(const x of [140,220]){g.beginPath();g.moveTo(x-20,222+(kind==='A'?0:-4));g.lineTo(x+20,220+(kind==='A'?2:-6));g.stroke()}
 g.strokeStyle='#c0392b';g.lineWidth=7;g.beginPath();g.arc(180,300,kind==='A'?22:28,0.2*Math.PI,0.8*Math.PI);g.stroke();
 g.fillStyle='rgba(255,140,140,.5)';for(const x of [118,242]){g.beginPath();g.ellipse(x,290,18,11,0,0,Math.PI*2);g.fill()}
 if(kind==='B'){// earrings
  for(const x of [84,276]){g.fillStyle='#ffc300';g.strokeStyle='#8a6100';g.lineWidth=4;g.beginPath();g.arc(x,300,17,0,Math.PI*2);g.fill();g.stroke();
   g.beginPath();g.moveTo(x,270);g.lineTo(x,284);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x-6,294,5,0,Math.PI*2);g.fill()}}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const TEX={A:faceTex('A'),B:faceTex('B')};
// card: group whose photo faces local +x
function card(kind,parent=room){const g=new THREE.Group();parent.add(g);
 const frameM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,emissive:0x000000});
 rbox(0.025,0.74,0.54,0.015,frameM,V(0,0,0),g);
 rbox(0.02,0.7,0.5,0.012,mat(0x7a1f2b,{roughness:.6}),V(-0.006,0,0),g);// back
 const ph=mesh(new THREE.PlaneGeometry(0.46,0.64),new THREE.MeshStandardMaterial({map:TEX[kind],roughness:.55}),V(0.0135,0,0),g);ph.rotation.y=Math.PI/2;ph.castShadow=false;
 return {g,frameM,kind}}
const cA=card('A'),cB=card('B');
const glow=(c,col,k)=>{c.frameM.color.set(k>0?col:0xffffff);c.frameM.emissive.set(col);c.frameM.emissiveIntensity=k};
// pose a card: position, yaw (rotation.y), tilt (rotation.z)
const put=(c,p,ry=0,rz=0,s=1)=>{c.g.position.copy(p);c.g.rotation.set(0,ry,rz);c.g.scale.setScalar(s);c.g.visible=true};
const UP=TOP+0.4;
const spot=new THREE.SpotLight(0xffffff,0,7,0.38,0.6);spot.position.set(0.6,4.6,1.2);spot.target=subj.g;room.add(spot);

// ---- result set: 4 cards on a plinth
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(1.8,0.12,0.7,0.05,mat(0xffffff),V(0,0.06,0),st);rbox(1.6,0.06,0.5,0.03,mat(0xffffff),V(0,0.86+0.18-0.03,-0.05),st);
const four=[0,1,2,3].map(i=>{const c=card('B',st);return c});
// ---- counter set: face card, jam jar, ballot box on the table
const ct=new THREE.Group();room.add(ct);ct.visible=false;
const jar=new THREE.Group();ct.add(jar);jar.position.set(0.05,TOP,0);
mesh(new THREE.CylinderGeometry(0.15,0.15,0.3,32),mat(0xc1121f,{roughness:.25,transparent:true,opacity:.92}),V(0,0.15,0),jar);
mesh(new THREE.CylinderGeometry(0.165,0.165,0.06,32),mat(0xf4f1de),V(0,0.33,0),jar);
rbox(0.012,0.12,0.2,0.01,mat(0xfffbe6),V(0.15,0.15,0),jar).rotation.y=0;
const box=new THREE.Group();ct.add(box);box.position.set(0.5,TOP,0);
rbox(0.36,0.34,0.36,0.03,mat(0xf8f9fa),V(0,0.17,0),box);rbox(0.04,0.012,0.22,0.004,mat(0x222222),V(0,0.345,0),box);
const ballot=rbox(0.012,0.16,0.12,0.004,mat(0xffffff),V(0,0.4,0),box);

const SHOTS={
 hook:[V(-1.3,2.35,3.3),V(0.75,1.75,0.1),V(-1.1,2.3,3.0),V(0.75,1.75,0.1),'dark',40],
 hook2:[V(3.9,3.6,1.9),V(-0.35,1.15,0),V(3.6,3.4,1.7),V(-0.35,1.15,0),'dark',40],
 title:[V(3.2,4.0,4.6),V(0,1.1,0),V(2.8,3.6,4.1),V(0,1.1,0),'cream',36],
 task:[V(3.1,2.75,3.0),V(0.4,1.45,0),V(2.8,2.65,2.65),V(0.4,1.45,0),'cream',40],
 swap:[V(3.9,3.6,1.9),V(-0.35,1.15,0),V(3.6,3.4,1.7),V(-0.35,1.15,0),'rose',40],
 expect:[V(-1.4,2.5,3.4),V(0.7,2.0,0.2),V(-1.2,2.45,3.1),V(0.7,2.0,0.2),'sky',40],
 result:[V(0,1.6,5.0),V(0,1.0,0),V(0,1.55,4.6),V(0,1.0,0),'mint',36],
 reason:[V(-1.3,2.45,3.3),V(0.7,1.95,0.15),V(-1.1,2.4,3.0),V(0.7,1.95,0.15),'dark',40],
 interp:[V(-1.4,2.3,3.3),V(0.5,1.75,0.2),V(-1.2,2.25,3.0),V(0.5,1.75,0.2),'lav',40],
 counter:[V(0.05,2.6,4.3),V(0.05,1.45,0),V(0.05,2.5,3.9),V(0.05,1.45,0),'gray',38],
 end:[V(-1.1,2.3,3.0),V(0.75,1.75,0.1),V(-0.8,2.2,2.5),V(0.75,1.8,0.1),'dark',42],
};
// held in participant's hand, photo turned toward camera side (+z)
const HELD=V(0.58,1.5,0.4),HELD_RY=-1.75;
const holdPose=()=>{subj.pose(0,1.25,0.9);subj.pose(1,1.25,0.9)};
const bub=(txt,who,at,u,dy=0.42,dx=V(0,0,0))=>[txt,'',wpos(who).add(V(0,dy,0)).add(dx),eout((u-at)/0.15),0,back((u-at)/0.3),true];
const lab=(txt,cls,p,at,u)=>[txt,cls,p,eout((u-at)/0.25),0,back((u-at)/0.35)];

function update(id,u,t,s){
 const L={};const D=s.dur||s.len;
 room.visible=id!=='result';st.visible=id==='result';ct.visible=id==='counter';
 subj.g.visible=true;expr.g.visible=!['hook','reason','end','expect'].includes(id);
 subj.pose(0,0.5,1.0);subj.pose(1,0.5,1.0);expr.pose(0,0.5,1.0);expr.pose(1,0.5,1.0);
 SH.rotation.set(0,0,0);spot.intensity=0;glow(cA,0,0);glow(cB,0,0);
 cA.g.visible=true;cB.g.visible=true;cA.g.scale.setScalar(1);cB.g.scale.setScalar(1);
 const upright=()=>{put(cA,V(-0.1,UP,0.32));put(cB,V(-0.1,UP,-0.32))};
 if(id==='hook'||id==='end'||id==='reason'){holdPose();put(cB,HELD,HELD_RY,0.12);cA.g.visible=false;spot.intensity=35;
  SH.rotation.y=0.18*Math.sin(t*1.3);SH.rotation.z=0.05*Math.sin(t*2.1)}
 if(id==='hook'){L.q=['？','y',wpos(SH).add(V(0,0.5,0.05)),1,0,1];L.c=['渡された写真','red',V(0.58,2.0,0.45),eout((u-1.6)/0.25),0,back((u-1.6)/0.35)]}
 if(id==='end'){L.q=['？','y',wpos(SH).add(V(0,0.5,0.05)),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)]}
 if(id==='hook2'){// quick version of the swap from above
  const a=eio((u-0.6)/0.8),b=eio((u-1.6)/0.8),c=eio((u-2.6)/0.8);
  put(cA,V(lerp(-0.1,-0.35,b),lerp(UP,TOP+0.03,a)-0.5*c,0.32*(1-b)),0,-Math.PI/2*a);
  put(cB,V(lerp(lerp(-0.1,-0.35,b),0.4,c),lerp(UP,TOP+0.03,a),lerp(-0.32,0,b)),0,-Math.PI/2*a*(1-c));
  cA.g.visible=c<0.95;glow(cA,0x2a9d8f,u<0.6?1.2:0);
  expr.pose(0,b>0&&c<1?1.3:0.5,0.6);expr.pose(1,b>0&&c<1?1.3:0.5,0.6);
  L.a=lab('選んだ','teal',V(-0.1,UP+0.55,0.32),0.1,u);L.a[3]*=1-eout((u-0.6)/0.2);
  L.x=lab('すり替え','red',V(-0.3,TOP+0.5,0),2.6,u);
  L.b=bub('この顔が好き',SH,4.0,u,0.4,V(-0.3,0,0.7))}
 if(id==='title'){upright();L.t=['Johansson et al. (2005)','',V(0,0.45,0.9),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='task'){upright();const at=D*0.72;
  if(u>at){const k=eout((u-at)/0.3);subj.pose(0,lerp(0.5,1.45,k),lerp(1.0,0.1,k));glow(cA,0x2a9d8f,1.2*k)}
  L.a=lab('A','',V(-0.1,UP+0.5,0.32),0.8,u);L.b=lab('B','',V(-0.1,UP+0.5,-0.32),1.0,u);
  if(u>at)L.p=bub('こっち！',SH,at,u,0.3,V(-0.45,0,0.4))}
 if(id==='swap'){const f=x=>D*x;
  const a=eio((u-f(0.05))/0.5),b=eio((u-f(0.18))/0.7),c=eio((u-f(0.33))/0.6),d=eio((u-f(0.45))/0.8),e=eio((u-f(0.58))/0.5);
  // flip both down, slide to experimenter, A sinks below the edge, B travels to participant and is lifted
  put(cA,V(lerp(-0.1,-0.45,b),lerp(UP,TOP+0.03,a)-0.6*c,0.32*(1-b*0.4)),0,-Math.PI/2*a);
  put(cB,V(lerp(lerp(-0.1,-0.45,b),0.5,d),lerp(lerp(UP,TOP+0.03,a),UP+0.05,e),lerp(-0.32,0,d)),0,-Math.PI/2*a*(1-e));
  cA.g.visible=c<0.97;glow(cA,0x2a9d8f,u<f(0.05)?1.2:0);
  const reach=u>f(0.15)&&u<f(0.75);expr.pose(0,reach?1.35:0.5,reach?0.4:1.0);expr.pose(1,reach?1.35:0.5,reach?0.4:1.0);
  L.a=lab('選んだ A','teal',V(-0.1,UP+0.55,0.32),0.0,u);L.a[3]*=1-eout((u-f(0.05))/0.2);
  L.x=lab('こっそり隠す','red',V(-0.6,TOP+0.25,0.25),f(0.36),u);L.x[3]*=1-eout((u-f(0.6))/0.2);
  L.y=lab('B を手渡す','red',V(0.4,UP+0.55,0),f(0.6),u);
  L.q=['なぜこちらを？','',V(-0.6,1.55,-0.55),eout((u-f(0.75))/0.15),0,back((u-f(0.75))/0.3),true]}
 if(id==='expect'){holdPose();put(cB,HELD,HELD_RY,0.12);spot.intensity=25;
  const k=eout((u-0.6)/0.4);put(cA,V(0.3,2.38,0.75),-2.1,0,0.65*k+0.001);glow(cA,0x2a9d8f,0.8);
  L.a=lab('さっき選んだ顔','teal',V(0.3,1.98,0.75),0.8,u);
  
  L.b=lab('すぐ気づくはず！','',V(0.58,1.0,0.45),D*0.6,u)}
 if(id==='result'){const at=D*0.45;
  four.forEach((c,i)=>{const x=(i%2-0.5)*0.72,y=i<2?1.05:0.18;const hop=i===0&&u>at?Math.sin(clamp((u-at)/0.4)*Math.PI)*0.15:0;
   put(c,V(x,y+0.4+hop,0),-Math.PI/2,0,eout((u-0.3-0.15*i)/0.3)+0.001);
   glow(c,i===0?0x2a9d8f:0x9aa5b1,u>at?(i===0?1.2:0.5):0)});
  L.y=lab('気づいた','teal',V(-0.36,1.5,0.3),at,u);
  [1,2,3].forEach(i=>{L['n'+i]=lab('気づかない','',V((i%2-0.5)*0.72,i<2?1.5:0.63,0.3),at+0.5+0.15*i,u)})}
 if(id==='reason'){const at=D*0.38,at2=D*0.66;
  L.b=bub('イヤリングが素敵！',SH,at,u,0.5,V(-0.4,0,0.4));
  if(u>at2){const k=eout((u-at2)/0.4);put(cA,V(0.3,2.38,0.75),-2.1,0,0.65*k+0.001);glow(cA,0xe63946,1.0);
   L.b[3]*=1-eout((u-at2)/0.2);L.a=lab('元の顔：イヤリングなし','red',V(0.3,1.98,0.75),at2+0.3,u)}
  L.e=lab('イヤリング','y',V(0.3,1.25,0.7),at+0.3,u);L.e[3]*=u>at2?0:1}
 if(id==='interp'){holdPose();put(cB,HELD,HELD_RY,0.12);spot.intensity=20;expr.g.visible=false;cA.g.visible=false;
  L.a=lab('① 選ぶ','teal',V(-0.2,2.12,0.9),0.4,u);L.b=lab('② すり替えられる','red',V(-0.2,1.9,0.9),1.0,u);L.c=lab('③ 理由をあとから作る','y',V(-0.2,1.68,0.9),1.6,u)}
 if(id==='counter'){expr.g.visible=false;put(cB,V(-0.45,TOP+0.3,0),-Math.PI/2,0,0.75);subj.g.visible=false;cA.g.visible=false;
  const s1=back((u-0.3)/0.4),s2=back((u-D*0.68)/0.4),s3=back((u-D*0.8)/0.4);
  cB.g.scale.setScalar(0.75*Math.max(0.001,s1));jar.scale.setScalar(Math.max(0.001,s2));box.scale.setScalar(Math.max(0.001,s3));
  ballot.position.y=0.42-0.2*eio((u-D*0.85)/0.6);
  L.a=lab('顔写真','',V(-0.45,TOP+0.78,0),0.5,u);L.j=lab('ジャムの味','red',V(0.05,TOP+0.55,0),D*0.68,u);L.v=lab('政治の意見','teal',V(0.5,TOP+0.55,0),D*0.8,u);
  L.w=lab('大事な決断でも？','y',V(0.05,TOP+0.95,0),D*0.32,u);L.w[3]*=1-eout((u-D*0.62)/0.2)}
 if(id==='cite'||id==='outro'){holdPose();put(cB,HELD,HELD_RY,0.12);cA.g.visible=false}
 return L;
}
return {SHOTS,update};
}
