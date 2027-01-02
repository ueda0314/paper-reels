// GEVolt CM「家族ドライブ」: 車内の会話 → 車もお腹が空いている → 充電できるレストラン → みんな笑顔 → ロゴ
export default function(K){
const {THREE,scene,camera,renderer,mergeVertices,hemi,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,sun}=K;
const TAU=Math.PI*2;
scene.children.filter(o=>o.geometry?.type==='CircleGeometry').forEach(o=>o.visible=false);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.camera.updateProjectionMatrix();
renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=.92;
const SKY=0xa9dcf6;
const canvasTex=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {cv,x:cv.getContext('2d'),t}};
const rr=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
const plane=(w,h,t,p,parent,o={})=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false,...o}));m.position.copy(p);parent.add(m);return m};
const group=()=>{const g=new THREE.Group();scene.add(g);g.visible=false;return g};

// ---------- 表情: 顔の前面に貼る透明の絵を毎フレーム描く（+z 向き）
// e: {eye:'open'|'happy'|'sad'|'wide'|'down', mouth:'smile'|'sad'|'flat'|'wavy'|'chew', brow:-1..1, sweat, talk:0..1, blink}
function drawFace(x,e,o){
 x.clearRect(0,0,512,360);const cx=256,ey=150,ex=88;x.lineCap='round';x.lineJoin='round';
 x.fillStyle='rgba(255,120,120,.38)';for(const s of [-1,1]){x.beginPath();x.ellipse(cx+s*140,218,32,20,0,0,TAU);x.fill()}
 for(const s of [-1,1]){const X=cx+s*ex;x.strokeStyle=x.fillStyle='#2a1c18';x.lineWidth=12;
  if(e.eye==='happy'){x.beginPath();x.arc(X,ey+16,27,Math.PI*1.12,Math.PI*1.88);x.stroke()}
  else if(e.blink||e.eye==='closed'){x.beginPath();x.moveTo(X-22,ey+6);x.lineTo(X+22,ey+6);x.stroke()}
  else{const w=e.eye==='wide'?1.18:1,dy=e.eye==='down'?10:0,hh=e.eye==='sad'?.86:1;
   x.beginPath();x.ellipse(X,ey+dy,21*w,31*w*hh,0,0,TAU);x.fill();
   x.fillStyle='#fff';x.beginPath();x.arc(X-7,ey-11*hh+dy,8,0,TAU);x.fill();x.beginPath();x.arc(X+7,ey+12*hh+dy,4,0,TAU);x.fill();
   if(o.lash){x.lineWidth=8;x.beginPath();x.moveTo(X+s*18,ey-20+dy);x.lineTo(X+s*33,ey-31+dy);x.stroke()}}
  x.strokeStyle=o.browC;x.lineWidth=o.browW||10;const b=(e.brow||0)*15,by=88-(e.eye==='wide'?12:0);
  x.beginPath();x.moveTo(X-s*26,by-b);x.quadraticCurveTo(X,by-9-(b<0?0:b*.3),X+s*28,by+b);x.stroke()}
 const my=242,t=clamp(e.talk||0);x.strokeStyle='#5a1f1c';x.lineWidth=10;
 if(e.mouth==='shout'){x.fillStyle='#7a1f22';x.beginPath();x.ellipse(cx,my+12,30,24+22*Math.max(.45,t),0,0,TAU);x.fill()}
 else if(t>.12||e.mouth==='big'){const op=e.mouth==='big'?Math.max(.65,t):t,w=(e.mouth==='sad'||e.mouth==='wavy')?30:40,h=16+44*op;
  x.fillStyle='#7a1f22';x.beginPath();
  if(e.mouth==='sad'||e.mouth==='wavy'){x.ellipse(cx,my+4,w,h*.55,0,0,TAU)}else{x.moveTo(cx-w,my-10);x.quadraticCurveTo(cx,my-2,cx+w,my-10);x.bezierCurveTo(cx+w,my+h,cx-w,my+h,cx-w,my-10)}
  x.fill();x.save();x.clip();x.fillStyle='#ef7f83';x.beginPath();x.ellipse(cx,my+h*.78,w*.75,h*.38,0,0,TAU);x.fill();x.restore()}
 else{x.beginPath();
  if(e.mouth==='sad')x.arc(cx,my+34,34,Math.PI*1.2,Math.PI*1.8);
  else if(e.mouth==='wavy'){x.moveTo(cx-34,my+4);x.bezierCurveTo(cx-18,my-14,cx-10,my+18,cx,my+2);x.bezierCurveTo(cx+12,my-14,cx+18,my+18,cx+34,my)}
  else if(e.mouth==='flat'){x.moveTo(cx-18,my);x.lineTo(cx+18,my)}
  else if(e.mouth==='chew')x.ellipse(cx+(e.chew||0)*8,my+2,17,9,0,0,TAU);
  else x.arc(cx,my-26,36,Math.PI*.18,Math.PI*.82);
  x.stroke()}
 if(e.sweat){x.fillStyle='#6fc3f2';x.strokeStyle='#fff';x.lineWidth=5;const X=446,Y=92+e.sweat*26;x.beginPath();x.moveTo(X,Y-34);x.bezierCurveTo(X+26,Y,X+20,Y+24,X,Y+24);x.bezierCurveTo(X-20,Y+24,X-26,Y,X,Y-34);x.fill();x.stroke()}
}

