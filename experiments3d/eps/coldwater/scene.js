// Kahneman, Fredrickson, Schreiber & Redelmeier (1993) cold-pressor peak-end
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;

// ================= LAB SET: participant, table, two tubs, experimenter
const lab=new THREE.Group();scene.add(lab);
const TT=0.9;// table top
{const tm=mat(0xd4a373,{roughness:.6}),lm=mat(0x8d6e63);
 rbox(2.3,0.07,0.85,0.03,tm,V(0,TT-0.035,1.0),lab);
 for(const x of [-1.05,1.05])for(const z of [0.65,1.35])rbox(0.07,TT-0.07,0.07,0.02,lm,V(x,(TT-0.07)/2,z),lab);
 const cm=mat(0x3d405b,{roughness:.5});// chair
 rbox(0.62,0.08,0.6,0.03,cm,V(0,0.62,0.12),lab);rbox(0.62,0.85,0.08,0.03,cm,V(0,1.02,-0.2),lab);
 for(const x of [-0.26,0.26])for(const z of [-0.12,0.36])rbox(0.05,0.6,0.05,0.02,cm,V(x,0.3,z),lab);
}
const P=person({parent:lab,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(0,0,0.02),rotY:Math.PI/2});
const ex=person({parent:lab,seated:false,shirt:0xffffff,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(1.75,0,0.55),rotY:0.35});
rbox(0.04,0.34,0.26,0.02,mat(0x8d6e63),V(-0.06,-0.12,0),ex.arms[1].hand);
rbox(0.045,0.28,0.2,0.01,mat(0xffffff),V(-0.08,-0.12,0),ex.arms[1].hand);
// tubs: index 0 = left (-x) 60s, index 1 = right (+x) 90s
const TX=[-0.37,0.37],TZ=0.98,TW=0.6,TD=0.58,TH=0.3,WL=0.24;
const glassM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.28,roughness:.1,depthWrite:false});
const rimM=mat(0xe9f5ff,{roughness:.3});
const tubs=[];
for(let i=0;i<2;i++){const g=new THREE.Group();g.position.set(TX[i],TT,TZ);lab.add(g);
 const wm=new THREE.MeshStandardMaterial({color:0x48cae4,transparent:true,opacity:.62,roughness:.15,emissive:0x0077b6,emissiveIntensity:.15});
 const water=mesh(new THREE.BoxGeometry(TW-0.04,WL,TD-0.04),wm,V(0,WL/2+0.01,0),g);water.castShadow=false;
 const shell=mesh(new THREE.BoxGeometry(TW,TH,TD),glassM,V(0,TH/2,0),g);shell.castShadow=false;
 rbox(TW+0.03,0.03,0.04,0.012,rimM,V(0,TH,TD/2),g);rbox(TW+0.03,0.03,0.04,0.012,rimM,V(0,TH,-TD/2),g);
 rbox(0.04,0.03,TD+0.03,0.012,rimM,V(TW/2,TH,0),g);rbox(0.04,0.03,TD+0.03,0.012,rimM,V(-TW/2,TH,0),g);
 rbox(TW,0.02,TD,0.01,rimM,V(0,0.01,0),g);
 const ice=[];const iceM=new THREE.MeshStandardMaterial({color:0xf1fbff,transparent:true,opacity:.85,roughness:.05});
 for(let k=0;k<5;k++){const c=rbox(0.09,0.08,0.09,0.02,iceM,V(-0.2+0.1*k+0.03*Math.sin(k*5),WL-0.01,-0.18+0.09*((k*3)%5)),g);c.rotation.y=k;ice.push(c)}
 // thermometer on outer side
 const th=new THREE.Group();th.position.set(i?TW/2+0.12:-TW/2-0.12,0,0.12);g.add(th);
 mesh(new THREE.CylinderGeometry(0.035,0.035,0.55,16),glassM,V(0,0.38,0),th);
 const bulbM=mat(0xe63946,{roughness:.3});mesh(new THREE.SphereGeometry(0.055,20,14),bulbM,V(0,0.09,0),th);
 const col=new THREE.Group();col.position.y=0.12;th.add(col);mesh(new THREE.CylinderGeometry(0.018,0.018,1,12),bulbM,V(0,0.5,0),col);
 rbox(0.08,0.62,0.02,0.01,mat(0xffffff),V(0,0.4,-0.05),th);
 const ring=mesh(new THREE.TorusGeometry(0.42,0.025,10,48),new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:1.3}),V(0,0.02,0),g);ring.rotation.x=Math.PI/2;ring.visible=false;
 tubs.push({g,water,wm,ice,col,ring})}
