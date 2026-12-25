// 「無言の対比」: 1秒で選挙結果を予測（Todorov et al. 2005）
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const W=1080,H=1920;
// 場面の切れ目（秒）。sfx.py も同じ値を timing.json から読む
const T=await (await fetch(new URL('timing.json',import.meta.url))).json();
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const eout=x=>1-Math.pow(1-clamp(x),3);
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const back=x=>{x=clamp(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene();const BLACK=new THREE.Color(0x050507),LIGHTS=['keyL','fill','rimO','rimI'];
const env=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;
const camera=new THREE.PerspectiveCamera(22,W/H,0.1,50);

// ---------- 顔。A = 角ばったあご・低く濃い眉・小さめの目、B = 丸い顔・大きな目・高く細い眉
const FACES={
 A:{x:-1,w:.75,h:1.06,d:.86,jaw:3.3,chin:.07,cheek:0,brow:.055,nose:.17,noseW:.085,eye:.105,eyeY:.05,open:.34,browY:.225,browR:.036,browTilt:-.012,browArc:.035,mouthW:.23,mouthY:-.52,smile:.012,lip:.028,neck:.47,sh:1.0},
 B:{x:1,w:.8,h:.94,d:.84,jaw:2.05,chin:-.02,cheek:.07,brow:0,nose:.1,noseW:.075,eye:.15,eyeY:-.03,open:.62,browY:.27,browR:.02,browTilt:.035,browArc:.055,mouthW:.14,mouthY:-.5,smile:.012,lip:.026,neck:.38,sh:.88},
};
const SKIN=0xe2ac88,HAIR=0x2a1c14;
const gau=(dx,dy,sx,sy)=>Math.exp(-(dx*dx)/(2*sx*sx)-(dy*dy)/(2*sy*sy));

// 単位球の点を頭の形に変える。off: 髪など外側にふくらませる量
function sculpt(p,f,off=0,feat=true){
 const n=p.y<0?f.jaw:2.4,R=Math.pow(Math.max(0,1-Math.pow(Math.abs(p.y),n)),1/n);
 const l=Math.hypot(p.x,p.z)||1,ux=p.x/l,uz=p.z/l;
 let x=ux*R*(f.w+off),y=p.y*(f.h+off),z=uz*R*(f.d+off);
 if(uz<0)z*=1.08;
 const low=smooth(0,1,-p.y);x*=1-.2*low;z*=1-(uz>0?.1:.35)*low;
 if(feat&&uz>0){const k=smooth(0,.35,uz),ax=Math.abs(x);
  z+=k*(f.nose*gau(x,y+.2,f.noseW,.1)+.55*f.nose*gau(x,y+.03,f.noseW*.6,.13)   // 鼻
   +f.nose*.25*gau(ax-.085,y+.23,.045,.045)
   -.075*gau(ax-.28,y-f.eyeY,.13,.09)                                         // 目のくぼみ
   +f.brow*gau(ax-.26,y-f.browY+.03,.2,.06)                                   // 眉の骨
   +f.cheek*gau(ax-.42,y+.33,.17,.17)+f.chin*gau(x,y+.86*f.h,.2,.13)
   +.045*gau(x,y-f.mouthY,.2,.1));
  x+=Math.sign(x)*k*f.cheek*.6*gau(ax-.55,y+.33,.2,.2);}
 return V(x,y,z)}
function sculptMesh(f,off,feat,m,edit){
 const g=new THREE.SphereGeometry(1,220,160);g.rotateY(Math.PI/2);const a=g.attributes.position,p=V(0,0,0);
 for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i);const q=edit?edit(p):sculpt(p,f,off,feat);a.setXYZ(i,q.x,q.y,q.z)}
 g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}

