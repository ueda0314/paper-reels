// Todorov, Mandisodza, Goren & Hall (2005): 1-second competence judgments of candidate faces predict elections
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;

// ---------- face drawing (black-and-white head shots, as in the study)
function drawFace(cx,x,y,s,type){
 cx.save();cx.translate(x,y);cx.scale(s,s);
 cx.fillStyle='#d9d9d9';cx.fillRect(-120,-150,240,300);// photo bg
 cx.fillStyle='#3a3a3a';cx.beginPath();cx.moveTo(-120,150);cx.quadraticCurveTo(-110,70,0,62);cx.quadraticCurveTo(110,70,120,150);cx.fill();// suit
 cx.fillStyle='#f2f2f2';cx.beginPath();cx.moveTo(-24,64);cx.lineTo(0,110);cx.lineTo(24,64);cx.fill();
 cx.fillStyle='#555';cx.beginPath();cx.moveTo(-8,74);cx.lineTo(8,74);cx.lineTo(5,130);cx.lineTo(-5,130);cx.fill();// tie
 cx.fillStyle='#b8b8b8';cx.fillRect(-20,30,40,40);// neck
 cx.fillStyle='#c9c9c9';cx.beginPath();
 if(type===0){cx.moveTo(-62,-40);cx.quadraticCurveTo(-64,40,-40,62);cx.quadraticCurveTo(0,82,40,62);cx.quadraticCurveTo(64,40,62,-40);cx.quadraticCurveTo(60,-100,0,-102);cx.quadraticCurveTo(-60,-100,-62,-40);}
 else{cx.ellipse(0,-12,64,80,0,0,Math.PI*2)}
 cx.fill();
 cx.fillStyle=type===0?'#2b2b2b':'#7a7a7a';cx.beginPath();// hair
 if(type===0){cx.moveTo(-64,-38);cx.quadraticCurveTo(-70,-112,0,-112);cx.quadraticCurveTo(70,-112,64,-38);cx.quadraticCurveTo(56,-78,10,-84);cx.quadraticCurveTo(-30,-70,-64,-38);}
 else{cx.moveTo(-64,-10);cx.quadraticCurveTo(-70,-70,-44,-80);cx.lineTo(-40,-40);cx.quadraticCurveTo(-52,-30,-64,-10);cx.moveTo(64,-10);cx.quadraticCurveTo(70,-70,44,-80);cx.lineTo(40,-40);cx.quadraticCurveTo(52,-30,64,-10);}
 cx.fill();
 cx.strokeStyle='#222';cx.lineCap='round';
 cx.lineWidth=type===0?9:5;for(const sx of [-1,1]){cx.beginPath();cx.moveTo(sx*14,-34);cx.lineTo(sx*42,type===0?-40:-32);cx.stroke()}// brows
 cx.fillStyle='#222';for(const sx of [-1,1]){cx.beginPath();cx.ellipse(sx*27,-16,7,type===0?6:8,0,0,Math.PI*2);cx.fill()}
 cx.lineWidth=4;cx.beginPath();cx.moveTo(0,-8);cx.lineTo(-6,18);cx.lineTo(4,20);cx.stroke();// nose
 cx.lineWidth=5;cx.beginPath();if(type===0){cx.moveTo(-20,38);cx.quadraticCurveTo(0,48,20,38)}else{cx.moveTo(-16,42);cx.quadraticCurveTo(0,38,16,42)}cx.stroke();
 cx.restore();
}

// ================= STAGE SET (two candidates at podiums)
const st=new THREE.Group();scene.add(st);
const cand=[];
for(const [x,shirt,hair,tie] of [[-0.9,0x2b2d42,0x2b2018,0xe63946],[0.9,0x3d405b,0x8a8a8a,0x457b9d]]){
 const P=person({seated:false,shirt,hair,parent:st,pos:V(x,0,-0.35),rotY:Math.PI/2});
 rbox(0.05,0.42,0.11,0.02,mat(tie),V(-0.3,1.38,0),P.g);
 rbox(0.06,0.2,0.36,0.03,mat(0xffffff),V(-0.28,1.62,0),P.g);
 P.pose(0,0.25,0.9);P.pose(1,0.25,0.9);
 const pod=new THREE.Group();pod.position.set(x,0,0.2);st.add(pod);
 rbox(0.95,1.15,0.55,0.06,mat(0xf7f7f2,{roughness:.4}),V(0,0.575,0),pod);
 rbox(0.97,0.12,0.6,0.04,mat(0x2a9d8f,{roughness:.4}),V(0,1.18,0),pod);
 rbox(0.6,0.28,0.04,0.04,mat(x<0?0xe63946:0x457b9d,{roughness:.4}),V(0,0.75,0.29),pod);
 cand.push({P,pod,x});
}
// stars banner
const banner=rbox(3.2,0.5,0.06,0.05,mat(0x1d3557,{roughness:.6}),V(0,3.1,-1.2),st);
for(let i=0;i<7;i++){const sh=new THREE.Shape();for(let k=0;k<10;k++){const r=k%2?0.06:0.14,a=Math.PI/2+k*Math.PI/5;k?sh.lineTo(r*Math.cos(a),r*Math.sin(a)):sh.moveTo(r*Math.cos(a),r*Math.sin(a))}
 const m=mesh(new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:false}),mat(0xffffff),V(-1.35+i*0.45,3.1,-1.16),st)}
