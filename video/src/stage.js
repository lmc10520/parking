import * as T from '/lib/three.module.js';
const $=s=>document.querySelector(s),FPSD=+(new URLSearchParams(location.search).get('ph')||30);
const J=u=>fetch(u).then(r=>r.json());
const [W,OCC,W1,OCC1]=await Promise.all(['world','occ','b1','occ1'].map(f=>J(`/work/${f}.json`)));
// ───────── 緩動 ─────────
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const u=(t,a,b)=>cl((t-a)/(b-a));
const io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2, out=x=>1-(1-x)**4, ino=x=>x*x*x, sm=x=>x*x*x*(x*(x*6-15)+10);
const back=x=>{const c=1.9;return x<=0?0:x>=1?1:1+(c+1)*(x-1)**3+c*(x-1)**2};
const inout=(t,a,b,c,d)=>out(u(t,a,b))*(1-ino(u(t,c,d)));
const keys=(K,t)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;if(i>=K.length-1||t<=K[0][0])return K[Math.min(i,K.length-1)].slice(1).map(v=>v);
 const a=K[i],b=K[i+1],e=(typeof b[b.length-1]==='function'?b[b.length-1]:io)(u(t,a[0],b[0]));return a.slice(1).map((v,j)=>typeof v==='number'?mix(v,b[j+1],e):v)};
