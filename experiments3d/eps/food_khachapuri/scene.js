// 料理クイズ: ハチャプリ（ジョージア） 小麦粉 → チーズ → 舟の形にして焼く → 卵 → バター
import parts from '../../food_parts.js';
const pic=async n=>{const i=new Image();i.src=`eps/food_khachapuri/photo${n}.jpg`;await i.decode();return i};
const PICS=[  // 正解のあとに見せる実物の写真
 {img:await pic(1),at:0,x:[45,55],z:[1.12,1],note:'写真：Wil540 art（CC BY 4.0）'},
 {img:await pic(2),at:5.4,x:[25,72],z:[1,1],note:'写真：Eugene Krasnaok（CC BY 4.0）'},
 {img:await pic(3),at:10.8,x:[40,60],z:[1,1],note:'写真：Bestalex（CC0）'}];
export default function(K){
const {THREE,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;const F=parts(K),Col=F.col;
const s1=F.stage();F.bowl(s1,.74,.32,0x4b6f9a);const fl=F.flour(s1);const dough=F.lump(.42,.25,.4,{amp:.05,freq:2,seed:7,detail:26},F.wet(0xf3e2ba,{roughness:.6,clearcoat:.15}),V(0,.3,0),s1);const w1=F.pour(s1,0xbfe3f2,{op:.75});
const s2=F.stage();F.bowl(s2,.74,.32,0xb5533c);const ch=F.cheese(s2,420,{R:.5,y:.12,H:.42,t0:.3,dur:2.2,seed:4});const cub=F.scatter(s2,F.lumpGeo(.06,.05,.055,{box:.5,amp:.1,detail:7}),F.wet(0xffffff,{roughness:.5}),46,{R:.46,y:.16,H:.38,cols:[0xfffaf0,0xfdf0d2],t0:.6,dur:2.0,seed:6});
// 舟の形のパン。bake 0→1 で焼き色
const outline=(()=>{const p=[];for(let i=0;i<40;i++){const a=i/40*6.283,c=Math.cos(a),s=Math.sin(a);p.push(V(.74*Math.sign(c)*Math.pow(Math.abs(c),.92),0,.4*s*Math.pow(Math.abs(s),.45)*(1-.12*c*c)))}return new THREE.CatmullRomCurve3(p,true)})();
function boat(parent){const w=F.group(parent);const g=new THREE.TubeGeometry(outline,120,.115,18,true),p=g.attributes.position,cs=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=F.noise(x*5,y*9,z*5),k=1+.10*(n-.5);const c=F.mix(0xf3c069,0xa9611f,clamp((y+.05)*4.2+(n-.5)*1.1));cs.push(c.r,c.g,c.b);p.setXYZ(i,x*k,y*k*1.05,z*k)}g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.computeVertexNormals();
 const baked=F.wet(0xffffff,{vertexColors:true,roughness:.45,clearcoat:.5,transparent:true}),raw=F.wet(0xf3e2ba,{roughness:.65,clearcoat:.1});const mb=mesh(g,baked,V(0,.13,0),w),mr=mesh(g,raw,V(0,.13,0),w);
 const tips=[-1,1].map(s=>{const o=F.vlump(.12,.075,.075,{amp:.1,seed:3,detail:14,col:(a,n)=>F.mix(0xe0a24a,0x9a5419,clamp((a[1]+.3)*.8+n(4)-.4))},{roughness:.45},V(s*.83,.14,0),w);const q=mesh(o.geometry,raw,V(s*.83,.14,0),w);return[o,q]});
 F.lump(.66,.04,.33,{amp:.03,detail:16},raw,V(0,.05,0),w);
 const cm=F.wet(0xffffff,{vertexColors:true,roughness:.3,clearcoat:.8});const cheese=mesh(F.lumpGeo(.64,.075,.335,{amp:.09,freq:4.5,detail:32,col:(a,n)=>F.mix(0xffe79a,0xffd25e,n(4)).lerp(Col(0xc9802c),clamp((n(7,3)-.66)*4.5))}),cm,V(0,.13,0),w);
 w.bake=k=>{mb.visible=k>.01;baked.opacity=Math.max(.01,k);mr.visible=k<.99;tips.forEach(([a,b])=>{a.visible=k>.5;b.visible=k<=.5})};w.cheese=cheese;return w}
const s3=F.stage();const bd=F.group(s3);F.board(bd);const oven=F.group(s3);{const m=mat(0x9a5a3c,{roughness:.9});for(let i=0;i<13;i++){const a=i/12*Math.PI;const b=rbox(.26,.2,.5,.03,m,V(1.12*Math.cos(a),.05+1.0*Math.sin(a),-.75),oven);b.rotation.z=a+Math.PI/2}rbox(2.0,.05,1.5,.02,mat(0x6b5b52),V(0,.02,0),oven);const bk=mesh(new THREE.CircleGeometry(1.05,40,0,Math.PI),new THREE.MeshBasicMaterial({color:0x2a0f08}),V(0,.05,-.78),oven)}
const fire=F.fire(oven,[...Array(9)].map((_,i)=>V(-.8+.2*i,.05,-.6)),.42),gl=new THREE.PointLight(0xff7a20,0,4);gl.position.set(0,.8,-.3);s3.add(gl);
const flat=F.lump(.62,.05,.45,{amp:.03,detail:22},F.wet(0xf3e2ba,{roughness:.65,clearcoat:.1}),V(0,.09,0),s3);const bt=F.group(s3);bt.scale.setScalar(.8);bt.rotation.y=.62;bt.add(flat);const b3=boat(bt);const ch3=F.cheese(bt,170,{R:.33,y:.2,H:.12,t0:2.15,dur:.6,seed:8});
const s4=F.stage();const s4t=F.group(s4);F.board(s4,0x7a4a26,1.75,1.4);s4t.scale.setScalar(.82);s4t.rotation.y=.62;const b4=boat(s4t);const egg=F.yolk(s4t,.95);const but=[F.butter(s4t,.62),F.butter(s4t,.5)];const pool=F.lump(.26,.015,.17,{amp:.1,detail:16},F.wet(0xffd23c,{roughness:.08,clearcoat:1,transparent:true,opacity:.8}),V(-.3,.215,.05),s4t);const st4=F.steam(s4,{n:10,r:.4,y:.25,op:.28});const ew=mesh(new THREE.SphereGeometry(.13,28,22),F.wet(0xf3e3cf,{roughness:.6,clearcoat:.1}),V(0,0,0),s4t);ew.scale.set(1,1.28,1);
const dg=F.stage(),B0=F.group(dg);F.board(B0,0x7a4a26,1.6,1.3);const B=F.group(B0);B.scale.setScalar(.82);B.rotation.y=.62;const bd2=boat(B);bd2.bake(1);const e2=F.yolk(B,.95);e2.position.set(.12,.19,0);const p2=F.butter(B,.5);p2.position.set(-.34,.19,.04);p2.rotation.y=.4;F.lump(.24,.014,.16,{amp:.1,detail:16},F.wet(0xffd23c,{roughness:.08,clearcoat:1,transparent:true,opacity:.8}),V(-.32,.207,.05),B);
F.scatter(B,new THREE.BoxGeometry(.028,.004,.018),mat(0x3f8a2c),26,{R:.3,y:.215,flat:true,seed:9});
return F.quiz({pics:PICS,rank:65,items:[['m1',.4,'小麦粉'],['m2',.4,'チーズ'],['m3',.7,'卵'],['m4',.5,'バター']],
 shots:{m1:['tp','lem'],m2:['tp','rose'],g1:['Q','lav',.98,.93,.5],boat:['Hi','sky',.98,.92],m3:['Hi','mint',.93,.88],m4:['tp','cream',1.02,.95]},
 stages:[[['m1'],s1,(id,u,t)=>{const k=clamp((u-2.4)/.4);fl.visible=k<1;fl.at(u);dough.visible=k>0;const sq=.1*Math.sin(u*11);dough.scale.set((1+sq)*Math.max(.3,k),(1-sq)*Math.max(.3,k),(1+sq*.5)*Math.max(.3,k));dough.rotation.y=u*1.6;w1.at(u,1.35,2.5,.35)}],
 [['m2','g1'],s2,(id,u)=>{const v=F.at('m2');ch.at(v);cub.at(v)}],
 [['boat'],s3,(id,u,t)=>{const k=eio((u-.4)/.9);flat.visible=u<1.25;flat.scale.set(1+.25*k,1,1-.18*k);b3.visible=u>=1.25;b3.scale.set(1,lerp(.5,1,eout((u-1.25)/.4)),1);const c=clamp((u-2.7)/.5);b3.cheese.visible=c>0;b3.cheese.scale.set(1,Math.max(.05,c),1);ch3.visible=u>2.1&&c<.9;ch3.at(u);const on=u>3.05;bd.visible=!on;oven.visible=on;const f=on?eout((u-3.05)/.3):0;fire(t,f);gl.intensity=4*f*(.85+.15*Math.sin(t*21));b3.bake(eio((u-3.3)/1.2))}],
 [['m3','m4'],s4,(id,u,t)=>{b4.bake(1);const e=F.at('m3'),b=F.at('m4');const q=clamp((e-.1)/.4),cr=clamp((e-.75)/.25);ew.visible=cr<1&&e<1;ew.position.set(.12,lerp(2,.95,eout(q)),0);ew.rotation.z=.5*Math.sin(e*18)*(e>.5?1:0);F.drop(egg,e,.8,V(.12,.19,0),{h:.75,d:.3});but.forEach((o,i)=>{F.drop(o,b,.25+.25*i,[V(-.36,.19,.06),V(-.2,.2,-.1)][i],{h:1.6});o.rotation.y=i?-.5:.4;const m=eio((b-1.2)/2.2);o.scale.y*=1-.6*m;o.scale.x*=1+.15*m});const m=eio((b-1.1)/2);pool.visible=m>.02;pool.scale.set(Math.max(.1,m),1,Math.max(.1,m));st4(t,1)}]],
 dish:{g:dg,B:B0}})}
