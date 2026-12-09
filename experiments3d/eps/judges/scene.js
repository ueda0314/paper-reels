// Danziger, Levav & Avnaim-Pesso (2011) parole rulings vs. meal breaks
// + Weinshall-Margel & Shapard (2011) rebuttal (case order / legal representation)
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const woodM=mat(0x8b5a3c,{roughness:.6}),woodL=mat(0xc89b6d,{roughness:.6}),paperM=mat(0xf8f4ea,{roughness:.8});
const TEAL=0x2a9d8f,GRAYB=0xb8bec8;

// ================= COURTROOM: judge behind a raised bench, facing -x
const court=new THREE.Group();scene.add(court);
rbox(1.3,0.4,3.0,0.05,woodM,V(0.55,0.2,0),court);                 // platform
rbox(0.45,1.0,2.6,0.05,woodM,V(-0.25,0.85,0),court);               // bench front
rbox(0.75,0.08,2.8,0.03,woodL,V(-0.15,1.38,0),court);              // bench top
rbox(0.12,3.4,4.6,0.04,mat(0xe3cfae,{roughness:.8}),V(1.35,1.7,0),court); // back wall
{const em=mesh(new THREE.CylinderGeometry(0.32,0.32,0.05,40),mat(0xd4a72c,{metalness:.5,roughness:.35}),V(1.27,2.85,0),court);em.rotation.z=Math.PI/2;
 const sc=new THREE.Group();sc.position.set(1.24,2.85,0);court.add(sc);const sm=mat(0x5b3a1a);
 rbox(0.02,0.03,0.4,0.01,sm,V(0,0.12,0),sc);rbox(0.02,0.25,0.03,0.01,sm,V(0,0,0),sc);
 for(const z of [-0.18,0.18])rbox(0.02,0.03,0.12,0.01,sm,V(0,-0.02,z),sc);}
rbox(0.5,0.7,0.6,0.08,mat(0x4a2c1d),V(0.9,0.95,0),court);           // chair back
// wall clock
const clock=new THREE.Group();clock.position.set(1.27,2.75,-1.45);court.add(clock);
{const f=mesh(new THREE.CylinderGeometry(0.3,0.3,0.05,40),mat(0xffffff,{roughness:.4}),V(0,0,0),clock);f.rotation.z=Math.PI/2;
 const r=mesh(new THREE.TorusGeometry(0.3,0.03,10,40),mat(0x222222),V(0,0,0),clock);r.rotation.y=Math.PI/2;}
const hrH=new THREE.Group();hrH.position.set(-0.04,0,0);clock.add(hrH);rbox(0.015,0.16,0.03,0.01,mat(0x111111),V(0,0.07,0),hrH);
const mnH=new THREE.Group();mnH.position.set(-0.05,0,0);clock.add(mnH);rbox(0.015,0.24,0.02,0.01,mat(0xe63946),V(0,0.11,0),mnH);
// judge
const J=person({parent:court,shirt:0x1b1b22,pants:0x1b1b22,hair:0xa8a8a8,glasses:true,pos:V(0.55,0.4,0)});
J.pose(0,0.75,1.1);J.pose(1,0.75,1.1);
rbox(0.04,0.3,0.22,0.02,mat(0xffffff),V(-0.29,1.0,0),J.g);         // white collar tab
const JH=J.head;
// gavel (pivot near the judge)
const gav=new THREE.Group();gav.position.set(-0.02,1.47,0.75);court.add(gav);
{const h=mesh(new THREE.CylinderGeometry(0.022,0.022,0.36,12),woodM,V(-0.18,0,0),gav);h.rotation.z=Math.PI/2;
 const hd=mesh(new THREE.CylinderGeometry(0.06,0.06,0.2,20),woodM,V(-0.36,0,0),gav);hd.rotation.x=Math.PI/2;}
