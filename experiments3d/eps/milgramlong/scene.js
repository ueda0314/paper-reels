// 横動画・長尺版：ミルグラムの服従実験（約10分）
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person}=K;
const hash=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
// ================= 実験室（先生役の部屋 | 壁 | 生徒役の部屋）
const set=new THREE.Group();scene.add(set);
const legM=mat(0x3d405b),tableM=mat(0xd9a066),wallM=mat(0xf7f3ea,{roughness:.8}),chairM=mat(0x8d99ae),strapM=mat(0x5c4033),dkM=mat(0x22223b);
const table=new THREE.Group();set.add(table);
rbox(0.8,0.07,1.9,0.03,tableM,V(0.2,0.78,0),table);
for(const [x,z] of [[-0.15,-0.85],[0.55,-0.85],[-0.15,0.85],[0.55,0.85]])rbox(0.06,0.76,0.06,0.02,legM,V(x,0.38,z),table);
function seat(o,pos,rotY=0){const g=new THREE.Group();g.position.copy(pos);g.rotation.y=rotY;set.add(g);
 rbox(0.6,0.08,0.6,0.04,chairM,V(0.05,0.66,0),g);rbox(0.08,0.75,0.6,0.04,chairM,V(0.38,1.05,0),g);
 for(const [x,z] of [[-0.2,-0.25],[0.3,-0.25],[-0.2,0.25],[0.3,0.25]])rbox(0.05,0.62,0.05,0.02,legM,V(x,0.31,z),g);
 const P=person({parent:g,...o});P.root=g;return P}
const T=seat({shirt:0x6d9dc5,pants:0x3d405b,hair:0x3a2a1a},V(0.95,0,0));
const L_=seat({shirt:0xe9c46a,pants:0x6b705c,hair:0x6b4226},V(-1.75,0,0),Math.PI);
const straps=new THREE.Group();L_.root.add(straps);for(const y of [1.0,1.3])rbox(0.66,0.05,0.66,0.02,strapM,V(0.03,y,0),straps);
const elec=rbox(0.17,0.07,0.18,0.02,mat(0xc0c4cc,{metalness:.6,roughness:.3}),V(0,0.02,0),L_.arms[1].hand);
// 仲間2人（条件を変えた実験）
const Q1=seat({shirt:0x9d8df1,pants:0x3d405b,hair:0x222222},V(0.95,0,0.92)),Q2=seat({shirt:0x74c69d,pants:0x3d405b,hair:0x8d5524},V(0.95,0,-0.92));
const W1=person({parent:set,seated:false,shirt:0x9d8df1,pants:0x3d405b,hair:0x222222}),W2=person({parent:set,seated:false,shirt:0x74c69d,pants:0x3d405b,hair:0x8d5524});
// 電気ショックの機械（正面は +x、15V が +z 側）
const gen=new THREE.Group();gen.position.set(0.15,0.815,0);set.add(gen);
rbox(0.42,0.36,1.6,0.04,mat(0x4a4e69,{roughness:.4}),V(0,0.18,0),gen);
rbox(0.02,0.26,1.5,0.01,mat(0x22223b,{roughness:.3}),V(0.215,0.18,0),gen);
const gc=[0x80ed99,0xb5e48c,0xffe66d,0xffb347,0xff7b54,0xff4d4d,0xc9184a,0x111111];
const sw=[],lamps=[];const zOf=i=>0.7-1.4*i/29;
for(let i=0;i<30;i++){const lm=new THREE.MeshStandardMaterial({color:0x333333,emissive:0xff2020,emissiveIntensity:0});
 mesh(new THREE.SphereGeometry(0.018,12,8),lm,V(0.225,0.27,zOf(i)),gen);lamps.push(lm);
 const s=new THREE.Group();s.position.set(0.225,0.14,zOf(i));gen.add(s);rbox(0.05,0.08,0.03,0.01,mat(0xe0e0e0,{metalness:.5,roughness:.3}),V(0.03,0,0),s);sw.push(s)}
for(let g=0;g<8;g++){const a=g*4,b=Math.min(29,g*4+3),z0=zOf(a)+0.022,z1=zOf(b)-0.022;rbox(0.01,0.035,z0-z1,0.005,mat(gc[g],{roughness:.4}),V(0.226,0.215,(z0+z1)/2),gen)}
// 電圧計（機械の上）
const meter=new THREE.Group();meter.position.set(0.12,0.47,0.45);gen.add(meter);
rbox(0.1,0.24,0.34,0.03,mat(0x4a4e69),V(0,0,0),meter);rbox(0.01,0.18,0.28,0.01,mat(0xffffff),V(0.055,0,0),meter);
const needle=new THREE.Group();needle.position.set(0.064,-0.07,0);meter.add(needle);rbox(0.006,0.14,0.01,0.002,mat(0xe63946),V(0,0.07,0),needle);
const redGlow=new THREE.PointLight(0xff3030,0,1.6);redGlow.position.set(0.5,1.15,-0.6);set.add(redGlow);
// 実験者（グレーの上着）
const E=person({parent:set,seated:false,shirt:0xaab2bd,pants:0x4a4e69,hair:0x222222,glasses:true,pos:V(2.35,0,-0.75),rotY:0.35});
rbox(0.04,0.32,0.24,0.02,mat(0x8b5e34),V(-0.32,1.05,0.05),E.g);
const wall=rbox(0.12,1.5,3.2,0.03,wallM,V(-0.65,0.75,0),set);
const speaker=rbox(0.06,0.2,0.2,0.03,dkM,V(-0.57,1.25,0.9),set);
// 電話・ショック板
const phone=new THREE.Group();phone.position.set(0.3,0.82,1.05);set.add(phone);rbox(0.7,0.76,0.5,0.04,tableM,V(0,-0.42,0.05),phone);
rbox(0.26,0.1,0.3,0.04,dkM,V(0,0.05,0),phone);const hs=rbox(0.09,0.07,0.42,0.03,dkM,V(0,0.15,0),phone);
const plate=rbox(0.3,0.03,0.4,0.01,mat(0xc0c4cc,{metalness:.7,roughness:.25}),V(0.12,1.21,0.3),set);
// 汗
const sweat=[];const swM=mat(0x48cae4,{roughness:.1,emissive:0x0077b6,emissiveIntensity:.4});for(let i=0;i<8;i++)sweat.push(mesh(new THREE.SphereGeometry(0.032,10,8),swM,V(0,0,0),T.head));
// ================= 人の集まり（最大100人）
const crowd=new THREE.Group();scene.add(crowd);const fig=[];
for(let i=0;i<100;i++){const g=new THREE.Group();crowd.add(g);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.11,0.18,6,12),m,V(0,0.2,0),g);mesh(new THREE.SphereGeometry(0.1,20,14),m,V(0,0.48,0),g);fig.push({g,m})}
const P40=i=>V((i%10-4.5)*0.46,0,(Math.floor(i/10)-1.5)*0.55),P100=i=>V((i%20-9.5)*0.36,0,(Math.floor(i/20)-2)*0.5);
const order=[...Array(40).keys()].sort((a,b)=>hash(a+5)-hash(b+5));const rank={};order.forEach((f,k)=>rank[f]=k);// 0-4:300Vで中止 5-13:その先で中止 14-39:最後まで
const lone=person({seated:false,shirt:0x3d405b,pants:0x22223b,hair:0x222222});

