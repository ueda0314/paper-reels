// 電池シリーズ（ゴイク電池）の共通部品: 電池・稲妻・炎・火花・ボルタの電池・車・診断の場面
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos}=K;
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const group=(parent,p)=>{const g=new THREE.Group();if(p)g.position.copy(p);(parent||scene).add(g);return g};
const glow=(c,i=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
const metal=(c,r=.3)=>mat(c,{metalness:.75,roughness:r});
const glass=(o=.18,c=0xcfe8ff)=>new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.08,metalness:.1,depthWrite:false,side:THREE.DoubleSide});
const cyl=(r,h,m,p,parent,r2)=>mesh(new THREE.CylinderGeometry(r2??r,r,h,48),m,p,parent);
const boltPts=[[0.1,1],[-0.55,-0.12],[-0.05,-0.12],[-0.2,-1],[0.55,0.2],[0.05,0.2],[0.4,1]];
function bolt(size,parent,p){const g=group(parent,p);
 const sh=()=>{const s=new THREE.Shape();boltPts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*size,y*size));s.closePath();return s};
 const a=mesh(new THREE.ExtrudeGeometry(sh(),{depth:size*.16,bevelEnabled:true,bevelSize:size*.13,bevelThickness:size*.02,bevelSegments:2}),mat(0x111111),V(0,0,-size*.2),g);
 const b=mesh(new THREE.ExtrudeGeometry(sh(),{depth:size*.2,bevelEnabled:false}),glow(0xffd400,.7),V(0,0,-size*.12),g);a.castShadow=b.castShadow=false;return g}
// 文字つきの札（カメラ側 +z を向く）
function plate(txt,w,h,parent,p,o={}){const g=group(parent,p);rbox(w,h,o.d??0.05,0.02,mat(o.bg??0xffffff),V(0,0,0),g);
 const f=mesh(new THREE.PlaneGeometry(w*.96,h*.94),new THREE.MeshStandardMaterial({roughness:.7,map:canvasTex(1024,Math.round(1024*h/w),(c,W,H)=>{c.fillStyle='#'+new THREE.Color(o.bg??0xffffff).getHexString();c.fillRect(0,0,W,H);c.fillStyle=o.fg??'#111';const L=txt.split('\n');let s=H/L.length*.78;c.textAlign='center';c.textBaseline='middle';
  const fit=()=>{c.font=`900 ${s}px JP, sans-serif`};fit();while(Math.max(...L.map(l=>c.measureText(l).width))>W*.92){s*=.94;fit()}L.forEach((l,i)=>c.fillText(l,W/2,H*(i+.5)/L.length+s*.03))})}),V(0,0,(o.d??0.05)/2+0.003),g);f.castShadow=false;return g}
// 単三ふうの電池（立てた状態、底が y=0）。label は胴に巻く文字
function battery(r,h,parent,p,o={}){const g=group(parent,p);
 const tex=canvasTex(1024,Math.round(1024*h/(2*Math.PI*r)),(c,W,H)=>{c.fillStyle=o.body??'#23263a';c.fillRect(0,0,W,H);c.fillStyle=o.top??'#e0a23a';c.fillRect(0,0,W,H*.27);
  c.fillStyle=o.fg??'#fff';c.textAlign='center';c.textBaseline='middle';const t=o.label??'';for(const x of [W*.25,W*.75]){let s=Math.min(H*.3,W*.2);c.font=`900 ${s}px JP, sans-serif`;while(c.measureText(t).width>W*.24){s*=.93;c.font=`900 ${s}px JP, sans-serif`}c.fillText(t,x,H*.62);c.fillStyle='#111';c.font=`900 ${Math.min(H*.2,W*.14)}px JP, sans-serif`;c.fillText('＋',x,H*.14);c.fillStyle=o.fg??'#fff'}});
 const m=new THREE.MeshStandardMaterial({map:tex,roughness:.35,metalness:.25});const b=mesh(new THREE.CylinderGeometry(r,r,h*.94,64,1,true),m,V(0,h*.47,0),g);b.rotation.y=o.rot??Math.PI/2;
 cyl(r*.97,h*.02,metal(0xc9ced6),V(0,h*.945,0),g);cyl(r*.97,h*.02,metal(0xc9ced6),V(0,h*.01,0),g);cyl(r*.34,h*.06,metal(0xdfe3e8),V(0,h*.97,0),g);g.body=b;return g}
