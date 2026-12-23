// 世界2位: ナポリピッツァ。作り方 → 王妃マルゲリータの伝説 → 手紙は偽物
import {makeFood} from '../../food.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,person}=K;const F=makeFood(K);
const G={};const grp=n=>G[n]=F.group(V(0,0,0));
const peel=(parent)=>{const g=F.group(V(0,0,0),parent);const w=mat(0xffffff,{map:F.woodTex('#d9b27c','#a97a42',1),roughness:.7});mesh(new THREE.CylinderGeometry(1.42,1.42,.05,64),w,V(0,.0,0),g);rbox(.3,.06,4,.03,w,V(0,0,3.2),g);return g};
// 窯（冒頭と焼く場面）
const A=grp('oven');const ov=F.oven(A);const pe=peel(A);const pz=F.pizza(A,{kinds:['raw','baked'],puff:0});pz.scale.setScalar(.92);const steA=F.steam(A,V(0,.4,1.6));const qA=F.big(A,'？',V(0,1.1,-.6),1.2,'#c1121f');
// 順位
const B=grp('rank');const pd=F.podium(B,2);const bt=F.group(V(0,0,0),pd.top);F.plate(bt,1.42);const p1=F.pizza(bt);p1.position.y=.07;p1.scale.setScalar(.94);const cl=F.cloche(pd.top,1.44);const fB=F.flag(pd.top,V(.6,.15,-.5),'it',1.05);const stB=F.steam(pd.top,V(0,.3,0));const conf=F.confetti(B);
// 材料と生地
const D=grp('dough');F.table(D,'#c89a62','#8a5a2c',16);
const flourM=mat(0xfdf8ec,{roughness:1});const ing=[];const mk=(x,z)=>{const g=F.group(V(x,0,z),D);ing.push(g);return g};
{const g=mk(-.68,-.55);F.bowl(g,V(0,0,0),.55,0x3d6b8c);const m=F.blob(g,V(0,.36,0),.48,.26,.48,flourM,2,.12)}
{const g=mk(.68,-.55);const gl=F.phys(0xe8f6ff,{transparent:true,opacity:.35,roughness:.05,clearcoat:1,side:THREE.DoubleSide});mesh(new THREE.CylinderGeometry(.36,.3,.85,40,1,true),gl,V(0,.43,0),g);mesh(new THREE.CylinderGeometry(.33,.29,.62,40),F.phys(0x8ecbea,{transparent:true,opacity:.7,roughness:.05,clearcoat:1}),V(0,.33,0),g)}
{const g=mk(-.68,.85);F.bowl(g,V(0,0,0),.42,0x8c3d3d);const R=F.rng(3);F.blob(g,V(0,.26,0),.35,.16,.35,mat(0xffffff,{roughness:.5}),5,.1);for(let i=0;i<60;i++){const a=R()*6.28,q=R()*.28;mesh(new THREE.BoxGeometry(.035,.035,.035),F.phys(0xffffff,{roughness:.15}),V(q*Math.cos(a),.42-.35*q*q*2,q*Math.sin(a)),g).rotation.set(R()*3,R()*3,0)}}
{const g=mk(.68,.85);F.plate(g,.5,0xf2efe6);const y=mat(0xd8c19a,{roughness:.9});rbox(.36,.26,.3,.04,y,V(-.05,.18,0),g).rotation.y=.4;const R=F.rng(5);for(let i=0;i<14;i++)F.blob(g,V(.2+.14*(R()-.5),.07+.05*R(),.24*(R()-.5)),.04,.035,.04,y,i,.3)}
// 手でのばす
const H=grp('hand');F.table(H,'#c89a62','#8a5a2c',16);const fl=mesh(new THREE.CircleGeometry(1.75,48),mat(0xffffff,{transparent:true,opacity:.75,map:F.canvas(512,512,(c)=>{c.clearRect(0,0,512,512);F.blot(c,512,512,4,'#ffffff',0,1,2);const R=F.rng(4);for(let i=0;i<1500;i++){const a=R()*6.28,r=256*Math.pow(R(),.7)*.95;c.globalAlpha=.35*(1-r/256);c.fillStyle='#fff';c.beginPath();c.arc(256+r*Math.cos(a),256+r*Math.sin(a),4+16*R(),0,7);c.fill()}})}),V(0,.012,0),H);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
const dp=F.pizza(H,{kinds:['dough'],puff:.25});dp.userData.lv.forEach(l=>l.visible=false);
const pin=F.group(V(0,.6,0),H);{const w=mat(0xffffff,{map:F.woodTex('#d8a468','#9a6430',1),roughness:.5});const a=mesh(new THREE.CylinderGeometry(.19,.19,1.9,32),w,V(0,0,0),pin);a.rotation.z=Math.PI/2;for(const s of [-1,1])limb(V(.95*s,0,0),V(1.3*s,0,0),.075,mat(0x8a3a22),pin)}
const xP=F.big(H,'×',V(0,.75,.9),1.5);
const handsM=mat(0xf0c4a0,{roughness:.6});const hands=[-1,1].map(s=>{const g=F.group(V(0,0,0),H);const pa=mesh(new THREE.SphereGeometry(.24,24,18),handsM,V(0,0,0),g);pa.scale.set(1,.5,1.15);for(let i=0;i<4;i++)limb(V((-.15+.1*i),-.02,-.16),V((-.18+.12*i),-.07,-.5+.05*Math.abs(i-1.5)),.052,handsM,g);limb(V(.2*-s,-.02,-.02),V(.36*-s,-.06,-.22),.055,handsM,g);limb(V(0,.02,.15),V(.18*s,.35,1.2),.15,handsM,g);limb(V(.1*s,.2,.8),V(.35*s,.7,2.2),.2,mat(0xffffff),g);return g});
// 王妃
const Q=grp('queen');rbox(10,6,.1,.02,mat(0x7f2f3a,{roughness:.9}),V(0,3,-2.4),Q);for(const x of [-1.55,1.55]){rbox(.5,5,.2,.05,mat(0xd9b45a,{metalness:.4,roughness:.4}),V(x,2.5,-2.3),Q)}const rf=mesh(new THREE.CircleGeometry(7,48),mat(0xcdb39a,{roughness:.7}),V(0,.005,0),Q);rf.rotation.x=-Math.PI/2;
const qn=person({parent:Q,seated:false,shirt:0x4a5fa8,pants:0x4a5fa8,hair:0xb98a4a,pos:V(-.72,0,-.35),rotY:Math.PI/2+.45});F.dress(qn,0x4a5fa8);F.crown(qn);
const ck=person({parent:Q,seated:false,shirt:0xffffff,pants:0x39404f,hair:0x2a1c14,pos:V(.72,0,-.35),rotY:Math.PI/2-.45});F.chefHat(ck);
const tq=F.group(V(0,0,1.15),Q);mesh(new THREE.CylinderGeometry(.95,.95,.07,48),mat(0xffffff),V(0,.86,0),tq);mesh(new THREE.CylinderGeometry(.93,1.0,.86,48,1,true),mat(0xf6f0e6,{side:THREE.DoubleSide}),V(0,.43,0),tq);const pq=F.group(V(0,.9,0),tq);pq.scale.setScalar(.6);F.plate(pq,1.4);const pqp=F.pizza(pq);pqp.position.y=.06;pqp.scale.setScalar(.92);
// 赤白緑（最初の寄り）
const R3=grp('close');F.table(R3,'#8a5a34','#4d2c14',16);F.plate(R3,1.45);const pc=F.pizza(R3);pc.position.y=.07;pc.scale.setScalar(.97);const stC=F.steam(R3,V(0,.3,0));const fC=F.flag(R3,V(.72,.05,-1.15),'it',.85);
// 手紙
const L=grp('letter');F.table(L,'#6e4327','#3a2010',16);
const lt=F.canvas(1024,1400,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f0dfb8');g.addColorStop(1,'#dcc290');c.fillStyle=g;c.fillRect(0,0,w,h);F.blot(c,w,h,3,'#a9834a',60,10,70,.03,.12);c.strokeStyle='rgba(120,90,50,.35)';c.lineWidth=3;for(const y of [h/3,h*2/3]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
 const R=F.rng(7);c.strokeStyle='#2b2438';c.lineCap='round';const wr=(x,y,len,s)=>{c.beginPath();c.moveTo(x,y);for(let q=0;q<len;q+=6)c.lineTo(x+q+5*Math.sin(q*.5),y+Math.sin(q*.33+y)*s*(.5+.5*R())*(R()<.07?2.4:1));c.stroke()};c.lineWidth=4.5;wr(560,150,340,13);for(let i=0;i<9;i++){let x=130+(i===0?90:0);while(x<860){const l=50+110*R();wr(x,310+i*76,Math.min(l,890-x),12);x+=l+26}}c.lineWidth=7;wr(520,1100,340,26);c.beginPath();c.moveTo(520,1150);c.quadraticCurveTo(700,1190,880,1130);c.stroke();
 c.save();c.translate(280,1130);c.rotate(-.14);c.strokeStyle='#8f2230';c.fillStyle='#8f2230';c.globalAlpha=.85;c.lineWidth=9;c.beginPath();c.arc(0,0,125,0,7);c.stroke();c.lineWidth=4;c.beginPath();c.arc(0,0,104,0,7);c.stroke();c.beginPath();c.moveTo(-52,-42);c.lineTo(52,-42);c.lineTo(52,18);c.quadraticCurveTo(40,58,0,74);c.quadraticCurveTo(-40,58,-52,18);c.closePath();c.fill();c.fillStyle='#e9d5a8';c.fillRect(-9,-34,18,92);c.fillRect(-44,-10,88,18);c.fillStyle='#8f2230';c.beginPath();c.moveTo(-50,-52);c.lineTo(-54,-86);c.lineTo(-24,-66);c.lineTo(0,-92);c.lineTo(24,-66);c.lineTo(54,-86);c.lineTo(50,-52);c.fill();c.restore()});
