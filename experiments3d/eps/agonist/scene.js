// Weintraub et al. (2010) — パーキンソン病の薬（ドーパミン作動薬）とギャンブル。男性の例は Dodd et al. (2005) の症例
await document.fonts.load('900 40px JP');
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,person}=K;
const PI=Math.PI;
const group=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
const BLUE=0x5f7fb8,TEAL=0x2a9d8f,YEL=0xffd166,RED=0xe63946;
// 注意書きを最初から最後まで出す（途中で離れる人にも届くように）
const tag=document.getElementById('tag');
tag.innerHTML='<span style="background:#111;color:#fff;border-radius:999px;padding:8px 30px 12px;letter-spacing:0">※薬を自分の判断でやめないで。主治医に相談を</span>';
const note=on=>tag.style.opacity=on?1:0;

// ---------- 人 ----------
const lipM=mat(0x7a2f35,{roughness:.5});
function face(Q,brow,pants,seated){Q.brows=[];const bm=mat(brow);
 for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),bm,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2;Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);Q.mouth.scale.set(0.3,0.25,1);
 mesh(new THREE.SphereGeometry(0.035,16,12),Q.headM,V(-0.36,-0.04,0),Q.head);
 for(const z of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head);e.scale.set(0.8,1.1,0.45)}
 if(!seated)mesh(new THREE.SphereGeometry(0.318,32,20),mat(pants),V(0,0.915,0),Q.g).scale.set(1,0.76,1)}
const H=person({seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x3a2a1a,rotY:PI/2});face(H,0x3a2a1a,0x3d405b);
const D=person({seated:false,shirt:0xfdfdfd,pants:0x8d99ae,hair:0x55504c,glasses:true,rotY:PI/2});face(D,0x55504c,0x8d99ae);
{const st=mat(0x22304a);const c=new THREE.CatmullRomCurve3([V(-0.16,1.58,0.2),V(-0.31,1.4,0.15),V(-0.345,1.2,0),V(-0.31,1.4,-0.15),V(-0.16,1.58,-0.2)]);mesh(new THREE.TubeGeometry(c,40,0.02,8),st,null,D.g);
 const d=mesh(new THREE.CylinderGeometry(0.06,0.06,0.03,24),mat(0xb8bec6,{metalness:.6,roughness:.3}),V(-0.35,1.17,0),D.g);d.rotation.z=PI/2}
const worry=(Q,k)=>Q.brows.forEach((b,i)=>{b.rotation.x=PI/2+(i?1:-1)*0.35*k;b.position.y=0.15+0.03*k});

// ---------- 大きなスマホ（画面はネットの賭け） ----------
const phone=group();rbox(1.3,2.3,0.14,0.07,mat(0x1b1d28,{roughness:.35}),V(0,0,0),phone);
const pc=document.createElement('canvas');pc.width=480;pc.height=860;const px=pc.getContext('2d');
const ptx=new THREE.CanvasTexture(pc);ptx.colorSpace=THREE.SRGBColorSpace;
const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.16,2.08),new THREE.MeshBasicMaterial({map:ptx,toneMapped:false}));scr.position.z=0.075;phone.add(scr);
const SYM=['7','★','♦','♣','●'],COL=['#e63946','#f4a000','#3d7bd9','#2a9d8f','#8a4fc0'];
function drawPhone(t,mode){
 const g=px;const gr=g.createLinearGradient(0,0,0,860);
 if(mode==='off'){gr.addColorStop(0,'#9fc6ea');gr.addColorStop(1,'#dcecf7');g.fillStyle=gr;g.fillRect(0,0,480,860);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 120px JP';g.fillText('10:00',240,230);
  for(let i=0;i<8;i++){g.fillStyle=['#ffffff','#f4a261','#81b29a','#5f7fb8'][i%4];g.beginPath();g.roundRect(50+(i%4)*100,560+Math.floor(i/4)*110,76,76,18);g.fill()}ptx.needsUpdate=true;return}
 gr.addColorStop(0,'#4a1262');gr.addColorStop(1,'#a01a4d');g.fillStyle=gr;g.fillRect(0,0,480,860);
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe14d';g.font='900 74px JP';g.fillText('ネットの賭け',240,110);
 for(let i=0;i<16;i++){g.fillStyle=(i+Math.floor(t*6))%2?'#ffe14d':'#fff6c8';g.beginPath();g.arc(30+i*28,190,9,0,7);g.arc(30+i*28,600,9,0,7);g.fill()}
 for(let c=0;c<3;c++){const x=34+c*142;g.save();g.beginPath();g.roundRect(x,220,128,350,16);g.clip();g.fillStyle='#fff';g.fillRect(x,220,128,350);
  const pos=t*(7+c*1.7)+c*1.3,f=pos%1,b=Math.floor(pos);for(let r=-1;r<4;r++){const k=((r-b+c*2)%5+500)%5;g.fillStyle=COL[k];g.font='900 110px JP';g.fillText(SYM[k],x+64,285+(r+f)*120)}g.restore()}
 const pr=(t*2.2)%1<0.25;g.fillStyle='#8c1020';g.beginPath();g.roundRect(90,672,300,120,60);g.fill();g.fillStyle='#ff4d5e';g.beginPath();g.roundRect(90,pr?668:652,300,120,60);g.fill();g.fillStyle='#fff';g.font='900 60px JP';g.fillText('もう1回',240,pr?730:714);
 ptx.needsUpdate=true}
