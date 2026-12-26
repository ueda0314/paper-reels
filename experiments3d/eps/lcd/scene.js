// Reinitzer (1888): cholesteryl benzoate "melts twice" -> liquid crystals -> displays -> phone
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,person}=K;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return {c:c.getContext('2d'),t,w,h}};
const panel=(w,h,tex,p,parent)=>{const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),p,parent);o.castShadow=o.receiveShadow=false;return o};
const G=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
const px=(x,y)=>V(x/540-1,1-y/960,.5).unproject(camera);
const dark=mat(0x2b2d42,{roughness:.4}),metal=mat(0xb8bec6,{metalness:.6,roughness:.3});
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// ---------- test tube, star card behind it, burner below. st: 0 powder .. 1 cloudy liquid .. 2 clear liquid
const rig=G();
const glass=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.2,roughness:.05,side:THREE.DoubleSide,depthWrite:false});
const R=.46;const prof=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;prof.push(new THREE.Vector2(R*Math.sin(a),R-R*Math.cos(a)))}prof.push(new THREE.Vector2(R,1.5),new THREE.Vector2(R+.05,1.54));
const tube=G(rig);tube.position.y=.98;const tg=mesh(new THREE.LatheGeometry(prof,56),glass,null,tube);tg.castShadow=false;tg.renderOrder=3;const lip=mesh(new THREE.TorusGeometry(R+.03,.022,10,56),mat(0xd8f0fb,{roughness:.1}),V(0,1.53,0),tube);lip.rotation.x=Math.PI/2;
const LH=1.0;const lp=prof.slice(0,15).map(p=>new THREE.Vector2(p.x*.94,p.y*.94+.03));lp.push(new THREE.Vector2(R*.94,LH),new THREE.Vector2(0,LH));
const liqM=new THREE.MeshStandardMaterial({color:0xf5f1e4,transparent:true,opacity:1,roughness:.25});const liq=mesh(new THREE.LatheGeometry(lp,56),liqM,null,tube);liq.castShadow=false;liq.renderOrder=2;
const N=420,pow=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.05,.06),mat(0xffffff,{roughness:.6}),N);tube.add(pow);const pp=[];for(let i=0;i<N;i++){const y=.05+.78*Math.pow(i/N,.8);const rm=(y<R?Math.sqrt(R*R-(R-y)*(R-y)):R)*.86;const a=rnd()*6.283,r=rm*Math.sqrt(.25+.75*rnd());pp.push([V(r*Math.cos(a),y,r*Math.sin(a)),new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd()*6,rnd()*6,rnd()*6))])}
const M4=new THREE.Matrix4();
const st_=canvas(400,560);{const c=st_.c;c.fillStyle='#fffdf5';c.fillRect(0,0,400,560);c.strokeStyle='#111';c.lineWidth=16;c.strokeRect(8,8,384,544);c.fillStyle='#e63946';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?62:150;c[i?'lineTo':'moveTo'](200+r*Math.cos(a),290+r*Math.sin(a))}c.closePath();c.fill();c.lineWidth=12;c.stroke()}
const card=G(rig);card.position.set(0,1.52,-.62);rbox(.98,1.36,.04,.02,dark,V(0,0,-.03),card);panel(.94,1.32,st_.t,V(0,0,0),card);
const burner=G(rig);mesh(new THREE.CylinderGeometry(.09,.09,.36,24),metal,V(0,.36,0),burner);mesh(new THREE.CylinderGeometry(.28,.32,.09,40),dark,V(0,.14,0),burner);
const fl=mesh(new THREE.SphereGeometry(1,24,18),new THREE.MeshBasicMaterial({color:0x4da3ff,transparent:true,opacity:.85}),V(0,.72,0),burner),fl2=mesh(new THREE.SphereGeometry(1,24,18),new THREE.MeshBasicMaterial({color:0xffc34d}),V(0,.66,.03),burner);fl.castShadow=fl2.castShadow=false;
const bubs=[...Array(12)].map(()=>{const o=mesh(new THREE.SphereGeometry(.028,12,8),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.6}),null,tube);o.castShadow=false;return [o,rnd(),rnd(),rnd()]});
function rigState(st,t,heat=true){const m=clamp(st),k=clamp(st-1);pow.visible=m<.999;for(let i=0;i<N;i++){const j=clamp((m*1.5-(1-i/N)*.5));M4.compose(pp[i][0].clone().multiplyScalar(1),pp[i][1],V(1-j,1-j,1-j).addScalar(.0001));pow.setMatrixAt(i,M4)}pow.instanceMatrix.needsUpdate=true;
 liq.visible=m>.02;liq.scale.set(1,Math.max(.02,lerp(.25,1,m)),1);liqM.opacity=lerp(.985,.14,eio(k));liqM.color.setHex(0xf5f1e4).lerp(new THREE.Color(0xbfe9ff),k);
 burner.visible=heat;const f=1+.12*Math.sin(t*17)+.06*Math.sin(t*31);fl.scale.set(.13,.21*f,.13);fl2.scale.set(.06,.1*f,.06);
 bubs.forEach(([o,a,b,c])=>{const q=(t*.5+a)%1;o.visible=heat&&m>.95;o.position.set((b-.5)*.55,.1+q*(LH-.15),(c-.5)*.5)})}