// 炎
function fire(parent,p,n=9,size=1){const g=group(parent,p);const f=[];for(let i=0;i<n;i++){const c=[0xff3b1f,0xff7a00,0xffc400][i%3];const m=mesh(new THREE.ConeGeometry(.13*size,.5*size,14),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1,transparent:true,opacity:.92}),null,g);m.castShadow=false;f.push(m)}
 const l=new THREE.PointLight(0xff7a1a,0,5);l.position.set(0,.5*size,.5);g.add(l);
 g.set=(k,t)=>{g.visible=k>0.01;l.intensity=k*(7+2*Math.sin(t*23));f.forEach((m,i)=>{const a=i*2.4,r=.17*size*Math.sqrt(i/n);const s=k*(.75+.35*Math.sin(t*(9+i%4)+i*1.7));m.scale.set(k*(1.2-i/n*.5),Math.max(.01,s*(1.5-i/n*.7)),k);m.position.set(Math.cos(a)*r,.25*size*m.scale.y,Math.sin(a)*r);m.rotation.z=.18*Math.sin(t*7+i)})};g.set(0,0);return g}
// 煙・泡などの粒
function puffs(n,parent,m,r=.08){const a=[];for(let i=0;i<n;i++){const o=mesh(new THREE.SphereGeometry(r,16,12),m,null,parent);o.castShadow=false;a.push(o)}return a}
// ○ と ×
function maru(size,parent,p){const g=group(parent,p);const m=mesh(new THREE.TorusGeometry(size,size*.2,16,48),mat(0x111111),null,g);const n=mesh(new THREE.TorusGeometry(size,size*.12,16,48),glow(0xffffff,.5),V(0,0,size*.12),g);m.castShadow=n.castShadow=false;return g}
function batsu(size,parent,p){const g=group(parent,p);for(const s of [1,-1]){const a=rbox(size*2.4,size*.46,size*.2,.02,mat(0x111111),V(0,0,0),g);a.rotation.z=s*Math.PI/4;const b=rbox(size*2.2,size*.22,size*.24,.01,glow(0xffffff,.5),V(0,0,size*.02),g);b.rotation.z=s*Math.PI/4;a.castShadow=b.castShadow=false}return g}
const pop=(o,k)=>{o.visible=k>0;o.scale.setScalar(Math.max(.001,back(k)))};
// ボルタの電池: 銀・厚紙・亜鉛 を n 段
function pile(n,r,parent,p,frame=true){const g=group(parent,p);const D=[];const mS=metal(0xdde3ea,.18),mP=mat(0xc79a62,{roughness:.9}),mZ=metal(0x6d7f95,.45);const h=[.05,.06,.05];let y=.1;
 cyl(r*1.6,.08,mat(0x7a4a24),V(0,.04,0),g);
 for(let i=0;i<n;i++)[mZ,mP,mS].forEach((m,j)=>{const d=cyl(r*(j===1?.93:1),h[j]*.92,m,V(0,y+h[j]/2,0),g);d.userData.y=d.position.y;D.push(d);y+=h[j]});
 if(frame){for(const a of [0.3,2.4,4.5])limb(V(Math.cos(a)*r*1.18,.08,Math.sin(a)*r*1.18),V(Math.cos(a)*r*1.18,y+.1,Math.sin(a)*r*1.18),.018,glass(.5),g);const top=cyl(r*1.35,.05,mat(0x7a4a24),V(0,y+.13,0),g);g.cap=top}
 g.D=D;g.H=y;return g}
