const fs=require('fs');const at=(process.argv[2]||'').split(',').map(Number);const J=[{js:"window.__skip=1;$('#start').click();window.__n=0;0",wait:800}];let g=0;
for(const t of at){while(g<t-.351){const n=Math.min(40,Math.ceil((t-.35-g)/.1-1e-6));J.push({js:`(()=>{for(let i=0;i<${n};i++){step(.1,window.__n+=.1)}return[+gt.toFixed(1),shot,cam.space,+black.toFixed(2),stop&&stop.k,fly?+fly.t.toFixed(2):0]})()`,wait:60});g+=n*.1}
 J.push({js:`(()=>{window.__skip=0;for(let i=0;i<8;i++)step(.045,window.__n+=.045);window.__skip=1;return[+gt.toFixed(1),shot,cam.space,+black.toFixed(2),stop&&stop.k,hm(T)]})()`,wait:900,out:`/tmp/t${t}.png`});g+=.36}
fs.writeFileSync('/tmp/tour.json',JSON.stringify(J))
