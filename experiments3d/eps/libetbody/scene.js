// リベットの実験（1983）「体に起きること」版: 透ける体で、指が動くまでの1秒間を見せる
import {makeBody} from '../../body.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,sun,rim,hemi}=K;
const B=makeBody(K);
// ---------- 背景: 奥のぼんやりした光と、ただようつぶ
const halo=B.glow(0x2a56c8,3.4,V(0,1.35,-1.6),scene);halo.renderOrder=-5;halo.material.depthTest=true;
const dustN=170,dp=new Float32Array(dustN*3);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(let i=0;i<dustN;i++)dp.set([(rnd()-.5)*3.4,.2+rnd()*2.2,-1.4+rnd()*1.9],3*i);
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dust=new THREE.Points(dg,new THREE.PointsMaterial({color:0x7fb4ff,size:.011,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));scene.add(dust);
// ---------- 頭のてっぺんの電極
const el=new THREE.Group();scene.add(el);el.position.set(0,1.845,-.01);
mesh(new THREE.CylinderGeometry(.03,.034,.012,28),mat(0xe0b040,{metalness:.7,roughness:.3}),V(0,0,0),el);
mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,.006,0),V(.02,.07,-.01),V(.13,.1,-.08),V(.3,-.05,-.2),V(.36,-.6,-.3)]),40,.005,8),mat(0xe8eefc),null,el);
// ---------- リベットの時計（回る光の点）
const ck=new THREE.Group();scene.add(ck);const R=.27,PER=2.56;
rbox(.86,.86,.08,.05,mat(0x232845,{roughness:.35}),V(0,0,-.05),ck);
const scr=new THREE.Mesh(new THREE.CircleGeometry(.38,64),new THREE.MeshBasicMaterial({color:0x06201b}));ck.add(scr);
for(let i=0;i<60;i++){const a=i/60*Math.PI*2,b=i%5===0,m=new THREE.Mesh(new THREE.PlaneGeometry(b?.012:.006,b?.05:.026),new THREE.MeshBasicMaterial({color:0x9fe8d0}));const r=b?.335:.347;m.position.set(Math.sin(a)*r,Math.cos(a)*r,.004);m.rotation.z=-a;ck.add(m)}
const dots=[...Array(18)].map((_,i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.027*(1-i/22),20),new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:i?.5*(1-i/18):1}));ck.add(m);return m});
const dg2=B.glow(0xffee70,.22,V(0,0,.02),ck);
const mark=new THREE.Mesh(new THREE.RingGeometry(.042,.058,32),new THREE.MeshBasicMaterial({color:0xff5a7a,transparent:true}));ck.add(mark);
// ---------- 時間の帯（画面の下に出しつづける）。t は秒、0＝筋肉が動きだす瞬間
const HX=50,HY=1056,HW=980,HH=258;
const cv=document.createElement('canvas');cv.width=HW;cv.height=HH;cv.style.cssText=`position:absolute;left:${HX}px;top:${HY}px;width:${HW}px;height:${HH}px`;
document.getElementById('ov').insertBefore(cv,document.getElementById('head'));const c=cv.getContext('2d');
const tx=t=>lerp(56,924,(t+1.0)/1.1),BY=196;
const rp=t=>{const n=2.2*(Math.sin(t*61)+.6*Math.sin(t*97+1)+.4*Math.sin(t*151+2));return n+(t>-.55?78*Math.pow(Math.min(1,(t+.55)/.55),1.35):0)};
const wob=t=>13*Math.sin(t*19)+9*Math.sin(t*33+1)+5*Math.sin(t*71+2)+(t>-.42?58*Math.pow((t+.42)/.42,1.6):0)+14;
function txt(s,x,y,px,col='#fff',al='center',st=8){c.font=`900 ${px}px JP`;c.textAlign=al;c.lineJoin='round';if(st){c.strokeStyle='#0a1030';c.lineWidth=st;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
function hud(o){ // {T,op,line:0/1,start,W,gap,zone,noise,big}
 cv.style.opacity=o.op??1;c.clearRect(0,0,HW,HH);if(o.op===0)return;
 c.fillStyle='rgba(8,14,44,.82)';c.beginPath();c.roundRect(0,0,HW,HH,28);c.fill();c.strokeStyle='rgba(120,170,255,.45)';c.lineWidth=3;c.stroke();
 const T=o.T;
 if(o.zone){const x=tx(-.2);c.globalAlpha=o.zone;c.fillStyle='rgba(255,90,90,.28)';c.fillRect(x,64,tx(0)-x,BY-64);c.strokeStyle='rgba(255,139,139,.4)';c.lineWidth=4;for(let i=0;i<8;i++){c.beginPath();const a=x+i*24;c.moveTo(a,BY);c.lineTo(Math.min(a+50,tx(0)),Math.max(64,BY-132*Math.min(1,(tx(0)-a)/50)));c.stroke()}
  c.fillStyle='#ff6b6b';c.fillRect(x-3,58,6,BY-52);txt('まだ止められる',(tx(-1)+x)/2,142,42,'#bfe3ff');txt('もう止め',x+80,118,34,'#fff');txt('られない',x+80,160,34,'#fff');c.globalAlpha=1}
 c.strokeStyle='rgba(190,210,255,.7)';c.lineWidth=4;c.beginPath();c.moveTo(tx(-1),BY);c.lineTo(tx(.1),BY);c.stroke();
 for(let i=-10;i<=0;i++){c.beginPath();c.moveTo(tx(i/10),BY-(i%5?7:14));c.lineTo(tx(i/10),BY+(i%5?7:14));c.stroke()}
 for(const[t,s]of[[-1,'1秒前'],[-.5,'0.5秒前'],[0,'0秒']])txt(s,tx(t)+(t===-1?18:0),BY+48,30,'#c9d8ff');
 if(o.line){const f=o.noise?wob:rp;c.strokeStyle=o.noise?'#8fd0ff':'#ffb52e';c.lineWidth=7;c.lineJoin='round';c.beginPath();for(let t=-1;t<=Math.min(T,.0);t+=.005)c[t===-1?'moveTo':'lineTo'](tx(t),BY-8-f(t));c.stroke()}
 const pin=(t,s,col,k,y,al='center',dx=0)=>{if(k<=0)return;c.globalAlpha=clamp(k);c.fillStyle=col;c.fillRect(tx(t)-3,y+10,6,BY-y-10);c.beginPath();c.arc(tx(t),BY,11,0,7);c.fill();txt(s,tx(t)+dx,y,34,col,al);c.globalAlpha=1};
 if(T!=null){const x=tx(T);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(x,66);c.lineTo(x,BY+4);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(x-13,58);c.lineTo(x+13,58);c.lineTo(x,76);c.fill();
  txt(o.big??(T>-.005?'動いた！':`動くまで ${Math.max(0,-T).toFixed(2)}秒`),32,46,40,'#ffe14d','left')}
 pin(-.55,'脳が動きだす','#ffc04a',o.start||0,112);pin(-.2,'「動かそう」','#ff8fa6',o.W||0,o.gap?112:112,'center',-6);
 if(o.gap){const a=tx(-.55),b=tx(-.2),m=lerp(a,b,o.gap),y=150;c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(a+8,y);c.lineTo(m-8,y);c.stroke();if(o.gap>.95){for(const[x,d]of[[a+8,1],[b-8,-1]]){c.beginPath();c.moveTo(x+d*15,y-11);c.lineTo(x,y);c.lineTo(x+d*15,y+11);c.stroke()}txt('約0.35秒',(a+b)/2,y+13,40,'#fff','center',14)}}
 if(o.note)txt(o.note,HW-28,44,27,'#c9d8ff','right');
}
// ---------- カメラ [始点, 始点の見る先, 終点, 終点の見る先, 背景, 画角]
const SHOTS={ // 見出し(〜490px)と時間の帯(1056px〜)のあいだに体が入るよう、見る先を体より少し下に置く
 hook:[V(-.05,1.6,3.25),V(-.08,1.425,0),V(-.12,1.6,2.85),V(-.09,1.44,0),'deep',32],
 hook2:[V(-.6,1.9,2.9),V(-.09,1.48,0),V(-.35,2.0,2.45),V(-.06,1.54,0),'deep',32],
 title:[V(1.6,1.7,3.5),V(-.03,1.37,0),V(.5,1.6,3.6),V(-.04,1.37,0),'deep',32],
 rp:[V(.7,2.15,2.05),V(.0,1.63,0),V(.45,2.2,1.7),V(.0,1.67,0),'gold',32],
 clock:[V(.34,1.64,-2.85),V(.29,1.45,.9),V(.28,1.6,-2.7),V(.28,1.45,.9),'teal',36],
 expect:[V(.1,1.65,3.4),V(.04,1.43,0),V(.05,1.65,3.15),V(.04,1.45,0),'deep',32],
 result:[V(.1,1.65,3.35),V(.04,1.43,0),V(.0,1.65,3.1),V(.04,1.45,0),'deep',32],
 signal:[V(-.9,1.75,3.8),V(-.06,1.37,0),V(-1.3,1.5,3.3),V(-.12,1.33,0),'gold',32],
 move:[V(-.9,1.55,3.2),V(-.12,1.37,0),V(-.6,1.55,2.95),V(-.12,1.39,0),'rose2',32],
 stop:[V(.1,1.65,3.4),V(.04,1.43,0),V(.0,1.65,3.1),V(.04,1.45,0),'rose2',32],
 counter:[V(-.6,2.1,2.05),V(0,1.62,0),V(-.3,2.15,1.85),V(0,1.645,0),'teal',32],
 q:[V(.1,1.65,3.4),V(.04,1.43,0),V(.02,1.65,3.1),V(.04,1.45,0),'deep',32],
 cite:[V(-.1,1.7,3.0),V(.02,1.5,0),V(-.1,1.7,3.4),V(.02,1.58,0),'deep',32],
};
const BG={deep:new THREE.Color(0x0a1236),gold:new THREE.Color(0x1a1230),teal:new THREE.Color(0x07212c),rose2:new THREE.Color(0x230d28)};
const HC={deep:0x2a56c8,gold:0xa8602a,teal:0x1f8f96,rose2:0xb03060};
const flick=u=>{u=clamp(u/.75);return Math.sin(Math.PI*Math.pow(u,.7))};
function update(id,u,t,s){
 const sh=SHOTS[id]||SHOTS.cite,k=(a,d=.3)=>eout((u-a)/d),p=u/s.len;
 hemi.intensity=.3;sun.intensity=1.15;rim.intensity=4;scene.environmentIntensity=.26;halo.material.color.set(HC[sh[4]]);halo.material.opacity=.75;
 dust.position.y=.05*Math.sin(t*.4);dust.rotation.y=t*.02;
 const bl=(t%3.7)<.13&&u>.3?.1:1;let look=[0,0],fin=0,br=0,all=0,pos=null,rad=.05,nh=-1,nk=0,mu=0,tip=0;const L={};
 B.beat(t);el.visible=['rp','counter'].includes(id);ck.visible=id==='clock';mark.visible=false;
 const lab=(key,x,cls,w,a,dy=0,bub=false,sc=1)=>{L[key]=[x,cls,w,k(a,.2),dy,sc*back((u-a)/.3),bub]};
 const HEAD=V(.355,1.66,.05);
 if(id==='hook'){const c1=flick(u-.05),c2=flick(u-1.5),c3=flick(u-2.6);fin=Math.max(c1,c2,c3);mu=fin;tip=.5+.4*fin;look=[-.45,-.1];br=.25;hud({op:0})}
 if(id==='hook2'){const T=u<1.7?lerp(.05,-.55,eio((u-.5)/1.2)):-.55;const r=eout((u-3.35)/.7);br=2.6*r*(1+.15*Math.sin(t*9));rad=.03+.035*r;fin=.9*clamp(1+(T-.03)/.1);mu=fin;look=[-.2*(1-r),.25*r];hud({T,op:k(.3),line:r>0?1:0})}
 if(id==='title'){const T=-1+.0*u;br=.12;hud({T});}
 if(id==='rp'){const T=u<.7?lerp(-1,-.55,eio(u/.7)):-.55+.17*clamp((u-3.1)/2.0);const r=eout((u-3.0)/1.6);br=.15+2.6*r*(1+.12*Math.sin(t*8));rad=.03+.03*r;look=[.1,.35];hud({T,line:1,start:k(3.1)});
  lab('e','電極','',wpos(el).add(V(.16,-.01,0)),2.1)}
 if(id==='clock'){br=1.2;look=[0,0];ck.position.set(.55,1.65,.9);ck.scale.setScalar(.8);ck.lookAt(.3,1.62,-2.8);
  const a=2*Math.PI*u/PER;dots.forEach((m,j)=>{const b=a-j*.055;m.position.set(Math.sin(b)*R,Math.cos(b)*R,.012-j*.0003)});dg2.position.set(Math.sin(a)*R,Math.cos(a)*R,.02);dg2.material.opacity=.7;
  if(u>5.85){const m=2*Math.PI*5.85/PER;mark.visible=true;mark.position.set(Math.sin(m)*R,Math.cos(m)*R,.016);mark.scale.setScalar(1+1.2*(1-k(5.85)));lab('m','ここで思った！','red',ck.localToWorld(V(Math.sin(m)*R,Math.cos(m)*R,.02)),5.95,62)}
  hud({T:-.38,line:1,start:1});}
 if(id==='expect'){const w=k(1.15),r=eout((u-2.6)/.5);br=2.2*r;look=[0,.15];hud({op:0});
  lab('a','① 思う','red',V(.355,1.76,.05),1.15);lab('c','② 脳が動く','teal',V(.355,1.64,.05),2.6);lab('d','③ 指が動く','',V(-.3,1.62,.17),3.3);fin=flick(u-3.3)}
 if(id==='result'){const T=lerp(-.4,-.2,eio((u-1.0)/1.5));br=2.4*(1+.1*Math.sin(t*8));look=[0,.1];hud({T,line:1,start:1,W:k(2.5),gap:eio((u-4.4)/.5)});if(u>1.15)lab('b','動かそう！','',HEAD,2.45,0,true)}
 if(id==='signal'){const T=lerp(-.2,-.02,eio((u-.1)/.7));const h=u<1.75?lerp(0,.42,eio((u-.6)/1.1)):lerp(.42,.985,eio((u-1.75)/1.9));nh=h;nk=u>.4?1:0;br=1.6*(1-k(1.6,.8));pos=V(.045,.1,.012);mu=.35*k(3.6);look=[-.3,-.3];
  hud({op:0});lab('s','背骨の中','y',V(.2,1.4,-.06),1.05);if(u<3.7)lab('n','腕の神経','y',V(-.5,1.12,.05),2.0);if(u>3.7){L.m=['手を動かす筋肉','red',V(-.45,1.17,.12),k(3.75,.2),0,back((u-3.75)/.3),false]}}
 if(id==='move'){const q=eout((u-1.0)/.5);mu=q*(1-.6*eout((u-2.7)/.6));fin=eio((u-1.35)/.75)*(1-eio((u-2.75)/.6));nh=.985;nk=.8*(1-k(1.2,.6));tip=.7*fin;br=.5;hud({op:0});lab('m','縮む','red',V(-.49,1.13,.12),1.1)}
 if(id==='stop'){const T=u<2.5?-.32:lerp(-.32,-.12,eio((u-2.5)/1.3));const T2=u>4.6?lerp(-.12,0,eio((u-4.6)/.45)):T;br=2;look=[-.35*k(4.7),-.05];hud({T:T2,zone:k(2.6),note:'※足でボタンを押す実験'});
  if(u<4.6)lab('b','やめる！','',HEAD,.85,0,true);else lab('x','止まらない！','red',V(-.28,1.63,.17),4.95);const g=u-4.95;fin=eio(g/.45);mu=eout(g/.3);if(u>4.6){nh=eio((u-4.6)/.4);nk=1;}tip=.5*fin}
 if(id==='counter'){const T=u<.4?-1:lerp(-1,0,clamp((u-.6)/3.6));for(let i=0;i<1;i++){const j=Math.floor(t*3.2),f=(t*3.2)%1;const h=x=>{const q=Math.sin(x*127.1)*43758.5;return q-Math.floor(q)};pos=V((h(j)-.5)*.16,.045+.05*h(j+9),(h(j+5)-.5)*.2);br=1.7*Math.sin(Math.PI*f);rad=.04}look=[.0,.3];
  hud({T,line:1,noise:1,big:'自然なゆらぎ？',note:'2012年に出た説'})}
 if(id==='q'){br=.6+1.8*k(3.3);fin=flick(u-1.0);mu=fin;look=[.0,.02];hud({op:0});lab('y','あなた？','y',V(.355,1.58,.05),2.05);lab('n','脳？','red',V(.33,1.76,.05),3.35)}
 if(id==='cite'||id==='outro'){br=.8;hud({op:0});fin=id==='outro'?flick(u-1.4):0}
 B.look(look[0],look[1],bl);B.finger(fin);B.tip(tip);B.brain(br,all,pos,rad);B.nerve(nh,nk);B.muscle(mu);
 return L;
}
return {SHOTS,update,BG};
}
