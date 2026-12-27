// 人物: blender3d/spy/people.py のメッシュ・骨・走りの式を Three.js に移したもの。Z が上、前は +Y、1単位 = 1m
import * as THREE from 'three';
const {sin,cos,PI,max,min,abs}=Math;
const D=await (await fetch('people.json')).json();
const REST=Object.fromEntries(D.bones.map(([b,p,h])=>[b,h])),PAR=Object.fromEntries(D.bones.map(([b,p])=>[b,p]));
const rimU={value:new THREE.Color(.25,.5,.8)};export const rim=rimU.value;
export const cloth=new THREE.MeshLambertMaterial({vertexColors:true});
// 輪郭にだけ光を足して、暗い場面でも人の形が読めるようにする
cloth.onBeforeCompile=s=>{s.uniforms.rimC=rimU;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 rimC;\nvoid main() {').replace('#include <opaque_fragment>','outgoingLight+=rimC*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),4.);\n#include <opaque_fragment>')};
const geos={};
function geo(kind,cols){const key=kind+JSON.stringify(cols);if(geos[key])return geos[key];
 const s=D[kind],all=[];for(const k in s.f)all.push(...s.f[k]);
 const g0=new THREE.BufferGeometry();g0.setAttribute('position',new THREE.Float32BufferAttribute(s.v,3));g0.setIndex(all);g0.computeVertexNormals();const N=g0.attributes.normal.array;
 const v=[],n=[],c=[],si=[],sw=[],ix=[];
 for(const k in s.f){if(cols[k]==null)continue;const C=new THREE.Color(cols[k]),mp=new Map();for(const i of s.f[k]){let j=mp.get(i);if(j==null){j=v.length/3;mp.set(i,j);for(let a=0;a<3;a++){v.push(s.v[i*3+a]);n.push(N[i*3+a])}c.push(C.r,C.g,C.b);for(let a=0;a<4;a++){si.push(s.si[i*4+a]);sw.push(s.sw[i*4+a])}}ix.push(j)}}
 const g=new THREE.BufferGeometry(),F=(q,k)=>new THREE.Float32BufferAttribute(q,k);g.setAttribute('position',F(v,3));g.setAttribute('normal',F(n,3));g.setAttribute('color',F(c,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',F(sw,4));g.setIndex(ix);return geos[key]=g}
const rad=PI/180,E=new THREE.Euler(),Z3=[0,0,0];
export class Person{
 constructor(scene,kind,cols,hair){
  this.g=new THREE.Group();this.g.rotation.order='ZYX';scene.add(this.g);this.b={};const bones=[];
  for(const [b,p,h] of D.bones){const o=new THREE.Bone();o.rotation.order='ZYX';const q=p?REST[p]:[0,0,0];o.position.set(h[0]-q[0],h[1]-q[1],h[2]-q[2]);this.b[b]=o;bones.push(o);if(p)this.b[p].add(o)}
  this.m=new THREE.SkinnedMesh(geo(kind,cols),cloth);this.m.frustumCulled=false;this.g.add(this.m);this.m.add(this.b.root);this.g.updateMatrixWorld(true);this.m.bind(new THREE.Skeleton(bones));
  if(hair)this.hair(hair);this.g.visible=false}
 hair({col,len}){const g=new THREE.BufferGeometry(),V=[],I=[],n=15,m=12;  // 後ろ髪: 頭の後ろをおおい、肩まで落ちる帯
  for(let i=0;i<=m;i++){const w=i/m,z=.315-w*(.13+len),r=w<.25?.092*Math.sqrt(1-((.25-w)/.25)**2*.9):.092+.018*sin((w-.25)/.75*PI)-.03*(w-.25);for(let j=0;j<=n;j++){const a=PI*(1.08+(-1.16-0)*(j/n)+0)-PI*.0;const x=-cos(PI*(j/n)*1.2-PI*.1)*r*1.0,y=-sin(PI*(j/n)*1.2-PI*.1)*r*1.12-.012;V.push(x,y,z)}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:col,side:2}));this.b.head.add(o)}
 set(p,x=0,y=0,yaw=0,ground=0,tx=0){
  this.g.visible=true;for(const b in this.b){const r=p[b]||Z3;this.b[b].rotation.set(r[0]*rad,r[1]*rad,r[2]*rad)}
  let dz=p.dz||0;if(ground!=null){const lo=low(p);dz=ground-.95-lo+(p.lift||0);const w=p.mw||0;if(w>0)dz+=(ground-.95+p.mdz/w-dz)*.62*w}
  this.b.root.position.z=.95+dz;this.g.position.set(x,y,0);this.g.rotation.set(tx*rad,0,yaw);this.g.updateMatrixWorld(true);return this}
 at(b,x=0,y=0,z=0){return this.b[b].localToWorld(new THREE.Vector3(x,y,z))}
 eye(){return this.at('head',0,.09,.19)}
}
const M4=new THREE.Matrix4(),A=new THREE.Matrix4(),v3=new THREE.Vector3();
const rot=r=>new THREE.Matrix4().makeRotationFromEuler(E.set((r?r[0]:0)*rad,(r?r[1]:0)*rad,(r?r[2]:0)*rad,'ZYX'));
export function low(p){let lo=9;for(const S of 'LR'){let T=rot(p.root),P=new THREE.Vector3(),pr='root';for(const n of ['th','sh','ft']){const h=REST[n+S],q=REST[pr];P.add(v3.set(h[0]-q[0],h[1]-q[1],h[2]-q[2]).applyMatrix4(T));T=T.multiply(rot(p[n+S]));pr=n+S}
 for(const f of [[0,.18,-.085],[0,-.08,-.085]])lo=min(lo,P.z+v3.set(...f).applyMatrix4(T).z)}return lo}
// ---------- 姿勢 ----------
const mean={};
export function run(ph,k=1,lean=14){const p=run_(ph,k,lean),c=k.toFixed(2)+lean;if(mean[c]==null){let s=0;for(let i=0;i<8;i++){const r=run_(i*PI/8,k,lean);s+=r.lift-low(r)}mean[c]=.025*k+s/8}p.mw=1;p.mdz=mean[c];return p}
function run_(ph,k,lean){const s=sin(ph),p={root:[-lean,0,7*s*k],chest:[-3,0,-17*s*k],head:[lean-2,0,10*s*k]};
 for(const [S,o] of [['R',0],['L',PI]]){const a=ph+o,hip=22+44*sin(a)*k+lean*.6,kn=12+92*k*(.5+.5*cos(a-.15))**1.5,r=S=='R';
  p['th'+S]=[hip,0,0];p['sh'+S]=[-kn,0,0];p['ft'+S]=[-8-30*k*max(0,sin(-a-.1))+14*max(0,sin(a)),0,0];p['ua'+S]=[-sin(a)*48*k-6,r?-10:10,0];p['fa'+S]=[92-16*sin(a)*k,0,r?14:-14];p['ha'+S]=[8,0,0];p['tF'+S]=[max(8,hip*.8),0,0];p['tB'+S]=[min(-20-12*sin(2*ph+o),-6),0,0]}
 p.lift=.055*k*max(0,-cos(2*(ph+.75)));return p}
export function walk(ph,k=1){const s=sin(ph),p={root:[-2,0,5*s*k],chest:[-1,0,-8*s*k],head:[1,0,3*s*k]};
 for(const [S,o] of [['R',0],['L',PI]]){const a=ph+o,hip=3+24*sin(a)*k,kn=5+46*k*max(0,cos(a-.1))**1.6,r=S=='R';p['th'+S]=[hip,0,0];p['sh'+S]=[-kn,0,0];p['ft'+S]=[kn*.35-hip*.3,0,0];p['ua'+S]=[-sin(a)*22*k,r?-5:5,0];p['fa'+S]=[14+8*max(0,-sin(a)),0,0];p['tF'+S]=[max(0,hip*.75),0,0];p['tB'+S]=[min(0,hip*.7),0,0]}return p}
export function stand(t=0,o={}){const b=sin(t*1.7),p={root:[0,0,0],chest:[1+b*.8,0,b],head:[-2+(o.look||0),0,o.turn||0],thL:[1,-4,0],thR:[-1,4,0],shL:[-2,0,0],shR:[-2,0,0],ftL:[1,4,0],ftR:[3,-4,0],uaL:[2+b,5,0],uaR:[-b,-5,0],faL:[12,0,0],faR:[10,0,0]};const w=o.wind??1;for(const [i,k] of ['tFL','tFR','tBL','tBR'].entries())p[k]=[w*(5*sin(t*4+i)-(k[1]=='B'?8:-2)),w*3*sin(t*3+i*1.7),0];return p}
export const reach=(t,k=1,o={})=>Object.assign(stand(t,o),{uaR:[82*k,-4,0],faR:[10+4*sin(t*2),0,0],haR:[8*k,0,0]});            // 手をのばす
export const both=(t,k=1,o={})=>Object.assign(stand(t,o),{uaR:[52*k,8*k,0],faR:[48*k+10,0,22*k],uaL:[52*k,-8*k,0],faL:[48*k+10,0,-22*k]}); // 両手で箱を持つ
export const grab=(t,o={})=>Object.assign(stand(t,o),{root:[-14,0,0],chest:[-6,0,0],head:[14,0,0],uaR:[78+8*sin(t*9),-10,0],faR:[26,0,0],uaL:[70+8*sin(t*8+1),10,0],faL:[30,0,0],thR:[34,3,0],shR:[-30,0,0],thL:[-8,-3,0],shL:[-14,0,0]});
export const phone=(t,o={})=>Object.assign(stand(t,o),{uaR:[62,-6,0],faR:[58,0,10],haR:[10,0,0]});
export const sit=(t=0)=>({root:[8,0,0],chest:[-22,0,0],head:[-26+3*sin(t),0,0],thR:[100,6,0],shR:[-112,0,0],ftR:[8,0,0],thL:[94,-6,0],shL:[-104,0,0],ftL:[4,0,0],uaR:[48,-6,0],faR:[26,0,14],uaL:[48,6,0],faL:[26,0,-14],tFL:[70,0,0],tFR:[70,0,0],tBL:[8,0,0],tBR:[8,0,0]});
export const LEAP={root:[-16,0,-6],chest:[4,0,14],head:[12,0,-8],thR:[92,0,0],shR:[-62,0,0],ftR:[4,0,0],thL:[-30,0,0],shL:[-38,0,0],ftL:[-34,0,0],uaL:[88,16,0],faL:[48,0,0],uaR:[-66,-20,0],faR:[52,0,0],tFR:[70,0,0],tFL:[4,0,0],tBL:[-40,4,0],tBR:[-34,-4,0]};
export const SLIDE={root:[62,0,10],chest:[-16,0,-6],head:[-26,0,0],thR:[30,0,0],shR:[-8,0,0],ftR:[4,0,0],thL:[62,-16,0],shL:[-104,0,0],ftL:[-20,0,0],uaL:[-52,24,0],faL:[18,0,0],uaR:[36,-34,0],faR:[62,0,0],tFL:[50,0,0],tFR:[30,0,0],tBL:[6,8,0],tBR:[6,-8,0]};
export const CROUCH={root:[-38,0,0],chest:[-14,0,6],head:[34,0,0],thR:[118,-8,0],shR:[-112,0,0],ftR:[34,0,0],thL:[62,10,0],shL:[-122,0,0],ftL:[30,0,0],uaL:[62,14,0],faL:[12,0,0],uaR:[-40,-40,0],faR:[30,0,0],tFR:[96,0,0],tFL:[52,0,0],tBL:[18,14,0],tBR:[18,-14,0]};
export function mix(a,b,u){u=min(1,max(0,u));u=u*u*(3-2*u);const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const s=['dz','lift','mw','mdz'].includes(k),x=a[k]??(s?0:Z3),y=b[k]??(s?0:Z3);o[k]=s?x+(y-x)*u:x.map((p,i)=>p+(y[i]-p)*u)}return o}
