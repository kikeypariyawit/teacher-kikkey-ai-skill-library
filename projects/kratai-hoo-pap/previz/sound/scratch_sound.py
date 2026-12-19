# Scratch sound for the previz: everything synthesised, no samples.
import numpy as np, sys
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile
R=44100; DUR=63.0; N=int(R*DUR); rng=np.random.default_rng(5); out=np.zeros((N,2)); wet=np.zeros((N,2))
T=np.arange(N)/R
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=R,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=R,output='sos'),x)
def noise(d): return rng.standard_normal(int(d*R))
def env(d,a,r,c=1.0): n=int(d*R); t=np.arange(n)/R; return np.minimum(1,t/max(a,1e-4))*np.clip((d-t)/r,0,1)**c
def put(x,t,g=1,pan=0,rev=0):
    i=int(t*R); x=x[:max(0,N-i)]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); s=np.stack([x*l,x*r],1)*g; out[i:i+len(x)]+=s; wet[i:i+len(x)]+=s*rev
def curve(pts): t,v=zip(*pts); return np.interp(T,t,v)
# rain on a tin roof: gone while the ear opens, gone in the dark
rain=bp(rng.standard_normal(N),900,7000)*.5+bp(rng.standard_normal(N),250,900)*.5; rain2=bp(rng.standard_normal(N),900,7000)*.5+bp(rng.standard_normal(N),250,900)*.5
g=curve([(0,.085),(10,.085),(26.8,.08),(27.6,.010),(35,.008),(37,.022),(41,.015),(43,.03),(49.5,.05),(50.95,.05),(51.0,0),(58,0),(58.6,.004),(61.4,.02),(62.4,.085),(63,.085)])
g*=1.7; out+=np.stack([rain*g,rain2*g],1)
for _ in range(420):
    t=rng.uniform(0,62.9); k=np.interp(t,[0,26.8,27.6,42,50.9,51,61.4,63],[1,1,.1,.25,.7,0,0,1])
    if k>.05: d=rng.uniform(.02,.05); put(bp(noise(d),1800,5200)*env(d,.001,d,3),t,.10*k,rng.uniform(-.9,.9))
# drone: low, with harmonics a phone speaker can carry
d=np.zeros(N)
for f,a in [(43.65,1),(46.2,.8),(87.3,.6),(92.5,.55),(131,.32),(138.6,.34),(196,.10),(207.6,.12)]: d+=a*np.sin(2*np.pi*f*T+.9*np.sin(2*np.pi*.11*T+f))
d*=curve([(0,.012),(7,.014),(10.1,.03),(13,.012),(18,.012),(22.5,.02),(27.3,.05),(27.6,0),(35.3,0),(37,.035),(39.6,.012),(40.9,.0),(42,.03),(46,.085),(49.5,.15),(50.98,.19),(51.0,0),(63,0)])*(1+.15*np.sin(2*np.pi*.7*T)); out+=np.stack([d,d],1)
# high cluster that tightens as it comes near
h=sum(np.sin(2*np.pi*f*T*(1+.0006*np.sin(T*k))) for k,f in enumerate([1244,1318,1397,1480,1568],3))*curve([(0,0),(43,0),(47,.004),(50.9,.018),(51,0),(63,0)]); out+=np.stack([h,h*.9],1)
def pluck(f,dur=1.8,b=.996,br=.5):
    n=int(R/f); buf=lp(rng.uniform(-1,1,n),1500+3500*br); x=np.zeros(int(dur*R)); x[:n]=buf; y=lfilter([1],np.r_[1,np.zeros(n-1),-b*.5,-b*.5],x); return 1.5*y/np.abs(y).max()*env(dur,.001,.5)
A=[440,523.25,587.33,523.25,392]                                                      # the lullaby: five notes
put(pluck(440),1.25,.22,.3,.5)
for i,t in enumerate([5.2,5.65,6.1,6.55,7.0]): put(pluck(A[i]),t,.16,-.1,.35)
for i,t in enumerate([7.4,7.7,8.0]): put(pluck(A[i]*.944),t,.16,.35,.5)                  # it plays the tune too, a little flat
for i,t in enumerate([13.6,14.5,15.4,16.3,17.4]): put(pluck(A[i]/2,2.6,.998,.2),t,.17,0,.7)
for i,t in enumerate([20.3,21.1]): put(pluck([587.33,523.25][i],2,.997,.3),t,.14,.2,.6)
for i,t in enumerate([23.6,24.8,26.0]): put(pluck(A[i]/2*(1-.012*i),2.6,.998,.15),t,.14,.1,.8)
# flame dip + thunder
put(lp(noise(4),110,3)*env(4,.25,3.4,1.6),9.9,1.5,-.2,.6); put(bp(noise(.5),200,900)*env(.5,.05,.4),10.02,.25)
# breath in before blowing
put(bp(noise(.9),700,3800)*env(.9,.7,.15),26.9,.20,-.25)
# knuckles
def crack(p=1.0): x=np.zeros(int(.16*R)); t=np.arange(len(x))/R; x+=np.sin(2*np.pi*1900*p*t)*np.exp(-t*150)+.7*np.sin(2*np.pi*860*p*t)*np.exp(-t*90); x+=bp(noise(.16),1500,7000)*np.exp(-t*260)*1.6; return x
for t,n in [(29.4,3),(30.7,4),(32.0,6)]:
    for j in range(n): put(crack(rng.uniform(.8,1.2)),t+j*rng.uniform(.05,.10),.42-.04*j,.35,.5)
