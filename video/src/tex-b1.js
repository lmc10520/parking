const {chromium}=require('playwright'),fs=require('fs');const w=JSON.parse(fs.readFileSync('work/world.json'));
(async()=>{const b=await chromium.launch();const pxu=66;// 124x92 world, 2x2 tiles
const p=await b.newPage({viewport:{width:4092,height:3036}});
const k=pxu/10,deg=-w.theta*180/Math.PI;let svg=fs.readFileSync('/home/user/parking/B1-20260501-geo.svg','utf8').replace(/<\?xml.*?\?>/,'').replace('<svg ','<svg width="1300" height="1140" style="position:absolute;left:0;top:0;overflow:visible" ');
svg=svg.replace(/(<polygon points="[^"]+" )fill="#fff"/,'$1fill="none"').replace('fill="#f0f0f0"','fill="none"');
for(let j=0;j<2;j++)for(let i=0;i<2;i++){const ox=62*pxu-i*4092,oy=46*pxu-j*3036;
await p.setContent(`<body style="margin:0;overflow:hidden"><div style="position:absolute;transform-origin:0 0;transform:translate(${ox}px,${oy}px) rotate(${deg}deg) scale(${k}) translate(${-w.center[0]}px,${-w.center[1]}px)">${svg}</div>`);
await p.screenshot({path:`work/floorb1_${i}${j}.png`,omitBackground:true})}
await b.close()})()