mesh(new THREE.CylinderGeometry(0.09,0.1,0.04,24),woodM,V(-0.38,1.44,0.75),court);
// file stack on the bench (grows in "data")
const stack=new THREE.Group();stack.position.set(-0.2,1.42,-0.75);court.add(stack);
const FILEC=[0xf2c14e,0x8ecae6,0xf4a261,0xcdb4db,0x90be6d];
for(let i=0;i<14;i++){const f=rbox(0.34,0.045,0.26,0.012,mat(FILEC[i%5]),V(Math.sin(i*2.1)*0.02,0.025+i*0.05,Math.cos(i*1.7)*0.02),stack);f.rotation.y=Math.sin(i*3.3)*0.12}
// sandwich on the bench (break / end)
function sandwich(parent,p,s=1){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);
 const br=mat(0xe9c46a,{roughness:.8}),cr=mat(0xb5793a,{roughness:.8});
 rbox(0.3,0.05,0.3,0.02,br,V(0,0.025,0),g);rbox(0.33,0.02,0.33,0.01,mat(0x6ab04c),V(0,0.06,0),g);
 rbox(0.29,0.03,0.29,0.01,mat(0xe76f51),V(0,0.085,0),g);rbox(0.3,0.05,0.3,0.02,cr,V(0,0.125,0),g);
 g.rotation.y=0.6;return g}
function lunch(parent,p,s=1){const g=new THREE.Group();g.position.copy(p);g.scale.setScalar(s);parent.add(g);
 mesh(new THREE.CylinderGeometry(0.2,0.16,0.03,32),mat(0xffffff,{roughness:.3}),V(0,0.015,0),g);
 const r=mesh(new THREE.SphereGeometry(0.1,24,12,0,Math.PI*2,0,Math.PI/2),mat(0xfff3d6,{roughness:.7}),V(-0.04,0.03,0.03),g);
 rbox(0.12,0.05,0.08,0.02,mat(0xb5562a),V(0.07,0.05,-0.04),g);mesh(new THREE.SphereGeometry(0.035,12,8),mat(0x6ab04c),V(0.05,0.05,0.09),g);
 rbox(0.02,0.01,0.3,0.005,mat(0xcfd4da,{metalness:.6,roughness:.3}),V(0.24,0.01,0),g);return g}
const sandB=sandwich(court,V(-0.15,1.42,0.15),0.8);
// prisoner standing before the bench, facing +x
const Pz=person({parent:court,shirt:0x9c6644,pants:0x6b4f3a,hair:0x2b1d14,seated:false,pos:V(-1.55,0,0.2),rotY:Math.PI});
Pz.pose(0,0.1,0.15);Pz.pose(1,0.1,0.15);
scene.updateMatrixWorld(true);

// ================= CHART: 3 sessions x 7 positions, sawtooth of favorable rulings
const chart=new THREE.Group();scene.add(chart);
const VAL=[[.65,.56,.45,.36,.25,.13,.03],[.66,.54,.44,.33,.22,.12,.04],[.64,.55,.43,.31,.2,.1,.02]];
const HS=1.5,PITCH=0.2,BW=0.14;
const bx=(s,j)=>-0.6+j*PITCH;
const bz=s=>0.75-s*0.75;
rbox(2.3,0.08,2.4,0.04,mat(0xffffff),V(0.05,0.04,0),chart);
const sesPl=[];for(let s=0;s<3;s++){const pl=rbox(7*PITCH+0.1,0.03,0.42,0.015,mat(0xe9edf2),V(0,0.095,bz(s)),chart);sesPl.push(pl)}
const bars=[];
for(let s=0;s<3;s++)for(let j=0;j<7;j++){const g=new THREE.Group();g.position.set(bx(s,j),0.1,bz(s));chart.add(g);
 const m=mat(TEAL,{roughness:.45});rbox(BW,1,BW,0.03,m,V(0,0.5,0),g);g.scale.y=0.001;bars.push({g,m,s,j,v:VAL[s][j]})}
