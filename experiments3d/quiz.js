// クイズ形式の画面部品（HTMLの重ね表示）。scene.js から import して使う。
//   スタート！の札 / 問題と選択肢のパネル / 上に残る小さな選択肢の帯 / 3・2・1 のカウントダウン / 正解の 〇 と ×
// 使い方: const Q=quiz({q:'問題文', choices:['下がる','変わらない','上がる'], answer:2});
//         update() の中で Q.frame(mode,u,s) を毎フレーム呼ぶ。mode は
//         'start' | 'ask' | 'strip' | 'count' | 'reveal' | 'after' | 'off'
//   count : ナレーション（s.dur）が終わったあとの無音の間に 3・2・1 を出す（台本で "pad": 3.3 を付ける）
//   reveal: revealAt 秒（場面の頭から）に、正解に 〇、ほかに × を付ける
const css=`
#qz{position:absolute;inset:0;pointer-events:none;font-family:"JP"}
#qz .start{position:absolute;left:50%;top:860px;transform:translate(-50%,-50%);width:1500px;height:1500px;border-radius:50%;
 background:repeating-conic-gradient(rgba(255,225,77,.55) 0 10deg,rgba(255,225,77,0) 10deg 20deg);opacity:0}
#qz .stamp{position:absolute;left:50%;top:860px;transform:translate(-50%,-50%);font-weight:900;font-size:190px;color:#ffe14d;white-space:nowrap;
 -webkit-text-stroke:22px #111;paint-order:stroke fill;letter-spacing:.04em;opacity:0}
#qz .qmark{position:absolute;left:50%;top:1080px;transform:translate(-50%,-50%);font-weight:900;font-size:64px;color:#fff;background:#e63946;
 padding:6px 40px 12px;border-radius:999px;white-space:nowrap;opacity:0;box-shadow:0 10px 0 rgba(0,0,0,.25)}
#qz .panel{position:absolute;left:70px;right:70px;top:640px;background:#fff;border:8px solid #111;border-radius:34px;box-shadow:14px 14px 0 #111;padding:28px 34px 34px;opacity:0}
#qz .panel .qt{font-weight:900;font-size:46px;line-height:1.3;color:#111;margin-bottom:18px;text-align:center}
#qz .panel .qt b{color:#fff;background:#e63946;border-radius:14px;padding:0 14px 4px;margin-right:12px}
#qz .row{position:relative;display:flex;align-items:center;gap:22px;border:6px solid #111;border-radius:22px;padding:10px 22px 14px;margin-top:16px;background:#fff}
#qz .row .k{flex:none;width:84px;height:84px;border-radius:50%;background:#111;color:#ffe14d;font-weight:900;font-size:56px;display:flex;align-items:center;justify-content:center;padding-bottom:6px}
#qz .row .t{font-weight:900;font-size:54px;color:#111;white-space:nowrap}
#qz .row.dim .t,#qz .row.dim .k{opacity:.35}
#qz .maru{position:absolute;left:-14px;top:50%;width:150px;height:150px;margin-top:-75px;border:16px solid #e63946;border-radius:50%;opacity:0}
#qz .batsu{position:absolute;right:26px;top:50%;width:90px;height:90px;margin-top:-45px;opacity:0}
#qz .batsu:before,#qz .batsu:after{content:"";position:absolute;left:-6px;right:-6px;top:50%;height:16px;margin-top:-8px;background:#111;border-radius:8px}
#qz .batsu:before{transform:rotate(45deg)}#qz .batsu:after{transform:rotate(-45deg)}
#qz .strip{position:absolute;left:40px;right:40px;top:118px;display:flex;align-items:center;justify-content:center;gap:12px;opacity:0}
#qz .strip .lb{font-weight:900;font-size:34px;color:#fff;background:#e63946;border-radius:12px;padding:2px 14px 6px}
#qz .strip .c{font-weight:900;font-size:34px;color:#111;background:#fff;border:4px solid #111;border-radius:12px;padding:0 14px 4px;white-space:nowrap}
#qz .strip .c i{font-style:normal;color:#e63946;margin-right:6px}
#qz .count{position:absolute;left:50%;top:900px;width:420px;height:420px;margin:-210px 0 0 -210px;border-radius:50%;background:#fff;border:12px solid #111;
 display:flex;align-items:center;justify-content:center;font-weight:900;font-size:260px;color:#111;opacity:0;box-shadow:0 14px 0 rgba(0,0,0,.25)}
#qz .ring{position:absolute;inset:-34px;border-radius:50%}
`;
export default function quiz({q,choices,answer,label='Q',short}){
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const root=document.createElement('div');root.id='qz';document.getElementById('ov').insertBefore(root,document.getElementById('cap'));
 const K='ABC';
 root.innerHTML=`<div class="start"></div><div class="stamp">スタート！</div><div class="qmark">問題</div>
 <div class="panel"><div class="qt"><b>${label}</b>${q}</div>${choices.map((c,i)=>`<div class="row"><div class="k">${K[i]}</div><div class="t">${c}</div><div class="maru"></div><div class="batsu"></div></div>`).join('')}</div>
 <div class="strip"><span class="lb">答えは？</span>${(short||choices).map((c,i)=>`<span class="c"><i>${K[i]}</i>${c}</span>`).join('')}</div>
 <div class="count"><div class="ring"></div><span></span></div>`;
 const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
 const start=$('.start'),stamp=$('.stamp'),qmark=$('.qmark'),panel=$('.panel'),rows=$$('.row'),strip=$('.strip'),count=$('.count'),num=$('.count span'),ring=$('.ring');
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eo=x=>1-Math.pow(1-cl(x),3);
 const back=x=>{x=cl(x);const c1=2.2,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
 function frame(mode,u,s={},o={}){
  // reset
  start.style.opacity=stamp.style.opacity=qmark.style.opacity=panel.style.opacity=strip.style.opacity=count.style.opacity=0;
  rows.forEach(r=>{r.classList.remove('dim');r.querySelector('.maru').style.opacity=0;r.querySelector('.batsu').style.opacity=0;r.style.transform='none'});
  if(mode==='start'){
   start.style.opacity=eo(u/0.25)*0.9;start.style.transform=`translate(-50%,-50%) rotate(${u*25}deg) scale(${0.6+0.4*eo(u/0.4)})`;
   const k=back(u/0.35);stamp.style.opacity=cl(u/0.08);stamp.style.transform=`translate(-50%,-50%) scale(${Math.max(0,k)*(1+0.03*Math.sin(u*14))}) rotate(-4deg)`;
   const a=(o.qAt??1.0);qmark.style.opacity=cl((u-a)/0.12);qmark.style.transform=`translate(-50%,-50%) scale(${Math.max(0,back((u-a)/0.3))})`}
  if(mode==='ask'){
   panel.style.opacity=cl(u/0.15);panel.style.transform=`scale(${Math.max(0,back(u/0.35))})`;
   const at=o.rowsAt||[1,1.4,1.8];rows.forEach((r,i)=>{const k=back((u-at[i])/0.3);r.style.opacity=cl((u-at[i])/0.1);r.style.transform=`translateX(${(1-cl(k))*-120}px) scale(${0.9+0.1*cl(k)})`})}
  if(mode==='strip'||mode==='after'){strip.style.opacity=mode==='strip'?cl(u/0.25):0}
  if(mode==='count'){
   strip.style.opacity=1;const d=s.dur??0,c=u-d;// 3・2・1 は語りのあと
   if(c>=0&&c<3.05){const n=3-Math.floor(c);const f=c-Math.floor(c);count.style.opacity=1;num.textContent=String(n);
    count.style.transform=`scale(${0.75+0.25*back(f/0.25)})`;
    ring.style.background=`conic-gradient(#e63946 ${(1-f)*360}deg,transparent 0)`;
    ring.style.webkitMask=ring.style.mask='radial-gradient(circle,transparent 62%,#000 63%)'}}
  if(mode==='reveal'){
   const r0=o.revealAt??0.8;panel.style.opacity=1;panel.style.transform='scale(1)';rows.forEach(r=>r.style.opacity=1);
   rows.forEach((r,i)=>{if(i===answer){const m=r.querySelector('.maru');m.style.opacity=cl((u-r0)/0.1);m.style.transform=`scale(${Math.max(0,back((u-r0)/0.35))})`}
    else{const x=r.querySelector('.batsu');x.style.opacity=cl((u-r0-0.35)/0.1);x.style.transform=`scale(${Math.max(0,back((u-r0-0.35)/0.3))})`;if(u>r0+0.35)r.classList.add('dim')}});
   const out=o.hideAt;if(out!=null&&u>out){const k=eo((u-out)/0.3);panel.style.opacity=1-k;panel.style.transform=`translateY(${-k*200}px)`}}
 }
 return {frame};
}
