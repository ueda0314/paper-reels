// 透ける体の共通部品（「体に起きること」型の動画用）。素材は使わず、形も質感も全部計算で作る。
// 使い方: import {makeBody} from '../../body.js'; const B=makeBody(K); B.finger(0〜1) / B.brain(光る場所,強さ) / B.nerve(0〜1の位置,強さ) …
// 体は +z を向いて立つ。右手（画面では左）の人さし指を立てている。
export function makeBody(K){
const {THREE,scene,V,mat,mesh,limb,clamp,lerp,mergeVertices}=K;
const G=new THREE.Group();scene.add(G);
// ---------- 距離関数（なめらかにつながる形）
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4};
const cap=(a,b,r0,r1=r0)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],L=bx*bx+by*by+bz*bz;
 return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*bx+py*by+pz*bz)/L;h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(r0+(r1-r0)*h)}};
const ell=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.hypot(a,b,d),k1=Math.hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1};
const uni=(fs,k)=>(x,y,z)=>{let d=fs[0](x,y,z);for(let i=1;i<fs.length;i++)d=smin(d,fs[i](x,y,z),k);return d};
// Naive surface nets: 距離関数 → なめらかなメッシュ
function polygonize(f,lo,hi,h){
 const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
 const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0,sx=0,sy=0,sz=0,c=0;
  const g=(a,b,d)=>D[id(i+a,j+b,k+d)];for(let q=0;q<8;q++)if(g(q&1,q>>1&1,q>>2)<0)m|=1<<q;if(m===0||m===255)continue;
  for(let q=0;q<8;q++)for(const ax of[1,2,4]){if(q&ax)continue;const r=q|ax;if((m>>q&1)===(m>>r&1))continue;const a=g(q&1,q>>1&1,q>>2),b=g(r&1,r>>1&1,r>>2),t=a/(a-b);
   sx+=(q&1)+(ax===1?t:0);sy+=(q>>1&1)+(ax===2?t:0);sz+=(q>>2)+(ax===4?t:0);c++}
  vi[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+sx/c)*h,lo[1]+(j+sy/c)*h,lo[2]+(k+sz/c)*h)}
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=D[id(i,j,k)]<0;
  if(s!==D[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],s);
  if(s!==D[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],s);
  if(s!==D[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],s)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();return geo}
// ---------- 質感
// 透ける皮: ふちだけ光る。先に奥行きだけ描いて、裏側の線が重なって汚くならないようにする
function ghost(geo,rgb,o={}){
 const u={c:{value:new THREE.Color(rgb)},a:{value:o.a??.95},base:{value:o.base??.05},pw:{value:o.pw??2.2}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 c;uniform float a,base,pw;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float e=base+pow(f,pw)*a;float s=pow(max(0.,dot(normalize(n),normalize(vec3(.45,.8,.6)))),24.)*.35;gl_FragColor=vec4(c*e+vec3(s)*.8,1.);\n#include <colorspace_fragment>\n}'});
 const grp=new THREE.Group();(o.parent||G).add(grp);
 const pre=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({colorWrite:false,transparent:true}));pre.renderOrder=o.order??10;
 const sk=new THREE.Mesh(geo,m);sk.renderOrder=(o.order??10)+1;grp.add(pre,sk);grp.u=u;return grp}
