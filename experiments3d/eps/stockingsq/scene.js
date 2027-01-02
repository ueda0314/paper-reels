// Nisbett & Wilson (1977) — 「自分が試されていた」型。冒頭で見る人に4足から選んでもらい、最後に4足とも同じ3Dデータだと明かす
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI,CT=0.8;
// ---------- counter ----------
const store=new THREE.Group();scene.add(store);
rbox(2.5,0.08,0.86,0.035,mat(0xfffaf0,{roughness:.35}),V(0,CT-0.04,0),store);
rbox(2.38,CT-0.08,0.74,0.04,mat(0x2f6f73,{roughness:.6}),V(0,(CT-0.08)/2,0),store);
for(let i=0;i<9;i++)rbox(0.02,CT-0.2,0.02,0.008,mat(0x3f8a8e),V(-1.04+i*0.26,(CT-0.1)/2,0.375),store);
// ---------- shelves (front view: z<0 / shopper view: z>0) ----------
const boxCols=[0xe9c46a,0x2a9d8f,0xf4a261,0x8ecae6,0xb5838d,0x90be6d,0xffafcc];
function shelf(z,ry){const g=new THREE.Group();g.position.set(0,0,z);g.rotation.y=ry;scene.add(g);const wood=mat(0xcdb892);
 rbox(7.4,3.0,0.06,0.02,mat(0xece0c8),V(0,1.5,-0.28),g);
 for(let r=0;r<4;r++){rbox(7.2,0.05,0.5,0.02,wood,V(0,0.45+r*0.65,0),g);
  for(let c=0;c<14;c++){const h=0.28+0.2*((c*7+r*3)%4)/3;rbox(0.36,h,0.34,0.04,mat(boxCols[(c+r*2)%7]),V(-3.25+c*0.5,0.475+r*0.65+h/2,0),g)}}
 return g}
const shB=shelf(-2.4,0),shF=shelf(3.6,PI);
// ---------- 4足: 形も材質も1つだけ作り、4か所に置く（種明かしのとおり、同じデータ） ----------
const cv=document.createElement('canvas');cv.width=cv.height=64;const cx=cv.getContext('2d');cx.fillStyle='#999';cx.fillRect(0,0,64,64);
cx.strokeStyle='#fff';cx.lineWidth=5;for(let k=-64;k<128;k+=16){cx.beginPath();cx.moveTo(k,0);cx.lineTo(k+64,64);cx.moveTo(k+64,0);cx.lineTo(k,64);cx.stroke()}
const knit=new THREE.CanvasTexture(cv);knit.wrapS=knit.wrapT=THREE.RepeatWrapping;knit.repeat.set(14,34);knit.anisotropy=8;
const nylon=new THREE.MeshPhysicalMaterial({color:0x8a5a44,roughness:.42,sheen:1,sheenRoughness:.35,sheenColor:new THREE.Color(0xffd9c0),bumpMap:knit,bumpScale:.6});
const bandM=mat(0x4a2c22,{roughness:.5}),baseM=mat(0x2b2d42,{roughness:.35});
const prof=new THREE.SplineCurve([[0.052,0.05],[0.047,0.12],[0.052,0.2],[0.074,0.34],[0.084,0.44],[0.076,0.54],[0.064,0.63],[0.07,0.7],[0.09,0.84],[0.108,1.0]].map(([r,y])=>new THREE.Vector2(r,y))).getPoints(60);
const legGeo=new THREE.LatheGeometry(prof,48);
const footGeo=new THREE.CapsuleGeometry(0.05,0.17,10,20),bandGeo=new THREE.CylinderGeometry(0.114,0.109,0.09,48),baseGeo=new THREE.CylinderGeometry(0.16,0.175,0.035,48),capGeo=new THREE.CylinderGeometry(0.106,0.106,0.012,48);
const LX=[-0.69,-0.23,0.23,0.69];
const legs=LX.map(x=>{const g=new THREE.Group();g.position.set(x,CT,0);scene.add(g);
 mesh(baseGeo,baseM,V(0,0.018,0),g);const leg=new THREE.Group();leg.position.y=0.035;g.add(leg);
 mesh(legGeo,nylon,V(0,0,0),leg);const f=mesh(footGeo,nylon,V(0,0.052,0.075),leg);f.rotation.x=PI/2;f.scale.set(1.05,1,0.9);
 mesh(bandGeo,bandM,V(0,1.04,0),leg);mesh(capGeo,baseM,V(0,1.088,0),leg);return {g,leg}});
