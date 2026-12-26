// リチウムイオン電池の誕生（ウィッティンガム → グッドイナフ → 吉野彰）
import kit from '../../battery_kit.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const B=kit(K);const {group,metal,glass,cyl,glow,cue,scr,pop,plate,reach}=B;
const steel=metal(0x8b93a0,.35),white=mat(0xf4f6f8),deskM=mat(0xd5dbe3);
const P=person({pos:V(0,0,0),shirt:0xf4f6f8,pants:0x3d405b,hair:0x3a2a1c,seated:false});
const Q=person({pos:V(0,0,0),shirt:0xf4f6f8,pants:0x2b2d42,hair:0x8a8f98,glasses:true,seated:false});
const FM=person({pos:V(0,0,0),shirt:0xc1121f,pants:0x1d1f2b,seated:false});
const hel=mesh(new THREE.SphereGeometry(.4,40,24,0,Math.PI*2,0,Math.PI*.45),mat(0xe63946,{roughness:.25}),V(0,.04,0),FM.head);const brim=cyl(.47,.03,mat(0xb5202d),V(0,.1,0),FM.head);
const ext=group(FM.arms[0].hand,V(0,-.2,0));cyl(.1,.42,mat(0xe63946,{roughness:.25}),V(0,-.12,0),ext);cyl(.04,.1,mat(0x111111),V(0,.13,0),ext);
const desk=group();rbox(2.5,.1,1.1,.03,deskM,V(0,.9,0),desk);for(const x of [-1.1,1.1])rbox(.1,.88,.9,.02,mat(0x8d99ae),V(x,.44,0),desk);
// 平たい電池（試験用）
function cell(parent,p,col,l){const g=group(parent,p);rbox(1.0,.2,.62,.05,mat(col,{roughness:.35,metalness:.2}),V(0,.1,0),g);for(const x of [-.25,.25])rbox(.12,.05,.1,.01,metal(0xdfe3e8),V(x,.12,-.34),g);const pl=plate(l,.8,.15,g,V(0,.1,.31),{bg:col,fg:'#fff',d:.02});return g}
// 落下試験
const rig=group();rbox(2.4,.2,1.4,.04,mat(0x5b616b),V(0,.1,0),rig);for(const x of [-.95,.95])limb(V(x,.2,-.35),V(x,2.35,-.35),.05,steel,rig);limb(V(-.95,2.33,-.35),V(.95,2.33,-.35),.05,steel,rig);
const old=cell(rig,V(0,.2,0),0x8a5a2b,'金属リチウムの電池'),neu=cell(rig,V(0,.2,0),0x1f7a63,'新しい電池');const ball=mesh(new THREE.SphereGeometry(.24,48,32),metal(0x4a505b,.25),V(0,1.94,0),rig);
const mg=group(rig,V(0,2.24,-.17));rbox(.3,.14,.5,.03,mat(0xc1121f),V(0,0,0),mg);const rf=B.fire(rig,V(0,.4,.05),12,1.25);const ok=B.maru(.22,rig,V(.0,1.35,.1));const dust=B.puffs(10,rig,mat(0xe4e4e4,{transparent:true,opacity:.5}),.07);
// 金属リチウム
const li=group();cyl(.62,.55,white,V(.45,.27,.1),li);const ing=group(li,V(.45,.8,.1));rbox(.7,.34,.42,.05,metal(0xe3e8ee,.22),V(0,0,0),ing);const li2=plate('Li',.3,.26,ing,V(0,0,.215),{bg:0xe3e8ee,d:.02});
// 火事
const lab=group();const fd=group(lab,V(-.35,0,0));rbox(1.3,.1,.9,.03,deskM,V(0,.9,0),fd);for(const x of [-.55,.55])rbox(.08,.88,.7,.02,mat(0x8d99ae),V(x,.44,0),fd);const fb=cell(fd,V(0,.95,0),0x8a5a2b,'試作の電池');const ff=B.fire(fd,V(0,1.1,.05),12,1.3);const foam=B.puffs(26,lab,mat(0xffffff,{transparent:true,opacity:.85}),.07);
const bill=plate('特別な消火剤の\n代金を払って',1.1,.55,lab,V(-.45,2.0,.5),{bg:0xffffff});
// プラス極・マイナス極
const ele=group();const pos=group(ele,V(.52,0,0)),neg=group(ele,V(-.52,0,0));rbox(.55,1.25,.55,.06,mat(0x274690,{roughness:.35}),V(0,.9,0),pos);rbox(.55,1.25,.55,.06,metal(0xe3e8ee,.22),V(0,.9,0),neg);for(const g of [pos,neg])rbox(.8,.26,.8,.05,white,V(0,.13,0),g);
const pp=plate('＋',.36,.36,pos,V(0,1.1,.285),{bg:0x274690,fg:'#fff',d:.02}),np=plate('−',.36,.36,neg,V(0,1.1,.285),{bg:0xe3e8ee,d:.02});const nf=B.fire(neg,V(0,1.55,.0),9,.8);const v4=B.bolt(.2,ele,V(.52,1.95,.1));
// 材料を次々と試す
const smp=group();const SC=[0xe9c46a,0x5b616b,0x3a3d47,0x4a4e59,0x24262e];const S=SC.map((c,i)=>{const g=group(smp,V((i-2)*.42,.95,.25));rbox(.3,.2,.3,.03,mat(c,{roughness:i?.9:.4}),V(0,.1,0),g);g.x=i<4?B.batsu(.09,g,V(0,.42,.05)):B.maru(.1,g,V(0,.42,.05));return g});
// スマホ・車・メダル
const now=group();const phone=group(now,V(-.88,.95,.35));rbox(.46,.92,.06,.05,mat(0x15171f,{roughness:.2}),V(0,0,0),phone);const scrn=mesh(new THREE.PlaneGeometry(.4,.82),glow(0x4aa8ff,.6),V(0,0,.034),phone);rbox(.2,.34,.012,.01,glow(0x23d5ab,.8),V(0,0,.04),phone);
const ev=B.car(now,V(.35,0,-.5),{col:0x2a9d8f});ev.scale.setScalar(.58);const med=group(now,V(0,1.05,.7));const mc=cyl(.42,.06,metal(0xf2b92c,.22),V(0,0,0),med);mc.rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.42,.035,12,48),metal(0xffd45e,.2),V(0,0,0),med);const mst=plate('化学賞',.52,.2,med,V(0,0,.045),{bg:0xf2b92c,d:.012});for(const x of [-1,1])limb(V(0,.42,0),V(x*.2,.8,-.05),.045,mat(0x26547c),med);
// フック用のスマホ
const hp=group();const ph=group(hp,V(0,.62,0));rbox(1.0,.1,1.0,.05,mat(0x15171f),V(0,-.5,0),ph).visible=false;
const SHOTS={
 hook:[V(-1.6,2.5,9.3),V(0,1.05,0),V(-1.0,2.2,8.6),V(0,1.0,0),'dark',38],
 li:[V(-.9,2.4,8.0),V(0,1.66,0),V(-.5,2.3,7.5),V(0,1.66,0),'cream',38],
 fire:[V(-.8,2.5,7.9),V(.1,1.5,0),V(-.5,2.4,7.3),V(.1,1.5,0),'rose',38],
 good:[V(-1.2,2.3,6.9),V(0,1.25,0),V(-.7,2.1,6.4),V(0,1.27,0),'lav',38],
 yoshino:[V(.3,2.7,7.0),V(0,1.55,0),V(.2,2.5,6.2),V(0,1.5,0),'mint',38],
 test:[V(-1.8,2.5,9.3),V(0,1.03,0),V(-1.2,2.3,8.7),V(0,1.0,0),'dark',38],
 result:[V(-1.2,2.3,8.7),V(0,1.0,0),V(-.7,1.9,6.6),V(0,.85,0),'dark',38],
 word:[V(-1.9,2.3,6.9),V(.05,1.76,0),V(-1.6,2.2,6.4),V(.05,1.78,0),'cream',38],
 now:[V(-.6,2.2,7.6),V(0,.98,0),V(-.2,2.0,7.0),V(0,1.0,0),'sky',38],
 goiku:B.GOIKU_SHOT,cite:B.GOIKU_SHOT,
};
const ON={hook:[rig],li:[li],fire:[lab],good:[ele],yoshino:[desk,smp],test:[rig],result:[rig],word:[],now:[now]};
function update(id,u,t,s){const L={};const tag=B.tagger(L,u);const g=['goiku','cite','outro'].includes(id);
 for(const o of [rig,li,lab,ele,desk,smp,now,hp])o.visible=(ON[id]||[]).includes(o);B.GOIKU.visible=g;P.g.visible=['li','fire'].includes(id);Q.g.visible=['yoshino','word'].includes(id);FM.g.visible=id==='fire';
 for(const o of [P,Q,FM]){o.g.position.set(0,0,0);o.g.rotation.set(0,0,0);o.head.rotation.set(0,.05*Math.sin(t*.9),.03*Math.sin(t*1.3));o.pose(0,.35,.7);o.pose(1,.35,.7)}
 rf.set(0,t);ff.set(0,t);nf.set(0,t);ok.visible=false;dust.forEach(o=>o.visible=false);old.visible=false;neu.visible=true;
 const REST=.64,TOP=1.94;const drop=k=>{if(k<0)return TOP;const f=.42;if(k<f)return lerp(TOP,REST,(k/f)**2);const b=k-f;return REST+.16*Math.abs(Math.sin(b*9))*Math.exp(-b*4.5)};
 if(id==='hook'){const at=1.9;ball.position.y=drop(u-at);ball.position.x=0;const k=u-at-.42;dust.forEach((o,i)=>{o.visible=k>0&&k<.8;const a=i*.63;o.position.set(Math.cos(a)*(.3+k*.9),.45+k*.3,Math.sin(a)*(.2+k*.6));o.scale.setScalar(Math.max(.01,1-k))});tag('a','鉄の玉','',scr(.48,.2),.2,{sc:1.15,end:at});tag('b','電池','y',scr(0,-.56),.4,{sc:1.2})}
 if(id==='li'){P.g.position.set(-.55,0,-.2);P.g.rotation.y=Math.PI*.75;P.pose(0,1.1,.5);const a=cue(s,'「リチ');ing.visible=u>a-.2;pop(ing,(u-a+.2)/.4);ing.rotation.y=.5*Math.sin(t*1.1);tag('p','もっと強い電池を！','',scr(-.2,.31),1.0,{bub:true,sc:.9});tag('a','リチウム','y',scr(.38,-.56),a,{sc:1.25})}
 if(id==='fire'){const a=cue(s,'よく燃える'),b=cue(s,'消防隊'),c=cue(s,'ついに');P.g.position.set(.75,0,-.55);P.g.visible=u<b;P.pose(0,2.4+.2*Math.sin(t*12),.3);P.pose(1,2.4+.2*Math.sin(t*12+2),.3);
  const cyc=u<b?eout((u-a)/.5):u<c?clamp(1.1-Math.abs(((u-b-.4)%1.5)-.1)*1.5):0;ff.set(cyc,t);const x=lerp(2.6,.95,eout((u-b+.5)/.7));FM.g.position.set(x,u<b+.3?.06*Math.abs(Math.sin(t*12)):0,.0);FM.g.visible=u>b-.5;FM.pose(0,1.15,.1);
  foam.forEach((o,i)=>{const k=(t*1.5+i/26)%1;o.visible=u>b+.2&&u<c;o.position.set(lerp(x-.75,-.3,k)+.0,1.25+.1*Math.sin(i*5)+.15*Math.sin(k*3),.1*Math.sin(i*9)*(1+k*2));o.scale.setScalar(.4+1.6*k)});
  bill.visible=u>c+.4;pop(bill,(u-c-.4)/.4);bill.position.set(-.35,1.95,.4);if(u>c){FM.pose(1,1.5,.1);FM.pose(0,.2,.2)}
  tag('n','消防隊が何度も出動','',scr(0,-.56),b,{sc:1.05})}
 if(id==='good'){const a=cue(s,'4ボルト'),b=cue(s,'残る');v4.visible=false;v4.position.y=1.95+.03*Math.sin(t*4);tag('a','グッドイナフの発見','',scr(.0,-.56),.4,{sc:1.0,end:b});tag('v','4ボルト！','y',scr(.4,.3),a+.1,{sc:1.15});nf.set(.9*eout((u-b)/.5),t);tag('b','金属リチウムが燃えやすい','red',scr(0,-.56),b,{sc:1.05})}
 if(id==='yoshino'){Q.g.position.set(0,0,-.75);Q.g.rotation.y=Math.PI/2;const a=cue(s,'電気を'),b=cue(s,'炭素の'),c=cue(s,'次々');const T=[a+.5,b+.2,b+.8,c-.1,c+.45];S.forEach((g,i)=>{const k=u-T[i];g.position.y=.95+.22*Math.max(0,Math.sin(Math.PI*clamp(k/.5)));pop(g.x,(k-.3)/.3)});const h=S[T.filter(x=>u>x).length-1]||S[2];Q.head.rotation.y=0;const hz=h.position.x;Q.arms[0].a.rotation.set(0,0,-1.25);Q.arms[0].fore.rotation.set(0,0,-.25);Q.arms[1].a.rotation.set(0,0,-1.25);Q.arms[1].fore.rotation.set(0,0,-.25);Q.g.rotation.y=Math.PI/2+.25*hz;
  tag('n','吉野彰','',scr(-.62,.2),.4,{sc:1.05});tag('a','電気を通すプラスチック','y',scr(0,-.56),a,{end:b-.1});tag('b','いろいろな炭素の材料','y',scr(0,-.56),b)}
 if(id==='test'){const b=cue(s,'金属リチウムの'),c=cue(s,'では、');const at=b+.25;old.visible=u<c;neu.visible=!old.visible;ball.position.y=u<c?drop(u-at):lerp(REST,TOP,eio((u-c)/.8));rf.set(u<c?clamp((u-at-.42)/.35):0,t);ball.position.x=0;
  tag('a','金属リチウムの電池','',scr(0,-.56),.8,{sc:1.05,end:c-.2});tag('b','新しい電池','teal',scr(0,-.56),c,{sc:1.2});tag('q','？','y',scr(.5,.05),c+.8,{sc:2})}
 if(id==='result'){ball.position.y=drop(u-.0);const k=u-.42;dust.forEach((o,i)=>{o.visible=k>0&&k<.8;const a=i*.63;o.position.set(Math.cos(a)*(.3+k*.9),.45+k*.3,Math.sin(a)*(.2+k*.6));o.scale.setScalar(Math.max(.01,1-k))});ok.position.set(.62,1.35,.2);pop(ok,(u-1.3)/.35);tag('a','火は出ない','teal',scr(0,-.56),1.3,{sc:1.3})}
 if(id==='word'){Q.g.position.set(.15,0,0);Q.g.rotation.y=.55;Q.head.rotation.x=.05*Math.sin(t*4);Q.pose(0,1.0+.12*Math.sin(t*3),.7);tag('b','誕生したのは、この瞬間','',scr(-.05,.31),cue(s,'この安全'),{bub:true,sc:.9});tag('n','吉野彰','',scr(0,-.56),.2,{sc:1.1})}
 if(id==='now'){const a=cue(s,'スマホ'),b=cue(s,'電気自'),c=cue(s,'2019');phone.visible=ev.visible=u<c;pop(phone,(u-.15)/.4);ev.visible=u<c&&u>b-.3;ev.position.x=lerp(2.8,.38,eout((u-b+.3)/.8));ev.wh.forEach(w=>w.rotation.y=t*6);if(u>=c)phone.visible=false;med.visible=u>c;pop(med,(u-c)/.5);med.rotation.y=.5*Math.sin((u-c)*1.6);
  tag('y','1991年 発売','y',scr(0,-.56),.2,{sc:1.15,end:c-.2});['ウィッティンガム','グッドイナフ','吉野彰'].forEach((n,i)=>tag('w'+i,n,'',scr([-.52,.14,.68][i],-.56),c+.6+i*.4,{sc:.88}))}
 if(g){B.gauge.visible=id==='goiku';B.goiku(id==='goiku'?u:6,L,s);if(id!=='goiku'){delete L.g;delete L.i}}
 return L}
return {SHOTS,update}
}