// 人の手を目標へ（person はローカル -x 向き）
const L1=.48,L2=.5;
function reach(P,i,lp){const sy=P.headY-.44;const dx=-(lp.x-.02),dy=-(lp.y-sy);const d=clamp(Math.hypot(dx,dy),.12,L1+L2-.01);const e=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));const a=Math.atan2(dx,dy)-Math.atan2(L2*Math.sin(e),L1+L2*Math.cos(e));P.pose(i,a,e)}
// 車（-x 向き）。o.clear=true で車体を透かす
function car(parent,p,o={}){const g=group(parent,p);const M=o.clear?glass(.28,0x9cc9f5):mat(o.col??0x2a9d8f,{roughness:.3,metalness:.2});
 const sh=new THREE.Shape();sh.moveTo(-1.5,.32);sh.lineTo(-1.52,.62);sh.quadraticCurveTo(-1.45,.78,-.95,.84);sh.quadraticCurveTo(-.55,1.32,-.1,1.34);sh.lineTo(.55,1.32);sh.quadraticCurveTo(1.0,1.2,1.25,.86);sh.quadraticCurveTo(1.5,.82,1.5,.6);sh.lineTo(1.48,.32);sh.closePath();
 const b=mesh(new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:true,bevelSize:.06,bevelThickness:.08,bevelSegments:4,curveSegments:16}),M,V(0,0,-.55),g);if(o.clear)b.castShadow=false;
 if(!o.clear){const w=new THREE.Shape();w.moveTo(-.72,.88);w.quadraticCurveTo(-.45,1.24,-.1,1.26);w.lineTo(.5,1.25);w.quadraticCurveTo(.82,1.14,1.0,.88);w.closePath();const win=mesh(new THREE.ExtrudeGeometry(w,{depth:1.3,bevelEnabled:false}),mat(0x1b2a41,{roughness:.1,metalness:.4}),V(0,0,-.65),g);rbox(.05,.42,1.32,.01,M,V(.12,1.06,0),g)}
 g.wh=[];for(const x of [-.92,.92])for(const z of [-.56,.56]){const w=cyl(.29,.2,mat(0x1d1f2b),V(x,.29,z),g);w.rotation.x=Math.PI/2;const c=cyl(.16,.22,metal(0xd5dae0),V(x,.29,z),g);c.rotation.x=Math.PI/2;g.wh.push(w)}
 return g}
const scr=(x,y)=>V(x,y,.5).unproject(camera);
const cue=(s,q)=>{const k=s.say.indexOf(q);if(k<0)console.log('[cue?]',s.id,q);return Math.max(0,k)/s.say.length*s.dur};
const tagger=(L,u)=>(k,txt,cls,w,at,o={})=>{const end=o.end??1e9;L[k]=[txt,cls,w,eout((u-at)/.25)*(1-clamp((u-end)/.2)),o.dy||0,(o.sc||1)*back((u-at)/.35),!!o.bub]};
// ---------- 締め: 電池を診断するイメージ（実際の製品の形ではない）
const G=group();const big=battery(.42,1.5,G,V(0,.55,0),{label:'電池',body:'#20344f',top:'#37b48f'});
cyl(.75,.12,mat(0xffffff),V(0,.06,0),G);cyl(.6,.4,mat(0xe9edf2),V(0,.32,0),G);
const ring=mesh(new THREE.TorusGeometry(.62,.035,16,64),glow(0x23d5ab,1.4),V(0,1,0),G);ring.rotation.x=Math.PI/2;ring.castShadow=false;
const disc=mesh(new THREE.CircleGeometry(.6,48),new THREE.MeshBasicMaterial({color:0x23d5ab,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}),null,G);disc.rotation.x=Math.PI/2;disc.castShadow=false;
const gauge=group(G,V(0,2.6,0));rbox(1.5,.42,.12,.06,mat(0x1d2338),V(0,0,0),gauge);rbox(.07,.18,.1,.02,mat(0x1d2338),V(.79,0,0),gauge);const cells=[];for(let i=0;i<8;i++)cells.push(rbox(.145,.3,.06,.02,glow(0x23d5ab,.6),V(-.61+i*.174,0,.06),gauge));
const rays=group(G);
const GOIKU_SHOT=[V(-1.2,2.6,8.9),V(0,1.62,0),V(-.4,2.4,8.2),V(0,1.62,0),'mint',38];
function goiku(u,L,s,label='電池の状態を数値に'){const y=1.3+.65*Math.sin(u*2.2-1.4);ring.position.y=disc.position.y=y;big.rotation.y=.25*Math.sin(u*.8);
 cells.forEach((c,i)=>{const q=clamp((u-.5-i*.16)/.2);c.visible=q>0&&i<6;c.scale.setScalar(Math.max(.01,back(q)))});gauge.position.y=2.6+.03*Math.sin(u*2);
 const tag=tagger(L,u);tag('g',label,'teal',scr(0,-.56),1.0,{sc:1.2});tag('i','イメージ図','',scr(.74,.40),.3,{sc:.62})}
return {canvasTex,group,glow,metal,glass,cyl,bolt,plate,battery,fire,puffs,maru,batsu,pop,pile,reach,car,scr,cue,tagger,goiku,GOIKU:G,GOIKU_SHOT,gauge}
}
