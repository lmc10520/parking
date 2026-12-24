import json,math,heapq
from PIL import Image
import numpy as np
R='/home/user/parking/'
d=json.load(open(R+'parking.geojson'))
sx=lambda lo:(lo-120.34105)/0.00255*1300
# mercator y stretch negligible but do it right
m=lambda la:math.log(math.tan(math.pi/4+math.radians(la)/2))
T,B=m(22.62406),m(22.62193)
sy=lambda la:(T-m(la))/(T-B)*1140
th=math.atan2(1136.46-762.72,1062.25-44.6); c,s=math.cos(th),math.sin(th)
P=np.array([[44.6,762.72],[1062.25,1136.46],[1291.58,376.94],[273.93,3.2]]);C=P.mean(0)
def W(x,y):
  x-=C[0];y-=C[1]; return [round((x*c+y*s)/10,4),round((-x*s+y*c)/10,4)]
G=lambda p:W(sx(p[0]),sy(p[1]))
nodes={"A1":[120.34124,22.62270],"A3":[120.34137,22.62307],"A4":[120.34149,22.62344],"A5":[120.34164,22.62391],"B1":[120.34175,22.62254],"B3":[120.34188,22.62290],"B4":[120.34200,22.62327],"B5":[120.34216,22.62374],"C1":[120.34250,22.62227],"C2":[120.34256,22.62244],"C3":[120.34263,22.62265],"C4":[120.34275,22.62301],"C5":[120.34291,22.62348],"D1":[120.34308,22.62208],"D2":[120.34313,22.62225],"D4":[120.34332,22.62282],"D5":[120.34347,22.62329]}
edges="A1A3 A3A4 A4A5 B1B3 B3B4 B4B5 C1C2 C2C3 C3C4 C4C5 D1D2 D2D4 D4D5 A1B1 B1C1 C1D1 C2D2 A3B3 B3C3 A4B4 C4D4 A5B5 B5C5 C5D5".split()
N={k:G(v) for k,v in nodes.items()}
for k,v in N.items():print(k,v)
bays=[];pil=[];
for f in d['features']:
  g=f['geometry'];n=str(f['properties']['name'])
  if g['type']=='Polygon' and n.isdigit(): bays.append([n,[G(p) for p in g['coordinates'][0][:4]]])
  if g['type']=='Point': pil.append([n,G(g['coordinates'])])
print(len(bays),len(pil),P.tolist(),[W(*p) for p in P])
H='''969.46 359.13 917.34 531.75 1156.23 619.48 1208.35 446.87|B|Recital Hall
1047.58 667.3 971.79 639.47 968.54 650.23 886.55 620.12 852.5 732.89 837.45 727.36 828.23 758.06 818.15 754.35 799.6 815.78 840.26 830.72 832.86 855.23 1018.49 923.41 1012.06 944.69 1054.02 960.01 1087.01 850.72 1058 840.07 1084.7 751.64 1112.14 761.6 1128.38 708.55 1044.43 677.71|A|Concert Hall
372.43 430.53 382.53 397.09 317.71 373.29 306.8 409.4 218.56 376.99 211.07 401.82 241.25 412.91 234.61 434.88 218.14 428.83 199.46 490.7 249.8 509.19 275.72 530.86 303.21 544.58 330.86 551.93 363.35 550.89 415.67 570.11 449.26 458.88|D|Playhouse
831.86 597.5 920.97 302.38 669.49 210.03 659.6 242.78 591.58 217.8 478.33 592.89 767.21 698.98 801.25 586.26|C|Opera House
329.54 335.44 390.6 357.86 396.46 338.46 477.41 368.19 489.68 327.53 469.48 320.11 504.08 205.54 443.42 183.26 457.94 135.18 395.61 112.05 387.09 140.25 330.2 119.35 277.36 294.34 335.5 315.7|D|
416.53 797.89 716.16 907.93 750.39 794.53 450.77 684.49|C|'''
halls=[]
for l in H.split('\n'):
  a,z,n=l.split('|');v=list(map(float,a.split()));halls.append([[W(v[i],v[i+1]) for i in range(0,len(v),2)],z,n])
import re
svg=open(R+'B2-20260503.svg').read();mm=re.search(r'points="(191\.28 591\.9[^"]*)"',svg);v=list(map(float,mm.group(1).split()));halls.append([[W(v[i],v[i+1]) for i in range(0,len(v),2)],'E','Main Entrance'])
F={str(f['properties']['name']):f for f in d['features']}
def bc(n):
  g=F[n]['geometry']
  if g['type']=='Point':return g['coordinates']
  p=np.array(g['coordinates'][0]);return ((p.min(0)+p.max(0))/2).tolist()
def dist(a,b):return math.hypot(a[0]-b[0],a[1]-b[1])*1e5
def proj(p,a,b):
  dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return [a[0]+t*dx,a[1]+t*dy]
adj={k:{} for k in nodes}
for e in edges:u,v=e[:2],e[2:];adj[u][v]=adj[v][u]=dist(nodes[u],nodes[v])
def route(a,b):
  A,B=bc(a),bc(b);ea,eb=[F[x]['properties']['road_id'] for x in(a,b)]
  pa=proj(A,nodes[ea[:2]],nodes[ea[2:]]);pb=proj(B,nodes[eb[:2]],nodes[eb[2:]])
  D={ea[:2]:dist(pa,nodes[ea[:2]]),ea[2:]:dist(pa,nodes[ea[2:]])};prev={};q=[(v,k) for k,v in D.items()];heapq.heapify(q)
  while q:
    x,u=heapq.heappop(q)
    if x>D[u]:continue
    for v,w in adj[u].items():
      if x+w<D.get(v,9e9):D[v]=x+w;prev[v]=u;heapq.heappush(q,(x+w,v))
  e=min((eb[:2],eb[2:]),key=lambda k:D[k]+dist(pb,nodes[k]));t=D[e]+dist(pb,nodes[e]);path=[e]
  while path[0] in prev:path.insert(0,prev[path[0]])
  return path,t,D,[G(A),G(pa)]+[N[k] for k in path]+[G(pb),G(B)]
for a,b in [('戲劇院B2票口','393'),('D20','393'),('戲劇院B2票口','66'),('戲劇院B2票口','25'),('戲劇院B2票口','440')]:
  r=route(a,b);print(a,b,r[0],round(r[1]))
p,t,D,pts=route('戲劇院B2票口','393')
im=np.array(Image.open('pics/ppt/media/image3.png').convert('L'));print(im.shape)
ys,xs=np.where(im<128);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
run=0
while im[y0,x0+run]<128:run+=1
mod=run/7;n=round((x1-x0)/mod);print('qr',n,mod)
q=[''.join('1' if im[int(y0+(j+.5)*(y1-y0)/n),int(x0+(i+.5)*(x1-x0)/n)]<128 else '0' for i in range(n)) for j in range(n)]
print('\n'.join(q))
json.dump(dict(nodes=N,edges=edges,bays=bays,pillars=pil,halls=halls,route=dict(path=p,pts=pts,D=D,start=G(bc('戲劇院B2票口'))),qr=q,wall=[W(*x) for x in P],theta=th,center=C.tolist()),open('work/world.json','w'))
