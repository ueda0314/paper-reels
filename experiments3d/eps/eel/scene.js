// デンキウナギは生きた電池
import kit from '../../battery_kit.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const B=kit(K);const {group,metal,glass,cyl,glow,cue,scr,pop,plate}=B;
// デンキウナギ（頭が -x）。clear=体を透かす
const N=54;function eel(parent,clear){const g=group(parent);const M=clear?new THREE.MeshStandardMaterial({color:0x8fa7a0,transparent:true,opacity:.2,roughness:.2,depthWrite:false}):mat(0x5a5f4c,{roughness:.35});const O=mat(0xd98236,{roughness:.4});
 const NR=20;const geo=new THREE.BufferGeometry();const pos=new Float32Array((N+1)*NR*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));const ix=[];for(let i=0;i<N;i++)for(let j=0;j<NR;j++){const a=i*NR+j,b=i*NR+(j+1)%NR,c=a+NR,d=b+NR;ix.push(a,b,c,b,d,c)}geo.setIndex(ix);const body=mesh(geo,M,null,g);M.side=THREE.DoubleSide;body.frustumCulled=false;if(clear)body.castShadow=false;
 const fg=new THREE.BufferGeometry();const fp=new Float32Array((N+1)*2*3);fg.setAttribute('position',new THREE.BufferAttribute(fp,3));const fi=[];for(let i=0;i<N;i++)fi.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);fg.setIndex(fi);const fin=mesh(fg,new THREE.MeshStandardMaterial({color:clear?0x8fa7a0:0x474b3b,side:THREE.DoubleSide,transparent:true,opacity:clear?.25:.95}),null,g);fin.frustumCulled=false;fin.castShadow=false;
 const head=group(g);const hm=clear?M:mat(0x5a5f4c,{roughness:.35});const h=mesh(new THREE.SphereGeometry(.2,40,28),hm,V(-.06,0,0),head);h.scale.set(1.35,.8,1);const chin=mesh(new THREE.SphereGeometry(.17,32,24),clear?M:O,V(-.08,-.055,0),head);chin.scale.set(1.35,.7,1);if(clear)h.castShadow=chin.castShadow=false;for(const z of [-.13,.13]){mesh(new THREE.SphereGeometry(.034,16,12),mat(0xffffff),V(-.2,.08,z),head);mesh(new THREE.SphereGeometry(.022,16,12),mat(0x111111,{roughness:.2}),V(-.222,.085,z*1.1),head)}
 const len=2.5;g.at=(f,t)=>V(-1.15+len*f,.1*Math.sin(f*7-t*3)*(.25+f),.16*Math.sin(f*6-t*3+1)*(.2+f));g.rad=f=>.19*Math.pow(1-f,.55)*(1-.25*Math.exp(-f*20))+.012;
 g.swim=t=>{for(let i=0;i<=N;i++){const f=i/N;const c=g.at(f,t),r=g.rad(f);for(let j=0;j<NR;j++){const a=j/NR*Math.PI*2;pos.set([c.x,c.y+Math.cos(a)*r*1.05,c.z+Math.sin(a)*r*.85],(i*NR+j)*3)}const w=f>.12?.11*Math.sin(Math.min(1,(f-.12)*5)*Math.PI/2)*(1-f*.5):0;fp.set([c.x,c.y-r*.95,c.z,c.x,c.y-r*.95-w,c.z+.03*Math.sin(f*40-t*9)],i*6)}geo.attributes.position.needsUpdate=true;fg.attributes.position.needsUpdate=true;geo.computeVertexNormals();fg.computeVertexNormals();head.position.copy(g.at(0,t))};return g}
