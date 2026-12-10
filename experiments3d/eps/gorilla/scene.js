// Simons & Chabris (1999) invisible gorilla
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const court=new THREE.Group();scene.add(court);
rbox(6.4,0.04,4.6,0.02,mat(0xdcb07a,{roughness:.7}),V(0,0.02,0),court);
const lineM=mat(0xffffff,{roughness:.6});
rbox(6.0,0.012,0.05,0.005,lineM,V(0,0.045,-2.05),court);rbox(6.0,0.012,0.05,0.005,lineM,V(0,0.045,2.05),court);
rbox(0.05,0.012,4.1,0.005,lineM,V(-3.0,0.045,0),court);rbox(0.05,0.012,4.1,0.005,lineM,V(3.0,0.045,0),court);
// elevator-door style back wall + curtain (for the 2010 follow-up)
const wall=new THREE.Group();court.add(wall);
rbox(7.0,3.2,0.12,0.04,mat(0xe9e4da),V(0,1.6,-2.6),wall);
const curM=mat(0xc1121f,{roughness:.85});const curtain=new THREE.Group();court.add(curtain);curtain.visible=false;
for(let i=0;i<14;i++)mesh(new THREE.CylinderGeometry(0.16,0.16,2.9,16),curM,V(-3.2+i*0.49,1.5,-2.45),curtain);
// players
const S=0.72;const ppl=[];
const base=[[-1.55,0.75],[0.35,-1.15],[1.65,0.9],[-1.05,-0.95],[1.25,-0.85],[-0.75,1.35]];
base.forEach(([x,z],i)=>{const w=i<3;const P=person({seated:false,shirt:w?0xf7f7f7:0x1d1d1d,pants:w?0x8d99ae:0x3d405b,hair:[0x222222,0x6b4226,0x111111,0x8b5a2b,0x333333,0x5c4033][i],parent:court,pos:V(x,0,z)});
 P.g.scale.setScalar(S);P.w=w;P.bx=x;P.bz=z;ppl.push(P)});
const ballM=mat(0xf77f00,{roughness:.6});
const balls=[mesh(new THREE.SphereGeometry(0.12,24,16),ballM,V(0,1,0),court),mesh(new THREE.SphereGeometry(0.12,24,16),ballM,V(0,1,0),court)];
// gorilla (faces -x locally, like person)
const gor=new THREE.Group();court.add(gor);
const fur=mat(0x262626,{roughness:.95}),face=mat(0x5e5048,{roughness:.8}),eyeW=mat(0xffffff),eyeB=mat(0x111111);
const torso=new THREE.Group();gor.add(torso);
mesh(new THREE.CapsuleGeometry(0.42,0.5,8,20),fur,V(0,1.25,0),torso).scale.set(1,1,1.15);
mesh(new THREE.SphereGeometry(0.3,24,16),mat(0x3a3a3a,{roughness:.9}),V(-0.22,1.3,0),torso).scale.set(0.6,1,1.2);
const ghead=new THREE.Group();ghead.position.set(-0.05,1.98,0);torso.add(ghead);
mesh(new THREE.SphereGeometry(0.3,32,24),fur,V(0,0,0),ghead).scale.set(1,1.05,1);
mesh(new THREE.SphereGeometry(0.2,24,16),face,V(-0.19,-0.06,0),ghead).scale.set(0.7,0.9,1.15);
rbox(0.12,0.08,0.42,0.03,fur,V(-0.22,0.1,0),ghead);
for(const z of [-0.09,0.09]){mesh(new THREE.SphereGeometry(0.045,12,10),eyeW,V(-0.3,0.03,z),ghead);mesh(new THREE.SphereGeometry(0.025,12,10),eyeB,V(-0.34,0.03,z),ghead)}
const garms=[];for(const side of [1,-1]){const a=new THREE.Group();a.position.set(0,1.58,0.5*side);torso.add(a);
 limb(V(0,0,0),V(0,-0.5,0),0.14,fur,a);const f=new THREE.Group();f.position.set(0,-0.5,0);a.add(f);limb(V(0,0,0),V(0,-0.5,0),0.13,fur,f);
 mesh(new THREE.SphereGeometry(0.15,16,12),face,V(0,-0.58,0),f);garms.push({a,f})}
const glegs=[];for(const side of [1,-1]){const l=new THREE.Group();l.position.set(0,0.82,0.22*side);gor.add(l);limb(V(0,0,0),V(0,-0.68,0),0.17,fur,l);
 rbox(0.36,0.12,0.22,0.05,face,V(-0.08,-0.76,0),l);glegs.push(l)}
