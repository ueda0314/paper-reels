// Gneezy & Rustichini (2000) を「もしも」型で見せる版。ローポリの町と、週ごとに増える遅刻の人数
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export default function(K){
const {THREE,scene,V,clamp,eio,eout,back,lerp,wpos,sun,hemi}=K;
scene.fog.near=17;scene.fog.far=44;
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.camera.updateProjectionMatrix();
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};

// ---------- low-poly helpers: 色を頂点に焼いて1つのメッシュにまとめる
const LP=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85});
const E=(x=0,y=0,z=0)=>new THREE.Euler(x,y,z);
function bake(parts,parent,jit=0){
 const gs=parts.map(([geo,c,p=V(0,0,0),r=E(),s=V(1,1,1)])=>{
  let g=geo.index?geo.toNonIndexed():geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromEuler(r),s));
  g.deleteAttribute('uv');g.computeVertexNormals();
  const n=g.attributes.position.count,a=new Float32Array(n*3),b=new THREE.Color(c),q=new THREE.Color();
  for(let i=0;i<n;i+=3){q.copy(b);if(jit)q.multiplyScalar(1-jit/2+jit*rnd());for(let k=0;k<3;k++)a.set([q.r,q.g,q.b],(i+k)*3)}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));return g});
 const m=new THREE.Mesh(mergeGeometries(gs),LP);m.castShadow=m.receiveShadow=true;(parent||scene).add(m);return m}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=6)=>new THREE.CylinderGeometry(a,b,h,n),ico=(r,d=0)=>new THREE.IcosahedronGeometry(r,d),cone=(r,h,n=6)=>new THREE.ConeGeometry(r,h,n);
function roofGeo(w,h,d){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}
function textPlane(w,h,draw,o={}){const cv=document.createElement('canvas');cv.width=Math.round(w*400);cv.height=Math.round(h*400);const cx=cv.getContext('2d');cx.textAlign='center';cx.textBaseline='middle';draw(cx,cv.width,cv.height);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.8,...o}))}
const font=(cx,px)=>{cx.font=`900 ${px}px "JP", sans-serif`};


// ---------- people (+z を向く)
function lp({shirt,pants=0x3b4260,hair=0x33241c,skin=0xf6cfa8,kid=false,long=false,bag=null,skirt=false,apron=false}){
 const g=new THREE.Group();const P={g};
 const up=new THREE.Group();g.add(up);P.up=up;
 const parts=[[cyl(.15,skirt?.3:.21,.52,6),shirt,V(0,.7,0)],
  [ico(.23,1),skin,V(0,1.2,0)],[ico(.245,1),hair,V(0,1.27,-.055),E(.2,0,0),V(1,.86,.95)],
  [box(.04,.065,.03),0x1c1c28,V(-.08,1.19,.212)],[box(.04,.065,.03),0x1c1c28,V(.08,1.19,.212)],
  [box(.05,.03,.02),0xf29a8a,V(-.135,1.12,.185)],[box(.05,.03,.02),0xf29a8a,V(.135,1.12,.185)]];
 if(long)parts.push([box(.38,.42,.14),hair,V(0,1.07,-.16)]);
 if(apron)parts.push([box(.28,.4,.03),0xfff4d6,V(0,.66,.18),E(-.1,0,0)]);
 if(bag!=null)parts.push([box(.32,.36,.18),bag,V(0,.75,-.24)]);
 bake(parts,up);
 P.legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(.095*s,.46,0);g.add(l);bake([[box(.13,.42,.14),pants,V(0,-.2,0)],[box(.14,.09,.23),0x2a2a35,V(0,-.415,.04)]],l);return l});
 P.arms=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(.215*s,.9,0);up.add(l);bake([[box(.1,.38,.12),shirt,V(0,-.17,0)],[box(.1,.11,.12),skin,V(0,-.41,0)]],l);return l});
 if(kid)g.scale.setScalar(.66);
 P.rest=()=>{P.legs.forEach(l=>l.rotation.x=0);P.arms.forEach((a,i)=>a.rotation.set(0,0,i?.12:-.12));up.rotation.set(0,0,0);up.position.y=0;g.position.y=0};
 P.walk=(ph,a=.6,lean=0)=>{const s=Math.sin(ph);P.legs[0].rotation.x=s*a;P.legs[1].rotation.x=-s*a;P.arms[0].rotation.set(-s*a*1.2,0,-.12);P.arms[1].rotation.set(s*a*1.2,0,.12);up.rotation.x=lean;g.position.y=Math.abs(Math.cos(ph))*.09*a};
 P.rest();return P}