function bust(key){
 const f=FACES[key],mats=[];
 const mat=(c,o={})=>{const m=new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.55,envMap:env},o));mats.push(m);return m};
 const g=new THREE.Group();scene.add(g);
 const head=new THREE.Group();g.add(head);
 const add=(geo,m,p,par=head)=>{const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;if(p)o.position.copy(p);par.add(o);return o};
 const skin=mat(SKIN,{roughness:.5,sheen:.4,sheenRoughness:.5,sheenColor:new THREE.Color(0xff9a7a)});
 const face=sculptMesh(f,0,true,skin);head.add(face);
 const ray=new THREE.Raycaster();const front=(x,y)=>{ray.set(V(x,y,4),V(0,0,-1));const h=ray.intersectObject(face)[0];return h?h.point.z:0};
 // 髪: 頭より少し大きい形を作り、生えぎわより下は頭の内側に沈める
 const hm=mat(HAIR,{roughness:.42,clearcoat:.25,clearcoatRoughness:.5});
 head.add(sculptMesh(f,0,false,hm,p=>{
  const a=Math.atan2(p.x,p.z),aa=Math.abs(a);
  const line=lerp(.6,.02,smooth(.62,1.2,aa))-.55*smooth(1.75,2.4,aa)+(key==='A'?.05*Math.cos((a+.45)*3)*(aa<.8?1:0):.03*Math.cos(a*5)*(aa<.8?1:0));
  const inside=smooth(line-.05,line+.05,p.y);
  const strand=.007*Math.sin(a*46+p.y*7)+.005*Math.sin(a*23+2);
  const vol=(key==='A'?.075+.075*gau(a-.25,p.y-.8,.7,.25):.085)+strand;
  return sculpt(p,f,lerp(-.06,vol,inside),false)}));
 // 目
 const white=mat(0xf4f1ec,{roughness:.15,clearcoat:1}),iris=mat(0x3b2416,{roughness:.2,clearcoat:1}),pupil=mat(0x050505,{roughness:.1,clearcoat:1});
 const glint=new THREE.MeshBasicMaterial({color:0xffffff});
 const lids=[],irises=[];
 for(const s of [-1,1]){const e=new THREE.Group(),r=f.eye;const ex=s*.28;e.position.set(ex,f.eyeY,front(ex,f.eyeY)-r*.42);head.add(e);
  add(new THREE.SphereGeometry(r,40,28),white,null,e).castShadow=false;
  const ir=new THREE.Group();e.add(ir);irises.push(ir);
  const i1=add(new THREE.SphereGeometry(r*.66,32,24),iris,V(0,0,r*.52),ir);i1.scale.z=.8;
  const i2=add(new THREE.SphereGeometry(r*.36,24,16),pupil,V(0,0,r*.88),ir);i2.scale.z=.6;
  const gl=new THREE.Mesh(new THREE.SphereGeometry(r*.09,12,8),glint);gl.position.set(-r*.17,r*.2,r*1.08);ir.add(gl);ir.userData.gl=gl;
  const lid=add(new THREE.SphereGeometry(r*1.13,40,20,0,Math.PI*2,0,Math.PI/2),skin,null,e);lids.push(lid);
  const low=add(new THREE.SphereGeometry(r*1.1,40,20,0,Math.PI*2,0,Math.PI/2),skin,null,e);low.rotation.x=Math.PI+(key==='A'?.5:.72);
  // 眉
  const pts=[];for(let k=0;k<=8;k++){const u=k/8,x=s*lerp(.1,.45,u),y=f.browY+f.browTilt*(1-2*u)+f.browArc*Math.sin(Math.PI*u);pts.push(V(x,y,front(x,y)+f.browR*.25))}
  const b=add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,f.browR,10),hm);
  for(const end of [pts[0],pts[8]])add(new THREE.SphereGeometry(f.browR,12,10),hm,end);
  // 耳
  const ear=add(new THREE.SphereGeometry(.17,28,20),skin,V(s*(f.w*.985),-.06,-.06));ear.scale.set(.42,1.15,.75);ear.rotation.y=s*-.35;
 }
 // 口
 const lipM=mat(0xb56a58,{roughness:.45});const mp=[];for(let k=0;k<=10;k++){const u=k/10*2-1,x=u*f.mouthW,y=f.mouthY+f.smile*(2*u*u-1);mp.push(V(x,y,front(x,y)+.002))}
 const lip=(dy,r)=>{const q=mp.map((p,k)=>V(p.x,p.y+dy*(1-Math.pow(k/5-1,2)),p.z));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),30,r,10),lipM)};
 lip(f.lip*.8,f.lip*.8);lip(-f.lip,f.lip*.95);
 add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mp.map(p=>V(p.x*1.04,p.y,p.z+f.lip*.75))),30,.009,8),mat(0x4a1f18));
 // 首・肩（スーツは2人とも同じ。色で政党を連想させない）
 const suit=mat(0x23262f,{roughness:.8}),shirt=mat(0xe9e9ec,{roughness:.7}),tie=mat(0x6b6f7a,{roughness:.6});
 const nk=add(new THREE.CylinderGeometry(f.neck*.92,f.neck*1.08,.9,40),skin,V(0,-1.12*f.h,-.12),g);
 const body=new THREE.SphereGeometry(1,96,64);{const a=body.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  const R=Math.pow(Math.max(0,1-Math.pow(Math.abs(y),2.6)),1/2.6),l=Math.hypot(x,z)||1;a.setXYZ(i,x/l*R*1.24*f.sh,y*1.15,z/l*R*.56)}body.computeVertexNormals()}
 const by=-1.2*f.h-1.1;add(body,suit,V(0,by,-.1),g);
 const bz=(x,y)=>{ray.set(V(x,y,4),V(0,0,-1));const h=ray.intersectObject(g.children[2])[0];return h?h.point.z:.2};
 g.updateMatrixWorld(true);
 const top=by+1.02;
 const plate=(pl,m,lift)=>{const sh=new THREE.Shape(pl.map(p=>new THREE.Vector2(...p)));const ge=new THREE.ShapeGeometry(sh).toNonIndexed();let q=ge;
  for(let it=0;it<4;it++)q=subdiv(q);const a=q.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,bz(a.getX(i),a.getY(i))+lift);q.computeVertexNormals();const o=add(q,m,null,g);m.side=THREE.DoubleSide;return o};
 plate([[-.33,top],[.33,top],[0,top-1.05]],shirt,.012);
 plate([[-.075,top-.1],[.075,top-.1],[.1,top-.8],[0,top-.98],[-.1,top-.8]],tie,.03);
 for(const s of [-1,1]){plate([[s*.3,top+.03],[s*.52,top-.02],[s*.5,top-.42],[s*.02,top-1.1]],mat(0x2e323d,{roughness:.75}),.03);
  const c=add(new THREE.CapsuleGeometry(.075,.3,6,16),shirt,V(s*.2,top+.05,.36),g);c.rotation.z=s*-1.0;c.rotation.x=.25;c.scale.z=.6}
 const kn=add(new THREE.SphereGeometry(.08,20,16),tie,V(0,top-.05,.45),g);kn.scale.set(1,.95,.7);
 g.position.set(f.x,0,0);g.rotation.y=-f.x*.13;
 // 照明（1人ずつ別に点けられるようにスポットライトにする）
 const spot=(c,p,ang,sh)=>{const l=new THREE.SpotLight(c,0,0,ang,.5,0);l.position.copy(p);l.target.position.set(f.x,-.5,0);if(sh){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.normalBias=.035;l.shadow.radius=5;l.shadow.camera.near=2;l.shadow.camera.far=16}scene.add(l,l.target);return l};
 const keyL=spot(0xfff0e0,V(f.x*1+f.x*1.0,2.6,7),.19,true);
 const fill=spot(0xbcd0ff,V(f.x*.2,.3,8),.17,false);
 const rimO=spot(0x9db8ff,V(f.x*3.6,2.2,-3.6),.36,true),rimI=spot(0x9db8ff,V(f.x*-1.4,2.8,-3.6),.36,true);
 return {g,head,lids,irises,mats,f,keyL,fill,rimO,rimI};
}
function subdiv(ge){const a=ge.attributes.position,o=[];const p=[V(0,0,0),V(0,0,0),V(0,0,0)];for(let i=0;i<a.count;i+=3){p.forEach((v,k)=>v.fromBufferAttribute(a,i+k));const m=[0,1,2].map(k=>p[k].clone().add(p[(k+1)%3]).multiplyScalar(.5));for(const t of [[p[0],m[0],m[2]],[m[0],p[1],m[1]],[m[2],m[1],p[2]],[m[0],m[1],m[2]]])for(const v of t)o.push(v.x,v.y,v.z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o,3));return g}