const CAST={
 dad:{skin:0xf3cda9,hairC:0x2e211b,hair:'short',shirt:0x3f6ea8,collar:0xffffff,scale:1.0,browC:'#2e211b',browW:15},
 mom:{skin:0xfad9bd,hairC:0x6b4027,hair:'bob',shirt:0xf08a6b,scale:.95,lash:1,browC:'#6b4027',browW:9},
 girl:{skin:0xfcdcc2,hairC:0x4b2e20,hair:'twin',shirt:0xffc94d,scale:.8,lash:1,browC:'#4b2e20',browW:9},
 boy:{skin:0xf8d3b2,hairC:0x33241c,hair:'boy',shirt:0x57b68a,scale:.76,browC:'#33241c',browW:12},
};
function human(who,parent,pos,o={}){
 const c=CAST[who],R={who};const g=new THREE.Group();parent.add(g);g.position.copy(pos);g.scale.setScalar(c.scale*(o.scale||1));g.rotation.y=o.rotY||0;R.g=g;
 const skin=mat(c.skin,{roughness:.62}),hm=mat(c.hairC,{roughness:.6}),sh=mat(c.shirt,{roughness:.75}),pt=mat(0x39455e,{roughness:.8});
 const hip=o.standing?.78:0;
 if(o.standing)for(const s of [-1,1]){limb(V(.12*s,.8,0),V(.12*s,.14,0),.105,pt,g);rbox(.17,.1,.3,.045,mat(0x5a3b28),V(.12*s,.05,.05),g)}
 const up=new THREE.Group();up.position.y=hip;g.add(up);R.up=up;
 const prof=[[.001,-.05],[.25,-.03],[.285,.08],[.27,.3],[.25,.45],[.17,.55],[.09,.59],[.001,.6]].map(p=>new THREE.Vector2(...p));
 mesh(new THREE.LatheGeometry(prof,36),sh,V(0,0,0),up).scale.set(1,1,.78);
 if(c.collar)for(const s of [-1,1]){const k=rbox(.13,.05,.03,.012,mat(c.collar),V(.055*s,.545,.13),up);k.rotation.set(-.5,0,-.6*s)}
 if(who==='boy')for(const y of [.14,.28])mesh(new THREE.TorusGeometry(.272-.02*(y>.2),.017,8,40),mat(0xffffff),V(0,y,0),up).rotation.x=Math.PI/2,up.children.at(-1).scale.set(1,.78,1);
 const head=new THREE.Group();head.position.set(0,.6,0);up.add(head);R.head=head;
 mesh(new THREE.CylinderGeometry(.075,.09,.14,16),skin,V(0,.0,0),head);
 const hc=.36,r=.335;const sk=mesh(new THREE.SphereGeometry(r,48,36),skin,V(0,hc,0),head);sk.scale.set(1.04,.97,.96);
 for(const s of [-1,1])mesh(new THREE.SphereGeometry(.07,16,12),skin,V(.345*s,hc-.03,0),head).scale.set(.55,1,.8);
 mesh(new THREE.SphereGeometry(.026,12,10),skin,V(0,hc-.035,.325),head);
 const f=canvasTex(512,360),fg=new THREE.SphereGeometry(r+.004,40,28,Math.PI/2-1.02,2.04,Math.PI/2-.62,1.36);
 const fm=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:f.t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));fm.position.set(0,hc,0);fm.scale.set(1.04,.97,.96);head.add(fm);
 // 髪: 後頭部を覆う半球＋前髪＋髪型ごとの部品
 const cap=(rad,rx,th,sy=1)=>{const h=mesh(new THREE.SphereGeometry(rad,48,32,0,TAU,0,th),hm,V(0,hc+.01,-.012),head);h.rotation.x=rx;h.scale.set(1.05,sy,1);return h};
 cap(.358,-.62,Math.PI*.53);
 const tuft=(x,y,z,sx,sy,sz,rz=0)=>{const b=mesh(new THREE.SphereGeometry(.1,20,14),hm,V(x,hc+y,z),head);b.scale.set(sx,sy,sz);b.rotation.z=rz;return b};
 if(c.hair==='short'){tuft(-.13,.27,.2,1.5,.62,.9,.35);tuft(.08,.285,.2,1.7,.6,.9,-.2);tuft(.24,.2,.17,.8,.9,.9,-.7);tuft(-.27,.16,.13,.6,.95,.8,.3)}
 if(c.hair==='bob'){for(const s of [-1,1]){const b=mesh(new THREE.CapsuleGeometry(.105,.3,8,18),hm,V(.325*s,hc-.12,-.03),head);b.scale.set(.75,1,1.35);b.rotation.z=.08*s}
  const bk=mesh(new THREE.SphereGeometry(.36,36,24),hm,V(0,hc-.1,-.1),head);bk.scale.set(.98,.95,.75);tuft(-.17,.235,.215,1.5,.72,.75,.55);tuft(.1,.265,.215,1.9,.6,.75,-.32)}
 if(c.hair==='twin'){for(const s of [-1,1]){const b=mesh(new THREE.SphereGeometry(.13,24,18),hm,V(.42*s,hc+.1,-.06),head);b.scale.set(.8,1.35,.8);b.rotation.z=.35*s;mesh(new THREE.TorusGeometry(.055,.025,10,20),mat(0xf0566e),V(.35*s,hc+.18,-.05),head).rotation.y=Math.PI/2}
  tuft(-.13,.235,.215,1.75,.7,.75,.4);tuft(.13,.235,.215,1.75,.7,.75,-.4)}
 if(c.hair==='boy'){tuft(-.17,.235,.18,1.35,.8,.8,.55);tuft(.03,.275,.21,1.5,.7,.75,.12);tuft(.21,.22,.17,1.15,.8,.8,-.6);const b=mesh(new THREE.ConeGeometry(.06,.17,14),hm,V(.02,hc+.39,-.03),head);b.rotation.z=-.45}
 R.arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(.245*s,.46,0);up.add(a);limb(V(0,0,0),V(0,-.24,0),.075,sh,a);const fo=new THREE.Group();fo.position.y=-.24;a.add(fo);limb(V(0,0,0),V(0,-.2,0),.062,who==='mom'||who==='dad'?sh:skin,fo);const hd=mesh(new THREE.SphereGeometry(.075,18,14),skin,V(0,-.28,0),fo);R.arms.push({a,fo,hd,s})}
 // pose: 各腕 [前へ上げる, 外へ開く, ひじを曲げる]（腕0=画面左）
 R.pose=P=>P.forEach((p,i)=>{const A=R.arms[i];A.a.rotation.set(-p[0],0,p[1]*A.s);A.fo.rotation.set(-p[2],0,0)});
 let key='';R.face=e=>{const k=JSON.stringify(e,(a,b)=>typeof b==='number'?Math.round(b*20)/20:b);if(k===key)return;key=k;drawFace(f.x,e,c);f.t.needsUpdate=true};
 R.pose([[.3,.1,.9],[.3,.1,.9]]);R.face({eye:'open',mouth:'smile'});return R;
}

// ---------- 車（+z 向き）。ライトが目、バンパーが口になる
const PAINT=0x4aa0e6;
function car(parent,color=PAINT,o={}){
 const R={},g=new THREE.Group();parent.add(g);const bodyG=new THREE.Group();g.add(bodyG);R.g=g;R.body=bodyG;
 const pm=new THREE.MeshPhysicalMaterial({color,roughness:.32,clearcoat:.8,clearcoatRoughness:.15}),dark=mat(0x23272f,{roughness:.6}),trim=mat(0xf4f6f8,{roughness:.4});
 const ext=(pts,w,m,bev,par)=>{const s=new THREE.Shape();pts(s);const ge=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:6,curveSegments:28});ge.translate(0,0,-(w-2*bev)/2);ge.rotateY(-Math.PI/2);ge.deleteAttribute('uv');ge.deleteAttribute('normal');const gm=mergeVertices(ge,1e-3);gm.computeVertexNormals();return mesh(gm,m,V(0,0,0),par)};
 ext(s=>{s.moveTo(-1.5,.34);s.lineTo(1.5,.34);s.quadraticCurveTo(1.66,.36,1.66,.56);s.quadraticCurveTo(1.66,.84,1.38,.89);s.quadraticCurveTo(1.0,.94,.8,.96);s.lineTo(-1.5,.98);s.quadraticCurveTo(-1.64,.96,-1.64,.7);s.quadraticCurveTo(-1.64,.36,-1.5,.34)},1.62,pm,.1,bodyG);
 rbox(1.5,.16,3.2,.06,dark,V(0,.3,0),bodyG);
 const gl=new THREE.MeshPhysicalMaterial({color:0xcfeaf5,transparent:true,opacity:.24,roughness:.05,depthWrite:false});
 const cab=ext(s=>{s.moveTo(-1.5,.98);s.lineTo(.88,.98);s.lineTo(.3,1.6);s.lineTo(-1.32,1.62);s.closePath()},1.36,gl,.02,bodyG);cab.castShadow=false;
 rbox(1.36,.09,1.72,.045,pm,V(0,1.65,-.51),bodyG);
 for(const s of [-1,1]){limb(V(.66*s,.98,.88),V(.62*s,1.63,.29),.036,pm,bodyG);limb(V(.67*s,.98,-.42),V(.63*s,1.63,-.42),.036,pm,bodyG);limb(V(.66*s,.98,-1.5),V(.62*s,1.63,-1.3),.05,pm,bodyG);
  const mi=mesh(new THREE.SphereGeometry(.09,18,14),pm,V(.87*s,1.04,.66),bodyG);mi.scale.set(1.1,.8,.7);rbox(.02,.035,.2,.01,trim,V(.812*s,.8,-.1),bodyG)}
 R.wheels=[];for(const z of [-1.02,1.02])for(const s of [-1,1]){const w=new THREE.Group();w.position.set(.72*s,.3,z);g.add(w);const t=mesh(new THREE.CylinderGeometry(.3,.3,.22,36),dark,V(0,0,0),w);t.rotation.z=Math.PI/2;const h=mesh(new THREE.CylinderGeometry(.17,.17,.235,28),trim,V(0,0,0),w);h.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const a=i*TAU/5;mesh(new THREE.SphereGeometry(.028,10,8),dark,V(.12*s,Math.cos(a)*.1,Math.sin(a)*.1),w)}R.wheels.push(w)}
 // 顔
 const eyeT=canvasTex(1024,384);const face=plane(1.44,.54,eyeT.t,V(0,.64,1.775),bodyG,{transparent:true});
 let key='';R.face=(mode,m=0,look=0)=>{const k=mode+Math.round(m*20)+'_'+Math.round(look*10);if(k===key)return;key=k;const x=eyeT.x;x.clearRect(0,0,1024,384);x.lineCap='round';
  const col='#'+new THREE.Color(color).getHexString();
  for(const s of [-1,1]){const X=512+s*318,Y=138;
   if(mode==='happy'){x.strokeStyle='#17202b';x.lineWidth=26;x.beginPath();x.arc(X,Y+42,70,Math.PI*1.12,Math.PI*1.88);x.stroke()}
   else{x.fillStyle='#fff';x.strokeStyle='#17202b';x.lineWidth=12;x.beginPath();x.ellipse(X,Y,92,98,0,0,TAU);x.fill();x.stroke();
    x.save();x.clip();x.fillStyle='#17202b';x.beginPath();x.ellipse(X+look*26,Y+(mode==='sad'?34:4),50,58,0,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X+look*26-16,Y+(mode==='sad'?16:-18),17,0,TAU);x.fill();
    if(mode==='sad'){x.fillStyle=col;x.beginPath();x.moveTo(X-120,Y-120);x.lineTo(X+120,Y-120);x.lineTo(X+120,Y-(s>0?-22:42));x.lineTo(X-120,Y-(s>0?42:-22));x.fill();x.stroke()}x.restore()}
   x.fillStyle='rgba(255,140,150,.55)';x.beginPath();x.ellipse(512+s*200,262,46,24,0,0,TAU);x.fill()}
  x.strokeStyle='#17202b';x.lineWidth=18;x.fillStyle='#7a1f22';x.beginPath();
  if(mode==='sad'){x.arc(512,330,56,Math.PI*1.18,Math.PI*1.82);x.stroke()}
  else if(m>.1){x.moveTo(446,236);x.quadraticCurveTo(512,252,578,236);x.bezierCurveTo(578,250+100*m,446,250+100*m,446,236);x.fill();x.stroke()}
  else{x.arc(512,200,72,Math.PI*.18,Math.PI*.82);x.stroke()}
  eyeT.t.needsUpdate=true};
 R.face(o.face||'normal');
 // 充電口（左前フェンダー: +x 側）
 R.port=new THREE.Group();R.port.position.set(.815,.7,.62);bodyG.add(R.port);const pr=mesh(new THREE.CylinderGeometry(.085,.085,.03,28),trim,V(0,0,0),R.port);pr.rotation.z=Math.PI/2;
 R.led=mat(0x35d07f,{emissive:0x35d07f,emissiveIntensity:1.5});const rg=mesh(new THREE.TorusGeometry(.095,.016,10,32),R.led,V(.012,0,0),R.port);rg.rotation.y=Math.PI/2;R.ring=rg;rg.visible=false;
 if(o.family){R.fam=[human('dad',bodyG,V(-.32,.83,.02),{scale:.62}),human('mom',bodyG,V(.32,.83,.02),{scale:.62}),human('boy',bodyG,V(-.3,.87,-.78),{scale:.7}),human('girl',bodyG,V(.3,.87,-.78),{scale:.7})]}
 return R;
}

