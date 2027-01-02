// カット割り。SH[カット名](t 秒, u 0〜1, d 長さ, m 口の開き) => その瞬間の画
import * as THREE from 'three';
import {Person} from './people.js';
import {R,scene,cam,lamp,fill,rim,wallL,wallKeys,cards,coins,deck,key,V,Card,FACE} from './stage.js';
const {sin,cos,PI,min,max,abs,floor}=Math,cl=x=>min(1,max(0,x)),ez=(x,a=0,b=1)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},L=(a,b,u)=>a+(b-a)*u,L3=(a,b,u)=>a.map((x,i)=>L(x,b[i],u));
const T=await (await fetch('out/timed.json')).json(),X=[-1.35,0,1.35];
const A=new Person(scene,{skin:'#f0c3a2',hair:'#2a1712',top:'#b3263a',sleeve:'#b3263a',collar:'#8f1c2d',style:'bob',jaw:-.02,r:.84,sh:1.18,brow:.040,iris:'#5a3018',lash:1,lip:'#c2574f',nail:'#c9545a',hk:.86,neckl:1});
const B=new Person(scene,{skin:'#d9a27c',hair:'#17110e',top:'#17181d',sleeve:'#e9e4d8',cuff:'#fffaf0',vest:1,style:'slick',must:1,jaw:.07,r:1.06,sh:1.45,brow:.07,iris:'#2c2018',lip:'#9c5a48',lipk:.8});
const G=[{skin:'#e0ac86',hair:'#5a5550',top:'#3d5a78',style:'bald',beard:1,sh:1.45,r:1.08},{skin:'#efc4a4',hair:'#4a2a18',top:'#6a7f4a',style:'bun',jaw:-.01,sh:1.2,r:.88,lash:1,lip:'#b8584e'},{skin:'#d8a27a',hair:'#1c1512',top:'#7a5a34',style:'short',hat:'#5a4630',sh:1.4},{skin:'#e8b893',hair:'#8d8780',top:'#5c4a66',style:'short',glass:1,sh:1.3,r:.95}].map(o=>new Person(scene,o));
R.localClippingEnabled=true;const plane=new THREE.Plane(),clipCard=new Card('b');{const c=m=>{const q=m.clone();q.clippingPlanes=[plane];return q},F={r:c(FACE.r),b:c(FACE.b)};clipCard.i.children[0].material=c(clipCard.i.children[0].material);clipCard.bk.material=c(clipCard.bk.material);clipCard.kind=k=>{clipCard.fr.material=F[k];return clipCard};clipCard.kind('b')}
const GP=[[-4.9,.7,-1.0,1.05],[4.7,.5,-1.3,-1.0],[-3.7,1.2,-4.6,.45],[4.0,1.15,-4.4,-.5]];
let foc=12;
function view(p,l,f=34){cam.position.set(...p);cam.up.set(0,1,0);cam.fov=f*1.38;cam.updateProjectionMatrix();cam.lookAt(...l)}
function begin(){scene.add(clipCard.g);clipCard.g.visible=false;[A,B,...G].forEach(p=>p.show(false));cards.forEach((c,i)=>{scene.add(c.g);c.g.visible=false;c.g.scale.setScalar(1);c.kind('b')});coins.forEach(c=>c.visible=false);scene.add(key);key.visible=false;key.rotation.set(0,0,0);key.tag.rotation.z=0;key.scale.setScalar(1);deck.visible=true;deck.position.set(-3.1,0,-1.0);deck.rotation.y=.25;wallKeys.forEach(k=>k.visible=true);
 lamp.intensity=340;fill.intensity=26;fill.position.set(0,3.2,3.6);rim.position.set(-6,7,-5);rim.intensity=40;wallL.intensity=160;scene.background.set('#0b0908')}
