// 横動画・長尺版：Libet et al. (1983) とその後の反論（約11分）
// 秒は台本の cues（言葉を言い始める時刻）から取る。台本を直しても映像がずれない
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person:mkPerson,mergeVertices,camera}=K;
const RED='#e63946',TEAL='#0f7a70',INK='#111',GR='#8a94a0';
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function gauss(r){return Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.283185*r())}
// ================= LAB SET
const lab=new THREE.Group();scene.add(lab);
const deskM=mat(0xf2a679),legM=mat(0x3d405b),shirt=mat(0x2a9d8f),skin=mat(0xffdcbf,{roughness:.6}),pants=mat(0x3d405b),chairM=mat(0xe9c46a);
rbox(1.7,0.09,1.25,0.04,deskM,V(-0.15,0.8,0),lab);
for(const [x,z] of [[-0.9,-0.5],[0.6,-0.5],[-0.9,0.5],[0.6,0.5]]) rbox(0.07,0.78,0.07,0.03,legM,V(x,0.39,z),lab);
// chair
rbox(0.62,0.09,0.62,0.04,chairM,V(1.12,0.66,0),lab);
rbox(0.09,0.8,0.62,0.04,chairM,V(1.45,1.08,0),lab);
for(const [x,z] of [[0.86,-0.26],[1.38,-0.26],[0.86,0.26],[1.38,0.26]]) rbox(0.05,0.62,0.05,0.02,legM,V(x,0.31,z),lab);
// person
const person=new THREE.Group();lab.add(person);
mesh(new THREE.CapsuleGeometry(0.3,0.42,8,20),shirt,V(1.1,1.12,0),person);
for(const z of [-0.15,0.15]){limb(V(1.08,0.78,z),V(0.62,0.78,z),0.12,pants,person);limb(V(0.6,0.78,z),V(0.58,0.12,z),0.1,pants,person);rbox(0.26,0.09,0.14,0.04,legM,V(0.52,0.05,z),person)}
const headG=new THREE.Group();headG.position.set(1.05,1.82,0);person.add(headG);
const headM=mat(0xffdcbf,{roughness:.6,transparent:true,opacity:1});
const headMesh=mesh(new THREE.SphereGeometry(0.36,48,32),headM,V(0,0,0),headG);
const eyeM=mat(0x111111,{roughness:.3});
for(const z of [-0.12,0.12]){const e=mesh(new THREE.SphereGeometry(0.04,16,12),eyeM,V(-0.335,0.03,z),headG);e.scale.set(.6,1.2,1)}
const cheekM=mat(0xff9e9e,{transparent:true,opacity:.7});
for(const z of [-0.2,0.2]){const e=mesh(new THREE.SphereGeometry(0.045,16,12),cheekM,V(-0.3,-0.08,z),headG);e.scale.set(.4,.6,1)}
// brain
let bg=new THREE.IcosahedronGeometry(0.25,6);bg.deleteAttribute('normal');bg.deleteAttribute('uv');bg=mergeVertices(bg);{const p=bg.attributes.position;const v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();let r=0.25*(1+0.07*Math.sin(n.x*17+n.y*5)*Math.sin(n.y*15+n.z*3)*Math.sin(n.z*16+n.x*2));v.copy(n).multiplyScalar(r);v.x*=1.22;v.y*=0.9;if(Math.abs(v.z)<0.03)v.z*=0.3;p.setXYZ(i,v.x,v.y,v.z)}bg.computeVertexNormals()}
const brainM=new THREE.MeshStandardMaterial({color:0xf7a1b5,roughness:.45,emissive:0xff6a3d,emissiveIntensity:0});
const brain=mesh(bg,brainM,V(0,0.06,0),headG);brain.visible=false;
const brainLight=new THREE.PointLight(0xff8a4d,0,2.5);headG.add(brainLight);
// electrodes
const elecM=new THREE.MeshStandardMaterial({color:0xd4a017,metalness:.6,roughness:.3,emissive:0x29ffd0,emissiveIntensity:0});
const elecs=[];for(const [th,ph] of [[0,0],[0.5,0],[0.5,Math.PI/2],[0.5,Math.PI],[0.5,-Math.PI/2],[0.9,Math.PI/4],[0.9,3*Math.PI/4],[0.9,-Math.PI/4],[0.9,-3*Math.PI/4]]){
 const n=V(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph));elecs.push(mesh(new THREE.SphereGeometry(0.042,16,12),elecM,n.multiplyScalar(0.365),headG))}
const wireM=mat(0x264653,{roughness:.4});const wires=[];
for(const k of [0,2,4]){const a=elecs[k].position.clone().add(headG.position);const c=new THREE.CatmullRomCurve3([a,a.clone().add(V(0.25,0.25,0)),V(1.75,1.9,a.z*0.6),V(1.85,0.9,0.25)]);wires.push(mesh(new THREE.TubeGeometry(c,40,0.012,6),wireM,null,person))}
rbox(0.3,0.22,0.3,0.05,legM,V(1.85,0.11+0.0,0.25),lab);// amplifier box on floor
// right arm (camera side, +z) with flexing hand
const sh=V(1.08,1.38,0.33),el=V(0.62,0.92,0.35),wr=V(0.12,0.9,0.33);
limb(sh,el,0.085,shirt,person);limb(el,wr,0.075,shirt,person);
const hand=new THREE.Group();hand.position.copy(wr);person.add(hand);
rbox(0.2,0.07,0.15,0.03,skin,V(-0.1,0,0),hand);
const shL=V(1.08,1.38,-0.33),elL=V(0.66,0.92,-0.35),wrL=V(0.2,0.9,-0.3);limb(shL,elL,0.085,shirt,person);limb(elL,wrL,0.075,shirt,person);rbox(0.2,0.07,0.15,0.03,skin,V(0.1,0.9,-0.3),person);
// clock monitor
const monM=mat(0x2b2d42,{roughness:.35});
rbox(0.14,0.06,0.4,0.03,monM,V(-0.62,0.87,0),lab);rbox(0.05,0.32,0.05,0.02,monM,V(-0.66,1.02,0),lab);
rbox(0.1,0.92,0.92,0.06,monM,V(-0.64,1.5,0),lab);
const dial=new THREE.Group();dial.position.set(-0.585,1.5,0);dial.rotation.y=Math.PI/2;lab.add(dial);
const screenM=new THREE.MeshStandardMaterial({color:0x0e1f1b,roughness:.25,metalness:.1,emissive:0x0b2a22,emissiveIntensity:.6});
const scr=new THREE.Mesh(new THREE.CircleGeometry(0.4,64),screenM);dial.add(scr);
const tickM=new THREE.MeshBasicMaterial({color:0x9fe8d0});
for(let i=0;i<60;i++){const a=i/60*Math.PI*2;const big=i%5==0;const t=new THREE.Mesh(new THREE.PlaneGeometry(big?0.014:0.007,big?0.06:0.03),tickM);t.position.set(Math.sin(a)*(big?0.345:0.36),Math.cos(a)*(big?0.345:0.36),0.002);t.rotation.z=-a;dial.add(t)}
const dotM=new THREE.MeshBasicMaterial({color:0xfff27a});
const dot=new THREE.Mesh(new THREE.SphereGeometry(0.03,16,12),dotM);dial.add(dot);
const dotGlow=new THREE.Mesh(new THREE.CircleGeometry(0.07,32),new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:.35,depthWrite:false}));dial.add(dotGlow);
const trail=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(0.025*(1-i/16),20),new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:.5*(1-i/14),depthWrite:false}));dial.add(m);trail.push(m)}
const ghost=new THREE.Mesh(new THREE.RingGeometry(0.045,0.065,32),new THREE.MeshBasicMaterial({color:0xff4d6d,transparent:true,opacity:0}));dial.add(ghost);
const dotLight=new THREE.PointLight(0xfff27a,0.6,1.2);dial.add(dotLight);
const R=0.29,PER=2.56;
// EEG panel3
const panel3=new THREE.Group();panel3.position.set(-2.05,1.75,-0.4);panel3.rotation.y=0.12;panel3.scale.setScalar(1.15);lab.add(panel3);
rbox(1.7,0.95,0.06,0.05,mat(0xffffff,{roughness:.4}),V(0,0,-0.04),panel3);
const gx=t=>lerp(-0.75,0.75,(t+1.2)/1.4);
function rp(t){const n=0.018*(Math.sin(t*61)+0.6*Math.sin(t*97+1)+0.4*Math.sin(t*151+2));let y=-0.28+n;if(t>-0.55)y+=0.55*Math.pow(Math.min(1,(t+0.55)/0.55),1.5);return y}
const pts=[];for(let i=0;i<=280;i++){const t=-1.2+1.4*i/280;pts.push(V(gx(t),rp(t),0.01))}
const curve=new THREE.CatmullRomCurve3(pts);
const lineG=new THREE.TubeGeometry(curve,560,0.012,6);const lineM=new THREE.MeshBasicMaterial({color:0x0f7a70});
const line=new THREE.Mesh(lineG,lineM);panel3.add(line);
const baseL=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.006),new THREE.MeshBasicMaterial({color:0xcccccc}));baseL.position.set(0,-0.28,0.005);panel3.add(baseL);
function vbar(t,c){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.012,0.8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0}));m.position.set(gx(t),0,0.008);panel3.add(m);return m}
const vW=vbar(-0.2,0xe63946),vM=vbar(0,0x111111),vRP=vbar(-0.55,0x0f7a70);


