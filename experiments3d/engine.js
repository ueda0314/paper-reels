import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const EP=new URLSearchParams(location.search).get('ep');
const W=1080,H=1920;
const TIMED=await (await fetch(`eps/${EP}/out/timed.json`)).json();
const SC=TIMED.scenes,TOTAL=TIMED.total,CIT=TIMED.citation;
const CREDIT=TIMED.credit??`VOICEVOX:${TIMED.voice}`;  // Google の声のときは空（クレジット不要）

const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=0.55;
const camera=new THREE.PerspectiveCamera(32,W/H,0.05,100);

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const eio=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const eout=x=>1-Math.pow(1-clamp(x),3);
const back=x=>{x=clamp(x);const c1=2.2,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const lerp=(a,b,t)=>a+(b-a)*t;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:0},o));
function mesh(g,m,p,parent){const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;if(p)o.position.copy(p);(parent||scene).add(o);return o}
function rbox(w,h,d,r,m,p,parent){return mesh(new RoundedBoxGeometry(w,h,d,4,r),m,p,parent)}
function limb(a,b,r,m,parent){const d=b.clone().sub(a);const L=d.length();const o=mesh(new THREE.CapsuleGeometry(r,Math.max(L,0.01),8,16),m,a.clone().add(b).multiplyScalar(.5),parent);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
const wpos=o=>o.getWorldPosition(new THREE.Vector3());
const flex=u=>Math.max(0,Math.sin(Math.PI*clamp(u/0.45)));

// simple mannequin facing -x (local). opts: shirt,pants,skin,hair,seated,scale
function person(o={}){
 const g=new THREE.Group();(o.parent||scene).add(g);
 const shirt=mat(o.shirt??0x2a9d8f),pants=mat(o.pants??0x3d405b),skin=mat(o.skin??0xffdcbf,{roughness:.6}),shoe=mat(0x2b2d42);
 const P={g};
 if(o.seated!==false){
  mesh(new THREE.CapsuleGeometry(0.3,0.42,8,20),shirt,V(0.05,1.12,0),g);
  for(const z of [-0.15,0.15]){limb(V(0.03,0.78,z),V(-0.43,0.78,z),0.12,pants,g);limb(V(-0.45,0.78,z),V(-0.47,0.12,z),0.1,pants,g);rbox(0.26,0.09,0.14,0.04,shoe,V(-0.53,0.05,z),g)}
  P.headY=1.82;
 }else{
  mesh(new THREE.CapsuleGeometry(0.3,0.5,8,20),shirt,V(0,1.25,0),g);
  for(const z of [-0.14,0.14]){limb(V(0,0.85,z),V(0,0.12,z),0.11,pants,g);rbox(0.26,0.09,0.14,0.04,shoe,V(-0.06,0.05,z),g)}
  P.headY=1.98;
 }
 const head=new THREE.Group();head.position.set(0,P.headY,0);g.add(head);P.head=head;
 P.headM=mat(o.skin??0xffdcbf,{roughness:.6,transparent:true,opacity:1});
 mesh(new THREE.SphereGeometry(0.36,48,32),P.headM,V(0,0,0),head);
 if(o.hair!=null){const hm=mat(o.hair,{roughness:.7});const h=mesh(new THREE.SphereGeometry(0.375,48,32,0,Math.PI*2,0,Math.PI*0.42),hm,V(0.03,0.02,0),head);h.rotation.z=-0.35}
 const eyeM=mat(0x111111,{roughness:.3});
 P.eyes=[];for(const z of [-0.12,0.12]){const e=mesh(new THREE.SphereGeometry(0.04,16,12),eyeM,V(-0.335,0.03,z),head);e.scale.set(.6,1.2,1);P.eyes.push(e)}
 const cheekM=mat(0xff9e9e,{transparent:true,opacity:.7});
 for(const z of [-0.2,0.2]){const e=mesh(new THREE.SphereGeometry(0.045,16,12),cheekM,V(-0.3,-0.08,z),head);e.scale.set(.4,.6,1)}
 if(o.glasses){const gm=mat(0x222222);for(const z of [-0.12,0.12]){const r=mesh(new THREE.TorusGeometry(0.07,0.012,8,24),gm,V(-0.345,0.03,z),head);r.rotation.y=Math.PI/2}}
 // arms: shoulder->elbow->wrist ; arms as groups so they can be posed
 const sy=P.headY-0.44;
 P.arms=[];for(const side of [1,-1]){const a=new THREE.Group();a.position.set(0.02,sy,0.33*side);g.add(a);
  limb(V(0,0,0),V(0,-0.48,0),0.085,shirt,a);const fore=new THREE.Group();fore.position.set(0,-0.48,0);a.add(fore);
  limb(V(0,0,0),V(0,-0.42,0),0.075,shirt,fore);const hand=new THREE.Group();hand.position.set(0,-0.42,0);fore.add(hand);
  rbox(0.14,0.2,0.15,0.04,skin,V(0,-0.08,0),hand);P.arms.push({a,fore,hand})}
 // pose(arm, shoulderZ, elbowZ): rotation about z (positive swings toward -x / forward)
 P.pose=(i,sz,ez,sx=0)=>{const A=P.arms[i];A.a.rotation.set(sx,0,-sz);A.fore.rotation.set(0,0,-ez)};
 P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);
 if(o.pos)g.position.copy(o.pos);if(o.rotY!=null)g.rotation.y=o.rotY;
 return P;
}