// ───────── three ─────────
const R=new T.WebGLRenderer({canvas:$('#gl'),antialias:true,preserveDrawingBuffer:true});R.setSize(1920,1080,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene(),cam=new T.PerspectiveCamera(35,16/9,.5,600);const col=h=>new T.Color(h);
const BG=[col('#0b0807'),col('#e9e5e1')];S.background=BG[1].clone();S.fog=new T.Fog(0xe9e5e1,110,330);
const hemi=new T.HemisphereLight(0xffffff,0xd8cfc8,2.1),sun=new T.DirectionalLight(0xfff4ea,1.7);sun.position.set(-50,95,40);sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-75,right:75,top:62,bottom:-62,near:10,far:230});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;S.add(hemi,sun,sun.target);
const spot=new T.SpotLight(0xfff1d8,0,80,.5,1,1);S.add(spot,spot.target);
const lam=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),bas=(c,o={})=>new T.MeshBasicMaterial({color:c,...o});
const INK='#231815',ZC={A:'#DABE00',B:'#E98B19',C:'#E50012',D:'#0072BE',E:'#2B8D56'};
const ground=new T.Mesh(new T.PlaneGeometry(1200,1200),lam('#d9d3ce'));ground.rotation.x=-Math.PI/2;ground.position.y=-.35;ground.receiveShadow=true;S.add(ground);
const quadShape=p=>new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1])));
const ext=(p,h,m,y=0)=>{const g=new T.ExtrudeGeometry(quadShape(p),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.y=y;return o};
const slab=ext(W.wall,.33,lam('#ffffff'),-.34);slab.receiveShadow=true;S.add(slab);
const TL=new T.TextureLoader(),load=s=>new Promise(r=>TL.load(s,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;r(t)}));
for(let j=0;j<2;j++)for(let i=0;i<2;i++){const t=await load(`/work/floor_${i}${j}.png`);const m=new T.Mesh(new T.PlaneGeometry(62,46),lam('#fff',{map:t,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(-31+62*i,.012,-23+46*j);m.receiveShadow=true;m.renderOrder=1;S.add(m)}
// 外牆
{const w=W.wall;for(let i=0;i<4;i++){const a=w[i],b=w[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const m=new T.Mesh(new T.BoxGeometry(L+.5,1.1,.5),lam('#fff'));m.position.set((a[0]+b[0])/2,.5,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);m.castShadow=m.receiveShadow=true;S.add(m)}}
// 文字貼圖
await Promise.all(['700 100px "Barlow Semi Condensed"','900 100px "Noto Sans TC"','500 20px "Noto Sans TC"','600 20px "Barlow Semi Condensed"'].map(f=>document.fonts.load(f,'ABC019車停哪？場尋輔助連結搜尋導航羅盤號空位加入主畫面')));
const txt=(s,w,h,bg,fg,px,font='"Barlow Semi Condensed"',wt=700)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;x.font=`${wt} ${px}px ${font}`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,w/2,h*.53);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// 建築量體（沿用節點圖的深色量體＋分區色框）
const halls=W.halls.map(([p,z,n],i)=>{const g=new T.Group(),H=3.4;const b=ext(p,H,lam('#e3e3e3'));b.castShadow=b.receiveShadow=true;g.add(b);
 const pts=p.map(q=>[q[0],q[1]]);const mk=(y,h,o)=>{pts.forEach((a,k)=>{const c=pts[(k+1)%pts.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);const m=new T.Mesh(new T.BoxGeometry(L+.3,h,.3),bas(ZC[z]));m.position.set((a[0]+c[0])/2,y,(a[1]+c[1])/2);m.rotation.y=-Math.atan2(c[1]-a[1],c[0]-a[0]);g.add(m)})};mk(H,.3);mk(.12,.24);
 if(n){const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;const zh={'Recital Hall':'表演廳','Concert Hall':'音樂廳','Playhouse':'戲劇院','Opera House':'歌劇院','Main Entrance':'入口大廳'}[n];
  const c=document.createElement('canvas');c.width=1024;c.height=420;const x=c.getContext('2d');x.fillStyle=ZC[z];x.textAlign='center';x.font='900 190px "Noto Sans TC"';x.fillText(zh,512,190);x.fillStyle='#231815';x.font='600 112px "Barlow Semi Condensed"';x.fillText(n,512,330);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const s=n==='Main Entrance'?15:18;const m=new T.Mesh(new T.PlaneGeometry(s,s*.41),bas('#fff',{map:t,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(cx+(n==='Main Entrance'?1:0),H+.17,cz+(n==='Main Entrance'?-1:0));g.add(m)}
 S.add(g);return g});
// 柱子（貼上柱號）
const pillars=(PL,parent)=>{const N=PL.length,cs=128,cols=16,rows=12,c=document.createElement('canvas');c.width=cols*cs;c.height=rows*cs;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 const pos=[],uv=[],nor=[],idx=[];PL.forEach(([n,p],k)=>{const i=k%cols,j=Math.floor(k/cols);x.fillStyle=ZC[n[0]];x.fillRect(i*cs,j*cs,cs,cs);x.fillStyle='#fff';x.font='700 66px "Barlow Semi Condensed"';x.fillText(n,i*cs+cs/2,j*cs+cs/2+4);
  const s=.42;const box=(y0,y1,U0,V0,U1,V1,s)=>{[[0,1],[1,0],[0,-1],[-1,0]].forEach(([dx,dz])=>{const b=pos.length/3,tx=dz,tz=-dx;for(const[a,h]of[[-1,0],[1,0],[1,1],[-1,1]]){pos.push(p[0]+dx*s+tx*a*s,h?y1:y0,p[1]+dz*s+tz*a*s);nor.push(dx,0,dz);uv.push(a<0?U0:U1,h?V1:V0)}idx.push(b,b+1,b+2,b,b+2,b+3)});
   const b=pos.length/3;for(const[a,d]of[[-1,1],[1,1],[1,-1],[-1,-1]]){pos.push(p[0]+a*s,y1,p[1]+d*s);nor.push(0,1,0);uv.push(U0,V0)}idx.push(b,b+1,b+2,b,b+2,b+3)};
  const w=1/cols,h=1/rows,Y=1-(j+1)*h;box(0,1.0,1-.5*w,.5*h,1-.5*w,.5*h,s*.94);box(1.0,1.9,i*w,Y,(i+1)*w,Y+h,s);box(1.9,2.6,1-.5*w,.5*h,1-.5*w,.5*h,s*.94)});
 x.fillStyle='#f4f1ee';x.fillRect((cols-1)*cs,(rows-1)*cs,cs,cs);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(g,lam('#fff',{map:t}));m.castShadow=m.receiveShadow=true;parent.add(m)};pillars(W.pillars,S);
const B1G=new T.Group();S.add(B1G);B1G.visible=false;const Y1=22;pillars(W1.pillars,B1G);
// ───────── 車 ─────────
const prof=(pts,w,b)=>{const s=new T.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-(w-2*b)/2);return g};
const bodyG=prof([[-1.08,.2],[-1.12,.44],[-1.05,.52,-.95,.53],[-.78,.55],[.42,.53],[.95,.46],[1.1,.43,1.1,.3],[1.08,.18]],.94,.05);
const cabG=prof([[-.86,.5],[-.6,.8],[-.5,.86,-.3,.87],[.02,.86],[.12,.85,.2,.78],[.52,.5]],.8,.06);
const roofG=prof([[-.56,.86],[-.5,.9],[-.3,.915],[.0,.905],[.1,.87]],.7,.03);
const wheelG=new T.CylinderGeometry(.19,.19,.98,14);wheelG.rotateX(Math.PI/2);
const merge=(...gs)=>{const p=[],n=[];gs.forEach(g=>{g=g.index?g.toNonIndexed():g;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const wh=merge(wheelG.clone().translate(.68,.19,0),wheelG.clone().translate(-.68,.19,0));
const lampG=merge(new T.BoxGeometry(.06,.09,.2).translate(1.1,.38,.32),new T.BoxGeometry(.06,.09,.2).translate(1.1,.38,-.32)),tailG=merge(new T.BoxGeometry(.05,.08,.22).translate(-1.14,.44,.32),new T.BoxGeometry(.05,.08,.22).translate(-1.14,.44,-.32));
const mkBays=L=>{const o={};L.forEach(([n,p])=>{const c=[0,1].map(k=>(p[0][k]+p[1][k]+p[2][k]+p[3][k])/4);const e1=[p[1][0]-p[0][0],p[1][1]-p[0][1]],e2=[p[2][0]-p[1][0],p[2][1]-p[1][1]];const l=Math.hypot(...e1)>Math.hypot(...e2)?e1:e2;o[n]={p,c,a:-Math.atan2(l[1],l[0])}});return o},bayI=mkBays(W.bays),bay1=mkBays(W1.bays);
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const parked=OCC.filter(n=>n!=='393'&&bayI[n]).map(n=>({n,...bayI[n],f:rnd()<.5?0:Math.PI,j:rnd(),s:.94+rnd()*.1}));
const PAL=['#f7f5f3','#e9e6e3','#cfcac6','#8d8784','#4a4442','#332b29','#f7f5f3','#b9b3af','#5d6b78'];
const glass=lam('#1a1412');
const fleet=(L,parent)=>{const inst=(g,m,c)=>{const o=new T.InstancedMesh(g,m,L.length);o.castShadow=c;o.receiveShadow=c;o.frustumCulled=false;parent.add(o);return o};
 const cI=[inst(bodyG,lam('#fff'),true),inst(cabG,glass,true),inst(roofG,lam('#fff'),false),inst(wh,lam('#15100e'),false),inst(lampG,bas('#fffdf5'),false),inst(tailG,bas('#e2342f'),false)];
 L.forEach((k,i)=>{const c=col(PAL[Math.floor(k.j*PAL.length)]);cI[0].setColorAt(i,c);cI[2].setColorAt(i,c)});
 return fn=>{L.forEach((k,i)=>{const[y,s,r]=fn(k);Q.setFromAxisAngle(UP,k.a+k.f+r);M.compose(V.set(k.c[0],y,k.c[1]),Q,SC.setScalar(Math.max(s*k.s,1e-4)));cI.forEach(o=>o.setMatrixAt(i,M))});cI.forEach(o=>o.instanceMatrix.needsUpdate=true)}};
const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),SC=new T.Vector3(),UP=new T.Vector3(0,1,0);
const setCars=fleet(parked,S);
fleet(OCC1.filter(n=>n!=='36').map(n=>({n,...bay1[n],f:rnd()<.5?0:Math.PI,j:rnd(),s:.94+rnd()*.1})),B1G)(()=>[0,1,0]);
const hero=new T.Group();{const cm=lam('#ff5a5f');[[bodyG,cm],[cabG,glass],[roofG,cm],[wh,lam('#15100e')],[tailG,bas('#ff2d2d')]].forEach(([g,m])=>{const o=new T.Mesh(g,m);o.castShadow=true;hero.add(o)})}
const lampM=bas('#fff'),lamps=new T.Mesh(lampG,lampM);hero.add(lamps);const b393=bayI['393'];hero.position.set(b393.c[0],0,b393.c[1]);hero.rotation.y=b393.a+Math.PI;S.add(hero);const c36=bay1['36'].c,hero2=hero.clone();hero2.position.set(c36[0],0,c36[1]);hero2.rotation.y=bay1['36'].a+Math.PI;B1G.add(hero2);
// 頭燈光束
const glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,244,214,.55)');g.addColorStop(1,'rgba(255,230,180,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const flare=[-.32,.32].map(z=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(1.2,.4,z);hero.add(s);return s});
// ───────── 路口節點 / 路段 / 軸線 ─────────
const NK=Object.keys(W.nodes),nodes={};
NK.forEach((k,i)=>{const[x,z]=W.nodes[k];const mat=new T.MeshBasicMaterial({map:txt(k,256,256,'#fff',INK,132)});// 反相材質：color 控制底色
 const tB=txt(k,256,256,INK,'#fff',132),tR=txt(k,256,256,'#ff4757','#fff',132);mat.map=tB;const c=new T.Mesh(new T.BoxGeometry(3.4,3.4,3.4),mat);c.castShadow=true;
 const ring=new T.Mesh(new T.RingGeometry(.86,1,48),bas('#ff4757',{transparent:true,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.09,z);
 const pole=new T.Mesh(new T.CylinderGeometry(.09,.09,1,8),bas(INK));pole.position.set(x,0,z);
 const pad=new T.Mesh(new T.CircleGeometry(1.25,40),bas(INK));pad.rotation.x=-Math.PI/2;pad.position.set(x,.06,z);
 S.add(c,ring,pole,pad);nodes[k]={x,z,c,ring,pole,pad,mat,tB,tR,i}});
const bar=(a,b,w,m,y)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new T.PlaneGeometry(1,w);g.translate(.5,0,0);g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.set(a[0],y,a[1]);o.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);o.scale.x=1e-4;o.userData.L=L;S.add(o);return o};
const edM=bas(INK),wvM=bas('#ff6263',{transparent:true});
const edges=W.edges.map(e=>{const a=e.slice(0,2),b=e.slice(2),A=W.nodes[a],B=W.nodes[b];return{a,b,L:Math.hypot(A[0]-B[0],A[1]-B[1]),l:bar(A,B,.42,edM,.05),w1:bar(A,B,.75,wvM,.066),w2:bar(B,A,.75,wvM,.068)}});
const axes=[];{const vs=[['A','A1','A5'],['B','B1','B5'],['C','C1','C5'],['D','D1','D5']],hs=[['1','A1','D1'],['2','C2','D2'],['3','A3','C3'],['4','A4','D4'],['5','A5','D5']];
 const add=(n,x,z,x2,z2,d)=>{const l=bar([x,z],[x2,z2],.16,edM,.04);const t=new T.Mesh(new T.BoxGeometry(6,1.2,6),[lam(INK),lam(INK),new T.MeshBasicMaterial({map:txt(n,256,256,INK,'#fff',170)}),lam(INK),lam(INK),lam(INK)]);t.position.set(x,.4,z);t.castShadow=true;S.add(t);axes.push({l,t,d})};
 vs.forEach(([n,a,b],i)=>{const A=W.nodes[a],B=W.nodes[b],k=(49-A[1])/(A[1]-B[1]);add(n,A[0]+(A[0]-B[0])*k,49,B[0],B[1]-7,i*.09)});
 hs.forEach(([n,a,b],i)=>{const A=W.nodes[a],B=W.nodes[b];add(n,-64,A[1]+(n==='2'?.6:0),62,B[1],.2+i*.09)})}
// ───────── 路徑（App 的紅色虛線）─────────
const poly=pts=>{const p=pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>.02);const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{L:s.at(-1),s,at(d){d=cl(d,0,s.at(-1));let i=1;while(i<s.length-1&&d>s[i])i++;const k=(d-s[i-1])/(s[i]-s[i-1]);return[mix(p[i-1][0],p[i][0],k),mix(p[i-1][1],p[i][1],k)]},smooth(d,w=7){let x=0,z=0,n=0;for(let i=-12;i<=12;i++){const g=1-Math.abs(i)/13;const q=this.at(d+i*w/12);x+=q[0]*g;z+=q[1]*g;n+=g}return[x/n,z/n]}}};
const capG=new T.CapsuleGeometry(.36,1.05,5,12);capG.rotateZ(Math.PI/2);capG.scale(1,.42,1);
const mkRoute=pts=>{const P=poly(pts),n=Math.floor(P.L/2.35);const o=new T.InstancedMesh(capG,lam('#ff4757',{emissive:'#ff2436',emissiveIntensity:.55}),n+1);o.castShadow=true;o.frustumCulled=false;S.add(o);return{P,o,n,set(g,t,al=1){o.visible=g>0&&al>0;if(!o.visible)return;for(let i=0;i<=n;i++){const d=i*2.35+.6,a=P.at(d-.4),b=P.at(d+.4),k=back(cl((g*(P.L+4)-d)/3.5));const wv=Math.max(0,Math.sin(d*.16-t*7));Q.setFromAxisAngle(UP,-Math.atan2(b[1]-a[1],b[0]-a[0]));const m=P.at(d);M.compose(V.set(m[0],.2+wv*.16*k,m[1]),Q,SC.setScalar(Math.max(1e-4,k*al*(1+wv*.12))));o.setMatrixAt(i,M)}o.instanceMatrix.needsUpdate=true}}};
const R1=mkRoute(W.route.pts);
const pl=n=>W.pillars.find(p=>p[0]===n)[1],prj=(p,a,b)=>{const A=W.nodes[a],B=W.nodes[b],dx=B[0]-A[0],dz=B[1]-A[1],k=cl(((p[0]-A[0])*dx+(p[1]-A[1])*dz)/(dx*dx+dz*dz));return[A[0]+k*dx,A[1]+k*dz]};
const d20=pl('D20'),X1=mkRoute(W1.legs[0]),X2=mkRoute(W1.legs[1]);B1G.add(X2.o);
// 電梯：玻璃井＋上升光點＋場館 CI 電梯標示
const EVp=W1.legs[0].at(-1),EV1=W1.legs[1][0];const shaft=new T.Mesh(new T.CylinderGeometry(1.9,1.9,1,36,1,true),bas('#2B8D56',{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}));shaft.renderOrder=8;S.add(shaft);
const rise=new T.InstancedMesh(new T.SphereGeometry(.42,14,10),lam('#ff4757',{emissive:'#ff2436',emissiveIntensity:.55}),12);rise.frustumCulled=false;S.add(rise);
const evT=await new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(i,0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;ok(t)};i.src='/lib/EV.svg'});
const evS=[0,1].map(()=>{const m=new T.Sprite(new T.SpriteMaterial({map:evT,depthTest:false}));m.renderOrder=12;m.scale.set(4,4,1);S.add(m);return m});
// B1 樓板
{const sh=quadShape(W1.outer);sh.holes.push(new T.Path(W1.inner.map(q=>new T.Vector2(q[0],-q[1]))));const g=new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=new T.Mesh(g,lam('#ffffff'));o.position.y=-.51;o.receiveShadow=true;B1G.add(o);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){const t=await load(`/work/floorb1_${i}${j}.png`);const m=new T.Mesh(new T.PlaneGeometry(62,46),lam('#fff',{map:t,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(-31+62*i,.012,-23+46*j);m.receiveShadow=true;m.renderOrder=1;B1G.add(m)}
 const wall=(P,c,w,h)=>P.forEach((a,k)=>{const b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const m=new T.Mesh(new T.BoxGeometry(L+w,h,w),lam(c));m.position.set((a[0]+b[0])/2,h/2-.3,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);B1G.add(m)});wall(W1.outer,'#9fa0a0',.28,.9);wall(W1.inner,'#9fa0a0',.28,.9)}
B1G.traverse(o=>{o.castShadow=false});
// 樓層牌
const fl=(s,c)=>{const g=new T.Mesh(new T.PlaneGeometry(9,6),bas('#fff',{map:txt(s,384,256,c,'#fff',190)}));S.add(g);g.visible=false;return g},fB1=fl('B1','#6c5ce7'),fB2=fl('B2','#2f3542');
// 起點藍點、終點旗
const mkPuck=()=>{const g=new T.Group();const a=new T.Mesh(new T.CylinderGeometry(1.05,1.05,.42,40),bas('#fff')),b=new T.Mesh(new T.CylinderGeometry(.82,.82,.5,40),bas('#0984e3')),h=new T.Mesh(new T.RingGeometry(.9,1,48),bas('#0984e3',{transparent:true,depthWrite:false}));h.rotation.x=-Math.PI/2;h.position.y=-.1;a.castShadow=true;g.add(a,b,h);g.h=h;S.add(g);return g};
const puck=mkPuck(),puck2=mkPuck();
puck2.traverse(o=>{o.castShadow=false});
const mkFlag=()=>{const g=new T.Group();const p=new T.Mesh(new T.CylinderGeometry(.09,.09,5,10),lam('#5b4a44'));p.position.y=2.5;p.castShadow=true;const c=new T.Mesh(new T.PlaneGeometry(2.6,1.7,14,5),lam('#e8212f',{side:T.DoubleSide,emissive:'#b0101c',emissiveIntensity:.35}));c.geometry.translate(1.3,0,0);c.position.y=4.1;c.castShadow=true;c.userData.o=c.geometry.attributes.position.array.slice();g.add(p,c);g.wave=t=>{const a=c.geometry.attributes.position,o=c.userData.o;for(let i=0;i<a.count;i++){const x=o[i*3];a.array[i*3+1]=o[i*3+1]*(1-x*.16);a.array[i*3+2]=Math.sin(x*2.4-t*8)*.16*x}a.needsUpdate=true;c.geometry.computeVertexNormals()};S.add(g);return g};
const flag=mkFlag(),flag2=mkFlag();flag.position.set(b393.c[0],0,b393.c[1]);flag2.position.set(c36[0],0,c36[1]);B1G.add(flag2);
// 車格高亮 + 光柱
const hl=(n,P=bayI,par=S)=>{const p=P[n].p,g=new T.Group();const f=new T.Mesh(new T.ShapeGeometry(quadShape(p)),bas('#ffee00',{transparent:true}));f.rotation.x=-Math.PI/2;f.position.y=.03;g.add(f);p.forEach((a,i)=>{const b=p[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const m=new T.Mesh(new T.BoxGeometry(L+.16,.16,.16),bas('#ff0000'));m.position.set((a[0]+b[0])/2,.08,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);g.add(m)});
 par.add(g);g.f=f;g.visible=false;return g};
const beamT=(()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(0,0,4,128);return new T.CanvasTexture(c)})();
const beam=(x,z,r,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,16,40,1,true),bas(c,{map:beamT,transparent:true,side:T.DoubleSide,depthWrite:false}));m.position.set(x,8,z);S.add(m);m.visible=false;return m};
const h369=hl('369'),h393=hl('393'),h66=hl('36',bay1,B1G),b06=pl('B06'),bm1=beam(...bayI['369'].c,1.5,'#ff4757'),bm2=beam(...b06,1.1,'#E98B19'),bm3=beam(...c36,1.5,'#ff4757');
const pinG=c=>{const m=new T.Mesh(new T.OctahedronGeometry(1,0),lam(c,{emissive:c,emissiveIntensity:.4,flatShading:true}));m.scale.set(.8,1.2,.8);m.castShadow=true;S.add(m);return m};const pin1=pinG('#ff4757'),pin2=pinG('#E98B19');
// 佔用車格色塊
const dec=new T.InstancedMesh(new T.PlaneGeometry(2.75,1.12).rotateX(-Math.PI/2),bas('#2d3436',{transparent:true,opacity:.78}),parked.length);dec.frustumCulled=false;dec.renderOrder=2;S.add(dec);
// QR
const QN=29,qc=[];W.qr.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1'){const s=parked[Math.floor(rnd()*parked.length)];qc.push({i,j,s,d:rnd(),r:rnd()})}}));
const qI=new T.InstancedMesh(new T.BoxGeometry(1.001,.5,1.001),bas('#1a1210'),qc.length);qI.frustumCulled=false;S.add(qI);const qP=new T.Mesh(new T.PlaneGeometry(QN+6,QN+6),bas('#fff'));qP.rotation.x=-Math.PI/2;S.add(qP);const QY=26,QX=0,QZ=0;
// 羅盤盤面
const comp=new T.Group();{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.translate(512,512);x.beginPath();x.arc(0,0,510,0,7);x.arc(0,0,290,0,7,true);x.fillStyle='rgba(255,255,255,.93)';x.fill();x.strokeStyle=INK;for(let i=0;i<72;i++){x.save();x.rotate(i*Math.PI/36);x.lineWidth=i%18?i%6?4:8:14;x.beginPath();x.moveTo(0,-500);x.lineTo(0,i%6?-470:-452);x.stroke();x.restore()}x.textAlign='center';x.textBaseline='middle';x.font='700 120px "Barlow Semi Condensed"';['N','E','S','W'].forEach((s,i)=>{x.save();x.rotate(i*Math.PI/2);x.translate(0,-376);x.fillStyle=i?INK:'#ff4757';x.beginPath();x.arc(0,-2,70,0,7);x.fill();x.fillStyle='#fff';x.fillText(s,0,6);x.restore()});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(17,17),bas('#fff',{map:t,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;comp.add(m)}
const NORTH=[-Math.sin(W.theta),-Math.cos(W.theta)];comp.rotation.y=-Math.atan2(NORTH[0],-NORTH[1]);comp.position.set(W.nodes.B3[0],2.85,W.nodes.B3[1]);S.add(comp);
const cone=new T.Mesh(new T.CircleGeometry(8.4,32,Math.PI/2-.42,.84),bas('#0984e3',{transparent:true,opacity:.35,depthWrite:false}));cone.rotation.x=-Math.PI/2;const coneG=new T.Group();coneG.add(cone);coneG.position.set(W.nodes.B3[0],2.9,W.nodes.B3[1]);S.add(coneG);
const heading=t=>{const s=(a,b)=>sm(u(t,a,b));return-38*s(37.9,39.1)+72*s(39.3,40.7)-34*s(40.8,41.7)};
// ───────── 手機操作影格 ─────────
const CL={};for(const c of['search','nav','compass','plate','occ'])CL[c]=await J(`/work/ph${FPSD}/${c}/taps.json`);
const clipAt=t=>t<20?'search':t<36.5?'nav':t<42?'compass':t<53.5?'plate':'occ';
const actx=$('#app').getContext('2d'),cctx=$('#camc').getContext('2d');let lastImg='';
const frame=async(c,t)=>{const k=CL[c],n=Math.round((k.t1-k.t0)*FPSD),i=cl(Math.floor((t-k.t0)*FPSD+1e-4),0,n-1);return createImageBitmap(await (await fetch(`/work/ph${FPSD}/${c}/${String(i).padStart(5,'0')}.jpg`)).blob())};
async function drawPhone(t){const c=clipAt(t),b=await frame(c,t);actx.globalAlpha=1;actx.drawImage(b,0,0,1170,2370);b.close();
 for(const[T,p]of[[20,'search'],[42,'compass'],[53.5,'plate']])if(t>=T&&t<T+.3){const o=await frame(p,t);actx.globalAlpha=1-(t-T)/.3;actx.drawImage(o,0,0,1170,2370);actx.globalAlpha=1;o.close()}}
// DOM
$('#brs').innerHTML='<i class="br"></i>'.repeat(4);$('#hs').innerHTML=Array.from({length:19},(_,i)=>`<i class="ic" style="left:${28+(i%4)*89.3}px;top:${100+Math.floor(i/4)*106}px"></i>`).join('')+'<div class="ic" style="left:16px;top:730px;width:358px;height:98px;border-radius:32px"></div><div id="icl">B2停車場</div><div id="ico"><img src="/lib/icon.png"></div>';
const TX=28+3*89.3,TY=100+4*106;
const ALL=[...Object.values(CL).flatMap(c=>c.taps.map(a=>[a[0],a[1],a[2]+54])),[9.0,195,632],[10.0,195,766],[11.0,TX+33,TY+33]];
const tiles=[];const tile=(s,x,y,t0,t1,bg,to)=>{const d=document.createElement('div');d.className='tile';d.textContent=s;if(bg)d.style.background=bg;d.style.left=x+'px';d.style.top=y+'px';$('#tiles').append(d);tiles.push({d,x,y,t0,t1,to})};
const X0=1010;tile('3',X0,440,13,14.5,0,'s');tile('6',X0+262,440,13.5,14.5,0,'s');tile('9',X0+524,440,14,14.5,0,'s');
tile('B',X0+130,440,17,18,'#E98B19','s');tile('6',X0+392,440,17.5,18,0,'s');tile('3',X0,440,21,22.5,0,'s');tile('9',X0+262,440,21.5,22.5,0,'s');tile('3',X0+524,440,22,22.5,0,'s');
tile('D',X0,560,48.25,49.25,'#0072BE','s');tile('2',X0+262,560,48.5,49.25,0,'s');tile('0',X0+524,560,48.75,49.25,0,'s');
$('#plate').innerHTML='<i class="bo" style="left:20px;top:20px"></i><i class="bo" style="right:20px;top:20px"></i><i class="bo" style="left:20px;bottom:20px"></i><i class="bo" style="right:20px;bottom:20px"></i>'+[...'ABC-2588'].map(c=>`<span style="${c==='-'?'width:46px':''}">${c}</span>`).join('');
const pS=[...$('#plate').querySelectorAll('span')];
const HN=['','B4','B5','C5','393'],hw=300,hx=i=>960-((HN.length-1)*hw)/2+i*hw;$('#hud').innerHTML='<div style="position:absolute;left:290px;width:1340px;top:-22px;height:136px;background:#fff;box-shadow:0 24px 50px rgba(35,24,21,.28)"></div>'+HN.slice(1).map((n,i)=>`<div class="hl" style="left:${hx(i)+46}px;width:${hw-92}px"><i></i></div>`).join('')+HN.map((n,i)=>`<div class="hn" style="left:${hx(i)-46}px;${i?'':'background:#0984e3;border-radius:50%;border:12px solid #fff;box-shadow:0 0 0 5px #0984e3;transform:scale(.8)'}">${n}</div>`).join('');
const hnE=[...document.querySelectorAll('.hn')],hlE=[...document.querySelectorAll('.hl i')];
const qx=$('#eqr').getContext('2d');
const SG=[[6.3,12,'1','連結'],[12,20,'2','搜尋'],[20,36.4,'3','導航'],[36.4,42,'4','羅盤'],[42,46.6,'5','車號'],[46.6,53.5,'6','跨樓層'],[53.5,57.3,'7','空位']];
// ───────── 鏡頭 ─────────  [t, px,py,pz, tx,ty,tz, fov, 畫面水平偏移]
const c369=bayI['369'].c,B3=W.nodes.B3;
const CK=[
[0,-19.6,1.9,21.8, -20.6,1.4,-14,42,0,x=>x],[3.0,-19.9,1.9,16.4, -21,1.4,-20,42,0,x=>x],
[4.5,-46,80,84, -3,0,-14,38,-190,io],[6.0,-36,86,86, -1,0,-14,37,-190,x=>x],
[7.2,.01,154,.6, 0,18,0,36,0,io],[9.0,.01,148,.6, 0,18,0,36,0,x=>x],
[10.2,40,62,74, 6,0,2,36,-330,io],[12.4,30,66,78, 6,0,2,36,-330,x=>x],
[14.6,18,62,72, 8,0,0,34,-400,x=>x],[15.5,c369[0]+9,13,c369[1]+20, c369[0],1.5,c369[1],36,-420,io],[17.9,c369[0]+3,12,c369[1]+21, c369[0],1.5,c369[1],36,-420,x=>x],
[18.7,b06[0]-7,9.5,b06[1]+17, b06[0],1.6,b06[1],36,-420,io],[20.4,b06[0]-10,9,b06[1]+15, b06[0],1.6,b06[1],36,-420,x=>x],
[22.4,b393.c[0]+18,34,b393.c[1]+44, b393.c[0],0,b393.c[1]+4,36,-420,io],[23.3,b393.c[0]+7,10,b393.c[1]+17, b393.c[0],1.5,b393.c[1],36,-420,io],[24.2,b393.c[0]+4,10,b393.c[1]+17, b393.c[0],1.5,b393.c[1],36,-420,x=>x],
[25.6,-10,15,24, -24,1,3,36,-420,io],[26.0,-9,15,24, -24,1,3,36,-420,x=>x],
[27.1,2,84,72, 0,0,-4,36,-300,io],[28.6,0,82,66, 0,0,-5,36,0,io]];
const FL0=28.6,FL1=35.2;
const fly=t=>{const k=u(t,FL0,FL1),d=mix(-1,R1.P.L-3,sm(k)*.35+k*.65);const p=R1.P.smooth(d,8),q=R1.P.smooth(d+8,8),b=R1.P.smooth(d-7,10);let dx=q[0]-b[0],dz=q[1]-b[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;return{d,p,pos:[p[0]-dx*13,8.2,p[1]-dz*13],tgt:[p[0]+dx*5,1.6,p[1]+dz*5]}};
function camera(t){let c;const lerp=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 const ob=(P,a,r,h,ty,f,o)=>[P[0]+Math.sin(a)*r,h,P[1]+Math.cos(a)*r,P[0],ty,P[1],f,o];
 if(t<28.6)c=keys(CK,t);
 if(t>=27.9&&t<36.6){const f=fly(t),a=[...f.pos,...f.tgt,46,0];c=t<29.4?lerp(keys(CK,t).slice(0,8),a,io(u(t,27.9,29.4))):a;
  if(t>34.2){c=lerp(c,ob(b393.c,-1.75-(t-34.2)*.33,13,5.2,1.6,38,0),io(u(t,34.2,35.3)))}}
 if(t>=36.3&&t<42.6){const h=heading(t)*Math.PI/180,base=Math.atan2(-NORTH[0],-NORTH[1])-h;const k=ob(B3,base,27,19,1,38,-380);c=t<37.4?lerp(ob(b393.c,-1.75-2.1*.33-(t-36.3)*.33,13,5.2,1.6,38,0),k,io(u(t,36.3,37.4))):k}
 if(t>=42){const K=[[42,...ob(B3,Math.atan2(-NORTH[0],-NORTH[1]),27,19,1,38,-380)],[43.4,34,62,76,6,0,2,36,-360,io],[46.5,22,66,78,6,0,2,36,-360,x=>x],[47.3,c36[0]+8,Y1+13,c36[1]+20,c36[0],Y1+1.5,c36[1],36,-420,io],[48.0,c36[0]+5,Y1+13,c36[1]+21,c36[0],Y1+1.5,c36[1],36,-420,x=>x],
 [49.1,-34,37,92,-27,8,14,36,-380,io],[51.95,-29,34,88,-27,9,14,36,-380,x=>x],[52.65,-16,44,88,-17,17,20,36,-380,io],[53.0,2,40,82,-6,20,24,36,-380,io],[53.5,4,40,82,-5,20,24,36,-380,x=>x],[54.4,-30,46,66,0,0,4,36,-380,io],[56.8,12,52,70,2,0,2,36,-380,x=>x],[58.2,.01,150,.6,0,0,0,34,0,io]];c=keys(K,t)}
 c=c.slice();c[1]+=Math.sin(Math.PI*u(t,24.2,25.6))*20+Math.sin(Math.PI*u(t,36.3,37.4))*26;cam.position.set(c[0],c[1],c[2]);cam.up.set(0,1,0);if(Math.hypot(c[0]-c[3],c[2]-c[5])<2)cam.up.set(0,0,-1);cam.lookAt(c[3],c[4],c[5]);cam.fov=c[6];cam.setViewOffset(1920,1080,c[7]||0,0,1920,1080);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
// ───────── 手機姿勢 [t, cx, cy, scale, rx, ry, rz] ─────────
const PK=[[7.4,960,1750,1.1,-25,0,0],[8.2,960,540,1.13,0,0,0,out],[9.1,960,540,1.13,0,0,0],[9.7,520,540,1.13,0,14,0,io],[12.1,470,540,1.13,0,12,0,x=>x],
[12.75,520,840,1.98,4,7,0,io],[14.4,520,830,1.98,4,5,0,x=>x],[15.1,490,600,1.32,0,13,0,io],[16.35,490,600,1.34,0,11,0,x=>x],[16.9,520,840,1.98,4,7,0,io],[17.95,520,834,1.98,4,5,0,x=>x],[18.6,490,600,1.32,0,13,0,io],[20.3,490,600,1.34,0,11,0,x=>x],
[20.9,520,840,1.98,4,7,0,io],[22.6,520,826,1.98,4,5,0,x=>x],[23.3,470,540,1.13,0,12,0,io],[24.1,470,540,1.13,0,11,0,x=>x],[24.65,540,600,1.75,2,7,0,io],[25.85,540,606,1.75,2,5,0,x=>x],[26.5,470,540,1.13,0,13,0,io],[28.0,470,540,1.13,0,11,0,x=>x],[28.8,-420,560,1.05,0,46,0,ino],
[36.5,-420,560,1.05,0,46,0],[37.3,470,540,1.1,0,12,0,out],[37.7,470,540,1.1,0,10,0,x=>x],[42,470,540,1.1,0,10,0,x=>x],[43.0,500,540,1.13,0,11,0,io],[43.9,500,540,1.13,0,11,0],[44.4,540,150,1.75,-2,6,0,io],[46.55,540,190,1.75,-2,5,0,x=>x],[47.05,520,800,1.9,4,7,0,io],[49.3,520,790,1.9,4,5,0,x=>x],[49.9,500,640,1.38,0,13,0,io],[51.5,500,640,1.38,0,12,0,x=>x],[52.2,470,560,1.18,0,12,0,io],[53.5,470,555,1.18,0,11,0,x=>x],[53.95,330,800,1.7,3,7,0,io],[54.6,330,800,1.7,3,6,0,x=>x],[55.2,480,610,1.3,0,13,0,io],[56.8,480,600,1.3,0,10,0,x=>x],[57.6,-420,560,1.05,0,46,0,ino]];
const tapPulse=t=>{let s=0;for(const[a]of ALL)if(t>=a&&t<a+.35)s=Math.max(s,Math.sin(u(t,a,a+.35)*Math.PI));return s};
const show=(e,v)=>{e.style.display=v?'':'none'};
const D=W.route.D,Dm=Math.max(...Object.values(D));
[comp.children[0],cone,puck.h,puck2.h,...NK.map(k=>nodes[k].ring),...edges.flatMap(e=>[e.w1,e.w2]),h369.f,h393.f,h66.f].forEach((o,i)=>o.renderOrder=3+i*.001);[bm1,bm2,bm3].forEach(o=>o.renderOrder=9);B1G.add(bm3);
window.seek=async t=>{
 // 燈光
 const lit=t<3?0:t<3.12?.7:t<3.2?.15:t<3.34?1:t<3.42?.45:1;const Lk=lit;
 hemi.intensity=mix(.05,2.1,Lk);sun.intensity=mix(.0,1.7,Lk);S.background.copy(BG[0]).lerp(BG[1],Lk);S.fog.color.copy(S.background);S.fog.near=mix(16,130,Lk);S.fog.far=mix(62,380,Lk);
 camera(t);
 spot.intensity=(1-Lk)*75;if(t<3.5){spot.position.copy(cam.position).add(V.set(.3,.4,0));const s=Math.sin(t*2.3)*7;spot.target.position.set(cam.position.x+s,.3,cam.position.z-20);spot.target.updateMatrixWorld()}
 const gate=(a,b,c,d)=>io(u(t,a,b))*(1-io(u(t,c,d))),low=Math.max(gate(14.6,15.3,26.0,26.9),gate(46.5,47.1,54.2,54.8)),fl=gate(28.2,29.2,41.8,42.8);halls.forEach(h=>{h.scale.y=1-low*.9-fl*.72});const small=1-.5*Math.max(low,gate(28.2,29,36.6,37.4)*.3);
 // 節點與軸線：依節點圖逐格建構
 const nodeOn=k=>{const n=nodes[k];return back(u(t,3.75+(n.x+52)/104*1.1+(34-n.z)/68*.25,4.2+(n.x+52)/104*1.1+(34-n.z)/68*.25))};
 const s1=t<28?(t>=26.4?(t-26.4)/1.25*Dm*1.02:-1):-1,pathOn=t>27.55&&t<36.6;const RP=W.route.path;const f=t>=FL0-1&&t<36.6?fly(t):null;const pathD={B4:0,B5:0,C5:0};['B4','B5','C5'].forEach(k=>{let b=1e9;for(let d=0;d<R1.P.L;d+=.5){const q=R1.P.at(d),e=Math.hypot(q[0]-nodes[k].x,q[1]-nodes[k].z);if(e<b){b=e;pathD[k]=d}}});
 const r2=t>=49.3&&t<52;const r2n={A3:49.95};
 NK.forEach(k=>{const n=nodes[k],shown=Math.max(1-io(u(t,6.05,6.5)),RP.includes(k)?gate(26.2,26.7,36.1,36.5):gate(26.2,26.7,27.6,28.1),k==='A3'?gate(48.9,49.3,51.6,52):0),g=nodeOn(k)*shown;let y=t<28.6?3.1:mix(3.1,5.4,io(u(t,28.2,29.2)));if(t>36)y=mix(5.4,3.1,io(u(t,36.6,37.4)));if(t>14.6&&t<27.2)y=mix(3.1,3.6,io(u(t,14.6,15.4))*(1-io(u(t,26.2,27))));if(t>46.5)y=mix(3.1,3.6,io(u(t,46.5,47.1))*(1-io(u(t,48.4,49))));
  let red=false,p=0,rot=0;
  if(s1>=0&&s1>D[k]){p=u(s1-D[k],0,28);red=p<1}
  if(pathOn&&RP.includes(k)){red=true}
  if(f&&t>28.6&&pathD[k]!==undefined&&t<36.6){const x=f.d-pathD[k];if(x>-9)rot=back(u(x,-9,1))*Math.PI*2;if(x>-1)p=u(x,-1,16)}
  if(r2&&r2n[k]&&t>r2n[k]){red=true;p=u(t,r2n[k],r2n[k]+.6)}
  if(t>=37&&t<42&&k==='B3'){red=false}
  const up=g>0&&g<1?0:0;n.c.visible=g>.001;const pop=1+Math.sin(cl(p)*Math.PI)*.32;const bob=Math.sin(t*2+n.i)*.12;const hide=(t>=37&&t<42.4&&k==='B3')?1-out(u(t,37,37.4))*(1-u(t,42,42.4)):1;
  const cd=Math.hypot(cam.position.x-n.x,cam.position.y-y,cam.position.z-n.z);n.c.scale.setScalar(Math.max(1e-3,g*pop*hide*small*cl((cd-5)/5)*(k==='C5'?1-.999*io(u(t,34.75,35.2))*(1-u(t,36.5,37)):1)));n.c.position.set(n.x,y+bob+(1-cl(nodeOn(k)))*8,n.z);
  // 飛行時面向鏡頭
  const face=t>28.2&&t<36.8?Math.atan2(cam.position.x-n.x,cam.position.z-n.z)*io(u(t,28.2,29))*(1-u(t,36.3,36.8)):t>=36.8&&t<42?0:0;n.c.rotation.y=face+rot+(1-cl(nodeOn(k)))*2.4;
  const mp=red?n.tR:n.tB;if(n.mat.map!==mp)n.mat.map=mp;
  n.pole.visible=n.pad.visible=false;n.pole.scale.y=Math.max(.01,y-1.7*small);n.pole.position.y=n.pole.scale.y/2;n.pad.scale.setScalar(cl(g));n.pad.material.color.set(red?'#ff4757':INK);
  const bp=p>0&&p<1?p:(t>4.0&&t<6?u(t,4.1+(n.x+52)/104*1.1,4.8+(n.x+52)/104*1.1):0);n.ring.visible=bp>0&&bp<1;n.ring.scale.setScalar(1.3+bp*7.5);n.ring.material.opacity=1-bp});
 edges.forEach((e,i)=>{const g=out(u(t,4.0+Math.min(nodes[e.a].x,nodes[e.b].x)/104+.5*.9,4.7+Math.min(nodes[e.a].x,nodes[e.b].x)/104+.45));e.l.visible=false;
  const lw=e.L*1.92,a=s1<0?0:cl((s1-D[e.a])/lw),b=s1<0?0:cl((s1-D[e.b])/lw);const tot=a+b>1?1/(a+b):1;e.w1.visible=e.w2.visible=s1>=0;e.w1.scale.x=Math.max(1e-4,a*tot*e.L);e.w2.scale.x=Math.max(1e-4,b*tot*e.L)});wvM.opacity=1-u(t,27.5,28);
 axes.forEach(a=>{const vis=0,k=0;a.t.visible=false;a.l.scale.x=Math.max(1e-4,k*a.l.userData.L);a.l.visible=k>0;a.t.scale.setScalar(Math.max(1e-3,back(vis)))});
 // QR：由停車格飛起的方塊組成
 const qa=t>6&&t<9.9;qI.visible=qP.visible=qa;if(qa){const o=ino(u(t,9.1,9.4));qP.position.set(QX,QY-.4,QZ);qP.scale.setScalar(Math.max(1e-3,io(u(t,6.4,7.2))*(1-o)));qc.forEach((q,n)=>{const a=6.1+q.d*.6,k=io(u(t,a,a+.95));const tx=QX+q.i-14,tz=QZ+q.j-14;const ho=ino(u(t,9.1,9.5));const x=mix(q.s.c[0],tx,k),z=mix(q.s.c[1],tz,k),y=mix(.6,QY,k)+Math.sin(k*Math.PI)*7;Q.setFromEuler(new T.Euler((1-k)*q.r*6,(1-k)*q.d*7,0));M.compose(V.set(x*(1+ho*(1+q.r)),y+ho*0,z*(1+ho*(1+q.r))),Q,SC.setScalar(Math.max(1e-4,Math.min(1,u(t,a-.1,a+.15))*(1-ho))));qI.setMatrixAt(n,M)});qI.instanceMatrix.needsUpdate=true}
 // 車
 setCars(k=>{if(t<52.9)return[0,1,0];const lv=u(t,52.9+k.j*.3,53.25+k.j*.3);if(t<53.9)return[-1.6*ino(lv),1-lv,0];const a=54.6+(k.c[0]+52)/104*1.15+(k.c[1]+40)/80*.4+k.j*.12,x=u(t,a,a+.5);return[x<=0?30:12*(1-(x<.7?(x/.7)**2:1-Math.sin((x-.7)/.3*Math.PI)*.03)),x<=0?0:Math.min(1,x*5),0]});
 dec.visible=t>54.5;if(dec.visible){parked.forEach((k,i)=>{const a=54.6+(k.c[0]+52)/104*1.15+(k.c[1]+40)/80*.4+k.j*.12;const s=back(u(t,a+.05,a+.35));Q.setFromAxisAngle(UP,k.a);M.compose(V.set(k.c[0],.035,k.c[1]),Q,SC.setScalar(Math.max(1e-4,s)));dec.setMatrixAt(i,M)});dec.instanceMatrix.needsUpdate=true}
 hero.visible=true;const blink=(t>1.9&&t<2.05)||(t>2.2&&t<2.35)||(t>35.0&&t<35.15)||(t>35.35&&t<35.5);const hb=(t>35&&t<35.6)?Math.abs(Math.sin((t-35)*Math.PI/.3))*.22:0;hero.position.y=hb;flare.forEach(s=>{s.visible=blink;s.scale.setScalar(5)});
 // 高亮
 const H=(o,a,b)=>{o.visible=t>=a&&t<b;if(o.visible)o.f.material.opacity=.75+.25*Math.sin((t-a)*8)};H(h369,14.55,17.9);H(h393,22.6,36.4);H(h66,46.6,54.2);
 const Bm=(m,a,b)=>{m.visible=t>=a&&t<b;if(m.visible){const k=out(u(t,a,a+.5));m.scale.set(1,k,1);m.position.y=8*k;m.material.opacity=.55*(1-u(t,b-.4,b))}};Bm(bm1,15,17.9);Bm(bm2,18.3,20.6);Bm(bm3,46.95,48.6);
 const Pn=(m,x,z,a,b)=>{m.visible=t>=a&&t<b;if(m.visible){const k=back(u(t,a,a+.5));m.position.set(x,4.0+Math.sin(t*5)*.35+(1-k)*10,z);m.rotation.y=t*3}};Pn(pin1,...c369,15.1,17.9);Pn(pin2,...b06,18.35,20.6);
 // 旗、藍點、路徑
 const F=(g,a,b)=>{g.visible=t>=a&&t<b;if(g.visible){const k=back(u(t,a,a+.55));g.position.y=(1-k)*14;g.wave(t);g.scale.setScalar(Math.min(1,u(t,a,a+.2)+.01))}};F(flag,22.65,42);F(flag2,46.95,54.2);
 const Pk=(g,x,z,a,b,sc=1)=>{g.visible=t>=a&&t<b;if(g.visible){const k=back(u(t,a,a+.5));g.position.set(x,.35+(1-k)*9,z);g.scale.setScalar(sc);const h=(t*1.1)%1;g.h.scale.setScalar(1+h*3.2);g.h.material.opacity=1-h}};
 const st=W.route.start;
 if(f&&t>=28.6&&t<36.4){const q=R1.P.at(f.d+.8);Pk(puck,q[0],q[1],25.85,36.4,1.05)}else if(t>=36.9&&t<42.3)(Pk(puck,B3[0],B3[1],36.9,42.3,1.2),puck.position.y+=2.6);else Pk(puck,st[0],st[1],25.85,28.6,t<27?1:1.4);
 // 跨樓層：B2 → 電梯 → B1
 {const xf=t>46.4&&t<54.3;B1G.visible=xf;if(xf){const k=out(u(t,46.5,47.15)),o=ino(u(t,53.45,54.2));B1G.position.y=Y1+(1-k)*75+o*75}
 const d1=mix(0,X1.P.L,io(u(t,49.7,51.0))),d2=mix(0,X2.P.L-2.5,io(u(t,52.0,53.2))),k=io(u(t,51.3,52.0));let p,y=.35;if(k<=0)p=X1.P.at(d1);else if(k<1){p=[mix(EVp[0],EV1[0],k),mix(EVp[1],EV1[1],k)];y=.35+Y1*k}else{p=X2.P.at(d2);y=.35+Y1}
 Pk(puck2,p[0],p[1],49.3,53.6,1.35);if(puck2.visible)puck2.position.y=y+(1-back(u(t,49.3,49.8)))*9;
 X1.set(t<49.35?0:out(u(t,49.35,50.1)),t,1-u(t,53.4,53.7));X2.set(t<49.6?0:io(u(t,49.7,50.6)),t,1-u(t,53.4,53.7));
 const g=out(u(t,49.2,49.8))*(1-ino(u(t,53.35,53.7))),X=(EVp[0]+EV1[0])/2,Z=(EVp[1]+EV1[1])/2;shaft.visible=rise.visible=g>.001;shaft.scale.set(1,Math.max(.01,Y1*g),1);shaft.position.set(X,Y1*g/2,Z);
 for(let i=0;i<12;i++){const v=((i/12+t*.55)%1);M.compose(V.set(X,.5+v*(Y1-1)*g,Z),Q.identity(),SC.setScalar(Math.max(1e-4,g*Math.min(1,Math.min(v,1-v)*9))));rise.setMatrixAt(i,M)}rise.instanceMatrix.needsUpdate=true;
 evS.forEach((m,i)=>{m.visible=g>.001;const q=back(u(t,49.3+i*.2,49.8+i*.2))*(1-ino(u(t,53.35,53.7)));m.scale.set(4*q+.001,4*q+.001,1);const E=i?EV1:EVp;m.position.set(E[0]+(i?0:4.2),(i?Y1+4.4:3.6),E[1])});
 [fB1,fB2].forEach((m,i)=>{const q=back(u(t,48.6+i*.12,49.1+i*.12))*(1-ino(u(t,53.3,53.6)));m.visible=q>.001;m.scale.setScalar(Math.max(q*.62,.001));m.position.set(mix(-15,-3,io(u(t,51.95,52.65))),i?3:Y1+2.2,i?43:mix(28,20,io(u(t,51.95,52.65))));m.quaternion.copy(cam.quaternion)});}
 R1.set(t<27.4?0:out(u(t,27.4,28.5)),t,t<36.4?1:1-u(t,36.4,36.8));
 const ck=t>36.9&&t<42.6?back(u(t,37.55,38.1))*(1-ino(u(t,42,42.4))):0;comp.visible=coneG.visible=ck>.001;comp.scale.setScalar(Math.max(ck,1e-3));coneG.scale.setScalar(Math.max(ck,1e-3));coneG.rotation.y=comp.rotation.y-heading(t)*Math.PI/180;
 R.render(S,cam);
 // ───── DOM ─────
 const ask=$('#ask');show(ask,t<3.05);if(t<3.05)[...ask.children].forEach((e,i)=>{const a=.5+i*.125,k=back(u(t,a,a+.4)),o=u(t,2.75,3.0);e.style.transform=`translateY(${(1-k)*220}px) scale(${mix(.6,1,k)*(1+o*.25)}) rotate(${i===3?Math.sin(Math.max(0,t-1.4)*7)*7*Math.exp(-Math.max(0,t-1.4)*.8):0}deg)`;e.style.opacity=Math.min(1,u(t,a,a+.12))*(1-o)});
 show($('#ttl'),t>4.4&&t<6.6);[...document.querySelectorAll('#ttl span')].forEach((e,i)=>{e.style.transform=`translateY(${(1-out(u(t,4.5+i*.14,5.05+i*.14)))*110-ino(u(t,6.05+i*.06,6.4+i*.06))*110}%)`});
 // 標牌
 const sg=SG.find(s=>t>=s[0]&&t<s[1]);show($('#sign'),!!sg);if(sg){const[a,b,n,w]=sg,E=$('#sign');E.style.right='';E.style.left=1330+'px';E.style.top='70px';E.children[0].textContent=n;E.children[1].textContent=w;const o=ino(u(t,b-.3,b));E.children[0].style.transform=`scaleX(${out(u(t,a+.05,a+.4))*(1-o)})`;E.children[1].style.clipPath=`inset(0 ${(1-out(u(t,a+.25,a+.7)))*100}% 0 ${o*100}%)`;E.style.transform=`translateX(${o*-60}px)`}
 // 大數字
 tiles.forEach(o=>{const v=t>=o.t0&&t<o.t1+.42;show(o.d,v);if(!v)return;const k=back(u(t,o.t0,o.t0+.32)),x=ino(u(t,o.t1,o.t1+.42));o.d.style.transform=`translate(${(1340-o.x-120)*x}px,${(620-o.y-120)*x+(1-k)*-90}px) rotateX(${(1-k)*80}deg) rotate(${x*20}deg) scale(${Math.max(.01,1-x*.97)})`;o.d.style.opacity=Math.min(1,u(t,o.t0,o.t0+.08))});
 // 車牌
 {const P=$('#plate'),v=t>=43.9&&t<47.1;show(P,v);if(v){const k=back(u(t,43.9,44.4)),x=ino(u(t,46.55,47.05));P.style.left='1030px';P.style.top='430px';P.style.transform=`perspective(1600px) translate(${-70*x}px,${190*x+(1-k)*380}px) rotateX(${(1-k)*50+x*60}deg) rotateY(${-9+Math.sin(t*1.6)*4}deg) scale(${1-x*.95})`;P.style.opacity=u(t,43.9,44.05);
  pS.forEach((s,i)=>{const hit=i===4?44.5:i===5?45:0;const vis=hit?t>=hit:t>=45.55+i*.05;const ch='ABC-2588'[i];const roll=!vis;s.textContent=ch==='-'?'-':roll?(hit?'':'•'):ch;s.style.color=hit&&vis?'#ff4757':roll?'#cfc9c5':'#231815';const p=hit?u(t,hit,hit+.35):u(t,45.55+i*.05,45.85+i*.05);s.style.transform=vis?`scale(${1+Math.sin(p*Math.PI)*.3})`:'';})}}
 // 路口進度列
 {const v=t>28.9&&t<36.5;show($('#hud'),v);if(v&&f){const k=out(u(t,28.9,29.5))-ino(u(t,36.1,36.5));$('#hud').style.transform=`translateY(${(1-k)*180}px)`;const st=[0,pathD.B4,pathD.B5,pathD.C5,R1.P.L-3.2];hlE.forEach((e,i)=>e.style.transform=`scaleX(${cl((f.d-st[i])/(st[i+1]-st[i]))})`);hnE.forEach((e,i)=>{if(!i)return;const x=f.d-st[i],on=x>=-.6;e.style.background=on?'#ff4757':INK;e.style.transform=`scale(${1+(on?Math.sin(u(x,-.6,8)*Math.PI)*.35:0)})`})}}
 // 手機
 const ph=$('#phone'),pv=(t>=7.4&&t<28.85)||(t>=36.5&&t<57.65);show($('#persp'),pv);
 if(pv){let[x,y,s,rx,ry,rz]=keys(PK,t);const tp=tapPulse(t);if(t>37.8&&t<42)rz=heading(t)*.62;const fl=Math.sin(t*1.3)*4;ph.style.transform=`translate(${x-209}px,${y-436+fl}px) scale(${s*(1-tp*.008)}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
  const camOn=t<9.35,shOn=t>=9.35&&t<10.4,hsOn=t>=10.05&&t<11.75;
  show($('#cam'),camOn);if(camOn){ // 相機取景：直接取用主畫布
   const b=$('#gl'),z=1.13,w=390*z,h=844*z;cctx.drawImage(b,960-w/2,y-h/2+fl,w,h,0,0,780,1688);cctx.fillStyle='rgba(255,255,255,'+(.0+.9*(1-u(t,8.5,8.62))*(t>=8.5?1:0))+')';cctx.fillRect(0,0,780,1688);
   const lock=back(u(t,8.45,8.75)),r=mix(172,138,lock)+Math.sin(t*9)*2*(1-lock),cx=195,cy=422;document.querySelectorAll('.br').forEach((e,i)=>{const sx=i%2?1:-1,sy=i<2?-1:1;e.style.left=cx+sx*r-(sx>0?44:0)+'px';e.style.top=cy+sy*r-(sy>0?44:0)+'px';e.style.borderWidth=`${sy<0?5:0}px ${sx>0?5:0}px ${sy>0?5:0}px ${sx<0?5:0}px`});
   const c=$('#chip');c.style.transform=`translateX(-50%) scale(${back(u(t,8.6,8.9))*(1-.08*Math.sin(u(t,9,9.2)*Math.PI))})`;const z2=io(u(t,9.1,9.35));$('#cam').style.opacity=1-z2;$('#cam').style.transform=`scale(${1+z2*.25})`}
  $('#status').style.color=camOn&&t<9.2||hsOn&&t<11.4&&t>10.2?'#fff':'#111';
  show($('#sheetw'),shOn);if(shOn){const k=out(u(t,9.4,9.8))*(1-ino(u(t,10.12,10.35)));$('#dim').style.opacity=.35*k;$('#sheet').style.transform=`translateY(${(1-k)*570}px)`;$('#addrow').style.background=t>10&&t<10.14?'#ffd3d6':'#fff'}
  show($('#hs'),hsOn);if(hsOn){const k=out(u(t,10.08,10.38));const op=io(u(t,11.1,11.6));$('#hs').style.opacity=k*(1-u(t,11.45,11.7));const I=$('#ico'),d=back(u(t,10.35,10.85));I.style.left=mix(TX,162,op)+'px';I.style.top=mix(TY,389,op)+'px';I.style.transform=`translateY(${(1-d)*-420}px) scale(${mix(1,13,op)*(t>=10.35?mix(2.4,1,cl(d)):0)*(1-.12*Math.sin(u(t,11,11.15)*Math.PI))})`;I.style.opacity=1;$('#icl').style.left=TX-17+'px';$('#icl').style.top=TY+72+'px';$('#icl').style.opacity=u(t,10.8,11)*(1-op)}
  $('#home').style.background=(camOn&&t<9.2)||(hsOn&&t<11.4)?'#fff':'#111';
  await drawPhone(t<11.5?11.5:t);
  let h='';for(const[a,px,py]of ALL){if(t>a-.22&&t<a+.45){const i=out(u(t,a-.22,a-.02)),o=u(t,a+.12,a+.3),pr=t>=a?Math.sin(u(t,a,a+.16)*Math.PI):0;h+=`<i class="tap" style="left:${px}px;top:${py+(1-i)*26}px;opacity:${i*(1-o)};transform:scale(${mix(1.5,1,i)-pr*.28})"></i>`;if(t>=a){const r=out(u(t,a,a+.45));h+=`<i class="rip" style="left:${px}px;top:${py}px;opacity:${1-r};transform:scale(${1+r*1.9})"></i>`}}}$('#taps').innerHTML=h}
 // 片尾：連結卡
 const ev=t>=57.2;show($('#end'),ev);if(ev){const k=io(u(t,57.2,57.85));$('#white').style.clipPath=`circle(${k*1150}px at 960px 540px)`;
  const I=back(u(t,57.6,58.05));$('#eic').style.transform=`scale(${Math.max(I,.001)}) rotate(${(1-I)*-25}deg)`;
  document.querySelectorAll('#et span').forEach((e,i)=>e.style.transform=`translateY(${(1-out(u(t,57.7+i*.12,58.2+i*.12)))*110}%)`);
  qx.clearRect(0,0,580,580);qx.fillStyle='#231815';W.qr.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!=='1')return;const d=57.65+Math.hypot(i-14,j-14)*.022,z=back(u(t,d,d+.3));if(z>0)qx.fillRect((i+.5-z/2)*20,(j+.5-z/2)*20,20*z+(z===1?.5:0),20*z+(z===1?.5:0))}))}
};
window.META={taps:ALL.map(a=>a[0]).sort((a,b)=>a-b)};window.READY=true;
