// EV充電器の案件動画（bgm / stamp）で共通に使う小道具: 車・充電器・お店・テクスチャ
await document.fonts.load('900 40px JP');
export function kit(K){
 const {THREE,V,mat,mesh,rbox,limb}=K;
 function tex(draw,w=512,h=512){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');draw(cx,w,h);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
 function textTex(txt,{w=512,h=256,bg=null,fg='#111',size=150,font='900'}={}){return tex((cx)=>{if(bg){cx.fillStyle=bg;cx.fillRect(0,0,w,h)}
  cx.fillStyle=fg;cx.textAlign='center';cx.textBaseline='middle';let s=size;cx.font=`${font} ${s}px "JP", sans-serif`;
  while(cx.measureText(txt).width>w*0.92&&s>10){s-=4;cx.font=`${font} ${s}px "JP", sans-serif`}cx.fillText(txt,w/2,h/2+s*0.04)},w,h)}
 function plane(t,w,h,parent,p,basic=true){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}):new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6}));
  if(p)m.position.copy(p);parent.add(m);return m}
 // 車（前が -x）
 function car(parent,color=0x5aa9e6){const g=new THREE.Group();parent.add(g);const bm=mat(color,{roughness:.3,metalness:.2});
  rbox(1.95,0.46,0.96,0.16,bm,V(0,0.44,0),g);
  rbox(1.05,0.42,0.86,0.14,mat(0x2b3a4a,{roughness:.08,metalness:.3}),V(0.1,0.84,0),g);
  rbox(0.98,0.07,0.88,0.03,bm,V(0.1,1.06,0),g);
  const tm=mat(0x222222,{roughness:.8}),hm=mat(0xcfd3d6,{metalness:.6,roughness:.3});
  for(const x of [-0.62,0.62])for(const z of [-0.45,0.45]){const w=mesh(new THREE.CylinderGeometry(0.21,0.21,0.16,28),tm,V(x,0.21,z),g);w.rotation.x=Math.PI/2;
   const c=mesh(new THREE.CylinderGeometry(0.11,0.11,0.17,20),hm,V(x,0.21,z),g);c.rotation.x=Math.PI/2}
  for(const z of [-0.3,0.3]){rbox(0.04,0.1,0.2,0.02,mat(0xfff6c8,{emissive:0xfff2a8,emissiveIntensity:.6}),V(-0.97,0.5,z),g);rbox(0.04,0.08,0.18,0.02,mat(0xe63946),V(0.97,0.5,z),g)}
  // 充電口（左後ろ）
  const port=new THREE.Group();port.position.set(0.7,0.55,0.48);g.add(port);
  return {g,port}}
 // 稲妻
 function bolt(parent,s=0.3,color=0xffc300){const sh=new THREE.Shape();sh.moveTo(0.1,0.5);sh.lineTo(-0.25,-0.05);sh.lineTo(-0.02,-0.05);sh.lineTo(-0.12,-0.5);sh.lineTo(0.25,0.08);sh.lineTo(0.02,0.08);sh.lineTo(0.1,0.5);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:0.08,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:2});geo.center();
  const m=mesh(geo,mat(color,{roughness:.35,emissive:color,emissiveIntensity:.25}),V(0,0,0),parent);m.scale.setScalar(s);return m}
 // 普通充電器（壁掛け風の小さな箱をポールに）
 function charger(parent){const g=new THREE.Group();parent.add(g);
  rbox(0.1,1.0,0.1,0.03,mat(0x9aa0a6,{metalness:.4,roughness:.4}),V(0,0.5,0),g);
  rbox(0.42,0.56,0.2,0.08,mat(0xffffff,{roughness:.35}),V(0,1.12,0),g);
  const led=rbox(0.26,0.05,0.02,0.02,mat(0x2ecc71,{emissive:0x2ecc71,emissiveIntensity:1}),V(0,1.32,0.105),g);
  const b=bolt(g,0.32,0x0f7a70);b.position.set(0,1.08,0.12);
  rbox(0.5,0.06,0.5,0.03,mat(0xcfcfcf),V(0,0.03,0),g);
  return {g,led}}
 function cable(parent,a,b,sag=0.35){const mid=a.clone().add(b).multiplyScalar(.5);mid.y=Math.min(a.y,b.y)-sag;
  const cv=new THREE.CatmullRomCurve3([a,a.clone().lerp(mid,.5).setY(mid.y+sag*.3),mid,b.clone().lerp(mid,.5).setY(mid.y+sag*.3),b]);
  const m=mesh(new THREE.TubeGeometry(cv,48,0.025,8,false),mat(0x222222,{roughness:.5}),null,parent);return m}
 // お店の外観（前面 +z）
 function store(parent,{w=4.2,h=2.2,d=2.2,wall=0xfff3dc,awn=[0x0f7a70,0xffffff],sign='STORE'}={}){const g=new THREE.Group();parent.add(g);
  rbox(w,h,d,0.06,mat(wall,{roughness:.8}),V(0,h/2,0),g);
  rbox(w*0.8,h*0.48,0.05,0.02,mat(0xbde0fe,{roughness:.08,metalness:.1}),V(0,h*0.34,d/2+0.01),g);
  rbox(0.05,h*0.48,0.07,0.01,mat(0xffffff),V(0,h*0.34,d/2+0.03),g);
  const n=10;for(let i=0;i<n;i++){const a=rbox(w/n+0.01,0.08,0.6,0.02,mat(awn[i%2],{roughness:.7}),V(-w/2+(i+0.5)*w/n,h*0.66,d/2+0.28),g);a.rotation.x=0.38}
  const st=plane(textTex(sign,{w:1024,h:200,bg:'#ffffff',fg:'#111',size:130}),w*0.7,w*0.7*200/1024,g,V(0,h*0.86,d/2+0.02));
  return g}
 // 棚（前面 +z、x方向に長い）
 function shelf(parent,len=3,seed=1){const g=new THREE.Group();parent.add(g);let r=seed;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
  const wm=mat(0xf1f1f1,{roughness:.6});rbox(len,1.8,0.1,0.02,wm,V(0,0.9,-0.25),g);
  const C=[0xe63946,0xffc300,0x2a9d8f,0x457b9d,0xf4a261,0x8338ec,0x06d6a0,0xff7096];
  for(const y of [0.1,0.6,1.1,1.6]){rbox(len,0.05,0.55,0.01,wm,V(0,y,0),g);
   if(y<1.6)for(let x=-len/2+0.12;x<len/2-0.1;){const bw=0.12+rnd()*0.14,bh=0.2+rnd()*0.22;rbox(bw,bh,0.3,0.02,mat(C[Math.floor(rnd()*C.length)],{roughness:.5}),V(x+bw/2,y+0.025+bh/2,0.02),g);x+=bw+0.025}}
  for(const x of [-len/2,len/2])rbox(0.06,1.8,0.56,0.01,wm,V(x,0.9,0),g);
  return g}
 // 買い物カート（前が -x）
 function cart(parent){const g=new THREE.Group();parent.add(g);const m=mat(0xb0b8c0,{metalness:.6,roughness:.3});
  const basket=rbox(0.7,0.42,0.5,0.04,mat(0x9aa4ae,{metalness:.5,roughness:.35,transparent:true,opacity:.75}),V(0,0.72,0),g);
  limb(V(0.38,0.95,-0.22),V(0.38,0.95,0.22),0.025,mat(0xe63946),g);limb(V(0.35,0.92,0),V(0.3,0.6,0),0.02,m,g);
  for(const x of [-0.28,0.28])for(const z of [-0.2,0.2]){limb(V(x,0.5,z),V(x,0.08,z),0.018,m,g);mesh(new THREE.SphereGeometry(0.06,12,8),mat(0x222222),V(x,0.06,z),g)}
  const items=[];const C=[0xe63946,0xffc300,0x2a9d8f,0xf4a261,0x8338ec,0x06d6a0];
  for(let i=0;i<6;i++){const it=rbox(0.16,0.18,0.16,0.03,mat(C[i]),V(-0.2+(i%3)*0.2,0.78+Math.floor(i/3)*0.12,(i%2?0.1:-0.1)),g);it.visible=false;items.push(it)}
  return {g,items}}
 // 時計（文字盤 +z）
 function clock(parent,r=0.34){const g=new THREE.Group();parent.add(g);
  mesh(new THREE.CylinderGeometry(r,r,0.06,48),mat(0xffffff,{roughness:.4}),V(0,0,0),g).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(r,0.035,12,48),mat(0x3d405b),V(0,0,0.02),g);
  const hH=new THREE.Group(),mH=new THREE.Group();hH.position.z=0.05;mH.position.z=0.06;g.add(hH,mH);
  rbox(0.045,r*0.5,0.02,0.015,mat(0x111111),V(0,r*0.2,0),hH);rbox(0.03,r*0.75,0.02,0.012,mat(0x0f7a70),V(0,r*0.33,0),mH);
  return {g,set(min){mH.rotation.z=-(min/60)*Math.PI*2;hH.rotation.z=-(min/720)*Math.PI*2}}}
 // 棒グラフの棒（下端が原点）
 function bar(parent,w,d,color,x){const g=new THREE.Group();g.position.x=x;parent.add(g);rbox(w,1,d,0.04,mat(color,{roughness:.45}),V(0,0.5,0),g);return g}
 return {tex,textTex,plane,car,bolt,charger,cable,store,shelf,cart,clock,bar}
}
// 駐車場＋充電器＋お店のセット（bridge / end / cite / outro で共通）
export function parkingSet(K,P){
 const {THREE,scene,V,mat,rbox,mesh}=K;
 const g=new THREE.Group();scene.add(g);
 const st=P.store(g,{w:3.4,sign:'MARKET'});st.position.set(0,0,-2.0);
 rbox(4.4,0.02,3.2,0.01,mat(0x6c757d,{roughness:.9}),V(0,0.01,0.4),g).receiveShadow=true;
 for(const x of [-1.8,-0.35,1.1])rbox(0.06,0.025,1.8,0.01,mat(0xffffff),V(x,0.025,0.6),g);
 const ch=P.charger(g);ch.g.position.set(0.2,0,0.25);
 const car=P.car(g,0xe9edf2);car.g.position.set(-1.1,0,0.75);car.g.rotation.y=Math.PI/2;// 前が奥（店側）
 const car2=P.car(g,0xe76f51);car2.g.position.set(1.45,0,0.75);car2.g.rotation.y=Math.PI/2;
 const cab=P.cable(g,V(0.05,1.0,0.3),V(-0.62,0.58,0.05),0.3);
 const clk=P.clock(g,0.32);clk.g.position.set(1.15,1.75,-0.86);
 return {g,ch,car,car2,cab,clk}
}