const hemi=new THREE.HemisphereLight(0xffffff,0xd8c8b0,0.8);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(2.5,6,5);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:24});sun.shadow.radius=6;sun.shadow.bias=-0.0005;scene.add(sun);
const rim=new THREE.PointLight(0x7aa2ff,0,8);rim.position.set(1.6,2.6,-1.4);scene.add(rim);
const floorMat=mat(0xf4ead8,{roughness:.9});
const floor=mesh(new THREE.CircleGeometry(30,64),floorMat);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
scene.fog=new THREE.Fog(0xf4ead8,9,24);

const K={THREE,scene,camera,renderer,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,mergeVertices,person,sun,rim,hemi};
const mod=await import(`./eps/${EP}/scene.js`);
const EPI=await mod.default(K);
if(EPI.init)EPI.init(SC);  // 動画全体の時刻が要る場面（例: 最初から最後まで変わる色）に台本の時刻を渡す
const SHOTS=EPI.SHOTS;

// overlay
const $=id=>document.getElementById(id);
if(TIMED.follow)$('follow').textContent=TIMED.follow;
const headEl=$('head'),capEl=$('cap'),labsEl=$('labs'),cardEl=$('card'),followEl=$('follow');
if(TIMED.follow)followEl.textContent=TIMED.follow;
// 出典を読まないとき: 締めの場面の下に参考文献として小さく出す
const refsEl=document.createElement('div');refsEl.style.cssText='position:absolute;left:70px;right:70px;top:1480px;background:rgba(255,255,255,.92);border-radius:20px;padding:22px 30px;font-size:24px;line-height:1.45;color:#333;opacity:0';
if(TIMED.refs){refsEl.innerHTML=`<b>参考文献</b><br>${CIT.text}<div style="color:#c1121f;font-weight:700;margin-top:8px">${CIT.note||''}</div><div style="color:#777;margin-top:6px">${CREDIT?`音声：${CREDIT}`:''}</div>`;$('ov').appendChild(refsEl)}
// ブランドの場面: 白い画面に一言 → ロゴ
const brandEl=document.createElement('div');brandEl.style.cssText='position:absolute;inset:0;background:#fff;opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:50px';
const BR=SC.find(s=>s.id==='brand');
if(BR){brandEl.innerHTML=`<div id="brt" style="font-size:78px;font-weight:900;color:#111">${BR.text||''}</div><img id="brl" src="${BR.logo}" style="width:820px">`;$('ov').appendChild(brandEl)}
if(TIMED.tag)$('tag').innerHTML=`<span style="background:rgba(17,17,17,.75);color:#fff;padding:4px 22px 8px;border-radius:12px">${TIMED.tag}</span>`;
cardEl.innerHTML=`<div class="ch">出典</div>${CIT.text}<div class="warn">${CIT.note||''}</div>${CREDIT?`<div class="small">音声：${CREDIT}</div>`:''}`;
function fitPx(s,base,w=940){let u=0;for(const ch of s)u+=ch.charCodeAt(0)>255?1:0.56;return Math.min(base,Math.floor(w/(u+0.6)))}
let curHead=-1;
function setHead(i){if(curHead===i)return;curHead=i;const s=SC[i];headEl.innerHTML=(s.head||[]).map((l,j)=>`<span class="ln${j===s.hl?' hl':''}" style="font-size:${fitPx(l,j===s.hl?104:84)}px">${l}</span>`).join('')}
function chunks(text,maxc=17){const parts=text.split(/(?<=[、。？！])/).filter(Boolean);const out=[];let cur='';for(const p of parts){if(cur&&cur.length+p.length>maxc){out.push(cur);cur=p}else cur+=p}if(cur)out.push(cur);return out}
// 文節区切り: budoux の文節(segs)を5文字以上のまとまりにして空白で区切り、1行14文字までで改ページ。句読点の後は必ず区切る
const GAP='\u2002';
function segChunks(segs,maxc=14){const sg=[];for(const p of segs){if(sg.length&&/^(いう|いった|ような)/.test(p))sg[sg.length-1]+=p;else sg.push(p)}
 const groups=[];let cur='',q=0;for(const p of sg){cur+=p;for(const ch of p){if(ch==='「')q++;if(ch==='」')q--}if(q<=0&&(cur.length>=5||/[、。？！]$/.test(cur))){groups.push(cur);cur='';q=0}}if(cur){if(groups.length&&cur.length<3)groups[groups.length-1]+=cur;else groups.push(cur)}
 const out=[];let line=[];let n=0;const flush=()=>{if(line.length)out.push(line);line=[];n=0};
 for(const g of groups){if(n&&n+g.length>maxc)flush();line.push(g);n+=g.length;if(/[。？！]$/.test(g))flush()}flush();
 return out.map(l=>l.map(g=>g.replace(/、$/,'').replace(/、/g,GAP)).join(GAP).replace(/[。]$/,''))}