// ---------- 充電器（柱に小型の箱）
const PLUG=mat(0x1f2937,{roughness:.5});
function charger(parent,pos){const g=new THREE.Group();g.position.copy(pos);parent.add(g);
 rbox(.4,.05,.4,.02,mat(0x9aa4ad),V(0,.03,0),g);rbox(.15,1.3,.12,.04,mat(0xf5f7f9,{roughness:.4}),V(0,.65,0),g);
 // 箱は GEVolt の普通充電器 Nadiya（6kW）の見た目に寄せる: 灰色の箱、四隅のねじ、下から黒いケーブル
 rbox(.29,.4,.13,.018,mat(0xb9bdc3,{roughness:.45}),V(0,1.13,.09),g);rbox(.235,.36,.02,.012,mat(0x9ea3ab,{roughness:.4}),V(0,1.13,.155),g);
 for(const x of [-.125,.125])for(const y of [-.18,.18]){const c=mesh(new THREE.CylinderGeometry(.013,.013,.02,14),mat(0x6d737b,{metalness:.5}),V(x,1.13+y,.156),g);c.rotation.x=Math.PI/2}
 mesh(new THREE.CylinderGeometry(.035,.042,.07,18),mat(0x1c2027),V(.05,.9,.09),g);
 const led=mat(0x35d07f,{emissive:0x35d07f,emissiveIntensity:1.2});mesh(new THREE.SphereGeometry(.014,12,10),led,V(.06,1.21,.167),g);
 const t=canvasTex(320,400);const x=t.x;x.fillStyle='#2f86d4';rr(x,0,0,320,400,40);x.fill();x.fillStyle='#fff';x.font='900 104px JP';x.textAlign='center';x.fillText('EV',160,120);x.beginPath();x.moveTo(186,140);x.lineTo(98,262);x.lineTo(154,262);x.lineTo(130,362);x.lineTo(224,228);x.lineTo(166,228);x.closePath();x.fill();
 rbox(.06,.5,.05,.02,mat(0xf5f7f9),V(0,1.55,0),g);rbox(.5,.62,.04,.03,mat(0xffffff),V(0,2.02,0),g);plane(.45,.56,t.t,V(0,2.02,.024),g,{transparent:true});return {g,led}}
const cableM=mat(0x20262e,{roughness:.5});
function cable(parent,a,b,sag=.55){const m=a.clone().lerp(b,.5);m.y=Math.max(.05,Math.min(a.y,b.y)-sag);const c=new THREE.CatmullRomCurve3([a,V(lerp(a.x,m.x,.45),m.y+.13,lerp(a.z,m.z,.45)+.1),m,V(lerp(b.x,m.x,.4),m.y+.13,lerp(b.z,m.z,.4)+.1),b]);return mesh(new THREE.TubeGeometry(c,60,.024,10),cableM,V(0,0,0),parent)}
function plug(parent,pos){const g=new THREE.Group();g.position.copy(pos);parent.add(g);const b=mesh(new THREE.CylinderGeometry(.055,.065,.16,20),PLUG,V(.08,0,0),g);b.rotation.z=Math.PI/2;const h=limb(V(.14,0,0),V(.25,-.13,0),.036,PLUG,g);mesh(new THREE.TorusGeometry(.06,.012,8,24),mat(0x4a9fe6),V(.03,0,0),g).rotation.y=Math.PI/2;return g}

// ---------- 風景の部品
const leafs=[0x6fbf73,0x86cc7a,0x5cae72].map(c=>mat(c,{roughness:.9})),trunk=mat(0x8a6244);
function tree(parent,p,s=1,i=0){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);mesh(new THREE.CylinderGeometry(.08,.11,.8,10),trunk,V(0,.4,0),g);mesh(new THREE.SphereGeometry(.52,24,18),leafs[i%3],V(0,1.2,0),g);mesh(new THREE.SphereGeometry(.36,20,14),leafs[(i+1)%3],V(.26,.95,.16),g);mesh(new THREE.SphereGeometry(.34,20,14),leafs[(i+2)%3],V(-.24,1.55,.05),g);return g}
function house(parent,p,c,roof,s=1){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);rbox(1.7,1.4,1.5,.05,mat(c),V(0,.7,0),g);const r=mesh(new THREE.ConeGeometry(1.42,.8,4),mat(roof),V(0,1.8,0),g);r.rotation.y=Math.PI/4;for(const x of [-.42,.42])rbox(.4,.45,.04,.02,mat(0xd9f1fb,{roughness:.2}),V(x,.85,.76),g);return g}
function cloud(parent,p,s=1){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);const m=new THREE.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});for(const [x,y,r] of [[0,0,.6],[.6,-.1,.45],[-.62,-.12,.42],[.25,.3,.42]]){const q=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);q.position.set(x,y,0);g.add(q)}return g}
const ground=(parent,w,d,c,p)=>{const m=mesh(new THREE.PlaneGeometry(w,d),mat(c,{roughness:.95}),p,parent);m.rotation.x=-Math.PI/2;m.castShadow=false;return m};