const monitor=[];lab.traverse(o=>{if(o.isMesh&&o.material===monM)monitor.push(o)});
// 手の甲の刺激・机のボタン
const zap=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.012,8,40),new THREE.MeshBasicMaterial({color:0xffb703,transparent:true,opacity:0}));zap.rotation.x=-Math.PI/2;zap.position.set(0.02,0.96,0.33);lab.add(zap);
const btn=new THREE.Group();btn.position.set(-0.08,0.85,0.33);lab.add(btn);
mesh(new THREE.CylinderGeometry(0.13,0.14,0.04,32),legM,V(0,0.01,0),btn);const btnCap=mesh(new THREE.CylinderGeometry(0.09,0.09,0.06,32),mat(0xe63946),V(0,0.05,0),btn);
// 研究者・テープレコーダー
const sci=[mkPerson({parent:lab,seated:false,shirt:0xf8f9fa,pants:0x495057,hair:0x5c4033,glasses:true,pos:V(-0.25,0,-1.25),rotY:Math.PI*0.62}),
 mkPerson({parent:lab,seated:false,shirt:0xf8f9fa,pants:0x343a40,hair:0x2b2118,pos:V(0.75,0,-1.3),rotY:Math.PI*0.45})];
const tape=new THREE.Group();tape.position.set(-1.75,0,-0.9);tape.rotation.y=0.5;lab.add(tape);
rbox(1.1,1.7,0.5,0.06,mat(0x6c757d,{metalness:.3,roughness:.4}),V(0,0.85,0),tape);
const reels=[-0.25,0.25].map(x=>{const g=new THREE.Group();g.position.set(x,1.3,0.28);tape.add(g);const d=mesh(new THREE.CylinderGeometry(0.21,0.21,0.04,40),mat(0x3b2a20),null,g);d.rotation.x=Math.PI/2;for(let k=0;k<3;k++){const h=mesh(new THREE.CylinderGeometry(0.055,0.055,0.05,20),mat(0xf1f3f5),V(Math.cos(k*2.094)*0.11,Math.sin(k*2.094)*0.11,0.005),g);h.rotation.x=Math.PI/2}return g});
rbox(0.8,0.25,0.03,0.02,mat(0xdee2e6),V(0,0.7,0.25),tape);

// ================= 時間の並び（柱）
const tl=new THREE.Group();scene.add(tl);
const SX=8,tx=t=>t*SX+2.2;
const base=rbox(6.2,0.12,0.7,0.06,mat(0xffffff,{roughness:.5}),V(-0.1,0.06,0),tl);
const baseL2=rbox(4.6,0.12,0.7,0.06,mat(0xffffff,{roughness:.5}),V(-5.3,0.06,0),tl);
const ticks=[];for(let i=-11;i<=0;i++)ticks.push(rbox(0.03,0.04,0.42,0.01,mat(0xbbbbbb),V(tx(i/10),0.13,0),tl));
function pillar(c){const g=new THREE.Group();g.position.set(0,0.12,0);tl.add(g);rbox(0.5,1.2,0.5,0.1,mat(c,{roughness:.45}),V(0,0.6,0),g);mesh(new THREE.SphereGeometry(0.28,32,20),mat(c,{roughness:.35}),V(0,1.38,0),g);return g}
const pR=pillar(0x2a9d8f),pW=pillar(0xe63946),pM=pillar(0x3d405b);
const brM=new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffb000,emissiveIntensity:.3});
const brk=new THREE.Group();tl.add(brk);const brBar=rbox(1,0.07,0.07,0.03,brM,V(0,0,0),brk);const brA=rbox(0.07,0.3,0.07,0.03,brM,V(-0.5,-0.12,0),brk),brB=rbox(0.07,0.3,0.07,0.03,brM,V(0.5,-0.12,0),brk);
function bracket(x0,x1,y,k){brk.visible=k>0.01;brk.position.set((x0+x1)/2,y,0);const w=Math.abs(x1-x0)*Math.max(0.01,k);brBar.scale.x=w;brA.position.x=-w/2;brB.position.x=w/2}

// ================= 波（脳の揺れ）
const sea=new THREE.Group();scene.add(sea);
const seaG=new THREE.PlaneGeometry(44,26,200,110);seaG.rotateX(-Math.PI/2);
const seaM=mesh(seaG,mat(0x3a86c8,{roughness:.25,metalness:.05}),V(0,0,-6),sea);seaM.castShadow=false;
const seaB=Float32Array.from(seaG.attributes.position.array);
rbox(2.6,0.16,1.5,0.05,mat(0xc58f5c,{roughness:.8}),V(2.5,1.0,-0.2),sea);for(const [x,z] of [[1.4,0.4],[3.6,0.4],[1.4,-0.8],[3.6,-0.8]])mesh(new THREE.CylinderGeometry(0.08,0.08,2.4,12),mat(0x8d6748),V(x,0,z),sea);
const SP=mkPerson({parent:sea,seated:false,shirt:0x2a9d8f,pants:0x3d405b,skin:0xffdcbf,pos:V(2.2,1.08,-0.2)});
const post=mesh(new THREE.CylinderGeometry(0.05,0.05,3.6,14),mat(0xf8f9fa),V(-0.6,0.7,0),sea);
const LV=0.95;
const lineBar=rbox(3.4,0.05,0.05,0.02,new THREE.MeshStandardMaterial({color:0xe63946,emissive:0xe63946,emissiveIntensity:.5}),V(-0.6,LV,0.05),sea);
const buoy=new THREE.Group();sea.add(buoy);mesh(new THREE.SphereGeometry(0.24,32,20),mat(0xffd23f,{roughness:.35}),null,buoy);const ringB=mesh(new THREE.TorusGeometry(0.24,0.05,10,40),mat(0xffffff),null,buoy);ringB.rotation.x=Math.PI/2;
const sig=t=>0.16*Math.sin(t*1.3)+0.13*Math.sin(t*2.17+1)+0.08*Math.sin(t*3.9+2);
function seaUpdate(t,peak){const p=seaG.attributes.position;const b=peak==null?0:Math.exp(-Math.pow((t-peak-0.35)/(t<peak+0.35?0.75:1.1),2));
 const yb=lerp(sig(t),1.12,b);for(let i=0;i<p.count;i++){const x=seaB[i*3],z=seaB[i*3+2];const near=Math.exp(-((x+0.6)*(x+0.6)*0.35+(z-6)*(z-6)*0.35));const w=0.16*Math.sin(x*1.1+t*1.4)+0.1*Math.sin(z*1.7-t*1.1)+0.06*Math.sin((x+z)*2.3+t*2);p.setY(i,lerp(w,yb-0.12,near))}
 p.needsUpdate=true;seaG.computeVertexNormals();buoy.position.set(-0.6,yb+0.02,0.05);buoy.rotation.z=0.2*Math.sin(t*1.7);return yb}

// ================= fMRI とボタン
const mri=new THREE.Group();scene.add(mri);
const wh=mat(0xf4f6f8,{roughness:.3});
const mt=mesh(new THREE.TorusGeometry(1.0,0.42,24,64),wh,V(0.9,1.45,0),mri);mt.rotation.y=Math.PI/2;mt.scale.z=1.7;
const mr=mesh(new THREE.TorusGeometry(0.63,0.03,10,64),new THREE.MeshStandardMaterial({color:0x4cc9f0,emissive:0x4cc9f0,emissiveIntensity:1.2}),V(0.12,1.45,0),mri);mr.rotation.y=Math.PI/2;
rbox(3.6,0.14,0.8,0.05,mat(0x8ecae6),V(-0.6,0.95,0),mri);rbox(1.4,0.9,0.6,0.08,wh,V(-1.2,0.45,0),mri);
const MP=mkPerson({parent:mri,seated:false,shirt:0x2a9d8f,pants:0x3d405b,pos:V(-1.55,1.3,0)});MP.g.rotation.z=-Math.PI/2;MP.g.rotation.y=0;MP.pose(0,0.3,0.9);MP.pose(1,0.3,0.9);
const mb=[[-0.45,0x4361ee],[0.45,0xf77f00]].map(([x,c])=>{const g=new THREE.Group();g.position.set(-2.4+x,0,1.55);mri.add(g);rbox(0.7,0.6,0.7,0.08,mat(0x495057),V(0,0.3,0),g);const b=mesh(new THREE.CylinderGeometry(0.23,0.23,0.16,40),mat(c,{roughness:.35}),V(0,0.68,0),g);return b});

// ================= 寄付
const don=new THREE.Group();scene.add(don);
const DP=mkPerson({parent:don,seated:false,shirt:0x2a9d8f,pants:0x3d405b,pos:V(0,0,-0.9),rotY:Math.PI/2});
const boxes=[[-1.9,0x4361ee],[1.9,0xf77f00]].map(([x,c])=>{const g=new THREE.Group();g.position.set(x,0,0);don.add(g);rbox(1.15,0.9,0.85,0.08,mat(c,{roughness:.5}),V(0,0.45,0),g);rbox(0.7,0.05,0.12,0.02,mat(0x111111),V(0,0.91,0),g);return g});
const bills=[];for(let i=0;i<10;i++){const g=new THREE.Group();don.add(g);rbox(0.5,0.02,0.24,0.008,mat(0x74c69d,{roughness:.7}),null,g);const c=mesh(new THREE.CylinderGeometry(0.07,0.07,0.024,20),mat(0xd8f3dc),null,g);bills.push(g)}