const setTemp=(i,c)=>{tubs[i].col.scale.y=Math.max(0.01,0.12+0.08*(c-13))};
// arm poses: rest on table vs hand in the tub
const REST=[0.3,0.9],DIP=[1.6,-0.7];
function arm(i,k){P.pose(i,lerp(REST[0],DIP[0],k),lerp(REST[1],DIP[1],k))}
const spot=new THREE.SpotLight(0xd8f3ff,0,7,0.36,0.5);spot.position.set(0,3.6,2.4);spot.target=tubs[0].g;lab.add(spot);

// ================= PAWN SET: 32 participants choosing
const pw=new THREE.Group();scene.add(pw);
const PX=[-1.05,1.05],PR=0.88;
const platM=[mat(0x8ecae6,{roughness:.5}),mat(0xf4a261,{roughness:.5})];
const plats=PX.map((x,i)=>{const m=mesh(new THREE.CylinderGeometry(PR,PR+0.05,0.12,48),platM[i],V(x,0.06,0),pw);return m});
const blueM=mat(0x457b9d),redM=mat(0xe76f51),ghostM=new THREE.MeshStandardMaterial({color:0x9aa5b1,transparent:true,opacity:.5});
const skinM=mat(0xffdcbf,{roughness:.6});
const grid=(cx,n,cols,sp)=>{const out=[];const rows=Math.ceil(n/cols);for(let k=0;k<n;k++){const r=Math.floor(k/cols),c=k%cols;const inRow=r===rows-1?n-cols*(rows-1):cols;out.push(V(cx+(c-(inRow-1)/2)*sp,0.12,(r-(rows-1)/2)*sp))}return out};
const START=grid(PX[0],32,6,0.27),STAY=grid(PX[0],10,4,0.3),GO=grid(PX[1],22,5,0.3);
const pawns=[];
for(let k=0;k<32;k++){const g=new THREE.Group();pw.add(g);
 const long=k>=10;const bm=new THREE.MeshStandardMaterial({color:0x9aa5b1,transparent:true,opacity:.5,roughness:.55});
 mesh(new THREE.CapsuleGeometry(0.075,0.1,6,12),bm,V(0,0.13,0),g);
 const hm=new THREE.MeshStandardMaterial({color:0xffdcbf,transparent:true,opacity:.5,roughness:.6});
 mesh(new THREE.SphereGeometry(0.07,16,12),hm,V(0,0.31,0),g);
 pawns.push({g,bm,hm,long,a:START[k],b:long?GO[k-10]:STAY[k]})}
function pawnStyle(p,ghost){if(ghost){p.bm.color.set(0x9aa5b1);p.bm.opacity=.5;p.hm.opacity=.5;p.bm.transparent=p.hm.transparent=true}
 else{p.bm.color.set(p.long?0xe76f51:0x457b9d);p.bm.opacity=1;p.hm.opacity=1}}

// ================= CHART SET: discomfort over time (illustrative)
const ch=new THREE.Group();scene.add(ch);
const CW=3.0,CH=1.9,CY=0.55;// plot area: x -1.5..1.5, y CY..CY+CH
rbox(CW+0.6,CH+0.55,0.08,0.06,mat(0xffffff,{roughness:.5}),V(0,CY+CH/2,-0.06),ch);
const axM=mat(0x2b2d42);
rbox(CW+0.1,0.03,0.03,0.01,axM,V(0,CY,0),ch);rbox(0.03,CH+0.1,0.03,0.01,axM,V(-CW/2,CY+CH/2,0),ch);
for(const s of [60,90]){rbox(0.012,CH,0.012,0.004,mat(0xcfd4da),V(-CW/2+CW*s/90,CY+CH/2,-0.01),ch)}
const pain=(s,long)=>s<=60?1.2+6.8*(1-Math.exp(-s/16)):(long?lerp(1.2+6.8*(1-Math.exp(-60/16)),5.3,(s-60)/30):NaN);
const cpt=(s,long,dy=0)=>V(-CW/2+CW*s/90,CY+CH*pain(s,long)/10+dy,0.03);
function curve(long,dy,color){const pts=[];const end=long?90:60;for(let s=0;s<=end;s+=1)pts.push(cpt(s,long,dy));
 const path=new THREE.CatmullRomCurve3(pts);const geo=new THREE.TubeGeometry(path,end*2,0.028,8,false);
 const m=mesh(geo,mat(color,{roughness:.35}),null,ch);m.castShadow=false;return m}