// ---------- ice
const ice=G();rbox(1.7,.08,1.1,.04,mat(0x5f7ea8),V(0,.9,0),ice);const iceB=rbox(.8,.8,.8,.1,new THREE.MeshStandardMaterial({color:0xbfe9ff,transparent:true,opacity:.75,roughness:.08}),V(0,1.36,0),ice);const pud=mesh(new THREE.CylinderGeometry(.62,.66,.04,56),new THREE.MeshStandardMaterial({color:0x7cc8f5,roughness:.05,transparent:true,opacity:.85}),V(0,.96,0),ice);pud.scale.z=.7;
for(const x of [-.75,.75])for(const z of [-.45,.45])limb(V(x,.86,z),V(x,.03,z),.035,dark,ice);
// ---------- phone / calculator / TV
function mkPhone(parent){const g=G(parent);rbox(1.06,2.06,.12,.09,mat(0x1b1d2b,{roughness:.3,metalness:.3}),V(0,0,0),g);const T=canvas(480,960),c=T.c;const gr=c.createLinearGradient(0,0,480,960);gr.addColorStop(0,'#3a86ff');gr.addColorStop(.55,'#8338ec');gr.addColorStop(1,'#ff5d8f');c.fillStyle=gr;c.fillRect(0,0,480,960);c.fillStyle='#fff';c.font='900 120px JP, sans-serif';c.textAlign='center';c.fillText('19:30',240,240);
 const cs=['#ffe14d','#2a9d8f','#e76f51','#ffffff','#90e0ef','#ffb3c6','#111111','#b5e48c'];for(let i=0;i<8;i++){c.fillStyle=cs[i];c.beginPath();c.roundRect(42+(i%4)*104,600+Math.floor(i/4)*130,84,84,22);c.fill()}T.t.needsUpdate=true;panel(.95,1.9,T.t,V(0,0,.0625),g);return g}