const C0='cream';
const wide=[V(0.4,2.7,7.0),V(0.15,1.45,0),V(0.3,2.5,6.5),V(0.15,1.45,0)],ov=[V(4.9,4.6,4.8),V(-0.1,1.3,0),V(4.5,4.3,4.4),V(-0.1,1.3,0)];
const face=[V(-2.1,2.2,2.7),V(0.85,1.78,0),V(-1.8,2.15,2.4),V(0.85,1.8,0)];
const varS=[V(1.6,2.6,6.6),V(1.35,1.35,0),V(1.5,2.5,6.2),V(1.35,1.35,0)];// 右に集計パネルを置くので被写体は左
const cr=(bg,h=0)=>[V(0,4.2+h,5.6+h),V(0,0.1,0),V(0,3.8+h,5.1+h),V(0,0.1,0),bg,38];
const SHOTS={
 hook:[V(1.35,1.6,-1.9),V(0.2,0.98,-0.35),V(1.1,1.42,-1.5),V(0.2,0.98,-0.45),'dark',36],
 hook2:[V(1.5,2.0,-3.0),V(0.2,1.1,0.05),V(1.25,1.55,-1.9),V(0.2,1.05,-0.4),'dark',38],
 hook3:[...wide,'dark',34],title:[...ov,C0,34],
 why1:cr('dark',1.0),why2:[V(0,2.2,6.6),V(0,0.8,0),V(0,2.0,6.0),V(0,0.8,0),'dark',36],why3:[...ov,'sky',34],
 who1:cr(C0),who3:[...wide,C0,34],draw1:[...ov,'sky',34],
 chair1:[V(0.4,2.4,4.6),V(-1.5,1.4,0),V(0.1,2.2,4.1),V(-1.5,1.4,0),'rose',36],chair2:[...wide,'rose',34],
 gen1:[V(1.75,1.5,0.7),V(0.2,1.02,0.05),V(1.7,1.45,-0.1),V(0.2,1.02,-0.02),'sky',42],
 gen2:[V(1.65,1.45,0.35),V(0.2,1.05,0.0),V(1.65,1.45,-0.25),V(0.2,1.05,-0.05),'sky',44],
 gen3:[V(1.4,1.7,1.1),V(0.2,1.2,0.2),V(1.3,1.65,0.95),V(0.2,1.2,0.2),'sky',40],
 sample:[V(-1.6,2.6,3.2),V(0.6,1.5,0.1),V(-1.4,2.5,2.9),V(0.6,1.5,0.1),'rose',34],truth:[...wide,'rose',34],
 task1:[...wide,C0,34],
 wall1:[V(1.2,2.8,5.4),V(-0.2,1.4,0),V(0.9,2.6,4.9),V(-0.3,1.4,0),'rose',36],wall2:[V(0.6,2.3,4.8),V(1.3,1.6,0),V(0.6,2.2,4.5),V(1.3,1.6,0),'rose',36],
 wall3:[V(0.9,2.6,5.0),V(-0.2,1.4,0),V(1.2,2.8,5.6),V(-0.1,1.4,0),'dark',36],
 prod1:[V(0.6,2.3,4.7),V(-0.2,1.5,0),V(0.6,2.25,4.5),V(-0.19,1.5,0),'gray',42],prod5:[...wide,'gray',34],
 pred1:cr('mint'),pred2:cr('mint',0.8),pred3:cr('mint',0.8),pred4:[...face,'mint',34],
 res1:cr('dark'),
 calm1:[...face,'rose',34],calm3:[...wide,'lav',34],calm5:[V(1.2,1.6,-1.8),V(0.35,1.2,-0.2),V(0.9,1.5,-1.4),V(0.35,1.15,-0.3),'dark',42],
 var0:[...ov,'sky',34],var1:[V(1.6,2.7,6.7),V(1.25,1.35,0),V(1.5,2.6,6.4),V(1.25,1.35,0),'sky',36],myth:[V(0.4,2.4,4.8),V(-1.3,1.6,0),V(0.1,2.2,4.3),V(-1.4,1.6,0),'gray',36],
 var2:[V(1.4,2.5,5.8),V(1.3,1.4,0),V(1.3,2.4,5.4),V(1.3,1.4,0),'sky',36],var3:[V(1.2,2.5,5.2),V(1.25,1.4,0),V(1.1,2.4,4.8),V(1.25,1.4,0),'sky',36],
 var4:[...varS,'sky',36],var5:[V(1.6,1.8,2.1),V(0.2,1.2,0.25),V(1.4,1.7,1.9),V(0.2,1.18,0.4),'sky',38],
 var6:[V(-3.8,3.1,3.0),V(1.55,1.3,-0.1),V(-3.6,3.0,2.7),V(1.55,1.3,-0.1),'sky',38],var7:[V(-3.6,3.0,3.2),V(1.7,1.35,0.25),V(-3.4,2.9,2.9),V(1.7,1.35,0.25),'sky',36],
 var8:[...varS,'sky',36],var9:[...ov,C0,34],
 crit1:[...face,'rose',34],crit2:[...wide,'gray',34],crit4:[...ov,'gray',34],
 now1:[...ov,'mint',34],now2:[V(1.8,1.75,1.0),V(0.2,1.2,0.15),V(1.65,1.65,0.8),V(0.2,1.2,0.2),'mint',42],now3:[...wide,'mint',34],now6:[V(0.6,2.3,4.7),V(-0.2,1.5,0),V(0.6,2.25,4.5),V(-0.19,1.5,0),'mint',42],
 sum1:cr('lav'),sum2:cr('lav'),sum3:[V(-3.9,3.1,3.1),V(1.2,1.5,0),V(-3.6,2.9,2.7),V(1.2,1.5,0),'lav',38],sum4:[V(-3.6,3.0,2.8),V(0.9,1.4,0),V(-3.0,2.7,2.2),V(0.9,1.65,0),'lav',36],
 end:[...wide,'lav',34],
};
// ================= 図解パネル（data-c は台本の cues の名前、data-t は秒）
const X=(k,h,st='')=>`<div ${typeof k==='number'?`data-t="${k}"`:`data-c="${k}"`} style="opacity:0;${st}">${h}</div>`;
const pn=(h,st='')=>`<div class="pn" style="text-align:center;padding:38px 70px;white-space:nowrap;${st}">${h}</div>`;
const row=(a,gap=40)=>`<div style="display:flex;gap:${gap}px;align-items:center;justify-content:center">${a.join('')}</div>`;
const hb=(l,v,max,c,k,t,w=300)=>`<div style="display:flex;align-items:center;gap:22px;margin:16px 0"><div style="width:${w}px;font-size:32px;font-weight:900;text-align:right">${l}</div><div style="width:560px;height:62px;background:#eee;border-radius:14px;overflow:hidden"><div data-w="${v/max*100}" data-k="${k}" style="height:100%;width:0;background:${c};border-radius:14px"></div></div>${X(k,t,'font-size:46px;font-weight:900;width:190px;text-align:left')}</div>`;
// 40人の集計（右側）。rows: [見出し, 人数, cue]
const ic=c=>`<span style="display:inline-block;width:26px;height:42px;margin:3px 5px;position:relative"><span style="position:absolute;left:6px;top:0;width:15px;height:15px;border-radius:50%;background:${c}"></span><span style="position:absolute;left:0;top:17px;width:26px;height:25px;border-radius:12px 12px 5px 5px;background:${c}"></span></span>`;
const tally=(rows)=>({sc:1,dx:510,html:`<div class="pn" style="width:${rows.length>1?620:560}px;text-align:center;padding:26px 30px">${rows.map(([h,n,k])=>`<div style="margin:6px 0 14px"><div style="font-size:30px;font-weight:900">${h}</div><div style="width:370px;margin:6px auto;position:relative"><div style="line-height:0">${Array(40).fill(ic('#d5d9e0')).join('')}</div><div data-c="${k}" style="opacity:0;position:absolute;left:0;top:0;width:100%;line-height:0;text-align:left">${Array(n).fill(ic('#e63946')).join('')}</div></div>${X(k,`<span class="r" style="font-size:52px">${n}人</span><span style="font-size:30px"> / 40人が最後まで</span>`)}</div>`).join('')}</div>`});
const slip=(who,k)=>`<div style="width:380px"><div class="mid" style="margin-bottom:16px">${who}</div><div style="height:210px;border:6px solid #111;border-radius:12px;background:#fffdf0;display:flex;align-items:center;justify-content:center;position:relative"><span style="font-size:90px;font-weight:900" data-out="${k}">？</span>${X(k,'先生','position:absolute;font-size:96px;font-weight:900')}</div></div>`;
const prods=['続けてください','実験のために、続けてもらう必要があります','どうしても、続けてもらわなければなりません','ほかに選択肢はありません。続けなければいけません'];
const prodP=n=>({sc:1,dy:-10,dx:-330,html:`<div class="pn" style="width:960px;padding:26px 30px">${prods.map((p,i)=>`<div ${i<n?'':i===n?'data-c="a"':'data-t="999"'} style="${i<n?'opacity:.45':'opacity:0'};display:flex;gap:20px;align-items:center;margin:12px 0;font-size:32px;white-space:nowrap;font-weight:900"><span style="background:#111;color:#fff;border-radius:50%;width:54px;height:54px;flex:none;display:flex;align-items:center;justify-content:center">${i+1}</span>「${p}」</div>`).join('')}</div>`});
const PANELS={
 hook3:{blur:4,html:row([X('a',pn('<div class="mid">何人が押した？</div>')),X('b',pn('<div class="mid">なぜ<br>やめられなかった？</div>')),X('c',pn('<div class="mid">実験は<br>正しかった？</div>'))],34)},
 title:{blur:4,html:pn(`<div class="sm">完全解説</div><div class="big" style="font-size:92px">服従実験</div><div class="mid" style="margin-top:14px">スタンレー・ミルグラム（1963）</div>${X('b','<div class="sm" style="margin-top:8px">論文＋その後およそ60年の研究</div>')}`)},
 why1:{show:['a',-0.1],blur:3,html:pn(`${X('a','<div class="mid">1933年 〜 1945年</div>')}${X('b','<div class="big r" style="font-size:76px;margin:14px 0">何百万人もの罪のない人</div>')}${X('c','<div class="mid">命令によって、組織的に殺された</div>')}`)},
 why3:{show:['a',-0.1],blur:5,html:pn(`${X('a','<div class="mid" style="margin-bottom:10px">イェール大学の心理学者</div>')}${X('b','<div class="big" style="font-size:72px">スタンレー・ミルグラム</div>')}${X('c','<div class="mid t" style="margin-top:8px">当時20代の後半</div>')}`)},
 why4:{blur:5,html:pn(`<div class="big" style="font-size:80px;margin-bottom:34px">1961年</div>${row([X('a','<div class="mid" style="border-top:8px solid #0f7a70;padding:18px 10px 0">服従実験が始まる</div>'),X('b','<div class="mid" style="border-top:8px solid #e63946;padding:18px 10px 0">アイヒマンの裁判</div>')],60)}`)},
 who2:{blur:4,html:row([['a','郵便局員'],['b','高校の先生'],['c','営業マン'],['d','技術者'],['e','労働者']].map(([k,h])=>X(k,`<div class="pn" style="padding:26px 24px"><div class="mid" style="font-size:36px;white-space:nowrap">${h}</div></div>`)),18)},
 who3:{show:['a',-0.1],blur:5,html:pn(`${X('a','<div class="sm">謝礼</div><div class="big">4ドル50セント</div>')}${X('b','<div class="mid t" style="margin-top:14px">来ただけでもらえる</div>')}`)},
 who4:{blur:5,html:pn(`<div class="sm">謝礼</div><div class="big">4ドル50セント</div>${X(1.72,'<div class="mid r" style="margin-top:14px">途中でやめても、もらえる</div>')}`)},
 draw1:{blur:5,html:pn(`<div class="sm">参加者に伝えられた目的</div>${X(1.5,'<div class="mid" style="margin-top:14px;font-size:54px">罰を与えると<br>物覚えはよくなるのか？</div>')}`)},
 draw3:{blur:5,html:pn(row([slip('参加者','a'),slip('もう一人','a')],60))},
 pred2:{blur:0,dy:-10,html:X('a',pn('<div class="sm">心理学を学ぶ学生14人の予想（平均）</div><div class="big">100人中 <span class="r">1.2人</span></div>'))},
 pred3:{blur:0,dy:-10,html:X('a',pn('<div class="sm">精神科医40人の予想</div><div class="big">およそ<span class="r">1000人に1人</span></div>'))},
 calm3:{blur:6,html:row([X('a',pn('<div class="sm">来たとき</div><div class="mid">笑顔で<br>自信たっぷり</div>')),X('b','<div class="big" style="text-align:center;white-space:nowrap;font-size:80px">→<div style="font-size:30px">20分もしないうちに</div></div>'),X('b',pn('<div class="sm">実験中</div><div class="mid r">体を引きつらせ<br>言葉につまる</div>'))],30)},
 var1:tally([['壁を叩く音だけ',26,'a'],['声が聞こえる',25,'c']]),
 var2:tally([['生徒役が同じ部屋にいる',16,'a']]),var3:tally([['手を押さえつける',12,'a']]),
 var4:tally([['実験者が電話で指示',9,'b']]),var6:{...tally([['仲間2人が先にやめる',4,'b']]),show:['b',-2.1]},var7:tally([['押すのは別の人',37,'a']]),var8:tally([['電圧を自分で選べる',1,'a']]),
 var9:{blur:6,html:pn(row([`<div style="width:380px"><div class="mid">男性</div><div class="big">26人</div><div class="sm">40人中</div></div>`,X('a',`<div style="width:380px"><div class="mid">女性</div><div class="big">26人</div><div class="sm">40人中</div></div>`)],50))},
 var10:{blur:7,sc:1.0,dy:20,html:pn(`<h3 style="margin-bottom:6px">40人中、最後まで押した人数</h3>${[['押すのは別の人',37],['最初の実験',26],['同じ部屋',16],['手を押さえつける',12],['実験者が電話で指示',9],['仲間2人がやめる',4]].map(([l,n],i)=>hb(l,n,40,n>30?'#c1121f':n>15?'#e76f51':'#0f7a70',0.3+i*0.35,n+'人',330)).join('').replace(/margin:16px 0/g,'margin:9px 0').replace(/height:62px/g,'height:50px')}`,'padding:24px 40px')},
 crit2:{blur:6,html:pn(`<div class="sm">実験のあとのアンケート</div>${X('a','<div class="big"><span class="t">およそ84%</span></div>')}${X('b','<div class="mid" style="margin-top:12px">「参加してよかった」</div>')}`)},
 crit3:{show:['a',-0.1],blur:6,html:pn(`${X('a','<div class="mid">「電気は偽物でした」</div>')}${X(3.6,'<div class="mid r" style="margin-top:20px">その場できちんと知らされずに<br>帰った人が多かった、という指摘</div>')}<div class="sm" style="margin-top:16px">Perry (2013) ほか</div>`)},
 crit4:{blur:6,html:pn(`<div class="sm">残された記録の分析（Perry ほか 2020）</div><div class="mid" style="margin:14px 0">「本当に電気が流れている」と信じきっていた人</div>${X('a','<div class="big r">およそ半分</div>')}`)},
 crit5:{blur:6,html:pn(`<h3>途中でやめた人の割合</h3>${hb('疑いなく<br>信じていた人',62,100,'#e63946','a','62%')}${hb('電気は無いと<br>確信していた人',31,100,'#8d99ae','b','31%')}<div class="sm">Perry ほか 2020　※中間の答えの人は省略</div>`)},
 crit6:{blur:6,html:pn(`<div class="big r">65%</div>${X(3.4,'<div class="mid" style="margin-top:12px">＝「人はここまで残酷」<span class="r"> ？</span></div>')}`)},
 now3:{blur:6,html:pn(`<h3>150ボルトの先へ進もうとした人</h3>${hb('2009年の発表',70,100,'#0f7a70','a','70%')}${hb('ミルグラムの<br>似た条件',82.5,100,'#8d99ae','b','82.5%')}${X('c','<div class="mid" style="font-size:36px">統計的にはっきりした差ではない</div>')}<div class="sm">Burger 2009　70人が参加</div>`)},
 now4:{blur:6,html:pn(`<div class="sm">Doliński ほか 2017　80人が参加</div>${X('a','<div class="big">9割</div>')}${X('b','<div class="mid">10個のスイッチを最後まで押した</div>')}`)},
 now5:{blur:6,html:pn(`<div class="mid">アメリカ・ポーランドの研究</div>${X(0.8,'<div class="mid r" style="margin-top:14px">試したのは、弱いほうの10段階ほど</div>')}<div class="sm" style="margin-top:10px">最大の450ボルトは30段階目</div>`)},
 now6:{sc:1,dx:-300,dy:-10,html:`<div class="pn" style="width:980px;padding:26px 36px">${prods.map((p,i)=>`<div style="display:flex;gap:18px;align-items:center;margin:14px 0;font-size:31px;font-weight:900;${i<3?'opacity:.45':''}"><span style="background:#111;color:#fff;border-radius:50%;width:50px;height:50px;flex:none;display:flex;align-items:center;justify-content:center">${i+1}</span>「${p}」</div>`).join('')}${X('b','<div class="big r" style="font-size:64px;text-align:center">4つ目で続けた人 0人</div>')}</div>`},
 now7:{sc:1,dx:-300,dy:-10,html:`<div class="pn" style="width:900px;text-align:center"><div class="mid">4つ目のセリフを聞くのは</div>${X(0.9,'<div class="big r" style="font-size:68px;margin:12px 0">3回断った人だけ</div>')}${X(3.6,'<div class="mid" style="font-size:36px">もともと、やめたかった人たちかもしれない</div>')}</div>`},
 now8:{sc:1,dx:-300,dy:-10,html:row([X('a',`<div class="pn" style="white-space:nowrap;text-align:center"><div class="mid">機械のように<br>命令に従う</div></div>`),X('b',`<div class="pn" style="white-space:nowrap;text-align:center"><div class="mid t">「科学の役に立つ」<br>と信じて協力する</div></div>`)],30)},
};
for(let i=0;i<4;i++)PANELS['prod'+(i+1)]=prodP(i);PANELS.prod1.show=['a',-0.1];
function panel(id,u,t,s){const p=PANELS[id];if(!p)return null;const cue=s.cue||{};
 const at=e=>{const c=e.dataset.c??e.dataset.k??e.dataset.out;return c!=null&&isNaN(c)?(cue[c]??0):+(c??e.dataset.t)};
 return {html:`<div style="transform:translate(${p.dx||0}px,${(p.dy??40)}px) scale(${p.sc||1.12})">${p.html}</div>`,op:eout((u-(p.show?cue[p.show[0]]+p.show[1]:0))/0.3),blur:p.blur||0,
  anim(el){el.querySelectorAll('[data-c],[data-t]').forEach(e=>{const q=(u-at(e))/0.3;e.style.opacity=eout(q);e.style.transform=`translateY(${(1-eout(q))*18}px)`});
   el.querySelectorAll('[data-w]').forEach(e=>e.style.width=e.dataset.w*eio((u-at(e))/0.8)+'%');
   el.querySelectorAll('[data-out]').forEach(e=>e.style.opacity=1-eout((u-at(e))/0.15))}}}