const boneM=mat(0xe6d8b8,{roughness:.6,emissive:0x2a3a66,emissiveIntensity:.3});
// ---------- 手（人さし指は曲がる）
const MCP=V(-.306,1.385,.17),PIP=V(-.302,1.452,.172),DIP=V(-.300,1.497,.172),TIP=V(-.299,1.533,.171),ar=v=>[v.x,v.y,v.z];
const SH=[-.225,1.185,-.01],EL=[-.375,.93,.03],WR=[-.345,1.235,.155];
const index=uni([cap(ar(MCP),ar(PIP),.0215,.0185),cap(ar(PIP),ar(DIP),.0185,.0165),cap(ar(DIP),ar(TIP),.0165,.0135)],.006);
const curled=[-.343,-.378,-.410].map((x,i)=>uni([cap([x,1.38-i*.007,.172],[x,1.392-i*.008,.215],.021,.019),cap([x,1.392-i*.008,.215],[x,1.345-i*.006,.226],.019,.017),cap([x,1.345-i*.006,.226],[x,1.337-i*.005,.2],.017,.015)],.006));
const thumb=uni([cap([-.312,1.27,.175],[-.283,1.318,.212],.026,.021),cap([-.283,1.318,.212],[-.325,1.35,.243],.02,.0165)],.01);
const palm=uni([cap([-.345,1.25,.158],[-.318,1.365,.17],.032,.027),cap([-.345,1.25,.158],[-.36,1.368,.17],.034,.027),cap([-.345,1.25,.158],[-.4,1.352,.168],.03,.025)],.02);
const hand=(x,y,z)=>{let d=palm(x,y,z);d=smin(d,index(x,y,z),.012);for(const c of curled)d=smin(d,c(x,y,z),.007);return smin(d,thumb(x,y,z),.01)};
// ---------- 体の外形
const core=uni([cap([0,1.43,-.025],[0,1.25,-.03],.062,.078),cap([-.15,1.19,-.02],[.15,1.19,-.02],.08),ell([0,1.06,0],[.185,.2,.118]),ell([0,.86,0],[.15,.2,.1]),ell([0,.69,-.005],[.172,.13,.115]),
 cap(SH,EL,.066,.048),cap(EL,WR,.05,.032),cap([.225,1.185,-.01],[.3,.9,-.03],.066,.048),cap([.3,.9,-.03],[.325,.65,.04],.05,.032),ell([.33,.57,.055],[.028,.085,.045]),
 cap([-.095,.64,0],[-.105,.36,.01],.092,.062),cap([-.105,.36,.01],[-.11,.07,-.01],.06,.038),cap([.095,.64,0],[.105,.36,.01],.092,.062),cap([.105,.36,.01],[.11,.07,-.01],.06,.038),ell([-.115,.04,.05],[.045,.035,.1]),ell([.115,.04,.05],[.045,.035,.1])],.055);
const headF=uni([ell([0,1.655,-.012],[.165,.178,.19]),ell([0,1.535,.045],[.112,.118,.118]),ell([0,1.565,.165],[.02,.03,.03]),ell([-.166,1.6,-.01],[.02,.045,.03]),ell([.166,1.6,-.01],[.02,.045,.03])],.05);
const bodyF=(x,y,z)=>{let d=1;if(y<1.55)d=core(x,y,z);if(y>1.3)d=smin(d,headF(x,y,z),.05);if(x<-.22&&y>1.15&&z>.05)d=smin(d,hand(x,y,z),.02);return d};
const skinG=polygonize(bodyF,[-.5,-.03,-.24],[.44,1.87,.29],.0075);
// 人さし指の頂点だけ、関節で曲げる
const rest=Float32Array.from(skinG.attributes.position.array),fv=[];
for(let i=0;i<rest.length/3;i++){const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2];if(y>1.375&&x>-.3265&&x<-.27&&z>.14&&z<.2)fv.push(i)}
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function bendPt(p,b){ // 手のひら側（+z）へ倒す。先の関節から順に回す
 const rot=(c,a)=>{const y=p.y-c.y,z=p.z-c.z,co=Math.cos(a),si=Math.sin(a);p.y=c.y+y*co-z*si;p.z=c.z+y*si+z*co};
 const y0=p.y;const a3=.55*b*ss(DIP.y-.01,DIP.y+.01,y0),a2=1.15*b*ss(PIP.y-.014,PIP.y+.014,y0),a1=.95*b*ss(MCP.y-.004,MCP.y+.022,y0);
 rot(DIP,a3);rot(PIP,a2);rot(MCP,a1);return p}