// capStyle:"pop" … 短いまとまりを1つずつ、大きく弾ませて出す（「この町では」型）。句読点の間（ま）も時間に数える
const POP=TIMED.capStyle==='pop';if(POP)document.body.classList.add('pop');
const popChunks=segs=>{const out=[];let cur='';for(const p of segs){if(cur&&(cur+p).replace(/[、。]/g,'').length>8){out.push(cur);cur=p}else cur+=p;if(/[、。？！]$/.test(cur)){out.push(cur);cur=''}}if(cur)out.push(cur);return out};
const CAPS=[];for(const s of SC){if(s.id==='cite'||s.id==='brand')continue;
 if(s.lines){for(const l of s.lines)if((s.capWho||[]).includes(l.who))CAPS.push({t0:s.start+l.at,t1:s.start+l.at+l.dur,txt:l.text.replace(/。$/,''),pop:POP});continue} // 会話の場面: capWho の人のせりふだけ字幕にする
 if(POP&&s.segs){const cs=popChunks(s.segs),w=c=>c.length+(/。$/.test(c)?2:/、$/.test(c)?1:0);const tot=cs.reduce((a,c)=>a+w(c),0);const at=s.capAt&&s.capAt.length===cs.length?s.capAt:null;let t=s.start;cs.forEach((c,k)=>{if(at)t=s.start+at[k];const d=at?(at[k+1]??0)-at[k]:s.dur*w(c)/tot;CAPS.push({t0:t,t1:k===cs.length-1?s.start+s.len:t+d,txt:c.replace(/[、。]+$/,''),pop:true});t+=d});continue}
 const cs=s.segs?segChunks(s.segs):chunks(s.say);const tot=cs.reduce((a,c)=>a+c.length,0);let t=s.start;cs.forEach((c,k)=>{const d=s.dur*c.length/tot;CAPS.push({t0:t,t1:k===cs.length-1?s.start+s.len:t+d,txt:c.replace(/[、。]$/,'')});t+=d})}
const labPool={};
function lab_(key,txt,cls,world,op,dy=0,scale=1,bub=false){let el=labPool[key];if(!el){el=document.createElement('div');el.className=bub?'bub':'lab '+cls;el.textContent=txt;labsEl.appendChild(el);labPool[key]=el}
 if(op<=0.001){el.style.opacity=0;return}const p=world.clone().project(camera);el.style.left=((p.x+1)/2*W)+'px';el.style.top=((1-p.y)/2*H+dy)+'px';el.style.opacity=op;el.style.transform=`translate(-50%,${bub?'-100%':'-50%'}) scale(${scale})`}
const BG={dark:new THREE.Color(0x151a3d),cream:new THREE.Color(0xf4ead8),mint:new THREE.Color(0xdff3ec),lav:new THREE.Color(0xe7e2f7),rose:new THREE.Color(0xf8e1e1),sky:new THREE.Color(0xdde9f7),gray:new THREE.Color(0xe4e4e4),...(EPI.BG||{})};
function sceneAt(t){let i=0;for(let k=0;k<SC.length;k++)if(t>=SC[k].start)i=k;return i}
const shotOf=i=>{for(let k=i;k>=0;k--)if(SHOTS[SC[k].id])return [SHOTS[SC[k].id],k===i];return [Object.values(SHOTS)[0],false]};