const headTop=(P,dy=.62)=>wpos(P.g).add(V(0,(1.2+dy)*P.g.scale.y,0));

// ---------- town
const town=new THREE.Group();scene.add(town);
{const g=new THREE.PlaneGeometry(60,44,60,44);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const flat=Math.abs(x)<8&&z>-5?0:1;const d=Math.max(0,-z-7);
  p.setY(i,.012+(flat?rnd()*.12+Math.min(2.4,d*.3)*(0.6+.5*Math.sin(x*.45)+rnd()*.35):0))}
 bake([[g,0x8fcb6b]],town,.14)}
const PATH=0xf1dcae;
bake([[box(4.6,.03,4.4),PATH,V(0,.02,2.0)],[box(26,.03,1.5),0x6d7482,V(0,.024,5.0)],
 ...[...Array(13)].map((_,i)=>[box(.8,.01,.09),0xffffff,V(-9+i*1.5,.045,5.0)])],town,.05);
// day-care
const HZ=-1.7;
bake([[box(3.7,1.7,1.9),0xfff0cc,V(0,.85,HZ)],[roofGeo(4.2,1.25,2.4),0xef6f53,V(0,1.7,HZ)],
 [box(.75,1.1,.08),0x9a5b34,V(0,.55,HZ+.97)],[box(.06,.1,.05),0xffd166,V(.24,.55,HZ+1.02)],
 ...[-1.2,1.2].flatMap(x=>[[box(.85,.72,.05),0xffffff,V(x,.95,HZ+.96)],[box(.34,.6,.04),0x8fd3f4,V(x-.19,.95,HZ+.985)],[box(.34,.6,.04),0x8fd3f4,V(x+.19,.95,HZ+.985)]]),
 [box(1.2,.07,.6),0x4fb0a5,V(0,1.3,HZ+1.2)],[box(3.8,.12,2),0xd9b98a,V(0,.06,HZ)]],town);
const nameP=textPlane(1.5,.3,(c,w,h)=>{c.fillStyle='#2f7f78';c.fillRect(0,0,w,h);font(c,h*.66);c.fillStyle='#fff';c.fillText('ほいくえん',w/2,h*.5)});nameP.position.set(0,1.53,HZ+.965);town.add(nameP);
// clock
const clk=new THREE.Group();clk.position.set(0,2.22,HZ+1.22);town.add(clk);
bake([[cyl(.4,.4,.08,12),0x3b4260,V(0,0,0),E(Math.PI/2)],[cyl(.34,.34,.1,12),0xffffff,V(0,0,.01),E(Math.PI/2)],...[...Array(12)].map((_,i)=>{const a=i/12*Math.PI*2;return [box(.03,i%3?.05:.09,.02),0x3b4260,V(Math.sin(a)*.27,Math.cos(a)*.27,.07),E(0,0,-a)]})],clk);
const hourH=new THREE.Group(),minH=new THREE.Group();clk.add(hourH,minH);
bake([[box(.055,.19,.02),0x1c1c28,V(0,.08,.085)]],hourH);bake([[box(.04,.28,.02),0xe63946,V(0,.12,.1)]],minH);
function setClock(m){minH.rotation.z=-(m/60)*Math.PI*2;hourH.rotation.z=-((4+m/60)/12)*Math.PI*2}
// trees, houses, fence, toys
const tree=(x,z,s=1,c=0x4fa35a)=>[[cyl(.09*s,.13*s,.6*s,5),0x8a5a3a,V(x,.3*s,z)],[cone(.62*s,.9*s,6),c,V(x,.95*s,z),E(0,rnd()*3)],[cone(.5*s,.8*s,6),c,V(x,1.4*s,z),E(0,rnd()*3)],[cone(.34*s,.65*s,6),c,V(x,1.85*s,z),E(0,rnd()*3)]];
const hs=(x,z,w,c,r)=>[[box(w,1.3,1.5),c,V(x,.65,z)],[roofGeo(w+.35,.8,1.9),r,V(x,1.3,z)],[box(.35,.7,.05),0x7a4a2e,V(x-.25,.35,z+.77)],[box(.4,.4,.05),0x8fd3f4,V(x+.35,.8,z+.77)]];
bake([...tree(-2.75,-1.6,1.1),...tree(2.75,-1.9,1.25,0x5cb567),...tree(-3.3,.6,.8,0x6bbf59),...tree(3.4,.7,.95),...tree(-4.3,-3.4,1.4),...tree(4.6,-3.8,1.5,0x5cb567),...tree(-1.5,-4.2,1.3,0x3f9152),...tree(1.6,-4.5,1.5),
 ...hs(-4.9,-.6,1.7,0xf7d9c4,0x5b7fb5),...hs(5.0,-.7,1.8,0xdcecf7,0xd98f3f),...hs(-6.6,-3,1.9,0xe9e2f5,0xb35c74),...hs(6.8,-3.2,1.9,0xfbe7a8,0x4c9a8d)],town,.08);
