// Skinner (1948) 'Superstition' in the pigeon ／ Staddon & Simmelhag (1971)
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- pigeon (faces -x, feet at y=0)
const M={eye:mat(0xff7a1a,{roughness:.25}),pup:mat(0x111111,{roughness:.2}),leg:mat(0xe06a6a,{roughness:.6}),beak:mat(0x3a3a42,{roughness:.4}),cere:mat(0xf5f0ea)};
const COL=[[0x8f9bb0,0xb4bccb,0x2f7f74],[0xf1ece4,0xe2dacd,0xe9dfd2],[0x9a7b68,0xb99a86,0x7d4a55],[0x6d778c,0x8d97aa,0x5a4a8c]];
function pigeon(parent,c=0){
 const [bc,wc,nc]=COL[c%4];const g=new THREE.Group();parent.add(g);
 const bm=mat(bc,{roughness:.8}),wm=mat(wc,{roughness:.75}),nm=mat(nc,{roughness:.35,metalness:.35}),bar=mat(c===1?0xb9ac9a:0x353b4a,{roughness:.8});
 const P={g};const body=new THREE.Group();body.position.y=0.27;g.add(body);P.body=body;
 const b=mesh(new THREE.SphereGeometry(1,40,28),bm,V(0,0.03,0),body);b.scale.set(0.235,0.15,0.145);b.rotation.z=-0.32;
 const ch=mesh(new THREE.SphereGeometry(1,32,24),nm,V(-0.12,0.085,0),body);ch.scale.set(0.115,0.115,0.115);
 const tail=rbox(0.24,0.025,0.13,0.012,bm,V(0.29,-0.055,0),body);tail.rotation.z=-0.28;
 const tb=rbox(0.05,0.028,0.135,0.012,bar,V(0.385,-0.083,0),body);tb.rotation.z=-0.28;
 P.wings=[];for(const s of [1,-1]){const w=new THREE.Group();w.position.set(-0.08,0.1,0.115*s);body.add(w);
  const m=mesh(new THREE.SphereGeometry(1,28,20),wm,V(0.13,-0.065,0.012*s),w);m.scale.set(0.215,0.095,0.04);m.rotation.z=-0.36;
  for(const x of [0.15,0.22]){const r=mesh(new THREE.SphereGeometry(1,16,12),bar,V(x,-0.075-0.35*(x-0.13),0.024*s),w);r.scale.set(0.016,0.075,0.034);r.rotation.z=-0.2}
  P.wings.push(w)}
 const neck=new THREE.Group();neck.position.set(-0.15,0.12,0);body.add(neck);P.neck=neck;
 const nk=mesh(new THREE.CylinderGeometry(0.052,0.095,0.17,28),nm,V(-0.012,0.075,0),neck);nk.rotation.z=0.12;
 const head=new THREE.Group();head.position.set(-0.03,0.185,0);neck.add(head);P.head=head;
 const h=mesh(new THREE.SphereGeometry(1,32,24),bm,V(0,0,0),head);h.scale.set(0.078,0.068,0.064);
 const bk=mesh(new THREE.ConeGeometry(0.021,0.085,16),M.beak,V(-0.105,-0.016,0),head);bk.rotation.z=PI/2+0.15;
 mesh(new THREE.SphereGeometry(0.02,14,10),M.cere,V(-0.077,0.004,0),head);
 for(const s of [1,-1]){const e=mesh(new THREE.SphereGeometry(0.02,16,12),M.eye,V(-0.026,0.016,0.052*s),head);e.scale.z=.6;const p=mesh(new THREE.SphereGeometry(0.0115,12,10),M.pup,V(-0.027,0.016,0.0615*s),head);p.scale.z=.6}
 P.legs=[];for(const s of [1,-1]){const l=new THREE.Group();l.position.set(0.01,0.2,0.055*s);g.add(l);
  limb(V(0,0,0),V(0,-0.18,0),0.013,M.leg,l);for(const a of [-0.45,0,0.45])limb(V(0,-0.188,0),V(-0.075*Math.cos(a),-0.19,0.075*Math.sin(a)),0.009,M.leg,l);
  limb(V(0,-0.188,0),V(0.045,-0.19,0),0.009,M.leg,l);P.legs.push(l)}
 P.reset=()=>{neck.scale.set(1,1,1);head.scale.set(1,1,1);g.position.set(0,0.04,0);g.rotation.set(0,0,0);body.rotation.set(0,0,0);body.position.set(0,0.27,0);neck.rotation.set(0,0,0);head.rotation.set(0,0,0);head.position.set(-0.03,0.185,0);P.legs.forEach(l=>{l.rotation.set(0,0,0);l.position.y=0.2});P.wings.forEach(w=>w.rotation.set(0,0,0))};
 P.reset();return P}