const phone=mkPhone();
const calc=G();{rbox(.8,1.2,.12,.05,mat(0xe9e4d4),V(0,0,0),calc);const T=canvas(320,110),c=T.c;c.fillStyle='#b9c9a5';c.fillRect(0,0,320,110);c.fillStyle='#1a1f16';c.font='900 84px monospace';c.textAlign='right';c.textBaseline='middle';c.fillText('1973',300,60);T.t.needsUpdate=true;panel(.66,.23,T.t,V(0,.42,.064),calc);for(let r=0;r<4;r++)for(let k=0;k<4;k++)rbox(.13,.13,.06,.02,k===3?mat(0xe76f51):dark,V(-.255+k*.17,.13-r*.18,.07),calc)}
const tv=G();{rbox(1.7,1.0,.09,.03,dark,V(0,0,0),tv);const T=canvas(640,360),c=T.c;const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,'#8ecbff');g.addColorStop(1,'#fff1c9');c.fillStyle=g;c.fillRect(0,0,640,360);c.fillStyle='#ffb703';c.beginPath();c.arc(480,110,46,0,7);c.fill();c.fillStyle='#457b6d';c.beginPath();c.moveTo(0,360);c.lineTo(190,120);c.lineTo(340,290);c.lineTo(450,190);c.lineTo(640,360);c.fill();T.t.needsUpdate=true;panel(1.6,.9,T.t,V(0,0,.05),tv);rbox(.08,.18,.05,.01,dark,V(0,-.57,0),tv);rbox(.6,.04,.25,.01,dark,V(0,-.67,0),tv)}
// ---------- people, table, carrot, letter
const room=G();const table=G(room);rbox(2.3,.09,.8,.03,mat(0xd9a066),V(0,.88,.55),table);for(const x of [-1.05,1.05])for(const z of [.25,.85])limb(V(x,.85,z),V(x,.03,z),.04,mat(0x8a5a32),table);
const Rz=person({parent:room,seated:false,shirt:0xf3f3f3,pants:0x3d405b,hair:0x5a3b22}),Lm=person({parent:room,seated:false,shirt:0x457b9d,pants:0x2b2d42,hair:0x8a8a8a}),Dt=person({parent:room,seated:false,shirt:0x6a994e,pants:0x3d405b,hair:0x1f1f1f});
const carrot=G(room);{const c=mesh(new THREE.ConeGeometry(.13,.62,32),mat(0xf4772e,{roughness:.6}),V(0,0,0),carrot);c.rotation.z=-Math.PI/2;for(const [y,z] of [[.06,0],[-.02,.05],[0,-.05],[-.06,0]])limb(V(-.3,0,0),V(-.56,y*2.4,z*2),.026,mat(0x4c9a4a),carrot);for(const x of [-.18,-.04,.1]){const r=.13*(.5-(x)/.62);const o=mesh(new THREE.TorusGeometry(r,.007,6,30),mat(0xc9571a),V(x,0,0),carrot);o.rotation.y=Math.PI/2}}
const env=G(room);rbox(.62,.4,.03,.01,mat(0xfffaf0),V(0,0,0),env);for(const s of [-1,1])limb(V(.3*s,.19,.02),V(0,-.02,.02),.01,dark,env);mesh(new THREE.CylinderGeometry(.045,.045,.02,24),mat(0xc1121f),V(0,-.02,.03),env).rotation.x=Math.PI/2;
// ---------- microscope
const mic=G();{rbox(.8,.1,.6,.04,dark,V(0,.72,0),mic);limb(V(.28,.75,0),V(.3,1.75,0),.07,dark,mic);rbox(.56,.05,.44,.02,metal,V(-.05,1.12,0),mic);const o=limb(V(-.06,1.3,0),V(-.06,2.0,0),.1,mat(0xc9a24a,{metalness:.6,roughness:.3}),mic);limb(V(-.06,2.0,0),V(-.06,2.2,0),.065,dark,mic);limb(V(-.06,1.22,0),V(-.06,1.3,0),.05,metal,mic);limb(V(.3,1.72,0),V(-.02,1.72,0),.06,dark,mic);const w=mesh(new THREE.CylinderGeometry(.09,.09,.18,28),metal,V(.3,1.45,.08),mic);w.rotation.x=Math.PI/2;rbox(.3,.012,.12,.004,mat(0xbfe6ff),V(-.06,1.155,0),mic);limb(V(-.06,.8,0),V(-.06,.95,0),.03,new THREE.MeshBasicMaterial({color:0xffb347}),mic)}
// ---------- molecules: three bands (crystal / liquid crystal / liquid)
const mol=G();const rodG=new THREE.CapsuleGeometry(.024,.075,6,12);const bands=[2.02,1.38,.74].map((y,b)=>{const g=G(mol);g.position.y=y;rbox(2.3,.44,.05,.05,mat(0xffffff,{roughness:.9}),V(0,0,-.16),g);const im=new THREE.InstancedMesh(rodG,mat([0x457b9d,0xe07a1f,0x2a9d8f][b],{roughness:.4}),48);g.add(im);const d=[];for(let i=0;i<48;i++)d.push([(i%16-7.5)*.135,(Math.floor(i/16)-1)*.13,rnd()*6.28,rnd()*6.28,rnd()]);return {g,im,d}});
const Zax=V(0,0,1),Qm=new THREE.Quaternion();
function flow(b,t){const {im,d}=bands[b];d.forEach(([x,y,p,q,r],i)=>{let X=x,Y=y,a=0;if(b===0){X+=.004*Math.sin(t*9+p);a=0}else{const v=b===1?.16:.3;X=((x+1.08+t*v*(.6+.8*r)+.05*Math.sin(p))%2.16+2.16)%2.16-1.08;Y=y*1.05+.05*Math.sin(t*1.7+p);a=b===1?.13*Math.sin(t*2+q):q+t*(r-.5)*3}
 const e=clamp((1.08-Math.abs(X))/.08);M4.compose(V(X,Y,b===2?.05*Math.sin(p):0),Qm.setFromAxisAngle(Zax,a),V(e+.001,e+.001,e+.001));im.setMatrixAt(i,M4)});im.instanceMatrix.needsUpdate=true}
