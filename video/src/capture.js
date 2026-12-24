// 逐格錄製真正的 index.html 操作；時間由模擬時鐘推進
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const ROOT='/home/user/parking',FPS=+process.env.FPS||30,DPR=+process.env.DPR||3;
const OUT=__dirname+'/work/ph'+FPS;const W=390,H=790;
const LF=__dirname+'/dl/x_leaflet-1.9.4.tgz/package/dist/';
const NT=__dirname+'/dl/x_fontsource-noto-sans-tc-5.3.2.tgz/package/';
const world=JSON.parse(fs.readFileSync(__dirname+'/work/world.json'));
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const L='ABCDEFGHJKLMNPQRSTUVWXYZ';const occ=[];
for(const [n] of world.bays){ if(['66','393','369','25'].includes(n))continue; if(rnd()<.68){let p;do{p=[0,0,0].map(()=>L[Math.floor(rnd()*24)]).join('')+'-'+String(Math.floor(rnd()*9000)+1000)}while(p.includes('25'));occ.push([n,p,'B2F'])}}
occ.push(['66','KLM-6601','B2F'],['393','XYZ-1255','B2F'],['369','DEF-3690','B2F']);
fs.writeFileSync(__dirname+'/work/occ.json',JSON.stringify(occ.map(o=>o[0])));
const occ1=[];for(let n=1;n<=221;n++){if(n===36)occ1.push([n,'ABC-2588']);else if(rnd()<.6){let q=String(Math.floor(rnd()*9000)+1000);if(q.includes('25'))q='7741';occ1.push([n,'TWA-'+q])}}
fs.writeFileSync(__dirname+'/work/occ1.json',JSON.stringify(occ1.map(o=>String(o[0]))));
const DIS=new Set([55,56,57,59,60,61,91,92,93,95,96,232,271,272,273,274,479,480]),PAR=new Set([230,231,259,260,275,276,180,181,460,461,478]),EVS=new Set([97,99,100,101,102,103,104,105,106,107,108,109,110,111,112]);
const api={data:occ.map(([n,p,f])=>({Floor:f,ParkingNumber:f+'-'+n.padStart(3,'0'),LicensePlate:p,Type:DIS.has(+n)?'身障車格':PAR.has(+n)?'親子車格':EVS.has(+n)?'電動車格':'一般車格'})).concat(occ1.map(([n,p])=>({Floor:'B1F',ParkingNumber:'B1F-'+String(n).padStart(3,'0'),LicensePlate:p,Type:'一般車格'})))};
const mime={'.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.geojson':'application/json','.png':'image/png','.css':'text/css','.js':'text/javascript'};
const fcss=[400,700].map(w=>fs.readFileSync(NT+w+'.css','utf8').replace(/url\(\.\/files/g,'url(https://app.local/__f')).join('\n')+`\n*{font-family:Arimo,'Liberation Sans','Noto Sans TC','Noto Color Emoji',sans-serif!important}`;
(async()=>{
 const b=await chromium.launch();let open;const gate=new Promise(r=>open=r);
 async function clip(name,t0,t1,script){
  const dir=`${OUT}/${name}`;fs.mkdirSync(dir,{recursive:true});
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:DPR,serviceWorkers:'block',hasTouch:true,timezoneId:'Asia/Taipei',isMobile:true});
  const p=await ctx.newPage();p.on('pageerror',e=>console.log(name,'ERR',e.message));p.on('dialog',d=>{console.log(name,'ALERT',d.message());d.dismiss()});
  await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
   if(u.host==='app.local'){ if(u.pathname.startsWith('/__f'))return r.fulfill({path:NT+'files'+u.pathname.slice(4)});
     const f=ROOT+(u.pathname==='/'?'/index.html':u.pathname);return fs.existsSync(f)?r.fulfill({path:f,contentType:mime[path.extname(f)]}):r.fulfill({status:404})}
   if(u.host==='unpkg.com')return r.fulfill({path:LF+path.basename(u.pathname)});
   if(u.host.includes('sto-tek')){if(name==='occ')await gate;return r.fulfill({json:api,headers:{'access-control-allow-origin':'*'}})}
   return r.abort()});
  await ctx.addInitScript(()=>{try{delete DeviceOrientationEvent.requestPermission;DeviceOrientationEvent.requestPermission=undefined}catch(e){}});
  await ctx.addInitScript(css=>{const add=()=>{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)};document.head?add():addEventListener('DOMContentLoaded',add)},fcss);
  await p.clock.install({time:new Date('2026-03-06T21:31:00+08:00')});
  await p.goto('https://app.local/index.html');await p.evaluate(()=>dataReady);
  await p.evaluate(()=>{map.options.zoomSnap=0;map.setView([22.6229,120.3422],19,{animate:false})});
  await p.clock.runFor(1500);await p.waitForTimeout(900);
  await p.evaluate(()=>document.fonts.ready);
  const step=async ms=>{await p.clock.runFor(ms);for(const f of p.frames())await f.evaluate(ms=>{for(const a of document.getAnimations()){a.pause();const e=a.effect.getComputedTiming().endTime;const c=(a.currentTime||0)+ms;if(c>=e)a.finish();else a.currentTime=c}},ms).catch(()=>{})};
  const taps=[];let now=t0;
  const api_={p,step,
   xy:async(sel,o={})=>{const l=(o.frame||p).locator(sel).first();const r=await l.boundingBox();return[r.x+r.width/2,r.y+r.height/2]},
   down:async(x,y)=>{taps.push([+now.toFixed(3),+x.toFixed(1),+y.toFixed(1)]);await p.mouse.move(x,y);await p.mouse.down()},up:()=>p.mouse.up()};
  const ev=await script(api_);ev.sort((a,b)=>a[0]-b[0]);
  const n=Math.round((t1-t0)*FPS);let ms=0;
  for(let i=0;i<n;i++){now=t0+i/FPS;
   while(ev.length&&ev[0][0]<=now+1e-6){const e=ev.shift();const r=await e[1](now);if(Array.isArray(r))ev.push(...r),ev.sort((a,b)=>a[0]-b[0]);}
   if(script.every)await script.every(now,p);
   const m=Math.round((i+1)*1000/FPS);await step(m-ms);ms=m;
   await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:90});
  }
  fs.writeFileSync(`${dir}/taps.json`,JSON.stringify({t0,t1,taps}));console.log(name,n,JSON.stringify(taps));await ctx.close();
 }
 const tap=(a,t,sel,o={})=>[t,async()=>{const[x,y]=typeof sel==='function'?await sel():await a.xy(sel,o);await a.down(x,y);return[[t+.1,async()=>{await a.up();if(o.after)await o.after()}]]}];
 const key=(a,t,k)=>tap(a,t,`.key-btn:text-is("${k}")`);
 const view=(a,t,lat,lng,z,dur)=>[t,()=>a.p.evaluate(([lat,lng,z,dur])=>map.flyTo([lat,lng],z,{duration:dur}),[lat,lng,z,dur])];
 const pre=async(a,fn)=>{await a.p.evaluate(fn);await a.step(1200);await a.p.waitForTimeout(200);await a.step(600)};
 const C={
  search:[11.5,20,async a=>[tap(a,12.5,'#combinedInput'),key(a,13,'3'),key(a,13.5,'6'),key(a,14,'9'),key(a,14.5,'搜尋'),tap(a,16.5,'#combinedInput'),key(a,17,'B'),key(a,17.5,'6'),key(a,18,'搜尋')]],
  nav:[20,31,async a=>{await pre(a,()=>{highlightSpot('B2',findFeature('B2','B06'));document.getElementById('keypadSection').classList.remove('active')});
    return[tap(a,20.5,'#combinedInput'),key(a,21,'3'),key(a,21.5,'9'),key(a,22,'3'),key(a,22.5,'設為終點'),tap(a,23.25,'#combinedInput'),view(a,23.5,22.62312,120.34186,19.7,.8),
     tap(a,24.75,()=>a.p.evaluate(()=>{const q=map.latLngToContainerPoint([22.62307,120.34187]);return[q.x,q.y]})),tap(a,25.75,'.popup-btn.from')]}],
  compass:[36.5,42.5,async a=>{await pre(a,()=>{applyPoint('B2','393',layerPos(findFeature('B2','393')),'to');applyPoint('B2','戲劇院B2票口',layerPos(findFeature('B2','戲劇院B2票口')),'from')});
    await a.p.evaluate(()=>{document.getElementById('map').style.transition='scale .35s ease-in-out'});
    return[tap(a,37.5,'#compassBtn')]}],
  plate:[42,54,async a=>{const fr=()=>a.p.frames().find(f=>f.url().includes('instant'));const o=(x={})=>({get frame(){return fr()},...x});
    const scroll=(t,to,d)=>[t,async()=>{const from=await fr().evaluate(()=>scrollY);const r=[];for(let i=1;i<=d*FPS;i++){const u=i/(d*FPS),e=1-Math.pow(1-u,3);r.push([t+i/FPS,()=>fr().evaluate(y=>scrollTo(0,y),from+(to-from)*e)])}return r}];
    const type=(t,v)=>[t,()=>fr().evaluate(v=>{document.getElementById('plateInput').value=v},v)];
    return[tap(a,42.5,'#openInstant',{after:async()=>{await a.p.waitForTimeout(700)}}),scroll(43.4,900,.7),tap(a,44.25,'#plateInput',o()),type(44.5,'2'),type(45,'25'),tap(a,45.5,'#search-btn',o()),scroll(45.75,900,.4),tap(a,46.5,'.result-row:has-text("ABC-2588") .guide-btn',o({after:async()=>{await a.p.waitForTimeout(300)}})),tap(a,47.75,'#floorBadge'),key(a,48.25,'D'),key(a,48.5,'2'),key(a,48.75,'0'),key(a,49.25,'設為起點'),tap(a,51.25,'.route-next')]}],
  occ:[53.5,58,async a=>{await pre(a,()=>map.setView([22.62285,120.342325],17.72,{animate:false}));
    return[tap(a,54,'#occupancyBtn'),[54.5,async()=>{open();for(let i=0;i<200&&await a.p.evaluate(()=>document.getElementById('occupancyBtn').innerHTML!=='🚥');i++)await a.p.waitForTimeout(25)}]]}]
 };
 // 羅盤方位（與片頭手機旋轉同一函式）
 const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)};
 const head=t=>-38*ss(37.9,39.1,t)+72*ss(39.3,40.7,t)-34*ss(40.8,41.7,t);
 C.compass[2].every=async(t,p)=>{if(t>37.62)await p.evaluate(h=>dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:360-h+1e-4,beta:0,gamma:0})),head(t))};
 // 模擬 hourglass：延遲 API 回應
 const only=(process.argv[2]||Object.keys(C).join()).split(',');
 await Promise.all(only.map(k=>clip(k,...C[k]).catch(e=>console.log(k,'FAIL',e))));
 await b.close();
})()