const A=bust('A'),B=bust('B');
// 当選の光
const gc=document.createElement('canvas');gc.width=gc.height=256;{const x=gc.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,205,80,1)');r.addColorStop(.35,'rgba(255,180,40,.55)');r.addColorStop(.7,'rgba(255,150,20,.14)');r.addColorStop(1,'rgba(255,140,0,0)');x.fillStyle=r;x.fillRect(0,0,256,256)}
const glow=new THREE.Mesh(new THREE.PlaneGeometry(4.2,4.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
glow.position.set(-1.05,-.05,-1.6);scene.add(glow);
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.022,12,128),new THREE.MeshBasicMaterial({color:0xffd54a,transparent:true,opacity:0,toneMapped:false}));
ring.position.set(-1.06,.02,-1.2);scene.add(ring);

// 影のときに輪郭が見えるよう、1人ずつ後ろに青い光を置く
const cc=document.createElement('canvas');cc.width=cc.height=256;{const x=cc.getContext('2d'),r=x.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(70,110,220,1)');r.addColorStop(.5,'rgba(50,80,190,.4)');r.addColorStop(1,'rgba(30,50,150,0)');x.fillStyle=r;x.fillRect(0,0,256,256)}
const cool=[A,B].map(P=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.4,4.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cc),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.position.set(P.f.x*1.05,-.1,-1.8);scene.add(m);return m});