window.renderAt=function(t){
 const i=sceneAt(t),s=SC[i],u=t-s.start,p=u/s.len,id=s.id;
 let [sh,own]=shotOf(i);let k=eio(p);
 if(!own){// hold previous shot's end, drifting slowly
  camera.position.copy(sh[2]).multiplyScalar(1+0.03*p);camera.lookAt(sh[3]);camera.fov=sh[5]}
 else{camera.position.lerpVectors(sh[0],sh[2],k);camera.fov=sh[5];camera.lookAt(new THREE.Vector3().lerpVectors(sh[1],sh[3],k))}
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const prev=i>0?shotOf(i-1)[0][4]:sh[4];const bc=BG[prev].clone().lerp(BG[sh[4]],eout(u/0.35));
 scene.background=bc;scene.fog.color.copy(bc);floorMat.color.copy(bc).multiplyScalar(0.96);
 const dark=sh[4]==='dark';
 hemi.intensity=dark?0.35:0.8;sun.intensity=dark?0.9:2.2;rim.intensity=dark?6:0;scene.environmentIntensity=dark?0.25:0.55;
 const L=EPI.update(id,u,t,s)||{};
 if(TIMED.refs)refsEl.style.opacity=id==='outro'?clamp((u-0.3)/0.4):0;
 if(BR){brandEl.style.opacity=id==='brand'?clamp(u/0.35):0;if(id==='brand'){const tl=document.getElementById('brl'),tt=document.getElementById('brt');const d=BR.hlAt||1.2;
  tt.style.opacity=clamp((u-0.2)/0.3);tl.style.opacity=clamp((u-d)/0.3);tl.style.transform=`scale(${0.85+0.15*eout((u-d)/0.5)})`}}
 if(id==='brand'){headEl.innerHTML='';curHead=-1;cardEl.style.opacity=0;followEl.style.opacity=0}
 else if(id==='cite'){headEl.innerHTML='';curHead=-1;cardEl.style.opacity=eout(u/0.4);cardEl.style.transform=`translateY(${(1-eout(u/0.5))*300}px)`;renderer.domElement.style.filter=`blur(${8*eout(u/0.5)}px)`;followEl.style.opacity=0}
 else if(id==='outro'){setHead(i);const fc=i>0&&SC[i-1].id==='cite';cardEl.style.opacity=fc?1-eout(u/0.3):0;cardEl.style.transform=`translateY(${-eout(u/0.3)*200}px)`;renderer.domElement.style.filter=fc?`blur(${8*(1-eout(u/0.5))}px)`:'none';
  [...headEl.children].forEach((el,j)=>{const q=back((u-0.15-0.12*j)/0.35);el.style.transform=`scale(${Math.max(0,q)})`;el.style.opacity=clamp((u-0.15-0.12*j)/0.12)});
  const f=back((u-1.2)/0.4);followEl.style.opacity=clamp((u-1.2)/0.15);followEl.style.transform=`translateX(-50%) scale(${Math.max(0,f)*(1+0.04*Math.sin(t*6))})`}
 else{cardEl.style.opacity=0;followEl.style.opacity=0;renderer.domElement.style.filter='none';setHead(i);
  // hlAt: 答えを含む強調行を、ナレーションが言うまで出さない（秒、場面の頭から）
  [...headEl.children].forEach((el,j)=>{const d=(j===s.hl&&s.hlAt)?s.hlAt:0.05+0.12*j;const q=i===0?1:back((u-d)/0.35);el.style.transform=`scale(${Math.max(0,q)})`;el.style.opacity=i===0?1:clamp((u-d)/0.12)})}
 const c=CAPS.find(c=>t>=c.t0&&t<c.t1);capEl.textContent=c?c.txt:'';if(POP)capEl.style.transform=c&&c.pop?`scale(${0.7+0.3*back((t-c.t0)/0.16)})`:'none';
 for(const key in labPool){if(!(key.startsWith(id+'_')&&key.slice(id.length+1) in L))labPool[key].style.opacity=0}
 for(const kk in L){const [txt,cls,w,op,dy,sc,bub]=L[kk];lab_(id+'_'+kk,txt,cls,w,op,dy,Math.max(0,sc),bub)}
 renderer.render(scene,camera);
};
window.TOTAL=TOTAL;
await document.fonts.load('900 40px JP');
window.renderAt(0);window.READY=true;