gor.scale.setScalar(0.74);
const gArm=(i,sz,ez,sx=0)=>{garms[i].a.rotation.set(sx,0,-sz);garms[i].f.rotation.set(0,0,-ez)};
const faceDir=(o,dx,dz)=>{o.rotation.y=Math.atan2(dz,-dx)};
// mode: walk | thump | idle ; x position
function gorSet(x,mode,tt){gor.visible=true;gor.position.set(x,0,0.1);
 const sw=Math.sin(tt*7);
 if(mode==='walk'){faceDir(gor,-1,0);glegs[0].rotation.z=0.45*sw;glegs[1].rotation.z=-0.45*sw;gArm(0,-0.35*sw+0.15,0.3);gArm(1,0.35*sw+0.15,0.3);torso.position.y=0.04*Math.abs(Math.sin(tt*7));torso.rotation.x=0.05*sw}
 else{faceDir(gor,0,1);glegs[0].rotation.z=0;glegs[1].rotation.z=0;torso.position.y=0;torso.rotation.x=0;
  if(mode==='thump'){const b=Math.sin(tt*18.5);gArm(0,1.0+0.25*Math.max(0,b),1.7,0.35);gArm(1,1.0+0.25*Math.max(0,-b),1.7,-0.35);ghead.rotation.z=0.12}
  else{gArm(0,0.15,0.2);gArm(1,0.15,0.2);ghead.rotation.z=0}}}
// gorilla crossing: enter->stop(thump)->exit over duration D starting at a
function gorCross(u,a,D,thump){const v=u-a;if(v<0||v>D){gor.visible=false;return}
 if(!thump){gorSet(lerp(3.9,-3.9,v/D),'walk',v);return}
 const w=D*0.3,h=D-2*w;if(v<w)gorSet(lerp(3.9,0,v/w),'walk',v);else if(v<w+h)gorSet(0,'thump',v);else gorSet(lerp(0,-3.9,(v-w-h)/w),'walk',v)}
// player positions / passing
function place(t){ppl.forEach((P,i)=>{P.g.position.set(P.bx+0.22*Math.sin(t*0.9+i*1.7),0,P.bz+0.18*Math.cos(t*0.75+i*2.3))})}
const hand=(P,dir)=>P.g.position.clone().add(V(dir.x*0.42,1.22,dir.z*0.42));
function passes(team,ph,iv,fl){// ph = elapsed pass time, iv = interval, fl = flight fraction
 const T=ppl.filter(P=>P.w===(team===0));const k=Math.floor(ph/iv),f=(ph-k*iv)/iv;
 const A=T[((k%3)+3)%3],B=T[(((k+1)%3)+3)%3],C=T[(((k+2)%3)+3)%3];
 const dAB=B.g.position.clone().sub(A.g.position).setY(0).normalize(),dBA=dAB.clone().negate(),dBC=C.g.position.clone().sub(B.g.position).setY(0).normalize();
 const ff=clamp((f-(1-fl))/fl);// ball in air during last fl of the interval
 faceDir(A.g,dAB.x,dAB.z);faceDir(B.g,ff>0.6?dBC.x:dBA.x,ff>0.6?dBC.z:dBA.z);
 const C2=T.find(P=>P!==A&&P!==B);const dC=B.g.position.clone().sub(C2.g.position).setY(0).normalize();faceDir(C2.g,dC.x,dC.z);
 const throwUp=ff>0?1-ff:clamp(f/(1-fl));
 A.pose(0,0.4+1.0*throwUp,0.5);A.pose(1,0.4+1.0*throwUp,0.5);B.pose(0,0.4+1.0*clamp((ff-0.5)*2),0.5);B.pose(1,0.4+1.0*clamp((ff-0.5)*2),0.5);
 const p0=hand(A,dAB),p1=hand(B,dBA);const bp=p0.clone().lerp(p1,eio(ff));bp.y+=0.55*Math.sin(Math.PI*ff);
 if(ff<=0)bp.y+=0.05*Math.sin(f*20);balls[team].position.copy(bp)}
// crowd (192 observers)
const crowd=new THREE.Group();scene.add(crowd);crowd.visible=false;const fig=[];
for(let i=0;i<192;i++){const r=Math.floor(i/16),c=i%16;const g=new THREE.Group();g.position.set((c-7.5)*0.27,0,(r-5.5)*0.3);crowd.add(g);
 const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.065,0.1,5,10),m,V(0,0.12,0),g);mesh(new THREE.SphereGeometry(0.06,14,10),m,V(0,0.3,0),g);fig.push({g,m})}
