import numpy as np, wave
SR=48000;N=SR*60;rng=np.random.default_rng(3)
L=np.zeros(N+SR*4);R=np.zeros_like(L);wet=np.zeros((2,N+SR*4))
def put(t,x,g=1,pan=0,rv=0):
  i=int(t*SR);n=min(len(x),len(L)-i)
  if i<0 or n<=0:return
  a=x[:n]*g;l,r=a*np.cos((pan+1)*np.pi/4)*1.414,a*np.sin((pan+1)*np.pi/4)*1.414
  L[i:i+n]+=l;R[i:i+n]+=r
  if rv:wet[0,i:i+n]+=l*rv;wet[1,i:i+n]+=r*rv
tt=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def env(n,a,d):
  t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def lp(x,c):
  X=np.fft.rfft(x,len(x)*1);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/np.sqrt(1+(q/c)**6),len(x))
def hp(x,c):
  X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X*(q/c)**3/np.sqrt(1+(q/c)**6),len(x))
def saw(fr,d,det=.006,v=5,seed=0):
  t=tt(d);o=np.zeros(len(t));r=np.random.default_rng(seed)
  for k in np.linspace(-1,1,v):
    ph=(t*fr*(1+k*det)+r.random())%1;o+=2*ph-1
  return o/v
def kick():
  t=tt(.34);return np.sin(2*np.pi*(46*t+ 150*.035*(1-np.exp(-t/.035))))*np.exp(-t/.12)+.25*rng.standard_normal(len(t))*np.exp(-t/.003)
def clap():
  t=tt(.28);x=hp(rng.standard_normal(len(t)),1100);e=sum(np.where(t>=d,np.exp(-(t-d)/.012),0) for d in(0,.011,.022))*.6+np.exp(-t/.075)*.6;return lp(x*e,9000)
def hat(d=.03):
  t=tt(d*6);return hp(rng.standard_normal(len(t)),7500)*np.exp(-t/d)
def pluck(m,d=.35,b=1):
  t=tt(d*3);e=env(len(t),.002,d);return (np.sin(2*np.pi*f(m)*t)+.45*b*np.sin(4*np.pi*f(m)*t)*np.exp(-t/.09)+.2*b*np.sin(6*np.pi*f(m)*t)*np.exp(-t/.04))*e
def bell(m,d=.7):
  t=tt(d*3);return (np.sin(2*np.pi*f(m)*t+1.6*np.exp(-t/.15)*np.sin(2*np.pi*f(m)*3.01*t)))*env(len(t),.001,d)
def whoosh(d,up=True,c0=300,c1=5000):
  n=int(d*SR);x=rng.standard_normal(n);o=np.zeros(n);b=24;h=n//b
  w=np.hanning(2*h)
  for i in range(b-1):
    k=i/b if up else 1-i/b;s=x[i*h:(i+2)*h];c=c0*(c1/c0)**k;o[i*h:i*h+len(s)]+=(lp(s,c*1.4)-lp(s,c*.55))*w[:len(s)]
  e=np.sin(np.pi*np.linspace(0,1,n)**(1.7 if up else .6));return o*e*1.8
def tick():
  t=tt(.05);return np.sin(2*np.pi*1900*t)*np.exp(-t/.007)+.5*np.sin(2*np.pi*3100*t)*np.exp(-t/.004)
K,C=kick(),clap()
B=.5 # 120 BPM
CH=[(41,[60,64,65,69]),(43,[59,62,67,71]),(45,[60,64,67,72]),(48,[55,64,67,72])] # F G Am C
duck=np.ones(N+SR*4)
def dk(t):
  i=int(t*SR);n=int(.26*SR);duck[i:i+n]=np.minimum(duck[i:i+n],.35+.65*np.linspace(0,1,n)**.8)
mus=np.zeros((2,N+SR*4))
def mput(t,x,g,pan=0):
  i=int(t*SR);n=min(len(x),mus.shape[1]-i);mus[0,i:i+n]+=x[:n]*g*(1-max(0,pan)*.6);mus[1,i:i+n]+=x[:n]*g*(1+min(0,pan)*.6)