// ---------- 薬（カプセル）とコイン、お札 ----------
const tealM=mat(TEAL,{roughness:.3}),whM=mat(0xffffff,{roughness:.3});
function pill(r=0.1,L=0.16){const g=group();mesh(new THREE.CapsuleGeometry(r,L,10,24),whM,V(0,0,0),g);const t=mesh(new THREE.SphereGeometry(r*1.05,24,12,0,PI*2,0,PI/2),tealM,V(0,L/2,0),g);const c=mesh(new THREE.CylinderGeometry(r*1.05,r*1.05,L/2,24),tealM,V(0,L/4,0),g);return g}
const pills=Array.from({length:6},()=>pill());
const big=pill(0.2,0.34);
const coins=Array.from({length:14},()=>{const g=group();const c=mesh(new THREE.CylinderGeometry(0.11,0.11,0.035,28),mat(0xf6b91a,{metalness:.35,roughness:.3}),V(0,0,0),g);c.rotation.x=PI/2;return g});
const billT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=120;const g=c.getContext('2d');g.fillStyle='#cfe6cf';g.fillRect(0,0,256,120);g.strokeStyle='#3f7d54';g.lineWidth=10;g.strokeRect(8,8,240,104);g.fillStyle='#3f7d54';g.font='900 84px JP';g.textAlign='center';g.textBaseline='middle';g.fillText('$',128,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const bills=Array.from({length:9},()=>{const m=mesh(new THREE.BoxGeometry(0.5,0.235,0.012),new THREE.MeshStandardMaterial({map:billT,roughness:.8}),V(0,0,0));return m});
// ---------- 瓶（ドーパミンの量） ----------
const glassM=()=>new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:0.22,roughness:.1,depthWrite:false,side:THREE.DoubleSide});
function jar(r,h){const g=group();const w=mesh(new THREE.CylinderGeometry(r,r,h,48,1,true),glassM(),V(0,h/2,0),g);w.castShadow=false;
 mesh(new THREE.CylinderGeometry(r+0.02,r+0.02,0.06,48),mat(0x8d99ae),V(0,0.03,0),g);
 const rim=mesh(new THREE.TorusGeometry(r,0.025,10,56),mat(0xffffff),V(0,h,0),g);rim.rotation.x=PI/2;
 const per=6,R=0.19*(r/0.62),balls=[];const rows=Math.ceil(h/(R*1.55))+1;
 for(let y=0;y<rows;y++)for(let i=0;i<per;i++){const a=i*PI*2/per+(y%2)*PI/per,rr=r-R-0.03;const b=mesh(new THREE.SphereGeometry(R,20,14),mat(YEL,{roughness:.35}),V(Math.cos(a)*rr,0.06+R+y*R*1.55,Math.sin(a)*rr),g);b.userData={y:b.position.y,x:b.position.x,z:b.position.z};balls.push(b)}
 return {g,balls,per,R,r,h}}
