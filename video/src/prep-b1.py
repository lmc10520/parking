import re
src=open('prep.py').read().split("print(len(bays)")[0];exec(src)
import numpy as np
svg=open(R+'B1-20260501-geo.svg').read()
mt=list(map(float,re.search(r'matrix\(([^)]*)\)',svg).group(1).split()))
def tr(p):
  v=list(map(float,p.split()));return [W(mt[0]*x+mt[2]*y+mt[4],mt[1]*x+mt[3]*y+mt[5]) for x,y in zip(v[::2],v[1::2])]
ps=re.findall(r'<polygon points="([^"]+)" fill="(#[^"]+)"',svg)
outer=tr(ps[0][0]);inner=tr(next(p for p,f in ps if f=='#f0f0f0'))
d1=json.load(open(R+'parking-b1.geojson'));b=[];pi=[]
for f in d1['features']:
  g=f['geometry'];n=str(f['properties']['name'])
  if g['type']=='Polygon' and n.isdigit(): b.append([n,[G(p) for p in g['coordinates'][0][:4]]])
  if g['type']=='Point': pi.append([n,G(g['coordinates'])])
x=json.load(open('work/xroute.json'));legs=[[G(p) for p in l] for l in x['legs']]
json.dump(dict(outer=outer,inner=inner,bays=b,pillars=pi,legs=legs),open('work/b1.json','w'))
print(len(outer),len(inner),len(b),legs)