// ---------- 時間の進行
const show=(id,t,a,b,o={})=>{const e=$(id),i=a<=0?1:clamp((t-a)/.12),out=b>=T.total?1:1-clamp((t-b+.12)/.12);e.style.opacity=Math.min(i,out);
 const s=a<=0?1:lerp(o.from??.9,1,back((t-a)/.3));e.style.transform=(o.base||'')+` scale(${s})`};
function level(P,face,rim,gold){
 P.keyL.intensity=2.7*face;P.fill.intensity=.75*face;for(const m of P.mats)m.envMapIntensity=.32*face+.004;
 P.rimO.intensity=lerp(15,13,gold)*rim;P.rimI.intensity=lerp(12,13,gold)*rim;
 for(const l of [P.rimO,P.rimI])l.color.set(0x9db8ff).lerp(new THREE.Color(0xffb62e),gold)}
// 参加者40人と、投票用紙
for(let i=0;i<40;i++)$('crowd').insertAdjacentHTML('beforeend',`<svg viewBox="0 0 44 52" style="left:${70+(i%20)*47.3}px;top:${1440+Math.floor(i/20)*66}px"><circle cx="22" cy="14" r="12" fill="#fff"/><path d="M2 52c0-16 9-23 20-23s20 7 20 23z" fill="#fff"/></svg>`);
for(let i=0;i<14;i++)$('votes').appendChild(document.createElement('i'));
const cut=(t,a,b)=>t>=a&&t<b?Math.min(1,(t-a)/.15,(b-t)/.12):0;
window.renderAt=t=>{
 // 顔の明るさ: 最初と「選んだ？」は影だけ、T.on〜T.off のちょうど1秒だけ見える
 const hid=t>=T.ask+2&&t<T.expect; // 参加者に見せたのも1秒だけ
 const lit=hid?0:t>=T.on&&t<T.off?1:t>=T.real?eout((t-T.real)/.45):0;
 const win=eout((t-T.num)/.35);
 const fade=1-smooth(T.total-.3,T.total-.2,t),off=t<T.num||(t>=T.mean&&t<T.end)?1:0; // off: Bの明かりは当選の瞬間にパッと消す
  // 最後は影に戻り、頭につながる（ループ）
 level(A,lit*lerp(1,1.12,win)*fade,1,win*fade);
 level(B,lit*off*fade,lerp(1,.45,win*fade),0);
 glow.material.opacity=.85*win*fade*(.93+.07*Math.sin(t*5));ring.material.opacity=win*fade;ring.scale.setScalar(lerp(.7,1,back((t-T.num)/.45)));
 const dark=1-lit*fade;cool[0].material.opacity=lerp(.22,.6,dark)*(1-win*fade);cool[1].material.opacity=lerp(.22,.6,dark)*lerp(1,.35,win*fade);
 const w=2*Math.PI*Math.round(T.total/16)/T.total;
 for(const [P,s] of [[A,0],[B,2.1]]){
  P.head.rotation.set(.018*Math.sin(3*w*t+s),.045*Math.sin(2*w*t+s),.012*Math.sin(2*w*t+s+1));
  P.g.position.y=.012*Math.sin(4*w*t+s);
  const bl=[T.real+.9+s*.35,T.ask+1+s*.3,T.mean+1+s*.2,T.end+1.1+s*.2].reduce((m,b)=>Math.max(m,1-Math.abs(clamp((t-b)/.09,-1,1))),0);
  for(const l of P.lids)l.rotation.x=lerp(-P.f.open,.55,bl);
  for(const i of P.irises)i.userData.gl.visible=lit*fade*(P===B?off:1)>.3;
 }
 const push=smooth(T.then,T.num,t)*fade;
 camera.position.set(0,-.04,lerp(18.2,17.6,push));camera.lookAt(0,-.04,0);camera.updateProjectionMatrix();
 show('q1',t,0,T.off);show('q2',t,0,T.off);
 $('timer').style.opacity=t>=T.on&&t<T.off?1:0;$('timer').firstElementChild.style.transform=`scaleX(${1-clamp(t-T.on)})`;
 show('pick',t,T.off+.08,T.real);show('la',t,T.off+.2,T.real,{from:.5});show('lb',t,T.off+.32,T.real,{from:.5});
 for(const [id,x] of [['ha',285],['hb',795]]){const on=t<T.on||(t>=T.off&&t<T.real)||hid||t>T.total-.2;$(id).style.opacity=on?(t>T.total-.2?clamp((t-T.total+.2)/.17):1):0;$(id).style.transform='none'}
 show('real',t,T.real,T.photo);show('photo',t,T.photo,T.ask);show('ask',t,T.ask,T.expect);
 // 実験と同じ「白黒の顔写真」に見せる
 const ph=clamp((t-T.photo)/.25)*(1-clamp((t-T.then+.05)/.2));renderer.domElement.style.filter=ph>0?`grayscale(${ph})`:'none';
 for(const [id,rot] of [['fa',-1.2],['fb',1.2]]){$(id).style.opacity=ph;$(id).style.transform=`rotate(${rot}deg) scale(${lerp(1.12,1,back((t-T.photo)/.35))})`}
 $('crowd').style.opacity=cut(t,T.ask,T.expect);[...$('crowd').children].forEach((e,k)=>{e.style.opacity=clamp((t-T.ask-.025*k)/.1);e.style.transform=`translateY(${-9*Math.max(0,Math.sin((t*5)-k*.9))}px)`});
 show('ex1',t,T.expect,T.half);show('ex2',t,T.half,T.then);
 show('then',t,T.then,T.win);show('tag',t,T.then+.7,T.mean,{from:.6,base:'translate(-50%,0)'});
 show('res1',t,T.win,T.mean);show('res2',t,T.num,T.mean,{from:.6});show('res3',t,T.num+1.1,T.mean);
 $('num').textContent=Math.round(68*eout((t-T.num)/.7));
 // 予想の場面では50%まで、結果の場面で68%まで伸びる
 if(t<T.win){show('bar',t,T.half+.2,T.then);$('bar').firstElementChild.style.width=50*eout((t-T.half-.3)/.8)+'%'}
 else{show('bar',t,T.win+.2,T.mean);$('bar').firstElementChild.style.width=68*eout((t-T.num)/.8)+'%'}
 show('mean',t,T.mean,T.caveat);$('votes').style.opacity=cut(t,T.mean,T.caveat);
 [...$('votes').children].forEach((e,k)=>{const u=((t-T.mean)*.62+k/14)%1,x0=120+((k*367)%840);e.style.left=lerp(x0,262,u*u)+'px';e.style.top=lerp(1640,1190,eout(u))+'px';e.style.opacity=clamp(u/.12)*clamp((1-u)/.25);e.style.transform=`rotate(${(k%5-2)*9*(1-u)}deg) scale(${lerp(1,.55,u)})`});
 show('cv1',t,T.caveat,T.end);show('cv2',t,T.caveat+.5,T.end);
 show('end1',t,T.end,T.total-.2);show('end2',t,T.end+.15,T.total-.2);
 const c=T.caps.find(c=>t>=c[0]&&t<c[1]);$('cap').textContent=c?c[2]:'';
 // 1人ずつ、その人の照明だけで描いて重ねる（隣の人に光がもれないように）
 const saved=[A,B].map(P=>LIGHTS.map(k=>P[k].intensity));
 [A,B].forEach((P,i)=>{const Q=i?A:B;P.g.visible=true;Q.g.visible=false;LIGHTS.forEach((k,j)=>{P[k].intensity=saved[i][j];Q[k].intensity=0});
  glow.visible=ring.visible=!i;cool.forEach(c=>c.visible=!i);scene.background=i?null:BLACK;renderer.autoClear=!i;renderer.render(scene,camera)});
};
window.TOTAL=T.total;
await Promise.all([700,800,900].map(w=>document.fonts.load(w+' 40px JP','あ')));
window.renderAt(0);window.READY=true;
