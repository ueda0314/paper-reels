// Hubel & Wiesel (1959): one cell in the cat's visual cortex, dots vs. the shadow of a glass slide's edge -> image AI -> phone
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c:c.getContext('2d'),t,w,h}};
const panel=(w,h,tex,p,parent)=>{const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),p,parent);o.castShadow=o.receiveShadow=false;return o};
const G=()=>{const g=new THREE.Group();scene.add(g);return g};
const dark=mat(0x2b2d42,{roughness:.4}),white=mat(0xffffff);
const px=(x,y)=>V(x/540-1,1-y/960,.5).unproject(camera);
// ---------- projection screen
const lab=G();const SW=2.3,SH=1.14,SY=1.88,SZ=-.6;
const S=canvas(920,456);rbox(SW+.14,SH+.14,.08,.03,dark,V(0,SY,SZ-.05),lab);panel(SW,SH,S.t,V(0,SY,SZ),lab);
for(const x of [-.9,.9])limb(V(x,SY-.7,SZ-.06),V(x*1.1,.05,SZ-.1),.035,dark,lab);
function drawScreen(o){const c=S.c;c.fillStyle='#fdf8e6';c.fillRect(0,0,S.w,S.h);c.save();c.fillStyle='#111';
 if(o.dot){c.beginPath();c.arc(o.dot[0],o.dot[1],o.dot[2]||46,0,7);c.fill()}
 if(o.line){const [x,y,a,w,al]=o.line;c.save();c.globalAlpha=al??1;c.translate(x,y);c.rotate(a);c.fillRect(-w/2,-(o.len||900)/2,w,o.len||900);c.restore()}
 c.restore();S.t.needsUpdate=true}
// ---------- glass slide with a black dot
const slide=G();const glassM=new THREE.MeshStandardMaterial({color:0x9fd8ee,transparent:true,opacity:.38,roughness:.05,depthWrite:false});
const edgeM=new THREE.MeshStandardMaterial({color:0x3f9dbf,emissive:0x2c86a8,emissiveIntensity:.4});const leftM=edgeM.clone();
rbox(1.0,.62,.03,.01,glassM,V(0,0,0),slide).castShadow=false;
for(const y of [-.31,.31])rbox(1.0,.022,.04,.008,edgeM,V(0,y,0),slide);rbox(.022,.64,.04,.008,edgeM,V(.5,0,0),slide);const leftE=rbox(.03,.64,.045,.008,leftM,V(-.5,0,0),slide);
const dot=mesh(new THREE.CircleGeometry(.085,32),mat(0x111111,{side:THREE.DoubleSide}),V(.05,0,.022),slide);
// ---------- sleeping cat (faces +z)
const cat=G();const fur=mat(0xe9a15b,{roughness:.85}),fur2=mat(0xfff1dc,{roughness:.85}),stripe=mat(0xb96f2e,{roughness:.85}),pink=mat(0xf4a3a3),ink=mat(0x3a2414);
rbox(1.7,.16,.95,.08,mat(0x7aa5c9,{roughness:.9}),V(0,.08,0),cat);
{const b=mesh(new THREE.SphereGeometry(1,48,32),fur,V(.18,.42,-.06),cat);b.scale.set(.62,.34,.38);
 for(const x of [.12,.32,.52]){const t=mesh(new THREE.TorusGeometry(.345,.022,10,40,Math.PI*.8),stripe,V(x,.42,-.06),cat);t.rotation.set(0,Math.PI/2,0);t.rotateZ(Math.PI*.1);const k=Math.sqrt(1-((x-.18)/.62)**2);t.scale.set(k*1.1,k,1)}
 const tail=new THREE.CatmullRomCurve3([V(.75,.3,.0),V(.86,.24,.25),V(.55,.24,.42),V(.15,.23,.42)]);mesh(new THREE.TubeGeometry(tail,40,.07,14),fur,null,cat);mesh(new THREE.SphereGeometry(.07,16,12),fur2,V(.15,.23,.42),cat);
 for(const x of [-.55,-.28]){const p=mesh(new THREE.SphereGeometry(1,20,14),fur2,V(x,.23,.4),cat);p.scale.set(.1,.07,.13)}}
