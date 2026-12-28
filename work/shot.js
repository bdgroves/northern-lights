const {chromium}=require('/opt/npm-tools/node_modules/playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root='/home/claude/ice/site',ty={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.bin':'application/octet-stream'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':ty[path.extname(f)]||'text/plain'});r.end(b)})});
(async()=>{const jobs=JSON.parse(fs.readFileSync(process.argv[2]));await new Promise(r=>srv.listen(0,r));const port=srv.address().port;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const [w,h]=(process.argv[3]||'640x360').split('x').map(Number);
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('['+m.type()+']',m.text().slice(0,900))});p.on('pageerror',e=>console.log('[pageerror]',e.message,e.stack?.slice(0,300)));
 await p.route(/fonts\.g/,r=>r.abort());await p.addInitScript(`window.__SHOT=1;window.__PR=${process.argv[4]||1}`);const t0=Date.now();await p.goto('http://localhost:'+port+'/');
 try{await p.waitForFunction('window.__ready||!document.querySelector("#err").hidden',{timeout:240000})}catch(e){console.log('not ready',e.message.slice(0,100))}
 console.log('ready',Date.now()-t0,'ms',await p.evaluate(()=>document.querySelector('#err').hidden?'':document.querySelector('#err').textContent));
 for(const j of jobs){const t=Date.now();const r=await p.evaluate(j.js).catch(e=>'ERR '+e.message.slice(0,500));if(j.wait)await p.waitForTimeout(j.wait);if(j.out){await p.screenshot({path:j.out,timeout:120000}).catch(e=>console.log(e.message.slice(0,200)))}console.log(j.out||'-',Date.now()-t,'ms',r===undefined?'':JSON.stringify(r))}
 await b.close();srv.close()})();