const blink=(t,o=0)=>{const x=(t+o)%2.9;return x<.14?abs(x-.07)/.07:1};
const breathe=t=>.03*sin(t*1.9);
const man=(t,o={})=>{B.at(0,0,-3.55,o.yaw||0,(o.lean??.10)+breathe(t)*.4).look(o.hy||0,o.hp??.05,o.hr||0).face({lid:.72*blink(t,.8),brow:0,ang:.35,smile:.5,...o.f});B.rest('L');B.rest('R');return B};
const girl=(t,o={})=>{A.at(0,0,3.45,PI,(o.lean??.08)+breathe(t)*.4).look(o.hy||0,o.hp??.03,o.hr||0).face({lid:.88*blink(t),brow:.15,ang:.1,smile:0,...o.f});A.rest('L');A.rest('R');return A};
const guests=(t,f=()=>({}))=>G.forEach((g,i)=>{const [x,y,z,w]=GP[i],o=f(i)||{};g.at(o.x??x,o.y??y,o.z??z,o.yaw??w,(o.lean??.16)+breathe(t+i)*.5).look(o.hy||0,o.hp??.12,0).face({lid:.85*blink(t,i*.77),brow:.1,...o.f});for(const n of 'LR')g.hand(n,g.root.localToWorld(V(g.arm[n].s*1.55,-.4,.9)).toArray(),[g.root.rotation.y,1.2,0],{c:.3})});
const row=(fl=[0,0,0],k=['b','b','b'],z=0)=>X.forEach((x,i)=>cards[i].kind(k[i]).at(x,0,z,fl[i]));
const keyFlat=(x,z,yaw=0,y=.06)=>{key.visible=true;key.position.set(x,y,z);key.rotation.set(-PI/2,0,yaw)};
// 手のひらに鍵（手のひらが上）
const keyPalm=(n,cl_)=>{const h=A.arm[n].H.g;h.add(key);key.visible=true;key.scale.setScalar(.78);key.position.set(0,-.21,.62);key.rotation.set(PI/2,0,PI/2+1.1);key.tag.rotation.z=PI};
// 男の手がカードをめくる: 右手 (世界の -x 側) が、カードの端をつまんで返す
const turn=(i,u,k='b')=>{const f=ez(u,.25,.8);cards[i].kind(k).at(X[i],0,.0,f);const a=f*PI,ex=X[i]-.53*cos(a),ey=.05+1.06*sin(a)*.55+.0;return [ex,ey]};
const flipHand=(i,u)=>{const [x,y]=turn(i,u),q=ez(u,0,.22),o=ez(u,.84,1);B.hand('R',[x-.35-.5*o,y+.55+(1-q)*.8+o*.6,-1.38-.4*o],[.22,.42,-.25+ez(u,.25,.8)*.5],{curls:[.35,.4,.45,.5],t:.55,tin:.5})};
const pov=(k=0)=>view([0,6.6-.4*k,3.9-.25*k],[0,0,-.15],33);
const SH={
 lose(t,u,d){begin();const r=.92,i=min(4,floor(t/r)),v=(t-i*r)/r,pick=[0,2,1,2,0][i];man(t);girl(t);deck.visible=true;
  X.forEach((x,j)=>{const mine=j==pick,z=mine?L(.0,.55,ez(v,0,.22)):0,sw=mine?0:ez(v,.58,.95);cards[j].kind('b').at(x-sw*(1.2+x*.6),0,z-sw*2.1,mine?ez(v,.25,.48):0,sw*.5)});
  A.hand('R',[X[pick]+.35+ez(v,.5,.8)*1.1,.42+.35*sin(cl(v*3)*PI),L(2.1,2.0,v)],[PI+.12,.22,0],{c:.3,t:.4});
  B.hand('R',[L(-1.9,-2.0,v),.45,L(-1.3,-2.0,ez(v,.55,.95))],[.4,.25,0],{c:.3});
  for(let k=0;k<4;k++){const g=k-i,go=k==i?ez(v,.52,.95):0;if(k>=i){coins[k].visible=true;coins[k].position.set(1.95+.08*k,0,1.55-(k-i)*.5-go*3.0)}}
  if(i<4)B.hand('L',[2.1,.75,L(-1.7,.35,ez(v,.3,.52))-ez(v,.52,.95)*3.0],[0,.45,0],{c:.45,t:.5});
  keyFlat(-1.75,1.75,.5);view([0,7.9-(v<.2?(.2-v)*1.2:0),3.05],[0,0,-1.0],38)},
 plead(t,u,d){begin();if(t<1.12){man(t);girl(t,{lean:.34,hp:-.12,f:{lid:1.05,brow:.9,ang:-.75,smile:-.2,open:m_}});A.hand('L',[-.5,.6,.2],[PI-.2,-.2,0],{c:.35});A.hand('R',[1.0,.6,.2],[PI+.2,-.2,0],{c:.35});view([1.2,5.0,-2.6],[-.02,4.7,2.6],32);fill.position.set(1.5,4,-1.5)}else grabCuff(t-1.12,0)},
 rule(t,u,d){begin();man(t,{f:{open:m_}});guests(t);const f=j=>1-ez(t,3.1+j*.28,3.5+j*.28),s=ez(t,4.6,5.2),s2=ez(t,5.3,5.9);
  const k=['b','r','b'],p=[0,1,2].map(j=>j==0?L(X[0],X[1],s):j==1?L(L(X[1],X[0],s),X[2],s2):L(X[2],X[0],s2)),z=[.32*sin(s*PI),-.32*sin(s*PI)+.36*sin(s2*PI),-.36*sin(s2*PI)];
  k.forEach((q,j)=>cards[j].kind(q).at(p[j],0,z[j],f(j)));const h=t<4.2?0:1;
  if(t<3.0){const g=ez(t,1.2,1.7);B.hand('R',[L(-2.6,-.35,g),.5,-1.75],[.35-.2*g,.25,0],{curls:[.05,.7,.8,.85],t:.6});B.hand('L',[2.8,.4,-1.6],[-.3,.2,0],{c:.3})}
  else{const c=cl((t-3.1)/1.0)*2,q=L(-2.4,1.6,cl((t-3.0)/1.1));if(t<4.4){B.hand('R',[q-.6,1.0,-1.45],[.2,.4,0],{c:.35});B.hand('L',[2.7,.5,-1.6],[-.3,.2,0],{c:.3})}else{B.hand('R',[min(p[0],p[1],p[2])-.35,.55,-1.4],[.3,.35,0],{c:.4});B.hand('L',[max(p[0],p[1],p[2])+.35,.55,-1.4],[-.3,.35,0],{c:.4})}}
  view([0,5.6,4.4],[0,1.0,-.9],37)},
 key(t,u,d){begin();girl(t);const c=ez(t,d*.55,d*.8);keyFlat(0,0);A.hand('R',[.35,.75,2.15],[PI+.05,-.25,PI],{c:.12+.62*c,t:.15+.6*c,spread:.10*(1-c)});keyPalm('R');view(L3([-.05,4.2,4.0],[0,3.5,3.4],u),[.22,.75,1.25],30);fill.position.set(-2,3.5,3)},
 quit(t,u,d){begin();man(t,{hp:.02,hr:.07,hy:-.05,f:{smile:1,skew:.7,ang:.25,open:m_,lid:.62*blink(t)}});view(L3([.35,5.0,3.2],[.2,5.05,2.5],u),[0,5.0,-3.4],33);fill.position.set(2.2,4.4,1.2)},
 bet(t,u,d){begin();man(t);guests(t);const p=ez(t,.15,.6),o=ez(t,1.15,1.7);keyFlat(0,.2,.3,.06+(1-p)*.9);A.at(0,0,3.45,PI,.25).look();A.rest('L');A.hand('R',[.18+o*.6,.42+(1-p)*.9+o*.4,1.55+o*.7],[PI+.05,.18,0],{curls:[.35,.45,.55,.6],t:.55});view(L3([-1.5,3.3,3.5],[-1.2,3.0,3.2],u),[.05,.3,.1],33);hideArm(A,'L')},
 bet2(t,u,d){begin();if(t<1.25||t>2.55){girl(t,{hp:-.03,f:{ang:.55,brow:-.05,lid:.86*blink(t),open:m_}});const a=t<1.25?0:1;view(a?[.7,4.95,-1.9]:[1.5,4.9,-2.5],[0,4.95,3.3],a?27:33);fill.position.set(1.8,4.6,-.8);rim.position.set(-5,7,7)}else{const v=(t-1.25)/1.3;wallL.intensity=330;fill.position.set(0,6,-4);view([L(-1.6,1.4,v),5.6,-1.2],[L(-1.2,1.0,v),5.2,-9],40)}},
 cuff(t,u,d){begin();if(t<1.35){man(t,{f:{smile:.9,open:m_,lid:.6*blink(t)}});view([-.5,5.0,2.2],[0,5.0,-3.4],31);fill.position.set(-2,4.4,1)}else{const v=t-1.35,w=sin(v*5)*.10;man(t,{f:{smile:.9,open:m_}});B.hand('L',[.55,1.55,-.9],[-1.15,.05,0],{c:.4,t:.4});const k=B.wrist.W.clone().addScaledVector(B.wrist.back,-.45);B.hand('R',[k.x-.95,k.y+.42+w,k.z+.15],[1.25,.35,.1],{curls:[.5,.55,.6,.65],t:.75,tin:.6});view(L3([.2,3.5,3.0],[.15,3.2,2.5],u),[.15,1.75,-1.2],27)}},
 choose(t,u,d){begin();man(t,{lean:.2,f:{smile:.8,open:m_}});const o=ez(t,.1,.7);B.hand('L',[2.0+.6*o,.6,-1.2],[-.5,0,-.9*o],{c:.2,spread:.12});B.hand('R',[-2.0-.6*o,.6,-1.2],[.5,0,.9*o],{c:.2,spread:.12});guests(t,i=>({lean:.12+.16*ez(t,.2,1.6)}));row();keyFlat(0,1.35,PI/2);A.at(0,0,3.75,PI,.05).look();A.rest('L');A.rest('R');view(L3([2.9,6.9,8.0],[2.7,6.5,7.3],u),[.45,2.7,-1.6],36)},
 hover(t,u,d){begin();man(t);row();girl(t);hov(t,t);view(L3([-.15,6.9,3.1],[-.1,6.4,2.95],u),[0,.1,-.8],38)},
 none(t,u,d){begin();if(t<1.35){man(t);row();girl(t);const b=ez(t,.45,1.2);hov(3.4,t<.35?t:0,b);view([-.1,6.4,2.95],[0,.1,-.8],38)}else{const w=t-1.35;girl(t,{hp:L(.28,-.03,ez(w,0,.6)),f:{ang:.35,lid:L(.35,.92,ez(w,.1,.6)),smile:.25*ez(w,.8,1.8),open:m_}});view(L3([-1.3,4.9,-2.4],[-.9,4.95,-1.7],w/2.05),[0,4.95,3.3],30);fill.position.set(-1.8,4.6,-.8);rim.position.set(5,7,7)}},
 what(t,u,d){begin();const k=ez(t,.05,.35);man(t,{hp:.0,f:{smile:L(1,-.3,k),skew:.9*k,ang:.5,brow:.35*k,lid:L(.62,.95,k),open:m_}});view(L3([.1,5.0,2.0],[.1,5.0,1.6],u),[0,5.05,-3.4],29);fill.position.set(2.2,4.4,1.2)},
 black(t,u,d){begin();girl(t,{hp:-.04,f:{ang:.6,brow:-.05,lid:.9*blink(t),smile:.15,open:m_}});view(L3([.5,4.95,-2.7],[.15,5.05,-.75],ez(u)),[0,5.05,3.3],30);fill.position.set(1.8,4.6,-.8);rim.position.set(-5,7,7)},
 crowd(t,u,d){begin();G.forEach((g,i)=>{const p=[[0,0,-.4],[1.75,.1,-1.6],[-1.75,.3,-1.5],[.55,.75,-3.0]][i];g.at(p[0],p[1],p[2],-p[0]*.12,.08+breathe(t+i)).look((i==1?-1:i==2?1:0)*.55*ez(t,.2+i*.1,.8),.02,0).face({lid:.9*blink(t,i*.8),brow:.5,ang:i?-.1:.5,open:i?0:m_,smile:i?0:-.1})});view(L3([.2,5.3,6.6],[.1,5.3,6.0],u),[0,4.95,-.8],34);fill.position.set(1,4.5,3);wallL.intensity=60},
 sure(t,u,d){begin();const k=ez(t,2.0,2.5);man(t,{lean:.12+.14*k,hp:-.02,hr:-.05,f:{smile:.7,ang:.7,skew:.4,open:m_,lid:.66*blink(t)}});view(L3([-.7,4.95,2.7],[-.35,4.75,1.9],u),[0,4.75,-3.2],31);fill.position.set(-2.2,4.2,1.2)},
 sleeve(t,u,d){begin();man(t,{lean:.24});row();const dn=ez(t,0,.7),s=ez(t,1.35,2.7);B.hand('L',[1.45,.95+.35*(1-dn),-1.18],[-.10,.10,0],{curls:[.12,.14,.16,.2],t:.35,spread:.02});cards[3].kind('b').inHand(B.arm.L.H.g,[0,-.27,L(-1.15,.55,s)],[0,0,0]);cards[3].g.scale.setScalar(.92);cards[3].i.visible=s>.02;view(L3([4.1,1.9,1.6],[3.7,1.6,1.4],u),[1.35,.8,-.85],32);fill.position.set(3.5,2.2,2);fill.intensity=34},
 flip12(t,u,d){begin();man(t,{lean:.24});guests(t);const a=t/1.65,b=(t-1.65)/1.65;row();if(b<0)flipHand(0,cl(a));else{turn(0,1);flipHand(1,cl(b))}B.hand('L',[2.5,.4,-1.5],[-.3,.2,0],{c:.3});keyFlat(0,1.6,PI/2);view(L3([-.15,6.9,3.1],[0,6.5,2.95],u),[0,.15,-.45],39)},
 flip3(t,u,d){begin();man(t,{lean:.24});row([1,1,0]);const f=cl((t-.5)/2.0);turn(2,f);const [x,y]=[X[2]-.53*cos(ez(f,.25,.8)*PI),.05+.58*sin(ez(f,.25,.8)*PI)],o=ez(f,.86,1);B.hand('L',[x+.45+o*.7,y+.6+o*.4,-1.4-.4*o],[-.25,.42,.1],{curls:[.35,.4,.45,.5],t:.55,tin:.5});B.hand('R',[-2.6,.4,-1.5],[.3,.2,0],{c:.3});const z=ez(t,0,2.6);view(L3([1.0,3.8,3.4],[1.3,2.7,2.1],z),[1.35,.2,-.05],33)},
 why(t,u,d){begin();const k=ez(t,0,.4),j=.012*sin(t*50);man(t,{hp:L(.3,.12,k),hy:j,f:{smile:-.5,ang:-.6,brow:.9*k,lid:1.12,eye:[.1*sin(t*9),L(-.7,-.25,ez(t,.9,1.4))],open:max(m_,.22*k)}});view(L3([.1,5.0,2.0],[.05,5.0,1.1],u),[0,5.0,-3.4],30);fill.position.set(2.2,4.0,1.2);wallL.intensity=70},
 red(t,u,d){begin();const k=ez(t,.05,.55);girl(t,{hp:-.02,hr:.05,f:{ang:.25,brow:.1,lid:.82*blink(t,1),smile:.8*k,open:m_}});A.hand('R',[1.25,L(2.0,3.15,k),1.35],[PI+.45,-1.15,0],{curls:[.12,.16,.75,.8],t:.35,tin:.45,spread:.04});cards[4].kind('r').inHand(A.arm.R.H.g,[-.05,-.37,1.75],[0,0,0]);cards[4].g.rotation.set(0,0,0);view(L3([-.3,4.9,-3.2],[-.15,4.9,-2.5],u),[.62,4.7,3.0],33);fill.position.set(-1.8,4.6,-1.4);fill.intensity=22;rim.position.set(-5,7,7)},
 swap(t,u,d){begin();grabCuff(t,1,d)},
 back(t,u,d){begin();const k=ez(t,.2,1.2);man(t,{lean:.05,hp:.25*k,f:{smile:-.6,ang:-.8,brow:.8,lid:1.05,eye:[.6*sin(t*2.6),.4],open:.12}});guests(t,i=>({x:[-3.0,3.1,-2.3,2.4][i]*(1.15-.15*k),y:[.7,.6,1.5,1.45][i],z:[-3.0,-3.1,-5.6,-5.6][i],yaw:[1.0,-1.0,.35,-.35][i],lean:.22+.08*k,hp:.25,f:{ang:.8,brow:-.1,open:i==0?m_:0,smile:i%2?0:.1}}));wallKeys.forEach((q,i)=>q.visible=t<1.3+((i*7)%45)*.034);wallL.intensity=300;view(L3([0,5.7,6.6],[0,5.6,5.9],u),[0,4.7,-4],36);fill.position.set(0,4,3)},
 end(t,u,d){begin();girl(t);const c=ez(t,1.0,1.9);keyFlat(0,0);A.hand('R',[.35,.75,2.15],[PI+.05,-.25,PI],{c:.12+.62*c,t:.15+.6*c,spread:.10*(1-c)});A.hand('L',[-1.15+.55*c,.95+.2*c,1.9],[PI-.75,.25,.3],{c:.35,t:.4});keyPalm('R');view(L3([0,3.5,3.4],[-.05,4.0,3.8],u),[.15,.75,1.3],30);fill.position.set(-2,3.5,3)}};
