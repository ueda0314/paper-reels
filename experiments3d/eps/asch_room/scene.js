// Asch (1956) を「この部屋では」型で語り直す。ブロック人形・一人称・約1秒ごとのカット
// 席順は原著どおり: 2列、本当の参加者は後ろの列の最後から2番目
await document.fonts.load('900 40px JP');
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,camera,sun,hemi,rim}=K;
const box=(w,h,d,m,p,par)=>mesh(new THREE.BoxGeometry(w,h,d),m,p,par);
const inkM=mat(0x16181f,{roughness:.5});

// ---- 部屋 ----
const room=new THREE.Group();scene.add(room);
const wallM=mat(0xe6dcc6,{roughness:.95}),wainM=mat(0x7c9a92,{roughness:.9}),woodM=mat(0xc79a63,{roughness:.8}),wood2=mat(0xb98a54,{roughness:.8});
const flat=o=>{o.castShadow=false;return o};
for(let i=0;i<18;i++){for(let k=0;k<13;k++)flat(box(0.5,0.04,1,i%2?woodM:wood2,V(-4.25+i*0.5,-0.005,-3.4+k),room))} // 1枚の長い板だと、一部のコマで板が消える（ソフト描画）
flat(box(9,8,0.1,wallM,V(0,4,-2.6),room));flat(box(9,1.1,0.12,wainM,V(0,0.55,-2.59),room));
for(const s of [-1,1]){flat(box(0.1,8,13,wallM,V(3.6*s,4,2.6),room));flat(box(0.12,1.1,13,wainM,V(3.59*s,0.55,2.6),room))}
const front=new THREE.Group();room.add(front);flat(box(9,8,0.1,wallM,V(0,4,6.6),front));flat(box(9,1.1,0.12,wainM,V(0,0.55,6.59),front));
const skyM=new THREE.MeshBasicMaterial({color:0xbfe3f2});
for(const x of [-1.9,1.9]){flat(box(1.35,1.5,0.06,mat(0xffffff),V(x,3.15,-2.53),room));flat(box(1.2,1.35,0.07,skyM,V(x,3.15,-2.52),room));flat(box(0.05,1.35,0.09,mat(0xffffff),V(x,3.15,-2.52),room))}
box(0.62,0.62,0.06,mat(0x3d405b),V(0,3.3,-2.52),room);box(0.52,0.52,0.07,mat(0xffffff),V(0,3.3,-2.515),room);
box(0.04,0.2,0.02,inkM,V(0,3.38,-2.47),room);box(0.15,0.04,0.02,inkM,V(0.06,3.3,-2.47),room);
box(5.6,1.0,1.5,mat(0xa9804f,{roughness:.85}),V(0,0.5,-1.75),room); // 後ろの列の段

