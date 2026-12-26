// 料理当てクイズ（材料だけ見せて最後に正解）の共通部品: 食材・器・湯気・落下アニメ・材料メモ・カウントダウン
const EP=new URLSearchParams(location.search).get('ep');
const TIMED=await (await fetch(`eps/${EP}/out/timed.json`)).json();
const START=Object.fromEntries(TIMED.scenes.map(s=>[s.id,s.start]));
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,mergeVertices}=K;
const F={TOP:0.06};
const C=c=>new THREE.Color(c);
F.rng=seed=>{let s=seed*7919+13;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
// ---- 3Dノイズ
const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const sm=t=>t*t*(3-2*t);
const noise=F.noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),a=sm(x-i),b=sm(y-j),c=sm(z-k);
 const l=(p,q,t)=>p+(q-p)*t;
 return l(l(l(h3(i,j,k),h3(i+1,j,k),a),l(h3(i,j+1,k),h3(i+1,j+1,k),a),b),l(l(h3(i,j,k+1),h3(i+1,j,k+1),a),l(h3(i,j+1,k+1),h3(i+1,j+1,k+1),a),b),c)};
// ---- 不規則なかたまり。box=1で球、小さいほど角ばる。col(p,n)->Color
F.lumpGeo=(rx,ry,rz,{box=1,amp=.08,freq=3,seed=1,detail=14,col}={})=>{
 let g=new THREE.IcosahedronGeometry(1,detail);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);
 const p=g.attributes.position,cs=[];
 for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)];const b=a.map(v=>Math.sign(v)*Math.pow(Math.abs(v),box));
  const k=1+amp*2*(noise(a[0]*freq+seed*9,a[1]*freq+5,a[2]*freq+3)-.5)+amp*.7*(noise(a[0]*freq*3+seed,a[1]*freq*3,a[2]*freq*3)-.5);
  p.setXYZ(i,b[0]*rx*k,b[1]*ry*k,b[2]*rz*k);
  if(col){const c=col(a,(f,o=0)=>noise(a[0]*f+seed+o,a[1]*f+o,a[2]*f));cs.push(c.r,c.g,c.b)}}
 if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();return g};
F.wet=(c,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,clearcoat:.6,clearcoatRoughness:.3},o));
F.lump=(rx,ry,rz,o={},m,p,parent)=>mesh(F.lumpGeo(rx,ry,rz,o),m||F.wet(o.col?0xffffff:(o.color??0xffffff),{vertexColors:!!o.col}),p||V(0,0,0),parent);
F.mix=(a,b,k)=>C(a).lerp(C(b),clamp(k));
F.lathe=(pts,m,p,parent,seg=56)=>{m.side=THREE.DoubleSide;return mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg),m,p||V(0,0,0),parent)};
F.group=(parent,p)=>{const g=new THREE.Group();if(p)g.position.copy(p);(parent||scene).add(g);return g};
F.tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
// ---- 台
F.floor=scene.children.find(o=>o.geometry?.parameters?.radius===30);
const wood=F.tex(1024,1024,(x,w,h)=>{const r=F.rng(3);for(let b=0;b<6;b++){const y=b*h/6;x.fillStyle=['#c08a55','#b67f4b','#c6925e','#b98350','#c28d59','#b47b48'][b];x.fillRect(0,y,w,h/6);
  for(let i=0;i<46;i++){x.strokeStyle=`rgba(90,50,20,${.05+.12*r()})`;x.lineWidth=1+2*r();const yy=y+r()*h/6;x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(w*.3,yy+14*r()-7,w*.6,yy+14*r()-7,w,yy);x.stroke()}
  x.fillStyle='rgba(60,30,10,.55)';x.fillRect(0,y,w,3)}});