const ch=new THREE.Group();ch.position.set(-.42,.47,.22);cat.add(ch);
{const h=mesh(new THREE.SphereGeometry(.3,40,28),fur,V(0,0,0),ch);h.scale.set(1.12,.95,.9);
 for(const s of [-1,1]){const e=mesh(new THREE.ConeGeometry(.12,.22,24),fur,V(.2*s,.28,0),ch);e.rotation.z=-.3*s;e.scale.z=.6;const i=mesh(new THREE.ConeGeometry(.07,.15,20),pink,V(.2*s,.27,.045),ch);i.rotation.z=-.3*s;i.scale.z=.5;
  const eye=mesh(new THREE.TorusGeometry(.055,.012,8,20,Math.PI),ink,V(.125*s,.03,.262),ch);eye.rotation.z=Math.PI;eye.castShadow=false;
  for(const y of [-.03,-.09])limb(V(.17*s,-.06+y*.3,.24),V(.42*s,-.05+y*1.1,.2),.006,ink,ch)}
 const m=mesh(new THREE.SphereGeometry(1,20,14),fur2,V(0,-.09,.215),ch);m.scale.set(.13,.09,.09);const n=mesh(new THREE.SphereGeometry(.03,14,10),pink,V(0,-.045,.3),ch);n.scale.set(1.2,.8,.6);
 for(const x of [-.07,0,.07]){const q=limb(V(x,.16,.235),V(x*1.1,.25,.17),.014,stripe,ch)}}
// ---------- nerve cell
function cell(r,parent,seed=1){const g=new THREE.Group();(parent||scene).add(g);const m=new THREE.MeshStandardMaterial({color:0x8d7bd8,emissive:0xffb800,emissiveIntensity:0,roughness:.45});
 mesh(new THREE.SphereGeometry(r,40,28),m,null,g);const nu=mesh(new THREE.SphereGeometry(r*.42,24,18),mat(0xfff3c4),V(0,0,r*.68),g);nu.castShadow=false;
 for(let i=0;i<7;i++){const a=i/7*6.283+seed*.7,l=r*(1.9+.35*Math.sin(i*5+seed));const d=V(Math.cos(a),Math.sin(a),.15*Math.sin(i*3));
  const mid=d.clone().multiplyScalar(l*.62).add(V(-d.y,d.x,0).multiplyScalar(r*.18));const cu=new THREE.CatmullRomCurve3([d.clone().multiplyScalar(r*.8),mid,d.clone().multiplyScalar(l)]);
  mesh(new THREE.TubeGeometry(cu,16,r*.12,10),m,null,g);const e=d.clone().multiplyScalar(l);
  for(const q of [-.5,.5]){const f=V(Math.cos(a+q),Math.sin(a+q),0).multiplyScalar(r*.45).add(e);limb(e,f,r*.075,m,g)}}
 return {g,m,r}}