const fence=[];for(const sx of [-1,1]){for(let i=0;i<10;i++)fence.push([box(.09,.42,.05),0xffffff,V(sx*2.45,.21,-.4+i*.45)]);fence.push([box(.04,.06,4.2),0xffffff,V(sx*2.45,.3,1.6)])}
bake([...fence,[box(.34,.34,.34),0x2a9d8f,V(-1.95,.17,-.25),E(0,.3)],[box(.27,.27,.27),0xffc300,V(-1.93,.47,-.25),E(0,.8)],[ico(.17,1),0xe63946,V(-1.5,.17,-.05)]],town);
const clouds=new THREE.Group();town.add(clouds);
for(const [x,y,z,s] of [[-4.5,6.2,-9,1],[4.2,7.0,-10,1.25],[0.4,8.6,-12,.9]])bake([[ico(.8*s),0xffffff,V(x,y,z)],[ico(.6*s),0xffffff,V(x+.85*s,y-.1,z)],[ico(.55*s),0xffffff,V(x-.85*s,y-.12,z)]],clouds).castShadow=false;
// car (ミニカー)
const car=new THREE.Group();town.add(car);
bake([[box(1.3,.34,.66),0x3d8bd4,V(0,.34,0)],[box(.75,.3,.58),0xbfe3f7,V(.05,.65,0)],...[-.4,.4].flatMap(x=>[-.32,.32].map(z=>[cyl(.15,.15,.1,8),0x23232c,V(x,.16,z),E(Math.PI/2)]))],car);

// ---------- 罰金の看板
const sign=new THREE.Group();scene.add(sign);
bake([[box(.1,1.0,.1),0x8a5a3a,V(-.55,.5,0)],[box(.1,1.0,.1),0x8a5a3a,V(.55,.5,0)],[box(1.75,1.12,.1),0xffffff,V(0,1.3,0)],[box(1.62,.99,.11),0xffd23f,V(0,1.3,.01)]],sign);
const signT=textPlane(1.6,.97,(c,w,h)=>{c.fillStyle='#c1121f';font(c,h*.58);c.fillText('罰金',w/2,h*.36);c.fillStyle='#222';font(c,h*.2);c.fillText('10シェケル',w/2,h*.82)});signT.position.set(0,1.3,.075);sign.add(signT);

// ---------- 人
const tchr=lp({shirt:0xf08a5d,hair:0x4a2f22,apron:true,long:true});scene.add(tchr.g);
const kid=lp({shirt:0xffc93c,pants:0x4b86b4,hair:0x2b2018,kid:true,bag:0x2a9d8f});scene.add(kid.g);
const COL=[0x457b9d,0xd1495b,0x2a9d8f,0x8e6bbf,0xe08e45,0x5c946e,0x3f5e9a,0xc95d8a];
const HAIR=[0x2a1d17,0x4a2f22,0x6b4226,0x1d1d26,0x8a5a3a];const SK=[0xf6cfa8,0xeebd93,0xd9a27a,0xf9dcc0];
const crowd=[];
for(let i=0;i<21;i++){const P=lp({shirt:COL[i%8],pants:i%3?0x3b4260:0x5a4636,hair:HAIR[(i*3)%5],skin:SK[(i*7)%4],long:i%2===1,skirt:i%4===1});
 const r=Math.floor(i/5),o=[2,1,3,0,4][i%5];
 P.home=V((o-2)*.86+(r%2?.2:-.2)*.7,0,.35+r*.8);P.ry=(rnd()-.5)*.7;scene.add(P.g);
 const c=new THREE.Group();c.position.set(0,-.5,.09);P.arms[1].add(c);bake([[cyl(.12,.12,.04,10),0xffc300,V(0,0,0),E(Math.PI/2)]],c);P.coin=c;crowd.push(P)}