const skin=ghost(skinG,0x59c8ff,{a:.95,base:.018,pw:2.6});
// ---------- 骨
const bones=new THREE.Group();G.add(bones);
function bone(a,b,r,parent=bones){const L=b.distanceTo(a),pts=[];for(let i=0;i<=18;i++){const t=i/18,e=Math.pow(Math.abs(2*t-1),5);pts.push(new THREE.Vector2(Math.max(.0001,r*(.72+.75*e)*Math.sqrt(1-Math.pow(Math.abs(2*t-1),14))),(t-.5)*L))}
 const o=mesh(new THREE.LatheGeometry(pts,14),boneM,a.clone().add(b).multiplyScalar(.5),parent);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
const vv=a=>V(...a);
const spineX=y=>-.055-.02*Math.sin((y-.7)*7);
for(let i=0;i<22;i++){const y=.7+i*.0335,r=lerp(.03,.019,i/21);const o=mesh(new THREE.CylinderGeometry(r,r*1.08,.023,16),boneM,V(0,y,spineX(y)),bones);const p=limb(V(0,y,spineX(y)-r*.8),V(0,y-.014,spineX(y)-r-.022),.006,boneM,bones);const q=limb(V(-r*1.7,y,spineX(y)-.012),V(r*1.7,y,spineX(y)-.012),.005,boneM,bones)}
for(let i=0;i<10;i++){const y=1.235-i*.037,w=.075+.078*Math.sin(Math.min(1,(i+1.2)/7)*Math.PI/2),d=.07+.035*Math.sin(Math.min(1,(i+1)/6)*Math.PI/2),fl=i>7;
 for(const s of[-1,1]){const p=[];const m=fl?.62:1;for(let k=0;k<=14;k++){const a=k/14*m*Math.PI*.93;p.push(V(s*(Math.sin(a)*w+.012),y-.055*Math.sin(a*.55)-(k/14)*.012,-.01-Math.cos(a)*d*(a<1.57?.75:1)))}
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),28,.0062,7),boneM,null,bones)}}
limb(V(0,1.2,.092),V(0,1.02,.108),.013,boneM,bones);
for(const s of[-1,1]){bone(V(s*.02,1.232,.07),V(s*.19,1.235,-.01),.0115);mesh(new THREE.SphereGeometry(.03,16,12),boneM,V(s*.212,1.19,-.012),bones);
 const hip=mesh(new THREE.TorusGeometry(.062,.017,10,24,Math.PI*1.35),boneM,V(s*.075,.71,-.015),bones);hip.rotation.set(.35,s*.75,s*.6);
 bone(V(s*.095,.65,0),V(s*.105,.37,.012),.02);bone(V(s*.1,.35,.012),V(s*.108,.08,-.005),.016);bone(V(s*.122,.34,0),V(s*.128,.08,-.015),.008)}
bone(vv(SH),vv(EL),.0165);bone(V(.225,1.185,-.01),V(.3,.9,-.03),.0165);
bone(V(-.387,.945,.03),V(-.362,1.235,.152),.0105);bone(V(-.363,.94,.035),V(-.33,1.235,.158),.0105);
bone(V(.292,.885,-.03),V(.316,.65,.035),.0105);bone(V(.312,.885,-.03),V(.338,.65,.035),.0105);
for(let k=0;k<4;k++)bone(V(.33,.635,.028+k*.013),V(.333,.52,.03+k*.017),.0055);
for(const[x,y]of[[-.318,1.376],[-.343,1.376],[-.375,1.37],[-.403,1.355]])bone(V(lerp(-.345,x,.4),1.262,.158),V(x,y,.17),.0075);
[-.343,-.378,-.410].forEach((x,i)=>{bone(V(x,1.382-i*.007,.176),V(x,1.392-i*.008,.215),.0072);bone(V(x,1.388-i*.008,.218),V(x,1.347-i*.006,.226),.0062)});
bone(V(-.314,1.275,.178),V(-.284,1.316,.212),.008);bone(V(-.284,1.32,.213),V(-.322,1.349,.241),.0068);
const phal=[[MCP,PIP,.008],[PIP,DIP,.007],[DIP,TIP,.006]].map(([a,b,r])=>{const o=bone(a,b,r);o.userData={a,b};return o});
// 頭の骨（顔だけ。上半分は脳が見えるように開ける）
const eyeC=[[-.062,1.6,.118],[.062,1.6,.118]],ER=.05;
const skullF=(x,y,z)=>{let d=uni0(x,y,z);for(const c of eyeC)d=Math.max(d,-(Math.hypot(x-c[0],y-c[1],(z-c[2]-.02)*.8)-ER*1.03));
 d=Math.max(d,-(Math.hypot(x*1.5,(y-1.553)*.9,z-.165)-.02));d=Math.max(d,-(Math.hypot(x,y-1.655,z+.012)-.152));
 d=Math.max(d,y-1.632-.012*Math.cos(x*30));return Math.max(d,-z-.03)};