// 65% reference line (front row)
const refM=new THREE.MeshStandardMaterial({color:0xe63946,transparent:true,opacity:0});
const ref=rbox(7*PITCH+0.3,0.018,0.018,0.006,refM,V(0,0.1+0.65*HS,bz(0)-0.12),chart);
const gapP=s=>V(0.88,0.08,(bz(s)+bz(s+1))/2);
const sandC=sandwich(chart,gapP(0),0.9),lunchC=lunch(chart,gapP(1),1.0);
const topOf=(s,j,v)=>V(bx(s,j),0.1+v*HS+0.22,bz(s));

// ================= QUEUE: who gets heard last before the break
const queue=new THREE.Group();scene.add(queue);
rbox(3.9,0.06,1.6,0.03,mat(0xffffff),V(0.15,0.03,0),queue);
rbox(0.4,0.7,1.1,0.04,woodM,V(-1.6,0.4,0),queue);rbox(0.5,0.05,1.2,0.02,woodL,V(-1.6,0.77,0),queue); // mini bench
const QX=[-1.05,-0.6,-0.15,0.3,0.75,1.2],REP=[1,1,1,1,0,0];
const Q=QX.map((x,i)=>{const g=new THREE.Group();g.position.set(x,0.06,0.15);queue.add(g);
 const p=person({parent:g,shirt:0x9c6644,pants:0x6b4f3a,hair:0x2b1d14,seated:false});p.g.scale.setScalar(0.42);p.pose(0,0.1,0.15);p.pose(1,0.1,0.15);
 let law=null;if(REP[i]){law=new THREE.Group();law.position.set(0.05,0,-0.42);g.add(law);
  const l=person({parent:law,shirt:0x1d3557,pants:0x1d3557,hair:0x111111,seated:false});l.g.scale.setScalar(0.42);l.pose(0,0.1,0.15);l.pose(1,0.1,0.15);
  rbox(0.07,0.18,0.24,0.02,mat(0x5b3a1a),V(0.0,0.24,0.16),law)}
 return {g,p,law,i}});
const sandQ=sandwich(queue,V(1.75,0.06,0.15),1.2);