F.table=F.group();{const m=mat(0xffffff,{map:wood,roughness:.62});const t=rbox(3.6,.12,3.0,.05,m,V(0,0,0),F.table);t.castShadow=false;t.renderOrder=10;F.floor.renderOrder=20;K.rim.visible=false}  // 奥の物を後に描いて、隠れる画素の計算を省く（見た目は同じ）
F.stage=()=>F.group(null,V(0,F.TOP,0));
// ---- 器
const steel=()=>new THREE.MeshStandardMaterial({color:0xdfe3e8,metalness:1,roughness:.22});
F.plate=(parent,r=.72,c=0xfdfbf5,p)=>{const o=F.lathe([[0,.02],[r*.62,.02],[r*.72,.04],[r,.1],[r+.01,.115],[r*.98,.12],[r*.7,.06],[r*.6,.045],[0,.045]],F.wet(c,{roughness:.25,clearcoat:1}),p,parent,72);o.renderOrder=5;return o};
F.bowl=(parent,r=.62,h=.42,c=0xfdfbf5,p)=>F.lathe([[0,0],[r*.45,0],[r*.5,.03],[r*.82,h*.45],[r,h],[r*.96,h+.012],[r*.92,h],[r*.75,h*.5],[r*.42,.06],[0,.05]],F.wet(c,{roughness:.25,clearcoat:1}),p,parent,72);
F.pot=(parent,r=.62,h=.46,c=0xb23a2e)=>{const g=F.group(parent);const m=F.wet(c,{roughness:.3,clearcoat:1});
 F.lathe([[0,0],[r*.92,0],[r,.06],[r,h],[r+.03,h+.015],[r+.03,h+.04],[r-.03,h+.04],[r-.045,h],[r-.05,.08],[r*.85,.04],[0,.04]],m,null,g,72);
 for(const s of [-1,1]){const t=mesh(new THREE.TorusGeometry(.1,.028,12,28,Math.PI),m,V(s*(r+.01),h*.78,0),g);t.rotation.set(Math.PI/2,0,-s*Math.PI/2);}
 return g};
F.pan=(parent,r=.66)=>{const g=F.group(parent);const m=new THREE.MeshStandardMaterial({color:0x34373d,metalness:.5,roughness:.45});
 F.lathe([[0,0],[r*.88,0],[r,.17],[r+.025,.18],[r-.02,.17],[r*.85,.03],[0,.03]],m,null,g,72);
 const h=rbox(.75,.05,.12,.024,mat(0x22242a),V(.62,.2,.62),g);h.rotation.y=-Math.PI/4;h.position.set(.74,.18,.74);return g};
F.cloche=(parent)=>{const g=F.group(parent);const m=steel();const pts=[];for(let i=0;i<=24;i++){const a=i/24*Math.PI/2;pts.push([.72*Math.cos(a),.62*Math.sin(a)])}
 pts.unshift([.77,.0],[.77,.02],[.72,.025]);F.lathe(pts,m,null,g,72);mesh(new THREE.SphereGeometry(.07,28,20),m,V(0,.7,0),g);mesh(new THREE.CylinderGeometry(.025,.035,.08,16),m,V(0,.63,0),g);return g};
// ---- 液面（ゆらぎ + 渦）
F.liquid=(parent,r,c,y,o={})=>{const g=new THREE.RingGeometry(.001,r,64,18);g.rotateX(-Math.PI/2);const m=F.wet(c,Object.assign({roughness:.25,clearcoat:.9},o));const L=mesh(g,m,V(0,y,0),parent);L.castShadow=false;
 const p=g.attributes.position,b=p.array.slice();
 L.wave=(t,a=.008,sw=0)=>{for(let i=0;i<p.count;i++){const x=b[i*3],z=b[i*3+2],d=Math.hypot(x,z),an=Math.atan2(z,x);
   p.setY(i,a*(Math.sin(x*14+t*4)+Math.sin(z*17-t*5))*.5+sw*Math.sin(d/r*16-an*2+t*5)*(1-d/r*.6))}p.needsUpdate=true;g.computeVertexNormals()};return L};
// ---- 落ちてくるもの（多数）。rest(i)->{p:Vector3,r:[x,y,z],s,c}
F.rain=(parent,geo,m,n,rest,{t0=0,dur=1,h=1.5,fall=.38,spread=.15,seed=1}={})=>{const M=new THREE.InstancedMesh(geo,m,n);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;parent.add(M);
 const r=F.rng(seed+40),R=[];for(let i=0;i<n;i++){const q=rest(i,r);R.push({...q,dx:(r()-.5)*spread,dz:(r()-.5)*spread,sp:3+4*r()});if(q.c!=null)M.setColorAt(i,C(q.c))}
 const o=new THREE.Object3D();
 M.at=(u,f)=>{for(let i=0;i<n;i++){const q=R[i],k=clamp((u-t0-dur*i/n)/fall);
   if(k<=0){o.scale.setScalar(.0001);o.position.copy(q.p)}else{const e=1-k*k;o.position.set(q.p.x+q.dx*e,q.p.y+h*e,q.p.z+q.dz*e);o.rotation.set(q.r[0]+q.sp*e,q.r[1],q.r[2]+q.sp*e);const s=q.s??1;Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);if(f)f(o,i,q)}
   o.updateMatrix();M.setMatrixAt(i,o.matrix)}M.instanceMatrix.needsUpdate=true};
 M.at(99);return M};