// ballot box
const bb=new THREE.Group();bb.position.set(0,0,1.25);st.add(bb);
rbox(0.62,0.5,0.46,0.04,mat(0xffffff,{roughness:.35}),V(0,0.25,0),bb);
rbox(0.3,0.02,0.05,0.01,mat(0x111111),V(0,0.505,0),bb);
const ballot=rbox(0.22,0.01,0.3,0.005,mat(0xfff8e1),V(0,0.9,0),bb);
// crowns of light on winner
const haloM=new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:0,depthWrite:false});
const halo=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.03,10,64),haloM);halo.rotation.x=Math.PI/2;halo.position.set(-0.9,2.55,-0.35);st.add(halo);
const spot=new THREE.SpotLight(0xfff1c0,0,10,0.35,0.6,1);spot.position.set(-0.9,5.5,2.5);spot.target.position.set(-0.9,1.5,-0.3);st.add(spot,spot.target);

// ================= LAB SET (participant + monitor)
const lab=new THREE.Group();scene.add(lab);
const deskM=mat(0xc8a27a,{roughness:.6});
rbox(1.2,0.07,1.5,0.02,deskM,V(0,0.95,0),lab);
for(const [x,z] of [[-0.5,-0.65],[-0.5,0.65],[0.5,-0.65],[0.5,0.65]])rbox(0.06,0.92,0.06,0.02,deskM,V(x,0.46,z),lab);
const mon=new THREE.Group();mon.position.set(-0.3,1.62,0);lab.add(mon);
rbox(0.08,0.72,1.18,0.03,mat(0x2b2d42,{roughness:.35}),V(0,0,0),mon);
rbox(0.06,0.4,0.08,0.02,mat(0x2b2d42),V(0.02,-0.45,0),mon);
rbox(0.3,0.03,0.4,0.015,mat(0x2b2d42),V(0.02,-0.64,0),mon);
const cv=document.createElement('canvas');cv.width=1024;cv.height=600;const cx=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.08,0.633),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
scr.rotation.y=Math.PI/2;scr.position.x=0.045;mon.add(scr);
rbox(0.14,0.03,0.08,0.015,mat(0x2b2d42),V(0.25,1.0,0.25),lab);// mouse
rbox(0.25,0.02,0.6,0.01,mat(0x3d405b),V(0.2,0.995,0),lab);// keyboard
const PP=person({shirt:0xf4a261,hair:0x3b2a20,parent:lab,pos:V(0.85,0,0)});
PP.pose(0,0.95,0.6);PP.pose(1,0.95,0.6);
rbox(0.5,0.08,0.5,0.03,mat(0x3d405b),V(0.9,0.62,0),lab);// chair seat
rbox(0.08,0.7,0.5,0.03,mat(0x3d405b),V(1.18,1.0,0),lab);

let lastKey='';
function screen(mode,a=0,b=0){const key=mode+'|'+a+'|'+b;if(key===lastKey)return;lastKey=key;
 cx.fillStyle='#f5f5f5';cx.fillRect(0,0,1024,600);
 const font=(w,px)=>`${w} ${px}px "JP", sans-serif`;cx.textAlign='center';cx.textBaseline='middle';
 if(mode==='fix'){cx.fillStyle='#222';cx.font=font(900,120);cx.fillText('+',512,300)}
 if(mode==='faces'||mode==='hide'){drawFace(cx,290,270,1.35,0);drawFace(cx,734,270,1.35,1);
  if(mode==='faces'&&a>0){cx.fillStyle='#e63946';cx.fillRect(112,560,800*a,22)}
  if(mode==='hide'){const rows=['政党','名前','経歴'];for(const [fx] of [[290],[734]])for(let k=0;k<a;k++){
   cx.fillStyle='rgba(17,17,17,.86)';cx.beginPath();cx.roundRect(fx-150,64+k*150,300,120,24);cx.fill();
   cx.fillStyle='#fff';cx.font=font(900,64);cx.fillText(rows[k]+' ？',fx,126+k*150)}}}
 if(mode==='choose'){cx.fillStyle='#111';cx.font=font(900,70);cx.fillText('どちらが有能そう？',512,120);
  for(const [fx,l] of [[290,'A'],[734,'B']]){cx.fillStyle='#fff';cx.strokeStyle='#111';cx.lineWidth=8;cx.beginPath();cx.roundRect(fx-150,220,300,260,30);cx.fill();cx.stroke();
   cx.fillStyle='#111';cx.font=font(900,150);cx.fillText(l,fx,355)}
  if(a){cx.strokeStyle='#e63946';cx.lineWidth=22;cx.beginPath();cx.arc(290,350,190*Math.min(1,a),0,Math.PI*2*Math.min(1,a*1.2));cx.stroke()}}
 tex.needsUpdate=true}