// ================= 赤いランプのゲーム
const gm=new THREE.Group();scene.add(gm);
const GP=mkPerson({parent:gm,seated:false,shirt:0x2a9d8f,pants:0x3d405b,pos:V(1.1,0,0)});
const gel=[];for(const [th,ph] of [[0,0],[0.5,0],[0.5,1.57],[0.5,3.14],[0.5,-1.57]])gel.push(mesh(new THREE.SphereGeometry(0.045,16,12),elecM,V(Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)).multiplyScalar(0.375),GP.head));
mesh(new THREE.CylinderGeometry(0.34,0.38,0.06,40),legM,V(0.45,0.03,0),gm);const gbtn=mesh(new THREE.CylinderGeometry(0.26,0.26,0.1,40),mat(0xffd23f),V(0.45,0.09,0),gm);
const lampG=new THREE.Group();lampG.position.set(-1.3,0,-0.1);lampG.rotation.y=0.9;gm.add(lampG);
mesh(new THREE.CylinderGeometry(0.05,0.07,1.3,16),legM,V(0,0.65,0),lampG);rbox(0.62,1.25,0.35,0.1,mat(0x22252b),V(0,1.75,0),lampG);
const lg=new THREE.MeshStandardMaterial({color:0x143d2a,emissive:0x2dff8a,emissiveIntensity:0}),lr=new THREE.MeshStandardMaterial({color:0x4a1016,emissive:0xff2b3f,emissiveIntensity:0});
mesh(new THREE.SphereGeometry(0.21,32,20),lr,V(0,2.03,0.14),lampG);mesh(new THREE.SphereGeometry(0.21,32,20),lg,V(0,1.48,0.14),lampG);
const lpt=new THREE.PointLight(0xff2b3f,0,4);lpt.position.set(0,2.0,0.6);lampG.add(lpt);
rbox(0.95,0.7,0.6,0.06,mat(0x495057),V(-0.2,0.35,-1.35),gm);rbox(0.85,0.6,0.06,0.04,monM,V(-0.2,1.08,-1.35),gm);const cs=mesh(new THREE.PlaneGeometry(0.74,0.48),new THREE.MeshStandardMaterial({color:0x0b2a22,emissive:0x1fd19a,emissiveIntensity:.25}),V(-0.2,1.08,-1.31),gm);

// ================= 計算した波形（パネルの図に使う。模式図）
const NT=160,TA=-2,TB=0.4,tOf=i=>TA+(TB-TA)*i/(NT-1);
const rpS=t=>t<-1.3?0:t<0?Math.pow((t+1.3)/1.3,2.2):Math.max(0,1-t/0.25);
const noisy=[];{const r=rng(7);for(let k=0;k<40;k++){let v=0;const a=[];const sm=[0,0,0];for(let i=0;i<NT;i++){v=0.78*v+0.62*gauss(r);sm.push(v);a.push(rpS(tOf(i))*0.9+0.95*(0.6*v+0.4*sm[sm.length-2]))}noisy.push(a)}}
const cumAvg=(A,n)=>A[0].map((_,i)=>{let s=0;for(let k=0;k<n;k++)s+=A[k][i];return s/n});
// 揺れ＋しきい値（シュルガーらのモデルと同じ形の式）を実際に計算し、超えた瞬間でそろえる
const walks=[];{const r=rng(21);const dt=0.01,I=0.11,kk=0.5,c=0.1,th=0.298;let tries=0;while(walks.length<200&&tries++<900){let x=0;const h=[];for(let i=0;i<4000;i++){x+=(I-kk*x)*dt+c*Math.sqrt(dt)*gauss(r);h.push(x);if(x>=th&&i>260){const a=[];for(let j=0;j<NT;j++){const q=h.length-1-Math.round((NT-1-j)*(2.0/(NT-1))/dt);a.push(h[q]/th)}walks.push(a);break}if(x>=th){x=0;break}}}}
console.log('walks',walks.length);const walkAvg=cumAvg(walks,walks.length);

const SHOTS={};const cam=(ids,...a)=>ids.split(' ').forEach(i=>SHOTS[i]=a);
const W_={};const set=(w,ids)=>ids.split(' ').forEach(i=>W_[i]=w);
set('lab','try1 try2 try3 open1 open2 title bg1 bg2 bg3 bg4 bg5 bg6 bg7 bg8 bg9 ex1 ex2 ex3 ex4 ex5 ex6 ex7 ex8 ex9 ex10 ex11 int1 int2 int3 int5 int6 int7 cr0 cr1 cr2 cr3 cr4 cr5 ac1 tm1 tm2 me1 me2 sum1 sum3 last cite outro');
set('tl','pre1 expect res1 res2 res3 res4 res5 res6 int4 ac8 ve4');
set('sea','open3 ac2 ac3 ac4 ac5 ac6 ac7 ac9 sum2');
set('mri','soon1 soon2 soon3 soon4 soon5');set('don','mz1 mz2 mz3 mz4 mz5');set('gm','ve1 ve2 ve3');
const face=[V(-1.8,2.25,2.3),V(0.95,1.87,0),V(-1.6,2.2,2.05),V(0.95,1.85,0)];
const wide=[V(-1.7,2.5,4.7),V(0.35,1.45,0),V(-1.4,2.35,4.2),V(0.35,1.45,0)];
const wide2=[V(2.6,3.0,5.0),V(0.1,1.4,0),V(2.2,2.8,4.5),V(0.1,1.4,0)];
cam('try1 last',V(-1.2,1.95,3.7),V(0.35,1.5,0.1),V(-1.05,1.85,3.3),V(0.35,1.5,0.1),'cream',34);SHOTS.last=[...SHOTS.try1.slice(0,4),'dark',36];
cam('try2 try3',...face,'cream',36);cam('open1',...wide,'dark',38);cam('open2 int2 int7',...face,'dark',36);
cam('title',...wide2,'sky',38);
cam('bg1',V(-1.2,2.6,5.2),V(-0.35,1.6,-0.8),V(-0.9,2.45,4.7),V(-0.35,1.6,-0.8),'cream',38);
cam('bg2',...face,'cream',36);cam('bg3 bg4 bg5 bg6',...wide2,'cream',38);
cam('bg7',V(-1.5,2.4,3.6),V(0.0,1.75,-0.9),V(-1.3,2.3,3.2),V(0.0,1.75,-0.9),'sky',34);
cam('bg8',V(-1.1,2.0,3.6),V(0.4,1.55,0.1),V(-0.9,1.9,3.3),V(0.4,1.55,0.1),'sky',36);cam('bg9',...wide,'sky',38);
cam('ex1',...face,'mint',36);cam('ex2 ex9 ex11',...wide2,'mint',38);
cam('ex3',V(-0.7,1.5,2.3),V(0.1,1.08,0.3),V(-0.55,1.4,1.9),V(0.05,1.05,0.3),'mint',34);
cam('ex4',V(-1.3,2.3,3.5),V(0.45,1.68,0),V(-1.1,2.2,3.2),V(0.45,1.68,0),'mint',36);
cam('ex5',V(1.2,1.9,1.7),V(-0.55,1.62,0),V(0.8,1.8,1.35),V(-0.55,1.62,0),'mint',36);
cam('ex6 ex7',V(1.9,2.5,4.0),V(0.15,1.55,0),V(1.6,2.4,3.6),V(0.15,1.55,0),'mint',38);
cam('ex8',V(-0.6,2.5,5.6),V(-0.5,1.55,0),V(-0.7,2.4,5.2),V(-0.5,1.55,0),'mint',38);
cam('ex10',V(-0.7,1.65,1.9),V(0.05,1.08,0.3),V(-0.55,1.55,1.6),V(0.02,1.05,0.3),'mint',34);
cam('pre1 expect',V(0,2.6,8.4),V(0,1.05,0),V(0,2.5,8.0),V(0,1.05,0),'lav',34);
cam('res1 res2 res3 res4',V(0,2.6,8.4),V(0,1.05,0),V(0,2.45,7.8),V(0,1.05,0),'sky',34);
cam('res5',V(0,2.6,8.4),V(0,1.05,0),V(-2.0,3.1,10.6),V(-2.0,1.1,0),'sky',34);
cam('res6',V(0.8,2.4,7.4),V(0.6,1.05,0),V(0.8,2.35,7.0),V(0.6,1.05,0),'sky',34);
cam('int1 cr0 me1 me2',...wide,'lav',38);cam('ac1',V(-0.6,2.5,5.6),V(-0.5,1.55,0),V(-0.7,2.4,5.2),V(-0.5,1.55,0),'lav',38);cam('int3',...SHOTS.bg7.slice(0,4),'lav',34);
cam('int4',V(0.7,2.6,7.8),V(1.2,1.35,0),V(1.1,2.5,6.9),V(1.4,1.35,0),'lav',34);
cam('int5',V(-1.1,2.0,3.6),V(0.4,1.55,0.1),V(-0.9,1.9,3.3),V(0.4,1.55,0.1),'lav',36);cam('int6',...wide2,'lav',38);
cam('soon1 soon2',V(-4.6,3.4,6.9),V(-0.9,1.1,0.4),V(-4.3,3.2,6.3),V(-0.9,1.1,0.4),'sky',36);
cam('soon3 soon4 soon5',V(-3.8,3.0,6.0),V(-0.7,1.3,0),V(-3.5,2.9,5.6),V(-0.7,1.3,0),'sky',36);
cam('cr1',V(1.9,2.5,4.0),V(0.15,1.55,0),V(1.6,2.4,3.6),V(0.15,1.55,0),'rose',38);
cam('cr2 cr3 cr4',V(-1.1,2.1,3.9),V(0.25,1.55,0.1),V(-0.9,2.0,3.5),V(0.25,1.5,0.1),'rose',36);cam('cr5',...face,'rose',36);
cam('tm1 tm2',...wide2,'lav',38);
const seaA=[V(0.2,3.0,8.8),V(0.7,1.75,0),V(0.4,2.8,8.1),V(0.7,1.75,0)];
cam('open3',...seaA,'dark',36);cam('ac2 ac3 ac4 ac5 ac6 ac7 ac9 sum2',...seaA,'sky',36);
cam('ac8',V(0.5,2.5,7.4),V(0.3,1.05,0),V(0.7,2.4,6.9),V(0.4,1.05,0),'lav',34);
cam('ve4',V(0,2.6,8.4),V(0,1.05,0),V(0,2.5,8.0),V(0,1.05,0),'mint',34);
cam('mz1 mz2 mz5',V(0.0,2.9,7.2),V(0,1.35,0),V(0.0,2.75,6.7),V(0,1.35,0),'cream',36);cam('mz3 mz4',V(1.7,2.9,8.2),V(1.7,1.35,0),V(1.75,2.8,7.9),V(1.75,1.35,0),'cream',36);
cam('ve1 ve2 ve3',V(-0.5,2.4,6.4),V(-0.15,1.55,0),V(-0.4,2.3,5.9),V(-0.15,1.55,0),'mint',36);
cam('sum1',V(-0.6,2.5,5.6),V(-0.5,1.55,0),V(-0.7,2.4,5.2),V(-0.5,1.55,0),'cream',38);cam('sum3',...wide,'cream',38);
cam('cite outro',V(-3.0,3.6,6.4),V(0.2,1.2,0),V(-3.4,4.0,7.0),V(0.2,1.2,0),'lav',34);