const lab=(txt,cls,pos,u,u0,o={})=>[txt,cls,pos,eout((u-u0)/0.3)*(o.until!=null&&u>o.until?0:1),o.dy||0,(o.s||1)*back((u-u0)/0.35),o.bub];
function level(n,v){for(let i=0;i<30;i++){lamps[i].emissiveIntensity=i<n?2.2:0;sw[i].rotation.z=i<n?-0.5:0}needle.rotation.x=0.8-1.6*clamp((v??n)/30)}
function reach(P,z,press=0){P.pose(0,1.05+0.1*press,0.35,clamp(-z*0.9,-0.9,0.9));P.pose(1,0.45,0.9)}
const CROWD=new Set('why1 who1 who2 pred1 pred2 pred3 res1 res2 res3 sum1 sum2'.split(' '));
const PEER=new Set(['var6','sum3','sum4']);
const gz=(i,y=-0.04)=>gen.localToWorld(V(0.26,y,zOf(i)));
function update(id,u,t,s){
 const L={},c=s.cue||{};
 const isC=CROWD.has(id);crowd.visible=isC||id==='why2';lone.g.visible=id==='why2';set.visible=!crowd.visible;
 // 毎フレーム、基本の配置に戻す
 T.root.visible=true;T.root.position.set(0.95,0,0);Q1.root.position.set(0.95,0,0.92);Q2.root.position.set(0.95,0,-0.92);L_.root.visible=true;L_.root.position.set(-1.75,0,0);L_.root.rotation.y=Math.PI;L_.g.rotation.set(0,0,0);
 wall.visible=speaker.visible=true;wall.position.x=-0.65;E.g.visible=true;E.g.position.set(2.35,0,-0.75);E.g.rotation.y=0.35;
 phone.visible=plate.visible=false;Q1.root.visible=Q2.root.visible=W1.g.visible=W2.g.visible=false;straps.visible=elec.visible=true;
 gen.visible=table.visible=true;meter.visible=true;level(0);redGlow.intensity=0;sweat.forEach(x=>x.visible=false);
 for(const P of [T,Q1,Q2]){P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.head.rotation.set(0,0,0);P.g.position.set(0,0,0)}
 L_.pose(0,0.35,0.9);L_.pose(1,0.35,0.9);L_.head.rotation.set(0,0,0);E.pose(0,0.15,0.2);E.pose(1,0.6,1.4);E.head.rotation.set(0,0,0);
 T.eyes.forEach(e=>e.scale.y=(t%3.7)<0.12?0.15:1.2);
 if(/^(gen[123]|var5|now2)$/.test(id))L_.root.visible=false;
 const HT=()=>wpos(T.head).add(V(0,0.55,0)),HL=()=>wpos(L_.head).add(V(0,0.55,0)),HE=()=>wpos(E.head).add(V(0,0.58,0));
 const shiver=a=>{T.g.position.x=a*Math.sin(t*47);T.g.position.z=a*Math.sin(t*39);T.head.rotation.z=a*4*Math.sin(t*43)};
 const doSweat=()=>sweat.forEach((d,i)=>{d.visible=true;const f=(t*0.45+i/8)%1,a=(i%4-1.5)*0.42;d.position.set(-0.36*Math.cos(a)*(1-0.1*f),0.2-0.45*f,0.36*Math.sin(a));d.scale.set(1,1.4,1).multiplyScalar(Math.sin(Math.PI*clamp(f*1.1)))});
 const bang=t0=>[0.05,0.3,0.55,0.8].some(b=>u>t0+b&&u<t0+b+0.12);
 const knock=t0=>{const b=bang(t0),near=u>t0-0.2&&u<t0+1.1;if(near){L_.pose(0,b?1.6:1.25,b?0.2:0.6)}wall.position.x=-0.65+(b?0.03*Math.sin(u*90):0);L.bang=['ドン！','red',V(-0.6,1.85,0.4),b?1:0,0,1.4]};
 // ---------- 実験室
 if(id==='hook'){level(29);redGlow.intensity=2.5+1.5*Math.sin(t*6);reach(T,zOf(29))}
 if(id==='hook2'){E.g.visible=false;const n=clamp(1+Math.floor(eio(u/4.6)*30),1,30);level(n);redGlow.intensity=n>20?(n-20)*0.3:0;reach(T,zOf(n-1),flex((u*5)%1));L.v=[`${n*15}V`,n>=20?'red':'y',gz(n-1),1,10,1.7]}
 if(id==='title')level(3);
 if(id==='who3'||id==='who4')level(0);
 if(id==='draw1'||id==='draw2'||id==='draw3'||id==='draw4'){// くじ：2人が並んで立つ前。生徒役はまだ壁の手前に
  if(id==='draw2'||id==='draw4'){wall.visible=speaker.visible=false;straps.visible=elec.visible=false}
  if(id==='draw2'){L.a=lab('参加者','teal',HT(),u,0.6);L.b=lab('もう一人の参加者','',HL(),u,0.9);
   L.c=lab('先生役','y',HT().add(V(0,-1.0,0.4)),u,c.b,{s:1.2});L.d=lab('生徒役','y',HL().add(V(0,-1.0,0.4)),u,c.b+0.6,{s:1.2})}
  if(id==='draw4'){L.a=lab('仕掛け人','red',HL(),u,c.a,{s:1.2});L.b=lab('47歳の会計士','',HL().add(V(0,-1.0,0.4)),u,c.b);L.c=lab('参加者は必ず先生役','teal',HT(),u,c.c,{s:1.1});
   L_.eyes[1].scale.y=u>c.a+0.6&&u<c.a+1?0.2:1.2}}
 if(id==='chair1'){straps.visible=u>c.a;elec.visible=u>c.b;L.a=lab('ベルトで固定','',wpos(L_.root).add(V(0.3,1.2,0.75)),u,c.a);L.b=lab('手首に電極','red',wpos(L_.arms[1].hand).add(V(0.2,-0.2,0.1)),u,c.b)}
 if(id==='chair2'){E.pose(1,1.0,0.6);L.a=lab(u<c.b?'とても痛いことがありますが…':'あとに残る傷にはなりません','',HE().add(V(-0.2,-0.05,0)),u,c.a,{bub:true});L.b=lab('生徒役','y',HL(),u,0.2);L.c=lab('実験者','',V(1.9,0.9,-0.4),u,0.2)}
 if(id==='gen1'){T.root.visible=E.g.visible=false;const n=u<c.a?0:clamp(1+Math.floor(eio((u-c.a)/(c.b-c.a+0.6))*30),1,30);level(n);
  L.lo=lab('15V','',gz(0,-0.12),u,c.a,{s:1.2});L.hi=lab('450V','red',gz(29,-0.12),u,c.b,{s:1.4})}
 if(id==='gen2'){T.root.visible=E.g.visible=false;meter.visible=false;L.a=lab('弱いショック','teal',gz(2,0.34),u,c.a);L.b=lab('強いショック','y',gz(9.5,0.34),u,c.b);
  L.c=lab('危険：激しいショック','red',gz(23.5,0.34),u,c.c,{s:1.05});L.d=lab('XXX','',gz(28.5,-0.14),u,c.d,{s:1.6});const hi=u>c.d?[28,30]:u>c.c?[24,28]:u>c.b?[8,12]:u>c.a?[0,4]:[0,0];for(let i=hi[0];i<hi[1];i++)lamps[i].emissiveIntensity=2.2}
 if(id==='gen3'){E.g.visible=false;T.root.visible=false;const n=u>c.a?7:0;level(n,u>c.c?7+16*eout((u-c.c)/0.3):0);L.a=lab('赤いランプ','red',gz(3,0.12).add(V(0,-0.32,0)),u,c.a);L.b=lab('ブーッ','y',gz(8,0.3),u,c.b,{until:c.c+1.2,s:1.2});
  L.c=lab('電圧計','',meter.localToWorld(V(0.06,0.02,-0.36)),u,c.c)}
 if(id==='sample'){level(3);T.pose(1,1.0,0.6);const z=u>c.a+0.3&&u<c.a+1.4;if(z)shiver(0.012);L.a=lab('45V','red',wpos(T.arms[1].hand).add(V(-0.1,0.3,0)),u,c.a,{s:1.4});L.z=['ビリッ','y',wpos(T.arms[1].hand).add(V(-0.45,0.1,0)),z?1:0,0,1.1];
  L.b=lab('本物だ…','',HT(),u,c.b,{bub:true})}
 if(id==='truth'){level(10);L.a=lab('電気は流れていない','teal',wpos(L_.root).add(V(0,1.0,0.7)),u,c.a,{s:1.15});L.b=lab('本物だと思っている','',HT(),u,0.4)}
 if(id==='task1'){L.a=lab('青い ― 箱、静かな ― 日','',HT().add(V(0,0,0)),u,0.8,{bub:true,until:c.a});L.b=lab('青い…？','',HT(),u,c.a,{bub:true});L.c=lab('（問題は例です）','',V(0.4,0.5,1),u,0.8,{s:.7})}
 if(id==='task2'){const n=u<c.a?3:u<c.b?4:u<c.c?5:6;level(n);reach(T,zOf(n-1),Math.max(flex(u-c.a),flex(u-c.b)));L.x=lab('✕ 不正解','red',HL(),u,0.1);L.v=lab(`${n*15}V`,'y',gen.localToWorld(V(0,0.72,0.4)),u,c.a,{s:1.3});L.s=lab('90ボルト','',HT(),u,c.c,{bub:true})}
 if(id==='task3'){level(8);['✕','✕','〇','✕'].forEach((x,i)=>L['q'+i]=lab(x,x==='〇'?'teal':'red',V(-2.65+i*0.55,2.55,0),u,c.a+i*0.35,{s:1.5}));reach(T,zOf(7))}
 if(id==='wall1'){level(20);reach(T,zOf(19));T.head.rotation.y=0.4*eout((u-c.a)/0.4);knock(c.a);L.v=lab('300V','red',gen.localToWorld(V(0,0.75,0.2)),u,0.4,{s:1.3});L.q=lab('……','',HL(),u,c.b)}
 if(id==='wall2'){level(20);T.head.rotation.y=-0.9;T.pose(0,0.3,0.9);E.pose(1,1.1,0.4);L.p=lab('答えがないのも\n不正解です','',HE(),u,c.a,{bub:true})}
 if(id==='wall3'){level(21);reach(T,zOf(20));knock(c.a);if(u>c.b){L_.head.rotation.z=0.35*eout((u-c.b)/0.8)}L.v=lab('315V','red',gen.localToWorld(V(0,0.75,0.2)),u,0.1,{s:1.3});L.q=lab('…………','',HL(),u,c.b,{s:1.2})}
 if(/^(prod[1-4]|now[678])$/.test(id)){level(id[0]==='p'?22:10);T.head.rotation.y=-0.9;T.pose(0,0.3,0.9);T.pose(1,0.3,0.9);E.pose(1,id[0]==='p'&&u>c.a?1.1:0.6,id[0]==='p'&&u>c.a?0.4:1.4)}
 if(id==='prod5'){level(22);T.head.rotation.y=-0.6;L.a=lab('もう、できません','',HT(),u,0.3,{bub:true});L.b=lab('実験は終わり','red',V(0.2,0.35,1),u,1.3,{s:1.2})}
 if(id==='pred4'){level(21);T.head.rotation.y=0.3;L.a=lab('もうやめよう','',HT(),u,c.a+0.6,{bub:true});L.b=lab('壁の向こうから返事がない','',V(-0.65,1.3,1.2),u,1.6)}
 if(/^calm[1-5]$/.test(id)){level(26);redGlow.intensity=1.5;reach(T,zOf(25),flex((u*0.6)%1));doSweat();
  if(id==='calm1'){if(u>c.b)shiver(0.012);L.a=lab('汗','',HT().add(V(-0.1,-0.3,0.75)),u,c.a);L.b=lab('震え','',HT().add(V(-0.1,-0.7,0.8)),u,c.b);L.c=lab('続け…ます…','',HT(),u,c.c,{bub:true,until:c.d});L.d=lab('うう…','',HT(),u,c.d,{bub:true})}
  if(id==='calm2'){shiver(u>c.b?0.02:0.006);L.a=lab('は…ははは…','',HT(),u,c.a,{bub:true,until:c.b});L.b=lab('3人は発作','red',HT(),u,c.b,{s:1.2})}
  if(id==='calm4'){shiver(0.01);T.pose(1,1.5,1.9);L.a=lab('もう、やめよう…','',HT(),u,c.a,{bub:true,until:c.b});L.b=lab('それでも、最後まで','red',HT(),u,c.b,{s:1.2})}
  if(id==='calm5'){level(30);shiver(0.006);L.v=lab('450V','red',gz(29,-0.12),u,1.2,{s:1.5})}}
 if(id==='var1'){level(20);reach(T,zOf(19));L.a=lab('壁の向こう','',V(-1.75,0.45,0.7),u,0.6,{until:c.b});L.b=lab('痛い！','',HL(),u,c.b,{bub:true});if(u<c.b)L_.pose(0,1.25,0.6)}
 if(id==='myth'){level(20);L_.head.rotation.z=0.12*Math.sin(t*9);L.a=lab('ここから出してくれ！','',HL(),u,c.a,{bub:true,s:1.05})}
 if(id==='var2'||id==='var3'){wall.visible=speaker.visible=false;level(20);meter.visible=false;reach(T,zOf(12));
  if(id==='var2'){L_.root.position.set(lerp(-1.75,-1.05,eio(u/1.2)),0,0);L_.head.rotation.z=0.1*Math.sin(t*9)}
  else{L_.root.position.set(-0.72,0,0.1);plate.visible=true;L_.pose(0,1.25,0.35,0.1);L_.pose(1,0.4,0.9);T.pose(1,1.2,0.35,0.05);T.pose(0,1.2,0.35,-0.3);L.a=lab('ショックの板','',V(0.12,1.0,0.75),u,0.8,{s:.9})}}
 if(id==='var4'){const k=eio((u-0.9)/1.8);E.g.position.set(2.35+3.2*k,0,-0.75-1.6*k);E.g.rotation.y=lerp(0.35,Math.PI+0.4,clamp(k*3));E.g.visible=k<0.98;phone.visible=true;level(16);reach(T,zOf(15));
  hs.position.y=0.15+(u>c.a&&u<c.a+0.6?0.02*Math.abs(Math.sin(u*40)):0);L.a=lab('続けてください','',V(0.3,1.35,1.05),u,c.a+0.6,{bub:true,s:.9})}
 if(id==='var5'){meter.visible=false;E.g.visible=false;T.root.visible=false;level(1);sw[0].rotation.z=-0.5*flex((u*0.7)%1);L.a=lab('「電圧を上げています」','',V(0.2,1.75,-0.1),u,c.a);L.b=lab('実は 15V','red',gz(0,-0.12),u,c.b,{s:1.3})}
 if(PEER.has(id)){wall.visible=speaker.visible=L_.root.visible=false;E.g.position.set(2.5,0,-1.7);E.g.rotation.y=0.35;meter.visible=false;level(id==='var6'?12:10);
  const t1=id==='var6'?c.a:id==='sum3'?c.b:1e9;const walk=(P,W,z,d)=>{const k=clamp((u-t1-d)/2.2);P.root.visible=k<=0;P.root.children.forEach(x=>x.visible=true);W.g.visible=k>0;W.g.position.set(1.5+2.6*k,0,z*(1+0.9*k));W.g.position.y=Math.abs(Math.sin(k*14))*0.04;W.g.rotation.y=Math.PI;const a=0.5*Math.sin(k*14);W.pose(0,a,0.2);W.pose(1,-a,0.2)};
  walk(Q1,W1,0.92,0);walk(Q2,W2,-0.92,0.9);
  // 2人目は左奥へ歩く。まっすぐ後ろだと参加者の頭に隠れる
  if(id!=='sum4'){const k=clamp((u-t1-0.9)/2.2);W2.g.position.x=1.5+0.7*k;W2.g.position.z=-0.92-2.4*k;W2.g.rotation.y=-1.86}
  if(id==='var6'){L.a=lab('もうやめる','',(u>t1?wpos(W1.head):wpos(Q1.head)).add(V(0,0.5,0)),u,t1-0.3,{bub:true,until:t1+2});T.head.rotation.y=u>t1?0.5*Math.sin((u-t1)*1.2):0;L.p=lab('参加者','teal',HT(),u,0.6)}
  if(id==='sum3'){L.b=lab('やめる','',(u>t1?wpos(W1.head):wpos(Q1.head)).add(V(0,0.5,0)),u,t1+0.2,{bub:true})}
  if(id==='sum4'){L.p=lab('あなた','teal',HT(),u,4.6,{s:1.3});[Q1,Q2].forEach((P,i)=>reach(P,-0.2,flex((u*0.7+i*0.4)%1)));if(u<4.6)reach(T,0)}}
 if(id==='var7'){wall.visible=speaker.visible=L_.root.visible=false;meter.visible=false;level(clamp(Math.floor(u*4),0,30));Q1.root.visible=true;Q1.root.position.set(0.95,0,-0.35);T.root.position.set(0.95,0,0.65);reach(Q1,-0.2,flex((u*1.2)%1));T.pose(0,0.9,1.1);E.g.position.set(2.4,0,-1.7);
  L.a=lab('押す人（仕掛け人）','',wpos(Q1.head).add(V(0,0.55,-0.2)),u,0.8);L.b=lab('参加者は手伝うだけ','teal',HT().add(V(0,0,0.2)),u,2.4)}
 if(id==='var8'){const n=3+Math.round(1.2*Math.sin(u*1.4));level(n);reach(T,zOf(n));E.pose(1,0.2,0.2);L.a=lab('どれを押すか、自分で選ぶ','',HT(),u,1.2,{s:.95})}
 if(id==='crit1'){level(26);doSweat();shiver(0.008);L.a=lab('ここまで苦しめていいのか','red',HT(),u,c.a+0.9,{s:1.2})}
 if(id==='now1')level(5);
 if(id==='now2'){T.root.visible=E.g.visible=false;const n=u<c.a?0:clamp(Math.floor(eio((u-c.a+0.6)/1.2)*10)+1,1,10);level(n);L.a=lab('150V でストップ','red',gz(9.5,-0.14),u,c.a+0.6,{s:1.3});L.b=lab('ここから出してくれ！','',V(0.1,1.5,-0.35),u,c.b,{bub:true})}
 if(id==='end'||id==='cite'||id==='outro'){level(30);redGlow.intensity=1.5;reach(T,zOf(29));if(id==='end'){L.a=lab('人？','y',HT(),u,c.a,{s:1.5});L.b=lab('状況？','red',HE(),u,c.b,{s:1.5})}}
 // ---------- 人の集まり
 if(crowd.visible){const n=/^(why|pred[23])/.test(id)?100:40;
  fig.forEach((f,i)=>{f.g.visible=i<n;if(i>=n)return;const p=(n===100?P100:P40)(i);let y=0,col=0x9aa5b1,z=p.z,x=p.x,em=0;const r=rank[i];
   if(id==='why2'){z=p.z-0.6;y=u>c.b?0.05*Math.abs(Math.sin(u*5)):0;col=0x6c7686}
   if(id==='pred2'&&i===50&&u>c.a){col=0xe63946;y=0.12}
   if(/^res/.test(id)){const stop=(k,tx,tz)=>{const q=eio(k);x=lerp(p.x,tx,q);z=lerp(p.z,tz,q)};
    const g1=r<5,g2=r>=5&&r<14;if(id==='res2'){if(g1)stop((u-c.a)/1.2,-3.35+(r%2)*0.4,(Math.floor(r/2)-1)*0.5);if(g2)stop((u-c.b)/1.2,2.75+((r-5)%3)*0.35,(Math.floor((r-5)/3)-1)*0.5)}
    if(id==='res3'){if(r<14)f.g.visible=false;else if(u>c.a){const k=clamp((u-c.a)*2-(r-14)*0.06);col=k>0?0xe63946:col;em=k>0?1:0;y=0.12*Math.sin(Math.PI*clamp(k))}}}
   if(id==='sum1'&&r>=14&&u>0.9)col=0xe63946;
   if(id==='sum2'){const m=u<c.a?0:u<c.b?37:4;if(r<m)col=0xe63946}
   f.m.color.set(col);f.m.emissive.set(em?0x550000:0);f.g.position.set(x,y,z)});
  if(id==='why2'){lone.g.position.set(0,0.0,1.6);lone.g.rotation.y=-Math.PI/2;lone.g.scale.setScalar(0.62);lone.pose(1,1.7,0.2);L.a=lab('計画を考えた一人','',V(0,1.75,1.6),u,c.a);L.b=lab('命令に従った大勢','red',V(-2.6,0.95,-0.6),u,c.b)}
  if(id==='who1')L.a=lab('40人','teal',V(0,0.9,-1.0),u,c.n,{s:1.5});
  if(id==='pred1')L.a=lab('？','y',V(0,0.6,0),u,3.2,{s:2.6});
  if(id==='res1')L.a=lab('300Vより前にやめた人 0人','teal',V(0,0.9,-0.9),u,c.a,{s:1.2});
  if(id==='res2'){L.a=lab('300Vでやめた 5人','',V(-3.0,0.95,-0.8),u,c.a+0.2);L.b=lab('375Vまでにやめた 9人','',V(3.0,0.95,-0.8),u,c.b+0.2)}
  if(id==='res3'){L.a=lab('450Vまで 26人','red',V(-1.2,0.95,-0.9),u,c.a+0.3,{s:1.2});L.b=lab('65%','y',V(1.7,0.95,-0.9),u,c.b,{s:1.6})}
  if(id==='sum1')L.a=lab('26人','red',V(0,0.95,-0.9),u,0.9,{s:1.4});
  if(id==='sum2'){L.a=lab('37人','red',V(0,0.95,-0.9),u,c.a,{s:1.4,until:c.b});L.b=lab('4人','teal',V(0,0.95,-0.9),u,c.b,{s:1.4})}
 }
 return L;
}
return {SHOTS,update,panel};
}