const uni0=uni([ell([0,1.635,-.005],[.152,.155,.165]),ell([0,1.545,.06],[.075,.055,.085]),cap([-.105,1.575,.045],[-.07,1.555,.115],.014),cap([.105,1.575,.045],[.07,1.555,.115],.014)],.02);
mesh(polygonize(skullF,[-.2,1.42,-.06],[.2,1.7,.22],.0042),boneM,null,bones);
const jaw=new THREE.Group();jaw.position.set(0,1.56,.02);bones.add(jaw);
const jp=[V(-.1,.0,.0),V(-.096,-.05,.01),V(-.066,-.088,.06),V(-.024,-.097,.1),V(.024,-.097,.1),V(.066,-.088,.06),V(.096,-.05,.01),V(.1,0,0)];
mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jp),50,.0185,12),boneM,null,jaw);
const toothM=mat(0xffffff,{roughness:.25});
for(let i=-4;i<=4;i++){const a=i*.2;for(const[up,par]of[[1,bones],[0,jaw]]){const c=V(Math.sin(a)*.068,up?1.5155:-.0745,up?.068+Math.cos(a)*.07:.046+Math.cos(a)*.07);const o=K.rbox(.0125,.02,.008,.003,toothM,c,par);o.rotation.y=a}}
// 目（大きめ。まばたきと視線）
const eyes=eyeC.map(c=>{const g=new THREE.Group();g.position.set(...c);G.add(g);mesh(new THREE.SphereGeometry(ER*.95,32,24),mat(0xffffff,{roughness:.12,emissive:0x8899bb,emissiveIntensity:.25}),V(0,0,0),g);
 const ir=new THREE.Mesh(new THREE.CircleGeometry(.023,32),new THREE.MeshBasicMaterial({color:0x2f8fd8}));ir.position.z=ER*.95+.0005;
 const cap2=(r,c,dz)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(ER*.95+dz,32,16,0,Math.PI*2,0,r),new THREE.MeshBasicMaterial({color:c}));o.rotation.x=Math.PI/2;g.add(o);return o};
 cap2(.5,0x2a86cc,.0006);cap2(.29,0x05070f,.0012);const hl=new THREE.Mesh(new THREE.SphereGeometry(.007,12,8),new THREE.MeshBasicMaterial({color:0xffffff}));hl.position.set(.013,.017,ER*.93);g.add(hl);return g});
// ---------- 脳
const noise=(x,y,z)=>Math.sin(x*1.7+1.3*Math.sin(y*1.1+z*.7))+Math.sin(y*1.9+1.2*Math.sin(z*1.3+x*.6))+Math.sin(z*1.6+1.4*Math.sin(x*1.2+y*.8));
let bg=new THREE.IcosahedronGeometry(1,46);bg.deleteAttribute('normal');bg.deleteAttribute('uv');bg=mergeVertices(bg);
{const p=bg.attributes.position,col=new Float32Array(p.count*3),v=new THREE.Vector3(),c1=new THREE.Color(0xff8b9c),c0=new THREE.Color(0x6d1c44),c=new THREE.Color();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const s=v.x<0?-1:1,q=9.5,rg=1-Math.min(1,Math.abs(noise(v.x*q+s*3,v.y*q,v.z*q))*1.15),gr=Math.pow(rg,2.2),fis=Math.exp(-Math.pow(v.x/.05,2))*(v.y>-.35?1:0);
  let r=1-.075*gr-.16*fis;const low=v.y<-.25?1-.35*(-.25-v.y):1;p.setXYZ(i,v.x*.13*r*low,v.y*.112*r,v.z*.158*r*low);c.copy(c1).lerp(c0,clamp(gr*.95+fis*.8));col.set([c.r,c.g,c.b],i*3)}
 bg.setAttribute('color',new THREE.BufferAttribute(col,3));bg.computeVertexNormals()}