// ---------- behaviours. u: seconds
function walkLegs(P,ph){P.legs[0].rotation.z=0.45*Math.sin(ph);P.legs[1].rotation.z=-0.45*Math.sin(ph);P.head.position.x=-0.03-0.03*Math.sin(ph*2);P.body.position.y=0.27+0.008*Math.abs(Math.sin(ph))}
const D={
 idle(P,u,s=0){P.g.position.set(0.05,0.04,0.02);P.g.rotation.y=0.25*Math.sin(s);const k=Math.round(u*0.9+s)*1.9;const q=eout(((u*0.9+s+0.5)%1)/0.25);P.head.rotation.y=lerp(0.6*Math.sin(k-1.9),0.6*Math.sin(k),q);P.head.rotation.x=0.18*Math.sin(k)},
 turn(P,a){const r=0.15;P.g.position.set(0.05+r*Math.cos(a),0.04,0.04-r*Math.sin(a));P.g.rotation.y=a-PI/2;walkLegs(P,a*5);P.body.rotation.x=-0.1;P.neck.rotation.y=0.3},
 corner(P,u){const q=(u*1.35)%1,k=Math.pow(Math.max(0,Math.sin(q*PI)),0.7);P.g.position.set(-0.27-0.08*k,0.04,-0.25-0.04*k);P.g.rotation.y=-0.4;P.neck.scale.set(1-0.1*k,1+0.45*k,1-0.1*k);P.head.scale.set(1+0.1*k,1/(1+0.45*k),1+0.1*k);P.body.rotation.z=-0.5*k-0.1;P.neck.rotation.z=0.35*k;P.head.rotation.z=-0.45*k;P.head.position.x=-0.03-0.05*k;P.body.position.y=0.27+0.03*k},
 toss(P,u){const q=(u*1.2)%1,k=Math.sin(q*2*PI);P.g.position.set(0.05,0.04,0);P.neck.rotation.z=0.7+0.75*k;P.head.rotation.z=-0.5-0.7*k},
 swing(P,u){const q=(u*0.85)%1;const k=q<0.35?lerp(-1,1,eio(q/0.35)):lerp(1,-1,eio((q-0.35)/0.65));P.g.position.set(0.1,0.04,0.02);P.body.rotation.y=0.42*k;P.body.rotation.x=0.12*k;P.body.rotation.z=0.12;P.neck.rotation.set(0,0.75*k,0.6);P.head.rotation.z=-0.55;P.legs[0].rotation.x=0.05*k;P.legs[1].rotation.x=0.05*k},
 brush(P,u){const k=Math.max(0,Math.sin(u*5.5));P.g.position.set(0.12,0.04,0.04);P.body.rotation.z=0.45;P.neck.rotation.z=1.2+0.45*k;P.neck.rotation.y=0.25*Math.sin(u*1.7);P.head.rotation.z=0.1},
 hop(P,u,per=0.8){const ph=u/per*2*PI,s=Math.sin(ph);const lift=Math.pow(Math.abs(Math.cos(ph)),0.8);P.g.rotation.y=PI/2-0.25;P.g.position.set(0.12+0.25*s,0.04+0.09*lift,0.05);P.body.rotation.x=-0.16*Math.cos(ph);P.wings[0].rotation.x=-0.55*lift;P.wings[1].rotation.x=0.55*lift;P.legs.forEach(l=>l.rotation.z=-0.35*lift);P.head.rotation.z=-0.05},
 eat(P,u){const k=0.5+0.5*Math.sin(u*13);P.g.position.set(-0.17,0.04,0);P.g.rotation.y=0;P.body.rotation.z=0.42;P.neck.rotation.z=1.15+0.28*k;P.head.rotation.z=0.12},
 wall(P,u,s=0){const k=Math.pow(Math.max(0,Math.sin(u*11+s)),2);P.g.position.set(-0.27-0.04*k,0.04,0.2);P.neck.rotation.z=0.25+0.5*k;P.head.rotation.z=-0.2-0.5*k;P.body.rotation.z=0.06*k},
};
// ---------- cage
const glass=new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:0.1,roughness:.1,depthWrite:false});
const frameM=mat(0x3f4460,{roughness:.4}),wallM=mat(0x8b98b0,{roughness:.6}),backM=mat(0xcdd6e2,{roughness:.8}),floorM=mat(0xe6dcc6,{roughness:.8}),grainM=mat(0xf2b632,{roughness:.6}),darkM=mat(0x15171f);
const discM=mat(0xffffff,{roughness:.5}),redM=mat(0xe63946);
function cage(parent){const g=new THREE.Group();parent.add(g);const C={g};
 rbox(1.34,0.04,1.04,0.015,floorM,V(0,0.02,0),g);
 rbox(0.04,1.0,1.0,0.015,wallM,V(-0.66,0.52,0),g);
 rbox(1.3,1.0,0.03,0.012,backM,V(0,0.52,-0.5),g);
 const wr=mesh(new THREE.BoxGeometry(0.015,1.0,1.0),glass,V(0.655,0.52,0),g);wr.castShadow=false;
 for(const [x,z] of [[0.655,-0.5],[0.655,0.5],[-0.665,0.5]])rbox(0.035,1.03,0.035,0.012,frameM,V(x,0.52,z),g);
 for(const z of [-0.5,0.5])rbox(1.35,0.035,0.035,0.012,frameM,V(0,1.03,z),g);
 for(const x of [-0.66,0.655])rbox(0.035,0.035,1.03,0.012,frameM,V(x,1.03,0),g);
 // food opening + hopper
 rbox(0.02,0.24,0.32,0.01,darkM,V(-0.635,0.19,0),g);
 C.lampM=new THREE.MeshStandardMaterial({color:0x6b5a30,emissive:0xffcc33,emissiveIntensity:0});
 const lp=mesh(new THREE.SphereGeometry(0.032,18,12),C.lampM,V(-0.63,0.4,0),g);lp.castShadow=false;
 const tr=new THREE.Group();g.add(tr);C.tray=tr;
 rbox(0.17,0.05,0.25,0.015,mat(0xc0c7d2,{metalness:.5,roughness:.3}),V(0,0,0),tr);
 for(let i=0;i<22;i++){const a=i*2.4,r=0.095*Math.sqrt(i/22);const q=mesh(new THREE.SphereGeometry(0.017,10,8),grainM,V(r*0.7*Math.cos(a),0.032+0.006*(i%3),r*Math.sin(a)),tr);q.castShadow=false}
 // interval clock on the back wall
 const ck=new THREE.Group();ck.position.set(0.36,0.76,-0.475);g.add(ck);C.clock=ck;
 const rg=mesh(new THREE.CylinderGeometry(0.17,0.17,0.02,48),frameM,V(0,0,0),ck);rg.rotation.x=PI/2;
 const ds=mesh(new THREE.CylinderGeometry(0.148,0.148,0.024,48),discM,V(0,0,0.002),ck);ds.rotation.x=PI/2;
 for(let i=0;i<3;i++){const a=i*2*PI/3;const m=rbox(i?0.014:0.026,0.04,0.006,0.002,i?frameM:redM,V(0.118*Math.sin(a),0.118*Math.cos(a),0.018),ck);m.rotation.z=-a}
 const hd=new THREE.Group();hd.position.z=0.022;ck.add(hd);rbox(0.018,0.12,0.008,0.003,redM,V(0,0.055,0),hd);C.hand=hd;
 mesh(new THREE.SphereGeometry(0.015,12,10),redM,V(0,0,0.022),ck);
 C.food=k=>{k=clamp(k);tr.visible=k>0.02;tr.position.set(lerp(-0.7,-0.55,k),lerp(0.02,0.1,k),0);C.lampM.emissiveIntensity=3*k};
 C.time=f=>{hd.rotation.z=-f*2*PI};C.food(0);C.time(0);return C}