// ---------- wall of little windows
const wall=G();const HX=9,HY=9,cellS=.235;const heart=['000000000','011000110','111101111','111111111','111111111','011111110','001111100','000111000','000010000'];
const wins=[];rbox(HX*cellS+.12,HY*cellS+.12,.1,.04,dark,V(0,0,-.08),wall);
for(let r=0;r<HY;r++)for(let c=0;c<HX;c++){const m=new THREE.MeshBasicMaterial({color:0x222222,toneMapped:false});const o=mesh(new THREE.PlaneGeometry(cellS*.86,cellS*.86),m,V((c-(HX-1)/2)*cellS,((HY-1)/2-r)*cellS,-.02),wall);o.castShadow=false;const rod=mesh(new THREE.CapsuleGeometry(.018,.1,6,10),mat(0xe07a1f),o.position.clone().add(V(0,0,.04)),wall);wins.push([m,rod,heart[r][c]==='1',r,c])}
const C0=new THREE.Color(0x1d2233),C1=new THREE.Color(0xfff6cf);
function setWin(f){wins.forEach(([m,rod,h,r,c])=>{const k=clamp(f(h,r,c));m.color.copy(C0).lerp(C1,k);rod.rotation.z=(1-k)*Math.PI/2})}
// ---------- 1968 display
const old=G();{rbox(1.7,1.25,.5,.07,mat(0xcfc6b0),V(0,0,-.2),old);const T=canvas(560,360),c=T.c;c.fillStyle='#c8d2c0';c.fillRect(0,0,560,360);c.fillStyle='#2a3326';c.font='900 170px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('1968',280,190);T.t.needsUpdate=true;panel(1.4,.9,T.t,V(0,.08,.055),old);for(const x of [-.5,-.3])mesh(new THREE.CylinderGeometry(.05,.05,.06,24),dark,V(x,-.5,.07),old).rotation.x=Math.PI/2}
// ---------- magnified view of the molecules. state 0 crystal .. 1 liquid crystal (aligned, uneven by region) .. 2 liquid
const zoom=G();zoom.position.set(0,1.85,0);const ZW=2.2,ZH=1.08;rbox(ZW+.12,ZH+.12,.06,.06,dark,V(0,0,-.2),zoom);rbox(ZW,ZH,.05,.04,mat(0xffffff,{roughness:.9}),V(0,0,-.15),zoom);
const NZ=78,zr=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.03,.125,6,12),mat(0xe07a1f,{roughness:.4}),NZ);zoom.add(zr);const zd=[];for(let i=0;i<NZ;i++)zd.push([(i%13-6)*.162,(Math.floor(i/13)-2.5)*.178,rnd()*6.28,rnd()*6.28,rnd()]);
const wrapv=(v,h)=>((v+h)%(2*h)+2*h)%(2*h)-h;
function rods(st,run,t,o={}){const a1=clamp(st),a2=clamp(st-1);zd.forEach(([x,y,p,q,r],i)=>{const X=wrapv(x+run*(.09+.1*r)*a1,ZW/2),Y=y+.035*a1*Math.sin(t*1.5+p);const dom=(o.even?.1:.5)*Math.sin(2.6*X+1.1)+(o.even?.05:.32)*Math.sin(4.2*Y+1.7*X);
  const a=lerp((dom+.1*Math.sin(t*2+q))*a1,(q-3.14)+t*(r-.5)*2.4,eio(a2))+(o.turn||0);const e=clamp((ZW/2-.05-Math.abs(X))/.08);M4.compose(V(X,Y,0),Qm.setFromAxisAngle(Zax,a),V(e+.001,e+.001,e+.001));zr.setMatrixAt(i,M4)});zr.instanceMatrix.needsUpdate=true}