const pg=F.group(V(0,.05,0),L);{const ge=new THREE.PlaneGeometry(2.05,2.8,30,40);const q=ge.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);q.setZ(i,.05+.035*Math.abs(Math.sin((y+1.4)/2.8*Math.PI*3))+.05*Math.pow(Math.abs(x)/1.02,4))}ge.computeVertexNormals();const m=mesh(ge,mat(0xffffff,{map:lt,roughness:.9,side:THREE.DoubleSide}),V(0,0,0),pg);m.rotation.x=-Math.PI/2}
const sealP=V(-.47,.18,.86),signP=V(.4,.18,.86);
const mg=F.group(V(0,0,0),L);{const rm=mat(0xc9a040,{metalness:.8,roughness:.3});const t=mesh(new THREE.TorusGeometry(.42,.045,16,64),rm,V(0,0,0),mg);t.rotation.x=Math.PI/2;const gl=mesh(new THREE.CircleGeometry(.41,48),F.phys(0xdff2ff,{transparent:true,opacity:.22,roughness:.03,clearcoat:1}),V(0,0,0),mg);gl.rotation.x=-Math.PI/2;gl.castShadow=false;limb(V(.33,0,.33),V(.95,.02,.95),.07,mat(0x3a2214),mg)}
const xs=F.big(L,'×',V(-.47,.3,.86),.85),xg=F.big(L,'×',V(.42,.3,.86),.85);
const fake=mesh(new THREE.PlaneGeometry(1.9,.86),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,toneMapped:false,map:F.canvas(760,344,(c)=>{c.strokeStyle='#d01c24';c.fillStyle='rgba(255,246,236,.92)';c.lineWidth=20;c.beginPath();c.roundRect(14,14,732,316,34);c.fill();c.stroke();c.fillStyle='#d01c24';c.font='900 230px "JP"';c.textAlign='center';c.textBaseline='middle';c.fillText('偽物',380,176)})}),V(0,.5,-.35),L);fake.rotation.set(-Math.PI/2,0,.16);fake.castShadow=false;fake.renderOrder=8;
// 本
const N=grp('book');F.table(N,'#6e4327','#3a2010',16);const bk=F.group(V(0,0,0),N);rbox(2.75,.08,2.0,.03,mat(0x5a2430,{roughness:.6}),V(0,.05,0),bk);
const pgT=side=>F.canvas(700,1000,(c,w,h)=>{c.fillStyle='#f1e3c2';c.fillRect(0,0,w,h);F.blot(c,w,h,side+3,'#b3935c',30,10,50,.03,.1);c.fillStyle='#4a3c2c';const R=F.rng(side+5);const ln=(y0,n)=>{for(let i=0;i<n;i++){let x=80;while(x<600){const l=24+60*R();c.globalAlpha=.75;c.fillRect(x,y0+i*36,Math.min(l,620-x),9);x+=l+14}}};if(side===0){c.globalAlpha=1;c.font='900 150px "JP"';c.textAlign='center';c.fillText('1853',350,250);c.font='700 54px "JP"';c.fillText('随筆集',350,350);ln(470,12)}else{ln(100,7);c.globalAlpha=1;c.font='700 50px "JP"';c.textAlign='left';c.fillStyle='rgba(255,215,60,.75)';c.fillRect(70,392,560,212);c.fillStyle='#2b1d10';c.fillText('basilico,',95,450);c.fillText('muzzarella,',95,515);c.fillText('e pomodoro',95,580);c.fillStyle='#4a3c2c';ln(650,8)}});
for(const s of [-1,1]){const ge=new THREE.PlaneGeometry(1.3,1.86,24,2);const q=ge.attributes.position;for(let i=0;i<q.count;i++){const e=(q.getX(i)*s+.65)/1.3;q.setZ(i,.16*Math.sin(Math.PI*Math.pow(e,.6))*(1-.4*e)+.03)}ge.computeVertexNormals();const m=mesh(ge,mat(0xffffff,{map:pgT(s<0?0:1),roughness:.9}),V(.65*s,.09,0),bk);m.rotation.x=-Math.PI/2}
const toms=[];toms.push(F.tomato(N,V(-.75,.02,1.62),1.25));toms.push(F.blob(N,V(0,.24,1.68),.3,.24,.3,F.phys(0xfffdf4,{roughness:.25,clearcoat:.6}),4,.06));{const g=F.group(V(.75,.05,1.62),N);for(let i=0;i<4;i++){const h=F.group(V(0,.03*i,0),g);h.rotation.y=i*1.6;F.leaf(h,V(.24,0,0),.5,0x2c7a28)}toms.push(g)}
// 最後: ピザ
const SHOTS={
 hook:[V(0,2.3,8.6),V(0,1.05,-1),V(0,2.2,6.4),V(0,.95,-1),'dk',32],
 rank:[V(.6,4.8,11.2),V(0,.7,0),V(-.4,5.8,9.4),V(0,.65,0),'cream2',32],
 dough:[V(.3,5.8,7.6),V(0,.2,.35),V(-.3,5.6,7.2),V(0,.2,.35),'warm',32],
 hand:[V(.4,6.8,7.4),V(0,.1,.25),V(-.2,6.8,7.0),V(0,.1,.25),'warm',32],
 oven:[V(0,3.0,8.4),V(0,.75,-.8),V(0,3.1,7.6),V(0,.4,-.4),'dk',32],
 queen:[V(0,6.6,6.0),V(0,.1,.1),V(0,6.0,5.8),V(0,.1,.1),'royal',32],
 letter:[V(.4,7.4,6.4),V(0,.05,.15),V(-.1,7.4,5.4),V(0,.05,.15),'dk2',32],
 twist:[V(-.1,7.4,5.4),V(0,.05,.15),V(.1,6.6,4.9),V(0,.05,.2),'dk2',32],
 book:[V(.5,7.6,7.6),V(0,.1,.75),V(-.2,7.2,7.0),V(0,.1,.75),'dk2',32],
 ask:[V(.3,6.0,7.0),V(0,.15,.1),V(-.3,5.0,6.2),V(0,.15,.1),'warm',32]};