// ===== セット1: 道路
const road=group();ground(road,60,60,0xa9d88e,V(0,0,0));ground(road,3.9,60,0x7d8791,V(.0,.006,0));for(const x of [-1.95,1.95])ground(road,.1,60,0xffffff,V(x*.95,.012,0));
const mov=[];const rollers=(o,span)=>{mov.push({o,z0:o.position.z,span});return o};
for(let i=0;i<14;i++){const m=ground(road,.12,1.3,0xffffff,V(-1.05,.013,-20+i*2.6));rollers(m,36.4)}
for(let i=0;i<12;i++){rollers(tree(road,V(-3.0-(i%3)*.5,0,-20+i*3),1+.15*(i%2),i),36);rollers(tree(road,V(3.0+(i%2)*.6,0,-19+i*3),.95+.2*(i%2),i+1),36)}
for(let i=0;i<6;i++){rollers(house(road,V(-5.4,0,-20+i*6),[0xfff1d6,0xf7d9c8,0xe3ecf5][i%3],[0xd9705c,0x5d86ad,0xc98d4c][i%3],1.15),36);rollers(house(road,V(5.6,0,-17+i*6),[0xe3ecf5,0xfff1d6,0xf7d9c8][i%3],[0x5d86ad,0xc98d4c,0xd9705c][i%3],1.15),36)}
for(const [x,y,s] of [[-3.5,7.5,1.1],[2.6,8.6,1.4],[.2,6.6,.8]])cloud(road,V(x,y,-16),s);
const roll=(t,v=6)=>mov.forEach(m=>{const z=m.z0-t*v;m.o.position.z=((z+20)%m.span+m.span)%m.span-26;m.o.visible=!(m.o.position.x>2&&m.o.position.z>.5)});
const car1=car(road,PAINT,{family:true});car1.g.position.x=.35;

// ===== セット2: 車内（前から見る）
const cabin=group(),scen=new THREE.Group();cabin.add(scen);
for(let i=0;i<14;i++){const s=i%2?1:-1;const o=tree(scen,V(s*(2.5+(i%3)*.5),-.75,0),1.25,i);o.userData.p=i/14}
for(let i=0;i<6;i++){const s=i%2?1:-1;const o=house(scen,V(s*4.6,-.75,0),[0xfff1d6,0xf7d9c8,0xe3ecf5][i%3],[0xd9705c,0x5d86ad,0xc98d4c][i%3],1.3);o.userData.p=i/6+.05}
ground(scen,60,60,0xa9d88e,V(0,-.8,-10));ground(scen,3.6,60,0x7d8791,V(0,-.79,-10));for(const [x,y,s] of [[-2.2,5,1],[2.6,6,1.2]])cloud(scen,V(x,y,-17),s);
const inM=mat(0x3a4250,{roughness:.85}),inL=mat(0xe9e4da,{roughness:.9}),seatM=mat(0xcdb79a,{roughness:.85}),seatD=mat(0xb39c7e,{roughness:.85});
rbox(2.5,.14,2.5,.07,inL,V(0,2.08,-.55),cabin);rbox(2.5,.13,.14,.06,mat(PAINT,{roughness:.35}),V(0,2.13,.72),cabin);
for(const s of [-1,1]){limb(V(1.36*s,.35,1.15),V(1.16*s,2.08,.68),.07,mat(PAINT,{roughness:.35}),cabin);limb(V(1.24*s,.3,-.45),V(1.16*s,2.05,-.45),.06,inL,cabin);limb(V(1.22*s,.3,-1.72),V(1.08*s,2.05,-1.6),.09,inL,cabin);rbox(.14,1.0,3.1,.06,inM,V(1.27*s,-.05,-.4),cabin)}
rbox(2.4,1.0,.12,.05,inM,V(0,.2,-1.78),cabin);
rbox(2.1,.95,.26,.12,seatD,V(0,.62,-1.5),cabin);
const front=new THREE.Group();cabin.add(front);for(const s of [-1,1]){rbox(.74,1.0,.24,.12,seatM,V(.55*s,.25,-.33),front);rbox(.4,.24,.16,.08,seatM,V(.55*s,.96,-.36),front)}
rbox(2.62,.4,.55,.15,inM,V(0,-.22,.95),cabin);
const mir=new THREE.Group();mir.position.set(0,1.93,.62);cabin.add(mir);rbox(.4,.12,.05,.03,inM,V(0,0,0),mir);
const wheel=new THREE.Group();wheel.position.set(-.55,.16,.62);wheel.rotation.x=-.35;cabin.add(wheel);mesh(new THREE.TorusGeometry(.27,.032,12,44),mat(0x20252d),V(0,0,0),wheel);rbox(.44,.07,.04,.02,mat(0x20252d),V(0,0,0),wheel);
const beltM=mat(0x2b3038,{roughness:.8});
const I={dad:human('dad',cabin,V(-.55,.02,0)),mom:human('mom',cabin,V(.55,.02,0)),boy:human('boy',cabin,V(-.4,.62,-1.12),{scale:1.1}),girl:human('girl',cabin,V(.4,.62,-1.12),{scale:1.08})};
for(const k in I){const s=k==='dad'||k==='boy'?1:-1;const cv=new THREE.CatmullRomCurve3([V(-.19*s,.56,-.02),V(-.165*s,.52,.12),V(-.08*s,.38,.205),V(.03*s,.24,.232),V(.14*s,.1,.222),V(.25*s,-.01,.13)]);mesh(new THREE.TubeGeometry(cv,40,.022,10),beltM,V(0,0,0),I[k].up)}
const inPhone=new THREE.Group();I.mom.arms[0].fo.add(inPhone);inPhone.position.set(.03,-.36,.05);rbox(.17,.32,.025,.02,mat(0x20262e),V(0,0,0),inPhone);

// ===== セット3: 充電残量の画面
const dash=group();const D=canvasTex(1000,760);rbox(3.0,1.7,.2,.12,mat(0x2b313b,{roughness:.8}),V(0,1,-.12),dash);rbox(2.02,1.56,.1,.08,mat(0x11151b,{roughness:.3}),V(0,1,.01),dash);plane(1.88,1.43,D.t,V(0,1,.066),dash);
rbox(4,.9,1.2,.3,mat(0x3a4250,{roughness:.9}),V(0,-.05,-.1),dash);rbox(5,3,.4,.05,mat(0x2f3642,{roughness:.9}),V(0,-1.9,-.2),dash);{const w=mesh(new THREE.TorusGeometry(1.15,.09,16,80),mat(0x1c2027,{roughness:.6}),V(0,-.98,.75),dash);w.rotation.x=-.25}
const dadHand=mesh(new THREE.SphereGeometry(.17,24,18),mat(CAST.dad.skin),V(-.8,-.16,.86),dash);dadHand.scale.set(.8,1.1,.9);
function drawBattery(x,X,Y,w,h,v,col){x.lineWidth=16;x.strokeStyle='#e8edf2';rr(x,X,Y,w,h,34);x.stroke();x.fillStyle='#e8edf2';rr(x,X+w+14,Y+h*.3,26,h*.4,10);x.fill();x.fillStyle=col;rr(x,X+20,Y+20,Math.max(30,(w-40)*v),h-40,20);x.fill()}
function drawDash(u){const x=D.x;x.fillStyle='#0f141b';x.fillRect(0,0,1000,760);const on=u<.25||Math.sin((u-.3)*13)>-.35;x.textAlign='center';x.fillStyle='#aeb8c4';x.font='800 50px JP';x.fillText('バッテリー残量',500,105);
 drawBattery(x,140,155,680,210,.12,on?'#ff4d4f':'#7a2628');x.fillStyle=on?'#ff6163':'#b34547';x.font='900 210px JP';x.fillText('12%',500,575);x.fillStyle='#ffd166';x.font='800 52px JP';if(u>.3)x.fillText('⚠ 充電してください',500,685);D.t.needsUpdate=true}

