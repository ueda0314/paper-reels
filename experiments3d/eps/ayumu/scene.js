// Inoue & Matsuzawa (2007) — チンパンジーのアユムと数字の記憶（5つの数字が0.21秒だけ見える課題）
// + Cook & Wilson (2010) — 練習した大学生2人
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI,FPS=30;
const FUR=0x3a2c27,SKIN=0xe0b08c,GOLD=0xe9b51e,BLUE=0x5b7db1,TEAL=0x0f7a70;

// ---------- 画面（8×5マス） ----------
const BW=2.6,BH=1.7,CW=1280,CH=837;
const board=new THREE.Group();scene.add(board);
rbox(BW+0.16,BH+0.16,0.12,0.06,mat(0x8d99ae,{roughness:.4}),V(0,0,-0.07),board);
const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const cx=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
const scr=mesh(new THREE.PlaneGeometry(BW,BH),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,fog:false}),V(0,0,0.005),board);scr.castShadow=scr.receiveShadow=false;
const cellPx=(c,r)=>[(c+0.5)*CW/8,(r+0.5)*CH/5];
const cellW=(c,r)=>board.localToWorld(V(((c+0.5)/8-0.5)*BW,(0.5-(r+0.5)/5)*BH,0.04));
let boardKey='';
// cells: [{n,c,r,s}] s: d=数字 q=白い四角 o=触れた数字（丸囲み） x=消えた ／ circle: 開始の白い丸の濃さ
function draw(cells,circle=0){
 const key=JSON.stringify([cells,circle]);if(key===boardKey)return;boardKey=key;
 cx.fillStyle='#0b0d16';cx.fillRect(0,0,CW,CH);cx.textAlign='center';cx.textBaseline='middle';
 if(circle){cx.globalAlpha=circle;cx.fillStyle='#fff';cx.beginPath();cx.arc(CW/2,CH*0.78,62,0,7);cx.fill();cx.globalAlpha=1}
 for(const {n,c,r,s} of cells){const [x,y]=cellPx(c,r);
  if(s==='q'){cx.fillStyle='#fff';cx.fillRect(x-62,y-66,124,132)}
  if(s==='d'||s==='o'){cx.fillStyle='#fff';cx.font='900 150px JP';cx.fillText(n,x,y+4)}
  if(s==='o'){cx.strokeStyle='#ffe14d';cx.lineWidth=11;cx.beginPath();cx.arc(x,y,76,0,7);cx.stroke()}}
 tex.needsUpdate=true;
}
// 問題（いずれも小さい順）
const TRY=[[2,5,1],[3,1,3],[5,6,3],[8,2,0],[9,3,2]];
const DEMO=[[1,4,2],[3,2,0],[4,6,1],[6,5,3],[7,3,1]];
const ALL9=[[1,3,1],[2,6,2],[3,5,0],[4,2,0],[5,4,2],[6,7,1],[7,6,3],[8,1,1],[9,5,3]];
const cells=(P,f)=>P.map(([n,c,r],i)=>({n,c,r,s:f(i)}));

