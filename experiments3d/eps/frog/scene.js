// カエルの足と、電池の始まり（ガルバーニ → ボルタ 1800年）
import kit from '../../battery_kit.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const B=kit(K);const {group,metal,cyl,bolt,glow,cue,scr,pop,reach}=B;
const skin=mat(0x79b356,{roughness:.45}),belly=mat(0xd9e8a8,{roughness:.5}),wood=mat(0x9c6b3f),brass=metal(0xd9a441,.25),iron=metal(0x5b616b,.5);
// 台・鉄の格子・カエル
const lab=group();rbox(1.5,.1,1.0,.03,wood,V(0,.95,0),lab);for(const x of [-.65,.65])for(const z of [-.4,.4])rbox(.09,.92,.09,.02,wood,V(x,.46,z),lab);
const grate=group(lab,V(0,1.04,0));for(let i=0;i<9;i++)limb(V(-.56,0,-.36+i*.09),V(.56,0,-.36+i*.09),.014,iron,grate);for(const x of [-.56,0,.56])limb(V(x,0,-.38),V(x,0,.38),.018,iron,grate);
function frog(parent,p){const g=group(parent,p);const b=mesh(new THREE.SphereGeometry(.2,40,28),skin,V(0,.13,0),g);b.scale.set(1.25,.62,.95);const c=mesh(new THREE.SphereGeometry(.185,32,24),belly,V(-.02,.1,0),g);c.scale.set(1.2,.55,.92);
 const h=mesh(new THREE.SphereGeometry(.15,32,24),skin,V(-.27,.15,0),g);h.scale.set(1,.72,1.1);
 for(const z of [-.09,.09]){mesh(new THREE.SphereGeometry(.05,20,16),skin,V(-.27,.25,z),g);for(const a of [.8,-.8]){const l=rbox(.055,.011,.011,.003,mat(0x111111),V(-.302,.262,z*1.12),g);l.rotation.set(0,Math.PI/2,a,'YXZ')}}
 for(const z of [-1,1])limb(V(-.12,.1,.13*z),V(-.2,.03,.27*z),.028,skin,g);
 g.legs=[];for(const z of [-1,1]){const hip=group(g,V(.18,.12,.1*z));limb(V(0,0,0),V(.2,0,.12*z),.05,skin,hip);const kn=group(hip,V(.2,0,.12*z));limb(V(0,0,0),V(.2,-.03,-.07*z),.034,skin,kn);const ft=group(kn,V(.2,-.03,-.07*z));for(const a of [-.35,0,.35])limb(V(0,0,0),V(.12*Math.cos(a),-.01,.12*Math.sin(a)),.014,skin,ft);g.legs.push({hip,kn,ft,z})}
 g.kick=(k)=>g.legs.forEach(({hip,kn,ft,z})=>{hip.rotation.z=.75*k;hip.rotation.y=-z*.35*(1-k);kn.rotation.z=.15-.5*k;kn.rotation.y=z*.5*(1-k)});g.kick(0);return g}