// ===== セット4: スマホ
const ph=group();const P=canvasTex(760,1500);const phG=new THREE.Group();ph.add(phG);rbox(1.02,1.98,.1,.09,mat(0x1c2129,{roughness:.35}),V(0,0,0),phG);plane(.94,1.855,P.t,V(0,0,.0525),phG);
{const sk=mat(CAST.mom.skin,{roughness:.6});limb(V(.75,-1.7,-.25),V(.42,-.85,-.2),.24,sk,phG);for(let i=0;i<4;i++)limb(V(-.3,-.1-.2*i,-.15),V(-.53,-.07-.2*i,.06),.085,sk,phG);limb(V(-.45,-.1,-.17),V(.4,-.7,-.2),.2,sk,phG);limb(V(1.15,-2.6,-.4),V(.75,-1.7,-.27),.27,mat(CAST.mom.shirt),phG)}
const thumb=new THREE.Group();phG.add(thumb);limb(V(.62,-.85,.0),V(.36,-.62,.2),.095,mat(CAST.mom.skin,{roughness:.6}),thumb);
const Q='充電できる レストラン';
function pin(x,X,Y,s,c,big){if(s<=0)return;x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle=c;x.strokeStyle='#fff';x.lineWidth=7;x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-18,-40,-52,-58,-52,-98);x.arc(0,-98,52,Math.PI,0);x.bezierCurveTo(52,-58,18,-40,0,0);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(10,-134);x.lineTo(-22,-92);x.lineTo(-2,-92);x.lineTo(-10,-60);x.lineTo(24,-104);x.lineTo(3,-104);x.closePath();x.fill();x.restore()}
function drawPhone(u,found){const x=P.x;x.fillStyle='#eef1ea';x.fillRect(0,0,760,1500);
 x.fillStyle='#cfe8c1';rr(x,40,300,230,260,30);x.fill();rr(x,520,840,260,240,30);x.fill();x.fillStyle='#b9dff0';x.beginPath();x.moveTo(0,1080);x.bezierCurveTo(200,1010,300,1190,760,1120);x.lineTo(760,1210);x.bezierCurveTo(300,1280,200,1100,0,1170);x.fill();
 x.strokeStyle='#fff';x.lineCap='round';for(const [a,b,c,d,w] of [[0,640,760,560,44],[330,200,400,1500,44],[0,900,760,980,28],[600,200,560,1500,28],[120,200,160,1500,24],[0,420,760,380,24]]){x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 x.fillStyle='#2f7de1';x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.arc(378,1010,26,0,TAU);x.fill();x.stroke();
 const f=u-found;pin(x,170,640,back((f+.35)/.35)*.8,'#8a97a6');pin(x,620,520,back((f+.2)/.35)*.8,'#8a97a6');
 if(f>0){x.strokeStyle='#2f7de1';x.lineWidth=16;x.setLineDash([4,30]);x.beginPath();x.moveTo(376,975);x.lineTo(362,720);x.stroke();x.setLineDash([])}
 pin(x,360,700,back(f/.4)*(1.35+.06*Math.sin(u*7)),'#e8553f');
 x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=22;rr(x,36,90,688,118,59);x.fill();x.shadowBlur=0;x.strokeStyle='#5f6b78';x.lineWidth=9;x.beginPath();x.arc(100,144,21,0,TAU);x.moveTo(116,161);x.lineTo(133,178);x.stroke();
 const n=Math.floor(clamp((u-.3)/.95)*Q.length);x.textAlign='left';x.fillStyle='#1d2530';x.font='800 47px JP';x.fillText(Q.slice(0,n)+(Math.sin(u*9)>0&&f<0?'|':''),158,161);
 const k=eout((f-.1)/.4);if(k>0){const Y=1500-400*k;x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=26;rr(x,28,Y,704,440,44);x.fill();x.shadowBlur=0;x.fillStyle='#1d2530';x.font='900 62px JP';x.fillText('まちのレストラン',74,Y+98);x.fillStyle='#5f6b78';x.font='700 40px JP';x.fillText('ここから 5分',74,Y+162);
  x.fillStyle='#e4f6ec';rr(x,70,Y+198,620,118,26);x.fill();x.fillStyle='#12834c';x.font='900 50px JP';x.fillText('⚡ 駐車場でEV充電できる',92,Y+275)}
 P.t.needsUpdate=true}

// ===== セット5: レストランの駐車場
const lot=group();ground(lot,70,70,0xa9d88e,V(0,-.01,0));ground(lot,17,8.6,0x8b949d,V(0,.004,1.3));for(let i=-3;i<=3;i++)ground(lot,.09,3.7,0xffffff,V(i*2.5-1.25+.0,.012,.35));
const shop=new THREE.Group();shop.position.set(.2,0,-4.6);lot.add(shop);
rbox(8.6,.14,3.4,.04,mat(0xd8cbb8),V(0,.07,.1),shop);
for(const x of [-3.9,3.9])rbox(.6,2.7,2.6,.05,mat(0xfff3df),V(x,1.4,0),shop);rbox(8.4,.75,2.6,.05,mat(0xfff3df),V(0,2.72,0),shop);rbox(8.4,.75,.16,.04,mat(0xc98a5e),V(0,.45,1.2),shop);rbox(8.4,2.6,.1,.04,mat(0xffe3b5,{emissive:0xffca7a,emissiveIntensity:.25}),V(0,1.4,-1.2),shop);
for(const x of [-1.8,.2,2.2])rbox(.1,1.6,.1,.03,mat(0xffffff),V(x,1.6,1.22),shop);
{const g=new THREE.Mesh(new THREE.PlaneGeometry(7.2,1.55),new THREE.MeshPhysicalMaterial({color:0xdff4ff,transparent:true,opacity:.16,roughness:.05,depthWrite:false}));g.position.set(0,1.6,1.2);shop.add(g)}
for(let i=0;i<15;i++){const a=rbox(.58,.07,1.0,.03,mat(i%2?0xffffff:0xe8604c),V(-4.06+i*.58,2.52,1.65),shop);a.rotation.x=.42}
rbox(8.9,.22,3.0,.08,mat(0xb5533f),V(0,3.18,0),shop);
{const t=canvasTex(1200,300),x=t.x;x.fillStyle='#fff8ea';rr(x,0,0,1200,300,60);x.fill();x.strokeStyle='#e8604c';x.lineWidth=16;rr(x,14,14,1172,272,50);x.stroke();x.fillStyle='#5b3423';x.font='900 150px JP';x.textAlign='center';x.fillText('レストラン',600,203);rbox(3.3,.86,.1,.06,mat(0xffffff),V(0,3.72,1.1),shop);plane(3.2,.8,t.t,V(0,3.72,1.156),shop,{transparent:true})}
for(let i=0;i<7;i++){tree(lot,V(-9+i*3,0,-9.2-(i%2)),1.7,i)}tree(lot,V(-5.6,0,-3.4),1.15,1);tree(lot,V(5.9,0,-3.4),1.15,2);for(const [x,y,s] of [[-3.6,8,1.2],[3.2,9.4,1.5]])cloud(lot,V(x,y,-16),s);
const car2=car(lot,PAINT);const ch1=charger(lot,V(1.35,0,-1.55));
const portL=V(.86,.7,.62);// car2 は z=0 に停まる
const plugG=plug(lot,portL);const cab1=cable(lot,V(1.4,.88,-1.46),portL.clone().add(V(.25,-.14,0)));
const dadS=human('dad',lot,V(1.62,0,.72),{standing:true,rotY:-1.15,scale:.98});
const win=[human('mom',shop,V(-1.25,.98,.45)),human('boy',shop,V(-.45,1.0,.7),{scale:1.15}),human('girl',shop,V(.75,1.0,.7),{scale:1.1}),human('dad',shop,V(1.5,.98,.45))];
// ほかのお客さんの車（企業へのひと言の場面だけ）
const extra=new THREE.Group();lot.add(extra);const xc=[];[[-5,0xf4f1ea],[-2.5,0xf2b84b],[2.5,0xe98a8a],[5,0x86c8a0]].forEach(([x,c],i)=>{const k=car(extra,c);k.g.position.set(x,0,0);k.face('happy');xc.push(k);if(i!==0&&i!==3||1){charger(extra,V(x+1.25+(i<2?0:.0),0,-1.55));cable(extra,V(x+1.3,.88,-1.46),V(x+1.11,.56,.62));plug(extra,V(x+.86,.7,.62));k.ring.visible=true}});

// ===== セット6: 店の中（食卓。窓の外に充電中の車）
const din=group();ground(din,12,8,0xc99a6b,V(0,0,0));const wallM=mat(0xffefd4,{roughness:.9});
rbox(9,1.0,.14,.02,wallM,V(0,.5,-1.7),din);rbox(9,2,.14,.02,wallM,V(0,4.1,-1.7),din);for(const s of [-1,1])rbox(3,2.2,.14,.02,wallM,V(3.05*s,2.05,-1.7),din);
rbox(3.3,.1,.24,.03,mat(0xffffff),V(0,1.03,-1.66),din);rbox(3.3,.1,.24,.03,mat(0xffffff),V(0,3.1,-1.66),din);
const out_=new THREE.Group();out_.position.set(0,0,-5.4);din.add(out_);ground(out_,30,12,0x8b949d,V(0,-.02,0));for(let i=0;i<8;i++)tree(out_,V(-7+i*2,0,-4.5),1.6,i);
const car3=car(out_,PAINT);car3.g.position.set(-.28,1.15,1.2);car3.g.rotation.y=.32;car3.g.scale.setScalar(.95);const ch3=charger(out_,V(1.25,.95,.6));cable(out_,V(1.3,1.83,.69),V(.75,1.67,1.6),.3);car3.ring.visible=true;
const lampM=mat(0xe8604c);limb(V(0,3.4,.1),V(0,4.6,.1),.012,mat(0x333333),din);mesh(new THREE.ConeGeometry(.34,.3,32,1,true),mat(0xe8604c,{side:THREE.DoubleSide}),V(0,3.3,.1),din);mesh(new THREE.SphereGeometry(.1,18,14),mat(0xfff2c0,{emissive:0xffe08a,emissiveIntensity:1.5}),V(0,3.2,.1),din);
rbox(2.35,.09,1.25,.05,mat(0xa8683c,{roughness:.5}),V(0,.92,.55),din);limb(V(0,.88,.5),V(0,0,.5),.09,mat(0x7a4a2a),din);
const E={dad:human('dad',din,V(-.42,.84,-.5)),mom:human('mom',din,V(.42,.84,-.5)),boy:human('boy',din,V(-.8,.74,.62),{rotY:.72,scale:1.05}),girl:human('girl',din,V(.8,.74,.62),{rotY:-.72,scale:1.05})};
for(const s of [-1,1]){const c=mesh(new THREE.CylinderGeometry(.26,.24,.1,28),mat(0xe8604c),V(.8*s,.68,.62),din);mesh(new THREE.CylinderGeometry(.05,.17,.64,20),mat(0x7a4a2a),V(.8*s,.32,.62),din)}
const plateM=mat(0xffffff,{roughness:.25});const steam=[];
function dish(kind,x,z){const g=new THREE.Group();g.position.set(x,.97,z);din.add(g);mesh(new THREE.CylinderGeometry(.24,.17,.035,40),plateM,V(0,.01,0),g);
 if(kind==='hb'){const b=mesh(new THREE.SphereGeometry(.13,28,20),mat(0x6d3a20,{roughness:.45}),V(0,.07,.02),g);b.scale.set(1.15,.55,.9);const s=mesh(new THREE.SphereGeometry(.105,24,16),mat(0x3f1b10,{roughness:.2}),V(0,.105,.02),g);s.scale.set(1.15,.45,.9);for(const a of [-.1,0,.1])mesh(new THREE.SphereGeometry(.045,14,10),leafs[2],V(a,.06,-.14),g);limb(V(.15,.06,-.06),V(.19,.06,.08),.022,mat(0xf28c38),g)}
 else{const b=mesh(new THREE.SphereGeometry(.14,30,22),mat(0xffcf3f,{roughness:.4}),V(0,.07,.02),g);b.scale.set(1.3,.65,.85);limb(V(-.08,.158,.03),V(.0,.165,.06),.018,mat(0xd9352b,{roughness:.3}),g);limb(V(.0,.165,.06),V(.08,.158,.02),.018,mat(0xd9352b,{roughness:.3}),g);mesh(new THREE.SphereGeometry(.035,14,10),leafs[2],V(.19,.05,-.06),g)}
 for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.04,12,10),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));g.add(m);steam.push({m,i,x:(i-1)*.06})}}