// ---------- チンパンジー（-x 向き） ----------
function stick(a,b,o){const d=b.clone().sub(a),l=d.length();o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,l,1);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function chimp(){
 const g=new THREE.Group();scene.add(g);const fur=mat(FUR,{roughness:.85}),skin=mat(SKIN,{roughness:.6}),dk=mat(0x1a1210,{roughness:.2}),wh=mat(0xffffff,{roughness:.2}),brow=mat(0xc08e6c,{roughness:.6});
 const ball=(r,m,p,par,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(r,36,26),m,p,par);o.scale.set(sx,sy,sz);return o};
 const body=mesh(new THREE.CapsuleGeometry(0.31,0.36,10,24),fur,V(0.05,0.55,0),g);body.rotation.z=-0.08;
 ball(0.25,mat(0x57443b,{roughness:.85}),V(-0.12,0.56,0),g,.95,1.25,.9);
 for(const z of [-0.2,0.2]){const th=mesh(new THREE.CylinderGeometry(0.12,0.12,1,16),fur,V(0,0,0),g);stick(V(-0.02,0.25,z),V(-0.34,0.36,z*1.6),th);ball(0.12,fur,V(-0.34,0.36,z*1.6),g);
  const sh=mesh(new THREE.CylinderGeometry(0.1,0.08,1,16),fur,V(0,0,0),g);stick(V(-0.34,0.36,z*1.6),V(-0.36,0.07,z*1.6),sh);ball(0.1,skin,V(-0.43,0.05,z*1.6),g,1.5,.5,.9)}
 const head=new THREE.Group();head.position.set(-0.03,1.2,0);g.add(head);
 ball(0.33,fur,V(0.02,0.04,0),head,1,1.02,1);
 for(const z of [-0.085,0.085])ball(0.16,skin,V(-0.215,0.055,z),head,.85,1.05,.9);           // 目のまわり
 ball(0.2,skin,V(-0.235,-0.125,0),head,.95,.74,1.08);                                          // 口もと
 {const b=mesh(new THREE.CapsuleGeometry(0.036,0.22,8,16),brow,V(-0.335,0.14,0),head);b.rotation.x=PI/2}
 const eyes=[];for(const z of [-0.095,0.095]){const e=new THREE.Group();e.position.set(-0.342,0.055,z);head.add(e);ball(0.043,dk,V(0,0,0),e,.6,1.1,1);ball(0.013,wh,V(-0.024,0.018,0.012),e);eyes.push(e)}
 for(const z of [-0.03,0.03])ball(0.013,dk,V(-0.415,-0.055,z),head);
 {const m=mesh(new THREE.TorusGeometry(0.13,0.009,8,30,PI*0.8),dk,V(-0.375,-0.085,0),head);m.rotation.set(0,PI/2,0);m.rotateZ(PI*1.1)}
 for(const z of [-1,1]){ball(0.125,skin,V(0.05,0.06,z*0.36),head,.45,1.1,.9);ball(0.08,brow,V(0.02,0.06,z*0.375),head,.45,1.1,.9)}
 const arms=[1,-1].map(sd=>{const u=mesh(new THREE.CylinderGeometry(0.085,0.095,1,18),fur,V(0,0,0),g),f=mesh(new THREE.CylinderGeometry(0.065,0.085,1,18),fur,V(0,0,0),g);
  const s=ball(0.115,fur,V(0,0.86,0.3*sd),g),e=ball(0.088,fur,V(0,0,0),g);const h=new THREE.Group();g.add(h);ball(0.09,skin,V(0,0,0),h,1,1,.95);
  const fi=mesh(new THREE.CapsuleGeometry(0.026,0.12,6,10),skin,V(0,0.1,0),h);return {u,f,s,e,h,fi,sd}});
 const C={g,head,eyes,arms};
 // 手の位置（g の座標）から、ひじを決めて腕をつなぐ
 C.reach=(i,p,point=false)=>{const A=arms[i],S=A.s.position,L=0.46;const d=p.clone().sub(S),l=d.length();const h=Math.sqrt(Math.max(0,L*L-l*l/4));
  const dir=d.clone().normalize();let n=V(0.25,-0.8,0.65*A.sd);n.addScaledVector(dir,-n.dot(dir)).normalize();
  const E=S.clone().addScaledVector(d,.5).addScaledVector(n,h);A.e.position.copy(E);stick(S,E,A.u);stick(E,p,A.f);A.h.position.copy(p);A.fi.visible=point;
  A.h.quaternion.setFromUnitVectors(V(0,1,0),p.clone().sub(E).normalize())};
 C.rest=()=>{C.reach(0,V(-0.42,0.42,0.3));C.reach(1,V(-0.42,0.42,-0.3))};
 C.touchW=(i,w)=>{g.updateMatrixWorld(true);C.reach(i,g.worldToLocal(w.clone()),true)};
 C.cheer=t=>{C.reach(0,V(-0.12,1.55+0.05*Math.sin(t*9),0.52));C.reach(1,V(-0.12,1.55-0.05*Math.sin(t*9),-0.52))};
 C.blink=t=>{const k=(t%3.1)<0.12?0.12:1;eyes.forEach(e=>e.scale.y=k)};
 return C;
}
const A=chimp();
const stool=rbox(0.95,0.36,0.95,0.08,mat(0xc8a27a,{roughness:.7}),V(0,0.18,0));
const U1=person({seated:false,shirt:BLUE,pants:0x3d405b,hair:0x2b2118});
const U2=person({seated:false,shirt:TEAL,pants:0x4a4e69,hair:0x7f5539,glasses:true});
// ---------- 棒グラフ ----------
const bar=c=>{const b=new THREE.Group();scene.add(b);rbox(0.8,1,0.8,0.05,mat(c),V(0,0.5,0),b);return b};
const bA=bar(GOLD),b1=bar(BLUE),b2=bar(TEAL);const BS=1.9;
const setBar=(b,x,v)=>{b.visible=true;b.position.set(x,0,0);b.scale.set(1,Math.max(0.02,v*BS),1);return Math.max(0.02,v*BS)};
// ---------- 練習の紙の束 ----------
const sheets=[...Array(46)].map((_,i)=>{const o=rbox(0.62,0.028,0.44,0.01,mat(i%2?0xffffff:0xd9e2ec),V(0,0,0));o.rotation.y=0.12*Math.sin(i*2.3);return o});