// ---------- 図解パネル
const T=(t,html,st='')=>`<div data-t="${(+t).toFixed(2)}" style="opacity:0;${st}">${html}</div>`;
const num=(n,c=INK)=>`<div class="big" style="color:${c}">${n}</div>`;
const cv=(w,h)=>`<canvas width="${w}" height="${h}" style="display:block;width:${w}px;height:${h}px"></canvas>`;
const chip=(t,c)=>`<span style="display:inline-block;background:${c};color:#fff;border-radius:14px;padding:6px 20px 10px;font-weight:900;font-size:36px">${t}</span>`;
function axis(g,w,h,{y0,x0=60,x1=w-30,zero}){g.strokeStyle='#cfd4da';g.lineWidth=3;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.stroke();if(zero!=null){g.strokeStyle=INK;g.lineWidth=4;g.setLineDash([10,8]);g.beginPath();g.moveTo(zero,14);g.lineTo(zero,h-54);g.stroke();g.setLineDash([])}}
function txt(g,s,x,y,c=INK,sz=30,al='center'){g.font=`900 ${sz}px JP`;g.fillStyle=c;g.textAlign=al;g.fillText(s,x,y)}
function trace(g,a,x,y,c,lw,f=1){g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.beginPath();const n=Math.max(2,Math.floor(a.length*f));for(let i=0;i<n;i++){const X=x(i),Y=y(a[i]);i?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}
const CW=1180,CH=520,X=i=>70+(CW-130)*i/(NT-1),X0=X((0-TA)/(TB-TA)*(NT-1));
const draw={
 bg3(g,u,c){axis(g,CW,CH,{y0:330});trace(g,noisy[3],X,v=>330-v*62,GR,5,clamp((u-3.1)/3+0.02));if(u>c.n)txt(g,'どこが変化？',CW/2,80,RED,44)},
 bg4(g,u,c){const k=eio((u-c.a)/1.2);axis(g,CW,CH,{y0:470,zero:u>c.a?X0:null});if(u>c.a)txt(g,'動いた瞬間',X0,CH-14,INK,28);
  const n=u<c.m?6:Math.min(12,6+Math.floor((u-c.m)*5));for(let j=0;j<n;j++){const off=(1-k)*(((j*53)%7)-3)*34;trace(g,noisy[j],i=>X(i)+off,v=>60+j*33-v*13,j%2?'#6c8f8a':'#8a94a0',3);g.fillStyle=INK;g.beginPath();g.arc(X0+off,60+j*33,6,0,7);g.fill()}},
 bg5(g,u,c){const n=Math.max(1,Math.min(40,1+Math.floor(eio(u/(c.v+0.6))*39)));axis(g,CW,CH,{y0:400,zero:X0});txt(g,'動いた瞬間',X0,CH-14,INK,28);trace(g,cumAvg(noisy,n),X,v=>400-v*230,TEAL,7);txt(g,`${n}回分の平均`,90,60,TEAL,40,'left')},
 bg6(g,u,c){axis(g,CW,CH,{y0:400,zero:X0});txt(g,'動いた瞬間',X0,CH-14,INK,28);trace(g,cumAvg(noisy,40),X,v=>400-v*230,TEAL,7);
  const xs=X((-1.2-TA)/(TB-TA)*(NT-1));const a=eout((u-c.s)/0.4);if(a>0){g.globalAlpha=a;g.strokeStyle='#ffb000';g.lineWidth=8;g.beginPath();g.moveTo(xs,440);g.lineTo(lerp(xs,X0,a),440);g.stroke();txt(g,'1秒以上',(xs+X0)/2,482,'#c77700',34);g.globalAlpha=1}
  const b=eout((u-c.rp)/0.3);if(b>0){g.globalAlpha=b;txt(g,'準備電位',xs+150,190,TEAL,64);g.globalAlpha=1}},
 ex9(g,u,c){const n=u<c.a?1:Math.min(40,1+Math.floor((u-c.a)/(Math.max(1,c.b+1.6-c.a))*39));axis(g,CW,CH,{y0:400,zero:X0});txt(g,'動いた瞬間',X0,CH-14,INK,28);trace(g,noisy[n-1],X,v=>400-v*60,'#c9ced4',3);trace(g,cumAvg(noisy,n),X,v=>400-v*230,TEAL,7);txt(g,`${n} / 40回`,90,64,INK,48,'left')},
 ac4(g,u,c){const k=eio((u-c.a+0.3)/1.2);axis(g,CW,CH,{y0:480,zero:X0w});txt(g,'動いた瞬間',X0w,CH-14,INK,28);for(let j=0;j<8;j++){const off=-(1-k)*((j*53)%9)*36;trace(g,walks[j],i=>Xw(i)+off,v=>84+j*50-(v-0.6)*74,WC[j%4],3.5);g.fillStyle=RED;g.beginPath();g.arc(X0w+off,84+j*50-30,8,0,7);g.fill()}},
 ac5(g,u,c){axis(g,CW,CH,{y0:480,zero:X0w});g.strokeStyle=RED;g.lineWidth=5;g.beginPath();g.moveTo(60,Yw(1));g.lineTo(CW-40,Yw(1));g.stroke();txt(g,'この高さを超えたら動く',80,Yw(1)-16,RED,30,'left');for(let j=0;j<8;j++)trace(g,walks[j],Xw,Yw,WC[j%4],3,clamp(u/1.6));if(u>c.h){g.fillStyle=RED;g.beginPath();g.arc(X0w,Yw(1),10+4*Math.sin(u*6),0,7);g.fill()}
  const a=eout((u-c.s)/0.5);if(a>0){g.strokeStyle='#ffb000';g.lineWidth=14;g.lineCap='round';g.beginPath();const x0=X0w-300,y0=Yw(0.42)+30,x1=lerp(x0,X0w-40,a),y1=lerp(y0,Yw(0.9)+40,a);g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.beginPath();g.moveTo(x1-34,y1-4);g.lineTo(x1,y1);g.lineTo(x1-10,y1+34);g.stroke();g.lineCap='butt';txt(g,'のぼり坂',x0+190,y0+44,'#c77700',38)}},
 ac6(g,u,c){axis(g,CW,CH,{y0:480,zero:X0w});txt(g,'動いた瞬間',X0w,CH-14,INK,28);for(let j=0;j<10;j++)trace(g,walks[j],Xw,Yw,'rgba(150,160,170,.35)',2.5);trace(g,walkAvg,Xw,Yw,TEAL,9,clamp((u-0.4)/2.2));txt(g,'200回分の計算を平均',90,60,TEAL,34,'left');const b=eout((u-c.r)/0.3);if(b>0){g.globalAlpha=b;txt(g,'準備電位とそっくり',470,210,RED,50);g.globalAlpha=1}},
 cr(g,u,c,id){const w=CW,h=CH,gx=d=>190+(d/60)*820,gy=v=>420-((v+140)/80)*330;const D=[[5,-122],[20,-104],[40,-95],[60,-77]];
  g.strokeStyle='#cfd4da';g.lineWidth=3;g.beginPath();g.moveTo(150,40);g.lineTo(150,430);g.lineTo(w-60,430);g.stroke();txt(g,'音の遅れ →',w/2+40,498,INK,32);[5,20,40,60].forEach(d=>txt(g,`${d/1000}秒`,gx(d),464,'#666',26));
  g.save();g.translate(60,235);g.rotate(-Math.PI/2);txt(g,'答えた時刻（遅い →）',0,0,INK,30);g.restore();
  if(u>c.w||id==='cr4'){const a=id==='cr4'?1:eout((u-c.w)/0.8);g.globalAlpha=id==='cr4'?0.45:1;g.setLineDash([16,12]);g.strokeStyle=GR;g.lineWidth=7;g.beginPath();g.moveTo(gx(5),gy(-122));g.lineTo(lerp(gx(5),gx(60),a),gy(-122));g.stroke();g.setLineDash([]);txt(g,'予想：変わらない',gx(47),gy(-122)-20,GR,34);g.globalAlpha=1}
  if(id==='cr4'){const p=clamp((u-Math.max(0.6,c.b-1.6))/1.8)*4;g.strokeStyle=RED;g.lineWidth=7;g.beginPath();D.forEach(([d,v],i)=>{if(i<=p){i?g.lineTo(gx(d),gy(v)):g.moveTo(gx(d),gy(v))}});g.stroke();D.forEach(([d,v],i)=>{if(p>i){g.fillStyle=RED;g.beginPath();g.arc(gx(d),gy(v),15,0,7);g.fill();txt(g,`${(-v/1000).toFixed(3)}秒前`,gx(d)+(i?0:10),gy(v)-28,RED,32)}})}},
 mzr(g,u,c,id){const w=560,h=360,on=id==='mz3';axis(g,w,h,{y0:270,x0:30,x1:w-20,zero:440});txt(g,'動いた瞬間',440,h-10,INK,24);const f=clamp((u-c.r+0.2)/1.2);const x=i=>30+(440-30)*i/99;const a=[...Array(100).keys()].map(i=>(on?Math.pow(i/99,2.4):0.04)+0.03*Math.sin(i*0.9)+0.02*Math.sin(i*2.3));if(f>0)trace(g,a,x,v=>270-v*190,on?TEAL:GR,8,f)},
};
const Xw=i=>70+(CW-240)*i/(NT-1),X0w=Xw(NT-1),Yw=v=>480-v*330,WC=['#4361ee','#f77f00','#7b2cbf','#0f9d8a'];
const pn=(h,st='')=>`<div class="pn" style="text-align:center;padding:36px 64px;white-space:nowrap;${st}">${h}</div>`;
const gp=(cap)=>`<div class="pn" style="padding:22px 30px"><div class="sm" style="text-align:right;font-size:24px;margin-bottom:4px">${cap}</div>${cv(CW,CH)}</div>`;
const hb=(l,v,max,c,t,lab2)=>`<div data-t="${t}" style="opacity:0;display:flex;align-items:center;gap:22px;margin:18px 0"><div style="width:270px;font-size:36px;font-weight:900;text-align:right">${l}</div><div style="width:700px;height:76px;background:#eee;border-radius:14px;overflow:hidden"><div class="hb" data-w="${v/max*100}" style="height:100%;width:0;background:${c};border-radius:14px"></div></div><div style="font-size:54px;font-weight:900;width:230px;text-align:left">${lab2}</div></div>`;
const paper=(c)=>`<span style="display:inline-block;width:92px;height:122px;background:${c};border:5px solid #111;border-radius:8px;margin:0 9px;position:relative"><span style="position:absolute;left:14px;right:14px;top:22px;height:8px;background:#111"></span><span style="position:absolute;left:14px;right:14px;top:46px;height:6px;background:#999"></span><span style="position:absolute;left:14px;right:30px;top:64px;height:6px;background:#999"></span></span>`;
const P={
 open1:{f:c=>null},
 open2:{f:c=>pn(`<div style="display:flex;align-items:center;gap:40px">${T(c.y,`<div class="sm">実験の発表</div>${num('1983')}`)}${T(c.y+.3,`<div class="big r">→</div>`)}${T(c.y+.5,`<div class="sm">議論は</div>${num('今も',RED)}`)}</div>`),x:500,y:70,sc:.82,t0:'y'},
 title:{f:c=>`<div style="display:flex;gap:34px">${[['仕組み','どうやって測った？',c.a],['反論','何が疑われた？',c.b],['いま','何が残った？',c.c]].map(([a,b,t],i)=>T(t,pn(`<div class="big" style="font-size:70px;color:${[TEAL,RED,INK][i]}">${a}</div><div class="sm">${b}</div>`,'width:400px;padding:36px 20px')))  .join('')}</div>`,blur:4},
 bg3:{f:()=>gp('模式図'),d:'bg3',blur:5,t0:2.9},bg4:{f:()=>gp('模式図'),d:'bg4',blur:5},bg5:{f:()=>gp('模式図'),d:'bg5',blur:5,cont:1},bg6:{f:()=>gp('模式図'),d:'bg6',blur:5,cont:1},
 ex2:{f:c=>pn(`${T(c.a,`<div style="display:flex;gap:22px;justify-content:center">${[0,1,2,3,4,5].map(i=>`<div ${i===5?`class="gone" data-g="${c.x}"`:''} style="width:92px"><div style="width:58px;height:58px;border-radius:50%;background:${TEAL};margin:0 auto"></div><div style="height:88px;border-radius:42px 42px 12px 12px;background:${TEAL};margin-top:8px"></div></div>`).join('')}</div>`)}${T(c.b,`<div class="mid" style="margin-top:22px">分析は主に <span class="r">5人分</span></div>`)}`),blur:4,t0:'a'},
 ex9:{f:()=>gp('模式図'),d:'ex9',blur:5},
 ex11:{f:c=>pn(`${T(0,`<div class="sm">刺激の時刻と、答えた時刻のずれ</div>`)}${T(c.d,`${num('約0.05秒',TEAL)}<div class="sm">平均</div>`)}`),blur:4},
 int6:{f:c=>pn(`${T(0,`<div class="sm">決めた時刻に動く実験（リベット 1985）</div>`)}<div style="position:relative;width:1000px;height:230px;margin-top:20px"><div style="position:absolute;left:0;right:0;top:110px;height:10px;background:#cfd4da"></div>${T(0.4,`<div style="position:absolute;left:880px;top:50px;width:10px;height:130px;background:#111"></div><div class="sm" style="position:absolute;left:800px;top:185px;width:170px;color:#111">動く時刻</div>`)}${T(c.t,`<div style="position:absolute;left:480px;top:82px;width:200px;height:66px;background:${TEAL};border-radius:12px"></div><div class="sm" style="position:absolute;left:440px;top:160px;width:280px;color:${TEAL}">0.2〜0.1秒前</div>`)}${T(c.s,`<div class="mid" style="position:absolute;left:440px;top:10px;width:280px;color:${TEAL}">止められる</div>`)}</div>`),blur:5},
 soon3:{f:c=>pn(`<div style="position:relative;width:1100px;height:260px"><div style="position:absolute;left:40px;right:40px;top:130px;height:10px;background:#cfd4da"></div>${T(0.2,`<div style="position:absolute;left:1010px;top:70px;width:10px;height:130px;background:#111"></div><div class="sm" style="position:absolute;left:875px;top:206px;width:260px;color:#111">決めた、と感じる</div>`)}${T(c.t,`<div style="position:absolute;left:60px;top:104px;width:62px;height:62px;border-radius:50%;background:${RED}"></div><div class="mid r" style="position:absolute;left:0;top:28px;width:320px;text-align:left">最大 約10秒前</div>`)}${T(c.h,`<div class="mid t" style="position:absolute;left:330px;top:150px;width:500px">右か左かの「手がかり」</div>`)}</div>`),blur:5},
 soon4:{f:c=>pn(`${hb('脳から予測',60,100,TEAL,c.a.toFixed(2),'約60%')}${hb('当てずっぽう',50,100,GR,c.b.toFixed(2),'50%')}`),blur:5,t0:'a'},
 cr0:{f:c=>`<div style="display:flex;gap:40px">${[['疑問①','時刻の答え'],['疑問②','準備電位の意味']].map((x,i)=>T(c.a+.3+i*.6,pn(`<div class="big r" style="font-size:72px">${x[0]}</div><div class="mid">${x[1]}</div>`,'width:470px'))).join('')}</div>`,blur:4},
 cr3:{f:()=>gp('Banks & Isham (2009) 実験1'),d:'cr',blur:5},cr4:{f:()=>gp('Banks & Isham (2009) 実験1'),d:'cr',blur:5,cont:1},
 tm2:{f:c=>pn(`<div class="sm">決める直前の脳の信号の強さ（模式図）</div><div style="display:flex;gap:120px;justify-content:center;align-items:flex-end;height:330px;margin-top:10px">${[['動くと決める前',TEAL,c.a],['動かないと決める前','#6c757d',c.b]].map(([l,k,t])=>T(t,`<div style="width:150px;height:230px;background:${k};border-radius:14px 14px 0 0;margin:0 auto"></div><div class="mid" style="font-size:34px;margin-top:8px">${l}</div>`,'width:360px')).join('')}</div>${T(c.s,`<div class="mid r" style="margin-top:14px">違いは見つからず</div>`)}`),blur:5},
 ac4:{f:()=>gp('模式図（コンピューターで計算した波）'),d:'ac4',blur:5},ac5:{f:()=>gp('模式図（コンピューターで計算した波）'),d:'ac5',blur:5,cont:1},ac6:{f:()=>gp('模式図（コンピューターで計算した波）'),d:'ac6',blur:5,cont:1},
 mz3:{f:c=>T(c.r-0.5,`<div class="pn" style="padding:16px 20px"><div class="sm" style="font-size:26px">準備電位（模式図）</div>${cv(560,360)}<div class="mid t" style="text-align:center;font-size:38px">はっきり出た</div></div>`),d:'mzr',x:590,y:10,sc:1.0},
 mz4:{f:c=>T(c.r-0.5,`<div class="pn" style="padding:16px 20px"><div class="sm" style="font-size:26px">準備電位（模式図）</div>${cv(560,360)}<div class="mid r" style="text-align:center;font-size:38px">ほとんど見られない</div></div>`),d:'mzr',x:590,y:10,sc:1.0},
 ve3:{f:c=>pn(`<div style="position:relative;width:1080px;height:270px"><div style="position:absolute;left:0;right:0;top:130px;height:10px;background:#cfd4da"></div>${T(0.1,`<div class="sm" style="position:absolute;left:0;top:190px;width:240px;color:${TEAL}">準備電位の始まり</div><div style="position:absolute;left:100px;top:70px;width:10px;height:110px;background:${TEAL}"></div><div style="position:absolute;left:1000px;top:70px;width:10px;height:110px;background:#111"></div><div class="sm" style="position:absolute;left:930px;top:190px;width:150px;color:#111">動く</div>`)}${T(c.t,`<div style="position:absolute;left:112px;top:92px;width:586px;height:84px;background:${TEAL};border-radius:12px"></div><div class="mid" style="position:absolute;left:112px;top:102px;width:586px;color:#fff">〇 止められる</div><div class="sm" style="position:absolute;left:600px;top:190px;width:200px;color:#111">0.2秒前</div><div style="position:absolute;left:697px;top:60px;width:8px;height:124px;background:#111"></div>`)}${T(c.l,`<div style="position:absolute;left:706px;top:92px;width:292px;height:84px;background:${RED};border-radius:12px"></div><div class="mid" style="position:absolute;left:706px;top:102px;width:292px;color:#fff">× 遅い</div>`)}</div>`),blur:5},
 me1:{f:()=>pn(`${T(0.5,`<div>${[0,1,2,3,4,5,6,7,8].map(()=>paper('#fff')).join('')}</div>`)}${T(2.4,`<div class="mid" style="margin-top:18px">まとめて分析（メタ分析）</div>`)}`),blur:4},
 me2:{f:c=>pn(`${T(c.o,`<div class="mid t">「脳の活動 → 動こうと思う」の順番は見られた</div>`)}${T(c.n,`<div style="margin-top:22px">${[0,1,2,3,4,5].map(()=>paper('#ffe14d')).join('')}</div><div class="mid" style="margin-top:12px">直接比べられた研究 <span class="r">6本</span></div>`)}${T(c.e,`<div class="sm" style="margin-top:8px;color:#111">大きな結論を出すには早い</div>`)}`),blur:4,t0:'o'},
 sum2:{f:c=>`<div style="display:flex;gap:36px;align-items:center">${T(c.a,pn(`<div class="mid">脳が先に<br>決めた証拠？</div>`,'width:430px'))}${T(c.b,pn(`<div class="mid">ただの<br>脳の揺れ？</div>`,'width:430px'))}</div>${T(c.c,`<div style="text-align:center;margin-top:26px">${chip('答えは、まだ出ていない',RED)}</div>`)}`,blur:3},
};
function panel(id,u,t,s){const p=P[id];if(!p)return null;const c=s.cue||{};p.h=p.h||{};const h=p.h[id]??(p.h[id]=p.f(c));if(!h)return null;
 return {html:`<div data-id="${id}" style="transform:translate(${p.x||0}px,${(p.y||0)+14}px) scale(${p.sc||1.02})">${h}</div>`,op:p.cont?1:eout((u-(typeof p.t0==='number'?p.t0:p.t0?c[p.t0]-0.15:0))/0.3),blur:p.blur||0,anim:el=>{
  el.querySelectorAll('[data-t]').forEach(d=>{const q=clamp((u-(+d.dataset.t))/0.3);d.style.opacity=q;d.style.transform=`translateY(${(1-eout(q))*24}px)`;d.querySelectorAll('.hb').forEach(b=>b.style.width=(+b.dataset.w*eio((u-(+d.dataset.t)-0.15)/0.9))+'%')});
  if(id==='ex2')el.querySelectorAll('.gone').forEach(d=>d.style.opacity=1-0.78*clamp((u-(+d.dataset.g))/0.4));
  if(p.d){const k=el.querySelector('canvas'),g=k.getContext('2d');g.clearRect(0,0,k.width,k.height);draw[p.d](g,u,c,id)}}}}

// ---------- 毎フレーム
const Lb=(u,t0,txt,cls,pos,o={})=>[txt,cls,pos,eout((u-t0)/0.25)*(o.until!=null?1-clamp((u-o.until)/0.2):1),o.dy||0,(o.s||1)*back((u-t0)/0.35),o.bub];
const HD=()=>wpos(headG);
const side=(p,dx,dy=0)=>p.clone().add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0).multiplyScalar(dx)).add(V(0,dy,0));
let floorO=null;scene.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='CircleGeometry')floorO=o});
function update(id,u,t,s){
 const L={},w=W_[id]||'lab',c=s.cue||{};
 floorO.visible=w!=='sea';lab.visible=w==='lab';tl.visible=w==='tl';sea.visible=w==='sea';mri.visible=w==='mri';don.visible=w==='don';gm.visible=w==='gm';
 if(w==='lab'){
  const a=2*Math.PI*(t/PER);dot.position.set(Math.sin(a)*R,Math.cos(a)*R,0.01);dotGlow.position.set(dot.position.x,dot.position.y,0.006);dotLight.position.copy(dot.position).setZ(0.1);
  trail.forEach((m,j)=>{const b=a-(j+1)*0.06;m.position.set(Math.sin(b)*R,Math.cos(b)*R,0.005)});
  headM.opacity=1;headM.depthWrite=true;brain.visible=false;brainM.emissiveIntensity=0;brainLight.intensity=0;elecM.emissiveIntensity=0;hand.rotation.z=0;ghost.material.opacity=0;
  line.geometry.setDrawRange(0,0);[vW,vM,vRP].forEach(m=>m.material.opacity=0);panel3.visible=false;zap.material.opacity=0;headG.rotation.set(0,0,0);
  const past=['bg1','bg2','bg3','bg4','bg5','bg6'].includes(id);const daily=['try1','try2','try3','last','bg8'].includes(id);
  const showClock=!past&&!daily&&!['tm1','tm2','bg7','int3','int5'].includes(id);dial.visible=showClock;monitor.forEach(m=>m.visible=showClock);
  elecs.forEach(e=>e.visible=!daily);wires.forEach(e=>e.visible=!daily);
  tape.visible=past;sci[0].g.visible=['bg1','bg7','int3'].includes(id);sci[1].g.visible=id==='bg1';reels.forEach(r=>r.rotation.z=(id==='bg4'?1:-1)*t*2.2);
  btn.visible=['cr2','cr3','cr4'].includes(id);btnCap.position.y=0.05;
  const glow=(k)=>{headM.opacity=0.28;headM.depthWrite=false;brain.visible=true;const p=0.5+0.5*Math.sin(t*5);brainM.emissiveIntensity=k*(0.5+0.9*p);brainLight.intensity=k*(1.5+2*p);brain.rotation.y=Math.sin(t*0.7)*0.15;elecM.emissiveIntensity=k*(0.4+0.6*p)};
  const wr=()=>wpos(hand);
  if(id==='try1'){const f=[1.6,3.6,5.4];const q=Math.max(...f.map(x=>flex(u-x)));hand.rotation.z=-0.85*q;L.w=['クイッ','y',wr().add(V(-0.1,0.32,0)),q,0,1.4]}
  if(id==='try2')L.q=Lb(u,c.q,'？','y',side(HD(),-0.75,0.15),{s:2.2});
  if(id==='try3')L.q=Lb(u,c.me,'自分！','',side(HD(),-0.8,0.1),{bub:true});
  if(id==='open1'){glow(0.7*eout(u/2))}
  if(id==='open2')glow(0.9);
  if(id==='bg1'){L.a=Lb(u,c.k,'コルンフーバー','',wpos(sci[0].head).add(V(0,-0.62,0.3)));L.b=Lb(u,c.k+0.6,'デーケ','',wpos(sci[1].head).add(V(0,-0.62,0.3)))}
  if(id==='bg2'){glow(eout((u-c.b)/0.5));L.a=Lb(u,c.b+0.5,'？','red',side(HD(),-0.75,0.15),{s:2})}
  if(id==='bg7'){sci[0].pose(0,0.7,1.4);L.a=Lb(u,c.n,'リベット','y',wpos(sci[0].head).add(V(0,-0.62,0.3)),{s:1.3})}
  if(id==='bg8'){L.a=Lb(u,c.w,'動こう','',side(HD(),-0.75,0.12),{bub:true});hand.rotation.z=-0.85*flex(u-c.w-0.5);L.b=Lb(u,c.s,'1秒？','red',wr().add(V(-0.05,0.38,0)),{s:1.3})}
  if(id==='bg9'){glow(eout((u-c.a+0.6)/0.4));L.a=Lb(u,c.a,'「動こう」が先？','red',V(-0.75,2.35,0.4),{s:1.2});L.b=Lb(u,c.b,'脳の準備が先？','teal',V(2.35,2.35,0),{s:1.2})}
  if(id==='ex1'){L.a=Lb(u,c.x,'外からは見えない','red',side(HD(),-1.0,0.12),{s:1.2})}
  if(id==='ex3'){const f=[c.f+0.2,c.f+1.6];const q=Math.max(...f.map(x=>flex(u-x)));hand.rotation.z=-0.85*q;L.w=['クイッ','y',wr().add(V(-0.1,0.3,0)),q,0,1.4]}
  if(id==='ex4'){L.a=Lb(u,c.p,'計画する ×','',V(-0.7,2.2,0.3),{s:1.15});L.b=Lb(u,c.w+0.3,'動かしたい','',side(HD(),-0.72,0.1),{bub:true});hand.rotation.z=-0.85*flex(u-c.w-1.4)}
  if(id==='ex5'){L.c=Lb(u,c.c,'2.56秒で1周','y',side(V(-0.58,1.75,0),0.85),{s:1.25});L.f=Lb(u,c.f,'秒針の20倍以上','teal',side(V(-0.58,1.5,0),0.85),{s:1.1})}
  if(id==='ex6'||id==='ex7'||id==='cr1'){const w0=id==='ex6'?c.w+0.4:-9;const tm=id==='ex6'?s.start+w0:1.1;const am=2*Math.PI*(tm/PER);
   if(u>w0){ghost.position.set(Math.sin(am)*R,Math.cos(am)*R,0.012);ghost.material.opacity=1;ghost.scale.setScalar(1+0.6*Math.max(0,1-(u-w0)/0.5))}const gw=ghost.getWorldPosition(new THREE.Vector3());
   if(id==='ex6'){L.wb=Lb(u,w0,'動こう','',side(HD(),-0.62,0.12),{bub:true,until:c.a});L.h=Lb(u,c.h,'ここ！','red',gw.clone().add(V(0.05,0.2,0)));hand.rotation.z=-0.8*flex(u-w0-0.3);L.an=Lb(u,c.a,'ここでした','',side(HD(),-0.66,0.12),{bub:true})}
   if(id==='ex7')L.h=Lb(u,c.t,'＝ 時刻','red',gw.clone().add(V(0.05,0.2,0)),{s:1.2});
   if(id==='cr1')L.h=Lb(u,1.0,'本当にここ？','red',gw.clone().add(V(0.05,0.2,0)),{s:1.2})}
  if(id==='ex8'){elecM.emissiveIntensity=u>c.h?0.6+Math.sin(t*7)*0.4:0;panel3.visible=true;line.geometry.setDrawRange(0,Math.floor(eout((u-c.h)/2.6)*560)*36);L.a=Lb(u,c.h,'脳：準備電位','teal',side(HD(),0.95,0.2));hand.rotation.z=-0.85*flex(u-c.m-0.5);vM.material.opacity=eout((u-c.m-0.5)/0.3);L.b=Lb(u,c.m,'腕：動いた瞬間','',V(0.35,0.62,0.6))}
  if(id==='ex10'){const q=u>c.s?((u-c.s)%1.2)/1.2:0;if(u>c.s){zap.material.opacity=1-q;zap.scale.setScalar(0.5+1.4*q)}L.a=Lb(u,c.s,'弱い刺激','y',wr().add(V(-0.1,0.34,0)),{s:1.2,until:c.t});L.b=Lb(u,c.t,'感じた時刻は？','teal',wr().add(V(-0.1,0.34,0)),{s:1.2})}
  if(id==='int1'){glow(eout((u-c.a+0.5)/0.5));L.a=Lb(u,c.a,'始まり','red',side(HD(),0.8,0.15),{s:1.2})}
  if(id==='int2'){glow(1);L.a=Lb(u,c.m,'幻？','red',side(HD(),-0.95,0.05),{s:1.7})}
  if(id==='int3'){sci[0].head.rotation.y=u>c.n?0.25*Math.sin((u-c.n)*7)*Math.max(0,1-(u-c.n)/1.6):0;L.a=Lb(u,c.n,'否定していない','',side(wpos(sci[0].head),-0.85,0.1),{bub:true})}else sci[0].head.rotation.y=0;
  if(id==='int5'){hand.rotation.z=-0.4*eio((u-c.v+0.6)/0.4)*(1-eio((u-c.v-0.4)/0.4));L.a=Lb(u,c.v,'やっぱり、やめる','',side(HD(),-0.95,0.1),{bub:true});L.b=Lb(u,c.v+0.7,'ストップ','red',wr().add(V(-0.05,0.36,0)),{s:1.2})}
  if(id==='int7'){glow(1);L.a=Lb(u,c.a,'始める ＝ 無意識の脳','teal',side(HD(),1.05,0.15),{s:1.1});L.b=Lb(u,c.b,'止める ＝ 意識','red',side(HD(),-0.95,0.0),{s:1.1})}
  if(id==='cr2'){const p0=c.p+0.7,d0=c.d;const pr=x=>Math.max(0,1-Math.abs(u-x)/0.18);const q=Math.max(pr(p0),pr(d0+0.3));btnCap.position.y=0.05-0.04*q;hand.rotation.z=-0.35*q;
   const b=(x)=>u>x?Math.max(0,1-(u-x)/1.1):0;const v=Math.max(b(c.b),b(d0+0.75));L.a=['♪ ピッ','y',V(-0.5,1.45,0.35),clamp(v*3),0,1+0.3*v];L.b=Lb(u,d0+0.4,'少し遅れて','red',V(-0.5,1.8,0.35))}
  if(id==='cr5'){headG.rotation.z=-0.12;L.a=Lb(u,1.2,'たしか、このあたり…','',side(HD(),-0.95,0.12),{bub:true})}
  if(id==='ac1'){panel3.visible=true;line.geometry.setDrawRange(0,Infinity);L.a=Lb(u,2.6,'本当に「準備」？','red',V(-2.05,2.42,-0.3),{s:1.15})}
  if(id==='tm1'){L.t=Lb(u,c.t,'♪ 合図','y',V(-0.6,1.9,0),{s:1.2});L.a=Lb(u,c.a,'動く','teal',V(-0.05,1.45,0.5),{s:1.15});L.b=Lb(u,c.b,'動かない','',V(-0.05,1.45,0.5),{s:1.15,dy:80})}
  if(id==='sum1'){panel3.visible=true;line.geometry.setDrawRange(0,Math.floor(eout((u-0.3)/2.6)*560)*36);vW.material.opacity=eout((u-c.a)/0.3);elecM.emissiveIntensity=0.6;L.a=Lb(u,c.a,'「動こう」','red',panel3.localToWorld(V(gx(-0.2),-0.58,0.05)))}
  if(id==='sum3'){glow(0.6*eout((u-c.q)/0.6));}
  if(id==='last'){hand.rotation.z=-0.85*Math.max(flex(u-1.6),flex(u-c.a+0.3));glow(1);L.a=Lb(u,c.a,'あなた？','y',side(HD(),-0.95,0.05),{s:1.4});L.b=Lb(u,c.b,'脳の揺れ？','teal',side(HD(),0.95,0.05),{s:1.4})}
  if(id==='cite'||id==='outro'){panel3.visible=true;line.geometry.setDrawRange(0,Infinity)}
 }
 if(w==='tl'){
  const rise=(g,t0)=>g.scale.set(1,Math.max(0.001,back((u-t0)/0.5)),1);[pR,pW,pM].forEach(g=>{g.scale.set(1,1,1);g.visible=true;g.position.y=0.12;g.position.z=0});brk.visible=false;
  const xR=tx(-0.55),xW=tx(-0.2),xM=tx(0);const eq=[-2.2,0,2.2];baseL2.visible=id==='res5';ticks.forEach((k,i)=>k.visible=!['pre1','expect','res1','ve4'].includes(id)&&(id==='res5'||i>=5));
  const lab3=(g,k,t0,txt,cls,o={})=>L[k]=Lb(u,t0,txt,cls,V(g.position.x,0.72,0.35),{s:1.1,...o});
  if(id==='pre1'){pW.position.x=eq[0];pR.position.x=eq[1];pM.position.x=eq[2];[pW,pR,pM].forEach((g,i)=>g.position.y=0.12);rise(pW,c.a);rise(pR,c.b);rise(pM,c.c);lab3(pW,'a',c.a+.1,'「動こう」と\n思った','red');lab3(pR,'b',c.b+.1,'脳が準備を\n始めた','teal');lab3(pM,'c',c.c+.1,'実際に\n動いた','')}
  if(id==='expect'){pW.position.x=eq[0];pR.position.x=eq[1];pM.position.x=eq[2];rise(pW,c.a);rise(pR,c.b);rise(pM,c.c);lab3(pW,'a',c.a+.1,'① 思う','red');lab3(pR,'b',c.b+.1,'② 脳が準備','teal');lab3(pM,'c',c.c+.1,'③ 動く','')}
  if(id==='res1'){const k=eio((u-c.r+0.1)/1.0);const hop=Math.sin(Math.PI*clamp((u-c.r+0.1)/1.0));pW.position.x=lerp(eq[0],eq[1],k);pR.position.x=lerp(eq[1],eq[0],k);pR.position.y=0.12+0.3*hop;pR.position.z=1.1*hop;pM.position.x=eq[2];lab3(pW,'a',-1,'思う','red');L.b=Lb(u,-1,'脳が準備','teal',V(pR.position.x,0.6+pR.position.y,0.35+pR.position.z),{s:1.1});lab3(pM,'c',-1,'動く','')}
  if(['res2','res3','res4'].includes(id)){const m=id==='res2'?eio(u/0.8):1;pR.position.x=lerp(eq[0],xR,m);pW.position.x=lerp(eq[1],xW,m);pM.position.x=xM;
   L.r0=Lb(u,-1,'準備電位','teal',V(pR.position.x,0.72,0.35),{until:id==='res2'?c.a:-1,s:1.1});if(id==='res2')L.r=Lb(u,c.a,'準備電位\n約0.55秒前','teal',V(xR,0.72,0.35),{s:1.15});else L.r=Lb(u,-1,'準備電位\n約0.55秒前','teal',V(xR,0.72,0.35),{s:1.15});
   if(id==='res2')L.w0=Lb(u,-1,'「動こう」','red',V(pW.position.x,0.72,0.35),{s:1.1});if(id==='res3'){L.w0=Lb(u,-1,'「動こう」','red',V(xW,0.72,0.35),{s:1.1,until:c.b});L.w=Lb(u,c.b,'「動こう」\n約0.2秒前','red',V(xW,0.72,0.35),{s:1.15})}if(id==='res4')L.w=Lb(u,-1,'「動こう」\n約0.2秒前','red',V(xW,0.72,0.35),{s:1.15});
   L.m=Lb(u,-1,'動く','',V(xM,0.72,0.35),{s:1.1});if(id==='res4'){bracket(xR,xW,2.05,eout((u-c.d+0.2)/0.5));L.d=Lb(u,c.d,'約0.35秒','y',V((xR+xW)/2,2.4,0),{s:1.5})}}
  if(id==='res5'){const k=eio((u-c.p+0.6)/1.0);pR.position.x=lerp(xR,tx(-1),k);pW.position.x=xW;pM.position.x=xM;L.r=Lb(u,c.p,'準備電位\n約1秒前','teal',V(tx(-1),0.72,0.35),{s:1.1});L.w=Lb(u,-1,'「動こう」','red',V(xW,0.72,0.35));L.m=Lb(u,-1,'動く','',V(xM,0.72,0.35))}
  if(id==='res6'){pR.position.x=xR;pW.position.x=lerp(xW,tx(-0.15),eio((u-1.0)/1.0));pM.position.x=xM+0.0;L.r=Lb(u,-1,'① 準備電位','teal',V(xR,0.72,0.35),{s:1.1});L.w=Lb(u,-1,'②「動こう」','red',V(pW.position.x,0.72,0.35),{s:1.0});L.m=Lb(u,-1,'③ 動く','',V(xM+0.1,0.72,0.35),{s:1.0})}
  if(id==='int4'){pR.visible=false;pW.position.x=xW;pM.position.x=xM;bracket(xW,xM,2.05,eout((u-c.g+0.2)/0.5));L.w=Lb(u,-1,'「動こう」','red',V(xW,0.72,0.35),{s:1.1});L.m=Lb(u,-1,'動く','',V(xM,0.72,0.35),{s:1.1});L.g=Lb(u,c.g,'残された時間','y',V((xW+xM)/2,2.42,0),{s:1.3})}
  if(id==='ac8'){pR.position.x=lerp(xR,tx(-0.15),eio((u-c.d+0.5)/0.9));pW.position.x=xW;pW.position.z=-0.9;pM.position.x=xM+0.5;L.r=Lb(u,c.d,'動くと決まる\n約0.15秒前','teal',V(tx(-0.15)+0.15,0.62,0.35),{s:1.05});L.w=Lb(u,c.w,'「動こう」と思った\n約0.2秒前','red',V(xW-1.35,1.5,-0.9),{s:1.05});L.m=Lb(u,-1,'動く','',V(xM+0.5,1.62,0.35))}else pW.position.z=0;
  if(id==='ve4'){pW.visible=false;pR.position.x=-2.2;pM.position.x=2.2;L.r=Lb(u,0.2,'脳の準備','teal',V(-2.2,0.72,0.35),{s:1.15});L.m=Lb(u,1.6,'動く？\n止める？','',V(2.2,0.72,0.35),{s:1.15});bracket(-1.8,1.8,1.4,eout((u-0.8)/0.6));L.q=Lb(u,3.0,'まだ変えられる','y',V(0,1.8,0),{s:1.3})}
 }
 if(w==='sea'){
  const pk=id==='ac3'?s.start+c.m:null;const y=seaUpdate(t,pk);const showL=!['open3','ac2'].includes(id)&&!(id==='ac3'&&u<c.l);lineBar.visible=showL;post.visible=showL;
  const mv=id==='ac3'?eio((u-c.m-0.05)/0.25)*(1-eio((u-c.m-1.6)/0.5)):0;SP.pose(0,0.25+2.3*mv,0.3);SP.pose(1,0.25,0.3);SP.g.position.y=1.08+0.25*Math.sin(Math.PI*clamp((u-(c.m??99)-0.1)/0.5));
  if(id==='open3'){L.a=Lb(u,c.y,'約30年後','y',V(-0.8,2.5,0),{s:1.5});L.b=Lb(u,c.r,'読み方が違う？','red',V(-0.8,1.9,0),{s:1.3})}
  if(id==='ac2')L.a=Lb(u,c.w,'脳の活動の揺れ','teal',buoy.position.clone().add(V(0,0.75,0)),{s:1.2});
  if(id==='ac3'){L.l=Lb(u,c.l,'ある高さ','red',V(-2.0,LV+0.28,0.05),{s:1.1});L.m=Lb(u,c.m+0.1,'動く！','y',side(wpos(SP.head),-0.95,0.1),{s:1.5})}
  if(id==='ac7')L.a=Lb(u,c.x,'ただの揺れ？','red',buoy.position.clone().add(V(0,0.95,0)),{s:1.4});
 }
 if(w==='mri'){mb.forEach(b=>b.position.y=0.68);mr.material.emissiveIntensity=1.2+0.6*Math.sin(t*4);
  if(id==='soon2'){L.l=Lb(u,c.r,'左','',V(-2.85,1.12,1.55),{s:1.2});L.r=Lb(u,c.r,'右','',V(-1.95,1.12,1.55),{s:1.2});const q=Math.max(0,1-Math.abs(u-c.p-0.3)/0.25);mb[0].position.y=0.68-0.09*q}
  }
 if(w==='don'){const both=id==='mz3',one=id==='mz4';DP.pose(0,0.3,0.4);DP.pose(1,0.3,0.4);
  boxes.forEach(b=>b.visible=id!=='mz1'&&id!=='mz5');
  bills.forEach((b,i)=>{b.visible=id==='mz2'||both||one;const st=V(((i%5)-2)*0.2,1.15+Math.floor(i/5)*0.05,0.35);if(id==='mz2'){const q=back((u-c.m-i*0.05)/0.4);b.scale.setScalar(Math.max(0.001,q));b.position.copy(st).add(V(0,0.06*Math.sin(t*2+i),0));b.rotation.set(0.9,0,0)}
   else{b.scale.setScalar(1);const side=both?(i%2?1:-1):1;const f=eio((u-c.e-0.1-i*0.09)/0.9);b.position.copy(st).lerp(V(side*1.9,0.86,0),f);b.position.y+=1.2*Math.sin(Math.PI*f);b.rotation.set(0.9*(1-f)+f*1.57,f*3,0);if(f>=1)b.visible=false}});
  if(id==='mz1'){L.a=Lb(u,c.a,'手首をいつ曲げる？','',V(-1.75,1.75,-0.5),{s:1.2});L.b=Lb(u,c.b,'本気で悩む決断','red',V(1.75,1.75,-0.5),{s:1.2})}
  if(id!=='mz1'&&id!=='mz5'){const t0=id==='mz2'?c.a:-1;L.a=Lb(u,t0,'団体A','',V(-1.9,0.5,0.5),{s:1.1});L.b=Lb(u,t0+.2,'団体B','',V(1.9,0.5,0.5),{s:1.1});}
  if(id==='mz2')L.m=Lb(u,c.m,'1000ドル','y',V(0,1.6,0.4),{s:1.3});
  if(both){L.e=Lb(u,c.e,'500ドル','teal',V(-1.9,1.4,0),{s:1.1});L.f=Lb(u,c.e,'500ドル','teal',V(1.9,1.4,0),{s:1.1})}if(one)L.f=Lb(u,c.e+0.6,'1000ドル','y',V(1.9,1.4,0),{s:1.15});
  if(id==='mz5'){L.a=Lb(u,0.5,'手首を曲げる','',V(-1.4,1.7,-0.5),{s:1.2});L.n=Lb(u,1.6,'≠','red',V(0,1.25,-0.4),{s:1.8});L.b=Lb(u,2.4,'人生の決断','y',V(1.4,1.7,-0.5),{s:1.2})}
 }
 if(w==='gm'){GP.pose(0,0.3,0.4);GP.pose(1,0.3,0.4);let red=0,press=0;
  if(id==='ve2'){press=Math.max(0,1-Math.abs(u-c.b-0.9)/0.3);red=eout((u-c.r)/0.12);L.b=Lb(u,c.b,'好きなときに踏む','',V(0.45,0.5,0.6),{until:c.c,s:1.05});L.c=Lb(u,c.c,'コンピューターが\n準備電位を読む','teal',V(-0.2,1.85,-1.3));L.r=Lb(u,c.r+0.1,'止まれ！','red',V(-2.15,2.05,0),{s:1.2});elecM.emissiveIntensity=u>c.c?0.7+0.5*Math.sin(t*7):0;cs.material.emissiveIntensity=u>c.c?0.6+0.4*Math.sin(t*9):0.25}
  else elecM.emissiveIntensity=0;
  gbtn.position.y=0.09-0.045*press;GP.g.position.set(1.1-0.42*press,0,0);lr.emissiveIntensity=2.2*red;lpt.intensity=5*red;lg.emissiveIntensity=1.6*(1-red);
 }
 return L;
}
return {SHOTS,update,panel};
}