// ---------- bars ----------
const PCT=[12,17,31,40],U=0.024,BZ=-0.25;
const bars=LX.map((x,i)=>{const g=new THREE.Group();g.position.set(x,CT,BZ);scene.add(g);rbox(0.34,1,0.14,0.03,mat(i===3?0xe63946:0x9aa5b1),V(0,0.5,0),g);return g});
// ---------- people ----------
const lipM=mat(0x8c3b3b,{roughness:.5});
function face(Q,o){Q.brows=[];const bm=mat(o.brow);
 for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),bm,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?1:-1)*0.12;Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);Q.mouth.scale.set(0.3,0.25,1);
 mesh(new THREE.SphereGeometry(0.035,16,12),Q.headM,V(-0.36,-0.04,0),Q.head);
 for(const z of [-1,1])mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head).scale.set(0.8,1.1,0.45);
 if(o.bun)mesh(new THREE.SphereGeometry(0.17,24,16),mat(o.bun,{roughness:.7}),V(0.2,0.34,0),Q.head);
 const c=mesh(new THREE.TorusGeometry(0.15,0.04,10,28),mat(o.collar),V(0,1.68,0),Q.g);c.rotation.x=PI/2}
const say=(Q,t)=>Q.mouth.scale.set(0.3,0.25+0.6*Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1)),1-0.25*Math.abs(Math.sin(t*7)));
// カウンターの向こう側（z>0）に立ち、-z を向く。画面では +x が左
const S=person({seated:false,shirt:0x7b2cbf,pants:0x3d405b,hair:0x5a3a22,pos:V(-0.42,0,0.95),rotY:-PI/2});face(S,{brow:0x3a2a1a,bun:0x5a3a22,collar:0xf1e4ff});
const R=person({seated:false,shirt:0x457b9d,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(0.62,0,1.0),rotY:-PI/2});face(R,{brow:0x111111,collar:0xffffff});
rbox(0.04,0.34,0.26,0.02,mat(0x8d6e63),V(-0.06,-0.12,0),R.arms[0].hand);rbox(0.045,0.28,0.2,0.01,mat(0xffffff),V(-0.08,-0.12,0),R.arms[0].hand);

