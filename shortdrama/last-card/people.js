// 人物: 頭・表情・胴・腕・指までを Three.js の形だけで作る。1単位 = 約10cm、Y が上、人物は自分の +Z を向く
import * as THREE from 'three';
const {sin,cos,PI,max,min,abs,sqrt}=Math,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mats={};export const mat=(c,r=.75,o={})=>mats[c+'/'+r+JSON.stringify(o)]??=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0,...o});
const mesh=(g,m,p,s)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;if(p)o.position.set(...p);if(s)o.scale.set(...s);return o};
const ball=new THREE.SphereGeometry(1,32,24),lidG=new THREE.SphereGeometry(1,28,14,0,PI*2,0,PI/2),cap=new THREE.CapsuleGeometry(1,1,6,14);
// 頭の形: 球をあごに向けて細くする
function skull(jaw){const g=new THREE.SphereGeometry(1,56,44),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=max(0,-y);x*=1-(.30-jaw)*t**1.6;z*=1-.16*t**2;if(z>0)z+=.05*t*t;if(z<0)z*=1.06;p.setXYZ(i,x*.86,y*1.12,z*.94)}g.computeVertexNormals();return g}
const surfZ=(x,y,j=0)=>{const Y=y/1.12,t=max(0,-Y),X=x/(.86*(1-(.30-j)*t**1.6));return sqrt(max(0,1-Y*Y-X*X))*.94*(1-.16*t*t)+.05*t*t};
// 手: 手首が原点、指は +Z、手のひらは -Y。side 1 = 親指が +X 側
class Hand{
 constructor(skin,side,k=1,nail){this.g=new THREE.Group();this.g.rotation.order='YXZ';this.side=side;const m=mat(skin,.6),q=new THREE.Group();q.scale.setScalar(k);this.g.add(q);
  q.add(mesh(ball,m,[0,0,.42],[.36,.15,.46]));q.add(mesh(ball,m,[side*.14,-.03,.28],[.2,.15,.28]));this.f=[];
  const fing=(x,z,len,r,par=q,yaw=0)=>{const j=[];let P=par;for(let i=0;i<3;i++){const o=new THREE.Group();o.rotation.order='YXZ';if(i==0){o.position.set(x,.01,z);o.rotation.y=yaw}else o.position.z=len[i-1];const L=len[i],r0=r*(1-i*.07),r1=r*(1-i*.07-.07);const t=mesh(new THREE.CylinderGeometry(r1,r0,L,14),m,[0,0,L/2]);t.rotation.x=PI/2;o.add(t,mesh(ball,m,[0,0,0],[r0,r0,r0]),mesh(ball,m,[0,0,L],[r1,r1,r1*1.1]));if(i==2&&nail)o.add(mesh(ball,mat(nail,.3),[0,r*.62,L*.85],[r*.62,r*.3,r*.9]));P.add(o);P=o;j.push(o)}return j};
  for(let i=0;i<4;i++)this.f.push(fing(side*(.255-.17*i),.80-.035*abs(i-1.2),[[.34,.25,.2],[.38,.28,.21],[.35,.26,.2],[.27,.2,.17]][i],.092-.006*(i==3)));
  this.t=fing(side*.27,.22,[.3,.24,.2],.1);this.pose({})}
 pose({c=.25,t=.3,spread=.05,curls,tin=0}){this.f.forEach((j,i)=>{const k=curls?curls[i]:c;j[0].rotation.set(k*1.25,this.side*(1.2-i)*spread,0);j[1].rotation.x=k*1.7;j[2].rotation.x=k*1.1});this.t[0].rotation.set(.15+t*.5,this.side*(.95-tin),0);this.t[1].rotation.set(t*.4,-this.side*.25,0);this.t[2].rotation.set(t*.5,-this.side*.2,0)}
}
function limb(parent,m,r0,r1){const o=mesh(new THREE.CylinderGeometry(r1,r0,1,20),m);parent.add(o);o.link=(a,b)=>{o.position.copy(a).lerp(b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())};return o}
export class Person{
 constructor(scene,o){this.o=o={jaw:.04,skin:'#e9b48f',hair:'#20150f',top:'#7a2434',r:1,sh:1.38,brow:.055,...o};const sk=mat(o.skin,.62),tp=mat(o.top,.85),hr=mat(o.hair,.5);
  this.root=new THREE.Group();scene.add(this.root);this.body=new THREE.Group();this.root.add(this.body);const B=this.body;
  // 胴
  const prof=[[.98,-2.2],[1.0,-.5],[1.08,.9],[1.2,2.0],[1.22,2.7],[1.02,3.25],[.62,3.58],[.36,3.72]].map(p=>new THREE.Vector2(p[0]*o.r,p[1])),to=mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40),40),tp);to.scale.set(o.sh/1.12,1,.72);B.add(to);
  for(const s of [-1,1])B.add(mesh(ball,tp,[s*o.sh*.93*o.r,3.02,0],[.47*o.r,.46,.45]));
  B.add(mesh(new THREE.CylinderGeometry(.36,.42,1.0,24),sk,[0,3.95,-.03]));
  if(o.vest){const w=mat('#e8e2d6',.8);const c=mesh(new THREE.TorusGeometry(.40,.10,12,30),w,[0,3.72,0]);c.rotation.x=PI/2;B.add(c);const sh=new THREE.Shape();sh.moveTo(-.42,3.6);sh.lineTo(.42,3.6);sh.lineTo(0,1.7);const f=mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),w,[0,0,.80]);f.rotation.x=-.05;B.add(f);for(const s of [-1,1])B.add(mesh(ball,mat('#8d1b22',.5),[s*.17,3.52,.86],[.2,.12,.08]));B.add(mesh(ball,mat('#5c0f15',.5),[0,3.52,.89],[.07,.09,.07]))}
  if(o.collar){const c=mesh(new THREE.TorusGeometry(.42,.11,12,30),mat(o.collar,.85),[0,3.66,0]);c.rotation.x=PI/2;B.add(c)}
  if(o.neckl){const c=mesh(new THREE.TorusGeometry(.5,.02,8,40),mat('#d8b25a',.3,{metalness:.7}),[0,3.5,.12]);c.rotation.x=PI/2-.35;B.add(c)}
  // 頭
  const h=this.head=new THREE.Group();h.rotation.order='YXZ';h.position.set(0,4.2,0);B.add(h);const q=new THREE.Group();q.position.set(0,1.08,.06);h.add(q);q.add(mesh(skull(o.jaw),sk));this.q=q;
  for(const s of [-1,1]){q.add(mesh(ball,sk,[s*.86,-.08,-.05],[.1,.22,.15]))}
  q.add(mesh(ball,sk,[0,-.20,.93],[.105,.095,.13]),mesh(ball,sk,[0,-.02,.90],[.062,.24,.085]));for(const s of [-1,1])q.add(mesh(ball,sk,[s*.085,-.225,.90],[.06,.055,.08]));
  this.eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.315,.05,surfZ(.315,.05,o.jaw)-.135);e.rotation.y=s*.16;q.add(e);const w=mesh(ball,mat('#f7f3ea',.25),[0,0,0],[.2,.185,.185]);w.castShadow=false;e.add(w);const p=new THREE.Group();e.add(p);const ir=mesh(ball,mat(o.iris||'#4a2c18',.25),[0,0,.150],[.112,.112,.05]),pu=mesh(ball,mat('#080606',.15),[0,0,.172],[.062,.062,.04]),gl=mesh(ball,new THREE.MeshBasicMaterial({color:'#fff'}),[.036,.045,.205],[.02,.02,.012]);p.add(ir,pu,gl);const up=mesh(lidG,sk,null,[.222,.215,.215]),lo=mesh(lidG,sk,null,[.215,.205,.208]);e.add(up,lo);let la;if(o.lash){la=mesh(new THREE.TorusGeometry(.215,.02,8,24,PI),mat('#160d0a',.6));la.rotation.x=PI/2;up.add(la);la.scale.setScalar(4.72)}return {e,p,up,lo,s}});
  this.brows=[-1,1].map(s=>{const g=new THREE.Group();const b=mesh(cap,mat(o.browc||o.hair,.7));b.rotation.z=PI/2;b.scale.set(o.brow,.13,o.brow*.8);b.castShadow=false;g.add(b);q.add(g);return {g,s}});
  this.lipM=mat(o.lip||'#b5654f',.5);this.mouth=new THREE.Mesh(new THREE.BufferGeometry(),this.lipM);q.add(this.mouth);this.hole=new THREE.Mesh(new THREE.BufferGeometry(),mat('#2a0c0a',.8,{side:2}));q.add(this.hole);
  if(o.must){for(const s of [-1,1]){const b=mesh(cap,hr,[s*.16,-.40,surfZ(.16,-.40)+.03]);b.rotation.set(0,s*.25,PI/2+s*.28);b.scale.set(.062,.125,.05);q.add(b)}}
  const cut=(f,ro)=>{const w=1024,h=512,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/w*2*PI,v=(j+.5)/h*PI,k=(j*w+i)*4,a=f(-cos(u)*sin(v),cos(v),sin(u)*sin(v))?255:0;d.data[k]=d.data[k+1]=d.data[k+2]=a;d.data[k+3]=255}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=8;const m=new THREE.MeshStandardMaterial({color:o.hair,roughness:ro,side:2,alphaMap:t,alphaTest:.5});return m};
  if(o.beard){const b=mesh(skull(o.jaw+.02),cut((x,y,z)=>y<-.42+.75*abs(x)**1.6&&!((x/.30)**2+((y+.47)/.13)**2<1&&z>0)&&z>-.35||y<.05&&z<.42&&z>-.25,.6),[0,-.05,-.01],[1.035,1.03,1.03]);q.add(b)}
  // 髪: 頭より少し大きい球から、顔の部分を切り取る
  const hairCap=(line,gr,s)=>{const g=new THREE.SphereGeometry(1,72,56),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=1+gr*sin(Math.atan2(x,z)*18+y*3);p.setXYZ(i,x*w,y,z*w)}g.computeVertexNormals();const m=mesh(g,cut(line,.42),[0,.05,-.06],s);q.add(m);return m};
  if(o.style=='bob'){hairCap((x,y,z)=>z<.10||y>.40+.05*sin(x*26)+.16*max(0,x+.1)-.10*x*x,.014,[.99,1.2,1.10]);
   const g=new THREE.CylinderGeometry(1,.86,1.25,56,10,true,PI*.30,PI*1.40),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),v=.5-p.getY(i)/1.25,w=1+.018*sin(a*20)+.06*sin(v*PI);p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w);p.setY(i,p.getY(i)-.05*cos(a*7)*v)}g.computeVertexNormals();q.add(mesh(g,mat(o.hair,.42,{side:2}),[0,-.42,-.10],[.99,1,1.04]));
  }
  else if(o.style=='slick')hairCap((x,y,z)=>z>-.15?y>.60+.10*cos(x*4)-.55*max(0,.45-z):y>-.50,.012,[.92,1.17,1.02]);
  else if(o.style=='short')hairCap((x,y,z)=>z>.1?y>.56-.05*sin(x*14):y>(z<-.1?-.45:.1),.03,[.96,1.2,1.05]);
  else if(o.style=='bald')hairCap((x,y,z)=>z<.05&&y<.25+.1*z&&y>-.5,.02,[.93,1.1,1.0]);
  else if(o.style=='bun'){hairCap((x,y,z)=>y>.58||z<.05&&y>-.6,.012,[.95,1.18,1.06]);q.add(mesh(ball,hr,[0,1.15,-.5],[.42,.38,.42]))}
  if(o.hat){const m=mat(o.hat,.8);q.add(mesh(new THREE.CylinderGeometry(1.35,1.35,.06,40),m,[0,.62,-.02]),mesh(new THREE.CylinderGeometry(.82,.95,.75,40),m,[0,.98,-.05]),mesh(new THREE.CylinderGeometry(.965,.965,.16,40),mat('#111',.8),[0,.72,-.05]))}
  if(o.glass)for(const s of [-1,1]){const t=mesh(new THREE.TorusGeometry(.25,.022,8,30),mat('#1a1a1a',.3),[s*.315,.03,.90]);t.rotation.y=s*.16;q.add(t)}
  // 腕
  const sl=mat(o.sleeve||o.top,.85);this.arm={};for(const [n,s] of [['R',-1],['L',1]]){const ua=limb(scene,sl,.38*o.r,.30),fa=limb(scene,sl,.30,o.cuff?.36:.25),el=mesh(ball,sl,null,[.305,.305,.305]),cu=limb(scene,mat(o.cuff||o.top,.75),.33,.35);scene.add(el);const H=new Hand(o.skin,n=='R'?1:-1,o.hk||.92,o.nail);scene.add(H.g);this.arm[n]={ua,fa,el,cu,H,s};}
  this.all=[this.root,...Object.values(this.arm).flatMap(a=>[a.ua,a.fa,a.el,a.cu,a.H.g])];this.show(false)}
 show(v){this.all.forEach(o=>o.visible=v)}
 at(x,y,z,yaw=0,lean=0){this.show(true);this.root.position.set(x,y,z);this.root.rotation.set(0,yaw,0);this.body.rotation.set(lean,0,0);this.root.updateMatrixWorld(true);return this}
 look(yaw=0,pitch=0,roll=0){this.head.rotation.set(pitch,yaw,roll);return this}
 // 表情: lid 0=閉 1=開, brow 高さ, ang 眉の角度(+ = 怒り), eye [左右,上下], smile, open 口の開き
 face({lid=.8,low=.12,brow=0,ang=0,eye=[0,0],smile=0,open=0,skew=0,wide=0}={}){
  for(const {p,up,lo,s} of this.eyes){p.rotation.set(-eye[1]*.5,eye[0]*.6-s*.10,0);up.rotation.set(.72-1.22*lid,0,s*ang*.26);lo.rotation.set(PI+.62-low*1.6,0,0)}
  for(const {g,s} of this.brows){const x=s*.335,y=.385+brow*.13+(s>0?skew*.09:0);g.position.set(x,y,surfZ(x,y,this.o.jaw)+.012);g.rotation.set(-.35,s*.36,s*(ang*.42-.06))}
  const y0=-.555,w=.235+.05*smile+wide*.04-.05*open,N=18,V0=[],I=[],VH=[],IH=[];const th=.034*(this.o.lipk||1);
  for(let i=0;i<=N;i++){const u=i/N*2-1,x=u*w,c=smile*.115*u*u-(smile<0?0:.0),o=open*.17*sqrt(max(0,1-u*u)),t=th*sqrt(max(.03,1-u*u*.95));for(const [k,yy] of [[0,y0+c+o*.38+t],[1,y0+c+o*.38],[2,y0+c-o],[3,y0+c-o-t*1.25]]){const z=surfZ(x,yy,this.o.jaw)+(k==0||k==3?.006:.032);V0.push(x,yy,z);if(k==1||k==2)VH.push(x,yy,z-.012)}
   if(i<N){const a=i*4,b=a+4;for(const k of [0,2])I.push(a+k,a+k+1,b+k,b+k,a+k+1,b+k+1);const q=i*2;IH.push(q,q+1,q+2,q+2,q+1,q+3)}}
  for(const [m,v,ix] of [[this.mouth,V0,I],[this.hole,VH,IH]]){m.geometry.dispose();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();m.geometry=g}this.hole.visible=open>.03;return this}
 // 手を置く: p 手首の位置(世界), r [向き, 傾き, ひねり](世界)
 hand(n,p,r=[0,0,0],f={},pole){const A=this.arm[n],S=this.body.localToWorld(V(A.s*this.o.sh*.95*this.o.r,2.98,.05)),W=V(...p),a=1.95,b=1.95,d=W.clone().sub(S),L=min(d.length(),a+b-.02);if(d.length()>a+b-.02){const k=d.length()/(a+b-.02);var ka=a*k,kb=b*k}else{ka=a;kb=b}const D=d.length(),dn=d.clone().normalize(),x=(ka*ka-kb*kb+D*D)/(2*D),h=sqrt(max(0,ka*ka-x*x)),po=(pole?V(...pole):V(A.s*.75,-1,-.25).applyAxisAngle(V(0,1,0),this.root.rotation.y));po.addScaledVector(dn,-po.dot(dn)).normalize();const E=S.clone().addScaledVector(dn,x).addScaledVector(po,h);
  A.H.g.position.copy(W);A.H.g.rotation.set(r[1],r[0],r[2]);A.H.pose(f);A.H.g.updateMatrixWorld(true);
  const back=W.clone().sub(E).normalize();A.ua.link(S,E);const e2=W.clone().addScaledVector(back,-.16);A.fa.link(E,e2);A.el.position.copy(E);A.cu.link(e2.clone().addScaledVector(back,-.10),W.clone().addScaledVector(back,-.02));A.cu.visible=!!this.o.cuff;if(!this.o.cuff)A.fa.link(E,W.clone().addScaledVector(back,.02));this.wrist={W,back};return this}
 rest(n){const s=this.arm[n].s;const p=this.root.localToWorld(V(s*1.55,.22,1.75));return this.hand(n,p.toArray(),[this.root.rotation.y-s*.5,0,0],{c:.3})}
 tip(n,x=0,y=0,z=1.6){return this.arm[n].H.g.localToWorld(V(x,y,z))}
}
