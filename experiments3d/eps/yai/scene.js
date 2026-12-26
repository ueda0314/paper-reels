// 屋井先蔵と乾電池（明治時代）
import kit from '../../battery_kit.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const B=kit(K);const {group,metal,glass,cyl,glow,cue,scr,pop,plate}=B;
const wood=mat(0x7a4a24),dark=mat(0x2b2118),stone=mat(0xb9b2a5);
const Y=person({pos:V(0,0,0),shirt:0x3b4a78,pants:0x2b2d42,hair:0x1c1512,seated:false});
// 学校の門（格子の門が閉まる）
const gate=group();for(const z of [-1.25,1.25]){rbox(.36,2.5,.36,.03,stone,V(-1.3,1.25,z),gate);rbox(.46,.12,.46,.03,stone,V(-1.3,2.55,z),gate)}
const doors=[-1,1].map(sd=>{const h=group(gate,V(-1.3,0,sd*1.07));const n=5;for(let i=0;i<=n;i++)limb(V(0,.12,-sd*i*.205),V(0,1.75,-sd*i*.205),.026,dark,h);for(const y of [.2,1.0,1.65])limb(V(0,y,0),V(0,y,-sd*1.03),.03,dark,h);return {h,sd}});
const sign=plate('入学試験',.92,.3,doors[0].h,V(-.05,1.32,.53));sign.rotation.y=-Math.PI/2;
// 時計
const clk=group();const tower=group(clk,V(.56,0,-.1));rbox(.95,2.0,.5,.05,wood,V(0,1.0,0),tower);rbox(1.1,.12,.6,.03,dark,V(0,2.02,0),tower);
const face=cyl(.38,.04,mat(0xfdf8ea),V(0,1.52,.26),tower);face.rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.39,.03,12,48),metal(0xd9a441),V(0,1.52,.28),tower);
for(let i=0;i<12;i++){const a=i*Math.PI/6;const m=rbox(.018,.06,.01,.003,dark,V(Math.sin(a)*.32,1.52+Math.cos(a)*.32,.285),tower);m.rotation.z=-a}
const hand=(l,w)=>{const g=group(tower,V(0,1.52,.3));rbox(w,l,.012,.004,dark,V(0,l/2-.03,0),g);return g};const hm=hand(.3,.022),hh=hand(.2,.034);
rbox(.5,.75,.02,.02,mat(0x1b120b),V(0,.62,.25),tower);const pend=group(tower,V(0,.98,.28));limb(V(0,0,0),V(0,-.5,0),.012,metal(0xd9a441),pend);const pb=cyl(.09,.03,metal(0xd9a441),V(0,-.52,0),pend);pb.rotation.x=Math.PI/2;
// 液体の電池（ガラスびん）
function jar(parent,p,s=1){const g=group(parent,p);g.scale.setScalar(s);const gl=glass(.22);cyl(.34,.8,gl,V(0,.42,0),g).castShadow=false;const rimr=mesh(new THREE.TorusGeometry(.34,.02,10,48),glass(.5),V(0,.82,0),g);rimr.rotation.x=Math.PI/2;
 const lm=new THREE.MeshStandardMaterial({color:0x3f8fd0,transparent:true,opacity:.62,roughness:.15});const liq=cyl(.315,.6,lm,V(0,.33,0),g);liq.castShadow=false;
 cyl(.05,.95,mat(0x23252e),V(.13,.55,0),g);rbox(.09,.95,.03,.01,metal(0x9aa7b5),V(-.14,.55,0),g);
 const cl=[];for(const x of [.13,-.14]){const m=metal(0xd9a441,.3);cl.push(m);rbox(.13,.09,.1,.02,m,V(x,1.03,0),g);limb(V(x,1.06,0),V(x*2.6,1.3,0),.015,mat(x>0?0xc1121f:0x222222),g)}
 g.lm=lm;g.cl=cl;g.liq=liq;return g}