const F=frog(lab,V(0,1.05,0));F.scale.setScalar(1.25);
const hook=group(lab,V(.08,1.4,0));const hk=mesh(new THREE.TorusGeometry(.1,.018,12,40,Math.PI*1.35),brass,V(0,.08,0),hook);hk.rotation.z=Math.PI*.95;limb(V(.1,.08,0),V(.1,.42,0),.018,brass,hook);
const zaps=[bolt(.1,lab,V(.34,1.42,.2)),bolt(.08,lab,V(.52,1.34,.1)),bolt(.075,lab,V(.12,1.5,.26))];
// 2人
const GA=person({pos:V(1.08,0,-.25),shirt:0x7b2d3b,pants:0x3d2b1f,hair:0xe8e4dc,seated:false});GA.g.scale.setScalar(.9);
const VO=person({pos:V(-1.08,0,-.25),shirt:0x26547c,pants:0x2b2d42,hair:0x3a2a1c,seated:false,rotY:Math.PI});VO.g.scale.setScalar(.9);
// 舌で試す
const tongue=mesh(new THREE.CapsuleGeometry(.06,.1,8,20),mat(0xf07a8a,{roughness:.35}),V(-.37,-.15,0),VO.head);tongue.rotation.z=1.25;tongue.scale.set(1,1,1.2);
const strip=group(VO.head);const sA=rbox(.3,.03,.07,.01,metal(0xe6ebf1,.15),V(-.56,-.12,.055),strip),sB=rbox(.3,.03,.07,.01,metal(0x6d7f95,.45),V(-.56,-.21,-.03),strip);
// ボルタの電池
const pS=group();const PL=B.pile(9,.34,pS,V(0,.0,0));const wr=[];
const mkw=(a,b,c,m)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,b,c]),40,.018,10),m,null,pS);
const w1=mkw(V(0,PL.H+.02,0),V(.65,PL.H+.25,.2),V(.72,1.0,.35),mat(0xc1121f)),w2=mkw(V(.3,.1,.1),V(.85,.25,.35),V(.76,.82,.36),mat(0x222222));
const spark=group(pS,V(.74,.91,.37));const sp=[...Array(8)].map((_,i)=>{const o=mesh(new THREE.ConeGeometry(.02,.2,8),glow(0xffe14d,1.6),null,spark);o.castShadow=false;return o});const sl=new THREE.PointLight(0xffd000,0,3);spark.add(sl);
const frog2=frog(pS,V(-.95,.05,.5));const no=B.batsu(.2,pS,V(-.95,.45,.62));
const samp=group();cyl(.5,.5,mat(0xffffff),V(.62,.25,.2),samp);const bat=B.battery(.33,1.25,samp,V(.62,.5,.2),{label:'1.5V'});
const SHOTS={
 hook:[V(-.3,2.7,9.4),V(0,1.36,0),V(0,2.4,8.4),V(0,1.34,0),'dark',38],
 frog:[V(1.6,2.9,4.4),V(.08,1.25,0),V(1.1,2.4,3.5),V(.14,1.27,0),'cream',36],
 claim:[V(-1.7,2.2,5.9),V(.72,1.58,0),V(-1.4,2.1,5.3),V(.76,1.6,0),'rose',38],
 rebut:[V(1.6,2.4,6.3),V(-.42,1.55,0),V(1.3,2.3,5.7),V(-.4,1.56,0),'sky',38],
 tongue:[V(.7,2.0,4.0),V(-.8,1.76,-.2),V(.4,1.95,3.3),V(-.75,1.77,-.2),'lav',36],
 pile:[V(-1.6,2.4,7.2),V(-.1,.78,0),V(-1.1,2.1,6.7),V(-.05,.8,0),'cream',36],
 done:[V(2.0,2.6,8.4),V(-.12,1.3,0),V(1.6,2.3,7.6),V(-.12,1.28,0),'dark',38],
 volt:[V(.4,2.1,7.4),V(-.02,1.32,0),V(.2,2.0,6.8),V(-.02,1.32,0),'mint',38],
 goiku:B.GOIKU_SHOT,cite:B.GOIKU_SHOT,
};
const talk=(P,t,a=1)=>{P.head.rotation.x=.06*Math.sin(t*5)*a;P.head.rotation.z=.05*Math.sin(t*7)*a};
function update(id,u,t,s){const L={};const tag=B.tagger(L,u);
 const g=['goiku','cite','outro'].includes(id);B.GOIKU.visible=g;lab.visible=['hook','frog','claim','rebut'].includes(id);pS.visible=['pile','done'].includes(id);samp.visible=id==='volt';
 GA.g.visible=['hook','claim'].includes(id);VO.g.visible=['hook','rebut','tongue','done','volt'].includes(id);tongue.visible=strip.visible=id==='tongue';hook.visible=true;
 zaps.forEach(z=>z.visible=false);F.kick(0);frog2.visible=no.visible=false;w1.visible=w2.visible=spark.visible=false;sl.intensity=0;PL.D.forEach(d=>{d.visible=true;d.position.y=d.userData.y});PL.cap.visible=true;
 GA.head.rotation.set(0,0,0);VO.head.rotation.set(0,0,0);GA.pose(0,.5,1);GA.pose(1,.5,1);VO.pose(0,.5,1);VO.pose(1,.5,1);VO.g.position.set(-1.08,0,-.25);VO.g.rotation.y=Math.PI;
 const kick=at=>{const k=u-at;if(k<0)return;const c=k%1.15;const a=c<.09?c/.09:Math.exp(-(c-.09)*6);F.kick(a);zaps.forEach((z,i)=>{z.visible=c<.55;z.scale.setScalar(back(c/.15)*(1+.15*Math.sin(t*40+i)));z.rotation.z=.2*Math.sin(t*31+i)})};
 if(id==='hook'){kick(.5);talk(GA,t);talk(VO,t+1);GA.pose(0,1.25+.15*Math.sin(t*6),.35);VO.pose(1,1.25+.15*Math.sin(t*6+2),.35);
  tag('a','カエルの電気！','',scr(.36,.32),.5,{bub:true,sc:.85,end:2.1});tag('b','いや、金属だ！','',scr(-.36,.32),2.3,{bub:true,sc:.85})}
 if(id==='frog'){const a=cue(s,'真ちゅう'),b=cue(s,'鉄の格子'),c=cue(s,'ピクッ');hook.position.y=1.4+.7*(1-eout((u-a+.3)/.6));
  tag('a','真ちゅうのフック','y',V(.2,1.78,0),a,{end:c-.2});tag('b','鉄の格子','',V(-.3,.98,.42),b,{sc:1.05});kick(c-.1);tag('c','ピクッ！','',scr(.45,.26),c,{bub:true})}
 else hook.position.y=1.4;
 if(id==='claim'){talk(GA,t);const a=cue(s,'電気が');GA.pose(0,1.15,.3);kick(.4);tag('b','電気は 動物の中に！','',scr(0,.32),.2,{bub:true,sc:.95});tag('n','解剖学者 ガルバーニ','',scr(0,-.56),.2)}
 if(id==='rebut'){talk(VO,t);const a=cue(s,'もとは'),b=cue(s,'2種類');VO.pose(1,1.1,.3);tag('n','物理学者 ボルタ','',scr(0,-.56),.3);tag('x','カエルじゃない','',scr(-.2,.32),a,{bub:true});
  tag('m1','真ちゅう','y',scr(.52,.2),b,{sc:1.1});tag('m2','鉄','y',scr(.5,-.22),b+.3,{sc:1.1})}
 if(id==='tongue'){const a=cue(s,'違う金属'),b=cue(s,'すっぱい');const q=eio((u-a+.2)/.7);strip.position.x=-.4*(1-q);strip.visible=u>a-.3;reach(VO,1,V(-.74+strip.position.x,1.82,0));const z=u>b?Math.sin((u-b)*30)*Math.exp(-(u-b)*2.5):0;VO.head.rotation.x=.1*z;VO.head.rotation.z=-.12*clamp((u-b)*4)*Math.exp(-(u-b));
  tag('a','銀','',scr(.55,.12),a+.4,{end:b});tag('b','亜鉛','',scr(.55,-.06),a+.7,{end:b});tag('c','すっぱい！','',scr(.1,.33),b,{bub:true,sc:1.1})}
 if(id==='pile'){const a=cue(s,'銀と'),e=cue(s,'何段');frog2.visible=u<a+.4;frog2.scale.setScalar(1.5*(1-eio((u-a+.1)/.5))+.001);no.visible=u>cue(s,'カエルは')&&u<a+.1;no.scale.setScalar(back((u-cue(s,'カエルは'))/.3)+.001);
  PL.D.forEach((d,i)=>{const at=i<3?a+[1.1,.55,0][2-i]*0+[0,cue(s,'塩水')-a,cue(s,'塩水')-a+1.6][i]:e+(i-3)*.075;const q=eout((u-at)/.3);d.visible=u>at;d.position.y=d.userData.y+1.1*(1-q)});PL.cap.visible=u>e+2.1;
  const y=i=>V(-.38,PL.D[i].userData.y+.1,.3);tag('z','亜鉛','',V(-.85,.1,.3),a,{end:e});tag('p','塩水の厚紙','y',V(.8,.3,.3),cue(s,'塩水'),{end:e});tag('s','銀','',V(-.75,.42,.3),cue(s,'塩水')+1.6,{end:e})}
 if(id==='done'){VO.g.position.set(-.95,0,-.15);const a=cue(s,'電気を');w1.visible=w2.visible=true;spark.visible=u>a;const k=1+.5*Math.sin(t*37);sl.intensity=u>a?5*k:0;sp.forEach((o,i)=>{const an=i*Math.PI/4+.4*Math.sin(t*19+i);o.position.set(Math.cos(an)*.12*k,Math.sin(an)*.12*k,0);o.rotation.z=an-Math.PI/2});VO.pose(1,1.35,.2);VO.pose(0,1.35,.2);tag('y','1800年','y',scr(0,.36),.15,{sc:1.5,end:a+1});tag('f','電気が流れ続ける','',scr(0,-.56),a,{sc:1.15})}
 if(id==='volt'){VO.g.position.set(-.55,0,0);VO.g.rotation.y=Math.PI*.62;VO.pose(1,1.0,.5);const a=cue(s,'「ボルト'),b=cue(s,'この');bat.rotation.y=.35*Math.sin(t*.9)-.3;pop(bat,(u-.1)/.4);tag('a','1.5ボルト','y',scr(.45,-.56),a,{sc:1.15});tag('b','ボルタ','',scr(-.4,-.56),b,{sc:1.2})}
 if(g){B.gauge.visible=id==='goiku';B.goiku(id==='goiku'?u:6,L,s)}if(id!=='goiku'&&g)delete L.g,delete L.i;
 return L}
return {SHOTS,update}
}