const F=PI/2; // カメラ向き
const TOUCH=[V(0.1,2.6,7.8),V(0.1,2.06,-0.5),V(0.05,2.55,7.5),V(0.1,2.06,-0.5)];
const DUO=[V(0,2.5,8.0),V(0,2.32,-0.3),V(0,2.5,7.7),V(0,2.32,-0.3)];
const SHOTS={ // 見出し（〜530px）と字幕（1330px〜）のあいだに、画面・顔・グラフが入る高さにそろえる
 hook:[...DUO,'dark',38],
 hook2:[V(0,2.5,6.9),V(0,2.35,-0.6),V(0,2.5,6.9),V(0,2.35,-0.6),'dark',38],
 answer:[V(0,2.5,6.9),V(0,2.35,-0.6),V(0,2.5,6.9),V(0,2.35,-0.6),'dark',38],
 title:[V(-1.2,1.75,6.4),V(0,1.36,0),V(-0.6,1.7,6.0),V(0,1.36,0),'cream',38],
 learn:[...TOUCH,'mint',38],rule:[...TOUCH,'sky',38],rule2:[...TOUCH,'cream',38],
 predict:[...DUO,'lav',38],
 result:[V(0,1.6,10.9),V(0,1.2,0),V(0,1.55,10.6),V(0,1.2,0),'rose',38],
 interp:[V(0.6,1.7,6.4),V(0,1.62,0),V(0.2,1.65,5.9),V(0,1.62,0),'dark',38],
 counter:[V(0,1.6,8.9),V(0,0.98,0),V(0,1.55,8.6),V(0,0.98,0),'gray',38],
 train:[V(0,1.6,10.9),V(0,1.2,0),V(0,1.55,10.6),V(0,1.2,0),'mint',38],
 end:[...DUO,'dark',38],
 cite:[...DUO,'cream',38],
};
const stand=(Q,x,y,z,sc=1)=>{Q.g.visible=true;Q.g.position.set(x,y,z);Q.g.scale.setScalar(sc);Q.g.rotation.set(0,F,0);Q.head.rotation.set(0,0,0);Q.pose(0,0.25,0.5);Q.pose(1,0.25,0.5)};
const setA=(x,y,z,sc=1.2,ry=F)=>{A.g.visible=true;A.g.position.set(x,y,z);A.g.scale.setScalar(sc);A.g.rotation.set(0,ry,0);A.head.rotation.set(0,0,0);A.rest()};
const setBoard=(x,y,z,sc=1)=>{board.visible=true;board.position.set(x,y,z);board.scale.setScalar(sc);board.updateMatrixWorld(true)};
// アユムが後ろ向きで画面を順に触る。times[i] に i 番目を触る。戻り値=触り終えた数
function touching(u,P,times,first){
 setBoard(0.1,2.35,-0.75);
 const pts=P.map(([n,c,r])=>cellW(c,r)),home=V(0.3,0.85,-0.3);let k=times.filter(x=>u>=x).length;
 let from=k?pts[k-1]:(first||home),to=k<pts.length?pts[k]:home,t0=k?times[k-1]+0.05:times[0]-0.4,t1=k<pts.length?times[k]:times[k-1]+0.5;
 const q=eio((u-t0)/(t1-t0));const w=from.clone().lerp(to,q);w.z+=0.22*Math.sin(PI*clamp(q));
 const gx=clamp(w.x-0.75,-0.75,0.1)*0.55-0.35;
 stool.visible=true;stool.position.set(gx,0.18,0.0);setA(gx,0.36,0.0,1.15,-F);
 A.head.rotation.y=-0.35-0.25*clamp(w.x);A.head.rotation.z=-0.25;
 A.touchW(0,w); // カメラから見て右の腕
 return k;
}
function update(id,u,t,s){
 const L={};
 [board,stool,A.g,U1.g,U2.g,bA,b1,b2].forEach(o=>o.visible=false);sheets.forEach(o=>o.visible=false);A.blink(t);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const duo=()=>{setBoard(0,2.72,-0.7,0.88);stool.visible=true;stool.position.set(-0.72,0.18,0.1);setA(-0.72,0.36,0.1,1.08);stand(U1,0.72,-0.25,0.1)};

 if(id==='hook'){duo();draw(cells(DEMO,()=>'d'));
  const q=eio((u-2.8)/0.4);if(u>2.9){A.cheer(t);A.g.position.y=0.36+0.07*Math.abs(Math.sin(t*7))}
  else{A.head.rotation.y=0.15*Math.sin(t*2)}
  U1.head.rotation.z=0.45*q;U1.pose(0,0.25-0.2*q,0.5-0.4*q);U1.pose(1,0.25-0.2*q,0.5-0.4*q);
  tag('w','勝ち','y',V(-0.72,0.8,0.75),3.0,1.15);tag('l','負け','',V(0.72,0.8,0.75),3.0,1.15)}
 if(id==='hook2'||id==='answer'){setBoard(0,2.55,-0.6,1);
  if(id==='hook2'){const f=Math.round(t*FPS)-Math.round((s.start+5.0)*FPS); // 6コマ = 0.2秒だけ数字を出す
   if(f<0)draw([],u<4.95?Math.round((0.75+0.25*Math.sin(t*6))*20)/20:0);else draw(cells(TRY,()=>f<6?'d':'q'));
   [['3',3.2],['2',3.8],['1',4.4]].forEach(([n,a])=>tag('c'+n,n,'y',V(0,2.75,-0.5),a,2.6,a+0.55));
   tag('q','どこに何があった？','',V(0,1.05,-0.5),5.5,1.15)}
  else{const r=u>2.3;draw(cells(TRY,()=>r?'d':'q'));tag('a','答え','y',V(0,1.05,-0.5),2.3,1.3)}}
 if(id==='title'){stool.visible=true;stool.position.set(0,0.18,0);setA(0,0.36,0,1.2);A.head.rotation.y=0.25*Math.sin(t*1.6);A.reach(0,V(-0.2,1.35+0.05*Math.sin(t*8),0.55+0.06*Math.sin(t*8)));
  tag('n','アユム','y',V(0,0.22,0.75),2.84,1.4)}
 if(id==='learn'){const T=[0.8,1.15,1.5,1.85,2.2,2.55,2.9,3.25,3.6];const k=T.filter(x=>u>=x).length;touching(u,ALL9,T);draw(cells(ALL9,i=>i<k?'x':'d'))}
 if(id==='rule'){touching(0,DEMO,[1e3]);const c=board.localToWorld(V(0,(0.5-0.78)*BH,0.04));
  const q=eio((u-0.9)/0.6),b=eio((u-2.1)/0.5);A.touchW(0,V(0.3,0.85,-0.3).lerp(c,q*(1-b)));
  const sq=u>=4.8;draw(u<1.95?[]:cells(DEMO,()=>sq?'q':'d'),u<1.95?1:0);
  tag('s','0.21秒をスロー再生','y',V(0.72,1.22,-0.4),2.05,1,4.8)}
 if(id==='rule2'){const k=touching(u,DEMO,[0.8,1.2,1.6,2.0,2.4]);draw(cells(DEMO,i=>i<k?'o':'q'));
  tag('ok','〇 正解','y',V(0.85,1.2,-0.4),2.75,1.6)}
 if(id==='predict'){duo();draw(cells(TRY,()=>'q'));A.head.rotation.y=-0.45*eio((u-0.6)/0.4);U1.head.rotation.y=0.45*eio((u-0.6)/0.4);
  if(u>3.0){const q=eio((u-3.0)/0.4);U1.head.rotation.y*=1-q;U1.pose(0,0.25+2.2*q,0.5)}
  tag('v','VS','y',V(0,1.7,0.7),0.8,1.3);tag('u','大学生 9人','',V(0.72,0.8,0.75),1.1,1);tag('a','アユム','',V(-0.72,0.8,0.75),0.5,1)}
 if(id==='result'){const h1=setBar(b1,0.72,0.38*eio((u-2.7)/0.7)),hA=setBar(bA,-0.72,0.79*eio((u-4.0)/0.9));
  stand(U1,0.72,h1,0,0.42);setA(-0.72,hA,0,0.62);if(u>4.95){A.cheer(t);U1.head.rotation.z=0.4}
  L.n1=['大学生','',V(0.72,h1+1.15,0),eout((u-0.3)/0.2),0,1];L.nA=['アユム','',V(-0.72,hA+1.2,0),eout((u-0.3)/0.2)*(1-eout((u-4.75)/0.2)),0,1];
  tag('b','約4割','',V(0.72,0.36,0.6),3.0,1.35);tag('a','アユム\n約8割','y',V(-0.72,0.8,0.6),4.75,1.4)}
 if(id==='interp'){stool.visible=true;stool.position.set(0,0.18,0);setA(0,0.36,0,1.2);A.head.rotation.y=0.12*Math.sin(t*1.3);
  [[2,-0.72,2.15],[3,-0.3,2.42],[5,0.22,2.45],[8,0.68,2.2],[9,0.8,1.72]].forEach(([n,x,y],i)=>{tag('d'+n,String(n),'',V(x,y+0.03*Math.sin(t*2+i),0.1),1.4+i*0.16,1.7)})}
 if(id==='counter'){setA(-1.0,0,0,1.0);stand(U1,1.1,0,0,0.82);
  const n=Math.floor(46*clamp((u-1.4)/2.0));sheets.forEach((o,i)=>{o.visible=i<n;o.position.set(0.05,0.02+i*0.034,0.1)});
  if(u>5.05){sheets[45].visible=true;sheets[45].position.set(1.1,1.02,0.42);sheets[45].rotation.set(0.5,0,0);U1.pose(0,0.6,1.7);U1.pose(1,0.6,1.7)}
  tag('a','長い間 練習','y',V(-0.6,1.98,0.3),2.85,1.1);tag('b','ほとんど\n練習なし','',V(1.1,0.35,0.5),5.05,1.05)}
 if(id==='train'){const hA=setBar(bA,-1.05,0.79);setA(-1.05,hA,0,0.62);const g=eio((u-2.8)/2.4);
  const h1=setBar(b1,0,lerp(0.46,0.94,g)*eio((u-1.4)/0.5)),h2=setBar(b2,1.05,lerp(0.38,0.96,g)*eio((u-1.4)/0.5));
  stand(U1,0,h1,0,0.38);stand(U2,1.05,h2,0,0.38);if(u>5.2)for(const Q of [U1,U2]){Q.pose(0,1.0,2.0);Q.pose(1,1.0,2.0)}else A.head.rotation.y=-0.5;
  tag('a','アユム\n約8割','',V(-1.05,0.5,0.6),0.3,0.95);tag('p','何週間も練習','teal',V(0.52,2.1,0.6),2.6,1,5.0);
  tag('b','94%','y',V(0,0.75,0.6),5.1,1.3);tag('c','96%','y',V(1.05,0.75,0.6),5.25,1.3);
  tag('u','大学生A','',V(0,0.25,0.6),1.5,0.85);tag('v','大学生B','',V(1.05,0.25,0.6),1.5,0.85)}
 if(id==='end'){setBoard(0,2.72,-0.7,0.88);stand(U1,0,-0.25,0.2);const up=eio((u-4.65)/0.4);U1.head.rotation.z=0.4*(1-up);
  const k=Math.floor((u-4.75)/0.12)+1;draw(cells(DEMO,i=>i<k?'d':'q'));if(up>0){U1.pose(0,0.25+0.75*up,0.5+1.5*up);U1.pose(1,0.25+0.75*up,0.5+1.5*up)}
  bub('m','自分には無理…',V(0.72,1.75,0.3),0.2,2.0)}
 if(id==='cite'||id==='outro'){setBoard(0,2.72,-0.7,0.88);draw(cells(DEMO,()=>'d'));stool.visible=true;stool.position.set(0,0.18,0.1);setA(0,0.36,0.1,1.08);A.reach(0,V(-0.2,1.35+0.05*Math.sin(t*8),0.55+0.06*Math.sin(t*8)))}
 return L;
}
return {SHOTS,update};
}