// ================= CHART SET (prediction rates)
const ch=new THREE.Group();scene.add(ch);
rbox(3.4,0.12,1.0,0.06,mat(0xffffff,{roughness:.5}),V(0,0.06,0),ch);
const BH=2.2;
const ghostM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.3});
function bar(c){const g=new THREE.Group();ch.add(g);const gh=rbox(0.66,BH,0.66,0.1,ghostM,V(0,0.12+BH/2,0),g);const b=new THREE.Group();b.position.y=0.12;g.add(b);rbox(0.62,1,0.62,0.1,mat(c,{roughness:.4}),V(0,0.5,0),b);return {g,b,gh}}
const B=[bar(0xffc300),bar(0x2a9d8f),bar(0x2a9d8f)];
const halfM=mat(0x111111);const half=rbox(3.2,0.03,0.03,0.015,halfM,V(0,0.12+BH*0.5,0.45),ch);

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0,2.3,9.4),V(0,2.0,0),V(0,2.6,10.6),V(0,1.95,0),'dark',34],
 hook2:[V(-1.0,2.5,10.4),V(-0.1,1.95,0),V(-0.5,2.4,10.0),V(-0.2,1.95,0),'dark',34],
 title:[V(3.6,2.9,4.2),V(0,1.35,0),V(3.0,2.6,3.6),V(0,1.35,0),'cream',34],
 photos:[V(1.5,1.95,2.3),V(-0.3,1.55,0),V(1.3,1.9,2.0),V(-0.3,1.55,0),'cream',36],
 flash:[V(1.1,1.8,1.75),V(-0.3,1.55,0),V(1.0,1.78,1.6),V(-0.3,1.55,0),'cream',38],
 unknown:[V(1.3,1.9,2.0),V(-0.3,1.55,0),V(1.5,1.95,2.3),V(-0.3,1.55,0),'cream',36],
 expect:[V(0.6,2.4,10.4),V(0,1.95,0),V(-0.2,2.3,10.0),V(0,1.95,0),'mint',34],
 result:[V(-0.3,1.6,10.0),V(0,1.05,0),V(0.3,1.7,10.4),V(0,1.05,0),'sky',34],
 more:[V(0.4,1.7,10.6),V(0,1.05,0),V(-0.2,1.6,10.8),V(0,1.05,0),'sky',34],
 caveat:[V(0.2,2.4,10.4),V(0,1.95,0),V(-0.2,2.4,10.8),V(0,1.95,0),'lav',34],
 q:[V(-1.4,2.3,9.8),V(0,1.95,0),V(1.4,2.3,9.8),V(0,1.95,0),'dark',34],
 end:[V(0,2.4,10.4),V(0,1.95,0),V(0,3.6,12.5),V(0,1.8,0),'lav',34],
};
const LAB=['title','photos','flash','unknown'],CH=['result','more'];
const pop=(u,d)=>[eout((u-d)/0.3),back((u-d)/0.35)];
function update(id,u,t,s){
 lab.visible=LAB.includes(id);ch.visible=CH.includes(id);st.visible=!lab.visible&&!ch.visible;
 haloM.opacity=0;spot.intensity=0;ballot.visible=false;
 for(const c of cand){c.P.g.position.y=0;c.P.head.rotation.set(0,0,0)}
 // idle sway
 cand.forEach((c,i)=>{c.P.head.rotation.x=0.05*Math.sin(t*1.3+i*2);c.P.pose(0,0.25,0.9+0.08*Math.sin(t*1.7+i));c.P.pose(1,0.25,0.9+0.08*Math.sin(t*1.5+i+1))});
 const L={};
 const head=i=>wpos(cand[i].P.head);
 if(id==='hook'){spot.intensity=30*(0.5+0.5*Math.sin(t*2));const k=(u%1.6)/1.6;ballot.visible=true;ballot.position.y=lerp(1.1,0.5,eio(k));}
 if(id==='hook2'){
  const [o,sc]=pop(u,1.6);L.t=['1秒','y',V(0,2.1,0.4),o,0,1.3*sc];
  if(u>4.0){spot.intensity=60;haloM.opacity=eout((u-4.0)/0.3);halo.rotation.z=t}
  const [o2,s2]=pop(u,4.0);L.w=['当選 〇','red',head(0).add(V(0,0.75,0)),o2,0,1.2*s2];
 }
 if(id==='expect'){
  const [o,sc]=pop(u,1.0);L.a=['有能そう','y',head(0).add(V(0,0.72,0)),o,0,sc];
  const [o2,s2]=pop(u,3.6);L.b=['当選するとは\n限らない','',V(0,1.75,0.5),o2,0,1.1*s2];
  if(u>3.6){ballot.visible=true;ballot.position.y=lerp(1.1,0.5,eio(((u-3.6)%1.4)/1.4))}
 }
 if(id==='caveat'){
  const [o,sc]=pop(u,1.2);L.a=['顔の印象 ⇄ 当選\n関係はある','teal',V(0,2.65,0.4),o,0,sc];
  const [o2,s2]=pop(u,3.0);L.b=['顔が票を\n動かした？','',V(0,1.55,0.5),o2,0,1.1*s2];
 }
 if(id==='q'){const [o,sc]=pop(u,0.2);L.a=['政策？','y',head(1).add(V(0,0.72,0)),o,0,1.2*sc];
  const [o2,s2]=pop(u,1.4);L.b=['顔の印象？','red',head(0).add(V(0,0.72,0)),o2,0,1.2*s2]}
 if(id==='end'||id==='cite'||id==='outro'){spot.intensity=20;haloM.opacity=0.5;halo.rotation.z=t}
 // ---- lab
 if(lab.visible){
  PP.head.rotation.z=-0.08;
  if(id==='title'){screen('faces');const [o,sc]=pop(u,0.4);L.t=['Todorov et al. (2005)','',V(0,0.35,1.0),o,0,sc]}
  if(id==='photos'){screen('faces');
   const [o,sc]=pop(u,1.4);L.a=['候補者A','red',V(-0.3,1.38,0.27),o,0,sc];
   const [o2,s2]=pop(u,1.8);L.b=['候補者B','',V(-0.3,1.38,-0.27),o2,0,s2]}
  if(id==='flash'){
   if(u<0.5)screen('fix');else if(u<1.5)screen('faces',Math.round((1-(u-0.5))*40)/40);
   else screen('choose',u>3.6?Math.round(clamp((u-3.6)/0.4)*20)/20:0);
   // headline already says 1秒だけ
   if(u>3.4){const k=Math.max(0,Math.sin(Math.PI*clamp((u-3.4)/0.4)));PP.pose(1,0.95,0.6+0.15*k)}
  }
  if(id==='unknown'){screen('hide',u<0.6?0:u<1.0?1:u<1.4?2:3)}
 }
 // ---- chart
 if(ch.visible){
  const pos=id==='result'?[0,9,9]:[-1.05,0,1.05];
  const grow=[id==='result'?eio((u-0.9)/1.4):1,id==='more'?eio((u-0.6)/1.0):0,id==='more'?eio((u-2.0)/1.0):0];
  const val=[0.676,0.716,0.668];
  B.forEach((b,i)=>{const x=id==='more'&&i===0?lerp(0,-1.05,eio(u/0.6)):pos[i];b.g.position.x=x;b.g.visible=x<5;b.b.scale.y=Math.max(0.001,BH*val[i]*grow[i])});
  halfM.color.set(0x111111);half.visible=true;
  const top=i=>V(B[i].g.position.x,0.12+BH*val[i]+0.32,0.4);
  if(id==='result'){
   const [o,sc]=pop(u,3.6);L.v=['約68%','y',top(0),o,0,1.35*sc];
   L.n=['1秒・上院選','',V(0,0.55,0.5),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)];
   const [o3,s3]=pop(u,5.0);L.h=['偶然なら50%','',V(1.15,0.12+BH*0.5+0.22,0.45),o3*0.95,0,0.8*s3];
  }else{
   L.v=['約68%','y',top(0),1,0,1];L.n=['1秒\n上院選','',V(B[0].g.position.x,0.6,0.5),1,0,1];
   const [o1,s1]=pop(u,1.4),[o2,s2]=pop(u,2.8);
   L.v2=['約72%','teal',top(1),o1,0,1.15*s1];L.n2=['制限なし\n上院選','',V(0,0.6,0.5),eout((u-0.8)/0.3),0,back((u-0.8)/0.35)];
   L.v3=['約67%','teal',top(2),o2,0,1.15*s2];L.n3=['制限なし\n下院選','',V(1.05,0.6,0.5),eout((u-2.2)/0.3),0,back((u-2.2)/0.35)];
  }
 }
 return L;
}
return {SHOTS,update};
}
