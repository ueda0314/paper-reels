// オックスフォードの電鈴（1840年〜）
import kit from '../../battery_kit.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const B=kit(K);const {group,metal,glass,cyl,glow,cue,scr,pop,plate}=B;
const wood=mat(0x6b3f22,{roughness:.4}),brass=metal(0xd9a441,.22);
const dev=group();cyl(.95,.14,wood,V(0,.07,0),dev);cyl(.85,.1,wood,V(0,.19,0),dev);
const sulf=mat(0xe3c35a,{roughness:.45});const piles=[-1,1].map(sd=>{const g=group(dev,V(.4*sd,0,0));const c=cyl(.13,1.25,sulf,V(0,1.4,0),g);cyl(.15,.06,brass,V(0,2.04,0),g);cyl(.15,.06,brass,V(0,.77,0),g);limb(V(0,.77,0),V(0,.62,0),.02,brass,g);
 const pr=[[.05,.14],[.1,.13],[.125,.09],[.15,.02],[.19,0]].map(([x,y])=>new THREE.Vector2(x,y));const b=mesh(new THREE.LatheGeometry(pr,48),new THREE.MeshStandardMaterial({color:0xe0b04d,metalness:.75,roughness:.2,side:THREE.DoubleSide}),V(0,.48,0),g);limb(V(0,2.07,0),V(-.4*sd,2.2,0),.02,brass,g);g.c=c;g.b=b;return g});