// ---- 1個を落とす（着地で少しつぶれる）
F.drop=(o,u,t0,to,{h=1.7,d=.42,spin=0,s=1}={})=>{const k=clamp((u-t0)/d);o.visible=k>0;o.position.set(to.x,to.y+h*(1-k*k),to.z);if(spin)o.rotation.y=(o.userData.ry||0)+spin*(1-k);
 const b=u-t0-d;const q=b>0?Math.exp(-b*7)*Math.sin(b*26)*.13:0;o.scale.set(s*(1+q*.6),s*(1-q),s*(1+q*.6))};
F.arc=(o,k,a,b,h)=>{k=clamp(k);o.position.lerpVectors(a,b,k);o.position.y+=h*4*k*(1-k)};
// ---- 湯気・炎（スプライト）
const puff=F.tex(128,128,(x)=>{const g=x.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
F.steam=(parent,{n=12,r=.4,y=.4,h=1.1,op=.32,c=0xffffff}={})=>{const S=[],q=F.rng(5);for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,transparent:true,depthWrite:false,color:c}));s.userData={x:(q()-.5)*2*r,z:(q()-.5)*2*r,o:q(),v:.7+.5*q()};parent.add(s);S.push(s)}
 return (t,k=1)=>S.forEach(s=>{const d=s.userData,f=(t*.4*d.v+d.o)%1;s.visible=k>.01;s.position.set(d.x+.08*Math.sin(t*2+d.o*9),y+h*f,d.z);s.scale.setScalar(.25+.55*f);s.material.opacity=op*k*Math.sin(Math.PI*f)})};
const flameT=F.tex(128,256,(x)=>{const g=x.createRadialGradient(64,180,4,64,150,100);g.addColorStop(0,'rgba(255,255,220,1)');g.addColorStop(.3,'rgba(255,190,50,.95)');g.addColorStop(.65,'rgba(255,80,10,.6)');g.addColorStop(1,'rgba(200,20,0,0)');x.fillStyle=g;x.beginPath();x.moveTo(64,4);x.bezierCurveTo(90,90,124,130,112,190);x.bezierCurveTo(100,250,28,250,16,190);x.bezierCurveTo(4,130,42,90,64,4);x.fill()});
F.fire=(parent,pts,s=.3)=>{const S=pts.map((p,i)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.center.set(.5,.1);o.position.copy(p);parent.add(o);return o});
 return (t,k=1)=>S.forEach((o,i)=>{const f=.8+.25*Math.sin(t*17+i*2.1)+.18*Math.sin(t*29+i*4.7);o.visible=k>.01;o.scale.set(s*.75*k,s*1.7*f*k,1);o.material.opacity=.9})};
// ---- 紙ふぶき
F.confetti=(parent)=>{const g=new THREE.PlaneGeometry(.05,.075),r=F.rng(8),n=90,M=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.5}),n);M.frustumCulled=false;parent.add(M);
 const cs=[0xffd23f,0xe63946,0x2a9d8f,0x4895ef,0xffffff,0xf77f00],D=[];for(let i=0;i<n;i++){M.setColorAt(i,C(cs[i%6]));D.push([(r()-.5)*2.2,r()*1.5,(r()-.5)*1.8,r()*6,.5+r()*.6])}const o=new THREE.Object3D();
 return u=>{M.visible=u>0;D.forEach((d,i)=>{const y=2.3+d[1]-d[4]*u*1.15;o.position.set(d[0]+.1*Math.sin(u*3+d[3]),y,d[2]);o.rotation.set(u*4+d[3],u*3+d[3],d[3]);o.scale.setScalar(y>.05?1:.0001);o.updateMatrix();M.setMatrixAt(i,o.matrix)});M.instanceMatrix.needsUpdate=true}};
// ---- 食材
F.meat=(rx,ry,rz,seed=1,raw=[0xd4685c,0xb94a45,0xf6ddcf])=>F.lump(rx,ry,rz,{box:.55,amp:.07,freq:2.6,seed,detail:26,col:(a,n)=>{const f=n(3.2)+.35*n(9,4);const c=F.mix(raw[0],raw[1],n(6,2));
  const cap=clamp((a[1]-.55)*5);const v=clamp((f-.86)*9);return c.lerp(C(raw[2]),Math.max(v,cap*.95))}});