const J=jar(0.72,1.9),JA=jar(0.56,1.5),JB=jar(0.56,1.5);
// fill: 玉が何個ぶん入っているか。from 個め以降は「薬」の色（ティール）
const yc=new THREE.Color(YEL),tc=new THREE.Color(TEAL);
function fill(j,n,drugFrom=999){j.balls.forEach((b,i)=>{const k=clamp(n-i);b.visible=k>0.01;const d=b.userData;b.position.set(d.x,d.y+(1-eout(k))*1.6,d.z);b.material.color.copy(i>=drugFrom?tc:yc)})}
// ---------- 駒の人たち ----------
function crowd(nx,nz,dx,dz,col){const g=group(),n=nx*nz,m=mat(0xffffff,{roughness:.6});
 const bg=new THREE.CapsuleGeometry(0.1,0.16,6,14),hg=new THREE.SphereGeometry(0.095,16,12);
 const A=new THREE.InstancedMesh(bg,m,n),B=new THREE.InstancedMesh(hg,mat(0xffdcbf,{roughness:.6}),n);
 for(const o of [A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o)}
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),s=V(1,1,1),c=new THREE.Color();
 const set=(f)=>{for(let i=0;i<n;i++){const ix=i%nx,iz=Math.floor(i/nx);const e=f(i,ix,iz)||{};const k=Math.max(0.001,e.k??1);const x=(ix-(nx-1)/2)*dx,z=-iz*dz,y=e.y||0;s.setScalar(k);
  A.setMatrixAt(i,M.compose(V(x,y+0.18*k,z),q,s));B.setMatrixAt(i,M.compose(V(x,y+0.45*k,z),q,s));A.setColorAt(i,c.set(e.c??col))}
  A.instanceMatrix.needsUpdate=B.instanceMatrix.needsUpdate=true;A.instanceColor.needsUpdate=true};
 set(()=>({}));return {g,set,n}}
const C=crowd(9,12,0.36,0.5,BLUE),CL=crowd(4,5,0.32,0.4,BLUE),CR=crowd(4,5,0.32,0.4,TEAL),C100=crowd(10,10,0.31,0.36,TEAL);
// ---------- 棒グラフ ----------
const bars=group();rbox(2.7,0.1,1.1,0.04,whM,V(0,0.05,0),bars);
const bar=(x,c)=>{const g=group(bars);g.position.set(x,0.1,0);rbox(0.78,1,0.78,0.03,mat(c),V(0,0.5,0),g);return g};const B1=bar(-0.66,BLUE),B2=bar(0.66,TEAL);const HT=p=>p/6.4*1.7;
// ---------- 買い物袋とケーキ ----------
const bags=[[-0.95,0.55,RED],[-1.25,0.3,BLUE],[-0.72,0.3,YEL],[-1.05,0.0,TEAL]].map(([x,z,c])=>{const g=group();g.position.set(x,0.65,z+0.35);rbox(0.42,0.5,0.24,0.02,mat(c),V(0,0.25,0),g);for(const s of [-0.07,0.07]){const t=mesh(new THREE.TorusGeometry(0.1,0.014,8,24,PI),mat(0x333333),V(0,0.49,s),g)}return g});
const cakes=[[0.95,0.55],[1.28,0.3],[0.72,0.25],[1.05,0]].map(([x,z],i)=>{const g=group();g.position.set(x,0.65,z+0.35);mesh(new THREE.CylinderGeometry(0.23,0.23,0.03,36),whM,V(0,0.015,0),g);mesh(new THREE.CylinderGeometry(0.18,0.18,0.2,36),mat(i%2?0x8a5a3c:0xffe9c9),V(0,0.13,0),g);mesh(new THREE.CylinderGeometry(0.185,0.185,0.05,36),mat(i%2?0x5c3825:0xffffff),V(0,0.24,0),g);mesh(new THREE.SphereGeometry(0.06,18,14),mat(RED,{roughness:.3}),V(0,0.31,0),g);return g});
const table=group();rbox(3.2,0.08,1.2,0.03,mat(0xd6b48c),V(0,0.6,0.55),table);for(const x of [-1.45,1.45])limb(V(x,0.58,0.95),V(x,0.03,0.95),0.05,mat(0xa47148),table);
// ---------- てんびん ----------
const scale=group();mesh(new THREE.CylinderGeometry(0.5,0.55,0.1,40),mat(0x3d405b),V(0,0.65,0),scale);limb(V(0,0.7,0),V(0,2.0,0),0.05,mat(0x3d405b),scale);
const beam=group(scale);beam.position.set(0,2.0,0);rbox(2.2,0.08,0.1,0.03,mat(0x3d405b),V(0,0,0),beam);mesh(new THREE.SphereGeometry(0.09,20,14),mat(YEL),V(0,0,0),beam);
const pans=[-1,1].map(s=>{const g=group(scale);for(const a of [0,2.1,4.2])limb(V(0,0,0),V(Math.sin(a)*0.42,-0.95,Math.cos(a)*0.42),0.012,mat(0x777777),g);mesh(new THREE.CylinderGeometry(0.46,0.4,0.06,40),whM,V(0,-0.97,0),g);
 mesh(new THREE.CapsuleGeometry(0.16,0.2,8,20),mat(s<0?BLUE:0xf4a261),V(0,-0.7,0),g);mesh(new THREE.SphereGeometry(0.15,24,16),mat(0xffdcbf),V(0,-0.3,0),g);return g});