const PUR=new THREE.Color(0x8d7bd8),HOT=new THREE.Color(0xff9500),glow=(m,k)=>{m.color.copy(PUR).lerp(HOT,clamp(k));m.emissive.setHex(0xff7a00);m.emissiveIntensity=.45*k};
const C=cell(.19,lab,1);C.g.position.set(-.55,.86,.2);
const ring=mesh(new THREE.TorusGeometry(.5,.012,10,60),new THREE.MeshBasicMaterial({color:0xffc400,transparent:true}),V(-.55,.86,.2),lab);ring.castShadow=false;
// ---------- loudspeaker
const sp=new THREE.Group();sp.position.set(.68,.82,.2);lab.add(sp);rbox(.56,.66,.4,.05,mat(0x6b4a34),V(0,0,0),sp);
const cone=mesh(new THREE.CylinderGeometry(.2,.09,.08,40,1,true),mat(0x22223b,{side:THREE.DoubleSide}),V(0,-.03,.2),sp);cone.rotation.x=Math.PI/2;const cap=mesh(new THREE.SphereGeometry(.08,24,16),mat(0xb8bec6),V(0,-.03,.19),sp);const rimS=mesh(new THREE.TorusGeometry(.205,.018,10,48),mat(0xb8bec6),V(0,-.03,.235),sp);
const waves=[0,1,2].map(()=>{const o=mesh(new THREE.TorusGeometry(.26,.016,8,60),new THREE.MeshBasicMaterial({color:0xffc400,transparent:true}),V(0,-.03,.3),sp);o.castShadow=false;return o});
const mkWire=(a,b)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,V(lerp(a.x,b.x,.35),.56,.24),V(lerp(a.x,b.x,.7),.56,.24),b]),50,.016,8),mat(0x3d405b),null,lab);
const wire=mkWire(V(-.4,.78,.2),V(.42,.68,.2));
const wireC=new THREE.CatmullRomCurve3([V(-.4,.78,.24),V(-.11,.56,.28),V(.17,.56,.28),V(.42,.68,.24)]);
const pulses=[0,1,2].map(()=>{const o=mesh(new THREE.SphereGeometry(.04,16,12),new THREE.MeshBasicMaterial({color:0xffd400}),null,lab);o.castShadow=false;return o});
// how strongly the cell fires (0..1) -> glow, pulses along the wire, sound rings
function fire(k,t){const f=k*(Math.sin(t*61)>-.2?1:.45);glow(C.m,f);C.g.scale.setScalar(1+.07*f*Math.sin(t*50));ring.visible=k>.05;ring.scale.setScalar(1+.25*((t*3)%1));ring.material.opacity=(1-(t*3)%1)*k;
 pulses.forEach((p,i)=>{p.visible=k>.05;p.position.copy(wireC.getPoint((t*2.2+i/3)%1))});cap.position.z=.19+.03*f*Math.sin(t*70);
 waves.forEach((w,i)=>{const q=(t*2+i/3)%1;w.visible=k>.05;w.scale.setScalar(1+1.1*q);w.position.z=.3+.25*q;w.material.opacity=(1-q)*k})}
// ---------- simple cells -> complex cell
const hier=G();const small=[-.99,-.33,.33,.99].map((x,i)=>{const c=cell(.11,hier,i+2);c.g.position.set(x*.98,1.72,0);const T=canvas(160,160),q=T.c;q.fillStyle='#fff';q.fillRect(0,0,160,160);q.strokeStyle='#111';q.lineWidth=12;q.strokeRect(0,0,160,160);q.lineWidth=16;q.beginPath();q.moveTo(50+i*20,25);q.lineTo(50+i*20-24,135);q.stroke();T.t.needsUpdate=true;panel(.4,.4,T.t,V(x*.98,2.28,0),hier);return c});
const bigC=cell(.24,hier,1);bigC.g.position.set(0,.85,.1);
const hc=small.map(c=>{const a=c.g.position.clone().add(V(0,-.12,0)),b=V(c.g.position.x*.25,1.1,.05);const cu=new THREE.CatmullRomCurve3([a,a.clone().lerp(b,.5).add(V(c.g.position.x*.12,0,0)),b]);mesh(new THREE.TubeGeometry(cu,30,.02,8),mat(0x6d5fb0),null,hier);const p=mesh(new THREE.SphereGeometry(.05,16,12),new THREE.MeshBasicMaterial({color:0xffd400}),null,hier);p.castShadow=false;return {cu,p}});
// ---------- layered network: picture -> pieces of line -> answer
function network(draw,ans){const g=G();const back_=(w,h,p)=>rbox(w+.07,h+.07,.06,.03,dark,p.clone().add(V(0,0,-.035)),g);
 const A=canvas(400,400);draw(A.c);A.t.needsUpdate=true;const pA=V(0,1.99,0);back_(.8,.8,pA);panel(.8,.8,A.t,pA,g);
 const rows=[];[[1.33,5,.35,0],[.89,3,.38,1]].forEach(([y,n,w,lv])=>{const r=[];for(let i=0;i<n;i++){const T=canvas(160,160),q=T.c;q.fillStyle='#fff';q.fillRect(0,0,160,160);q.strokeStyle='#111';q.lineWidth=lv?13:18;q.lineCap='round';
   if(!lv){q.translate(80,80);q.rotate(i*Math.PI/5);q.beginPath();q.moveTo(-55,0);q.lineTo(55,0);q.stroke()}else ans.parts[i](q);T.t.needsUpdate=true;
   const h=new THREE.Group();h.position.set((i-(n-1)/2)*(lv?.62:.5),y,0);g.add(h);rbox(w+.05,w+.05,.05,.02,dark,V(0,0,-.03),h);panel(w,w,T.t,V(0,0,.002),h);r.push(h)}rows.push(r)});
 const lines=[];const ln=(a,b,k)=>{const o=limb(a,b,.008,new THREE.MeshBasicMaterial({color:0x7d8597}),g);o.castShadow=false;o.userData.k=k;lines.push(o)};
 rows[0].forEach(h=>ln(V(0,1.6,-.08),h.position.clone().add(V(0,.18,-.08)),0));rows[0].forEach(a=>rows[1].forEach(b=>ln(a.position.clone().add(V(0,-.18,-.08)),b.position.clone().add(V(0,.2,-.08)),1)));
 return {g,rows,upd(u,t0,t1){rows[0].forEach((h,i)=>h.scale.setScalar(Math.max(.001,back((u-t0-i*.1)/.35))));rows[1].forEach((h,i)=>h.scale.setScalar(Math.max(.001,back((u-t1-i*.12)/.35))));lines.forEach(l=>l.visible=u>(l.userData.k?t1:t0)+.1)}}}