F.garlic=(parent,s=1)=>{const g=F.group(parent);const m=F.wet(0xf8f1e4,{roughness:.5,clearcoat:.2});for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const c=mesh(new THREE.SphereGeometry(.075,20,16),m,V(.055*Math.cos(a),.075,.055*Math.sin(a)),g);c.scale.set(.85,1.15,.85)}
 const st=mesh(new THREE.CylinderGeometry(.014,.035,.12,12),m,V(0,.19,0),g);g.scale.setScalar(s);const w=F.group(parent);w.add(g);return w};
F.onion=(parent,c=0xd9a05b)=>{const g=F.group(parent);const pts=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;pts.push([.18*Math.sin(a)*(1+.05*Math.cos(a)),.17-.17*Math.cos(a)+(i>17?(i-17)*.02:0)])}F.lathe(pts,F.wet(c,{roughness:.35}),null,g,40);return g};
F.onionHalf=(parent,cs=[0xf6f3e6,0xe4e9c8])=>{const g=F.group(parent);const h=mesh(new THREE.SphereGeometry(.18,32,16,0,Math.PI*2,0,Math.PI/2),F.wet(0xe9d9a8),V(0,0,0),g);h.rotation.x=Math.PI;h.position.y=.16;for(let i=0;i<5;i++){const d=mesh(new THREE.CylinderGeometry(.178-.034*i,.178-.034*i,.008,36),F.wet(cs[i%2]),V(0,.16+.003*i,0),g)}return g};
F.tomato=(parent,s=1)=>{const g=F.group(parent);F.lump(.17,.145,.17,{amp:.03,freq:2,detail:16,color:0xd92818},F.wet(0xd92818,{roughness:.2,clearcoat:1}),V(0,.14,0),g);
 for(let i=0;i<5;i++){const l=mesh(new THREE.ConeGeometry(.018,.1,6),mat(0x3f7d2a),V(0,.285,0),g);const a=i/5*Math.PI*2;l.rotation.set(Math.PI/2*.95,0,0);l.rotation.order='YXZ';l.rotation.y=a;l.position.set(.045*Math.sin(a),.283,.045*Math.cos(a))}g.scale.setScalar(s);const w=F.group(parent);w.add(g);return w};
F.pepper=(parent,c=0x2f8a2f)=>{const g=F.group(parent);const G=new THREE.SphereGeometry(1,48,32),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);const k=1-.13*Math.pow(Math.abs(Math.sin(a*2)),4)*(.4+.6*Math.abs(y));const d=Math.hypot(x,z);const dip=y>0?-.25*Math.exp(-d*d*9):0;p.setXYZ(i,x*.15*k,(y+dip)*.2,z*.15*k)}G.computeVertexNormals();
 mesh(G,F.wet(c,{roughness:.18,clearcoat:1}),V(0,.2,0),g);mesh(new THREE.CylinderGeometry(.018,.026,.11,10),mat(0x5b8a3a),V(0,.39,0),g);return g};
F.jug=(parent)=>{const g=F.group(parent);F.lathe([[0,0],[.15,0],[.19,.06],[.19,.2],[.12,.34],[.14,.42],[.125,.42],[.105,.34],[.17,.2],[.17,.07],[0,.03]],F.wet(0xf3f6fa,{roughness:.15,clearcoat:1}),V(0,0,0),g,40);
 const h=mesh(new THREE.TorusGeometry(.1,.02,10,24,Math.PI),F.wet(0xf3f6fa),V(.17,.22,0),g);h.rotation.z=-Math.PI/2;return g};