dish('hb',-.48,.72);dish('om',.48,.72);dish('om',.38,.22);dish('hb',-.38,.22);
const glassM=new THREE.MeshPhysicalMaterial({color:0xffb347,roughness:.1,transparent:true,opacity:.85});for(const [x,z] of [[-.12,.86],[.14,.86]])mesh(new THREE.CylinderGeometry(.06,.05,.17,24),glassM,V(x,1.05,z),din);
const cut=[];for(const w of ['boy','girl']){const a=E[w].arms[w==='boy'?1:0];const f=limb(V(0,-.3,.02),V(0,-.3,.26),.014,mat(0xc9ced4,{metalness:.8,roughness:.25}),a.fo);const b=mesh(new THREE.SphereGeometry(.036,14,10),mat(w==='boy'?0x6d3a20:0xffcf3f),V(0,-.3,.28),a.fo);cut.push(f,b)}

const SETS={road,cabin,dash,ph,lot,din};
// ---------- 画面の文字
const ov=document.getElementById('ov');const div=(css,html='')=>{const e=document.createElement('div');e.style.cssText='position:absolute;'+css;e.innerHTML=html;ov.appendChild(e);return e};
const capE=div('top:1345px;left:50px;right:50px;text-align:center;font-size:64px;font-weight:900;line-height:1.35;color:#fff;-webkit-text-stroke:14px #1b2430;paint-order:stroke fill');
const CC={dad:'#bfe0ff',mom:'#ffd3c4',girl:'#ffe58a',boy:'#c4f3d4',narr:'#ffffff'};
const gauge=div('left:210px;top:330px;width:660px;background:#fff;border-radius:44px;padding:26px 40px 34px;box-shadow:0 12px 30px rgba(0,0,0,.18);opacity:0','<div style="display:flex;justify-content:space-between;align-items:baseline;font-weight:900;color:#1b2430"><span style="font-size:46px">⚡ 充電中</span><span id="gv" style="font-size:84px;line-height:1.1"></span></div><div style="height:46px;border-radius:23px;background:#e3e8ed;overflow:hidden;margin-top:8px"><div id="gb" style="height:100%;border-radius:23px;background:#35c479"></div></div>');
const note=div('left:0;right:0;top:1560px;text-align:center;font-size:27px;font-weight:700;color:#fff;-webkit-text-stroke:6px rgba(27,36,48,.85);paint-order:stroke fill;opacity:0','※充電量はイメージです（電池40kWhの車に、6kWで約90分充電した場合の目安）');
const b2b=div('left:0;right:0;top:270px;text-align:center;opacity:0','<span style="display:inline-block;background:#2f86d4;color:#fff;font-weight:900;font-size:58px;padding:18px 44px 26px;border-radius:26px;box-shadow:0 10px 26px rgba(0,0,0,.2)">駐車場をお持ちの企業さまへ</span>');
const brand=div('inset:0;background:#fff;opacity:0');
brand.innerHTML='<div id="b1" style="position:absolute;top:560px;left:0;right:0;text-align:center;font-weight:900;font-size:128px;line-height:1.32;color:#1b2430">充電時間を<br><span style="color:#2f86d4">幸せ時間に</span></div><img id="b2" src="eps/gevolt_family/gevolt_logo.jpg" style="position:absolute;left:140px;width:800px;top:985px"><div id="b3" style="position:absolute;top:1330px;left:0;right:0;text-align:center;font-weight:700;font-size:40px;color:#56616d">EV充電器のご相談は　gevolt.jp</div>';
const el=id=>document.getElementById(id);
const wh=div('inset:0;background:#fff;opacity:0');