# 段落強度：drums(0-2), bass, arp
def lvl(t):
  if t<4:return(0,0,0)
  if t<6:return(1,1,1)
  if t<12:return(1,1,.6)
  if t<28.5:return(1 if not 26<=t<27.5 else 2,1,1)
  if t<36.5:return(2,1,1.4)
  if t<42:return(0.5,.7,.5)
  if t<49.5:return(1,1,1)
  if t<57.5:return(2,1,1.4)
  return(0,0,0)
for bar in range(2,28):
  t0=bar*2-0;b,ch=CH[(bar-2)%4]
  if t0>=57:break
  # 和弦墊
  d=1.5 if t0==56 else 2.0;e=np.minimum(1,tt(d)/.03)*np.minimum(1,(d-tt(d))/.05)
  cut=1500 if t0<28 or 36<=t0<42 else 3000
  for i,m in enumerate(ch):mput(t0,lp(saw(f(m),d,seed=m+i),cut)*e,.075,(-1)**i*.7)
for i in range(int(4/.125),int(57.5/.125)):
  t=i*.125;dr,ba,ar=lvl(t);bt=i%4;beat=(i//4);bar=int(t//2);b,ch=CH[(bar-2)%4]
  if dr>=1 and bt==0:put(t,K,.62);dk(t)
  if dr==.5 and i%16 in(0,10):put(t,K,.5);dk(t)
  if (dr>=1 and i%8==4) or (dr==.5 and i%16==8):put(t,C,.24,0,.25)
  if dr>=1 and bt==2:put(t,hat(.045),.13,.2)
  if dr>=2 and bt%2==1:put(t,hat(.016),.07,-.3)
  if ba and bt in((2,) if dr<2 else(1,2,3)):
    x=lp(saw(f(b-12+ (12 if i%16==14 else 0)),.13 if dr>=2 else .24,.003,3,i),520);n=len(x);x*=np.minimum(1,(n-np.arange(n))/800);mput(t,x,.5*ba)
  if ar:
    pat=[0,2,1,3,2,1,3,2];m=ch[pat[i%8]]+12
    if not(ar<1 and i%2):put(t,pluck(m,.12),.05*ar,(-1)**i*.45,.35)
# 旋律動機
mel=[(0,72),(.75,76),(1.5,79),(2,77),(2.75,74),(3.5,71),(4,76),(4.75,79),(5.5,81),(6,79),(6.75,76),(7.5,74)]
for s in(28,50):
  for a,m in mel:
    t=s+a
    if t<(36 if s==28 else 57.25):put(t,lp(saw(f(m),.42,.004,3,m),3800)*env(int(.42*SR),.005,.2),.13,0,.45)
# ─── 音效 ───
t=tt(3.2);put(0,(np.sin(2*np.pi*55*t)+.5*np.sin(2*np.pi*82.6*t))*np.minimum(1,t/.6)*np.minimum(1,(3.2-t)/.15),.16);put(0,lp(rng.standard_normal(len(t)),240)*np.minimum(1,t/.8),.10)
for k in(.5,.625,.75,.875):put(k,K,.42 if k<.8 else .62,0,.6)
for k in(1.9,2.2,35,35.35):
  for z,q in((0,1760),(.07,2217)):x=tt(.06);put(k+z,np.sin(2*np.pi*q*x)*np.minimum(1,(.06-x)/.02)*np.minimum(1,x/.004),.10,.4,.5)
for k,g in((3,.5),(3.2,.6),(3.42,.8)):put(k,lp(rng.standard_normal(int(.12*SR)),1800)*np.exp(-tt(.12)/.02),g*.8,0,.8);x=tt(.4);put(k,np.sin(2*np.pi*70*x)*np.exp(-x/.08),g*.6)
put(3.42,whoosh(.62),.32,0,.2);put(2.0,whoosh(1.0),.12)
SC=[60,62,64,67,69,72,74,76,79,81,84,86,88,91,93,96,98]
for i in range(17):put(4.0+i*.075,bell(SC[i],.25),.075,i/8-1,.5)      # 17 個路口
for k in(5.95,9.0,27.7,36.2,41.9,46.5,49.2,53.5):put(k,whoosh(.55),.17,0,.2)
for i in range(26):put(6.2+i*.045+rng.random()*.03,tick(),.05+.05*(i/26),rng.random()*1.6-.8,.2)  # QR 組成
put(8.5,bell(84,.3),.14,0,.4);put(8.6,bell(91,.4),.14,0,.4)
taps=[9,10,11,12.5,13,13.5,14,14.5,16.5,17,17.5,18,20.5,21,21.5,22,22.5,23.25,24.75,25.75,37.5,42.5,44.25,44.5,45,45.5,46.5,47.75,48.25,48.5,48.75,49.25,51.25,54]
for k in taps:put(k,tick(),.26,-.2,.12)
for k,m in((13,72),(13.5,76),(14,79),(17,72),(17.5,79),(21,72),(21.5,79),(22,72),(44.5,74),(45,79),(48.25,71),(48.5,74),(48.75,79)):put(k,pluck(m+12,.12),.13,.35,.3)
for k in(10.6,):put(k,K,.35);put(k,bell(76,.4),.12,0,.4)
def ding(k):put(k,bell(84,.5),.13,.3,.6);put(k+.09,bell(88,.6),.13,.3,.6);put(k+.18,bell(91,.8),.12,.3,.6)
for k in(15.05,18.35,22.85,25.95,45.6,46.9,35.0):ding(k)
for i in range(14):put(26.4+i*.085,bell(SC[i]+0,.18),.08,rng.random()*1.4-.7,.5) # 最短路徑擴散
put(27.4,whoosh(1.1),.22,0,.3)
for k,m in((30.2,79),(32.0,83),(34.1,88)):put(k,bell(m,.6),.16,0,.7);put(k-.25,whoosh(.5,False),.16)
for a,b in((37.9,1.2),(39.3,1.4),(40.8,.9)):
  put(a,whoosh(b,True,200,1500),.16,0,.2)
  for i in range(int(b/.075)):put(a+i*.075,tick(),.07,i/9-1 if i<18 else 1)
put(49.95,bell(76,.4),.13,-.3,.6);put(51.3,whoosh(.75,True,250,3500),.24,0,.3)
for i in range(6):put(51.35+i*.1,bell(SC[4+i],.2),.09,0,.5)   # 電梯上升
put(52.0,bell(88,.9),.17,0,.7);put(52.12,bell(84,1.1),.15,0,.7);ding(53.1)
for i in range(60):
  k=54.95+1.65*(i/60)+rng.random()*.05;x=tt(.09);put(k,np.sin(2*np.pi*(95+60*rng.random())*x)*np.exp(-x/.022)+.25*lp(rng.standard_normal(len(x)),3000)*np.exp(-x/.008),.11,i/30-1,.15)
put(56.55,whoosh(1.1),.34,0,.3)
# 片尾
for j,m in enumerate([41,53,60,64,67,72,76]):
  d=2.5;x=lp(saw(f(m),d,.005,5,m),1900);e=np.minimum(1,tt(d)/.02)*np.exp(-tt(d)/1.7)*np.minimum(1,(d-tt(d))/.6);put(57.5,x*e,.10,(-1)**j*.5,.7)
put(57.5,K,.7,0,.5)
for i,m in enumerate([72,76,79,84,88,91]):put(57.6+i*.12,bell(m,.6),.09,(-1)**i*.5,.8)

# 殘響
n=int(1.9*SR);ir=rng.standard_normal((2,n))*np.exp(-np.arange(n)/SR/.42);M=2**int(np.ceil(np.log2(len(L)+n)))
out=[]
for c,dry in((0,L),(1,R)):
  w=np.fft.irfft(np.fft.rfft(wet[c],M)*np.fft.rfft(hp(lp(ir[c],6000),250),M),M)[:len(L)]*.035
  out.append(dry+mus[c]*duck+w)
o=np.array(out)[:,:N];o=o/np.percentile(np.abs(o),99.9)*.72;o=np.tanh(o*1.15)*.86
fd=np.ones(N);fd[-SR//2:]=np.linspace(1,0,SR//2)**1.5;o*=fd
w=wave.open('work/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o.T*32767).astype('<i2').tobytes());w.close();print(np.abs(o).max(),[round(float(np.sqrt((o[:,i*SR*5:(i+1)*SR*5]**2).mean())),3) for i in range(12)])
