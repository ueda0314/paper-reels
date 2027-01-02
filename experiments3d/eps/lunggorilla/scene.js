// Drew, Võ & Wolfe (2013) the gorilla in the lung CT
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI,world=new THREE.Group();scene.add(world);
const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(20130917);
// ---- CT slice drawn on a canvas, in millimetres (our own illustration, not the paper's figure).
// Relative sizes follow the paper: gorilla 29 x 50 mm, nodules about 6.6 mm across.
const CW=2048,CH=1600,PX=CW/370,SLICES=239,ZG=150,GX=82,GY=-30;
const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const c=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
const ell=(x,y,rx,ry,f,rot=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,PI*2);c.fill()};
function lungPath(sd,k){const X=v=>sd*v*k,Y=v=>v*k;c.beginPath();c.moveTo(X(34),Y(-72));c.bezierCurveTo(X(80),Y(-98),X(142),Y(-50),X(143),Y(8));
 c.bezierCurveTo(X(143),Y(62),X(104),Y(96),X(62),Y(88));c.bezierCurveTo(X(30),Y(80),X(26),Y(50),X(sd>0?52:30),Y(22));c.bezierCurveTo(X(sd>0?60:22),Y(-8),X(20),Y(-40),X(34),Y(-72));c.closePath()}
const vessels=[];for(let i=0;i<620;i++){const sd=i%2?1:-1,a=rnd()*PI*2,q=Math.pow(rnd(),.75);
 vessels.push({sd,x:sd*(84+58*q*Math.cos(a)),y:4+82*q*Math.sin(a),z:rnd()*SLICES,h:5+16*rnd(),r:.8+2.6*Math.pow(rnd(),2),e:1+2.2*rnd(),g:95+80*rnd()|0})}
// nodules: the first one sits next to the gorilla, as in the paper
const nods=[{x:108,y:-10,z:ZG},{x:-92,y:-34,z:ZG},{x:-70,y:46,z:ZG-2}];
[[62,50,60],[-108,10,72],[104,30,84],[-60,-50,96],[78,-56,108],[-96,52,118],[118,22,176]].forEach(([x,y,z])=>nods.push({x,y,z}));
function gorShape(col,grow){const E=(x,y,rx,ry,r=0)=>ell(x,y,rx+grow,ry+grow,col,r);
 E(0,-18,5.6,6.4);E(0,-22.6,3.4,2.6);E(0,-3,9.6,11.5);E(-7,-8,5,5.5);E(7,-8,5,5.5);
 E(-11,-1,2.9,8,.18);E(11,-1,2.9,8,-.18);E(-12.1,9,2.7,6.8,-.05);E(12.1,9,2.7,6.8,.05);
 E(-5,13,3.9,8.6,.1);E(5,13,3.9,8.6,-.1);E(-6.3,21.6,4.4,2.4);E(6.3,21.6,4.4,2.4)}