const arc=(q,...a)=>{q.beginPath();q.arc(...a);q.stroke()},poly=(q,p)=>{q.beginPath();p.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x,y));q.stroke()};
const net2=network(c=>{c.fillStyle='#fff';c.fillRect(0,0,400,400);c.fillStyle='#111';c.font='900 330px JP, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('2',200,205)},
 {parts:[q=>arc(q,80,90,45,Math.PI,Math.PI*2),q=>poly(q,[[120,30],[40,130]]),q=>poly(q,[[30,110],[130,110]])]});
function catFace(c){c.fillStyle='#cfe6f7';c.fillRect(0,0,400,400);c.lineWidth=9;c.strokeStyle='#5a3513';c.fillStyle='#e9a15b';for(const s of [-1,1]){c.beginPath();c.moveTo(200+s*130,190);c.lineTo(200+s*125,60);c.lineTo(200+s*35,125);c.closePath();c.fill();c.stroke()}
 c.beginPath();c.ellipse(200,230,142,122,0,0,7);c.fill();c.stroke();c.fillStyle='#2b1a0c';for(const s of [-1,1]){c.beginPath();c.ellipse(200+s*58,210,16,24,0,0,7);c.fill()}
 c.fillStyle='#e77';c.beginPath();c.moveTo(182,250);c.lineTo(218,250);c.lineTo(200,270);c.fill();c.lineWidth=6;for(const s of [-1,1]){c.beginPath();c.arc(200+s*18,272,18,0,Math.PI);c.stroke();for(const y of [250,275]){c.beginPath();c.moveTo(200+s*80,y+4);c.lineTo(200+s*170,y-8+(y-250));c.stroke()}}}
const netC=network(catFace,{parts:[q=>poly(q,[[30,125],[80,30],[130,125]]),q=>{arc(q,80,80,48,0,7);q.fillStyle='#111';q.beginPath();q.arc(80,80,18,0,7);q.fill()},q=>{for(const y of [45,80,115])poly(q,[[25,y],[135,y+(y-80)*.4]])}]});
// ---------- phone with a photo of three people
const phone=G();rbox(1.12,2.16,.12,.09,mat(0x1b1d2b,{roughness:.3,metalness:.3}),V(0,0,0),phone);
const P=canvas(600,1200);panel(1.0,2.0,P.t,V(0,0,.0625),phone);
const FACES=[[165,560,78],[425,600,78],[300,850,88]];
function drawPhone(k){const c=P.c;c.fillStyle='#a9d8f5';c.fillRect(0,0,600,1200);c.fillStyle='#fff';for(const [x,y,r] of [[130,190,50],[190,175,65],[255,195,45],[440,290,45],[495,280,55]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 c.fillStyle='#8cc57d';c.fillRect(0,720,600,480);const col=[['#2a9d8f','#2b2118'],['#e76f51','#5a3513'],['#457b9d','#111']];
 FACES.forEach(([x,y,r],i)=>{c.fillStyle=col[i][0];c.beginPath();c.roundRect(x-r*1.15,y+r*.95,r*2.3,520,r*.8);c.fill();c.fillStyle='#ffdcbf';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=col[i][1];c.beginPath();c.arc(x,y,r*1.04,Math.PI*1.03,Math.PI*1.97);c.fill();
  c.fillStyle='#111';for(const s of [-1,1]){c.beginPath();c.ellipse(x+s*r*.36,y+r*.12,r*.09,r*.14,0,0,7);c.fill()}c.strokeStyle='#111';c.lineWidth=6;c.beginPath();c.arc(x,y+r*.3,r*.32,.3,2.84);c.stroke()});
 FACES.forEach(([x,y,r],i)=>{const q=back((k-i*.22)/.3);if(k-i*.22<=0)return;const s=r*1.4*(2-q);c.strokeStyle='#111';c.lineWidth=20;c.strokeRect(x-s,y-s,2*s,2*s);c.strokeStyle='#ffe14d';c.lineWidth=11;c.strokeRect(x-s,y-s,2*s,2*s)});P.t.needsUpdate=true}
const F=36;
const front=(z0=7.7,z1=7.2,bg='sky')=>[V(.5,1.55,z0),V(0,1.38,0),V(.2,1.5,z1),V(0,1.38,0),bg,F];
const SHOTS={hook:[V(0,1.6,7.8),V(0,1.3,0),V(0,1.55,7.2),V(0,1.3,0),'dark',F],title:front(8.2,7.5,'cream'),setup:front(7.8,7.3,'mint'),dots:front(7.5,7.2,'sky'),predict:front(7.5,7.2,'lav'),result:front(7.2,6.9,'rose'),
 edge:front(7.2,7.0,'cream'),orient:front(7.4,7.2,'mint'),interp:[V(0,1.6,7.8),V(0,1.36,0),V(0,1.55,7.4),V(0,1.36,0),'lav',F],fuku:[V(.5,1.6,7.7),V(0,1.36,0),V(0,1.5,7.2),V(0,1.36,0),'cream',F],ai:[V(-.5,1.6,7.7),V(0,1.36,0),V(0,1.5,7.2),V(0,1.36,0),'sky',F],
 phone:[V(.6,1.6,7.6),V(0,1.34,0),V(.1,1.5,6.9),V(0,1.34,0),'mint',F],end:[V(.3,1.7,4.6),V(0,1.42,0),V(0,1.6,4.0),V(0,1.42,0),'dark',F],cite:front(8.2,7.6,'cream')};
const TILT=.22;
function update(id,u,t,s){const L={};const on=(o,v)=>o.visible=v;
 on(lab,['title','setup','dots','predict','result','edge','orient','cite','outro'].includes(id));const catLab=['title','setup','cite','outro'].includes(id);
 on(cat,id==='hook'||catLab);on(slide,['hook','predict','result','edge','end'].includes(id));on(hier,id==='interp');hier.position.y=-.14;on(net2.g,id==='fuku');on(netC.g,id==='ai');on(phone,id==='hook'||id==='phone');
 on(C.g,!catLab);on(sp,id!=='title');on(wire,id!=='title');fire(0,t);leftM.emissive.setHex(0x2c86a8);leftM.emissiveIntensity=.4;phone.scale.setScalar(1);slide.scale.setScalar(1);slide.rotation.set(0,0,0);
 cat.scale.setScalar(1);ch.position.y=.47+.008*Math.sin(t*1.8);
 const tag=(k,txt,cls,w,at,o={})=>{L[k]=[txt,cls,w,eout((u-at)/.25)*(1-clamp((u-(o.end??1e9))/.2)),0,(o.sc||1)*back((u-at)/.35),!!o.bub]};
 if(id==='hook'){cat.position.set(0,.42,.2);cat.scale.setScalar(1.2);
  slide.position.set(lerp(-2.6,-.62,eio((u-1.0)/.8)),1.9,0);slide.rotation.set(0,.35+.1*Math.sin(t),.12);slide.scale.setScalar(.95);on(slide,u>1);
  const q=back((u-4.6)/.5);on(phone,u>4.6);phone.position.set(.62,1.88,0);phone.rotation.set(0,-.3+.08*Math.sin(t*1.3),0);phone.scale.setScalar(Math.max(.01,.43*q));drawPhone(u-5.6);
  if(u>4.8)L.a=['→','y',V(.12,1.88,.2),eout((u-4.8)/.25),0,1.3]}
 if(catLab){cat.position.set(-.42,.46,.35);cat.scale.setScalar(.82);drawScreen(id==='title'?{dot:[460,228,50]}:u<1.66||id!=='setup'?{dot:[460,228,50]}:u<2.6?{line:[460,228,TILT,26],len:380}:{dot:[300+90*Math.floor(u*2%4),228,34]});
  if(id==='title')cat.position.x=0;
  if(id==='title')tag('t','Hubel & Wiesel (1959)','',px(540,880),.3,{sc:.95});
  if(id==='setup'){fire(u>3.9&&u<6.5?1:0,t);tag('a','麻酔で眠っている','teal',px(390,1262),.3,{sc:.95});tag('b','バリバリ！','y',V(.7,1.32,.4),4.2,{sc:1.05})}}
 if(id==='dots'){const seq=[[460,228],[250,170],[660,320],[330,340],[620,150],[460,228]],i=Math.min(5,Math.floor(Math.max(0,u-.4)/1.05));drawScreen(u>.4?{dot:[...seq[i],i%2?34:52]}:{});
  const f=[1.5,3.1,4.4].some(a=>u>a&&u<a+.1)?.35:0;fire(f,t);tag('c','1つの脳細胞','',V(-.55,1.27,.3),.2,{sc:.9});tag('h','3〜4時間','y',V(.68,1.34,.4),2.24,{sc:1.05});tag('x','×','',V(-.12,1.12,.4),4.72,{sc:1.7})}
 if(['predict','result','edge'].includes(id)){ // slide moves in from the right; its left edge throws a line on the screen
  const q=id==='predict'?.6*eio((u-.86)/2.2):id==='result'?lerp(.6,1,eio((u-1.3)/1.05)):1;const x=lerp(2.1,.48,q)+(id==='predict'?.02*Math.sin(t*3):0);
  slide.position.set(x,1.86,.45);slide.rotation.set(0,-.06,-TILT);const lx=S.w/2+(x-.5-.2)/SW*S.w,vis=id!=='predict'&&u>(id==='result'?1.3:-1);
  drawScreen(vis?{line:[lx,228,TILT,15,.7]}:{});
  if(id==='predict'){tag('a','黒い点のガラス板','',px(700,1075),.9,{end:3.4});tag('q','？','y',V(-.1,1.2,.4),3.52,{sc:1.5})}
  if(id==='result'){const k=clamp((u-2.38)/.1);fire(k,t);tag('b','バリバリバリ！','y',V(.6,1.33,.45),2.5,{sc:1.1})}
  if(id==='edge'){const k=clamp((u-2.46)/.2);fire(.35+.65*k,t);leftM.emissive.setHex(k>0?0xffb800:0x2c86a8);leftM.emissiveIntensity=.4+k*(.8+.4*Math.sin(t*6));
   tag('a','点 ×','',V(.58,1.6,.5),1.18,{sc:1.05});tag('b','ふちの影 〇','y',V(-.7,1.95,-.3),2.6,{sc:1.05});tag('c','つまり「線」','y',px(545,1160),4.7,{sc:1.25})}}
 if(id==='orient'){const A=[[.0,Math.PI/2],[.75,-.8],[1.5,1.15],[2.2,-.3],[2.85,TILT]];let i=0;A.forEach((a,j)=>{if(u>=a[0])i=j});const a=i?lerp(A[i-1][1],A[i][1],eio((u-A[i][0])/.3)):A[0][1];drawScreen({line:[460,228,a,30],len:420});
  const k=clamp((u-3.0)/.1);fire(k,t);if(u<2.85)L.x=['×','',V(-.05,1.1,.4),1,0,1.5];tag('o','〇','y',V(-.05,1.13,.4),3.0,{sc:1.7})}
 if(id==='interp'){small.forEach((c,i)=>{const f=clamp((u-.72-i*.15)/.15)*(Math.sin(t*20+i*2)>0?1:.4);glow(c.m,f)});hc.forEach(({cu,p},i)=>{const q=(t*1.1+i*.13)%1;p.visible=u>1.6;p.position.copy(cu.getPoint(q))});
  const k=clamp((u-2.72)/.2);glow(bigC.m,k*(Math.sin(t*24)>-.2?1:.5));bigC.g.scale.setScalar(1+.05*k*Math.sin(t*24));
  tag('a','単純な細胞','',V(0,1.27,.4),.72,{sc:1});tag('b','複雑な細胞','y',V(.78,.72,.4),2.72,{sc:1})}
 if(id==='fuku'){net2.upd(u,1.54,3.08);tag('n','福島邦彦 (1980)','',px(540,1270),1.54,{sc:.95,end:5.1});tag('r','「2」！','y',px(540,1265),5.4,{sc:1.35})}
 if(id==='ai'){netC.upd(u,2.5,3.3);tag('r','「ネコ」！','y',px(540,1262),4.1,{sc:1.35})}
 if(id==='phone'){phone.position.set(0,1.4,0);phone.rotation.set(0,.12*Math.sin(t*.9),0);phone.scale.setScalar(.86);drawPhone(u-2.8)}
 if(id==='end'){slide.position.set(0,1.42,0);slide.rotation.set(-.08,.45*Math.sin(t*.7),-.1);slide.scale.setScalar(1.25);const k=clamp((u-2.1)/.3);leftM.emissive.setHex(k>0?0xffb800:0x2c86a8);leftM.emissiveIntensity=.4+k*(1.4+.5*Math.sin(t*5));
  tag('a','狙っていた点','',px(540,1190),.76,{sc:1,end:2.0});tag('b','ふちの「線」','y',px(540,1190),2.1,{sc:1.15})}
 return L}
// 声の間合い合わせ: 場面ごとの [今の声での秒, update() が使う秒]。声や速さを変えたら、言葉の切れ目に合わせてここだけ直す
const TEMPO={"hook":[[0,0],[1.2,1.24],[2.82,3.0],[4.24,4.76],[7.2,7.83]],"title":[[0,0],[2.32,2.28],[3.72,3.52],[4.83,5.01]],"setup":[[0,0],[1.64,1.66],[3.48,3.72],[5.0,5.24],[6.29,7.01]],"dots":[[0,0],[1.08,0.96],[2.08,1.76],[2.8,2.72],[4.74,4.72],[7.21,6.65]],"predict":[[0,0],[0.9,0.86],[3.24,3.52],[4.04,4.24],[5.55,5.97]],"result":[[0,0],[1.18,1.18],[2.44,2.38],[3.54,3.36],[5.1,5.44]],"edge":[[0,0],[1.28,1.18],[2.54,2.46],[3.88,3.78],[4.76,4.6],[5.58,5.18],[6.3,5.64],[7.03,6.47]],"orient":[[0,0],[1.38,1.34],[2.98,2.86],[4.46,4.77]],"interp":[[0,0],[0.76,0.72],[2.88,2.72],[4.72,4.46],[5.83,5.92]],"fuku":[[0,0],[1.6,1.54],[3.16,3.08],[4.58,4.54],[6.82,7.25]],"ai":[[0,0],[1.28,1.28],[2.58,2.5],[3.68,3.64],[5.17,5.32]],"phone":[[0,0],[0.92,0.76],[1.94,1.78],[5.26,5.35]],"end":[[0,0],[0.86,0.76],[2.36,2.1],[3.42,3.32],[4.62,4.44],[5.7,5.26],[6.78,5.74],[7.4,6.14],[8.49,7.54]]};
const tempo=(id,u)=>{const w=TEMPO[id];if(!w)return u;for(let i=1;i<w.length;i++)if(u<=w[i][0]){const [a,x]=w[i-1],[b,y]=w[i];return x+(y-x)*(u-a)/(b-a)}return w[w.length-1][1]+u-w[w.length-1][0]};
return {SHOTS,update:(id,u,t,s)=>update(id,tempo(id,u),t,s)};
}