// ---------- 薬の瓶と × ----------
const bottle=group();mesh(new THREE.CylinderGeometry(0.3,0.3,0.62,40),mat(0xf08a24,{roughness:.25}),V(0,0.31,0),bottle);mesh(new THREE.CylinderGeometry(0.32,0.32,0.17,40),whM,V(0,0.71,0),bottle);
mesh(new THREE.CylinderGeometry(0.305,0.305,0.32,40),whM,V(0,0.3,0),bottle);{const q=pill(0.06,0.11);bottle.add(q);q.position.set(0,0.3,0.32);q.rotation.z=PI/2}
const bin=group();{const m=mat(0x6b7280,{side:THREE.DoubleSide});mesh(new THREE.CylinderGeometry(0.42,0.32,0.75,32,1,true),m,V(0,0.38,0),bin);mesh(new THREE.TorusGeometry(0.42,0.03,10,40),m,V(0,0.755,0),bin).rotation.x=PI/2}
const batsu=group();for(const s of [-1,1]){mesh(new THREE.CapsuleGeometry(0.1,1.15,8,16),mat(0x111111),V(0,0,0),batsu).rotation.z=s*PI/4}

const T=V(0,1.75,0),sh=(a,b,c,d,bg,f=34)=>[V(...a),V(...b),V(...c),V(...d),bg,f];
const SHOTS={
 hook:sh([0,2.0,9.8],[0,1.75,0],[0,1.95,8.9],[0,1.8,0],'dark'),
 hook2:sh([-0.5,2.0,8.0],[0,1.8,0],[-0.3,2.0,7.4],[0,1.8,0],'cream'),
 drug:sh([0,2.6,9.2],[0,1.65,0],[0,2.5,8.8],[0,1.65,0],'sky'),
 case:sh([0.3,2.0,9.4],[0,1.75,0],[0.2,2.0,8.8],[0,1.75,0],'dark'),
 survey:sh([0,5.2,9.6],[0,0.4,-2.0],[0,4.8,8.6],[0,0.4,-2.0],'mint'),
 predict:sh([0,3.9,8.9],[0,1.0,-0.5],[0,3.8,8.6],[0,1.0,-0.5],'sky'),
 result:sh([1.2,2.6,9.9],[0,1.2,0],[0.8,2.4,9.4],[0,1.2,0],'rose'),
 more:sh([0,2.6,10.6],[0,1.6,0],[0,2.5,10.2],[0,1.6,0],'lav'),
 disease:sh([0,2.0,9.2],[0,1.65,0],[0,2.0,8.9],[0,1.65,0],'cream'),
 interp:sh([0,2.8,9.4],[0,1.55,0],[0,2.7,9.1],[0,1.55,0],'lav'),
 limit:sh([0,5.6,8.6],[0,0.35,-1.3],[0,5.4,8.2],[0,0.35,-1.3],'mint'),
 warn:sh([0,2.0,9.4],[0,1.7,0],[0,2.0,9.1],[0,1.7,0],'rose'),
 end:sh([0,2.0,9.2],[0,1.8,0],[0,2.0,8.2],[0,1.85,0],'dark')};