let lastKey='';
// z: slice number, g: extra gorilla opacity multiplier, spot: {x,y,r,a} darkens everything outside
function ct(z,o={}){z=Math.round(z);const key=[z,o.g??1,o.spot?[o.spot.x,o.spot.y,o.spot.r,o.spot.a].map(v=>v.toFixed(2)):''].join();if(key===lastKey)return;lastKey=key;
 const zz=z/SLICES,k=1-.12*Math.pow(2*zz-1.1,2);
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#050607';c.fillRect(0,0,CW,CH);c.setTransform(PX,0,0,PX,CW/2,CH/2);
 c.strokeStyle='#3b3f44';c.lineWidth=2;c.beginPath();c.moveTo(-170,118);c.quadraticCurveTo(0,150,170,118);c.stroke();
 ell(0,2,174*(.97+.03*k),124,'#55595e');ell(0,2,167*(.97+.03*k),117,'#8b9096');
 for(const sd of [-1,1]){lungPath(sd,k*1.045);c.fillStyle='#a3a8ad';c.fill();
  lungPath(sd,k);c.fillStyle='#17191c';c.fill();c.save();c.clip();
  for(const v of vessels)if(v.sd===sd){const d=(v.z-z)/v.h;if(Math.abs(d)<1){const r=v.r*Math.sqrt(1-d*d);ell(v.x+d*3,v.y+d*2,r*v.e,r,`rgb(${v.g},${v.g+3},${v.g+6})`,Math.atan2(v.y-4,v.x-sd*28))}}
  for(const n of nods){const d=(n.z-z)*.9;if(Math.abs(d)<3.3)ell(n.x,n.y,Math.sqrt(10.9-d*d)*1.05,Math.sqrt(10.9-d*d),'#d9dde0')}
  c.restore()}
 for(let i=0;i<9;i++)for(const sd of [-1,1]){const a=-1.25+i*.31+.1*Math.sin(z*.09+i),x=sd*153*Math.cos(a),y=2+104*Math.sin(a);ell(x,y,8,2.7,'#e9ecee',Math.atan2(104*Math.cos(a),-sd*153*Math.sin(a)))}
 ell(8,-22,31,38+4*Math.sin(zz*3),'#b4b9be');ell(24,6,34,28,'#b4b9be',.5);ell(-9,-34,11,12,'#cfd4d8');ell(14,46,11,11,'#cfd4d8');ell(-3,24,7,6,'#101214');
 ell(0,68,17,15,'#eef0f1');ell(0,68,12,10,'#cfd2d4');ell(0,87,6.5,6,'#77797c');rect(-3,92,6,17,'#e9ecee');rect(-27,85,54,5,'#e9ecee');ell(0,-108,17,4,'#e9ecee');
 const f=Math.abs(z-ZG);if(f<=2&&(o.g??1)>0){c.save();c.globalAlpha=[1,.75,.5][f]*(o.g??1);c.translate(GX,GY);gorShape('#f4f6f7',.75);gorShape('#34373b',0);
  ell(0,-16.4,3.5,3.5,'#6c7176');ell(-1.6,-18.6,.7,.8,'#f4f6f7');ell(1.6,-18.6,.7,.8,'#f4f6f7');ell(0,-4,5.6,6.4,'#4c5056');c.restore()}
 if(o.spot){const s=o.spot,gr=c.createRadialGradient(s.x,s.y,s.r*.75,s.x,s.y,s.r*1.25);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${s.a})`);c.fillStyle=gr;c.fillRect(-190,-150,380,300)}
 tex.needsUpdate=true}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
const scrM=new THREE.MeshBasicMaterial({map:tex,toneMapped:false,fog:false});
// ---- big screen for close-ups
const SW=2.5,SH=SW*CH/CW,BY=1.56,big=new THREE.Group();big.position.set(0,BY,0);world.add(big);
rbox(SW+.12,SH+.12,.1,.05,mat(0x20242c,{roughness:.4}),V(0,0,-.06),big);
mesh(new THREE.PlaneGeometry(SW,SH),scrM,V(0,0,.003),big).castShadow=false;
const at=(x,y,z=.05)=>V(x/370*SW,BY-y/370*SW,z);
const flat=(col)=>new THREE.MeshBasicMaterial({color:col,toneMapped:false,fog:false,transparent:true});
const ring=(r,t,col)=>{const m=mesh(new THREE.TorusGeometry(r,t,12,64),flat(col),V(0,0,0),world);m.castShadow=m.receiveShadow=false;return m};
const gRing=ring(.235,.013,0xffe14d),marks=nods.slice(0,3).concat(nods.slice(3)).map(()=>ring(.045,.007,0xffe14d));
const gaze=new THREE.Group();world.add(gaze);{const a=mesh(new THREE.TorusGeometry(.062,.012,12,40),flat(0x4cc9f0),V(0,0,0),gaze),b=mesh(new THREE.SphereGeometry(.018,16,12),flat(0x4cc9f0),V(0,0,0),gaze);a.castShadow=b.castShadow=false}
const trail=[...Array(26)].map((_,i)=>{const m=mesh(new THREE.SphereGeometry(.013,10,8),flat(0x4cc9f0),V(0,0,0),world);m.castShadow=false;m.material.opacity=.75*(1-i/26);return m});
const GAZE=[[-92,-34],[-70,46],[-30,70],[60,40],[108,-10],[GX,GY+4]];
function gazeAt(u,stops,step,hold){const q=Math.max(0,u)/step,i=Math.min(stops.length-1,Math.floor(q)),j=Math.min(stops.length-1,i+1),k=eio((q-i-hold)/(1-hold));return [lerp(stops[i][0],stops[j][0],k),lerp(stops[i][1],stops[j][1],k)]}
function showGaze(u,stops,step,hold=.55){gaze.visible=true;const p=gazeAt(u,stops,step,hold);gaze.position.copy(at(p[0]+.8*Math.sin(u*9),p[1]+.8*Math.cos(u*7),.06));
 trail.forEach((m,i)=>{const w=u-.045*(i+1);m.visible=w>0;const r=gazeAt(w,stops,step,hold);m.position.copy(at(r[0],r[1],.045))})}
// ---- reading room
const room=new THREE.Group();world.add(room);
rbox(1.0,.09,2.7,.04,mat(0xb08968),V(-1.25,.98,0),room);for(const z of [-1.2,1.2])rbox(.8,.95,.08,.03,mat(0x7f5539),V(-1.25,.48,z),room);
const mon=new THREE.Group();mon.position.set(-1.45,1.82,0);mon.rotation.y=PI/2;room.add(mon);
rbox(1.86,1.48,.08,.04,mat(0x20242c),V(0,0,-.05),mon);mesh(new THREE.PlaneGeometry(1.75,1.75*CH/CW),scrM,V(0,0,.002),mon).castShadow=false;
rbox(.16,.3,.08,.02,mat(0x3a3f4a),V(0,-.75,-.08),mon);rbox(.55,.03,.35,.01,mat(0x3a3f4a),V(0,-.79,-.02),mon);
rbox(.22,.03,.62,.015,mat(0xf1f1f1),V(-.95,1.04,-.12),room);rbox(.17,.05,.11,.025,mat(0xf1f1f1),V(-.93,1.05,.42),room);
const chM=mat(0x3d5a80);rbox(.62,.1,.66,.05,chM,V(.05,.62,0),room);rbox(.1,.85,.6,.05,chM,V(.42,1.12,0),room);limb(V(.05,.6,0),V(.05,.12,0),.05,mat(0x3a3f4a),room);rbox(.7,.07,.7,.03,mat(0x3a3f4a),V(.05,.07,0),room);
const doc=person({parent:room,shirt:0xf6f8fa,pants:0x3d5a80,hair:0x2b2118,glasses:true});
// ---- 3D gorilla (faces -x like person)
const gor=new THREE.Group();world.add(gor);const fur=mat(0x2b2c30,{roughness:.95}),face=mat(0x6b5c53,{roughness:.8});
mesh(new THREE.CapsuleGeometry(.42,.5,8,20),fur,V(0,1.25,0),gor).scale.set(1,1,1.15);mesh(new THREE.SphereGeometry(.3,24,16),mat(0x44454a),V(-.22,1.3,0),gor).scale.set(.6,1,1.2);
const gh=new THREE.Group();gh.position.set(-.05,1.98,0);gor.add(gh);mesh(new THREE.SphereGeometry(.3,32,24),fur,V(0,0,0),gh);mesh(new THREE.SphereGeometry(.2,24,16),face,V(-.19,-.06,0),gh).scale.set(.7,.9,1.15);rbox(.12,.08,.42,.03,fur,V(-.22,.1,0),gh);
for(const z of [-.09,.09]){mesh(new THREE.SphereGeometry(.045,12,10),mat(0xffffff),V(-.3,.03,z),gh);mesh(new THREE.SphereGeometry(.025,12,10),mat(0x111111),V(-.34,.03,z),gh)}
const garm=[1,-1].map(sd=>{const a=new THREE.Group();a.position.set(0,1.58,.5*sd);gor.add(a);limb(V(0,0,0),V(0,-.5,0),.14,fur,a);const f=new THREE.Group();f.position.set(0,-.5,0);a.add(f);limb(V(0,0,0),V(0,-.5,0),.13,fur,f);mesh(new THREE.SphereGeometry(.15,16,12),face,V(0,-.58,0),f);return {a,f}});
for(const sd of [1,-1]){limb(V(0,.82,.22*sd),V(0,.14,.22*sd),.17,fur,gor);rbox(.36,.12,.22,.05,face,V(-.08,.06,.22*sd),gor)}
const gArm=(i,s,e)=>{garm[i].a.rotation.z=-s;garm[i].f.rotation.z=-e};
const nod3=mesh(new THREE.SphereGeometry(.5,32,24),mat(0xe9edf0,{roughness:.35}),V(0,0,0),world);
// ---- 24 people on steps, each with a cross or a circle
const crowd=new THREE.Group();world.add(crowd);const figs=[],skin=mat(0xffdcbf),stepM=mat(0x8fa3b8);
const hairs=[0x222222,0x6b4226,0x111111,0x8b5a2b,0x777777].map(h=>mat(h)),wear=[0x2a9d8f,0xf4a261,0x457b9d,0xe9c46a,0x9b5de5].map(h=>mat(h)),white=mat(0xf6f8fa),eyeK=mat(0x111111);
const okM=mat(0x2b2d42,{roughness:.4}),ngM=mat(0xd62839,{roughness:.4});
for(let i=0;i<24;i++){const r=i/6|0,q=i%6;if(!q)rbox(3.0,.5*r+.06,.5,.03,stepM,V(0,(.5*r+.06)/2,-.5*r),crowd);
 const g=new THREE.Group();g.position.set((q-2.5)*.47,.5*r+.06,-.5*r);crowd.add(g);
 const body=mesh(new THREE.CapsuleGeometry(.115,.14,6,14),white,V(0,.19,0),g);const tie=rbox(.03,.14,.02,.008,mat(0x3d5a80),V(0,.22,.113),g);
 mesh(new THREE.SphereGeometry(.105,20,16),skin,V(0,.46,0),g);const h=mesh(new THREE.SphereGeometry(.112,20,14,0,PI*2,0,PI*.45),hairs[i%5],V(0,.465,-.012),g);h.rotation.x=-.3;
 for(const x of [-.036,.036])mesh(new THREE.SphereGeometry(.012,8,6),eyeK,V(x,.465,.1),g);
 const X=new THREE.Group();X.position.set(.1,.13,.2);g.add(X);for(const a of [PI/4,-PI/4])rbox(.24,.05,.04,.012,ngM,V(0,0,0),X).rotation.z=a;
 const O=mesh(new THREE.TorusGeometry(.085,.024,12,32),okM,V(.1,.13,.2),g);figs.push({g,body,tie,X,O,i})}
const SAW=new Set([3,10,13,20]);const order=[...figs.keys()].filter(i=>!SAW.has(i)).sort((a,b)=>(a*7)%24-(b*7)%24);
// ---- bars (2021 follow-up): share of radiologists who missed it
const bars=new THREE.Group();world.add(bars);rbox(2.5,.08,.8,.04,mat(0xffffff),V(0,.04,0),bars);
const bar=(x,col)=>{const g=new THREE.Group();g.position.set(x,.08,0);bars.add(g);rbox(.65,1,.5,.03,mat(col),V(0,.5,0),g);return g};const b1=bar(-.62,0xd62839),b2=bar(.62,0x2a9d8f);
// ---- phone viewer for the ending
const you=person({parent:world,seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x3a2a1a,rotY:PI/2});
const phone=new THREE.Group();world.add(phone);rbox(.2,.36,.03,.02,mat(0x20242c),V(0,0,0),phone);const phL=new THREE.PointLight(0x9fd8ff,0,2.2);world.add(phL);

const gz=at(GX,GY,0);
const SHOTS={
 hook:[V(.1,1.62,6.9),V(0,1.62,0),V(.42,1.72,3.7),V(.42,1.66,0),'dark',38],
 hook2:[V(.25,1.7,4.6),V(.22,1.63,0),V(.35,1.72,4.0),V(.32,1.65,0),'dark',38],
 title:[V(4.4,3.3,6.6),V(-.4,1.35,0),V(3.7,2.9,6.0),V(-.4,1.35,0),'mint',38],
 task:[V(0,1.6,7.4),V(0,1.52,0),V(0,1.6,6.9),V(0,1.52,0),'dark',38],
 trick:[V(0,1.6,6.9),V(0,1.52,0),V(.4,1.7,4.0),V(.38,1.64,0),'dark',38],
 size:[V(-.6,1.3,7.2),V(0,.78,0),V(.2,1.3,6.8),V(0,.78,0),'sky',38],
 predict:[V(4.1,3.0,5.7),V(-.55,1.3,-.1),V(3.7,2.9,5.1),V(-.6,1.3,-.1),'lav',38],
 result:[V(0,2.2,9.6),V(0,.8,-.7),V(0,2.1,9.0),V(0,.8,-.7),'cream',38],
 eye:[V(.1,1.62,5.6),V(.1,1.55,0),V(.35,1.7,4.2),V(.32,1.64,0),'dark',38],
 again:[V(0,2.2,9.6),V(0,.8,-.7),V(0,2.1,9.2),V(0,.8,-.7),'mint',38],
 public:[V(0,2.2,9.6),V(0,.8,-.7),V(0,2.1,9.0),V(0,.8,-.7),'rose',38],
 meaning:[V(-.1,1.6,6.6),V(-.05,1.52,0),V(0,1.6,6.0),V(0,1.53,0),'dark',38],
 follow:[V(-.5,1.6,7.8),V(0,.72,0),V(.3,1.5,7.3),V(0,.72,0),'sky',38],
 end:[V(-.5,1.6,8.6),V(.12,1.2,0),V(.2,1.6,8.0),V(.12,1.2,0),'dark',38],
};
const lab=(t,cl,w,a,u)=>[t,cl,w,eout((u-a)/.25),0,back((u-a)/.35)];
const pop=(u,a,d=.35)=>Math.max(.001,back((u-a)/d));
const VIS=[big,room,gor,nod3,crowd,bars,you,you.g,phone,gRing,gaze,...marks,...trail].map(o=>o.isObject3D?o:null).filter(Boolean);
function screenPlain(){big.visible=true}
function crowdSet(doctor,f){crowd.visible=true;for(const p of figs){p.body.material=doctor?white:wear[p.i%5];p.tie.visible=doctor;const [x,o]=f(p.i);p.X.visible=x>.002;p.X.scale.setScalar(Math.max(.001,x));p.O.visible=o>.002;p.O.scale.setScalar(Math.max(.001,o))}}
function update(id,u,t,s){
 const L={};VIS.forEach(o=>o.visible=false);phL.intensity=0;gArm(0,.15,.2);gArm(1,.15,.2);gh.rotation.set(0,0,0);gor.position.set(0,0,0);gor.scale.setScalar(1);gor.rotation.y=PI/2;you.head.rotation.set(0,0,0);
 if(id==='hook'){ct(ZG);screenPlain();gRing.visible=u>T.hook;gRing.position.copy(gz).setZ(.05);gRing.scale.setScalar(pop(u,T.hook))}
 if(id==='hook2'){ct(ZG);screenPlain();showGaze(u,[[-92,-34],[-70,46],[60,40],[108,-10],[GX,GY+4]],.62,.4);L.g=lab('視線','',gaze.position.clone().add(V(0,.3,0)),.1,u)}
 if(id==='title'){ct(20+u*26);room.visible=true;doc.pose(0,.95,.55);doc.pose(1,.95,.55);L.t=lab('Drew, Võ & Wolfe (2013)','',V(.1,.3,1.4),.3,u)}
 if(id==='task'){// flick through the stack, stopping at slices with nodules
  const st=[[0,10],[1.7,60],[2.9,60],[3.4,84],[4.5,84],[5.0,108],[9,108]];let z=10;for(let i=0;i<st.length-1;i++)if(u>=st[i][0])z=lerp(st[i][1],st[i+1][1],clamp((u-st[i][0])/(st[i+1][0]-st[i][0])));
  ct(z);screenPlain();nods.forEach((n,i)=>{const a={60:2.0,84:3.7,108:5.2}[n.z];if(a&&u>a&&Math.abs(z-n.z)<1){const m=marks[i];m.visible=true;m.position.copy(at(n.x,n.y));m.scale.setScalar(1.25*pop(u,a));if(a>3.6)L['n'+i]=lab('小さな影','y',at(n.x,n.y).add(V(0,.16,0)),a,u)}});
  L.z=lab('断面の画像をめくる','',V(-.55,.72,.1),.4,u)}
 if(id==='trick'){ct(lerp(112,ZG,clamp((u-.2)/(T.trick-.2))));screenPlain();if(u>T.trick+.5){gRing.visible=true;gRing.position.copy(gz).setZ(.05);gRing.scale.setScalar(pop(u,T.trick+.5))}
  L.l=lab('最後の画像','',V(-.75,.72,.1),.3,u);L.l[3]*=clamp((T.trick-.1-u)/.2)}
 if(id==='size'){gor.visible=true;gor.position.set(.45,0,0);gor.scale.setScalar(.77*pop(u,.9,.5));gor.rotation.y=PI/2-.25;nod3.visible=true;nod3.position.set(-.85,.15,.3);nod3.scale.setScalar(.27*pop(u,.1));
  L.a=lab('探している影\n（平均）','',V(-.85,.62,.3),.2,u);L.b=lab('48倍以上','y',V(-.72,1.25,.3),T.size,u)}
 if(id==='predict'){ct(ZG);room.visible=true;doc.pose(0,.95,.55);doc.pose(1,.95,.55);doc.head.position.x=-.12*eio((u-T.pred)/.4);L.q=['何かいる！','',wpos(doc.head).add(V(.25,.38,0)),eout((u-T.pred)/.15),0,back((u-T.pred)/.3),true]}else doc.head.position.x=0;
 if(id==='result'){crowdSet(true,i=>SAW.has(i)?[0,pop(u,T.res+1.1)-.001]:[pop(u,T.res+.045*order.indexOf(i),.25)-.001,0]);
  L.q=lab('ゴリラを見ましたか？','',V(0,2.62,-1.5),1.3,u);L.q[3]*=clamp((T.res-.1-u)/.2);L.a=lab('× 答えなかった 20人','red',V(-.68,-.66,.4),T.res+1.0,u);L.b=lab('〇 見た 4人','',V(.85,-.66,.4),T.res+1.2,u)}
 if(id==='eye'){ct(ZG);screenPlain();showGaze(u,[[-92,-34],[-70,46],[108,-10],[GX,GY+4]],.5,.4);const on=u>1.5;L.g=lab('視線','',gaze.position.clone().add(V(0,.3,0)),.1,u);if(on)L.t=lab('平均 約0.5秒','y',at(GX,GY+44),T.half,u)}
 if(id==='again')crowdSet(true,i=>[0,pop(u,T.all+.02*i,.25)-.001]);
 if(id==='public')crowdSet(false,i=>[pop(u,T.zero+.02*i,.25)-.001,0]);
 if(id==='meaning'){const k=eio((u-.5)/1.2),a=.68*k;ct(ZG,{spot:{x:-92,y:-34,r:lerp(150,26,k),a}});screenPlain();const m=marks[1];m.visible=u>.4;m.position.copy(at(-92,-34));m.scale.setScalar(1.3*pop(u,.4));
  L.a=lab('探しているもの','y',at(-92,-34).add(V(.05,.22,0)),.9,u);L.b=lab('目に入っても\n気づけない','red',at(GX,GY+46),T.mean,u)}
 if(id==='follow'){bars.visible=true;const H=2.05;b1.scale.y=Math.max(.001,H*.66*back((u-T.f1)/.6));b2.scale.y=Math.max(.001,H*.033*back((u-T.f2)/.6));
  L.t=lab('乳がんを\n見落とした医師','',V(.55,1.45,.3),T.ca,u);
  L.a=lab('50人中 33人','red',V(-.62,.3+H*.66,.3),T.f1,u);L.b=lab('30人中 1人','teal',V(.62,.42,.3),T.f2,u);
  L.a1=lab('肺の影だけ\n探す','',V(-.62,-.68,.4),.5,u);L.b1=lab('ほかの異常も\n探す','',V(.62,-.68,.4),T.f3,u)}
 if(id==='end'||id==='cite'||id==='outro'){you.g.visible=true;you.g.position.set(-.3,0,.5);you.g.rotation.y=PI/2;you.head.rotation.z=.42;you.pose(0,.62,1.3,.3);you.pose(1,.62,1.3,-.3);
  phone.visible=true;const a=wpos(you.arms[0].hand),b=wpos(you.arms[1].hand);phone.position.copy(a.add(b).multiplyScalar(.5)).add(V(0,.08,.1));phone.rotation.x=-.5;phL.position.copy(phone.position).add(V(0,.25,.25));phL.intensity=1.6;
  const v=id==='end'?u-T.end:9;if(v>-.4){gor.visible=true;gor.position.set(lerp(2.6,.62,eout((v+.4)/.8)),0,-.55);gor.scale.setScalar(.98);gArm(0,.15,.2);garm[1].a.rotation.x=0;gArm(1,1.0+.12*Math.sin(t*7),1.75+.25*Math.sin(t*7));gh.rotation.x=.12*Math.sin(t*3)}}
 return L;
}
const T={hook:4.9,trick:2.1,size:1.9,pred:2.9,res:3.3,half:2.6,all:1.5,zero:3.75,mean:3.2,f1:4.4,ca:5.9,f3:8.3,f2:11.3,end:2.6}; // seconds into each scene when the narration says it
return {SHOTS,update};
}