const sea=group();const E=eel(sea,false),X=eel(sea,true);
// 水草・泡・川底の石
const plants=group(sea);const PL=[];for(let i=0;i<14;i++){const x=(i%2?1:-1)*(.75+((i*.37)%1)*1.0),z=-.9-((i*.61)%1)*1.2;const g=group(plants,V(x,0,z));for(let k=0;k<6;k++)limb(V(0,k*.2,0),V(0,k*.2+.2,0),.035*(1-k*.12),mat([0x2f7d4f,0x3f9b62][i%2]),g);PL.push(g)}
for(let i=0;i<12;i++){const o=mesh(new THREE.DodecahedronGeometry(.1+.09*((i*.7)%1)),mat(0x6c757d,{roughness:.9}),V(((i*.618)%1-.5)*3.2,.05,((i*.38)%1-.6)*1.8),plants)}
const bub=B.puffs(18,sea,glass(.45),.035);
const zaps=[0,1,2,3,4].map(i=>B.bolt(.16,sea));const zl=new THREE.PointLight(0xffd400,0,5);sea.add(zl);
// コンセントと棒グラフ
const cmp=group();const wall=rbox(.34,.46,.05,.03,mat(0xffffff),V(-.62,1.18,.1),cmp);for(const y of [1.28,1.08])for(const x of [-.045,.045])rbox(.016,.09,.02,.004,mat(0x111111),V(-.62+x,y,.13),cmp);
const bA=rbox(.42,1,.42,.02,mat(0xffffff),V(-.62,0,0),cmp),bB=rbox(.42,1,.42,.02,glow(0xffd400,.35),V(.5,0,0),cmp);
// 予想: 大きな発電機
const gen=group(sea);rbox(.44,.22,.24,.03,metal(0xc1121f,.35),V(0,0,0),gen);const gw=cyl(.1,.06,metal(0xdfe3e8),V(-.05,0,.14),gen);gw.rotation.x=Math.PI/2;const gs=rbox(.17,.03,.07,.01,mat(0x111111),V(-.05,0,.15),gen);
// 細胞の列
const ND=46;const discs=[...Array(ND)].map((_,i)=>{const d=cyl(1,.018,new THREE.MeshStandardMaterial({color:i%2?0xffc93c:0xff9f1c,emissive:0xffb000,emissiveIntensity:.35,roughness:.4}),null,sea);d.rotation.z=Math.PI/2;d.castShadow=false;return d});
// 乾電池を縦につなぐ
const ser=group();const SB=[0,1,2,3].map(i=>B.battery(.2,.52,ser,V(0,.12+i*.53,0),{label:'1.5V'}));cyl(.42,.12,mat(0xffffff),V(0,.06,0),ser);
// ボルタの電池
const vol=group();const VP=B.pile(8,.25,vol,V(0,0,0));
// 電気自動車
const evs=group();const cr=B.car(evs,V(0,0,0),{clear:true});cr.scale.setScalar(.86);const pk=group(evs,V(0,.36,0));const CL=[];for(let i=0;i<14;i++)for(let j=0;j<5;j++){const c=rbox(.105,.16,.13,.015,new THREE.MeshStandardMaterial({color:0x2a9d8f,emissive:0x23d5ab,emissiveIntensity:.2,roughness:.4}),V(-.83+i*.128,.02,-.32+j*.16),pk);CL.push([c,i])}
const eye=group(evs,V(0,1.75,.2));mesh(new THREE.TorusGeometry(.24,.035,16,48),mat(0x15171f),null,eye);const len=mesh(new THREE.CircleGeometry(.23,40),glass(.35),V(0,0,0),eye);len.castShadow=false;limb(V(.18,-.18,0),V(.42,-.42,0),.04,mat(0x15171f),eye);
const WATER={river:new THREE.Color(0x0f3b45),river2:new THREE.Color(0x1a5563)};
const SHOTS={
 hook:[V(-1.8,2.0,7.6),V(0,1.25,0),V(-1.0,1.7,6.9),V(.02,1.25,0),'river',38],
 intro:[V(-.9,2.3,7.9),V(-.02,1.2,0),V(-.5,2.1,7.4),V(-.02,1.2,0),'river2',38],
 predict:[V(-1.0,1.9,7.0),V(.05,1.25,0),V(-.6,1.8,6.7),V(.05,1.25,0),'river2',38],
 result:[V(-1.0,2.0,6.9),V(.05,1.25,0),V(-.8,1.8,6.1),V(0,1.25,0),'river2',38],
 why:[V(-.9,2.0,8.8),V(0,1.12,0),V(-.4,1.9,8.3),V(0,1.12,0),'cream',38],
 volta:[V(-.6,2.1,8.0),V(0,1.25,0),V(-.3,2.0,7.5),V(0,1.25,0),'river2',38],
 ev:[V(-1.6,2.4,8.6),V(0,1.05,0),V(-1.1,2.2,8.0),V(0,1.05,0),'sky',38],
 goiku:B.GOIKU_SHOT,cite:B.GOIKU_SHOT,
};
function update(id,u,t,s){const L={};const tag=B.tagger(L,u);const g=['goiku','cite','outro'].includes(id);const wet=['hook','intro','predict','result','volta'].includes(id);
 B.GOIKU.visible=g;sea.visible=wet;cmp.visible=id==='intro';ser.visible=id==='why';vol.visible=id==='volta';evs.visible=id==='ev';E.visible=['hook','intro','volta'].includes(id);X.visible=['predict','result'].includes(id);gen.visible=id==='predict';discs.forEach(d=>d.visible=false);zaps.forEach(z=>z.visible=false);zl.intensity=0;
 E.position.set(.06,1.3,0);E.scale.setScalar(.88);X.position.set(.04,1.28,0);X.scale.setScalar(.92);if(wet){E.swim(t);X.swim(t*.6);PL.forEach((p,i)=>{p.rotation.z=.12*Math.sin(t*1.3+i)});bub.forEach((o,i)=>{const k=(t*.16+i*.7391+.137*i*i)%1;o.position.set(((i*.618)%1-.5)*2.6+.05*Math.sin(t*3+i),k*2.9,((i*.37)%1-.5)*1.4-.2)})}
 const zap=(at,end=99)=>{if(u<at||u>end)return;const k=(u-at)%1.1;const on=k<.6;zl.intensity=on?9*(.6+.4*Math.sin(t*50)):0;zl.position.copy(E.position).add(V(-.4,.3,.6));zaps.forEach((z,i)=>{z.visible=on;const a=[2.5,1.7,3.7,.9,4.5][i];const c=E.position;z.position.set(c.x+(-.55+Math.cos(a)*.62)*E.scale.x,c.y+Math.sin(a)*.42*E.scale.x,.35);z.scale.setScalar(back(k/.15)*(1+.15*Math.sin(t*40+i))*E.scale.x);z.rotation.z=.25*Math.sin(t*30+i*2)})};
 if(id==='hook'){zap(.25);tag('a','デンキウナギ','',scr(0,-.56),1.4,{sc:1.25})}
 if(id==='intro'){const a=cue(s,'860'),b=cue(s,'日本の'),r=cue(s,'2019');const m=eio((u-r+.2)/.8);E.position.set(lerp(0,.1,m),lerp(1.3,.5,m),lerp(0,.95,m));E.scale.setScalar(lerp(.88,.62,m));zap(a,a+1.7);cmp.visible=u>r;const H=1.2;const hb=H*eio((u-a)/.9)+.001,ha=H*100/860*eio((u-b)/.4)+.001;bB.scale.y=hb;bB.position.y=.74+hb/2;bA.scale.y=ha;bA.position.y=.74+ha/2;bB.visible=u>a;bA.visible=wall.visible=u>b;cmp.children.forEach(o=>{if(o!==bB)o.visible=u>b});
  tag('b','860ボルト','y',scr(.42,.32),a+.7,{sc:1.2});tag('a','コンセント\n100ボルト','',scr(-.5,.24),b,{sc:1.05});tag('n','1匹で記録された最高値','',scr(0,-.56),a+.9,{sc:.85})}
 if(id==='predict'){const a=cue(s,'強力な');pop(gen,(u-a+.1)/.4);const c=X.at(.2,t*.6);gen.position.copy(X.position).addScaledVector(c,.92);gen.position.x+=.05;gs.rotation.z=t*9;tag('q','発電機？','y',scr(0,-.56),a+.3,{sc:1.3})}
 if(id==='result'){const a=cue(s,'1つの'),b=cue(s,'その細胞'),c=cue(s,'何千個');discs.forEach((d,i)=>{const f=.1+i/ND*.78;const p=X.at(f,t*.6);d.position.copy(X.position).addScaledVector(p,.92);const at=i===12?a+.2:b+Math.abs(i-12)*.055;const k=back((u-at)/.3);d.visible=u>at;const r=X.rad(f)*.79;d.scale.set(r*k+.001,1,r*k+.001);d.material.emissiveIntensity=.3+.9*Math.max(0,Math.sin(i*.35-t*6))*(u>c?1:0)});
  tag('a','1つは ほんのわずか','',scr(0,-.56),a+.4,{end:b,sc:1.1});tag('c','何千個も 列に','y',scr(0,-.56),c,{sc:1.3})}
 if(id==='why'){let n=0;SB.forEach((b,i)=>{const at=.3+i*.95;const q=eout((u-at)/.35);b.visible=u>at;b.position.y=.12+i*.53+.8*(1-q);b.rotation.y=.12*Math.sin(t+i);if(u>at+.3)n=i+1});if(n)L['v'+n]=[(1.5*n).toFixed(1)+'ボルト','y',scr(.56,-.3+.14*n),1,0,1.2]}
 if(id==='volta'){const a=cue(s,'「人工'),b=cue(s,'電気を出す');E.position.set(.42,1.45,.1);E.scale.setScalar(.56);vol.position.set(-.62,.45,.0);zap(b,99);tag('v','ボルタの電池','',scr(-.5,-.56),.5,{sc:.95});tag('a','「人工の電気器官」','y',scr(-.1,.37),a,{sc:1.0});tag('b','電気の魚','',scr(.5,-.56),b,{sc:1.05})}
 if(id==='ev'){const a=cue(s,'たくさん'),b=cue(s,'見守る');cr.wh.forEach(w=>w.rotation.y=t*5);CL.forEach(([c,i])=>{const k=clamp((u-a-i*.07)/.25);c.visible=k>0;c.scale.setScalar(Math.max(.01,back(k)));const sc=.9*Math.sin((u-b)*1.7);c.material.emissiveIntensity=u>b&&Math.abs(c.position.x-sc)<.17?1.6:.25});eye.visible=u>b;eye.position.set(.9*.86*Math.sin((u-b)*1.7),.42,1.0);tag('a','たくさんの電池','y',scr(0,-.56),a,{sc:1.15,end:b});tag('b','見守る仕組み','teal',scr(0,-.56),b,{sc:1.2})}
 if(g){B.gauge.visible=id==='goiku';B.goiku(id==='goiku'?u:6,L,s,'安全に、最大限に');if(id!=='goiku'){delete L.g;delete L.i}}
 return L}
return {SHOTS,update,BG:WATER}
}