// ---- 2枚のカード ----
function digit(txt,size=0.3){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.font='900 104px JP';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#16181f';g.fillText(txt,64,68);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:t,transparent:true}))}
const board=new THREE.Group();board.position.set(0,0,6.1);board.rotation.y=Math.PI;scene.add(board); // 回転後: +x が見る人の左→右
rbox(3.1,2.5,0.12,0.04,mat(0x2f5d50,{roughness:.8}),V(0,2.0,-0.1),board);rbox(3.3,0.12,0.25,0.03,woodM,V(0,0.72,-0.02),board);
for(const x of [-1.4,1.4])box(0.1,0.8,0.1,wood2,V(x,0.36,-0.1),board);
const cardM=mat(0xffffff,{roughness:.7});
rbox(0.75,2.05,0.04,0.02,cardM,V(-1.02,2.02,0),board);rbox(1.85,2.05,0.04,0.02,cardM,V(0.48,2.02,0),board);
const BY=1.38,U=0.33;
const bars=[-1.02,-0.1,0.48,1.06].map(x=>box(0.11,1,0.03,inkM,V(x,BY,0.03),board));
[1,2,3].forEach((n,k)=>{const d=digit(String(n));d.position.set(-0.1+0.58*k,BY-0.18,0.03);board.add(d)});
const setLines=a=>a.forEach((L,k)=>{bars[k].scale.y=L*U;bars[k].position.y=BY+L*U/2});
const Q1=[2.6,2.0,2.6,3.6],Q2=[2,2,1,1.5],Q3=[3,3.75,4.25,3]; // Q3 は最初に全員が間違える問題の長さ（インチ）。Q1・Q2 は説明用
const anchor=(k,y=BY+4.6*U)=>board.localToWorld(V([-1.02,-0.1,0.48,1.06][k],y,0.1));

// ---- ブロック人形（正面は +z）----
function doll(o){const g=new THREE.Group();(o.parent||scene).add(g);const P={g};
 const top=mat(o.top),leg=mat(o.leg??0x343a46),skin=mat(o.skin??0xeab483,{roughness:.65}),hair=mat(o.hair??0x2d2a32,{roughness:.8});
 P.top=top;const sit=o.sit!==false;const hy=sit?0.5:0.72;
 const body=new THREE.Group();body.position.y=hy;g.add(body);P.body=body;
 rbox(0.62,0.64,0.34,0.035,top,V(0,0.32,0),body);
 for(const s of [-1,1]){if(sit){rbox(0.27,0.24,0.62,0.03,leg,V(0.155*s,0.0,0.24),g).position.y=hy-0.02;rbox(0.25,0.46,0.25,0.03,leg,V(0.155*s,0.23,0.45),g);rbox(0.27,0.11,0.36,0.03,inkM,V(0.155*s,0.055,0.5),g)}
  else{rbox(0.28,0.7,0.28,0.03,leg,V(0.155*s,0.37,0),g);rbox(0.29,0.11,0.38,0.03,inkM,V(0.155*s,0.055,0.05),g)}}
 if(sit){rbox(0.72,0.08,0.62,0.02,wood2,V(0,hy-0.18,-0.02),g);rbox(0.72,0.75,0.08,0.02,wood2,V(0,hy+0.2,-0.3),g);for(const a of [-0.3,0.3])box(0.07,hy-0.2,0.07,wood2,V(a,(hy-0.2)/2,-0.26),g)}
 // 腕
 P.arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.42*s,0.56,0);body.add(a);rbox(0.2,0.42,0.24,0.03,top,V(0,-0.16,0),a);rbox(0.19,0.2,0.23,0.03,skin,V(0,-0.44,0),a);P.arms.push(a)}
 // 頭
 const H=new THREE.Group();H.position.y=0.68;body.add(H);P.head=H;
 rbox(0.56,0.52,0.52,0.05,skin,V(0,0.27,0),H);
 rbox(0.6,0.15,0.56,0.04,hair,V(0,0.5,-0.01),H);rbox(0.6,0.34,0.14,0.04,hair,V(0,0.36,-0.22),H);
 if(o.cap){rbox(0.62,0.18,0.58,0.05,mat(o.cap),V(0,0.53,0),H);rbox(0.5,0.05,0.26,0.02,mat(o.cap),V(0,0.47,0.36),H)}
 P.eyes=[];P.brows=[];for(const s of [-1,1]){P.eyes.push(box(0.075,0.11,0.02,inkM,V(0.12*s,0.29,0.262),H));P.brows.push(box(0.12,0.028,0.02,inkM,V(0.12*s,0.39,0.264),H))}
 P.mouth=box(0.15,0.03,0.02,inkM,V(0,0.13,0.263),H);
 P.smile=new THREE.Group();H.add(P.smile);box(0.16,0.03,0.02,inkM,V(0,0.115,0.263),P.smile);for(const s of [-1,1])box(0.03,0.055,0.02,inkM,V(0.09*s,0.14,0.263),P.smile);
 P.drops=[0,1].map(i=>{const d=box(0.05,0.085,0.03,new THREE.MeshStandardMaterial({color:0x58b7ee,roughness:.2}),V(i?-0.21:0.22,0.3,0.27),H);return d});
 if(o.pos)g.position.copy(o.pos);
 P.reset=()=>{g.visible=true;body.rotation.set(0,0,0);H.rotation.set(0,0,0);P.arms.forEach(a=>a.rotation.set(-0.55,0,0));P.mouth.visible=true;P.mouth.scale.set(1,1,1);P.smile.visible=false;P.drops.forEach(d=>d.visible=false);P.brows.forEach(b=>{b.rotation.z=0;b.position.y=0.39});P.eyes.forEach(e=>e.scale.set(1,1,1))};
 P.raise=(k)=>P.arms[1].rotation.set(lerp(-0.55,-2.95,k),0,lerp(0,0.12,k));
 P.talk=(t,on)=>{P.mouth.scale.set(on?0.8:1,on?2.2+1.8*Math.sin(t*26):1,1)};
 P.worry=k=>{P.brows[0].rotation.z=0.35*k;P.brows[1].rotation.z=-0.35*k;P.brows.forEach(b=>b.position.y=0.39+0.03*k)};
 P.sweat=t=>P.drops.forEach((d,i)=>{const q=(t*0.9+i*0.5)%1;d.visible=true;d.position.y=0.4-0.3*q;d.scale.setScalar(Math.min(1,q*5))});
 P.happy=on=>{P.smile.visible=on;P.mouth.visible=!on};
 P.reset();return P}