const all=[H.g,D.g,phone,...pills,big,...coins,...bills,J.g,JA.g,JB.g,C.g,CL.g,CR.g,C100.g,bars,...bags,...cakes,table,scale,bottle,bin,batsu];
const glow=new THREE.PointLight(0xff7ab0,0,6);scene.add(glow);
const pop=(o,u,a,s=1)=>{o.visible=u>=a;o.scale.setScalar(Math.max(0.001,s*back((u-a)/0.3)))};
const lb=(txt,cls,p,u,a,s=1,bub=false)=>[txt,cls,p,eout((u-a)/0.15),0,s*back((u-a)/0.3),bub];
function gambler(t){H.g.visible=true;H.g.position.set(-0.72,0,0);H.g.rotation.y=PI/2+0.75;H.head.rotation.y=-0.15;const tap=Math.max(0,Math.sin(t*2.2*PI*2));H.pose(0,1.25+0.12*tap,0.45-0.2*tap);H.pose(1,0.2,0.3);H.mouth.scale.set(0.3,0.9,0.8);worry(H,0.7);H.eyes.forEach(e=>e.scale.set(.6,1.5,1.2));
 phone.visible=true;phone.position.set(0.72,1.75,0.2);phone.rotation.set(0,-0.28,0);drawPhone(t,'on');glow.intensity=5;glow.position.set(0.1,1.9,1.3)}
function reset(Q){Q.g.position.set(0,0,0);Q.g.scale.setScalar(1);Q.g.rotation.set(0,PI/2,0);Q.head.rotation.set(0,0,0);Q.pose(0,0.12,0.15);Q.pose(1,0.12,0.15);Q.eyes.forEach(e=>e.scale.set(.6,1.2,1));Q.mouth.scale.set(0.3,0.25,1);worry(Q,0)}