const cShort=curve(false,0.03,0x457b9d),cLong=curve(true,-0.03,0xe76f51);
const reveal=(m,k)=>{const n=m.geometry.index.count;m.geometry.setDrawRange(0,Math.floor(n*clamp(k)/6)*6)};
function area(long,dy,color){const sh=new THREE.Shape();const end=long?90:60;sh.moveTo(-CW/2,CY);for(let s=0;s<=end;s++){const p=cpt(s,long,dy);sh.lineTo(p.x,p.y)}sh.lineTo(-CW/2+CW*end/90,CY);sh.lineTo(-CW/2,CY);
 const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));ch.add(m);return m}
const aLong=area(true,-0.03,0xf4a261),aShort=area(false,0.03,0x8ecae6);aLong.position.z=0.005;aShort.position.z=0.01;
const dotM=[new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:.8}),new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:.8})];
const peakDot=mesh(new THREE.SphereGeometry(0.075,20,14),dotM[0],cpt(60,true,0),ch);
const endDotL=mesh(new THREE.SphereGeometry(0.075,20,14),dotM[1],cpt(90,true,-0.03),ch);

// ================= CLINIC SET: colonoscopy follow-up (Redelmeier 2003)
const cl=new THREE.Group();scene.add(cl);
const bedM=mat(0x3d405b,{roughness:.5}),padM=mat(0x8ecae6,{roughness:.7});
rbox(2.4,0.12,0.85,0.05,bedM,V(0,0.82,0),cl);rbox(2.3,0.08,0.78,0.035,padM,V(0,0.92,0),cl);
for(const x of [-1,1])rbox(0.12,0.76,0.6,0.04,bedM,V(x,0.38,0),cl);
const pt=person({parent:cl,seated:false,shirt:0xb5e2fa,pants:0xb5e2fa,hair:0x3a2a1a});
pt.g.rotation.order='ZYX';pt.g.rotation.z=Math.PI/2;pt.g.rotation.y=Math.PI/2;pt.g.position.set(1.0,1.3,0);
pt.pose(0,0.1,0.1);pt.pose(1,0.1,0.1);
const doc=person({parent:cl,seated:false,shirt:0x90be6d,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(-1.55,0,-0.25),rotY:0.9});
const mon=new THREE.Group();mon.position.set(-0.6,1.9,-1.0);mon.rotation.y=0.5;cl.add(mon);
rbox(0.8,0.55,0.06,0.04,mat(0x2b2d42),V(0,0,0),mon);
const monM=new THREE.MeshStandardMaterial({color:0x10162f,emissive:0x4cc9f0,emissiveIntensity:.25});mesh(new THREE.PlaneGeometry(0.7,0.45),monM,V(0,0,0.035),mon);
rbox(0.06,1.4,0.06,0.02,mat(0x9aa5b1),V(0,-0.95,0),mon);