// n人が立つ。from から先は u0 以降に右の道から歩いてくる
function setCrowd(n,from,u,t,coin,o={}){
 crowd.forEach((P,i)=>{P.g.visible=i<n;if(i>=n)return;P.rest();P.coin.visible=coin;
  const h=P.home;let k=1;
  if(i>=from)k=clamp((u-(o.u0??.1)-(i-from)*(o.gap??.09))/(o.d??.6));
  const e=eout(k);const side=i%2?1:-1;
  if(k<1){P.g.visible=k>0;P.g.position.set(lerp(h.x+side*3.4,h.x,e),0,lerp(h.z+1.2,h.z,e));P.walk(t*13+i,.7);P.g.rotation.y=-side*Math.PI/2*(1-e*e)+P.ry*e}
  else{P.g.position.copy(h);P.g.rotation.y=P.ry+Math.sin(t*.9+i)*.12;P.up.rotation.z=Math.sin(t*1.7+i*1.3)*.03;
   if(coin)P.arms[1].rotation.set(-2.5+Math.sin(t*2.2+i)*.12,0,.15)}})}

// ---------- 10の保育園（本当の実験）
const ten=new THREE.Group();scene.add(ten);const mini=[];const FINED=[0,2,3,5,7,8];
{const g=new THREE.PlaneGeometry(40,40,40,40);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.01);bake([[g,0x8fcb6b]],ten,.12)}
for(let i=0;i<10;i++){const col=i%2,r=Math.floor(i/2),g=new THREE.Group();g.position.set((col-.5)*2.3,0,(r-2)*1.55);ten.add(g);const f=FINED.includes(i);
 bake([[box(1.05,.55,.62),0xfff0cc,V(0,.28,0)],[roofGeo(1.25,.42,.8),f?0xef6f53:0x8d99ae,V(0,.55,0)],[box(.22,.34,.03),0x9a5b34,V(0,.17,.32)],[box(.2,.18,.03),0x8fd3f4,V(-.33,.32,.32)],[box(.2,.18,.03),0x8fd3f4,V(.33,.32,.32)]],g);
 const s=new THREE.Group();s.position.set(0,.95,.1);g.add(s);if(f){bake([[box(.62,.34,.05),0xffd23f,V(0,.17,0)],[box(.05,.3,.05),0x8a5a3a,V(0,-.1,-.02)]],s);
  const tp=textPlane(.6,.32,(c,w,h)=>{c.fillStyle='#c1121f';font(c,h*.78);c.fillText('罰金',w/2,h*.5)});tp.position.set(0,.17,.03);s.add(tp)}
 mini.push({g,s,f})}
bake([...tree(-3.1,-2,.8),...tree(3.0,-1,.9,0x5cb567),...tree(-3.0,1.6,.75),...tree(3.1,2.4,.8),...tree(-2.6,-4.6,1.1),...tree(.3,-5.2,1.2,0x3f9152),...tree(2.8,-4.8,1.1)],ten,.08);

// ---------- ハート → 値札
const wy=new THREE.Group();scene.add(wy);
const hs2=new THREE.Shape();[[0,-.55],[-.6,.08],[-.55,.38],[-.3,.52],[0,.28],[.3,.52],[.55,.38],[.6,.08]].forEach(([x,y],i)=>i?hs2.lineTo(x,y):hs2.moveTo(x,y));
const heart=new THREE.Group();wy.add(heart);const hg=new THREE.ExtrudeGeometry(hs2,{depth:.2,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:1});hg.center();bake([[hg,0xff5d73]],heart,.12);
const tag=new THREE.Group();wy.add(tag);const ts=new THREE.Shape();[[-.75,-.42],[.4,-.42],[.8,0],[.4,.42],[-.75,.42]].forEach(([x,y],i)=>i?ts.lineTo(x,y):ts.moveTo(x,y));
bake([[new THREE.ExtrudeGeometry(ts,{depth:.1,bevelEnabled:false}),0xffc93c],[cyl(.08,.08,.13,8),0x6b4a10,V(.5,0,.05),E(Math.PI/2)]],tag);
const tagT=textPlane(1.0,.7,(c,w,h)=>{c.fillStyle='#5a3a00';font(c,h*.5);c.fillText('約3',w*.5,h*.34);font(c,h*.3);c.fillText('ドル',w*.5,h*.78)});tagT.position.set(-.18,0,.11);tag.add(tagT);
// コインの山
const pile=new THREE.Group();scene.add(pile);
const coinG=()=>[cyl(.42,.42,.11,12),0xffc300];const oneC=bake([[...coinG(),V(-.75,.06,1.6)]],pile,.1);
const stack=[...Array(16)].map((_,i)=>bake([[...coinG(),V(.7+Math.sin(i*1.7)*.04,.06+i*.115,1.6+Math.cos(i)*.03),E(0,i*.4)]],pile,.1));