F.stream=(parent,c)=>{const m=F.wet(c,{roughness:.15});const o=mesh(new THREE.CylinderGeometry(.028,.02,1,16),m,V(0,0,0),parent);o.between=(top,bot,k)=>{o.visible=k>0;const h=(top-bot)*clamp(k);o.scale.y=Math.max(.001,h);o.position.y=top-h/2};return o};
F.spoon=(parent,l=.95)=>{const g=F.group(parent);const m=mat(0xa9713f,{roughness:.6});const b=mesh(new THREE.SphereGeometry(.09,24,16),m,V(0,0,0),g);b.scale.set(1,.35,1.3);const h=mesh(new THREE.CylinderGeometry(.02,.026,l,12),m,V(0,l*.42,.3),g);h.rotation.x=.72;return g};
F.stir=(sp,t,r=.3,y=.1)=>{const a=t*3.4;sp.position.set(r*Math.cos(a),y,r*Math.sin(a));};
// ほぐした肉などの細い筋の山
F.strands=(parent,n,R,H,cols,{len=.13,th=.016,curl=1,opts}={})=>F.rain(parent,(()=>{const c=new THREE.CatmullRomCurve3([V(-len/2,0,0),V(-len*.15,th*1.1*curl,th*.8*curl),V(len*.2,-th*.4*curl,-th*.7*curl),V(len/2,th*.4,0)]);return new THREE.TubeGeometry(c,8,th,7)})(),F.wet(0xffffff,{roughness:.4}),n,(i,r)=>{const a=r()*6.283,d=R*Math.sqrt(r()),y=H*Math.pow(1-(d/R)**2,.8);return{p:V(d*Math.cos(a),y*(.45+.55*r())+th,d*Math.sin(a)),r:[(r()-.5)*.8,r()*6.283,(r()-.5)*.8],s:.75+.6*r(),c:cols[Math.floor(r()*cols.length)]}},opts);
// ---- 画面の部品（材料メモ・カウントダウン・正解の札）
const css=document.createElement('style');css.textContent=`
#fd{position:absolute;inset:0}
#fd .memo{position:absolute;top:1474px;left:50px;right:50px;display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
#fd .memo span{font-weight:900;font-size:34px;color:#4a2c12;background:#fff6df;border:4px solid #4a2c12;border-radius:14px;padding:3px 18px 7px;white-space:nowrap}
#fd .cnt{position:absolute;left:0;right:0;top:600px;text-align:center;font-weight:900;font-size:430px;line-height:1;color:#ffe14d;-webkit-text-stroke:36px #111;paint-order:stroke fill}
#fd .rank{position:absolute;left:60px;top:500px;width:250px;height:250px;border-radius:50%;background:#e63946;border:10px solid #ffe14d;color:#fff;font-weight:900;text-align:center;font-size:30px;line-height:1.1;padding-top:40px;box-shadow:0 10px 0 rgba(0,0,0,.25)}
.full3{position:absolute;inset:0;overflow:hidden}.full3 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#fd .cred{position:absolute;left:0;right:0;top:1470px;text-align:center;font-weight:800;font-size:27px;color:#fff;text-shadow:0 0 8px #000,0 0 8px #000}
#fd .cred b{display:inline-block;font-size:38px;font-weight:900;background:#c1121f;border-radius:14px;padding:4px 24px 9px;margin-bottom:12px;text-shadow:none}
#fd .photo{position:absolute;left:130px;right:130px;top:520px;height:780px;background:#fff;border-radius:26px;padding:22px 22px 66px;box-shadow:0 18px 50px rgba(0,0,0,.45)}
#fd .photo .win{width:100%;height:100%;overflow:hidden;border-radius:12px}#fd .photo img{width:100%;height:100%;object-fit:cover;display:block}
#fd .photo.full{left:90px;right:90px;top:535px;height:auto;padding-bottom:86px}#fd .photo.full .win,#fd .photo.full img{height:auto}
#fd .photo .real{position:absolute;right:44px;top:44px;font-weight:900;font-size:38px;color:#fff;background:#c1121f;border-radius:14px;padding:4px 22px 9px}
#fd .photo .note{position:absolute;right:28px;bottom:14px;font-size:27px;font-weight:700;color:#555}
#fd .photo.full .real{right:auto;left:22px;top:auto;bottom:14px;font-size:34px}#fd .photo.full .note{bottom:24px;font-size:25px;white-space:nowrap}
#fd .rank b{display:block;font-size:104px;line-height:1.05}`;document.head.appendChild(css);
const fd=document.createElement('div');fd.id='fd';document.getElementById('ov').appendChild(fd);
const memo=document.createElement('div');memo.className='memo';fd.appendChild(memo);const cnt=document.createElement('div');cnt.className='cnt';fd.appendChild(cnt);
const full=document.createElement('div');full.className='full3';full.style.display='none';document.getElementById('ov').prepend(full);  // 画面いっぱいの写真（見出し・字幕の下に敷く）
const cr=document.createElement('div');cr.className='cred';cr.style.display='none';fd.appendChild(cr);
const ph=document.createElement('div');ph.className='photo';ph.style.display='none';fd.appendChild(ph);
const rk=document.createElement('div');rk.className='rank';fd.appendChild(rk);
const tag=document.getElementById('tag');tag.textContent='世界の料理ベスト100 に入った一皿';Object.assign(tag.style,{left:'50%',right:'auto',top:'176px',transform:'translateX(-50%)',whiteSpace:'nowrap',fontSize:'34px',color:'#fff',background:'#c1121f',padding:'4px 28px 8px',borderRadius:'999px',letterSpacing:'.04em'});
F.overlay=(id,u,t,items,rank)=>{ if(rank.tag)tag.textContent=rank.tag; // items:[[場面,秒,文字]...]
 if(!memo.children.length)items.forEach(([,,x])=>{const e=document.createElement('span');e.textContent=x;memo.appendChild(e)});
 const off=['hook','cite','outro','ans','name','end'].includes(id);
 items.forEach(([s,d],i)=>{const e=memo.children[i],q=back((t-START[s]-d)/.35);const on=!off&&t>=START[s]+d;e.style.display=on?'':'none';e.style.transform=`scale(${Math.max(0,q)})`});
 const n={c3:'3',c2:'2',c1:'1'}[id];cnt.style.display=n?'':'none';if(n){cnt.textContent=n;const q=back(u/.25);cnt.style.transform=`scale(${.6+.4*q})`}
 document.getElementById('cap').style.visibility=n?'hidden':'visible';
 rk.style.display=id==='name'?'':'none';if(id==='name'){rk.innerHTML=`ベスト100<b>${rank.n}<small style="font-size:44px">位</small></b>`;const q=back((u-rank.t)/.4);rk.style.transform=`rotate(-8deg) scale(${Math.max(0,q)})`}
 K.hemi.intensity=.5;K.sun.intensity=id==='wait'?.7:2.05;scene.environmentIntensity=id==='wait'?.2:.4;
 tag.style.opacity=(id==='cite'||id==='outro')?0:1;
 if(rank.photos){const P=rank.photos,T0=START[P.ids[0]],v=t-T0,out=id==='cite'?clamp(u/.4):0,on=P.ids.includes(id)||(id==='cite'&&out<1);  // 画面いっぱいの写真を順番に {ids, list:[{img, at:出す秒, x:[始め,終わり]＝見せる横位置%, z:[始め,終わり]＝拡大, note}]}
  full.style.display=on?'':'none';cr.style.display=P.ids.includes(id)?'':'none';let solid=false;
  if(on){if(!full.children.length)P.list.forEach(q=>full.appendChild(q.img));full.style.opacity=1-out;const L=P.list,end=START.cite-T0;let cur=0;
   L.forEach((q,i)=>{const e=(L[i+1]?.at??end)+.4,k=clamp((v-q.at)/(e-q.at)),o=clamp((v-q.at)/.35);if(v>=q.at)cur=i;q.img.style.display=v>=q.at&&v<=e+.5?'':'none';q.img.style.opacity=o;q.img.style.objectPosition=`${lerp(q.x[0],q.x[1],k)}% 50%`;q.img.style.transform=`scale(${lerp(q.z[0],q.z[1],k)})`});
   solid=v>.4&&out===0;const h='<b>実物の写真</b><br>'+L[cur].note;if(cr.dataset.h!==h){cr.innerHTML=h;cr.dataset.h=h}}
  scene.visible=!solid}  // 写真で隠れている間は3Dを描かない（書き出しが速くなる）
 if(rank.photo){const P=rank.photo,on=P.ids.includes(id);ph.style.display=on?'':'none';  // 実物の写真 {img, ids:[出す場面], note, pos, full:切り抜かずに全体を見せる}
  if(on){const v=t-START[P.ids[0]],q=back(v/.45);if(!ph.firstChild){ph.innerHTML='<div class="win"></div><span class="real">実物の写真</span>'+(P.note?`<span class="note">${P.note}</span>`:'');ph.firstChild.appendChild(P.img);P.img.style.objectPosition=P.pos||'50% 50%';ph.classList.toggle('full',!!P.full)}
   ph.style.opacity=clamp(v/.12);ph.style.transform=`rotate(-1.5deg) scale(${.7+.3*q})`;if(!P.full)P.img.style.transform=`scale(${1+.008*v})`}}
};
F.START=START;F.scenes=Object.fromEntries(TIMED.scenes.map(s=>[s.id,s]));
return F}