const Q0=[V(0,3.9,10.6),V(0,1.75,0),V(0,3.5,9.8),V(0,1.75,0)];
function update(id,u,t,s){F.warm();const sid=(id==='cite'||id==='outro')?'ask':id;let vis={hook:'oven',ask:'close',twist:'letter'}[sid]||sid;if(sid==='queen'&&u<2.9)vis='close';for(const k in G)G[k].visible=k===vis;const lab={};
 if(sid==='queen'&&u>=2.9){const k=eio((u-2.9)/9);K.camera.position.lerpVectors(Q0[0],Q0[2],k);K.camera.lookAt(V(0,1.8,0));K.camera.updateMatrixWorld()}
 if(vis==='oven'){ov.userData.fire(t);const hk=sid==='hook';const raw=pz.userData.L.raw.material,bkd=pz.userData.L.baked.material;let z,b;if(hk){z=-1.9;b=clamp(u/4.4);qA.visible=false}else{const i=eio((u-1.0)/.9),o=eio((u-5.3)/.9);z=lerp(1.5,-1.9,i)+2.5*o;b=clamp((u-2.1)/3.2);qA.visible=false}
  pz.position.set(0,.16+(z>-1.6?.05:0),z);pz.rotation.y=.5*b;pz.userData.ge.userData.set(1,eout(b));pz.userData.L.baked.visible=true;bkd.opacity=b;bkd.transparent=true;raw.transparent=false;pz.userData.L.baked.renderOrder=2;pz.userData.L.raw.visible=b<.995;pe.position.set(0,.14,hk?6:(u<2.3?Math.max(z,-1.9)+(u>1.9?(u-1.9)*12:0):(u>4.7?lerp(6,z,eout((u-4.7)/.6)):6)));steA(t,!hk&&u>5.6?1:0);
  const sec=Math.round(lerp(0,90,b));if(hk||(u>1.8&&u<5.4))lab['t'+sec]=[`${sec}秒`,'y',V(0,hk?.02:-.75,hk?.95:1.15),1,0,2]}
 if(sid==='rank'){const k=clamp((u-6.35)/.75);F.lift(cl,k);B.rotation.y=.25*Math.sin(t*.5);conf(u-6.5);stB(t,k);fB.userData.wave(t);fB.scale.setScalar(Math.max(.001,back((u-6.5)/.5)));if(u>7)lab.r=['評価 4.59（5点満点）','y',V(0,.0,1.9),clamp((u-7)/.2),0,back((u-7)/.35)]}
 if(sid==='dough'){const T0=[1.3,2.1,2.7,3.35],nm=['小麦粉','水','塩','酵母'];ing.forEach((g,i)=>{const k=back((u-T0[i])/.35);g.visible=k>0;g.scale.setScalar(Math.max(.001,k));lab['i'+i]=[nm[i],'',g.position.clone().add(V(0,.0,.62)),clamp((u-T0[i])/.15),0,back((u-T0[i])/.35)]})}
 if(sid==='hand'){const f=eio((u-2.5)/1.5);dp.userData.ge.userData.set(f,lerp(0,.25,f));const pk=eout(u/.4),po=eio((u-2.35)/.35);pin.visible=po<1;pin.position.set(3.2*po,.95-.0*pk+1.5*(1-pk),.35);pin.rotation.y=.12;xP.userData.pop(u<2.4?(u-1.7)/.3:0);const hv=eout((u-2.35)/.4);hands.forEach((g,i)=>{const sd=i?1:-1;g.visible=hv>0;const r=lerp(.32,1.0,f);g.position.set(sd*(r+.03*Math.sin(u*9)),lerp(.75,.34,f)+.05*Math.abs(Math.sin(u*9)),.35+3*(1-hv)+.1*Math.sin(u*9+i*3));g.rotation.y=sd*.55*f})}
 if(vis==='close'){pc.rotation.y=t*.12;stC(t,1);fC.userData.wave(t)}
 if(vis==='queen'){const v=u-2.9;F.talk(ck,u,u<6.5,0);ck.pose(1,.5,.9);qn.head.rotation.z=u>6.5?.08*Math.sin(u*5):0;qn.pose(0,u>6.5?1.0:.3,u>6.5?1.2:.4);qn.pose(1,u>6.5?1.0:.3,u>6.5?1.2:.4);lab.y=['1889年 ナポリ','y',V(0,2.95,-.5),clamp(v/.2),0,back(v/.35)];if(u>7)lab.b=['おいしい！','',V(-.6,2.72,-.3),clamp((u-7)/.15),0,back((u-7)/.3),true];if(u>7)lab.y[3]=0}
 if(vis==='letter'){const tw=sid==='twist';const a=tw?1:0;pg.position.y=.05+(tw?0:1.8*Math.pow(1-eout(u/.6),2));pg.rotation.y=tw?0:.25*(1-eout(u/.7));
  mg.visible=tw&&u<8.9;const m1=eio((u-3.4)/.7),m2=eio((u-6.6)/.6);const mp=V(1.9,.32,2.6).lerp(sealP.clone().setY(.32),m1).lerp(signP.clone().setY(.32),m2);mg.position.copy(mp);xs.userData.pop(tw?(u-6.3)/.3:0);xg.userData.pop(tw?(u-8.3)/.3:0);const fk=tw?clamp((u-9.75)/.22):0;fake.visible=fk>0;fake.scale.setScalar(lerp(2.2,1,fk));fake.material.opacity=fk;
  if(tw){lab.s=['印章','',V(-.47,.1,.27),clamp((u-4.2)/.2),0,back((u-4.2)/.35)];lab.h=['筆跡','',V(.42,.1,.27),clamp((u-7.5)/.2),0,back((u-7.5)/.35)]}else lab.k=['お礼の手紙','y',V(0,.1,-1.62),clamp((u-1.6)/.2),0,back((u-1.6)/.35)]}
 if(sid==='book'){const T0=[.8,1.45,2.25];toms.forEach((g,i)=>{const b=g.userData.b??=g.scale.clone();const k=back((u-T0[i])/.35);g.visible=k>0;g.scale.copy(b).multiplyScalar(Math.max(.001,k))});bk.position.y=1.6*(1-eout(u/.5));lab.y=['1853年の本','y',V(-.8,.1,-1.25),clamp((u-3.6)/.2),0,back((u-3.6)/.35)];lab.z=['王妃が来たのは 1889年','',V(.62,.1,-1.25),clamp((u-4.6)/.2),0,back((u-4.6)/.35)]}
 return lab}
return {SHOTS,update,BG:{dk:new THREE.Color(0x2c1d17),dk2:new THREE.Color(0x3a2010),warm:new THREE.Color(0xe9cfa6),cream2:new THREE.Color(0xdfead8),royal:new THREE.Color(0x7f2f3a)}};
}