const J1=jar(clk,V(-.55,.0,.65),.75);
const wire=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.45,.8,.65),V(-.2,1.1,.6),V(.0,.5,.5),V(.1,.4,.3)]),30,.014,8),mat(0xc1121f),null,clk);
const leak=group();const tb=rbox(2.2,.1,1.3,.03,wood,V(0,.55,0),leak);rbox(.2,.5,1,.02,wood,V(-.85,.27,0),leak);rbox(.2,.5,1,.02,wood,V(.85,.27,0),leak);
const J2=jar(leak,V(0,.6,0),1.15);const pud=cyl(1,.012,new THREE.MeshStandardMaterial({color:0x3f8fd0,transparent:true,opacity:.6,roughness:.1}),V(.1,.61,.2),leak);
const drops=B.puffs(7,leak,mat(0x3f8fd0,{roughness:.1}),.035);const rust=B.puffs(26,leak,mat(0x3f8f6b,{roughness:1}),.035);
const ice=[...Array(16)].map((_,i)=>{const o=mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshStandardMaterial({color:0xe8f7ff,transparent:true,opacity:.85,roughness:.1}),null,leak);const a=i*2.4;o.position.set(Math.cos(a)*.4,.68+(i%6)*.15,Math.sin(a)*.4);o.scale.set(.6,1.4,.6);o.rotation.set(a,a*2,0);return o});
const snow=B.puffs(40,leak,glow(0xffffff,.4),.022);
// パラフィン
const wax=group();cyl(.62,.55,metal(0x6b4a34,.4),V(0,.5,0),wax);const wl=cyl(.57,.03,mat(0xfff3cf,{roughness:.2}),V(0,.775,0),wax);cyl(.75,.22,mat(0x8a8276),V(0,.11,0),wax);const wf=B.fire(wax,V(0,.12,.55),6,.4);
const rod=group(wax,V(0,1.7,0));cyl(.13,1.1,mat(0x1a1a1f,{roughness:.9}),V(0,0,0),rod);cyl(.15,.1,metal(0xd9a441),V(0,.58,0),rod);const coat=cyl(.155,.85,new THREE.MeshStandardMaterial({color:0xffedb8,transparent:true,opacity:.75,roughness:.15}),V(0,-.14,0),rod);const wd=B.puffs(3,rod,mat(0xffedb8,{roughness:.2}),.04);
// 屋井乾電池
const dry=group();const D1=B.battery(.4,1.35,dry,V(.0,.45,0),{label:'乾電池',body:'#8c1c13',top:'#e9c46a',fg:'#fff3d6'});cyl(.65,.45,mat(0xffffff),V(0,.225,0),dry);const J3=jar(dry,V(-.85,.0,.35),.7);const noJ=B.batsu(.18,dry,V(-.85,.45,.8));
// 特許
const pat=group();const paper=plate('特許\n願',.95,1.2,pat,V(.55,1.15,0),{bg:0xfff8e6});rbox(.6,.55,.6,.03,wood,V(.55,.27,-.1),pat);
const purse=group(pat,V(-.05,.0,.75));const pm=mat(0x8a5a2b);purse.visible=false;const ps=mesh(new THREE.SphereGeometry(.24,32,24),pm,V(0,.2,0),purse);ps.scale.set(1,.8,.7);
// 3人の発明
const tri=group();const T=[['屋井','#8c1c13',-.78],['ガスナー','#20344f',0],['ヘレセンス','#2f5d3a',.78]].map(([l,c,x],i)=>{const h=i?.3:.55;cyl(.34,h,mat(0xffffff),V(x,h/2,0),tri);const b=B.battery(.25,.9,tri,V(x,h,0),{label:l,body:c,top:'#e9c46a'});return b});
const SHOTS={
 hook:[V(-7.6,2.6,5.0),V(-.5,1.62,.12),V(-6.6,2.4,4.2),V(-.5,1.65,.12),'dark',38],
 late:[V(-7.6,2.5,4.4),V(-.3,1.6,.1),V(-6.4,2.3,3.5),V(-.5,1.65,.1),'gray',38],
 clock:[V(-1.6,2.4,7.6),V(-.02,1.38,0),V(-1.0,2.2,7.1),V(-.02,1.4,0),'cream',38],
 leak:[V(1.4,2.4,5.2),V(0,1.12,0),V(.9,2.1,4.6),V(0,1.15,0),'sky',38],
 wax:[V(-1.4,3.0,7.6),V(0,1.36,0),V(-.9,2.8,7.1),V(0,1.36,0),'cream',38],
 done:[V(1.4,2.2,6.8),V(-.12,1.15,0),V(.9,2.0,5.9),V(-.1,1.15,0),'mint',38],
 patent:[V(-1.2,2.4,7.8),V(0,1.6,0),V(-.8,2.3,7.4),V(0,1.6,0),'gray',38],
 world:[V(-1.0,2.0,7.3),V(0,.95,0),V(-.4,1.9,6.7),V(0,.95,0),'lav',38],
 goiku:B.GOIKU_SHOT,cite:B.GOIKU_SHOT,
};
function update(id,u,t,s){const L={};const tag=B.tagger(L,u);const g=['goiku','cite','outro'].includes(id);
 B.GOIKU.visible=g;gate.visible=['hook','late'].includes(id);clk.visible=id==='clock';leak.visible=id==='leak';wax.visible=id==='wax';dry.visible=id==='done';pat.visible=id==='patent';tri.visible=id==='world';
 Y.g.visible=['hook','late','clock','patent'].includes(id);Y.g.position.set(0,0,0);Y.g.rotation.set(0,0,0);Y.head.rotation.set(0,0,0);Y.pose(0,.3,.5);Y.pose(1,.3,.5);
 const shut=k=>doors.forEach(({h,sd})=>h.rotation.y=sd*1.45*(1-k));
 const run=(k,on)=>{Y.g.position.y=on?.09*Math.abs(Math.sin(t*11)):0;const w=on?Math.sin(t*11):0;Y.pose(0,.5+.8*w,1.3);Y.pose(1,.5-.8*w,1.3);Y.g.rotation.z=on?.12:0};
 if(id==='hook'){shut(eio((u-.5)/.6));const on=u<1.5;run(0,on);Y.g.position.x=lerp(1.6,-.55,eout(u/1.5));if(!on){Y.pose(0,1.2,.5);Y.pose(1,1.2,.5);Y.head.rotation.x=.12*Math.sin((u-1.5)*5)*Math.exp(-(u-1.5)*.6)}
  tag('a','ガシャン！','',scr(-.35,.3),1.0,{bub:true,end:2.4});tag('b','間に合わなかった…','',scr(.25,.3),2.6,{bub:true,sc:.85})}
 if(id==='late'){const a=cue(s,'学校の'),b=cue(s,'遅刻し');shut(eio((u-b+.5)/.6));const on=u<b;run(0,on);Y.g.position.x=lerp(3.2,-.5,clamp(u/b));if(!on){Y.head.rotation.z=.35*eio((u-b-.3)/.6);Y.pose(0,.05,.1);Y.pose(1,.05,.1)}
  tag('n','屋井先蔵（やい さきぞう）','',scr(0,-.56),cue(s,'屋井'),{sc:1.05});tag('c','遅刻…','',scr(.2,.3),b+.2,{bub:true})}
 if(id==='clock'){Y.g.position.set(-.62,0,-.3);Y.g.rotation.y=Math.PI*.72;const a=cue(s,'電気で');Y.pose(0,.75+.1*Math.sin(t*4),.3);hm.rotation.z=-t*2.2;hh.rotation.z=-t*2.2/12-1;pend.rotation.z=.28*Math.sin(t*Math.PI*2);
  tag('a','電池','y',scr(-.45,-.56),a,{sc:1.15});tag('b','電気時計','',scr(.4,-.56),a+.5,{sc:1.15})}
 if(id==='leak'){const a=cue(s,'中身が'),b=cue(s,'薬品'),c=cue(s,'金具'),d=cue(s,'冬には');const q=eio((u-b)/1.4),f=eio((u-d)/.9);pud.visible=q>0;pud.scale.set(.8*q+.001,1,.5*q+.001);
  drops.forEach((o,i)=>{const k=((u-b)*.9+i/7)%1;o.visible=u>b&&u<d;const an=i*1.9;o.position.set(Math.cos(an)*.41,1.5-k*.88,Math.sin(an)*.41)});
  rust.forEach((o,i)=>{const k=clamp((u-c-.05*i)/.4);o.visible=k>0;const x=i%2?.15:-.16;const an=i*2.4;o.position.set(x+Math.cos(an)*.075,1.79+.05*Math.sin(i*3.1),Math.sin(an)*.065);o.scale.setScalar(Math.max(.01,k*(.7+.5*((i*7)%5)/5)))});
  J2.cl.forEach(m=>m.color.set(0xd9a441).lerp(new THREE.Color(0x4c7a5c),eio((u-c)/1)));J2.lm.color.set(0x3f8fd0).lerp(new THREE.Color(0xe3f5ff),f);J2.lm.opacity=.62+.3*f;pud.material.color.copy(J2.lm.color);
  ice.forEach((o,i)=>{const k=back((u-d-.04*i)/.4);o.visible=u>d;o.scale.set(.6*k+.001,1.4*k+.001,.6*k+.001)});snow.forEach((o,i)=>{o.visible=u>d-.3;const k=(t*.35+i*.137)%1;o.position.set(((i*.618)%1-.5)*2.6,2.6-k*2.4,((i*.377)%1-.5)*1.4+.3)});
  tag('a','中は液体','y',scr(.55,-.02),a,{end:b,sc:1.1});tag('b','もれる','',scr(-.45,-.56),b,{sc:1.2});tag('c','金具が腐る','',scr(.55,.28),c,{end:d});tag('d','凍る','',scr(.45,-.56),d,{sc:1.2})}
 if(id==='wax'){const a=cue(s,'パラフィン'),b=cue(s,'炭素の'),c=cue(s,'しみこ');const dn=eio((u-c+1.2)/.8)-eio((u-c-.3)/.9);rod.position.y=lerp(1.68,1.12,dn);coat.visible=u>c-.2;rod.visible=true;wf.set(.45,t);wl.position.y=.775+.004*Math.sin(t*5);
  wd.forEach((o,i)=>{const k=((u-c-1.1)*.7+i/3)%1;o.visible=u>c+1.1;o.position.set((i-1)*.08,-.58-k*.5,.05);});
  tag('a','パラフィン（ろうの仲間）','y',scr(0,-.56),a,{sc:1.05});tag('b','炭素の棒','',scr(.5,.14),b,{sc:1.1})}
 if(id==='done'){const a=cue(s,'「屋井');J3.visible=true;pop(noJ,(u-.6)/.35);pop(D1,(u-a)/.5);D1.rotation.y=.4*Math.sin((u-a)*1.2);tag('a','弱点を克服','teal',scr(0,-.56),a+.6,{sc:1.05})}
 if(id==='patent'){const b=cue(s,'出願');Y.g.position.set(-.55,0,-.2);Y.g.rotation.y=Math.PI*.7;Y.head.rotation.z=u<b?.22:0;Y.pose(0,u<b?.2:1.5,.4);Y.pose(1,u<b?.2:1.5,.4);const y=Math.round(lerp(1887,1892,clamp((u-1)/(b+.5-1))));L['y'+y]=[y+'年ごろ','y',scr(.42,.3),1,0,1.25];if(y>=1892){delete L['y'+y];L.yy=['1892年','y',scr(.42,.3),1,0,1.45]}
  paper.position.y=1.15+.03*Math.sin(t*2);ps.scale.y=.8*(1-.45*eio((u-.2)/.8));tag('p','お金がない…','',scr(-.35,.31),.3,{bub:true,sc:.85,end:b});tag('q','やっと出願！','',scr(-.35,.31),b+.1,{bub:true,sc:.85})}
 if(id==='world'){T.forEach((b,i)=>{pop(b,(u-.3-i*.5)/.4);b.rotation.y=.15*Math.sin(t+i)});['日本','ドイツ','デンマーク'].forEach((n,i)=>tag('n'+i,n,i?'':'y',scr([-.6,0,.6][i],-.56),.5+i*.5,{sc:1.0}))}
 if(g){B.gauge.visible=id==='goiku';B.goiku(id==='goiku'?u:6,L,s);if(id!=='goiku'){delete L.g;delete L.i}}
 return L}
return {SHOTS,update}
}
