// 料理クイズ: コチニータ・ピビル（メキシコ） 豚肉 → 赤いペースト → 酸っぱいオレンジ → 香味 → バナナの葉 → 土に埋める → ほぐす
import food from '../../food.js';
const pic=async n=>{const i=new Image();i.src=`eps/food_cochinita/photo${n}.jpg`;await i.decode();return i};
const PICS=[  // 正解のあとに見せる実物の写真
 {img:await pic(1),at:0,x:[30,62],z:[1,1],note:'写真：Jennifer Woodard Maderazo（CC BY 2.0）'},
 {img:await pic(2),at:4,x:[35,68],z:[1,1],note:'写真：Ryan Snyder（CC BY 2.0）'},
 {img:await pic(1),at:7.8,x:[78,50],z:[1.2,1.05],note:'写真：Jennifer Woodard Maderazo（CC BY 2.0）'}];
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,sun,rim}=K;const F=food(K);
const RED=[0xa8401f,0xb9562a,0x8a2f16,0xc7713c,0x74260f],ACH=new THREE.Color(0x9a2c10),WHITE=new THREE.Color(0xffffff);
// 葉のテクスチャ
const leafT=F.tex(512,512,(x,w,h)=>{x.fillStyle='#3f8f35';x.fillRect(0,0,w,h);const r=F.rng(2);for(let i=0;i<70;i++){x.strokeStyle=i%2?'rgba(150,205,95,.35)':'rgba(20,70,25,.35)';x.lineWidth=2+3*r();const y=i*h/60-40;x.beginPath();x.moveTo(0,y+60);x.quadraticCurveTo(w*.25,y+10,w/2,y);x.quadraticCurveTo(w*.75,y+10,w,y+60);x.stroke()}x.fillStyle='#a8cf6b';x.fillRect(w/2-7,0,14,h)});
const leafM=()=>F.wet(0xffffff,{map:leafT,roughness:.4,clearcoat:.5,side:THREE.DoubleSide});
function leaf(parent,w,l,rot,y){const g=new THREE.PlaneGeometry(w,l,16,24);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i)/(l/2),x=p.getX(i);p.setX(i,x*Math.sqrt(Math.max(.02,1-Math.pow(Math.abs(z),3.2))));p.setY(i,.05*Math.pow(Math.abs(x)/(w/2),2)+.015*Math.sin(z*9+x*6))}g.computeVertexNormals();const o=mesh(g,leafM(),V(0,y,0),parent);o.rotation.y=rot;return o}
// 包み
function parcel(parent){const g=F.group(parent);const geo=F.lumpGeo(.44,.22,.33,{box:.5,amp:.035,freq:2,seed:3,detail:22});const p=geo.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push(p.getX(i)*1.1+.5+p.getY(i)*.6,p.getZ(i)*1.4+.5+p.getY(i)*.5);geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mesh(geo,leafM(),V(0,.22,0),g);
 const s=mat(0xe8d7ae,{roughness:.9});rbox(.03,.47,.7,.014,s,V(-.14,.22,0),g);rbox(.03,.47,.7,.014,s,V(.14,.22,0),g);rbox(.92,.47,.03,.014,s,V(0,.22,0),g);
 for(const q of [-1,1]){const k=mesh(new THREE.TorusGeometry(.055,.014,8,20),s,V(.14+q*.05,.47,0),g);k.rotation.x=1.2}return g}
function orangeHalf(parent){const g=F.group(parent);const t=F.tex(256,256,(x)=>{x.fillStyle='#e8872a';x.fillRect(0,0,256,256);x.fillStyle='#fff3cf';x.beginPath();x.arc(128,128,116,0,7);x.fill();for(let i=0;i<9;i++){const a=i/9*6.283;x.fillStyle='#ffb52e';x.beginPath();x.moveTo(128+12*Math.cos(a+.35),128+12*Math.sin(a+.35));x.arc(128,128,104,a+.06,a+.64);x.closePath();x.fill()}});
 const h=mesh(new THREE.SphereGeometry(.17,32,18,0,6.284,0,Math.PI/2),F.wet(0xd98a24,{roughness:.5}),V(0,0,0),g);h.rotation.x=Math.PI;const f=mesh(new THREE.CircleGeometry(.17,40),F.wet(0xffffff,{map:t,roughness:.25}),V(0,.001,0),g);f.rotation.x=-Math.PI/2;return g}