let m_=0;const hideArm=(p,n)=>{const a=p.arm[n];[a.ua,a.fa,a.el,a.cu,a.H.g].forEach(o=>o.visible=false)};
function hov(t,sh,back=0){const w=sh?1:0,x=L(-1.0,1.35,.5+.5*sin(t*1.9-1.2)),j=w*.035;A.hand('R',[x+.25+j*sin(t*41),.95+j*sin(t*53)+back*.5,1.75+j*sin(t*37)+back*1.3],[PI+.05+j*sin(t*47),.34,0],{curls:[L(.12,.5,back),.5,.6,.65],t:.4})}
// 男の袖にすがりつく。slow=0 は冒頭（速く、気づきにくい）、1 は種明かし（ゆっくり、すり替えを見せる）
function grabCuff(t,slow,d=1.5){B.at(0,0,-3.55,0,.2).look(.2,.1).face({ang:.4});B.rest('R');A.at(0,0,3.45,PI,.36).look(0,-.1).face({brow:.8,ang:-.7});
 const s=slow?t:t<.35?.6:t<.62?L(.75,2.15,(t-.35)/.27):t<.75?2.4:L(2.5,3.9,(t-.75)/.3),sh=slow?0:.03*sin(t*34);B.hand('L',[1.0+sh,1.45,.15],[-.15,.05,-.15],{c:.35,t:.2,tin:1.0});const W=B.wrist.W.clone(),bk=B.wrist.back,c=W.clone().addScaledVector(bk,-.62);
 plane.normal.copy(bk);plane.constant=-bk.dot(W)+.12;
 const pin=ez(s,.7,2.1),pout=ez(s,2.5,3.9);
 // 右手で、黒を袖の口へ入れ、赤を引きぬく。表の面はカメラ（-X 側）へ向ける
 const O=s<2.3?1-pin:pout,ox=L(-.34,-.60,ez(O,.0,.5)),n0=new THREE.Vector3(.95,-.30,0),n=n0.addScaledVector(bk,-n0.dot(bk)).normalize(),p=W.clone().addScaledVector(bk,L(-.95,1.15,O)).add(new THREE.Vector3(ox,-.10,0)),g=clipCard.kind(s<2.3?'b':'r').at(0,0,0);if(!slow&&t<.35)g.g.visible=false;
 g.g.scale.setScalar(.84);g.g.position.copy(p);g.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(n,bk),n,bk.clone()));
 A.hand('R',[p.x+.16,p.y-.12,p.z+2.0],[PI,.02,PI/2-.1],{curls:[.14,.16,.2,.26],t:.35,tin:.75,spread:.02},[1,-1,0]);
 A.hand('L',[c.x-.25,c.y+1.0,c.z+.75],[PI-.1,.72,0],{c:.45,t:.5,tin:.3},[-.6,1,0]);
 if(slow){view(L3([-3.0,2.0,2.3],[-2.6,1.8,2.1],cl(t/d)),[.75,1.35,.35],33);fill.position.set(-3,3,3);fill.intensity=40}else{view([-9.6+.05*sin(t*30),4.9,.9],[.2,3.3,-.15],39);fill.position.set(-4,4.5,.6);fill.intensity=34;if(t>1.04)g.g.visible=false}}
const HIDE=new Set(['lose','key','hover','end','bet','flip12','flip3','rule']);
window.renderAt=(id,t,d)=>{const s=T.shots.find(q=>q.id==id),l=s.line,e=l&&l.env.length?l.env:null,i=e?(t-l.at)*T.fps:-1;m_=e&&i>=0&&i<e.length?.85*(.5*e[floor(i)]+.5*(e[floor(i)+1]??0)):0;SH[id](t,cl(t/d),d);if(HIDE.has(id)||id=='none'&&t<1.35)A.root.visible=false;R.render(scene,cam)};
window.grab=q=>R.domElement.toDataURL('image/jpeg',q);window.READY=true;