const bu={gp:{value:V(0,.11,.01)},gi:{value:0},gr:{value:.05},gc:{value:new THREE.Color(0xffb52e)},all:{value:0}};
const brainM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38});
brainM.onBeforeCompile=s=>{Object.assign(s.uniforms,bu);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
 s.fragmentShader='varying vec3 vP;uniform vec3 gp,gc;uniform float gi,gr,all;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat gd=length(vP-gp);totalEmissiveRadiance+=gc*(gi*exp(-gd*gd/(gr*gr))+all)+diffuseColor.rgb*.1;')};
const brain=new THREE.Group();brain.position.set(0,1.668,-.014);G.add(brain);
mesh(bg,brainM,null,brain);
{const cb=mesh(new THREE.SphereGeometry(.052,28,20),mat(0xd98a9b,{roughness:.5}),V(0,-.085,-.085),brain);cb.scale.set(1.35,.75,.9);limb(V(0,-.07,-.03),V(0,-.2,-.05),.02,mat(0xeab6a6),brain)}
// ---------- 心臓と肺
const heartF=uni([ell([.018,1.085,.045],[.046,.056,.042]),ell([.036,1.05,.058],[.034,.045,.034]),cap([.0,1.13,.035],[-.004,1.17,.02],.016),cap([.026,1.135,.03],[.05,1.165,.01],.013)],.025);
const heartM=mat(0xe8273f,{roughness:.3,emissive:0xff1830,emissiveIntensity:.35});
const hg=polygonize(heartF,[-.06,.98,-.03],[.1,1.21,.12],.005);hg.translate(-.02,-1.08,-.045);
const heart=mesh(hg,heartM,V(.02,1.08,.045),G);
const lungF=s=>uni([ell([s*.088,1.1,-.005],[.055,.115,.072]),ell([s*.075,1.17,-.01],[.035,.05,.045])],.03);
const lungs=[-1,1].map(s=>ghost(polygonize(lungF(s),[s*.088-.09,.96,-.1],[s*.088+.09,1.24,.09],.008),0xff7f9c,{a:.55,base:.1,order:6}));
// ---------- 筋肉（指を曲げる筋肉は前腕にある）と神経
const muM=new THREE.MeshStandardMaterial({color:0xb23a48,roughness:.45,emissive:0xff3b2f,emissiveIntensity:.1});
const mG=new THREE.SphereGeometry(1,24,18);const mus=mesh(mG,muM,V(-.357,1.05,.098),G);mus.quaternion.setFromUnitVectors(V(0,1,0),V(.03,.29,.125).normalize());
limb(V(-.35,1.14,.142),V(-.338,1.25,.178),.0045,mat(0xe9dcc4),G);limb(V(-.338,1.25,.178),V(-.308,1.38,.188),.004,mat(0xe9dcc4),G);
const path=new THREE.CatmullRomCurve3([V(.045,1.772,.0),V(.03,1.7,-.02),V(.01,1.6,-.045),V(0,1.5,-.062),V(0,1.4,-.066),V(0,1.31,-.07),V(-.012,1.255,-.066),V(-.07,1.235,-.03),V(-.15,1.215,.0),V(-.225,1.165,.02),V(-.3,1.05,.03),V(-.366,.955,.055),V(-.375,1.02,.098),V(-.36,1.09,.128)],false,'centripetal');
const nu={h:{value:-1},gi:{value:0},base:{value:.35}};
const nerveMat=o=>new THREE.ShaderMaterial({uniforms:o,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 u;uniform float h,gi,base;void main(){float d=h-u.x;float t=d>0.?exp(-d*3.):exp(-d*d*4000.);vec3 c=vec3(1.,.72,.2)*base+vec3(1.,.8,.25)*t*gi*2.;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
const nerveO=(pts,r,o,seg=60)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(pts.getPointAt?pts:new THREE.CatmullRomCurve3(pts),seg,r,8),nerveMat(o));m.renderOrder=5;G.add(m);return m};
nerveO(path,.0062,nu,220);
// 指令が走っているあいだだけ、骨に隠れない道すじを手前に描く
const way=nerveO(path,.0085,nu,220);way.renderOrder=29;way.material=new THREE.ShaderMaterial({uniforms:nu,transparent:true,depthWrite:false,depthTest:false,vertexShader:way.material.vertexShader,fragmentShader:'varying vec2 u;uniform float h,gi;void main(){float d=h-u.x;float t=d>0.?.65+.35*exp(-d*9.):exp(-d*d*9000.);gl_FragColor=vec4(mix(vec3(1.,.42,.02),vec3(1.,.93,.5),exp(-abs(d)*30.)),t*gi);\n#include <colorspace_fragment>\n}'});
const dim={h:{value:-1},gi:{value:0},base:{value:.2}};
for(const s of[-1,1]){for(let i=0;i<7;i++){const y=1.16-i*.05;nerveO([V(0,y,-.07),V(s*.07,y-.01,-.075),V(s*.135,y-.04,-.03)],.0022,dim,20)}
 nerveO([V(0,.8,-.05),V(s*.06,.7,-.04),V(s*.1,.5,-.01),V(s*.105,.3,-.01),V(s*.11,.08,-.01)],.004,dim,40)}
nerveO([V(0,1.26,-.066),V(.08,1.235,-.03),V(.22,1.16,.02),V(.285,.95,.0),V(.318,.72,.035),V(.33,.56,.05)],.0042,dim,50);nerveO([V(0,1.26,-.07),V(0,1.0,-.075),V(0,.72,-.055)],.0055,dim,40);
// ---------- 光の玉（ぼかしの代わり）
const gc=document.createElement('canvas');gc.width=gc.height=128;{const x=gc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
const gt=new THREE.CanvasTexture(gc);
function glow(c,size,p,parent=G){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,color:c,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,fog:false}));s.scale.setScalar(size);s.position.copy(p);s.renderOrder=30;parent.add(s);return s}
const gBrain=glow(0xffa53a,.34,V(0,1.785,.01)),gPulse=glow(0xffd45a,.13,V(0,0,0)),gMus=glow(0xff4a30,.26,V(-.357,1.06,.11)),gTip=glow(0x9fe8ff,.2,TIP.clone());
const tmp=new THREE.Vector3();
return {G,skin,bones,brainObj:brain,heart,path,glow,TIP,ghost,polygonize,
 finger(b){const p=skinG.attributes.position;for(const i of fv){tmp.set(rest[3*i],rest[3*i+1],rest[3*i+2]);bendPt(tmp,b);p.setXYZ(i,tmp.x,tmp.y,tmp.z)}p.needsUpdate=true;
  for(const o of phal){const e=.012,A=bendPt(o.userData.a.clone().add(V(0,e,0)),b),B=bendPt(o.userData.b.clone().add(V(0,-e,0)),b);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize())}
  bendPt(gTip.position.copy(TIP),b)},
 tip(k){gTip.material.opacity=k},
 brain(k,all=0,pos,r){bu.gi.value=k;bu.all.value=all;bu.gp.value.copy(pos||V(0,.11,.01));bu.gr.value=r||.05;gBrain.material.opacity=clamp(k*.3);gBrain.position.copy(brain.position).add(bu.gp.value).add(V(0,.008,0))},
 nerve(h,k){nu.h.value=h;nu.gi.value=k;way.visible=k>.01;gPulse.material.opacity=clamp(k)*(h>=0&&h<=1?1:0);if(h>=0&&h<=1)gPulse.position.copy(path.getPointAt(h))},
 muscle(k){muM.emissiveIntensity=.1+1.5*k;mus.scale.set(.021*(1+.35*k),.1*(1-.08*k),.019*(1+.35*k));gMus.material.opacity=.7*k},
 beat(t){const q=(t*1.15)%1,b=Math.exp(-Math.pow((q-.1)/.06,2))+.6*Math.exp(-Math.pow((q-.32)/.07,2));heart.scale.setScalar(1+.09*b);heartM.emissiveIntensity=.25+.5*b},
 look(x,y,bl=1){eyes.forEach(e=>{e.rotation.set(-y,x,0);e.scale.y=bl})},jaw(k){jaw.rotation.x=.22*k;jaw.position.y=1.56-.004*k}};
}