const GRAY=0x8b93a1,XS=[-1.44,-0.48,0.48,1.44],ME=6;
const ppl=[];for(let i=0;i<8;i++){const r=i>3?1:0;ppl.push(doll({parent:room,top:i===ME?0xffb400:GRAY,hair:i===ME?0x6b3f22:0x2d2a32,cap:i===ME?0xe4572e:null,pos:V(XS[i%4],r?1.0:0,r?-1.55:0)}))}
const me=ppl[ME],others=ppl.filter((_,i)=>i!==ME);
const spot=new THREE.SpotLight(0xfff2d0,0,9,0.32,0.5);spot.position.set(0.48,5.2,0.6);spot.target=me.g;room.add(spot);
const under=new THREE.PointLight(0xff5a4a,0,7);under.position.set(0,0.7,2.2);room.add(under);

// ---- 結果の棒 ----
const st=new THREE.Group();scene.add(st);flat(rbox(3.2,0.14,1.2,0.04,mat(0xffffff),V(0,0.07,0),st));
const mk=(x,c)=>{const g=new THREE.Group();g.position.set(x,0.14,0);st.add(g);box(0.72,1,0.72,mat(c),V(0,0.5,0),g);return g};
const bA=mk(-0.6,0x8b93a1),bB=mk(0.6,0xffb400);
const dA=doll({parent:st,sit:false,top:0xffb400,cap:0xe4572e,hair:0x6b3f22});dA.g.scale.setScalar(0.5);
const dB=doll({parent:st,sit:false,top:0xffb400,cap:0xe4572e,hair:0x6b3f22});dB.g.scale.setScalar(0.5);
// ---- 4人に1人 ----
const four=new THREE.Group();scene.add(four);
const fs=[0,1,2,3].map(i=>doll({parent:four,sit:false,top:0xffb400,cap:0xe4572e,hair:0x6b3f22,pos:V((i-1.5)*0.9,0,0)}));

