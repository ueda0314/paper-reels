// Asch (1956) conformity
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person,camera}=K;
const room=new THREE.Group();scene.add(room);
const legM=mat(0x3d405b),seatM=mat(0xe9c46a);
// board at x=-2.6 facing +x ; screen-left = +z when viewed from +x
const board=new THREE.Group();board.position.set(-2.7,0,0);room.add(board);
rbox(0.1,1.3,1.9,0.05,mat(0xffffff,{roughness:.5}),V(0,1.75,0),board);
rbox(0.06,1.1,0.06,0.02,legM,V(0,0.55,-0.7),board);rbox(0.06,1.1,0.06,0.02,legM,V(0,0.55,0.7),board);
const ink=mat(0x111111,{roughness:.6});const IN=0.17;
const lineAt=(z,len,m=ink)=>{const g=new THREE.Group();g.position.set(0.06,1.25,z);board.add(g);rbox(0.02,len,0.05,0.01,m,V(0,len/2,0),g);return g};
lineAt(0.6,3*IN);
rbox(0.02,1.2,0.012,0.004,mat(0xcccccc),V(0.06,1.75,0.3),board);
const cmp=[lineAt(0.0,3.75*IN),lineAt(-0.3,4.25*IN),lineAt(-0.6,3*IN)];
const glowM=new THREE.MeshStandardMaterial({color:0x2a9d8f,emissive:0x2a9d8f,emissiveIntensity:0});
const ring=rbox(0.015,0.85,0.2,0.04,glowM,V(0.07,1.62,-0.6),board);ring.visible=false;
const badM=new THREE.MeshStandardMaterial({color:0xe63946,emissive:0xe63946,emissiveIntensity:0});
const ringB=rbox(0.015,0.85,0.2,0.04,badM,V(0.07,1.62,0.0),board);ringB.visible=false;
// row of 8 seated people in an arc facing the board
const ppl=[];const SUBJ=6;
const cols=[0x8d99ae,0xb5838d,0x6d6875,0x9c6644,0x7f8c8d,0x84a59d,0x2a9d8f,0xa3b18a];
for(let i=0;i<8;i++){const z=1.75-i*0.5;const x=0.9+0.12*Math.pow((i-3.5),2)*0.25;const ang=Math.atan2(z,x+2.7)*0.6;
 const P=person({parent:room,shirt:cols[i],pants:0x3d405b,hair:i===SUBJ?0x3a2a1a:[0x222222,0x6b4226,0x111111,0x8b5a2b,0x333333,0x5c4033,0,0x222222][i],pos:V(x,0,z),rotY:-ang});
 P.g.scale.setScalar(0.62);rbox(0.6,0.08,0.6,0.04,seatM,V(0.05,0.66,0),P.g);rbox(0.08,0.7,0.6,0.04,seatM,V(0.38,1.05,0),P.g);
 for(const [a,b] of [[-0.2,-0.25],[0.3,-0.25],[-0.2,0.25],[0.3,0.25]])rbox(0.05,0.62,0.05,0.02,legM,V(a,0.31,b),P.g);
 ppl.push(P)}
const subj=ppl[SUBJ];
const spot=new THREE.SpotLight(0xffffff,0,6,0.35,0.6);spot.position.set(1.6,4.5,-1.3);spot.target=subj.g;room.add(spot);
// stats sets
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(2.4,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const bA=new THREE.Group();bA.position.set(-0.55,0.1,0);st.add(bA);rbox(0.6,1,0.6,0.08,mat(0x9aa5b1),V(0,0.5,0),bA);
const bB=new THREE.Group();bB.position.set(0.55,0.1,0);st.add(bB);rbox(0.6,1,0.6,0.08,mat(0xe63946),V(0,0.5,0),bB);
const crowd=new THREE.Group();scene.add(crowd);crowd.visible=false;const fig=[];
for(let i=0;i<123;i++){const r=Math.floor(i/11),c=i%11;const g=new THREE.Group();g.position.set((c-5)*0.3,0,(r-5)*0.32);crowd.add(g);
 const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.075,0.12,5,10),m,V(0,0.14,0),g);mesh(new THREE.SphereGeometry(0.07,14,10),m,V(0,0.34,0),g);fig.push({g,m})}