const world=new THREE.Group();scene.add(world);
const main=cage(world);const birds=[0,1,2,3].map(c=>pigeon(main.g,c));
const foodPt=V(-0.5,0.62,0);
// grid of 8
const grid=new THREE.Group();scene.add(grid);
const G=[...Array(8).keys()].map(i=>{const C=cage(grid);const P=pigeon(C.g,i);return {C,P}});
function layout(n){G.forEach((o,i)=>{o.C.g.visible=i<n;if(i>=n)return;
 if(n===8){const r=Math.floor(i/3),c=i%3;o.C.g.position.set(((r===2?c+0.5:c)-1)*1.62,(2-r)*1.27,0)}
 else o.C.g.position.set((i%2-0.5)*1.62,(1-Math.floor(i/2))*1.3,0)})}
// human: card table
const hum=new THREE.Group();scene.add(hum);
const Pn=person({parent:hum,pos:V(-0.35,0,-0.55),rotY:PI/2,shirt:0x7b3f61,pants:0x2b2d42,hair:0x2b2118});
rbox(0.62,0.08,0.6,0.04,mat(0x8d6e63),V(-0.35,0.62,-0.62),hum);rbox(0.62,0.8,0.08,0.04,mat(0x8d6e63),V(-0.35,1.05,-1.0),hum);
rbox(2.5,0.08,1.0,0.05,mat(0x2f7d57,{roughness:.9}),V(0.1,0.9,0.28),hum);rbox(2.6,0.06,1.1,0.05,mat(0x6b4530),V(0.1,0.85,0.28),hum);
for(const x of [-0.95,1.15])for(const z of [-0.1,0.65])limb(V(x,0.84,z),V(x,0.03,z),0.05,mat(0x6b4530),hum);
const cardM=mat(0xffffff,{roughness:.5}),cBack=mat(0x3558a8,{roughness:.5});
function pcard(parent,p){const g=new THREE.Group();g.position.copy(p);parent.add(g);rbox(0.17,0.25,0.008,0.004,cardM,V(0,0,0),g);const b=mesh(new THREE.PlaneGeometry(0.145,0.225),cBack,V(0,0,0.0055),g);b.castShadow=false;return g}
const deck=new THREE.Group();deck.position.set(-0.17,0.95,0.12);hum.add(deck);for(let i=0;i<9;i++){const c=pcard(deck,V(0,0.011*i,0));c.rotation.x=-PI/2;c.rotation.z=0.04*Math.sin(i*2)}
const fan=new THREE.Group();hum.add(fan);for(let i=0;i<5;i++){const c=pcard(fan,V(0.07*(i-2),-0.012*(i-2)*(i-2),0.004*i));c.rotation.z=-0.2*(i-2)}
for(const [x,z,n,c] of [[-0.95,0.4,5,0xe63946],[-0.8,0.52,3,0xffd166],[-0.68,0.38,4,0x457b9d]])for(let i=0;i<n;i++)mesh(new THREE.CylinderGeometry(0.06,0.06,0.022,28),mat(c),V(x,0.95+0.025*i,z),hum);
const hBird=pigeon(hum,0);
// end: person + pigeon doing the same ritual
const fin=new THREE.Group();scene.add(fin);
const Pe=person({parent:fin,seated:false,pos:V(-0.5,0,0),rotY:PI/2,shirt:0xe63946,pants:0x2f3e5c,hair:0x2b2118});
const star=(()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?0.055:0.13,a=i*PI/5+PI/2;s[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a))}const m=mesh(new THREE.ExtrudeGeometry(s,{depth:0.02,bevelEnabled:false}),mat(0xffd166),V(-0.31,1.32,0),Pe.g);m.rotation.y=-PI/2;return m})();
mesh(new THREE.CylinderGeometry(0.42,0.46,0.75,48),mat(0xf7f3ea),V(0.62,0.375,0),fin);
const eBird=pigeon(fin,0);
const SHOTS={
 hook:[V(1.0,0.95,2.35),V(0,0.42,0),V(0.7,0.8,2.0),V(0,0.42,0),'dark',38],
 hook2:[V(1.87,1.16,3.30),V(-0.08,0.5,0),V(1.59,1.04,3.03),V(-0.08,0.5,0),'dark',38],
 title:[V(2.53,2.20,4.29),V(0,0.5,0),V(2.09,1.87,3.96),V(0,0.5,0),'cream',38],
 setup:[V(1.76,1.32,3.96),V(0,0.52,0),V(1.54,1.16,3.63),V(0,0.52,0),'cream',38],
 rule:[V(1.32,1.10,3.85),V(0,0.52,0),V(1.54,1.10,3.63),V(0,0.52,0),'mint',38],
 predict:[V(1.43,1.04,3.74),V(0,0.52,0),V(1.21,0.99,3.41),V(0,0.52,0),'lav',38],
 result:[V(1.26,2.52,13.23),V(0,1.68,0),V(0.84,2.31,12.81),V(0,1.68,0),'rose',38],
 turn:[V(0.99,1.65,3.08),V(0,0.45,0),V(0.88,1.54,2.86),V(0,0.45,0),'sky',38],
 corner:[V(1.54,0.99,2.97),V(-0.12,0.52,-0.1),V(1.32,0.94,2.64),V(-0.15,0.54,-0.1),'mint',38],
 swing:[V(-0.11,1.49,3.08),V(-0.02,0.42,0),V(-0.06,1.38,2.86),V(-0.02,0.42,0),'lav',38],
 why:[V(1.54,1.32,3.74),V(0,0.52,0),V(1.32,1.16,3.41),V(0,0.52,0),'cream',38],
 stop:[V(1.87,1.16,3.30),V(-0.08,0.5,0),V(1.59,1.04,3.03),V(-0.08,0.5,0),'dark',38],
 human:[V(0.5,2.3,7.2),V(0.12,1.62,0),V(0.3,2.2,6.7),V(0.12,1.62,0),'dark',38],
 counter:[V(1.24,1.96,8.55),V(0,1.12,0),V(0.82,1.75,8.14),V(0,1.12,0),'gray',38],
 nature:[V(1.43,0.88,2.86),V(-0.2,0.48,0.05),V(0.99,0.77,2.31),V(-0.25,0.46,0.08),'sky',38],
 end:[V(0,1.8,7.5),V(0,1.4,0),V(0,1.75,7.0),V(0,1.4,0),'dark',38],
 cite:[V(1.76,1.32,3.96),V(0,0.52,0),V(1.54,1.16,3.63),V(0,0.52,0),'cream',38],
};
const scr=(x,y)=>V(x,y,0.5).unproject(camera);
const win=(u,a,b,f=0.18)=>clamp((u-a)/f)*clamp((b-u)/f);
const PEC=[(P,u)=>D.turn(P,u*3.4),(P,u)=>D.corner(P,u),(P,u)=>D.toss(P,u),(P,u)=>D.swing(P,u),(P,u)=>D.idle(P,u,1),(P,u)=>D.swing(P,u+0.5),(P,u)=>D.brush(P,u),(P,u)=>D.idle(P,u,3)];
function update(id,u,t,s){
 const L={};
 const isGrid=id==='result'||id==='counter';scene.fog.near=isGrid?16:9;scene.fog.far=isGrid?34:24;
 const isG_=isGrid,isH=id==='human',isE=id==='end';
 main.g.visible=!isGrid&&!isH&&!isE;grid.visible=isGrid;hum.visible=isH;fin.visible=isE;
 const tag=(k,txt,cls,w,at,sc=1,bub=false,until=1e9)=>{L[k]=[txt,cls,w,eout((u-at)/0.25)*clamp((until-u)/0.15),0,sc*back((u-at)/0.35),bub]};
 let B=birds[0];const use=i=>{B=birds[i]};
 if(id==='corner')use(1);if(id==='swing')use(2);if(id==='stop'||id==='hook2')use(3);if(id==='nature')use(1);
 birds.forEach(b=>{b.g.visible=b===B});B.reset();main.food(0);main.time((t/6)%1);main.clock.visible=true;
 if(id==='hook'){D.turn(B,2.7+u*3.0);main.clock.visible=false}
 if(id==='hook2'||id==='stop'){D.hop(B,t);main.clock.visible=false;
  const a=id==='hook2'?1.1:2.85,d=id==='hook2'?1.9:1.7;const n=Math.floor(10000*Math.pow(clamp((u-a)/d),1.8)/100)*100;
  tag('x','エサ ×','',foodPt.clone().add(V(0.02,0.24,0.1)),id==='hook2'?0.15:1.9,1.25);
  if(u>a)L['n'+n]=[n>=10000?'1万回以上':n.toLocaleString()+' 回','y',scr(0,-0.3),1,0,n>=10000?1.9+0.25*Math.max(0,1-(u-a-d)/0.3):1.9]}
 if(id==='title'){D.idle(B,u,0.4);tag('t','B. F. スキナー (1948)','',V(0.05,0.92,0.1),0.3,1.0)}
 if(id==='setup'){
  const f=clamp((u-0.6)/2.8);main.time(u<0.6?0:f);const k=win(u,3.42,99);main.food(k);
  if(u<3.55)D.idle(B,u,0.4);else D.eat(B,u);
  tag('c','15秒おき','y',V(0.36,0.55,-0.4),2.0,1.05);tag('f','エサ','teal',foodPt,3.5,1.25)}
 if(id==='rule'){ // 動いても、じっとしていても、同じ時刻にエサ
  const k=win(u,2.2,99);main.time(clamp(u/2.2));main.food(k);
  if(u<1.12)D.turn(B,0.5+u*4.5);else D.idle(B,0.4,0.2);
  tag('a','動いても','',V(0.05,0.82,0.1),0.15,1.15,false,1.12);tag('b','じっとしても','',V(0.05,0.82,0.1),1.2,1.15,false,2.2);
  tag('f','同じようにエサ','teal',foodPt.clone().add(V(0.1,0.22,0.1)),2.25,1.15)}
 if(id==='predict'){D.idle(B,u,0.2);tag('w','じーっ…','',V(0.02,0.85,0),0.8,1,true)}
 if(id==='result'){layout(8);G.forEach((o,i)=>{o.P.reset();o.C.food(0);o.C.time((t/6)%1);if(u<1.3)D.idle(o.P,u,i);else PEC[i](o.P,u+i*0.37)});
  scene.updateMatrixWorld(true);let j=0;G.forEach((o,i)=>{if(i===4||i===7)return;tag('g'+i,'くり返す','y',o.C.g.localToWorld(V(-0.12,0.84,0.5)),2.6+0.15*j++,0.75)});}
 if(id==='turn')D.turn(B,0.8+u*3.6);
 if(id==='corner')D.corner(B,u);
 if(id==='swing')D.swing(B,u);
 if(id==='why'){const T0=1.87,F1=3.18,T1=4.5,F2=6.21;
  main.time(u<F1?clamp(u/F1):u<F2?clamp((u-F1)/(F2-F1)):0);main.food(Math.max(win(u,F1-0.1,4.4),win(u,F2-0.1,99)));
  const a0=PI/2;
  if(u<T0)D.idle(B,u,0.05);else if(u<F1+0.12)D.turn(B,a0+2*PI*clamp((u-T0)/(F1-T0+0.12)));else if(u<4.45)D.eat(B,u);
  else if(u<F2+0.12)D.turn(B,a0+4*PI*clamp((u-T1)/(F2+0.12-T1)));else D.eat(B,u);
  tag('a','たまたま','',V(0.05,0.82,0.1),T0,1.2,false,F1);tag('f','エサが出た！','teal',foodPt.clone().add(V(0.1,0,0.1)),F1,1.2,false,4.4);
  tag('b','また回る','',V(0.05,0.82,0.1),4.66,1.2,false,F2);tag('e','またエサ！','teal',foodPt.clone().add(V(0.1,0,0.1)),F2,1.2)}
 if(id==='human'){Pn.pose(1,0.75,1.75);const tp=Math.max(0,Math.sin((u-0.7)*7.5))*(u>0.7?1:0);Pn.pose(0,0.95+0.12*tp,0.75+0.3*tp);
  Pn.head.rotation.set(0,0.12*Math.sin(t*2),0.22);
  hBird.reset();D.turn(hBird,u*3.4);hBird.g.scale.setScalar(1.15);hBird.g.position.multiplyScalar(1.1).add(V(0.72,0.9,0.28));
  scene.updateMatrixWorld(true);const hw=wpos(Pn.arms[1].hand);fan.position.copy(hw).add(V(0,0.1,0.12));fan.rotation.set(-0.25,0.15,0);
  tag('a','いいカード来い…！','',wpos(Pn.head).add(V(0.1,0.42,0)),0.9,0.85,true);tag('h','おまじない','y',V(-0.4,1.2,0.3),2.55,1.0);tag('p','ハトの「儀式」','teal',V(0.75,1.84,0.28),2.55,0.95)}
 if(id==='counter'){layout(4);const T=5.05;const f=u<T?0.1+0.75*clamp(u/T):0.85+0.1*clamp((u-T)/3.4);
  G.slice(0,4).forEach((o,i)=>{o.P.reset();o.C.food(0);o.C.time(f);if(u<T-0.1)[(P,v)=>D.turn(P,v*3),(P,v)=>D.brush(P,v),(P,v)=>D.idle(P,v,2),(P,v)=>D.toss(P,v)][i](o.P,u);else D.wall(o.P,u,i*1.3)});
  scene.updateMatrixWorld(true);
  tag('t','エサの直前','y',V(0,1.22,0.6),3.66,1.15);
  G.slice(0,4).forEach((o,i)=>tag('g'+i,'壁をつつく','',o.C.g.localToWorld(V(0.1,0.92,0.5)),5.87+0.12*i,0.9))}
 if(id==='nature'){D.wall(B,u);main.time(0.85+0.12*clamp(u/4.6));}
 if(id==='end'){const a=2*PI*eio(clamp((u-1.45)/1.5));Pe.g.rotation.y=PI/2+a;Pe.pose(0,0.35+0.5*win(u,1.4,3),0.9);Pe.pose(1,0.35+0.5*win(u,1.4,3),0.9);
  Pe.g.position.y=0.05*Math.abs(Math.sin(a*2));if(u>3.4)Pe.head.rotation.x=0.18*eout((u-3.4)/0.4);else Pe.head.rotation.x=0;
  eBird.reset();const ea=PI/2+PI+a;D.turn(eBird,ea);eBird.g.scale.setScalar(1.35);eBird.g.position.multiplyScalar(0.9).add(V(0.57,0.71,0));
  if(a<=0||a>=2*PI-0.001){eBird.legs.forEach(l=>l.rotation.z=0);eBird.head.rotation.y=0.3*Math.sin(t*2)}
  tag('a','勝った日と同じ服','',V(-0.5,0.98,0.45),0.28,0.95);tag('b','いつもの順番','',V(0.62,1.76,0),1.49,0.95);}
 if(id==='cite'||id==='outro')D.turn(B,t*3);
 return L;
}
return {SHOTS,update};
}