limb(V(0,.24,-.35),V(0,2.2,-.35),.025,brass,dev);limb(V(0,2.2,-.35),V(0,2.2,0),.025,brass,dev);
const pen=group(dev,V(0,2.2,0));limb(V(0,0,0),V(0,-1.66,0),.006,mat(0xf1f3f5),pen);const ball=mesh(new THREE.SphereGeometry(.07,32,24),metal(0xe6ebf1,.12),V(0,-1.68,0),pen);
const dome=group(dev);const dg=glass(.13);const d1=cyl(.8,1.75,dg,V(0,1.12,0),dome);const d2=mesh(new THREE.SphereGeometry(.8,48,24,0,Math.PI*2,0,Math.PI/2),dg,V(0,1.99,0),dome);d1.geometry=new THREE.CylinderGeometry(.8,.8,1.75,64,1,true);d1.castShadow=d2.castShadow=false;
const swing=(t,amp=1)=>{const a=Math.asin(clamp(1.35*Math.sin(t*Math.PI*2),-1,1))/(Math.PI/2);pen.rotation.z=.087*a*amp;return a};
const ringW=[-1,1].map(sd=>[0,1].map(i=>{const m=mesh(new THREE.TorusGeometry(.26+i*.08,.012,8,40,Math.PI*.7),new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true}),V(.4*sd,.55,.1),dev);m.rotation.z=sd>0?-Math.PI*.35:Math.PI*.65;m.castShadow=false;return m}));
const wave=(t,on=1)=>ringW.forEach((r,j)=>r.forEach((m,i)=>{const ph=((t+(j?-.25:-.75))%1+1)%1;const k=ph/.4;m.material.opacity=on&&k<1?(1-k)*.9:0;m.scale.setScalar(.8+.5*k+i*.05)}));
// 江戸の人・今の人
const E1=person({pos:V(-.98,0,.1),shirt:0x3b4a78,pants:0x4b5a88,hair:0x1c1512,seated:false,rotY:Math.PI*.72});const top=limb(V(.12,.36,0),V(-.16,.42,0),.055,mat(0x1c1512),E1.head);rbox(.62,.12,.66,.05,mat(0x1b1f33),V(0,.98,0),E1.g);
const kat=group(E1.g,V(0,1.0,.33));limb(V(-.35,.1,0),V(.55,-.25,.05),.028,mat(0x1a1a1f),kat);
const E2=person({pos:V(.98,0,.1),shirt:0xe76f51,pants:0x264653,hair:0x4a3020,seated:false,rotY:Math.PI*.28});const sm=rbox(.03,.26,.14,.01,mat(0x15171f),V(-.03,-.2,0),E2.arms[0].hand);
for(const e of [E1,E2])e.g.scale.setScalar(.92);
// 予想: 電池が空になる
const pre=group();const pb=B.battery(.42,1.5,pre,V(0,.38,0),{label:'',body:'#20344f'});const win=group(pre,V(0,1.13,.43));rbox(.36,.92,.04,.03,mat(0x0d1626),V(0,-.12,0),win);const bars=[0,1,2,3,4].map(i=>rbox(.28,.14,.04,.02,glow(0x23d5ab,.7),V(0,-.49+i*.175,.025),win));
// 電気の粒
const ch=B.puffs(3,dev,glow(0xffe14d,1.6),.022);
const saw=group(dev);const hd=rbox(.34,.5,.2,.08,mat(0xffdcbf),V(0,0,0),saw);const nx=B.batsu(.26,dev,V(.4,1.35,.95));const qs=group(dev);
const SHOTS={
 hook:[V(-1.4,2.2,7.6),V(0,1.42,0),V(-.6,1.9,6.2),V(0,1.36,0),'dark',38],
 setup:[V(1.6,2.3,7.4),V(0,1.44,0),V(.7,1.9,6.6),V(0,1.42,0),'cream',38],
 edo:[V(-.6,2.3,8.6),V(0,1.5,0),V(-.2,2.2,8.0),V(0,1.5,0),'sky',38],
 predict:[V(-.9,1.8,6.2),V(0,1.12,0),V(-.4,1.8,5.7),V(0,1.12,0),'lav',38],
 result:[V(.6,2.3,8.6),V(0,1.5,0),V(.2,2.2,8.0),V(0,1.5,0),'rose',38],
 why:[V(-.5,.95,3.1),V(0,.66,0),V(-.2,.9,2.7),V(0,.66,0),'mint',38],
 mystery:[V(1.2,2.0,6.8),V(0,1.4,0),V(.7,1.8,6.1),V(0,1.38,0),'dark',38],
 goiku:B.GOIKU_SHOT,cite:B.GOIKU_SHOT,
};
function update(id,u,t,s){const L={};const tag=B.tagger(L,u);const g=['goiku','cite','outro'].includes(id);
 B.GOIKU.visible=g;dev.visible=!g&&id!=='predict';pre.visible=id==='predict';E1.g.visible=['edo','result'].includes(id);E2.g.visible=id==='result';ch.forEach(o=>o.visible=false);saw.visible=nx.visible=false;dome.visible=id!=='why';
 const a=swing(t);wave(t,!g);
 piles.forEach(p=>p.c.material=sulf);
 if(id==='hook'){tag('a','1840年から','y',scr(0,-.56),.5,{sc:1.35})}
 if(id==='setup'){const b=cue(s,'2つのベル'),c=cue(s,'小さな金属'),d=cue(s,'球は電池');tag('u','オックスフォード大学','',scr(0,-.56),.5,{end:b-.1});tag('b','ベル','',scr(-.5,-.2),b,{sc:1.1});tag('b2','ベル','',scr(.5,-.2),b+.2,{sc:1.1});tag('c','金属の球','y',scr(0,-.56),c,{sc:1.1,end:d-.1});tag('d','電池','y',scr(-.52,.12),d,{sc:1.2});tag('d2','電池','y',scr(.52,.12),d+.2,{sc:1.2})}
 if(id==='edo'){const b=cue(s,'日本は');E1.g.visible=u>b-.3;E1.g.position.x=lerp(-2.4,-.95,eout((u-b+.3)/.6));E1.pose(0,.9+.1*Math.sin(t*3),.5);E1.pose(1,.3,.6);E1.head.rotation.z=.06*Math.sin(t*3);tag('b','江戸時代','y',scr(-.45,-.56),b,{sc:1.2})}
 if(id==='predict'){const b=cue(s,'普通なら');bars.forEach((o,i)=>{const at=.5+(4-i)*.42;o.visible=u<at});tag('a','使えば なくなる','',scr(0,-.56),.5,{sc:1.2,end:b-.1});tag('b','とっくに停止？','y',scr(0,-.56),b,{sc:1.2});pb.rotation.y=0}
 if(id==='result'){const b=cue(s,'動き続け'),c=cue(s,'打った');E1.g.position.x=-.95;E1.pose(0,.9,.5);E1.pose(1,.3,.6);E2.g.visible=u>b-.5;E2.g.position.x=lerp(2.4,.95,eout((u-b+.5)/.6));E2.pose(0,1.0,1.3);E2.pose(1,.3,.5);
  tag('a','1840年','',scr(-.5,-.56),.3,{sc:1.05,end:c});tag('b','今','y',scr(.5,-.56),b,{sc:1.25,end:c});const n=Math.round(100*eio((u-c-.1)/1.6));if(u>c)L['n'+n]=['約'+n+'億回','y',scr(0,-.56),1,0,1.5]}
 if(id==='why'){ch.forEach((o,i)=>{const k=pen.rotation.z;o.visible=true;const sd=Math.sin(t*Math.PI*2)>0?1:-1;const x=ball.position.y*-Math.sin(k);o.position.set(x+.1*Math.cos(t*5+i*2.1),.52+.1*Math.sin(t*5+i*2.1),.06)});tag('a','運ぶのは、ほんの少しの電気','y',scr(0,-.56),1.0,{sc:1.1})}
 if(id==='mystery'){const b=cue(s,'何で'),c=cue(s,'開けて'),d=cue(s,'長い');const f=.5+.5*Math.sin(t*5);tag('q1','？','y',scr(-.36,.16),b,{sc:1.7+.15*f});tag('q2','？','y',scr(.34,.16),b+.2,{sc:1.7+.15*f,end:c+.1});pop(nx,(u-c-.2)/.35);tag('c','開けられない','red',scr(0,-.56),c+.2,{sc:1.2})}
 if(g){B.gauge.visible=id==='goiku';B.goiku(id==='goiku'?u:6,L,s);if(id!=='goiku'){delete L.g;delete L.i}}
 return L}
return {SHOTS,update}
}
