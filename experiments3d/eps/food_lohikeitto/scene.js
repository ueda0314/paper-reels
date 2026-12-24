// 料理クイズ: ロヒケイット（フィンランド） じゃがいも → にんじん・リーキ → 生クリーム → サーモン → ディル
import parts from '../../food_parts.js';
export default function(K){
const {THREE,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;const F=parts(K),Col=F.col;
const s1=F.stage();F.pot(s1,.76,.44,0x2f5f8f);const po=[0,1,2,3].map(i=>F.place(F.potato(s1,.95,i+1),[V(-.24,.06,.2),V(.25,.07,.14),V(-.02,.1,-.26),V(.04,.3,.02)][i],[0,i*1.3,.1*i],.12+.22*i));
const pc=F.chunks(s1,'potato',F.spots(15,.56,.3),{s:1.05});const car=F.scatter(s1,new THREE.CylinderGeometry(.075,.07,.035,20),F.wet(0xffffff,{roughness:.35}),22,{R:.56,y:.36,H:.03,flat:true,cols:[0xf07a1e,0xf58d33],t0:.3,dur:.8,seed:4});
const lk=F.scatter(s1,F.leekG(),F.wet(0xffffff,{roughness:.35}),30,{R:.56,y:.38,H:.03,flat:true,cols:[0xdff0b0,0x9ccc5a,0xf3f7d6],t0:1.5,dur:.9,s:[.9,.6],seed:5});
const br=F.liquid(s1,.7,0xf4e3a8,.3,{roughness:.18});const w1=F.pour(s1,0xfffdf2,{w:1.5});const bb=F.bubbles(s1,16,0xfff3cf),st=F.steam(s1,{n:14,r:.45,y:.45,op:.32});
const SP=F.spots(9,.5,.42,{a0:1});const sal=F.chunks(s1,'salmon',SP,{t0:.25,dt:.12,m:{roughness:.35,clearcoat:.6}});
const dil=F.scatter(s1,F.sprigG(),mat(0xffffff,{roughness:.8}),60,{R:.55,y:.44,H:.05,flat:true,cols:[0x3f8a2a,0x5aa53a,0x2f7022],s:[.8,.6],t0:.4,dur:1.5,seed:6});
const dg=F.stage(),B=F.group(dg);F.plate(B,.88,0x3f6f9a);const C=F.group(B,V(0,.05,0));F.bowl(C,.74,.36,0xfdfbf5);const soup=F.liquid(C,.675,0xfaeac2,.285,{roughness:.2});
F.chunks(C,'salmon',[V(-.2,.3,.12),V(.14,.31,.2),V(.02,.32,-.2),V(.33,.3,-.06),V(-.38,.3,-.12),V(-.02,.36,.02)],{s:1.05,m:{roughness:.4}});F.chunks(C,'potato',[V(-.35,.29,.3),V(.4,.29,.24),V(-.18,.29,-.38),V(.24,.29,-.38),V(.0,.29,.44)],{s:.95});
F.scatter(C,new THREE.CylinderGeometry(.07,.066,.03,20),F.wet(0xf07a1e,{roughness:.35}),11,{R:.56,y:.3,flat:true,seed:14});F.scatter(C,F.leekG(),F.wet(0xffffff,{roughness:.35}),12,{R:.56,y:.3,flat:true,cols:[0xdff0b0,0x9ccc5a],seed:15});F.scatter(C,F.sprigG(),mat(0xffffff),26,{R:.45,y:.32,H:.12,flat:true,cols:[0x3f8a2a,0x5aa53a],seed:16});
return F.quiz({rank:61,items:[['m1',.3,'じゃがいも'],['m2',.4,'にんじん'],['m2',1.6,'リーキ'],['m3',1.3,'生クリーム'],['m4',.4,'サーモン'],['m5',1.0,'ディル']],
 shots:{m1:['Q','cream'],m2:['tp','mint'],m3:['Hi','sky',1,.95],g1:['Q','lav',.97,.92,.5],m4:['tp','rose'],m5:['tp','lem',1.0,.92]},
 stages:[[['m1','m2','m3','g1','m4','m5'],s1,(id,u,t)=>{const a=F.at('m1'),b=F.at('m2'),c=F.at('m3'),d=F.at('m4');F.drops(po,a);po.forEach(p=>p.o.visible=p.o.visible&&b<0);pc.at(b<0?-1:99);car.visible=lk.visible=b>=0;car.at(b);lk.at(b);const lv=c<0?0:clamp((c+.2)/.8);br.visible=lv>.01;const y=lerp(.12,.36,eout(lv));br.position.y=y;br.wave(t,.01);const cr=clamp((c-1.5)/1.3);br.material.color.set(0xf0d98c).lerp(Col(0xfaeac2),cr);w1.at(c,1.0,2.9,y);bb(t,y,c>0?1:0);st(t,c>0?1:0);
  sal.at(d);const k=clamp((d-1.6)/1.6);sal.m.color.set(0xffffff).lerp(Col(0xffe3d2),k);sal.L.forEach((q,i)=>q.o.position.y-=.05*k-.006*Math.sin(t*4+i));dil.visible=id==='m5';dil.at(F.at('m5'))}]],
 dish:{g:dg,B,up:(v,t)=>soup.wave(t,.003)}})}