const FR=(z0,z1,bg)=>[V(0,1.62,z0),V(0,1.24,0),V(0,1.58,z1),V(0,1.24,0),bg,32];
const SHOTS={
 hook:FR(6.6,6.1,'sky'),
 pick:FR(6.1,5.7,'sky'),
 ask:[V(0.5,2.6,-6.6),V(0.1,1.86,0.6),V(0.3,2.5,-6.2),V(0.1,1.86,0.6),'cream',34],
 reason:[V(-0.2,2.25,-5.5),V(-0.42,1.78,0.9),V(-0.3,2.2,-5.1),V(-0.42,1.76,0.9),'lav',34],
 predict:[V(-0.3,2.2,-5.1),V(-0.42,1.76,0.9),V(-0.4,2.15,-4.8),V(-0.42,1.74,0.9),'lav',34],
 result:FR(6.6,6.0,'rose'),
 pos:FR(6.4,6.2,'mint'),
 deny:[V(0.4,2.4,-6.2),V(0.1,1.68,0.6),V(0.3,2.35,-5.8),V(0.1,1.68,0.6),'gray',34],
 twist:FR(6.6,6.0,'sky'),
 end:FR(6.0,5.4,'dark'),
};
const on=(u,a,k=1)=>[eout((u-a)/0.2),0,k*back((u-a)/0.3)];
const ABC=['A','B','C','D'];
function update(id,u,t,s){
 const L={},shop=['ask','reason','predict','deny'].includes(id);
 S.g.visible=R.g.visible=shop;shB.visible=!shop;shF.visible=shop;
 for(const Q of [S,R]){Q.head.rotation.set(0,0,0);Q.pose(0,0.12,0.2);Q.pose(1,0.12,0.2);Q.mouth.scale.set(0.3,0.25,1);Q.brows.forEach(b=>b.position.y=0.15)}
 R.pose(0,0.5,1.5);
 const twistK=id==='twist'?eio((u-2.6)/0.8):(['end','cite','outro'].includes(id)?1:0);
 legs.forEach((l,i)=>{l.g.position.set(LX[i]*(1-twistK),CT,0);l.g.scale.setScalar(shop?0.6:1);l.g.visible=true;
  l.leg.rotation.y=shop?PI:0.55*Math.sin(t*0.9)}); // 4足とも同じ向き・同じ動き
 bars.forEach(b=>b.visible=false);
 const abc=(op=1)=>LX.forEach((x,i)=>{L['n'+i]=[ABC[i],'',V(legs[i].g.position.x,CT-0.53,0.42),op,0,1.35]});
 if(id==='hook')abc();
 if(id==='pick'){abc();[3,2,1].forEach((n,k)=>{const a=3.75+0.6*k;L['c'+n]=[' '+n+' ','y',V(0,CT-0.53,0.42),u>=a&&(u<a+0.6||n===1)?1:0,0,1.7*back((u-a)/0.25)]})}
 if(id==='ask'){R.head.rotation.y=-0.35;S.head.rotation.y=0.3*Math.sin(u*1.6);S.head.rotation.z=0.12;if(u>3.4)say(R,t);
  L.b=['一番 品質がいいのは？','',wpos(R.head).add(V(-0.35,0.42,0)),...on(u,3.6),true]}
 if(id==='reason'||id==='predict'){R.g.visible=false;S.pose(1,1.15,0.25,0.1);S.head.rotation.z=0.06;if(id==='reason')say(S,t);
  const T=[['編み目がいい',1.1,0.62,0.16],['透け感がいい',1.95,-0.62,-0.1],['作りがいい',2.85,0.62,-0.36]];
  T.forEach(([x,a,dx,dy],i)=>{L['r'+i]=[x,['teal','red',''][i],wpos(S.head).add(V(dx,dy-0.02,-0.2)),...(id==='reason'?on(u,a,1.15):[1,0,1.15])]});
  if(id==='predict'){S.brows.forEach(b=>b.position.y=0.18);S.head.rotation.x=0;S.head.rotation.z=0.1*Math.max(0,Math.sin(u*5))}}
 if(id==='result'){for(let i=0;i<3;i++)L['e'+i]=['＝','y',V((LX[i]+LX[i+1])/2,CT+0.55,0.1),...on(u,2.3+0.1*i,1.2)]}
 if(id==='pos'){legs.forEach(l=>l.g.scale.setScalar(lerp(1,0.42,eio((u-1.9)/0.6))));legs.forEach(l=>l.g.position.z=0.2*eio((u-1.9)/0.6));
  const at=[3.2,3.8,4.2,5.0];bars.forEach((b,i)=>{b.visible=u>at[i]-0.3;b.scale.set(1,Math.max(0.001,PCT[i]*U*back((u-at[i]+0.3)/0.5)),1);
   L['v'+i]=[PCT[i]+'%',i===3?'red':'',V(LX[i],CT+PCT[i]*U+0.11,BZ),...on(u,at[i],1.15)]});
  L.l=['左端','',V(LX[0],CT-0.53,0.42),...on(u,2.65,1.1)];L.r=['右端','red',V(LX[3],CT-0.53,0.42),...on(u,4.45,1.1)]}
 if(id==='deny'){S.head.rotation.y=0.45*Math.sin(u*6)*Math.exp(-u*0.5);R.head.rotation.y=-0.35;
  [['編み目',0.78],['透け感',0.38],['作り',0.03]].forEach(([x,px],i)=>{L['r'+i]=[x,'teal',V(px,CT-0.36,-0.45),...on(u,0.1+0.1*i,1.05)]});
  L.z=['場所 0人','red',V(-0.42,CT-0.36,-0.45),...on(u,2.2,1.15)]}
 if(id==='twist'){abc(1-clamp((u-2.5)/0.2));L.d=['同じ3Dデータ','y',V(0,CT-0.53,0.42),...on(u,3.5,1.35)]}
 if(id==='end')L.q=['？','y',V(0.42,1.55,0),...on(u,0.2,2.4)];
 return L;
}
return {SHOTS,update};
}
