const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),{spawn}=require('child_process');
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff'};
const srv=http.createServer((q,r)=>{const f=__dirname+decodeURIComponent(q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':MT[path.extname(f)]||'text/plain','cache-control':'max-age=9'});r.end(d||'')})}).listen(0);
const [mode,...a]=process.argv.slice(2);const ph=process.env.PH||10;
(async()=>{const port=srv.address().port;
 const mk=async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});p.on('console',m=>m.text().startsWith('vi')||m.type()==='error'?console.log('C',m.text()):0);await p.goto(`http://localhost:${port}/stage.html?ph=${ph}`);await p.waitForFunction('window.READY',null,{timeout:180000});await p.evaluate(()=>document.fonts.ready);return[b,p]};
 if(mode==='still'){const[b,p]=await mk();fs.mkdirSync('work/st',{recursive:true});for(const t of a){const s=Date.now();await p.evaluate(t=>seek(t),+t);await p.screenshot({path:`work/st/${(+t).toFixed(2).padStart(5,'0')}.jpg`,type:'jpeg',quality:88});console.log(t,Date.now()-s)}await b.close()}
 else{const fps=+a[0],N=+a[1]||4,T0=+(a[2]||0),T1=+(a[3]||60);const tot=Math.round((T1-T0)*fps);fs.mkdirSync('work/seg',{recursive:true});
  // 工作切段：每段 2 秒，動態分配給各 worker
  const seg=[];for(let s=0;s<tot;s+=fps*2)seg.push(s);const n0=seg.length;let done=0;const segs=seg.map((s,i)=>[i,s,Math.min(tot,s+fps*2)]);const q=segs.filter(([i])=>!fs.existsSync(`work/seg/${i}.ok`));
  await Promise.all(Array.from({length:N},async()=>{const[b,p]=await mk();while(q.length){const[i,s,e]=q.shift();const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','14','-pix_fmt','yuv420p','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`work/seg/${String(i).padStart(3,'0')}.mp4`],{stdio:['pipe','inherit','inherit']});
   for(let k=s;k<e;k++){await p.evaluate(t=>seek(t),T0+k/fps);const d=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}
   ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.writeFileSync(`work/seg/${i}.ok`,'');console.log('seg',i,++done+'/'+n0)}await b.close()}));
  }
 srv.close()})().catch(e=>{console.log('FAIL',e);process.exit(1)});