const onionGeo=new THREE.TorusGeometry(.085,.013,8,22,Math.PI*1.25);
const pickles=(parent,n,R,H,opts)=>F.rain(parent,onionGeo,F.wet(0xffffff,{roughness:.25}),n,(i,r)=>{const a=r()*6.283,d=R*Math.sqrt(r());return{p:V(d*Math.cos(a),H*(1-.5*(d/R)**2)+.02*r(),d*Math.sin(a)),r:[Math.PI/2+(r()-.5)*.7,(r()-.5)*.6,r()*6.283],s:.7+.6*r(),c:[0xe0439a,0xc42a80,0xf27dbd,0xf5a9d2][i%4]}},opts);
// ---- 仕込み（鉢）
const prep=F.stage();const bowl=F.bowl(prep,.74,.32,0x3f6f9a);
const meat=F.group(prep);const pork=F.meat(.42,.21,.31,4);pork.position.y=.27;meat.add(pork);const bone=0;
const paste=F.group(prep);const pb=F.rain(paste,F.lumpGeo(.1,.06,.09,{amp:.2,freq:2,detail:8}),F.wet(0xa81f0c,{roughness:.25}),9,(i,r)=>{const a=i*2.4,d=.1+.24*(i/9);return{p:V(d*Math.cos(a),.49-.25*d,d*.75*Math.sin(a)),r:[0,r()*6,0],s:.8+.7*r()}},{t0:.35,dur:1.2,h:1.6,seed:2});
const pasteDish=F.group(prep);
const juice=F.liquid(prep,.6,0xe0701c,.1,{transparent:true,opacity:.9});
const oh=[orangeHalf(prep),orangeHalf(prep)];const oWhole=[];const drops=F.rain(prep,new THREE.SphereGeometry(.022,10,8),F.wet(0xffa526),50,(i,r)=>({p:V((i%2?.22:-.22)+(r()-.5)*.12,.2,(r()-.5)*.15),r:[0,0,0],s:[.8,1.5,.8]}),{t0:.7,dur:2.2,h:.72,fall:.4,spread:0,seed:6});
const garl=[F.garlic(prep,1.1),F.garlic(prep,1.0),F.garlic(prep,.9)];
const herbs=F.rain(prep,new THREE.BoxGeometry(.03,.004,.016),mat(0xffffff,{roughness:.8}),170,(i,r)=>{const a=r()*6.283,d=.36*Math.sqrt(r());return{p:V(d*Math.cos(a),.485-.2*d*d,d*.75*Math.sin(a)),r:[(r()-.5),r()*6,(r()-.5)],s:.7+.8*r(),c:[0x5f7a2c,0x7a8c3a,0x455f22][i%3]}},{t0:1.2,dur:1.1,h:1.4,seed:3});
const salt=F.rain(prep,new THREE.BoxGeometry(.013,.013,.013),mat(0xffffff),150,(i,r)=>{const a=r()*6.283,d=.36*Math.sqrt(r());return{p:V(d*Math.cos(a),.487-.2*d*d,d*.75*Math.sin(a)),r:[r(),r(),r()],s:.8+.6*r()}},{t0:2.3,dur:1.0,h:1.4,seed:9});
// ---- 葉で包む
const wrap=F.stage();const L1=leaf(wrap,.8,2.0,0,.02),L2=leaf(wrap,.8,2.0,Math.PI/2,.05);const wm=F.meat(.42,.21,.31,4);wm.material.color.copy(ACH);wm.position.y=.27;wrap.add(wm);const pc=parcel(wrap);
const flaps=[0,1,2,3].map(i=>{const g=F.group(wrap);g.rotation.y=i*Math.PI/2;const h=F.group(g,V(0,.05,i%2?.44:.36));const o=leaf(h,.7,.75,0,0);o.position.z=.37;return h});
// ---- 穴
const pit=F.group();const soilT=F.tex(512,512,(x)=>{x.fillStyle='#8a5a34';x.fillRect(0,0,512,512);const r=F.rng(5);for(let i=0;i<2600;i++){x.fillStyle=['rgba(60,35,18,.35)','rgba(190,140,90,.3)','rgba(110,70,40,.5)'][i%3];x.beginPath();x.arc(r()*512,r()*512,1+4*r(),0,7);x.fill()}});soilT.wrapS=soilT.wrapT=THREE.RepeatWrapping;soilT.repeat.set(3,3);
const soilM=mat(0xffffff,{map:soilT,roughness:1});const gr=new THREE.RingGeometry(.78,6,64,24);{const p=gr.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=Math.hypot(x,y);p.setZ(i,(d<.8?.05:.0)+.09*Math.exp(-(((d-1.02)/.17)**2))+.05*(F.noise(x*2.5,y*2.5,1)-.5)*clamp((d-.8)*3))}gr.computeVertexNormals()}
const ground=mesh(gr,soilM,V(0,.02,0),pit);ground.rotation.x=-Math.PI/2;
const wall=mesh(new THREE.CylinderGeometry(.8,.66,.9,48,1,true),mat(0x6e4526,{map:soilT,side:THREE.BackSide,roughness:1}),V(0,-.39,0),pit);const bot=mesh(new THREE.CircleGeometry(.7,40),mat(0x2a1a10),V(0,-.83,0),pit);bot.rotation.x=-Math.PI/2;
const stoneM=new THREE.MeshStandardMaterial({color:0x5a4a45,emissive:0xff4a10,emissiveIntensity:.45,roughness:.9});F.rain(pit,F.lumpGeo(.13,.1,.12,{amp:.12,freq:2,detail:8}),stoneM,26,(i,r)=>{const a=r()*6.283,d=.55*Math.sqrt(r());return{p:V(d*Math.cos(a),-.74+.05*r(),d*Math.sin(a)),r:[r()*3,r()*6,0],s:.8+.6*r()}},{});
const fire=F.fire(pit,[...Array(9)].map((_,i)=>V(.45*Math.cos(i*.7),-.75,.45*Math.sin(i*.7))),.42);const glow=new THREE.PointLight(0xff6a20,0,3);glow.position.set(0,-.3,0);pit.add(glow);
const pp=parcel(pit);const lid=F.group(pit);
const clods=F.rain(pit,F.lumpGeo(.15,.1,.14,{amp:.18,freq:2,detail:8}),mat(0x7d5130,{roughness:1}),230,(i,r)=>{const a=r()*6.283,k=i/230,d=.78*Math.sqrt(r());return{p:V(d*Math.cos(a),lerp(-.45,.14,Math.min(1,k*1.15))-.1*d,d*Math.sin(a)),r:[r()*3,r()*6,r()*3],s:.6+.7*r(),c:[0x8a5a34,0x6e4526,0x9a6a40][i%3]}},{t0:3.6,dur:2.1,h:1.8,fall:.35,seed:4});
const pSteam=F.steam(pit,{n:10,r:.4,y:.2,h:1.2,op:.22});const moon=mesh(new THREE.SphereGeometry(.2,32,24),new THREE.MeshBasicMaterial({color:0xfff1b8,fog:false}),V(0,2,-4),pit);
const stars=[];{const r=F.rng(12);for(let i=0;i<46;i++){const s=mesh(new THREE.SphereGeometry(.012+.012*r(),8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),V((r()-.5)*4.4,1.6+r()*3.2,-4.4),pit);s.castShadow=false;stars.push(s)}}
// ---- ほぐした肉
const pull=F.stage();leaf(pull,1.05,1.9,Math.PI/2+.15,.02);
const st=F.strands(pull,620,.5,.3,RED,{len:.25,th:.0125,curl:.8,opts:{t0:.1,dur:1.5,h:.5,fall:.3}});const pk=pickles(pull,46,.3,.33,{t0:2.9,dur:1.1,h:1.4});const smP=F.steam(pull,{n:10,r:.35,y:.3});
// ---- 完成の一皿
const dish=F.stage();F.plate(dish,.84,0x2f6b78);leaf(dish,.72,1.45,Math.PI/2+.2,.07);
const D=F.group(dish,V(-.05,.08,.06));mesh(F.lumpGeo(.36,.2,.32,{amp:.06}),F.wet(0x9c2a12),V(0,.03,0),D);F.strands(D,640,.43,.27,RED,{len:.24,th:.0125,curl:.8});pickles(D,44,.25,.33,{seed:3});
for(let i=0;i<4;i++){const t=F.lump(.27,.014,.27,{amp:.05,freq:3,seed:i,detail:16,col:(a,n)=>F.mix(0xf2cf74,0xb9782c,clamp((n(5)-.62)*4))},null,V(.3+.02*i,.12+.035*i,-.42+.03*i),dish);t.rotation.set(.28,i,-.12)}
const so=orangeHalf(dish);so.position.set(.5,.2,.32);so.rotation.set(.5,0,-.3);so.scale.setScalar(.8);
F.rain(D,new THREE.BoxGeometry(.03,.004,.02),mat(0x4f8a2f),16,(i,r)=>({p:V((r()-.5)*.5,.36+.01*r(),(r()-.5)*.4),r:[r()-.5,r()*6,r()-.5],s:1.2}),{seed:21});
const clo=F.cloche(dish),dSteam=F.steam(dish,{n:12,r:.4,y:.3}),conf=F.confetti(dish);
const Q=[V(.35,3.0,3.5),V(0,.42,0)],top=[V(.1,3.3,2.8),V(0,.34,0)];
const sh=(a,b,bg,f=30)=>[a[0],a[1],b[0],b[1],bg,f];const z=(q,k,dx=0)=>[q[0].clone().multiplyScalar(k).add(V(dx,0,0)),q[1]];
const SHOTS={hook:sh(z(Q,1.02),z(Q,.95),'night'),m1:sh(z(Q,1),z(Q,.94),'cream'),m2:sh(z(top,1),z(top,.94),'rose'),m3:sh([V(0,2.5,4.3),V(0,.62,0)],[V(0,2.4,4.1),V(0,.6,0)],'lem'),m4:sh(z(top,1),z(top,.92),'mint'),g1:sh(z(Q,.9,-.5),z(Q,.86,.5),'lav'),
 m5:sh(z(top,1.12),z(top,1.06),'mint'),pit:sh([V(0,3.6,3.3),V(0,-.15,0)],[V(0,3.3,3.0),V(0,-.1,0)],'sky',32),wait:sh([V(0,1.35,5.7),V(0,.95,0)],[V(0,1.3,5.4),V(0,.95,0)],'night',44),m6:sh(z(Q,.92),z(Q,.84),'rose'),
 quiz:sh(z(Q,1.0),z(Q,.96),'night'),c3:sh(z(Q,.95),z(Q,.94),'night'),c2:sh(z(Q,.92),z(Q,.91),'night'),c1:sh(z(Q,.89),z(Q,.88),'night'),ans:sh(z(Q,1.0),z(Q,.86),'gold'),name:sh(z(Q,.86,.35),z(Q,.8,-.35),'gold'),end:sh(z(top,1),z(top,.94),'gold'),cite:sh(z(Q,.9),z(Q,.88),'cream'),outro:sh(z(Q,.9),z(Q,.88),'cream')};