const SHOTS={
 hook:[V(-0.6,2.0,4.4),V(-0.37,1.15,0.9),V(-0.5,1.9,4.0),V(-0.37,1.15,0.9),'dark',38],
 hook2:[V(0,2.6,5.8),V(0,1.05,0.8),V(0,2.4,5.2),V(0,1.05,0.8),'dark',38],
 title:[V(4.4,3.4,8.0),V(0.4,1.0,0.6),V(3.9,3.1,7.3),V(0.4,1.0,0.6),'cream',40],
 short:[V(-1.8,2.6,4.8),V(-0.3,1.0,0.9),V(-1.5,2.4,4.3),V(-0.3,1.0,0.9),'sky',38],
 long:[V(1.8,2.6,4.8),V(0.3,1.0,0.9),V(1.5,2.4,4.3),V(0.3,1.0,0.9),'sky',38],
 choice:[V(1.3,3.2,6.6),V(0.9,1.2,0.6),V(1.1,3.0,6.1),V(0.9,1.2,0.6),'lav',40],
 expect:[V(0,5.4,10.2),V(0,0.35,0),V(0,5.2,9.6),V(0,0.35,0),'gray',38],
 result:[V(0,5.4,10.2),V(0,0.35,0),V(0.3,5.2,9.6),V(0.2,0.35,0),'mint',38],
 why:[V(0,1.5,11.6),V(0,1.5,0),V(0,1.5,11.0),V(0,1.5,0),'cream',38],
 colon:[V(1.8,3.4,8.4),V(-0.5,1.1,0),V(1.4,3.2,7.8),V(-0.5,1.1,0),'mint',38],
 counter:[V(0,1.5,11.4),V(0,1.5,0),V(0,1.5,10.8),V(0,1.5,0),'rose',38],
 end:[V(-0.3,2.2,5.6),V(0,1.1,0.7),V(0,2.0,4.9),V(0,1.1,0.7),'dark',38],
};
const SETS={lab:['hook','hook2','title','short','long','choice','end','cite','outro'],pw:['expect','result'],ch:['why','counter'],cl:['colon']};
const bub=(txt,head,at,u,dy=0.5)=>[txt,'',wpos(head).add(V(0,dy,0)),eout((u-at)/0.15),0,back((u-at)/0.3),true];
const lab_=(txt,cls,w,at,u)=>[txt,cls,w,eout((u-at)/0.3),0,back((u-at)/0.35)];
const tubTop=(i,dy=0.55)=>V(TX[i],TT+TH+dy,TZ);
function timer(L,i,sec,at,u){const n=Math.round(sec);L['tm'+n]=[n+'秒',n>60?'red':'',V(TX[i],TT+TH+0.12,TZ+0.32),eout((u-at)/0.2),0,1.3]}
function temp(L,i,c,at,u,cls=''){const v=(Math.round(c*10)/10).toFixed(Number.isInteger(Math.round(c*10)/10)?0:1);L['tp'+v]=[v+'℃',cls,V(TX[i]+(i?1:-1)*(TW/2+0.12),TT+0.76,TZ+0.12),eout((u-at)/0.2),0,0.85]}
function update(id,u,t,s){
 const L={};
 lab.visible=SETS.lab.includes(id);pw.visible=SETS.pw.includes(id);ch.visible=SETS.ch.includes(id);cl.visible=SETS.cl.includes(id);
 arm(0,0);arm(1,0);P.head.rotation.set(0,0,0);P.g.position.set(0,0,0.02);
 ex.g.visible=!['hook','hook2','short','long','end','cite','outro'].includes(id);
 ex.pose(0,0.12,0.15);ex.pose(1,0.6,1.5);ex.head.rotation.set(0,0,0);
 tubs.forEach((b,i)=>{b.ring.visible=false;setTemp(i,14);b.ice.forEach((c,k)=>{c.position.y=WL-0.01+0.008*Math.sin(t*2+k*1.7)})});
 spot.intensity=0;
 const shiver=k=>{P.g.position.x=0.012*k*Math.sin(t*47)};
 if(id==='hook'){spot.intensity=40;spot.target=tubs[0].g;const k=eio((u-0.4)/1.2);arm(1,k);shiver(k);
  L.b=bub('冷たっ！',P.head,1.6,u,0.55);temp(L,0,14,0.8,u)}
 if(id==='hook2'){spot.intensity=30;spot.target=tubs[u>3.2?1:0].g;
  L.a=lab_('60秒','',V(TX[0],TT-0.12,TZ+0.5),0.9,u);L.c=lab_('90秒','',V(TX[1],TT-0.12,TZ+0.5),1.9,u);
  tubs[1].ring.visible=u>3.4;L.r=lab_('約7割が\nこっち','red',V(TX[1],TT+0.62,TZ+0.3),3.6,u);
  arm(1,eio((u-0.2)/0.8)*(1-eio((u-2.6)/0.6)));arm(0,eio((u-3.0)/0.8));shiver(1)}
 if(id==='title'){L.t=lab_('Kahneman et al. (1993)','',V(-0.55,2.0,0.8),0.3,u)}
 if(id==='short'){const k=eio((u-0.1)/0.6)*(1-eio((u-4.3)/0.4));arm(1,k);shiver(k);
  const sec=60*clamp((u-0.6)/3.6);timer(L,0,sec,0.6,u);temp(L,0,14,0.3,u);P.head.rotation.y=-0.25}
 if(id==='long'){const k=eio((u-0.1)/0.6)*(1-eio((u-7.7)/0.4));arm(0,k);shiver(k*(u<4.2?1:0.4));
  const sec=90*clamp((u-0.6)/6.6),c=14+clamp((sec-60)/30);setTemp(1,c);timer(L,1,sec,0.6,u);temp(L,1,c,0.3,u,sec>60?'red':'');
  if(sec>60)L.p=lab_('＋30秒\n少しだけ温かく','y',V(TX[1]-0.05,TT+0.1,TZ+0.55),4.6,u);P.head.rotation.y=0.25}
 if(id==='choice'){ex.head.rotation.y=0.35;ex.pose(0,0.12+0.5*Math.max(0,Math.sin(u*2)),0.4);
  L.q=['もう一度やるなら？','',wpos(ex.head).add(V(-0.7,0.05,0.2)),eout((u-0.2)/0.15),0,back((u-0.2)/0.3),true];P.head.rotation.y=0.35*Math.sin(clamp((u-1.6)/2.6)*Math.PI*2);
  L.a=lab_('60秒','',V(TX[0],TT-0.12,TZ+0.5),1.4,u);L.c=lab_('90秒','',V(TX[1],TT-0.12,TZ+0.5),1.7,u)}
 if(id==='expect'||id==='result'){
  L.a=lab_('60秒','',V(PX[0],0.15,PR+0.25),0.2,u);L.c=lab_('90秒','',V(PX[1],0.15,PR+0.25),0.3,u);
  pawns.forEach((p,k)=>{let pos=p.a,y=0;
   if(id==='expect'){pawnStyle(p,true);const q=back((u-0.9-0.03*k)/0.4);p.g.scale.setScalar(Math.max(0.001,q))}
   else{pawnStyle(p,false);p.g.scale.setScalar(1);if(p.long){const q=eio((u-1.4-0.06*(k-10))/0.6);pos=p.a.clone().lerp(p.b,q);y=0.5*Math.sin(Math.PI*q)}else pos=p.a.clone().lerp(p.b,eio((u-1.0)/0.5))}
   p.g.position.copy(pos);p.g.position.y+=y});
  if(id==='expect')L.e=lab_('32人 全員\nこっち？','',V(PX[0],1.05,0),2.0,u);
  if(id==='result'){L.n0=lab_('10人','',V(PX[0],0.95,0),3.4,u);L.n1=lab_('22人（69%）','red',V(PX[1],1.0,0),3.6,u)}}
 if(id==='why'||id==='counter'){
  L.x0=['0秒','',V(-CW/2,CY-0.16,0.05),1,0,0.8];L.x1=['60秒','',V(-CW/2+CW*60/90,CY-0.16,0.05),1,0,0.8];L.x2=['90秒','',V(CW/2,CY-0.16,0.05),1,0,0.8];
  L.y=['つらさ（イメージ）','',V(-0.55,CY+CH+0.12,0.05),1,0,0.8];
  if(id==='why'){reveal(cShort,(u-0.2)/1.4);reveal(cLong,(u-1.4)/1.8);
   L.s=lab_('60秒','',cpt(25,false,0.25),0.8,u);L.l=lab_('90秒','red',cpt(72,true,-0.42),2.4,u);
   peakDot.visible=u>3.4;peakDot.scale.setScalar(back((u-3.4)/0.3)+0.08*Math.sin(t*6));L.pk=lab_('ピーク','y',cpt(60,true,0.3),3.4,u);
   endDotL.visible=u>4.5;endDotL.scale.setScalar(back((u-4.5)/0.3)+0.08*Math.sin(t*6));L.ed=lab_('エンド\n（少し楽）','y',cpt(90,true,-0.38),4.5,u);
   aShort.material.opacity=0;aLong.material.opacity=0}
  else{reveal(cShort,1);reveal(cLong,1);peakDot.visible=endDotL.visible=false;
   aLong.material.opacity=0.5*eout((u-1.6)/0.5);aShort.material.opacity=0.55*eout((u-2.4)/0.5);
   L.m=lab_('男子学生32人','',V(-0.65,CY+CH-0.15,0.1),0.4,u);
   L.sum=lab_('苦痛の合計は\n長い方が多い','red',V(0.95,CY+0.45,0.1),3.0,u)}}
 if(id==='colon'){pt.head.rotation.y=0;doc.pose(0,0.7,0.6);doc.pose(1,0.6,0.8);monM.emissiveIntensity=0.25+0.1*Math.sin(t*3);
  L.n=lab_('患者682人','',V(1.0,0.6,0.9),0.4,u);
  L.a=lab_('最後に\n楽な時間を追加','teal',V(-0.6,0.8,0.9),1.6,u);
  L.b=lab_('全体の不快さ ↓','y',V(0.25,2.15,0.4),3.6,u);
  L.c=lab_('次の検査に来る人 ↑','y',V(0.25,1.75,0.6),5.0,u)}
 if(id==='end'||id==='cite'||id==='outro'){spot.intensity=30;spot.target=tubs[1].g;tubs[1].ring.visible=true;P.head.rotation.y=0.2*Math.sin(t*1.1);
  if(id==='end')L.q=lab_('？','y',wpos(P.head).add(V(0,0.6,0)),0.4,u)}
 return L;
}
return {SHOTS,update};
}