const lens=[-1,1].map(k=>{const o=limb(V(-.62+k*.2,1.05,.1),V(k*1.1,1.3,-.1),.012,dark);return o});
// light rays: straight when clear, scattered when uneven
const rayM=new THREE.MeshBasicMaterial({color:0xffc400,toneMapped:false});const rays=[...Array(18)].map(()=>{const o=mesh(new THREE.CylinderGeometry(.014,.014,1,10),rayM,null,zoom);o.castShadow=false;return o});
const UPY=V(0,1,0);function ray(i,a,b,k){const o=rays[i];o.visible=k>.01;if(!o.visible)return;const e=a.clone().lerp(b,k),d=e.clone().sub(a);o.scale.y=Math.max(.001,d.length());o.position.copy(a).add(e).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UPY,d.normalize())}
function light(mode,k){rays.forEach(o=>o.visible=false);if(k<=0)return;[-.3,0,.3].forEach((y,j)=>{const A=V(-1.3,y,.12);if(mode==='straight')ray(j,A,V(1.3,y,.12),k);else{const m=V(-.25+.18*j,y,.12);ray(j,A,m,clamp(k*2));[-2.3,-1.1,-.35,.6,1.5].forEach((a,n)=>ray(3+j*5+n,m,m.clone().add(V(Math.cos(a+j*.5),Math.sin(a+j*.5),0).multiplyScalar(.42)),clamp(k*2-1)))}})}
// electrodes above and below the molecules, battery
const el=G();const elM=new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.5,roughness:.35,emissive:0xffb000,emissiveIntensity:0});for(const y of [1.85+ZH/2+.02,1.85-ZH/2-.02])rbox(ZW+.16,.07,.3,.02,elM,V(0,y,.02),el);
const bat=G(el);bat.position.set(0,.82,.1);const bc=mesh(new THREE.CylinderGeometry(.17,.17,.62,36),dark,V(0,0,0),bat);bc.rotation.z=Math.PI/2;const bg=mesh(new THREE.CylinderGeometry(.172,.172,.2,36),mat(0xe0a030),V(.22,0,0),bat);bg.rotation.z=Math.PI/2;const bn=mesh(new THREE.CylinderGeometry(.06,.06,.08,24),metal,V(.35,0,0),bat);bn.rotation.z=Math.PI/2;
for(const [k,y] of [[1,1.85+ZH/2],[-1,1.85-ZH/2]]){const c=k>0?[V(.38,.82,.1),V(.9,.82,.12),V(1.24,1.1,.12),V(1.24,y-.1,.1),V(1.14,y,.05)]:[V(-.32,.82,.1),V(-.75,.82,.12),V(-.95,1.0,.12),V(-1.0,y-.02,.05)];mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),40,.02,10),k>0?mat(0xc1121f):dark,null,el)}
// 1968 demonstration: a flat cell in front of the star card
const cellG=G();rbox(1.3,1.5,.05,.03,dark,V(0,0,-.09),cellG);panel(1.0,1.38,st_.t,V(0,0,-.055),cellG);const cellM=new THREE.MeshStandardMaterial({color:0xf5f1e4,transparent:true,opacity:.1,roughness:.3});rbox(1.24,1.44,.06,.02,cellM,V(0,0,.02),cellG).castShadow=false;cellG.position.set(0,1.62,0);
const F=36,Q=(z0,z1,bg,x=.4)=>[V(x,1.6,z0),V(0,1.36,0),V(x*.3,1.5,z1),V(0,1.36,0),bg,F];
const SHOTS={hook:Q(7.4,6.9,'dark',.2),hook2:Q(7.6,7.1,'sky'),title:Q(8.4,7.9,'cream',.7),powder:Q(7.8,7.3,'mint'),melt1:Q(7.4,6.9,'cream'),predict:Q(7.1,6.7,'lav',.2),result:Q(7.0,6.5,'rose',.1),why:Q(7.6,7.2,'cream',.2),melt_a:Q(7.5,7.2,'mint',.1),melt_b:Q(7.5,7.2,'sky',.1),field:Q(7.6,7.2,'cream',.2),switch:Q(7.4,7.1,'mint',.1),lc:Q(7.5,7.2,'lav',.2),doubt:Q(8.0,7.5,'gray'),rca:Q(7.6,7.1,'mint'),how:Q(7.6,7.0,'sky',.5),phone:Q(7.8,7.3,'mint'),end:Q(7.2,6.6,'dark',.2),cite:Q(8.4,7.9,'cream',.7)};
const faceF=(P,x,z,ry)=>{P.g.position.set(x,0,z);P.g.rotation.y=ry;P.head.rotation.set(0,0,0)};
const deg=v=>v.toFixed(1)+'℃';
function update(id,u,t,s){const L={};const on=(o,v)=>o.visible=v;const base=['title','cite','outro'].includes(id);
 on(rig,['hook','melt1','predict','result','end','title','cite','outro','powder','doubt','why','melt_a','melt_b'].includes(id));on(ice,id==='hook2');on(room,base||['powder','doubt'].includes(id));on(phone,['hook','phone'].includes(id));on(calc,id==='phone');on(tv,id==='phone');on(mic,false);on(mol,id==='lc');on(wall,id==='how');on(old,id==='rca');
 on(card,['hook','melt1','predict','result','end','why','melt_a','melt_b'].includes(id));on(Lm.g,false);on(cellG,false);on(old,false);const zs=['why','melt_a','melt_b','field','switch'].includes(id);on(zoom,zs);lens.forEach(o=>on(o,zs&&id!=='field'&&id!=='switch'));on(el,id==='field'||id==='switch');if(zs)light('',0);elM.emissiveIntensity=0;on(Dt.g,id==='doubt');on(Rz.g,id!=='doubt');faceF(Dt,-.62,-.25,Math.PI/2+.15);Dt.pose(0,.55,.9);Dt.pose(1,.55,.9);on(carrot,false);on(env,false);rig.position.set(0,.1,0);rig.scale.setScalar(.86);
 const tag=(k,txt,cls,w,at,o={})=>{L[k]=[txt,cls,w,eout((u-at)/.25)*(1-clamp((u-(o.end??1e9))/.2)),0,(o.sc||1)*back((u-at)/.35),!!o.bub]};
 const temp=(v,x=885,y=700)=>{L['m'+deg(v)]=[deg(v),'y',px(x,y),1,0,1.05]};
 if(id==='hook'){const k=eio((u-3.1)/.6);rigState(eio((u-.5)/.6)+eio((u-1.7)/.7),t);rig.position.x=-.62*k;rig.scale.setScalar(lerp(.86,.76,k));rig.position.y=.1+.1*k;
  const q=back((u-3.26)/.45);on(phone,u>3.26);phone.position.set(.66,1.5,.1);phone.rotation.set(0,-.25+.08*Math.sin(t),0);phone.scale.setScalar(Math.max(.01,.72*q));if(u>3.4)L.a=['→','y',V(.05,1.5,.5),eout((u-3.4)/.25),0,1.2];
  tag('b','1回目','',px(860,1120),.7,{end:1.6});tag('c','2回目','y',px(860,1120),1.75,{end:3.0})}
 if(id==='hook2'){const k=eio((u-.5)/2.6);iceB.scale.setScalar(Math.max(.001,1-k));iceB.position.y=.94+.42*(1-k);iceB.visible=k<.99;pud.scale.set(.3+.75*k,1,.25+.5*k);tag('a','0℃','y',px(860,760),.76,{sc:1.2})}
 if(base||id==='powder'||id==='doubt'){faceF(Rz,id==='powder'||base?-.5:-.62,-.25,Math.PI/2+.15);Rz.pose(0,.55,.9);Rz.pose(1,.55,.9);rigState(id==='doubt'?1.0:0,t,false);rig.scale.setScalar(.5);rig.position.set(.55,.44,.55)}
 if(id==='title')tag('t','Reinitzer (1888)','',px(540,1255),.3);
 if(id==='powder'){on(rig,u>1.84);rig.scale.setScalar(.5*Math.max(.01,back((u-1.84)/.4)));tag('p','白い粉','y',px(800,1180),1.95)}
 if(['why','melt_a','melt_b'].includes(id)){rig.scale.setScalar(.5);rig.position.set(-.62,-.03,.1);let st=0,run=0;
  if(id==='why'){tag('a','拡大すると…','',px(700,1150),.8,{end:3.4});tag('b','細長い分子','y',px(730,1150),3.6,{sc:1.2})}
  if(id==='melt_a'){st=eio((u-2.3)/1.2);run=Math.max(0,u-2.3);tag('a','粉','',px(700,1150),.2,{end:2.3,sc:1.2});tag('b','1回目','y',px(700,1110),2.46,{sc:1.2});tag('c','流れる','',px(610,1210),3.7);tag('d','でも そろっている','',px(835,1210),5.0,{sc:.95})}
  if(id==='melt_b'){st=1+eio((u-3.7)/1.0);run=4.5+u;const sc_=clamp((u-.8)/.9);if(u<3.6)light('scatter',sc_);else light('straight',clamp((u-4.82)/.6));
   tag('a','向きのムラで 光が散る','',px(745,1150),.9,{end:3.3,sc:.95});tag('b','2回目','y',px(700,1110),3.46,{sc:1.2});tag('c','光が通る','',px(700,1210),4.9,{sc:1.05})}
  rods(st,run,t);rigState(st,t,false)}
 if(id==='field'||id==='switch'){let k;if(id==='field'){k=eio((u-3.2)/.9);const on_=u>2.3;elM.emissiveIntensity=on_?.7+.3*Math.sin(t*12):0;tag('a','電気 OFF','',px(540,1255),1.0,{end:2.2});tag('b','電気 ON','y',px(540,1255),2.35,{sc:1.3,end:5.0});tag('c','1920〜30年代の研究','',px(540,1255),5.2,{sc:1.05})}
  else{const T=[0,1.72,2.6,3.3];k=u<T[1]?1-eio((u-.2)/.4):u<T[2]?eio((u-T[1])/.35):u<T[3]?1-eio((u-T[2])/.35):eio((u-T[3])/.35);const on_=(u>T[1]&&u<T[2])||u>T[3];elM.emissiveIntensity=on_?.9:0;L[on_?'on':'off']=[on_?'電気 ON':'電気 OFF',on_?'y':'',px(540,1255),eout(u/.3),0,1.3]}
  rods(1,1+u,t,{even:true,turn:(1-k)*Math.PI/2})}
 if(id==='melt1'){const v=u<1.14?lerp(120,140,u/1.14):Math.min(145.5,lerp(140,145.5,(u-1.14)/.6));temp(v);rigState(eio((u-1.7)/1.3),t);tag('a','白くにごる','',px(870,1120),3.1,{sc:.95})}
 if(id==='predict'){rigState(1,t);temp(lerp(145.5,172,clamp((u-1.3)/3.4)));tag('q','このまま？','',px(870,1120),3.22,{sc:.95})}
 if(id==='result'){temp(u<1.22?lerp(172,176,u/1.22):Math.min(178.5,lerp(176,178.5,(u-1.22)/.8)));rigState(1+eio((u-2.8)/1.1),t);tag('a','透明に！','y',px(870,1120),3.82);if(u>5.04){L.b=['2回目','y',px(210,1120),eout((u-5.04)/.25),0,back((u-5.04)/.35)]}}
 if(id==='lc'){bands.forEach((b,i)=>{b.g.scale.setScalar(Math.max(.001,back((u-.1-.15*i)/.4)));flow(i,t)});
   tag('a','結晶：そろって動かない','',V(0,2.33,.1),.4,{sc:.82});if(u<3.5)tag('q','あいだ：流れるのに、そろっている','',V(0,1.69,.1),1.84,{sc:.82});tag('b','液晶','y',V(0,1.69,.1),3.5,{sc:1.15});tag('c','液体：バラバラに流れる','',V(0,1.05,.1),.7,{sc:.82})}
 if(id==='doubt'){Dt.head.rotation.x=.12*Math.sin(u*2.2);tag('b','使い道は？','',px(790,680),1.12,{bub:true})}
 if(id==='rca'){if(u<4.42){const q=back((u-.2)/.5);on(old,true);old.position.set(0,1.5,0);old.scale.setScalar(Math.max(.01,q*1.1));old.rotation.y=-.2+.08*Math.sin(t);tag('n','液晶の画面','y',px(540,1240),2.96,{sc:1.2})}
  else{on(cellG,true);cellG.rotation.y=.12*Math.sin(t*.8);const k=eio((u-6.6)/.5);cellM.opacity=lerp(.1,.97,k);tag('a','電気 OFF：透明','',px(540,1240),4.5,{end:6.45,sc:1.1});tag('b','電気 ON：白くにごる','y',px(540,1240),6.6,{sc:1.1})}}
 if(id==='how'){wall.scale.setScalar(.9);wall.position.set(0,1.38,0);wall.rotation.y=.12*Math.sin(t*.7);const a=clamp((u-1.7)/.4),b=clamp((u-2.8)/.4),h=clamp((u-4.4)/.6);setWin((q,r,c)=>u<1.7?0:u<2.8?clamp(1.6*a-(r+c)/16*.6):u<4.4?1-b:(q?h:0));
  tag('a','光を通す','y',px(540,1285),1.75,{end:2.7,sc:1.1});tag('b','さえぎる','',px(540,1285),2.85,{end:4.3,sc:1.1});tag('c','小さな窓の集まり','',px(540,1285),4.5)}
 if(id==='phone'){const pop=(o,at,k,p,ry)=>{on(o,u>at);o.position.copy(p);o.rotation.y=ry+.06*Math.sin(t*1.2);o.scale.setScalar(Math.max(.01,k*back((u-at)/.4)))};pop(calc,.76,.72,V(-.75,1.92,0),.25);pop(tv,1.3,.68,V(.42,2.02,0),-.15);pop(phone,2.52,.55,V(.1,1.0,.55),0)}
 if(id==='end'){rigState(1+clamp(.5+.5*Math.sin(t*1.1)),t);tag('a','役に立つ？','',px(850,700),.3,{bub:true,end:2.8});tag('b','80年後','y',px(860,1120),2.96,{end:4.6});tag('q','？','y',px(860,760),4.8,{sc:1.8})}
 return L}