const order=[...Array(192).keys()].sort((a,b)=>(Math.sin(a*78.233)*43758%1)-(Math.sin(b*78.233)*43758%1));
// bars (white vs black team counters)
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(2.4,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const bA=new THREE.Group();bA.position.set(-0.55,0.1,0);st.add(bA);rbox(0.6,1,0.6,0.08,mat(0x3d405b),V(0,0.5,0),bA);
const bB=new THREE.Group();bB.position.set(0.55,0.1,0);st.add(bB);rbox(0.6,1,0.6,0.08,mat(0xe63946),V(0,0.5,0),bB);
const spot=new THREE.SpotLight(0xfff4d6,0,9,0.32,0.5);spot.position.set(0,5.5,2.2);scene.add(spot);scene.add(spot.target);
const SHOTS={
 hook:[V(0,5.6,6.2),V(0,0.8,0),V(0,4.8,5.6),V(0,0.9,0),'dark',38],
 hook2:[V(-2.2,2.4,6.4),V(0,1.0,0),V(-1.6,2.3,6.6),V(0,1.0,0),'cream',36],
 count:[V(0,3.6,10.2),V(0,1.1,0),V(0.3,3.5,9.8),V(0,1.1,0),'cream',34],
 answer:[V(0.3,3.5,9.8),V(0,1.1,0),V(0,3.6,10.4),V(0,1.1,0),'cream',34],
 reveal:[V(0,2.0,5.6),V(0,1.5,0),V(0,1.9,4.8),V(0,1.55,0),'cream',34],
 title:[V(4.8,5.2,6.0),V(0,0.6,0),V(4.2,4.6,5.4),V(0,0.6,0),'mint',38],
 setup:[V(-3.6,3.2,5.6),V(0,0.9,0),V(-3.0,3.0,5.8),V(0,0.9,0),'sky',38],
 gorilla:[V(0,3.2,9.4),V(0,1.1,0),V(0,3.0,8.8),V(0,1.1,0),'sky',34],
 predict:[V(-1.6,1.9,5.0),V(0,1.5,0),V(-1.1,1.8,4.5),V(0,1.5,0),'lav',34],
 result:[V(0,4.4,4.2),V(0,0,0),V(0,3.9,3.6),V(0,0.05,0),'dark',38],
 white:[V(0,1.9,6.6),V(0,0.95,0),V(0,1.8,6.0),V(0,0.95,0),'mint',36],
 chest:[V(1.8,2.0,5.2),V(0,1.5,0),V(1.3,1.9,4.7),V(0,1.5,0),'rose',34],
 meaning:[V(-2.8,3.6,5.6),V(0,0.9,0),V(-2.4,3.3,5.2),V(0,0.9,0),'dark',38],
 counter:[V(0,2.6,8.4),V(0,1.2,-0.6),V(0,2.5,7.6),V(0,1.2,-0.6),'gray',40],
 end:[V(0,2.0,6.2),V(0,1.55,0),V(0,1.85,5.0),V(0,1.55,0),'dark',34],
};
const clearFront=()=>ppl.forEach(P=>{const q=P.g.position;if(q.z>0.3&&Math.abs(q.x)<1.4)q.x=(q.x<0?-1:1)*1.95});
function update(id,u,t,s){
 const L={};const stat=['result','white'].includes(id);court.visible=!stat;crowd.visible=id==='result';st.visible=id==='white';
 curtain.visible=id==='counter';spot.intensity=0;gor.visible=false;ghead.rotation.z=0;
 place(t);
 if(id==='count'){const iv=(s.len-0.7)/6;const ph=u-0.35;if(ph<0)passes(0,0,iv,0.45);else passes(0,Math.min(ph,6*iv-0.001),iv,0.45);passes(1,u*1.0+0.4,0.82,0.45)}
 else if(!stat){passes(0,t*0.95,1.1,0.45);passes(1,t*1.05+0.5,0.9,0.45)}
 if(id==='hook'){spot.intensity=55;spot.target.position.copy(balls[0].position)}
 if(id==='count')gorCross(u,1.0,5.8,true);
 if(id==='answer'){L.a=['6回','y',V(0,1.6,0),eout((u-0.5)/0.3),0,back((u-0.5)/0.35)];L.b=['ゴリラは？','red',V(0,0.6,1.0),eout((u-2.0)/0.3),0,back((u-2.0)/0.35)]}
 if(id==='reveal'||id==='chest'){gorSet(0,'thump',u);spot.intensity=id==='reveal'?60:0;spot.target.position.set(0,1,0);
  clearFront();
  if(id==='reveal')L.g=['ゴリラ','y',V(0,0.55,0.4),eout((u-0.3)/0.25),0,back((u-0.3)/0.35)];
  if(id==='chest'){L.t=['9秒間','',V(0,0.35,0.7),eout((u-0.3)/0.25),0,back((u-0.3)/0.35)];L.r=['気づいたのは 50%','red',V(0,0.35,0.6),eout((u-2.2)/0.3),0,back((u-2.2)/0.35)]}}
 if(id==='title')L.t=['Simons & Chabris (1999)','',V(0,0.6,0),eout((u-0.3)/0.3),300,back((u-0.3)/0.35)];
 if(id==='setup'){ppl.forEach((P,i)=>{const at=0.6+(P.w?0:0.4)+0.08*i;L['p'+i]=[P.w?'白':'黒',P.w?'y':'',wpos(P.head).add(V(0,0.45,0)),eout((u-at)/0.2),0,back((u-at)/0.3)]});
}
 if(id==='gorilla'){gorCross(u,0.1,s.len-0.2,false);if(gor.visible)L.g=['5秒間','y',wpos(ghead).add(V(0,0.5,0)),eout((u-2.0)/0.25),0,back((u-2.0)/0.3)]}
 if(id==='predict'){gorSet(0,'idle',u);clearFront();
  L.p=['こんなに目立つ','',V(0,0.5,0.5),eout((u-0.6)/0.25),0,back((u-0.6)/0.3)]}
 if(id==='result'){const k=Math.floor(clamp((u-0.8)/1.8)*84);fig.forEach(f=>{f.m.color.set(0x5b6270);f.m.emissive.set(0);f.g.position.y=0});
  for(let j=0;j<k;j++){const f=fig[order[j]];f.m.color.set(0xffd23f);f.m.emissive.set(0x553c00)}
  L.a=['気づいた 44%','y',V(0,0.7,0.3),eout((u-2.0)/0.3),-70,back((u-2.0)/0.35)];
  L.b=['見逃した 56%','red',V(0,0.7,0.3),eout((u-4.0)/0.3),70,back((u-4.0)/0.35)]}
 if(id==='white'){const a=0.58*2.2*back((u-1.6)/0.6)+0.001,b=0.27*2.2*back((u-0.6)/0.6)+0.001;bA.scale.set(1,a,1);bB.scale.set(1,b,1);
  L.b=['白を数えた\n27%','red',V(0.55,0.35+b,0.4),eout((u-0.9)/0.3),-60,back((u-0.9)/0.35)];
  L.a=['黒を数えた\n58%','',V(-0.55,0.35+a,0.4),eout((u-2.0)/0.3),-60,back((u-2.0)/0.35)]}
 if(id==='meaning'){gorCross(u,-0.4,4.6,true);const W=ppl.filter(P=>P.w);spot.intensity=70;spot.target.position.copy(balls[0].position);spot.position.set(balls[0].position.x,5.5,balls[0].position.z+1);
if(gor.visible)L.g=['注意の外','red',wpos(ghead).add(V(0,0.5,0)),eout((u-1.2)/0.25),0,back((u-1.2)/0.3)]}
 if(id==='counter'){gorCross(u,2.6,5.0,true);const c=eio((u-5.2)/3.0);curM.color.set(0xc1121f).lerp(new THREE.Color(0xe9a23b),c);
  if(gor.visible)L.g=['ゴリラ：全員気づく','teal',wpos(ghead).add(V(0,0.5,0)),eout((u-4.4)/0.25),0,back((u-4.4)/0.3)];
  L.c=['幕の色の変化：4%','red',V(0,2.0,-2.4),eout((u-8.2)/0.3),0,back((u-8.2)/0.35)]}
 if(id==='end'){gorSet(0,u<1.5?'thump':'idle',u);spot.intensity=60;spot.target.position.set(0,1,0);clearFront();
  L.q=['？','y',V(0.6,2.0,0.3),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)]}
 if(id==='cite'||id==='outro'){gorSet(0,'idle',u)}
 for(const k in L)if(!L[k][6])L[k][5]*=1.45;
 return L;
}
return {SHOTS,update};
}