const DG=[V(-1.45,4.3,4.4),V(0.2,0.4,-0.2),V(-1.3,4.0,4.05),V(0.2,0.4,-0.2)];
const SHOTS={
 hook:[V(-3.9,2.45,-1.7),V(0.45,2.0,0),V(-3.5,2.4,-1.5),V(0.45,2.0,0),'dark',36],
 hook2:[...DG,'dark',36],
 title:[V(-5.8,3.1,4.2),V(-0.4,1.75,0),V(-5.3,3.0,3.8),V(-0.4,1.75,0),'cream',36],
 data:[V(-4.0,2.9,-3.4),V(-0.1,2.15,-0.5),V(-3.7,2.8,-3.1),V(-0.1,2.15,-0.5),'sky',36],
 breaks:[...DG,'mint',36],
 order:[V(-0.6,1.9,4.9),V(0.05,0.35,bz(0)),V(-0.6,1.8,4.6),V(0.05,0.35,bz(0)),'lav',36],
 expect:[...DG,'lav',36],
 result:[V(-0.95,2.4,5.6),V(-0.1,0.9,bz(0)),V(-1.0,2.3,5.2),V(-0.1,0.9,bz(0)),'mint',36],
 reset:[V(-1.0,2.3,5.2),V(-0.1,0.9,bz(0)),DG[2],DG[3],'mint',36],
 why:[V(-3.6,2.5,1.9),V(0.3,1.95,0),V(-3.3,2.4,1.7),V(0.3,1.95,0),'cream',36],
 but:[V(3.6,2.6,9.0),V(0.1,0.55,0),V(3.2,2.4,8.4),V(0.1,0.55,0),'gray',34],
 lawyer:[V(3.0,2.4,8.6),V(0.1,0.55,0),V(2.7,2.2,8.1),V(0.1,0.55,0),'rose',34],
 reply:[...DG,'lav',36],
 end:[V(-5.0,2.6,3.9),V(-0.9,1.7,0.1),V(-4.6,2.5,3.6),V(-0.85,1.7,0.1),'dark',36],
};
const COURT=['hook','title','data','why','end','cite','outro'],CHART=['hook2','breaks','order','expect','result','reset','reply'],QUEUE=['but','lawyer'];
function setBars(f){bars.forEach(b=>{const h=f(b);b.g.scale.y=Math.max(0.001,h*HS)})}
function update(id,u,t,s){
 const L={};
 court.visible=COURT.includes(id);chart.visible=CHART.includes(id);queue.visible=QUEUE.includes(id);
 const tag=(k,txt,cls,w,at,bub=false)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,back((u-at)/0.35),bub]};
 // defaults
 JH.rotation.set(0,0,0);gav.rotation.set(0,0,0);stack.scale.set(1,1,1);sandB.visible=false;Pz.g.visible=true;
 mnH.rotation.x=-t*0.6;hrH.rotation.x=-t*0.05;
 bars.forEach(b=>b.m.color.set(TEAL));refM.opacity=0;sandC.visible=lunchC.visible=true;sandC.scale.setScalar(0.9);lunchC.scale.setScalar(1);
 sesPl.forEach(p=>p.visible=true);
 const strike=(at)=>{const k=u-at;if(k>0&&k<0.45)gav.rotation.z=k<0.25?-0.9*eout(k/0.25):-0.9*(1-eout((k-0.25)/0.2))};
 if(id==='hook'){strike(0.15);strike(2.3);JH.rotation.y=0.15*Math.sin(t*0.8);
  tag('a','仮釈放の審査','y',V(-0.3,2.0,0.75),1.0)}
 if(id==='hook2'){const g=(b)=>b.v*back((u-0.3-(b.s*7+b.j)*0.12)/0.5);setBars(g);
  sandC.scale.setScalar(0.9*back((u-1.2)/0.4));lunchC.scale.setScalar(back((u-2.0)/0.4));
  tag('a','約65%','y',topOf(0,0,0.65),0.5);tag('b','ほぼ0%','red',topOf(0,6,0.03).add(V(-0.1,0.05,0.1)),4.4)}
 if(id==='title'){strike(0.3);tag('a','Danziger ほか (2011)','',V(-0.45,1.05,0.1),0.3)}
 if(id==='data'){const k=eio((u-0.4)/3.0);stack.scale.set(1,0.3+1.0*k,1);
  tag('a','イスラエル','teal',V(-0.45,1.0,-0.2),0.3);tag('b','裁判官 8人','',wpos(JH).add(V(-0.2,-0.55,0.35)),1.3);
  tag('c','1112件','red',V(-0.2,1.42+0.7*(0.3+1.0*k)+0.2,-0.75),3.3)}
 if(id==='breaks'){setBars(()=>0);sesPl.forEach((p,i)=>{p.scale.set(1,1,1)});
  sandC.scale.setScalar(0.9*back((u-1.9)/0.4));lunchC.scale.setScalar(back((u-2.8)/0.4));
  for(let i=0;i<3;i++)tag('s'+i,'審理'+(i+1),'',V(-0.35,0.2,bz(i)+0.12),0.3+i*0.35);
  tag('k','軽食','y',gapP(0).add(V(0,0.45,0)),2.0);tag('l','昼食','y',gapP(1).add(V(0,0.45,0)),2.9)}
 if(id==='order'){setBars(b=>b.s===0?0.04*clamp((u-0.2-b.j*0.25)/0.2):0);
  for(let j=0;j<7;j++)tag('n'+j,(j+1)+'件目',j===0?'y':'',V(bx(0,j),0.35+(j%2)*0.3,bz(0)),0.2+j*0.25);
  sandC.scale.setScalar(0.9);}
 if(id==='expect'){setBars(b=>0.36*eout((u-0.4-(b.s*7+b.j)*0.04)/0.4));bars.forEach(b=>b.m.color.set(GRAYB));
  tag('a','どの順番でも同じ？','teal',V(0,1.25,bz(1)),2.0)}
 if(id==='result'){setBars(b=>b.s===0?b.v*back((u-1.0-b.j*0.55)/0.45):0);
  refM.opacity=0.8*eout((u-1.2)/0.3);
  tag('a','休憩明け\n約65%','y',topOf(0,0,0.65).add(V(0,0.08,0)),1.3);tag('b','休憩の直前\nほぼ0%','red',topOf(0,6,0.03).add(V(-0.05,0.2,0)),5.0)}
 if(id==='reset'){setBars(b=>b.s===0?b.v:b.s===1?b.v*back((u-0.9-b.j*0.18)/0.4):b.v*back((u-2.2-b.j*0.14)/0.4));refM.opacity=0.8*(1-eout(u/0.6));
  sandC.scale.setScalar(0.9*(1+0.25*Math.max(0,Math.sin(clamp((u-0.2)/0.6)*Math.PI))));
  tag('a','休憩','y',gapP(0).add(V(-0.15,0.45,0)),0.2);tag('b','また約65%','red',topOf(1,0,0.66),1.4)}
 if(id==='why'){const k=eio((u-0.3)/1.5);JH.rotation.z=0.22*k+0.03*Math.sin(t*2);JH.rotation.y=0.1*Math.sin(t*0.7);mnH.rotation.x=-t*3;hrH.rotation.x=-t*0.3;
  tag('a','もう疲れた…','',wpos(JH).add(V(-0.3,0.05,-0.55)),0.5,true);
  tag('b','却下＝現状維持','red',wpos(JH).add(V(-0.45,-0.7,-0.1)),2.6)}
 if(id==='but'||id==='lawyer'){
  Q.forEach(q=>{const a=id==='but'?0.4+q.i*0.22:-1;const k=back((u-a)/0.35);q.g.scale.setScalar(Math.max(0.001,k));
   if(q.law){const la=id==='lawyer'?0.5+q.i*0.18:99;const kl=eout((u-la)/0.45);q.law.visible=kl>0.01;q.law.position.z=-0.42-1.2*(1-kl)}});
  sandQ.scale.setScalar(id==='but'?Math.max(0.001,1.2*back((u-2.0)/0.4)):1.2);
  if(id==='but'){tag('a','審理の順番 →','',V(0.1,-0.2,0.8),0.3);tag('b','休憩','y',V(1.75,0.6,0.15),2.2);tag('c','偶然ではない？','red',V(0.1,1.45,0.15),3.4)}
  else{tag('a','弁護士あり','teal',V(-0.4,1.3,0.15),1.0);tag('b','弁護士なし','red',V(0.98,1.3,0.15),2.0);tag('h','休憩','y',V(1.75,0.6,0.15),0);
   tag('c','認められた\n15%','red',V(0.98,0.3,0.9),5.3);tag('d','認められた\n35%','teal',V(-0.4,0.3,0.9),7.0);
   Q.forEach(q=>{if(!q.law)q.g.position.y=0.06+0.04*Math.max(0,Math.sin(t*5+q.i))})}}
 if(id==='reply'){setBars(b=>b.v);
  tag('a','著者：弁護士の有無を入れても\n傾向は残る','teal',V(-0.1,1.2,bz(0)),0.4);
  tag('b','反論：審理の順番が\n偏っていたのでは？','red',V(0.25,0.0,1.15),2.6)}
 if(id==='end'){sandB.visible=true;JH.rotation.y=0.2*Math.sin(t*1.2);
  tag('a','空腹？','y',V(-0.15,1.75,0.15),0.9);tag('b','順番？','teal',wpos(Pz.head).add(V(0,-0.75,0)),2.1)}
 if(id==='cite'||id==='outro'){sandB.visible=true}
 return L;
}
return {SHOTS,update};
}