// ---------- 動き
const env=(s,who,u)=>{let v=0;for(const l of s.lines)if(l.who===who){const i=Math.floor((u-l.at)*30);if(i>=0&&i<l.env.length)v=Math.max(v,l.env[i])}return clamp(v*1.25)};
const blink=(t,k)=>((t*1+k*1.37)%3.1)<.12;
const mix=(A,B,k)=>A.map((a,i)=>a.map((v,j)=>lerp(v,B[i][j],k)));
const LAP=[[.35,.05,.9],[.35,.05,.9]],DRIVE=[[1.0,.02,.55],[1.0,-.02,.55]],UP=[[2.75,.35,.25],[2.75,.35,.25]],FISTS=[[1.1,.35,1.7],[1.1,.35,1.7]],PHONE=[[.75,-.18,1.35],[.5,-.25,1.5]],SORRY=[[1.15,-.3,1.35],[1.15,-.3,1.35]],EAT0=[[.75,-.35,1.25],[.75,-.35,1.25]];
const cam=(p,l,f)=>{camera.position.copy(p);camera.fov=f;camera.lookAt(l);camera.updateProjectionMatrix();camera.updateMatrixWorld()};
const cm=(a,b,la,lb,f,k)=>cam(a.clone().lerp(b,k),la.clone().lerp(lb,k),f);
function interior(id,s,u,t){
 scen.children.forEach(o=>{if(o.userData.p!=null){const sp=44;o.position.z=6-((o.userData.p*sp+t*7)%sp)}});
 const kidsOnly=id==='want'||id==='eh';front.visible=wheel.visible=mir.visible=I.dad.g.visible=I.mom.g.visible=!kidsOnly;
 const br=Math.sin(t*9)*.006;cabin.position.y=br;mir.rotation.z=Math.sin(t*7)*.03;wheel.rotation.z=Math.sin(t*1.7)*.06;
 const F={dad:{eye:'open',mouth:'smile'},mom:{eye:'open',mouth:'smile'},boy:{eye:'open',mouth:'smile'},girl:{eye:'open',mouth:'smile'}};
 const PO={dad:DRIVE,mom:LAP,boy:LAP,girl:LAP},H={dad:[0,0,0],mom:[0,0,0],boy:[0,0,0],girl:[0,0,0]};inPhone.visible=false;
 if(id==='ask'){H.mom=[0,-.32,.08];H.boy=[0,.15,0];H.girl=[0,.1,-.05];F.boy.eye=F.girl.eye='open'}
 if(id==='want'){const a=back(u/.3);PO.boy=mix(LAP,UP,u<1.1?a:Math.max(0,1-(u-1.1)/.3));PO.girl=mix(LAP,UP,back((u-1.0)/.3));F.boy.eye=F.girl.eye='happy';F.boy.mouth=u<1?'big':'smile';H.girl=[0,0,.08*Math.sin(u*9)*(u>1)];H.boy=[0,.25*(u>1),.06*Math.sin(u*9)]}
 if(id==='dad'){const k=eio(u/.4);F.dad={eye:'down',mouth:'wavy',brow:1,sweat:.2+.5*(u%1.2)};H.dad=[.12*k,.12*Math.sin(u*1.2),-.06*k];F.mom={eye:'wide',mouth:'flat'};H.mom=[0,-.35*k,0];F.boy.mouth=F.girl.mouth='flat'}
 if(id==='eh'){const k=back(u/.22);for(const w of ['boy','girl']){F[w]={eye:'wide',mouth:'shout',brow:1};PO[w]=mix(LAP,FISTS,k);H[w]=[-.12*k,0,.05*Math.sin(u*30)]}}
 if(id==='sorry'){const k=eio(u/.5);F.dad={eye:u<1.3?'closed':'sad',mouth:'sad',brow:1,sweat:.3+.5*(u%1.1)};H.dad=[.3*k*(u<1.5?1:Math.max(.35,1-(u-1.5))),.25*eio((u-1.4)/.5),.08*Math.sin(u*2)];PO.dad=[DRIVE[0],SORRY[1]];
  for(const w of ['boy','girl']){F[w]={eye:'sad',mouth:'sad',brow:1};H[w]=[.12,0,w==='boy'?.12:-.12]}F.mom={eye:'open',mouth:'flat',brow:.4};H.mom=[0,-.45*k,0]}
 if(id==='wait'){const k=eout(u/.4);PO.mom=mix(LAP,PHONE,k);inPhone.visible=u>.12;F.mom={eye:u>.75?'down':'open',mouth:'smile',brow:.25};H.mom=[.16*eio((u-.6)/.3),0,.05];F.dad={eye:'open',mouth:'flat',brow:.6};H.dad=[0,.35,0];F.boy={eye:'open',mouth:'flat',brow:.4};F.girl={eye:'open',mouth:'flat',brow:.4};H.boy=[0,.3,0]}
 if(id==='yay'){const k=back(u/.25);for(const w of ['boy','girl']){F[w]={eye:'happy',mouth:'big'};PO[w]=mix(LAP,UP,k);H[w]=[-.08,0,.09*Math.sin(u*12+(w==='boy'?1:0))]}F.dad={eye:'happy',mouth:'big'};F.mom={eye:'happy',mouth:'smile'};H.dad=[0,0,.05*Math.sin(u*9)];H.mom=[0,-.1,-.05*Math.sin(u*9)];inPhone.visible=true;PO.mom=PHONE}
 let k=0;for(const w in I){const f=F[w];f.talk=env(s,w,u);if(f.eye==='open')f.blink=blink(t,k++);I[w].face(f);I[w].pose(PO[w]);I[w].head.rotation.set(...H[w]);const tk=f.talk*.02;I[w].up.position.y=tk+.012*Math.sin(t*3+k)+(id==='yay'&&(w==='boy'||w==='girl')?.07*Math.abs(Math.sin(u*9)):0)}
 const q=eio(u/s.len);
 if(id==='ask')cm(V(0,1.35,6.0),V(0,1.32,5.6),V(0,.92,0),V(0,.95,0),32,q);
 if(id==='want')cm(V(0,1.45,3.9),V(0,1.45,3.6),V(0,1.16,-1.1),V(0,1.16,-1.1),32,q);
 if(id==='dad')cm(V(-.35,1.05,3.0),V(-.4,1.05,2.75),V(-.5,.83,0),V(-.52,.83,0),32,q);
 if(id==='eh')cm(V(0,1.45,3.9),V(0,1.45,3.2),V(0,1.16,-1.1),V(0,1.2,-1.1),32,eout(u/.4));
 if(id==='sorry')cm(V(-.05,1.3,5.8),V(-.14,1.25,5.0),V(0,.98,0),V(-.12,.95,0),32,q);
 if(id==='wait')cm(V(.4,1.05,3.0),V(.42,1.05,2.8),V(.5,.76,0),V(.5,.74,0),32,q);
 if(id==='yay')cm(V(0,1.35,5.4),V(0,1.32,5.9),V(0,1.0,0),V(0,.98,0),32,q);
}
const WHICH={drive:'road',ask:'cabin',want:'cabin',dash:'dash',dad:'cabin',growl:'road',eh:'cabin',sorry:'cabin',wait:'cabin',phone:'ph',yay:'cabin',arrive:'lot',eat:'din',window:'lot',b2b:'lot',brand:'lot'};
const SHOTS={};for(const k in WHICH)SHOTS[k]=[V(0,1,5),V(0,1,0),V(0,1,5),V(0,1,0),'day',32];
function update(id,u,t,s){
 for(const k in SETS)SETS[k].visible=k===WHICH[id];
 sun.intensity=1.75;hemi.intensity=.95;scene.environmentIntensity=.5;scene.fog.near=16;scene.fog.far=46;scene.fog.color.setHex(0xd8eef8);const L={};const q=eio(u/s.len);
 gauge.style.opacity=note.style.opacity=b2b.style.opacity=brand.style.opacity=wh.style.opacity=0;
 if(WHICH[id]==='cabin')interior(id,s,u,t);
 if(id==='drive'){roll(t);car1.g.position.y=.012*Math.abs(Math.sin(t*8));car1.body.rotation.z=.008*Math.sin(t*5);car1.wheels.forEach(w=>w.rotation.x=t*20);car1.face('normal',0,.3*Math.sin(t*2));
  car1.fam.forEach((h,i)=>{h.face({eye:i>1?'happy':'open',mouth:i===3&&u>.9?'big':'smile',talk:i===3?env(s,'girl',u):0});h.head.rotation.z=.05*Math.sin(t*4+i)});
  cm(V(3.4,2.2,9.6),V(2.0,1.7,7.0),V(.2,.95,0),V(.3,.9,0),34,q)}
 if(id==='dash'){drawDash(u);cm(V(.1,1.15,7.6),V(0,1.05,6.5),V(0,.68,0),V(0,.7,0),32,eout(u/1.4))}
 if(id==='growl'){roll(t,2.2);const g=Math.sin(Math.PI*clamp((u-.3)/1.2));car1.g.position.y=0;car1.body.rotation.z=.012*Math.sin(u*50)*g;car1.body.scale.set(1+.03*g*Math.sin(u*22),1-.05*eout(u/.3)-.02*g*Math.sin(u*22),1);car1.wheels.forEach(w=>w.rotation.x=t*5);car1.face('sad');
  car1.fam.forEach((h,i)=>{h.face({eye:'wide',mouth:'flat'});h.head.rotation.z=0});
  cm(V(.6,1.05,8.2),V(.42,1.0,7.4),V(.35,.85,1),V(.35,.85,1),32,q);L.g=['ぐぅぅ〜','',V(.55,1.78,.3),clamp((u-.3)/.1),0,back((u-.3)/.3)*(1+.03*Math.sin(u*30)),true]}
 else{car1.body.scale.set(1,1,1)}
 if(id==='phone'){const found=s.lines[1].at-.1;drawPhone(u,found);const tp=u>.3&&u<1.3?Math.max(0,Math.sin((u-.35)*TAU/.17)):0;const aw=eio((u-1.4)/.4);thumb.position.set(.16*aw-.02*tp,-.22*aw+.02*tp,-.05*tp);phG.rotation.set(-.12,.1*Math.sin(u*.9),.03*Math.sin(u*1.2)-.03);const z=eout((u-found)/.5);cm(V(0,-.2,5.6),V(0,-.25,5.0),V(0,-.4,0),V(0,-.41,0),32,z)}
 if(WHICH[id]==='lot'){
  extra.visible=id==='b2b'||id==='brand';win.forEach(h=>h.g.visible=id!=='arrive');dadS.g.visible=id==='arrive'&&u>=1.35;
  const plugged=id!=='arrive'||u>=1.75;plugG.visible=cab1.visible=id!=='arrive'||u>=1.35;car2.ring.visible=plugged;car2.led.emissiveIntensity=1.2+.8*Math.sin(t*5);car2.g.rotation.y=0;car2.g.position.set(0,0,0);car2.body.scale.set(1,1,1);cab1.position.set(0,0,0);
  if(id==='arrive'){
   if(u<1.35){const k=eout(u/1.2);car2.g.position.z=lerp(5.2,0,k);car2.wheels.forEach(w=>w.rotation.x=-(1-k)*14);car2.face('sad');cm(V(2.4,2.5,12.2),V(2.1,2.2,11.5),V(.3,1.5,-1),V(.3,1.45,-1),32,k)}
   else{const v=u-1.35,k=eout(v/.4);plugG.position.set(lerp(1.02,.855,k),.7,.62);dadS.pose([[.62,-.08,.1],[.2,.1,.4]]);dadS.head.rotation.set(.16*(v<.8?1:0),v<.9?0:.75*eio((v-.9)/.4),0);
    dadS.face({eye:v>.6?'happy':'open',mouth:'smile',talk:env(s,'dad',u)});const j=v-.4;car2.face(j>0?(j<.5?'normal':'happy'):'sad',j>0?.25+.35*Math.abs(Math.sin(j*8)):0);car2.body.scale.y=1+.035*Math.sin(j*14)*Math.exp(-Math.max(0,j)*3)*(j>0);
    cm(V(2.3,1.7,8.2),V(2.1,1.6,7.5),V(.5,.82,.3),V(.54,.82,.3),32,eio(v/3.5))}}
  if(id==='window'){plugG.position.set(.855,.7,.62);const m=Math.abs(Math.sin(u*7));car2.face('happy',.25+.5*m);car2.body.scale.set(1+.012*m,1-.02*m,1);const k=eio((u-.5)/2.6),v=Math.round(lerp(12,32,k));gauge.style.opacity=clamp((u-.15)/.25);note.style.opacity=clamp((u-.15)/.25);el('gv').textContent=v+'%';el('gb').style.width=v+'%';
   win.forEach((h,i)=>{h.face({eye:'happy',mouth:'big',talk:h.who==='boy'?env(s,'boy',u):.2});h.pose(h.who==='boy'||h.who==='girl'?[[.3,.1,.6],[2.5,.35,.3+.5*Math.sin(u*9+i)]]:LAP);h.head.rotation.set(.1,0,.06*Math.sin(u*4+i))});
   L.m=['もぐもぐ','',V(-.62,1.13,1.3),clamp((u-.4)/.1),0,back((u-.4)/.3)*(1+.04*Math.sin(u*14)),true];
   cm(V(.9,1.6,10.0),V(.7,1.5,9.3),V(.15,.82,-.5),V(.15,.82,-.5),32,q)}
  if(id==='b2b'||id==='brand'){plugG.position.set(.855,.7,.62);const uu=id==='brand'?u+6.4:u,m=Math.abs(Math.sin(uu*4));car2.face('happy',.2+.3*m);xc.forEach((c,i)=>c.face('happy',.2+.3*Math.abs(Math.sin(uu*4+i))));win.forEach((h,i)=>{h.face({eye:'happy',mouth:'smile'});h.pose(LAP);h.head.rotation.z=.05*Math.sin(uu*3+i)});
   cm(V(1.4,3.1,14.5),V(0,5.6,19),V(.1,1.1,-.5),V(0,1.5,-1.2),34,eio(uu/6.2));if(id==='b2b')b2b.style.opacity=clamp((u-.35)/.3)}
 }
 if(id==='eat'){for(const w in E){const e=env(s,w,u),eat=u>1.35;const f={eye:'happy',mouth:u<1.3?'smile':'smile',talk:e};let p=EAT0;E[w].head.rotation.set(0,0,.04*Math.sin(t*5+w.length));
   if(eat&&(w==='boy'||w==='girl')){f.mouth='big';const i=w==='boy'?1:0;p=EAT0.map((a,j)=>j===i?[1.35,-.05,1.55+.12*Math.sin(u*8)]:a)}
   if(!eat)E[w].head.rotation.x=.18*Math.sin(Math.PI*clamp((u-.2)/1.0));E[w].pose(p);E[w].face(f)}
  cut.forEach(c=>c.visible=u>1.35);steam.forEach(({m,i,x})=>{const p=(t*.7+i*.33)%1;m.position.set(x+.02*Math.sin(t*3+i),.16+.32*p,0);m.scale.setScalar(.6+p);m.material.opacity=.2*Math.sin(Math.PI*p)});
  car3.face('happy',.2+.4*Math.abs(Math.sin(t*6)));
  cm(V(0,2.25,7.4),V(0,2.15,6.7),V(0,1.4,0),V(0,1.4,0),32,q)}
 if(id==='brand'){brand.style.opacity=clamp(u/.4);const a=eout((u-.35)/.5),b=back((u-2.7)/.45),c=clamp((u-3.6)/.4);el('b1').style.opacity=clamp((u-.35)/.4);el('b1').style.transform=`translateY(${(1-a)*50}px)`;el('b2').style.opacity=clamp((u-2.7)/.2);el('b2').style.transform=`scale(${.85+.15*b})`;el('b3').style.opacity=c}
 if(id==='arrive'||id==='b2b')wh.style.opacity=.9*(1-clamp(u/.22));
 // 字幕: 話している人の色。「|」で前後に分ける
 let cap='',who='';for(const l of s.lines){const i=s.lines.filter(x=>x.cap).indexOf(l),nx=s.lines.filter(x=>x.cap)[i+1];if(!l.cap)continue;if(u>=l.at-.05&&u<(nx?nx.at-.05:s.len)&&(nx||u<l.at+l.dur+.6)){who=l.who;const ps=l.cap.split('|');cap=ps.length>1?(u<l.at+l.dur*.45?ps[0]:ps[1]):l.cap}}
 capE.textContent=cap;capE.style.color=CC[who]||'#fff';const n=[...cap].length;capE.style.fontSize=(n>13?58:68)+'px';capE.style.wordBreak='auto-phrase';capE.style.textWrap='balance';
 return L;
}
return {SHOTS,BG:{day:new THREE.Color(SKY)},update};
}