const v=(a)=>V(...a);
// カット割り: [開始秒, カメラ, 注視点, 画角, 終わりのカメラ, 終わりの注視点]
const CUTS={
 hook:[[0,[0,2.3,9.6],[0,1.75,-0.6],36,[0,2.3,8.6],[0,1.75,-0.6]],[1.7,[-2.5,3.0,3.6],[0.05,2.3,-0.9],48,[-2.1,3.0,3.2],[0.2,2.4,-0.9]]],
 hook2:[[0,[0.48,2.5,2.6],[0.48,2.55,-1.5],34,[0.48,2.5,1.7],[0.48,2.55,-1.5]]],
 easy:[[0,[0,2.1,-0.1],[0,2.05,6],54,[0,2.1,0.5],[0,2.05,6]]],
 easy2:[[0,[0,2.3,9.0],[0,1.75,-0.6],36,[0,2.3,8.6],[0,1.75,-0.6]]],
 q3:[[0,[0,2.1,-0.1],[0,1.85,6],54,[0,2.1,0.5],[0,1.85,6]]],
 t1:[[0,[-1.0,1.7,4.3],[-1.35,1.5,0],36,[-1.05,1.65,3.6],[-1.38,1.5,0]]],
 t2:[[0,[-0.9,1.7,4.2],[-0.46,1.5,0],36,[-0.85,1.65,3.5],[-0.47,1.5,0]]],
 t3:[[0,[1.1,1.7,4.1],[0.5,1.5,0],36,[1.05,1.65,3.4],[0.49,1.5,0]]],
 t4:[[0,[-2.9,3.4,5.4],[0.05,1.75,-0.8],44,[-2.5,3.3,4.9],[0.1,1.75,-0.8]]],
 me:[[0,[0.48,2.6,3.4],[0.48,2.5,-1.5],34,[0.48,2.5,1.9],[0.48,2.55,-1.5]]],
 me2:[[0,[0.48,2.6,-1.2],[0,1.8,6],52,[0.1,2.3,0.6],[-0.1,1.8,6]],[1.72,[1.5,2.7,2.4],[0.48,2.55,-1.5],34,[1.3,2.65,2.0],[0.48,2.55,-1.5]]],
 ans:[[0,[0.48,2.45,1.5],[0.48,2.45,-1.5],32,[0.48,2.42,0.5],[0.48,2.45,-1.5]]],
 ans2:[[0,[0.48,2.55,1.9],[0.48,2.42,-1.5],34,[0.48,2.55,2.2],[0.48,2.42,-1.5]]],
 ans3:[[0,[0,2.3,8.2],[0,1.75,-0.6],36,[0,2.3,9.4],[0,1.75,-0.6]]],
 rev:[[0,[0,2.3,9.2],[0,1.95,-0.6],36,[0,2.3,8.4],[0,1.95,-0.6]],[1.62,[0.4,3.75,-2.35],[0.0,1.55,0.8],74,[0.4,3.85,-2.4],[0.0,1.5,0.8]]],
 rev2:[[0,[0.48,3.9,3.6],[0.48,2.2,-1.3],36,[0.48,4.4,5.6],[0.3,2.0,-1.1]]],
 title:[[0,[-3.0,4.2,6.6],[0.1,2.0,-0.6],42,[-1.8,4.0,7.2],[0.05,2.05,-0.6]]],
 r1:[[0,[0,1.7,10.0],[0,1.05,0],34,[0,1.7,9.6],[0,1.05,0]]],
 r2:[[0,[0,1.7,9.6],[0,1.05,0],34,[0,1.7,9.3],[0,1.05,0]]],
 ind:[[0,[0,1.6,11.2],[0,1.3,0],32,[0,1.55,10.6],[0,1.3,0]]],
 ally:[[0,[-0.9,2.75,2.6],[-0.4,2.72,-1.5],38,[-0.8,2.75,2.3],[-0.36,2.72,-1.5]],[2.05,[0,2.8,4.2],[0.0,2.85,-1.5],40,[0,2.8,3.7],[0.0,2.85,-1.5]]],
 end:[[0,[0,2.3,9.4],[0,1.75,-0.6],36,[0,2.3,8.6],[0,1.75,-0.6]]],
 end2:[[0,[0.48,2.55,2.6],[0.48,2.56,-1.5],34,[0.48,2.5,2.1],[0.48,2.53,-1.5]]],
 cite:[[0,[0,2.4,9.4],[0,1.8,-0.6],36,[0,2.4,9.0],[0,1.8,-0.6]]],
 outro:[[0,[0,2.3,9.4],[0,2.2,-0.6],36,[0,2.3,8.8],[0,2.2,-0.6]]],
};
const DARK=new Set(['rev','rev2']),MID=new Set(['me','ans','ans2','t4']);
const bgOf=id=>DARK.has(id)?'dark':['r1','r2'].includes(id)?'mint':id==='ind'?'sky':'cream';
const SHOTS={};for(const id in CUTS){const c=CUTS[id][0];SHOTS[id]=[v(c[1]),v(c[2]),v(c[4]),v(c[5]),bgOf(id),c[3]]}
const lookAtMe=(P,k)=>{const d=wpos(me.g).sub(P.g.getWorldPosition(V(0,0,0)));let a=Math.atan2(d.x,d.z);P.body.rotation.y=a*0.45*k;P.head.rotation.y=a*0.52*k};

