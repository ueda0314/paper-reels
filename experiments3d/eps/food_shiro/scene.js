// 料理クイズ: シロワット（エチオピア） 玉ねぎ → にんにく → 赤いスパイス → 水・ひよこ豆の粉 → とろとろ
import parts from '../../food_parts.js';
export default function(K){
const {THREE,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;const F=parts(K),Col=F.col;
const dice=(p,n,o)=>F.scatter(p,new THREE.BoxGeometry(.045,.032,.045),F.wet(0xffffff,{roughness:.3}),n,{R:.6,y:.09,H:.05,cols:[0xfaf6e4,0xf0ecc8,0xe6e6b8],s:[.7,.6],...o});
const s1=F.stage();F.pot(s1,.76,.4,0x8a4b2f);const on=dice(s1,420,{t0:.25,dur:1.2,seed:3});const ga=[0,1,2].map(i=>F.place(F.garlic(s1,.95),[V(-.25,.13,.15),V(.22,.13,.1),V(0,.13,-.25)][i],[0,i,0],.12+.16*i));const gd=F.scatter(s1,new THREE.BoxGeometry(.03,.02,.03),F.wet(0xfff8dc),120,{R:.55,y:.13,H:.05,seed:4});
const sp=F.powder(s1,2600,[0xc4200c,0xa81808,0xdb3a14],{R:.55,y:.14,H:.1,t0:.7,dur:1.6,seed:5});const spoon=F.spoon(s1);const liq=F.liquid(s1,.7,0xb5381a,.3,{roughness:.2});const w=F.pour(s1,0xbfe3f2,{op:.75,w:1.4});
const pw=F.powder(s1,2600,[0xf2d896,0xe9ca7e,0xf7e4b0],{R:.42,y:.3,H:.2,t0:1.7,dur:1.4,seed:6});const st=F.steam(s1,{n:12,r:.45,y:.3,op:.3});const bb=F.bubbles(s1,12,0xc9672a,.55);
const blob=[...Array(9)].map((_,i)=>{const a=i*2.4,d=.5*Math.sqrt((i+.5)/9);return mesh(new THREE.SphereGeometry(.09,20,12,0,6.284,0,Math.PI/2),liq.material,V(d*Math.cos(a),0,d*Math.sin(a)),s1)});
const dg=F.stage(),B=F.group(dg);const inT=F.tex(512,512,(x)=>{x.fillStyle='#c9ab84';x.fillRect(0,0,512,512);const r=F.rng(7);for(let i=0;i<2600;i++){x.fillStyle=i%3?'rgba(120,85,55,.45)':'rgba(235,215,180,.5)';x.beginPath();x.arc(r()*512,r()*512,1.5+3.2*r(),0,7);x.fill()}});const inM=()=>mat(0xffffff,{map:inT,roughness:.9,side:THREE.DoubleSide});
F.plate(B,.9,0x7a4a2a);{const g=new THREE.CircleGeometry(.8,64);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=1;i<p.count;i++)p.setY(i,.05+.02*Math.sin(i*.9));p.setY(0,.0);g.computeVertexNormals();mesh(g,inM(),V(0,.1,0),B)}
const C=F.group(B,V(-.08,.1,-.02));F.bowl(C,.52,.32,0x2e2320);const soup=F.liquid(C,.475,0xc06a28,.255,{roughness:.3});F.lump(.3,.03,.28,{amp:.14,freq:3,detail:20},F.wet(0xc87530,{roughness:.3}),V(0,.262,0),C);F.scatter(C,F.herbG(),F.herbM(),9,{R:.16,y:.3,H:.02,flat:true,cols:F.GREEN,s:[.6,.3],seed:4});F.scatter(C,new THREE.TorusGeometry(.032,.011,8,16),F.wet(0x3f9a35),7,{R:.3,y:.29,flat:false,seed:9});
for(let i=0;i<3;i++){const g=new THREE.CylinderGeometry(.075,.075,.55,24,1,true);const o=mesh(g,inM(),V(.6-.02*i,.19+(i===2?.11:0),[.3,.13,.21][i]),B);o.rotation.set(Math.PI/2,0,1.0);const e=mesh(new THREE.TorusGeometry(.045,.018,8,20),inM(),o.position.clone(),B)}
return F.quiz({rank:42,items:[['m1',.3,'玉ねぎ'],['m2',.3,'にんにく'],['m3',.8,'真っ赤なスパイス'],['m4',1.6,'ひよこ豆の粉']],
 shots:{m1:['tp','lem'],m2:['Q','cream'],m3:['tp','rose'],g1:['Q','lav',.97,.92,.5],m4:['Hi','sky',.98,.92],mix:['tp','mint',1,.92]},
 stages:[[['m1','m2','m3','g1','m4','mix'],s1,(id,u,t)=>{const a=F.at('m1'),b=F.at('m2'),c=F.at('m3'),d=F.at('m4'),e=F.at('mix');const lv=clamp((d-.5)/1.0),th=eio(e/2);
  on.visible=lv<.9;on.at(a);on.material.color.set(0xffffff).lerp(Col(0xf0b660),clamp((a-1.6)/2)).lerp(Col(0xc4461c),clamp((c-1.8)/1.6));on.rotation.y=.5*Math.max(0,a-1.6)*(c<0||c>2?.8:.8);
  F.drops(ga,b);ga.forEach(g=>g.o.visible=g.o.visible&&b<1.25);gd.visible=b>1.2&&lv<.9;gd.at(99);gd.rotation.y=on.rotation.y;gd.material.color.copy(on.material.color);
  sp.visible=c>0&&lv<.7;sp.at(c);sp.rotation.y=on.rotation.y;spoon.visible=(a>1.7&&b<0)||(c>2.5&&d<0)||(e>0);F.stir(spoon,t,.36,.16+(e>0?.2:0));
  w.at(d,.1,1.5,.34);liq.visible=lv>.01;const y=lerp(.08,.33,eout(lv));liq.position.y=y;liq.wave(t,.008*(1-th),e>0?.012:0);liq.material.color.set(0xb5341a).lerp(Col(0xc87530),clamp((d-2.6)/1.2)*.6+.4*th);pw.visible=d>1.6&&e<.9;pw.at(d);pw.position.y=-.25*clamp(e/.9);
  bb(t,y,lv*(1-th));blob.forEach((o,i)=>{const f=(t*.8+i*.37)%1;o.visible=th>.35&&f<.85;o.position.y=y-.02;const k=Math.sin(Math.PI*f/.85);o.scale.set(.6+.5*f,.75*k+.01,.6+.5*f)});st(t,a>1.6?.9:0)}]],
 dish:{g:dg,B,up:(v,t)=>soup.wave(t,.002)}})}