const items=[['m1',.5,'豚肉'],['m2',.6,'赤い種のペースト'],['m3',.6,'すっぱいオレンジ'],['m4',.5,'にんにく'],['m4',1.3,'オレガノ'],['m4',2.2,'塩'],['m5',.5,'バナナの葉'],['m6',2.4,'紫玉ねぎの酢漬け']];
const order=['m1','m2','m3','m4','g1'];
function update(id,u,t,s){
 const n=order.indexOf(id);const inPit=id==='pit'||id==='wait';
 F.table.visible=F.floor.visible=!inPit;prep.visible=n>=0;wrap.visible=id==='m5';pit.visible=inPit;pull.visible=id==='m6';dish.visible=['hook','quiz','c3','c2','c1','ans','name','end','cite','outro'].includes(id);
 const at=(k)=>n<k?-1:n===k?u:99;
 if(prep.visible){F.drop(meat,at(0)+(n?0:0),.12,V(0,0,0),{h:1.9,spin:1.5});
  const a=at(1);paste.visible=a>0;pb.at(a);const coat=n<1?0:n===1?eio((u-1.0)/2.2):1;pork.material.color.copy(WHITE).lerp(ACH,coat);if(n>=1){const f=n===1?1-eio((u-1.9)/1.6)*.95:.05;paste.scale.set(1+.3*(1-f),Math.max(.001,f),1+.3*(1-f));paste.position.y=(1-f)*.46;if(f<=.06)paste.visible=false}
  const j=at(2);const lv=n<2?0:clamp(n===2?(u-.9)/2.2:1);juice.visible=lv>.01;juice.position.y=.07+.1*lv;juice.scale.setScalar(.72+.24*lv);juice.wave(t,.008);
  oh.forEach((o,i)=>{o.visible=n===2;const q=eout((u-.1-.12*i)/.4);const sq=1-.22*Math.max(0,Math.sin((u-.7)*5+i*1.5))*(u>.7?1:0);o.position.set(i?.24:-.24,lerp(2.6,.98,q),0);o.rotation.set(Math.PI*.86,0,i?.12:-.12);o.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq))});
  drops.visible=n===2;if(n===2)drops.at(u,(o,i)=>{const e=u-(.7+2.2*i/50);if(e>.42)o.scale.setScalar(.0001)});
  garl.forEach((g,i)=>F.drop(g,at(3),.15+.15*i,[V(-.52,.2,.2),V(.52,.19,.12),V(.08,.2,.47)][i],{h:1.5,spin:3}));
  herbs.visible=salt.visible=n>=3;herbs.at(at(3));salt.at(at(3));
  meat.rotation.y=id==='g1'?.3*Math.sin(u*1.2):0;herbs.rotation.y=salt.rotation.y=meat.rotation.y}
 if(id==='m5'){const l1=eout((u-.1)/.5),l2=eout((u-.3)/.5);L1.position.set(0,.02,lerp(-3,0,l1));L2.position.set(lerp(3,0,l2),.05,0);const w=clamp((u-1.7)/1.0);const done=u>2.75;
  F.drop(wm,u,.7,V(0,.27,0),{h:1.6});L1.visible=L2.visible=u<1.7;wm.visible=wm.visible&&!done;
  flaps.forEach((f,i)=>{f.visible=u>=1.7&&!done;f.rotation.x=-eio((w*1.5-i*.16))*2.05});pc.visible=done;const q=back((u-2.75)/.35);pc.scale.setScalar(Math.max(.01,.82+.18*q));pc.rotation.y=.35*eio((u-2.9)/1.5)}
 if(inPit){const w=id==='wait';const q=eio((u-1.7)/1.3);pp.visible=!w&&u<5.6&&u>.9;pp.position.set(0,lerp(1.25,-.72,q)+(1-eout((u-.9)/.5))*2.2,0);pp.rotation.y=.4*(1-q);
  clods.at(w?99:u);const cov=w?0:1-clamp((u-4.3)/.8);fire(t,cov*(1-.55*q));glow.intensity=5*cov*(.85+.15*Math.sin(t*19));pSteam(t,w?1:0);
  moon.visible=w;stars.forEach((o,i)=>{o.visible=w&&Math.sin(t*3+i*1.7)>-.75});if(w){const p=u/s.len;moon.position.set(lerp(-1.5,1.5,p),1.75+.5*Math.sin(Math.PI*p),-4)}
  if(w){sun.color.set(0x9fb4ff)}}
 if(id!=='wait')sun.color.set(0xffffff);
 if(id==='m6'){st.at(u);pk.at(u);smP(t,clamp(1.6-u*.3))}
 if(dish.visible){const closed=['hook','quiz','c3','c2','c1'].includes(id);const o=id==='ans'?eio((u-.15)/.8):closed?0:1;clo.visible=o<.98;clo.position.set(o*.9,.1+1.9*o,-o*.6);clo.rotation.z=-.7*o;
  if(closed&&id!=='hook')clo.position.y+=.012*Math.abs(Math.sin(t*22));dSteam(t,closed?0:.8);conf(id==='ans'?u-.35:id==='name'?u+F.scenes.ans.len-.35:-1);if(id==='end')conf(-1);dish.rotation.y=closed?0:.25*Math.sin(t*.5)}
 F.overlay(id,u,t,items,{n:30,t:s.id==='name'?s.dur-1.5:0,photos:{ids:['name','end'],list:PICS}});
 const L={};if(id==='hook'||id==='quiz')L.q=['？','y',V(0,.7,.38),id==='hook'?1:eout(u/.3),0,4.2+.25*Math.sin(t*5)];
 return L}
return {SHOTS,update,BG:{night:new THREE.Color(0x2b2350),lem:new THREE.Color(0xfbeec2),gold:new THREE.Color(0xf7c948)}}}