function update(id,u,t,s){
 const L={};const cs=CUTS[id];let ci=0;cs.forEach((c,k)=>{if(u>=c[0])ci=k});const c=cs[ci],end=ci+1<cs.length?cs[ci+1][0]:s.len;
 const p=eout((u-c[0])/Math.max(0.01,end-c[0]));camera.position.lerpVectors(v(c[1]),v(c[4]),p);camera.fov=c[3];camera.lookAt(V(0,0,0).lerpVectors(v(c[2]),v(c[5]),p));camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const stats=id==='r1'||id==='r2',ind=id==='ind';room.visible=!stats&&!ind;st.visible=stats;four.visible=ind;
 const toBoard=id==='easy'||id==='q3'||(id==='me2'&&ci===0);board.visible=toBoard;front.visible=toBoard||(id==='rev'&&ci===1);scene.fog.near=16;scene.fog.far=34;
 if(room.visible){hemi.intensity=0.5;sun.intensity=1.55;scene.environmentIntensity=0.38}
 const solo=['hook2','me','ans','ans2','ally','end2'].includes(id)||(id==='me2'&&ci===1);
 setLines(id==='easy'?Q1:Q3);
 spot.intensity=0;under.intensity=0;
 if(DARK.has(id)){hemi.intensity=0.22;sun.intensity=0.25;scene.environmentIntensity=0.22;rim.intensity=0;spot.intensity=90;under.intensity=5}
 if(MID.has(id)){hemi.intensity=0.45;sun.intensity=0.9;spot.intensity=60}
 ppl.forEach((P,i)=>{P.reset();if(solo&&i<4)P.g.visible=false;P.head.rotation.x=0.02*Math.sin(t*1.7+i)});
 const say=(P,txt,at,key,dy=0.72)=>{if(!P.g.visible)return;L[key]=[txt,'',wpos(P.head).add(V(0,dy,0)),eout((u-at)/0.1),0,back((u-at)/0.22),true]};
 const up=(P,at)=>P.raise(back((u-at)/0.22));
 const all=(at,txt,w)=>w.forEach(P=>{const i=ppl.indexOf(P);up(P,at);P.talk(t,u>at&&u<at+0.6);say(P,txt,at,'b'+i,0.62)});
 if(id==='hook'){all(-1,'1番',others);me.worry(1);me.sweat(t);me.head.rotation.y=0.55*Math.sin(t*2.6);others.forEach(P=>P.talk(t,true))}
 if(id==='hook2'){others.forEach(P=>P.raise(1));me.worry(1);me.sweat(t);me.head.rotation.y=u<0.45?0.5*(1-u/0.45):0;me.eyes.forEach(e=>e.scale.set(1.15,1.2,1))}
 if(id==='easy'){L.o=['左の線','y',anchor(0,3.2),eout((u-1.25)/0.12),0,back((u-1.25)/0.25)];
  L.x=['同じ長さ','teal',anchor(2,3.2),eout((u-2.31)/0.12),0,back((u-2.31)/0.25)]}
 if(id==='easy2'){all(1.26,'2番',ppl);ppl.forEach(P=>P.happy(u>1.86))}
 if(id==='q3'){L.q=['同じ長さは？','y',board.localToWorld(V(0,3.2,0.1)),eout((u-0.7)/0.12),0,back((u-0.7)/0.25)]}
 const T={t1:[0,1.10],t2:[1,0.98],t3:[2,0.94]}[id];
 const done={t1:0,t2:1,t3:2,t4:3}[id];
 if(done!=null)for(let i=0;i<done;i++)ppl[i].raise(1);
 if(T){const P=ppl[T[0]];up(P,T[1]);P.talk(t,u>T[1]&&u<T[1]+0.45);say(P,'1番',T[1],'s');me.worry(id==='t1'?0:1);me.head.rotation.y=id==='t1'?0:-0.4}
 if(id==='t4'){others.forEach((P,k)=>{const at=k<3?-1:0.7+0.1*(k-3);up(P,at);say(P,'1番',at,'b'+k,0.62)});me.worry(1);me.sweat(t);me.head.rotation.y=0.7*Math.sin(t*4)}
 if(id==='me'){others.forEach(P=>{P.raise(1);lookAtMe(P,eio(u/0.5))});me.worry(1);me.sweat(t)}
 if(id==='me2'){others.forEach(P=>lookAtMe(P,1));me.worry(0.6);me.g.visible=ci===1;
  if(ci===0)L.o=['〇','y',anchor(3,3.15),eout((u-0.83)/0.1),0,1.35*back((u-0.83)/0.25)];
  else{say(me,'3番のはず…',2.54,'s',0.78)}}
 if(id==='ans'){me.worry(1);me.sweat(t);me.head.rotation.x=0.04*Math.sin(t*22);others.forEach(P=>lookAtMe(P,1));me.mouth.scale.set(0.8,1+Math.max(0,Math.sin(t*9)),1)}
 if(id==='ans2'){others.forEach(P=>lookAtMe(P,1));me.worry(1);me.sweat(t);me.raise(0.8*back((u)/0.3));me.talk(t,u<0.6);me.head.rotation.x=0.22*eout((u-0.6)/0.4);say(me,'1番',0,'s',0.8)}
 if(id==='ans3'){all(-1,'1番',ppl);me.worry(1);others.forEach(P=>P.happy(u>0.9));me.head.rotation.x=0.2}
 if(id==='rev'){others.forEach((P,k)=>{const q=ci===0?eio((u-0.55)/0.5):1;P.raise(1-eout(u/0.3));lookAtMe(P,q);P.happy(true);
   if(ci===1){const at=1.8+0.09*k;L['k'+k]=['サクラ','red',wpos(P.head).add(V(0,0.78,0)),eout((u-at)/0.1),0,back((u-at)/0.22)]}});
  me.worry(1);if(ci===1){me.g.visible=false}}
 if(id==='rev2'){others.forEach(P=>{lookAtMe(P,1);P.happy(true)});me.worry(1);me.sweat(t);me.head.rotation.y=0.6*Math.sin(t*3);
  L.m=['本当の参加者','y',wpos(me.head).add(V(0,0.95,0)),eout((u-0.15)/0.1),0,back((u-0.15)/0.25)]}
 if(id==='title'){others.forEach((P,k)=>{lookAtMe(P,0.25);if(u>1.3){const at=1.9+0.06*k;L['k'+k]=['サクラ','',wpos(P.head).add(V(0,0.72,0)),eout((u-at)/0.1),0,back((u-at)/0.22)]}});me.worry(0.6);
  L.m=['本当の参加者','y',wpos(me.head).add(V(0,0.78,0)),eout((u-1.7)/0.1),0,back((u-1.7)/0.25)]}
 if(stats){const H=3.6,k2=id==='r2';const a=0.007*H*(k2?1:back((u-3.35)/0.4))+0.012,b=k2?0.368*H*back((u-2.74)/0.6)+0.012:0.012;bA.scale.y=a;bB.scale.y=b;
  dA.reset();dB.reset();dA.g.position.set(-0.6,0.14+a,0);dB.g.position.set(0.6,0.14+b,0);dA.happy(true);dB.g.visible=k2;bB.visible=k2;dB.worry(1);if(u>2.74)dB.sweat(t);
  L.a=['紙に書いて\n答えた人','',V(-0.6,-0.8,0.6),1,0,1];
  L.an=['1%未満','teal',V(-0.6,1.3+a,0),k2?1:eout((u-3.35)/0.1),0,1.25*(k2?1:back((u-3.35)/0.25))];
  if(k2){L.b=['周りがそろって\n間違えたとき','',V(0.6,-0.8,0.6),eout((u-0.6)/0.1),0,back((u-0.6)/0.25)];L.bn=['36.8%','red',V(0.6,0.14+b*0.5,0.45),eout((u-2.9)/0.1),0,1.3*back((u-2.9)/0.25)]}}
 if(ind){fs.forEach((P,i)=>{P.reset();const on=i===2;if(on){P.raise(back((u-2.53)/0.25));P.happy(u>2.53);P.body.position.y=0.72;if(u>2.53)P.g.position.y=0.18*Math.max(0,Math.sin((u-2.53)*9))*Math.exp(-(u-2.53)*2);else P.g.position.y=0}
   else{const q=eout((u-2.53)/0.4);P.head.rotation.x=0.35*q;P.worry(q);P.top.color.set(0xffb400).lerp(new THREE.Color(GRAY),q)}});
  L.f=['123人中 29人','y',V(0.45,2.3,0),eout((u-2.7)/0.1),0,back((u-2.7)/0.25)]}
 if(id==='ally'){const A=ppl[5];A.top.color.set(0x2a9d8f);others.forEach(P=>{if(P!==A)P.raise(1)});
  A.raise(back((u-0.8)/0.22));A.talk(t,u>0.8&&u<1.3);say(A,'3番！',0.8,'s',0.78);
  A.head.rotation.y=0.75*eio((u-1.7)/0.4);me.head.rotation.y=-0.75*eio((u-1.0)/0.4);me.worry(1-eio((u-1.5)/0.4));if(u<1.5)me.sweat(t);
  if(u>2.1){me.happy(true);A.happy(true);up(me,2.25);say(me,'3番！',2.25,'m',0.78)}}
 else ppl[5].top.color.set(GRAY);
 if(id==='end'){all(2.15,'1番',others);me.worry(u>2.3?1:0);me.head.rotation.y=u>2.3?0.5*Math.sin(t*4):0}
 if(id==='end2'){others.forEach(P=>P.raise(1));me.worry(1);me.sweat(t);}
 return L;
}
return {SHOTS,update};
}