function update(id,u,t,s){
 const L={};all.forEach(o=>o.visible=false);reset(H);reset(D);glow.intensity=0;note(id!=='cite'&&id!=='outro');phone.scale.setScalar(1);
 if(id==='hook'){gambler(t);
  coins.forEach((c,i)=>{c.visible=true;const k=(u*0.55+i/14)%1,a=i*2.4;c.position.set(0.72+Math.cos(a)*1.0*k,1.9+1.4*k-2.6*k*k+0.3*Math.sin(a),0.5+0.7*k);c.rotation.set(t*4+i,t*3+i,0)});
  pills.forEach((p,i)=>{const k=(u*0.5+i/6)%1;p.visible=true;p.position.set(-1.15+0.25*Math.sin(i*2.1),3.1-2.6*k,0.75);p.rotation.set(t*2+i,0,0.6+i)})}
 if(id==='hook2'){H.g.visible=true;H.g.position.set(-0.62,0,0);H.g.rotation.y=PI/2+0.2;H.mouth.scale.set(0.3,0.3,1.3);H.head.rotation.z=0.04*Math.sin(t*2);H.pose(1,0.12,0.15);
  phone.visible=true;phone.position.set(0.74,1.72,-0.1);phone.rotation.set(0,-0.25,0);phone.scale.setScalar(0.7);drawPhone(t,'off');L.a=lb('41歳','y',V(-0.62,2.62,0.2),u,0.3,1.2)}
 if(id==='drug'){J.g.visible=true;J.g.position.set(0,0.65,0);const full=30,low=9,a=eio((u-1.1)/1.6),b=eio((u-5.35)/1.1);fill(J,lerp(lerp(full,low,a),full,b),b>0?low:999);
  L.a=lb('脳のドーパミン','y',V(0,0.95,0.9),u,0.7,1.0);
  if(u>1.9&&u<5.1)L.b=lb('減っている','red',V(0,2.1,0.8),u,1.9,1.1);
  pills.forEach((p,i)=>{const k=clamp((u-5.0-i*0.14)/0.55);p.visible=k>0&&k<1;p.position.set(0.2*Math.sin(i*2),3.4-1.5*k*k,0);p.rotation.set(t*3+i,0,i)});
  if(u>5.5)L.c=lb('薬が代わりに','teal',V(0,2.1,0.8),u,5.5,1.1)}
 if(id==='case'){gambler(t);const a=3.4;bills.forEach((b,i)=>{const k=(u*0.75+i/9)%1;b.visible=true;b.position.set(lerp(-0.85,0.7,k),lerp(1.15,1.75,k)+0.65*Math.sin(k*PI)+0.1*Math.sin(i*3),0.6+0.35*Math.sin(k*PI)-0.25*k);b.rotation.set(0.4*Math.sin(t*5+i),0.3*Math.sin(t*4+i),0.5*Math.sin(t*3+i));b.scale.setScalar(k>0.85?(1-k)/0.15+0.01:1)});
  L.a=lb('－5000ドル','red',V(-0.78,2.72,0.3),u,5.26,1.3)}
 if(id==='survey'){C.g.visible=true;C.g.position.set(0,0,0.6);C.set((i,x,z)=>({k:back((u-0.15-0.05*z-0.02*x)/0.35),c:[0x5f7fb8,0x81b29a,0xf4a261,0xe07a5f,0x8d99ae][(i*7+z)%5],y:0.03*Math.max(0,Math.sin(t*4+i))}))}
 if(id==='predict'){for(const [c,x] of [[CL,-0.82],[CR,0.82]]){c.g.visible=true;c.g.position.set(x,0.25,0.1);c.set((i,x,z)=>({k:back((u-(c===CL?0.8:2.0)-0.03*i)/0.3)}))}
  L.a=lb('ほかの薬','',V(-0.82,1.3,-1.0),u,0.9);L.b=lb('ドーパミンの\n代わりの薬','teal',V(0.82,1.42,-1.0),u,2.07);L.c=lb('＝','y',V(0,0.75,0.1),u,4.75,1.8)}
 if(id==='result'){bars.visible=true;const a=AT.result[0],b=AT.result[1];B1.scale.y=Math.max(0.01,HT(2.3)*eio((u-a+0.25)/0.6));B2.scale.y=Math.max(0.01,HT(6.4)*eio((u-b+0.25)/0.7));
  L.a=lb('ほかの薬','',V(-0.66,-0.36,0.6),u,0.4);L.b=lb('ドーパミンの\n代わりの薬','teal',V(0.66,-0.43,0.6),u,0.4);
  L.p=lb('2.3%','y',V(-0.66,HT(2.3)+0.42,0),u,a,1.6);L.q=lb('6.4%','y',V(0.66,HT(6.4)+0.42,0),u,b,1.9)}
 if(id==='more'){H.g.visible=table.visible=true;H.g.position.set(0,0,-0.35);worry(H,1);H.head.rotation.y=0.35*Math.sin(t*2.4);H.pose(0,0.7+0.15*Math.sin(t*8),0.7,-0.25);H.pose(1,0.7-0.15*Math.sin(t*8),0.7,0.25);
  bags.forEach((b,i)=>pop(b,u,0.1+0.15*i));cakes.forEach((b,i)=>pop(b,u,1.9+0.12*i));L.a=lb('買い物','',V(-0.95,1.6,0.6),u,0.2,1.1);L.b=lb('食べすぎ','',V(0.97,1.6,0.6),u,1.9,1.1)}
 if(id==='disease'){scale.visible=true;const a=4.73,w=0.16*Math.sin(t*2.6)*(1-eio((u-a+1)/1.0));beam.rotation.z=w;pans.forEach((p,i)=>{const x=(i?1:-1)*1.03;p.position.set(x*Math.cos(w),2.0+x*Math.sin(w),0)});
  L.a=lb('薬を飲む前\nの患者','',V(-1.0,0.2,0.5),u,1.8);L.b=lb('健康な人','',V(1.0,0.25,0.5),u,3.7);L.c=lb('ほぼ同じ','y',V(0,2.45,0.1),u,a+0.2,1.3)}
 if(id==='interp'){JA.g.visible=JB.g.visible=true;JA.g.position.set(-0.8,0.75,0);JB.g.position.set(0.8,0.75,0);const k=eio((u-0.3)/2.2);fill(JA,lerp(8,24,k),8);fill(JB,lerp(22,38,k),22);
  pills.forEach((p,i)=>{const q=(u*0.9+i/6)%1;p.visible=u<2.8;p.position.set(i%2?0.8:-0.8,3.5-1.0*q,0);p.scale.setScalar(0.8);p.rotation.set(t*3+i,0,i)});
  L.a=lb('体を動かす\n場所','',V(-0.8,1.0,0.75),u,0.3);L.b=lb('「欲しい」の\n場所','red',V(0.8,1.0,0.75),u,0.95);if(u>2.9)L.c=lb('あふれる？','y',V(-0.35,2.62,0.3),u,3.05,1.15)}
 if(id==='limit'){C100.g.visible=true;C100.g.position.set(0,0,0.4);const pick=[13,28,41,57,76,82];C100.set((i,x,z)=>{const on=pick.includes(i);const k=eout((u-0.5)/0.4);return {c:on&&u>0.5?0xffb400:0xa9c4bf,y:on?0.28*k:0,k:on?1+0.15*k:1}});
  L.a=lb('この薬の人 100人なら、約6人','y',V(0,0.0,1.1),u,0.9,1.25)}
 if(id==='warn'){const a=AT.warn;H.g.visible=true;
  if(u<a){bottle.visible=bin.visible=true;H.g.position.set(-0.75,0,0);H.g.rotation.y=PI/2+0.5;worry(H,0.6);H.pose(0,1.1,0.4);bin.position.set(0.7,0.5,0.4);bottle.scale.setScalar(0.85);bottle.position.set(0.62,1.65+0.05*Math.sin(t*3),0.4);bottle.rotation.z=-0.5;
   pop(batsu,u,1.5,0.95);batsu.position.set(0.7,1.6,0.95);if(u>4.0)L.b=lb('急にやめると危険','red',V(0,0.25,1.0),u,4.0,1.15)}
  else{H.g.position.set(-0.75,0,0);H.g.rotation.y=PI/2+0.85;D.g.visible=true;D.g.position.set(0.75,0,0);D.g.rotation.y=PI/2-0.85;D.pose(1,0.9+0.1*Math.sin(t*4),1.0);D.mouth.scale.set(0.3,0.3+0.6*Math.abs(Math.sin(t*9)),1);H.head.rotation.z=0.12*Math.max(0,Math.sin(t*5));H.mouth.scale.set(0.3,0.3,1.2);
   bottle.visible=true;bottle.rotation.z=0;bottle.scale.setScalar(0.6);bottle.position.set(0,1.1,0.5);L.a=lb('主治医','teal',V(0.75,2.62,0.1),u,a+0.1,1.15);L.c=lb('相談してから','y',V(0,0.27,0.9),u,a+0.5,1.3)}}
 if(['end','cite','outro'].includes(id)){const v=id==='end'?u:9;H.g.visible=true;H.g.position.set(0,-0.1,0);H.pose(0,0.75,1.5);H.pose(1,0.75,1.5);worry(H,1);H.head.rotation.z=-0.12+0.1*eio((v-2.8)/0.6);H.head.rotation.x=0.05*Math.sin(t*2);
  phone.visible=true;phone.position.set(0,1.28,0.62);phone.rotation.set(-0.9,PI,0);phone.scale.setScalar(0.24);glow.intensity=2.5;glow.position.set(0,1.6,0.9)}
 if(id==='outro')H.g.visible=phone.visible=true;
 return L}
let AT={result:[3.6,5.4],warn:6.0};
return {SHOTS,update,init(SC){const S=Object.fromEntries(SC.map(s=>[s.id,s]));if(S.result.at)AT.result=S.result.at;if(S.warn.at)AT.warn=S.warn.at[0]}};
}