// ---------- 週カウンター（画面に固定）
const TEST=[8.33,7.83,8.00,7.83,6.50,11.33,14.17,17.17,20.17,14.17,18.00,18.00,19.17,20.00,19.50,19.17,16.17,19.33,20.50,18.83]; // Table 1 の6園平均
const hud=document.createElement('div');hud.style.cssText='position:absolute;left:100px;right:100px;top:215px;height:392px;background:#fff;border-radius:34px;box-shadow:0 12px 0 rgba(0,0,0,.18);opacity:0;color:#111;font-weight:900';
hud.innerHTML='<div id="hw" style="position:absolute;left:38px;top:22px;font-size:62px;line-height:1.2;background:#1f2a44;color:#fff;border-radius:18px;padding:2px 24px 10px;white-space:nowrap"></div><div style="position:absolute;left:42px;top:126px;font-size:30px;color:#555;white-space:nowrap">1園あたりの遅刻（6園の平均）</div><div id="hn" style="position:absolute;right:40px;top:0;font-size:140px;line-height:1.2;white-space:nowrap;transform-origin:100% 60%"></div><canvas id="hc" width="1640" height="380" style="position:absolute;left:30px;bottom:14px;width:820px;height:190px"></canvas>';
document.getElementById('ov').appendChild(hud);
document.getElementById('cap').style.top='1425px';// 人の顔に字幕を重ねない
const hw=hud.querySelector('#hw'),hn=hud.querySelector('#hn'),hx=hud.querySelector('#hc').getContext('2d');
// week:表示名 num:数字 shown:棒が立っている週数(小数可) hot:強調
function setHud(week,num,numK,shown,o={}){hud.style.opacity=1;hw.textContent=week;
 hn.innerHTML=num==null?'<span style="color:#c9c9c9">？</span>':`${o.about?'<span style="font-size:62px">約</span>':''}${num}<span style="font-size:70px">件</span>`;
 hn.style.transform=`scale(${num==null?1:Math.max(.2,numK)})`;hn.style.color=o.hot?'#d62828':'#111';
 const c=hx,w=1640,B=300;c.clearRect(0,0,w,380);const X=i=>20+i*80.5;
 if(o.band){c.fillStyle='#ffe9a8';c.fillRect(X(4)-6,20,(X(16)-X(4))*o.band,B-20);c.fillStyle='#8a5a00';c.font='900 58px "JP"';c.textAlign='left';c.textBaseline='top';if(o.band>.4)c.fillText('罰金あり',X(4)+8,24)}
 if(shown>4&&o.base){c.strokeStyle='#777';c.lineWidth=5;c.setLineDash([16,12]);const y=B-TEST[0]*9.6;c.beginPath();c.moveTo(X(0),y);c.lineTo(X(20)-16,y);c.stroke();c.setLineDash([])}
 for(let i=0;i<20;i++){const k=eout(clamp(shown-i));c.fillStyle='#e6e6e6';c.fillRect(X(i),B-8,62,8);if(k>0){const h=TEST[i]*9.6*k;c.fillStyle=(i>=4&&TEST[i]>9)?'#e4572e':'#5b8fb9';c.fillRect(X(i),B-h,62,h)}}
 c.fillStyle='#777';c.font='900 54px "JP"';c.textAlign='center';c.textBaseline='top';for(const i of [0,4,9,16,19])c.fillText((i+1)+'週',X(i)+31,B+8)}