const order=[...Array(123).keys()].sort((a,b)=>(Math.sin(a*78.233)*43758%1)-(Math.sin(b*78.233)*43758%1));
const SH=subj.head;
const SHOTS={
 hook:[V(-1.5,2.0,-3.3),V(0.95,1.05,-0.5),V(-1.3,1.9,-3.0),V(0.95,1.05,-0.5),'dark',40],
 hook2:[V(3.8,2.8,-3.2),V(-1.2,1.35,0),V(3.4,2.6,-2.9),V(-1.2,1.35,0),'dark',40],
 title:[V(5.0,4.4,-2.8),V(-0.9,1.5,0),V(4.4,3.9,-2.4),V(-0.9,1.5,0),'cream',38],
 task:[V(0.9,1.75,-0.1),V(-2.7,1.65,-0.05),V(0.7,1.72,-0.08),V(-2.7,1.65,-0.05),'cream',52],
 alone:[V(-1.7,1.75,0.3),V(0.9,1.25,-1.2),V(-1.5,1.7,0.1),V(0.9,1.25,-1.2),'sky',38],
 trick:[V(5.8,4.4,0.5),V(0.6,0.8,0.25),V(5.4,4.1,0.4),V(0.6,0.8,0.25),'rose',40],
 turn:[V(-1.8,1.7,3.0),V(0.8,1.35,0.2),V(-1.9,1.65,2.6),V(0.8,1.35,-0.2),'rose',40],
 result:[V(0,1.9,6.6),V(0,0.95,0),V(0,1.8,6.0),V(0,0.95,0),'mint',36],
 indep:[V(0,4.6,4.0),V(0,0.1,0),V(0,4.2,3.5),V(0,0.15,0),'dark',38],
 end:[V(-1.3,1.9,-3.0),V(0.95,1.05,-0.5),V(-0.9,1.8,-3.3),V(0.9,1.05,-0.6),'dark',42],
};
const say=(i,txt,at,u,L,key)=>{L[key]=[txt,'',wpos(ppl[i].head).add(V(0,0.38,0)),eout((u-at)/0.15),0,back((u-at)/0.3),true]};
function update(id,u,t,s){
 const L={};room.visible=!['result','indep'].includes(id);st.visible=id==='result';crowd.visible=id==='indep';
 ring.visible=false;ringB.visible=false;spot.intensity=0;
 ppl.forEach(P=>{P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.head.rotation.set(0,0,0)});
 const sweat=(on)=>{SH.rotation.z=on?0.06*Math.sin(t*3):0};
 if(id==='hook'||id==='end'){[0,1,2,3,4,5].forEach(i=>{ppl[i].pose(0,2.6,0.2)});spot.intensity=40;sweat(true);SH.rotation.y=0.25*Math.sin(t*1.3);
  ringB.visible=true;badM.emissiveIntensity=1.2}
 if(id==='hook2'){spot.intensity=30;ringB.visible=u>0.6;badM.emissiveIntensity=1.2;
  [0,1,2,3,4,5].forEach((i,k)=>{const at=0.7+k*0.32;say(i,'1',at,u,L,'s'+i);ppl[i].pose(0,u>at?2.6:0.5,u>at?0.2:1.0)});
  SH.rotation.y=u>3?-0.3*Math.sin((u-3)*2):0}
 if(id==='title'){L.t=['Asch (1956)','',V(-2.6,1.0,0),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='task'){L.x=['この線','y',board.localToWorld(V(0.06,2.2,0.6)),eout((u-1.0)/0.3),0,back((u-1.0)/0.35)];
  ['1','2','3'].forEach((n,k)=>{L['n'+k]=[n,k===2&&u>3.8?'teal':'',cmp[k].localToWorld(V(0,-0.12,0)),eout((u-1.8-0.2*k)/0.3),0,back((u-1.8-0.2*k)/0.35)]});
  ring.visible=u>3.8;glowM.emissiveIntensity=1.2}
 if(id==='alone'){ppl.forEach((P,i)=>P.g.visible=i===SUBJ);spot.intensity=30;subj.pose(0,u>1.0?2.6:0.5,u>1.0?0.2:1.0);
  L.a=['3番！','',wpos(SH).add(V(-0.1,0.05,0.45)),eout((u-1.0)/0.2),0,back((u-1.0)/0.3),true];
  L.b=['間違い 0.7%','teal',wpos(SH).add(V(-0.1,-0.3,-0.5)),eout((u-6.2)/0.3),0,back((u-6.2)/0.35)]}
 else ppl.forEach(P=>P.g.visible=true);
 if(id==='trick'){ppl.forEach((P,i)=>{if(i!==SUBJ)L['k'+i]=['サクラ','red',wpos(P.head).add(V(0,0.38,0)),eout((u-1.2-0.12*i)/0.2),0,back((u-1.2-0.12*i)/0.3)]});
  L.me=['本当の参加者','teal',wpos(SH).add(V(0,0.38,0)),eout((u-3.2)/0.2),0,back((u-3.2)/0.3)]}
 if(id==='turn'){ringB.visible=true;badM.emissiveIntensity=1.2;
  [0,1,2,3,4,5].forEach((i,k)=>{const at=0.2+k*0.55;say(i,'1番',at,u,L,'s'+i);ppl[i].pose(0,u>at?2.6:0.5,u>at?0.2:1.0)});
  SH.rotation.y=0.35*Math.sin(u*2.2);spot.intensity=20}
 if(id==='result'){const a=0.02*back((u-0.6)/0.5)+0.001,b=1.5*back((u-4.0)/0.7)+0.001;bA.scale.set(1,a,1);bB.scale.set(1,b,1);
  L.a=['一人のとき\n0.7%','',V(-0.55,0.5,0.4),eout((u-0.7)/0.3),0,back((u-0.7)/0.35)];
  L.b=['周りが全員\n間違えると\n36.8%','red',V(0.55,0.9,0.4),eout((u-4.4)/0.3),0,back((u-4.4)/0.35)]}
 if(id==='indep'){const k=Math.floor(clamp((u-1.2)/1.8)*29);fig.forEach(f=>{f.m.color.set(0x9aa5b1);f.m.emissive.set(0);f.g.position.y=0});
  for(let j=0;j<k;j++){const f=fig[order[j]];f.m.color.set(0xffd23f);f.m.emissive.set(0x553c00);f.g.position.y=u>3.2?Math.sin(clamp((u-3.2)/0.4)*Math.PI)*0.12:0}
  L.a=['123人中 29人','y',V(0,0.9,0),eout((u-3.0)/0.3),0,back((u-3.0)/0.35)]}
 if(id==='end'||id==='hook'){L.q=['？','y',wpos(SH).add(V(0,0.3,0.1)),id==='hook'?1:eout((u-0.4)/0.3),0,id==='hook'?1:back((u-0.4)/0.35)]}
 if(id==='cite'||id==='outro'){ringB.visible=true;badM.emissiveIntensity=1.0}
 return L;
}
return {SHOTS,update};
}