put(bp(noise(1.5),300,900)*env(1.5,.9,.4)*(1+.8*np.sin(2*np.pi*19*np.arange(int(1.5*R))/R)),32.0,.07,.35,.4)  # skin stretching
# wood
def creak(d,f0,f1,amp=1):
    n=int(d*R); t=np.arange(n)/R; f=np.linspace(f0,f1,n)*(1+.05*np.sin(2*np.pi*6*t)); ph=np.cumsum(f)/R; saw=(ph%1)*2-1; puls=np.where(rng.random(n)<.012,1,0)*rng.uniform(.4,1,n); x=bp(saw*.35+puls*2.2,320,2600); return x*env(d,.04,d*.6)*amp
put(creak(.75,62,38),40.95,.55,.45,.7)
for k,t in enumerate([43,44.6,46,47.2]):
    pan=.6-.2*k; G=.75+.2*k; n=int(.5*R); tt=np.arange(n)/R; put(np.sin(2*np.pi*(62*tt-18*tt**2))*np.exp(-tt*9)+lp(noise(.5),400)*np.exp(-tt*22)*1.2,t,.8*G,pan,.5); put(creak(.6,55,36),t+.08,.34*G,pan,.6)
put(creak(1.3,44,24),48.2,.55,.1,.6)
for t in np.r_[np.arange(44.2,47.5,.95),np.arange(47.5,50.9,.62)]:
    for dt,a in [(0,1),(.17,.65)]: n=int(.2*R); tt=np.arange(n)/R; put((np.sin(2*np.pi*58*tt)+.5*np.sin(2*np.pi*116*tt))*np.exp(-tt*22),t+dt,.34*a)
# the blow: not hers, right at the ear
b=bp(noise(.62),380,5200)*env(.62,.03,.5,1.4)+lp(noise(.62),240)*env(.62,.02,.5)*1.4; put(b,50.78,.95,.75)
# somebody breathing on the wick
def breath(d,g,t,pan): x=bp(noise(d),500,2600)+.55*bp(noise(d),180,480); n=len(x); tt=np.arange(n)/R; put(x*np.sin(np.pi*np.clip(tt/d,0,1))**1.4*(1+.35*np.sin(2*np.pi*31*tt)),t,g,pan,.15)
breath(1.25,.26,52.65,.2); breath(1.35,.42,54.45,-.15)
# whisper in a borrowed voice: four breathy syllables
def vow(d,F,a=.02): x=noise(d); y=sum(bp(x,max(80,f-w),f+w)*q for f,w,q in F); return y/np.abs(y).max()*env(d,a,d*.45)
put(bp(noise(.10),2500,6500)*env(.10,.02,.06),55.98,.10,-.5)
for t,dd,F in [(56.03,.26,[(480,70,1),(1900,120,.8),(2600,160,.4)]),(56.32,.30,[(580,70,1),(900,90,.9),(2500,160,.25)]),(56.64,.20,[(800,90,1),(1250,110,.8),(2600,160,.3)]),(56.86,.34,[(340,50,1),(800,80,.6),(2300,150,.2)])]: put(vow(dd,F),t,.30,-.55,.12)
# close face
n=int(.50*R); tt=np.arange(n)/R; hit=sum(np.sin(2*np.pi*f*tt*(1+.02*np.sin(2*np.pi*23*tt))) for f in [311,330,349,622,659,698,1245,1319])*.10+bp(noise(.5),600,4200)*.45+np.sin(2*np.pi*(70*tt-30*tt**2))*.9; put(hit*env(.5,.004,.06),57.33,.72)
# tube light
for t in [58.0,58.1,58.28,58.36,58.62]: put(crack(1.6),t,.28,.1,.2)
bz=sum(np.sin(2*np.pi*100*k*T)/k for k in [1,2,3,5,7])*curve([(0,0),(58.6,0),(58.7,.016),(62.3,.016),(62.4,0),(63,0)]); out+=np.stack([bz,bz],1)
for i,t in enumerate([59.0,59.8,60.6,61.3,62.0]): put(pluck(A[i]*2,1.6,.993,.3),t,.085,.25,.9)
# candle crackle
for _ in range(90):
    t=rng.uniform(0,50.5)
    if 27.5<t<35: continue
    put(bp(noise(.012),2500,8000)*env(.012,.0005,.01),t,.10,.05)
# small room
def room(x,s): 
    ir=np.random.default_rng(s).standard_normal(int(1.1*R))*np.exp(-np.arange(int(1.1*R))/R*5.2); ir=bp(ir,200,4200); ir/=np.sqrt((ir**2).sum()); m=len(x)+len(ir); k=2**int(np.ceil(np.log2(m))); return np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(ir,k),k)[:len(x)]
rv=np.stack([room(wet[:,0],1),room(wet[:,1],2)],1); rv[int(50.95*R):int(52.5*R)]*=np.linspace(1,0,int(52.5*R)-int(50.95*R))[:,None]**3
m=out+rv*.55; a,b_=int(51.45*R),int(52.6*R); m[a:b_]*=.0                                       # true silence
m=np.tanh(m*1.25)/1.02; m/=max(1,np.abs(m).max()/.95); wavfile.write(sys.argv[1],R,(m*32767).astype(np.int16))
for x in [0,5,10,13,22,28,35.5,42,47,50.5,51.5,52.6,54.4,56,57.3,58,60]: i=int(x*R); print(x, round(20*np.log10(np.sqrt((m[i:i+R//2]**2).mean())+1e-9),1), end=' | ')