const BG={day:new THREE.Color(0xa9dcf2),eve:new THREE.Color(0xffc48c),alert:new THREE.Color(0xffa07a),paper:new THREE.Color(0xfbe3d6),soft:new THREE.Color(0xd8ecd2)};
const C0=[V(1.2,4.4,12.2),V(0,2.05,0),V(.6,4.5,12.6),V(0,2.05,0)];
const crowdShot=(bg,a=0)=>[V(.9-a*.5,4.7+a*.15,12.2+a*.35),V(0,1.62,.3),V(.4-a*.5,4.85+a*.15,12.5+a*.35),V(0,1.62,.3),bg,36];
const SHOTS={
 hook:[V(1.0,2.6,10.6),V(0,1.6,.2),V(.4,2.5,9.9),V(0,1.6,.2),'eve',36],
 w1:crowdShot('day'),
 wait:[V(1.4,2.2,8.0),V(-.05,1.5,-.2),V(.8,2.0,7.3),V(-.05,1.45,-.2),'eve',36],
 fine:[V(-1.4,2.4,10.0),V(0,1.65,.8),V(-.4,2.2,9.0),V(0,1.6,.8),'day',36],
 predict:[V(2.6,2.4,10.6),V(0,1.6,.8),V(1.8,2.2,10.0),V(0,1.6,.8),'day',36],
 w5:crowdShot('day'),w6:crowdShot('alert',1),w7:crowdShot('alert',2),w8:crowdShot('alert',3),w9:crowdShot('alert',4),
 remove:[V(-1.2,2.4,8.6),V(0,2.0,.6),V(-.5,2.5,9.2),V(0,2.2,.6),'day',36],
 w17:crowdShot('day',4),
 real:[V(0,8.6,12.2),V(0,.9,0),V(.8,8.2,12.6),V(0,.9,0),'soft',36],
 ctrl:[V(.8,8.2,12.6),V(0,.9,0),V(.2,7.8,12.2),V(0,.9,0),'soft',36],
 why:[V(.6,2.4,10.4),V(0,1.65,0),V(0,2.3,9.8),V(0,1.65,0),'paper',36],
 but:[V(-.6,2.9,10.6),V(0,1.45,1.0),V(0,2.7,10.2),V(0,1.45,1.0),'day',36],
 end:[V(1.4,2.3,7.4),V(0,1.65,.2),V(.6,2.6,8.6),V(0,1.75,.2),'eve',36],
};
const SUNC={day:[0xffffff,0xffffff],eve:[0xffb070,0xffe2c4],alert:[0xffb98f,0xffe4d6],paper:[0xffffff,0xffffff],soft:[0xffffff,0xffffff]};
const sc=(u,d,w=.35)=>back((u-d)/w),op=(u,d,w=.2)=>eout((u-d)/w);
const hero=crowd[0],WK={w5:[5,7,8,0],w6:[6,11,7,11],w7:[7,14,11,14],w8:[8,17,14,17],w9:[9,20,17,20]};
const CUT={w1:4.45,w5:1.55,w6:1.65,w7:.9,w8:.85,w9:1.15,w17:3.2};// 数字を言う時刻（場面の頭から）
function update(id,u,t,s){
 const L={};hemi.intensity=.5;scene.environmentIntensity=.34;sun.intensity=2.5;const shot=SHOTS[id]||SHOTS.end;const [a,b]=SUNC[shot[4]];sun.color.set(a);hemi.color.set(b);
 const isTen=id==='real'||id==='ctrl';town.visible=!isTen;ten.visible=isTen;hud.style.opacity=0;
 wy.visible=id==='why';pile.visible=id==='but';sign.visible=false;sign.position.set(0,0,0);sign.rotation.set(0,0,0);sign.scale.setScalar(1);
 crowd.forEach(P=>{P.g.visible=false;P.coin.visible=false;P.rest();P.up.scale.setScalar(1)});tchr.g.visible=kid.g.visible=false;tchr.rest();kid.rest();
 clouds.position.x=Math.sin(t*.1)*.8;car.position.set(((t*1.6+3)%22)-11,0,5.0);car.visible=!['predict','fine','but','hook'].includes(id);setClock(0);
 if(id==='hook'){// 夕方、走ってくる親の前に「罰金」が落ちてくる
  setClock(12+u*2);tchr.g.visible=kid.g.visible=true;tchr.g.position.set(-1.3,0,.2);tchr.g.rotation.y=.35;kid.g.position.set(-.8,0,.75);kid.g.rotation.y=.5;
  kid.arms[1].rotation.z=2.5+Math.sin(t*9)*.25;
  const D=2.75,run=clamp(u/D);hero.g.visible=true;hero.g.position.set(lerp(1.25,1.12,run),0,lerp(2.7,1.0,run));hero.g.rotation.y=-2.2+.9;
  if(u<D){hero.g.rotation.y=-Math.PI/2+.45;hero.walk(t*14+1.3,.95,.18)}else{hero.g.rotation.y=-.55;hero.arms[0].rotation.set(-2.6,0,-.5);hero.arms[1].rotation.set(-2.6,0,.5);hero.g.position.y=.22*Math.max(0,Math.sin((u-D)*7))*Math.exp(-(u-D)*3)}
  const f=clamp((u-D+.25)/.3);if(f>0){sign.visible=true;sign.position.set(.12,(1-f*f)*5,.85);sign.rotation.y=.08;const q=u-D-.05;sign.scale.setScalar(.72);if(q>0)sign.scale.set(.72+.1*Math.exp(-q*9)*Math.cos(q*24),.72-.13*Math.exp(-q*9)*Math.cos(q*24),.72)}
  if(u<2.3)L.p=['遅れる〜！','',headTop(hero).add(V(-.12,0,0)),1,0,1,true]}
 if(id==='w1'){setCrowd(8,0,u,t,false,{u0:.7,gap:.4,d:.7});setHud('1週目',u>CUT.w1?8:null,sc(u,CUT.w1,.3),clamp((u-CUT.w1)/.4),{about:true})}
 if(id==='wait'){setClock(lerp(0,24,clamp(u/(s.len-.3))));tchr.g.visible=kid.g.visible=true;
  tchr.g.position.set(.45,0,.25);tchr.g.rotation.y=-.2;kid.g.position.set(-.35,0,.55);kid.g.rotation.y=.15+Math.sin(t*1.3)*.35;
  tchr.arms[0].rotation.set(-.5,0,-.35);tchr.up.rotation.x=.06+.03*Math.sin(t*2);
  L.c=['閉園 16:00','',V(-.92,2.05,HZ+1.3),op(u,.2),0,sc(u,.2)];L.k=['まだかなあ？','',headTop(kid),op(u,2.5),0,sc(u,2.5),true];L.t=['先生も帰れない','red',V(.72,2.0,.25),op(u,1.1),0,sc(u,1.1)]}
 if(id==='fine'){sign.visible=true;const f=clamp((u-.55)/.35);sign.position.set(0,(1-f*f)*6,1.4);sign.visible=f>0;const q=u-.9;if(q>0)sign.scale.set(1+.12*Math.exp(-q*8)*Math.cos(q*22),1-.16*Math.exp(-q*8)*Math.cos(q*22),1);
  const ps=[[-1.25,1.1,.6],[1.3,1.0,-.6],[-1.45,.0,.4],[1.5,-.1,-.4]];ps.forEach(([x,z,r],i)=>{const P=crowd[i+1];P.g.visible=true;P.g.position.set(x,0,z);P.g.rotation.y=r;const j=u-1.0;if(j>0){P.g.position.y=.2*Math.max(0,Math.sin(j*8))*Math.exp(-j*2.6);P.arms[i%2].rotation.set(-2.3,0,i%2?.35:-.35)}});
  L.a=['子ども1人につき・1回','y',V(0,2.06,1.4),op(u,3.3),0,sc(u,3.3)]}
 if(id==='predict'){sign.visible=true;sign.position.set(-1.0,0,-.3);sign.rotation.y=.2;sign.scale.setScalar(.8);setClock(-4);
  [0,1,2,3,4,5].forEach(i=>{const P=crowd[i];P.g.visible=true;const x=2.3+i*.95-u*1.7;P.g.position.set(Math.max(-2.0+i*.12,x),0,1.05+(i%3)*.62);P.g.rotation.y=-Math.PI/2+.35;P.walk(t*15+i*1.1,1.0,.24);P.g.visible=x>-3.4;P.g.position.x=x});
  if(u>1.45)L.b=['急げ！','',headTop(crowd[2]),op(u,1.45)*(crowd[2].g.position.x>-1.7?1:0),0,sc(u,1.45),true]}
 if(WK[id]){const [w,n,from,to]=WK[id];sign.visible=true;sign.position.set(-1.75,0,-.35);sign.rotation.y=.3;sign.scale.setScalar(.8);
  const c=CUT[id];const at=u>c;
  if(id==='w5'){setCrowd(7,9,u,t,true);const P=crowd[7];if(u<1.7){P.g.visible=true;P.g.position.copy(P.home);P.g.position.x+=eio((u-.5)/1.1)*4;P.g.rotation.y=Math.PI/2;P.walk(t*12,.7)}}
  else setCrowd(to,from,u,t,true,{u0:Math.max(0,c-.45),gap:.08,d:.5});
  setHud(w+'週目',at?n:null,at?1.0+.35*(1-eout((u-c)/.35)):1,w-1+(at?clamp((u-c)/.35):0),{about:id==='w5'||id==='w9',hot:w>5,band:id==='w5'?eout(u/.5):1,base:w>5});
  if(id==='w5')L.q=['減った…？','y',V(.9,2.2,.6),op(u,2.85),0,sc(u,2.85)];
  if(id==='w9')L.q=['罰金前の2倍以上','red',V(0,2.35,.4),op(u,3.9),0,1.35*sc(u,3.9)]}
 if(id==='remove'){setCrowd(20,99,u,t,false);crowd.forEach((P,i)=>{if(i>9)P.g.visible=false;else{P.g.position.z-=.2;P.g.position.x*=1.05}});sign.visible=true;const f=clamp((u-1.25)/.6);sign.position.set(0,f*f*7+(u>.9&&u<1.25?.05*Math.sin(u*70):0),1.35);sign.rotation.z=f*.5;sign.visible=f<1}
 if(id==='w17'){const c=CUT.w17;setCrowd(19,99,u,t,false);const at=u>c;
  setHud('17〜20週目',at?19:null,at?1+.35*(1-eout((u-c)/.35)):1,at?20:16+clamp((u-.6)/2.4)*4,{about:true,hot:true,band:1,base:true});
  L.q=['罰金なしに戻しても…','',V(0,2.35,.4),op(u,.5)*(u<4.7?1:0),0,sc(u,.5)];L.r=['元に戻らない','red',V(0,2.35,.4),op(u,4.75),0,1.35*sc(u,4.75)]}
 if(isTen){mini.forEach((m,i)=>{const k=id==='real'?sc(u,.15+i*.12,.4):1;m.g.scale.setScalar(Math.max(.001,k)*1.0);m.g.visible=k>.01;
   const q=id==='real'?0:sc(u,.1+.05*i,.3);m.s.visible=m.f&&q>.01;m.s.scale.setScalar(Math.max(.001,q));
   if(id==='ctrl'&&!m.f)m.g.position.y=.12*Math.max(0,Math.sin((u-.6)*6))*Math.exp(-Math.max(0,u-.6)*1.6)*(u>.6?1:0)});
  if(id==='real')L.a=['イスラエル・ハイファ','',V(0,.2,-1.55),op(u,1.6),0,sc(u,1.6)];
  if(id==='real')L.b=['2000年に発表','y',V(0,.2,1.55),op(u,3.6),0,sc(u,3.6)];
  if(id==='ctrl')mini.forEach((m,i)=>{if(!m.f)L['n'+i]=['変化なし','',wpos(m.g).add(V(0,1.15,.1)),op(u,1.9+i*.05),0,.85*sc(u,1.9+i*.05)]})}
 if(id==='why'){const f=eio((u-2.0)/.7);const P=crowd[2];P.g.visible=true;P.g.position.set(-.95,0,.6);P.g.rotation.y=.45;P.g.scale.setScalar(1.2);
  heart.visible=f<.5;tag.visible=f>=.5;heart.position.set(.55,1.75+Math.sin(t*2)*.05,.6);tag.position.copy(heart.position);heart.rotation.y=f*Math.PI;tag.rotation.y=(f-1)*Math.PI-.1;
  heart.scale.setScalar(Math.max(.001,sc(u,.05,.35))*(1+.05*Math.sin(t*6))*.92);tag.scale.setScalar(.95);
  if(f>=.5){P.coin.visible=true;P.arms[1].rotation.set(-1.7,0,.1)}else P.up.rotation.x=.22*eout(u/.4);
  L.a=['先生に悪いな…','',V(.45,2.62,.6),op(u,.25)*(u<2.1?1:0),0,1.1*sc(u,.25)];L.b=['払えば遅れてOK','y',V(.45,2.62,.6),op(u,2.5),0,1.1*sc(u,2.5)];L.c=['研究者の解釈','',V(.6,.95,.8),op(u,4.6),0,.9*sc(u,4.6)]}
 else crowd[2].g.scale.setScalar(1);
 if(id==='but'){oneC.visible=true;stack.forEach((m,i)=>{const k=eout((u-1.0-i*.07)/.22);m.visible=k>.01;m.position.y=(1-k)*1.2});
  L.a=['今回の罰金','',V(-.75,.5,1.6),op(u,.2),0,sc(u,.2)];L.b=['もっと高ければ？','y',V(.55,2.2,1.6),op(u,1.9),0,sc(u,1.9)]}
 if(id==='end'||id==='cite'||id==='outro'){const v=id==='end'?u:9;setClock(25);tchr.g.visible=kid.g.visible=true;
  hero.g.visible=true;const e=eio(v/1.3);hero.g.position.set(lerp(2.6,.75,e),0,.95);hero.g.rotation.y=-Math.PI/2+.75*e;if(v<1.3)hero.walk(t*11,.6);else{hero.coin.visible=true;hero.arms[1].rotation.set(-1.75,0,-.1)}
  tchr.g.position.set(-.65,0,.35);tchr.g.rotation.y=.7;kid.g.position.set(-.02,0,.95);kid.g.rotation.y=.5;
  if(id==='end'&&u>2.5)L.p=['…','',headTop(tchr),op(u,2.7),0,sc(u,2.7),true]}
 return L;
}
return {SHOTS,BG,update};
}