// 声の間合い合わせ: 場面ごとの [今の声での秒, update() が使う秒]。声や速さを変えたら、言葉の切れ目に合わせてここだけ直す
const TEMPO={"hook":[[0,0],[0.88,0.74],[2.2,2.02],[2.74,2.56],[3.52,3.26],[4.94,4.86],[5.84,6.04]],"title":[[0,0],[1.78,1.66],[4.55,4.4]],"melt1":[[0,0],[1.26,1.14],[2.98,3.02],[4.85,5.37]],"predict":[[0,0],[0.7,0.44],[1.74,1.34],[2.52,2.08],[3.68,3.22],[5.29,5.37]],"result":[[0,0],[1.24,1.22],[2.72,2.84],[3.76,3.82],[4.92,5.04],[5.54,5.6],[6.75,7.0]],"end":[[0,0],[0.68,0.48],[1.9,1.68],[3.12,2.96],[4.78,4.74],[5.7,5.6],[6.74,6.58],[7.78,7.87]]};
const tempo=(id,u)=>{const w=TEMPO[id];if(!w)return u;for(let i=1;i<w.length;i++)if(u<=w[i][0]){const [a,x]=w[i-1],[b,y]=w[i];return x+(y-x)*(u-a)/(b-a)}return w[w.length-1][1]+u-w[w.length-1][0]};
return {SHOTS,update:(id,u,t,s)=>update(id,tempo(id,u),t,s)};
}
