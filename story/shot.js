// usage: node shot.js <name> <outdir> <fps> [t1,t2,...]   （秒のリストを渡すとその静止画だけ）
// 環境変数 WORKERS / WK で分担、RESUME=1 で描画済みを飛ばす
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=__dirname;const types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
(async()=>{
 const [name,out,fps,list]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 p.on('console',m=>console.log('[page]',m.text()));p.on('pageerror',e=>console.log('[err]',e.message));
 await p.goto('http://localhost:'+srv.address().port+'/index.html?s='+name);await p.waitForFunction('window.READY',null,{timeout:300000});
 const total=await p.evaluate('window.TOTAL');
 let idx=[...Array(Math.ceil(total*fps)).keys()];const W_=+(process.env.WORKERS||1),K_=+(process.env.WK||0);idx=idx.filter(i=>i%W_===K_);
 if(process.env.RESUME)idx=idx.filter(i=>!fs.existsSync(`${out}/${String(i).padStart(5,'0')}.jpg`));
 const times=list?list.split(',').map(Number):idx.map(i=>i/fps);
 const t0=Date.now();
 for(let i=0;i<times.length;i++){await p.evaluate(t=>window.renderAt(t),times[i]);
  await p.screenshot({path:`${out}/${list?'t'+times[i]:String(Math.round(times[i]*fps)).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});
  if(i%60==0)console.log(i,'/',times.length,((Date.now()-t0)/1000).toFixed(0)+'s')}
 await b.close();srv.close();
})();
