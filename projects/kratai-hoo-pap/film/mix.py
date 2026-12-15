"""63-second physical and procedural soundtrack. All positions in seconds."""
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
from speech import W, TL, R, rms, filt, voices

rng=np.random.default_rng(2089)
N=TL['dur']*R
T=np.arange(int(N))/R
dry=np.zeros((len(T),2)); wet=dry.copy()
hit={e['id']:e['t'] for e in TL['hits']}
grid=lambda d:np.arange(round(R*d))/R
phase=2*np.pi
curve=lambda p:np.interp(T,*zip(*p))
def noise(t,lo,hi):
    a=filt(rng.normal(size=len(t)),lo,hi)
    return a/rms(a)
def put(at,a,gain,pan=0,room=.13):
    start=round(at*R)
    a=a[:len(T)-start]
    v=a[:,None]*gain*np.array([np.cos((1+pan)*np.pi/4),np.sin((1+pan)*np.pi/4)])
    dry[start:start+len(a)]+=v
    wet[start:start+len(a)]+=room*v
def air(at,d,volume,pan,low,hi,attack=.15,release=.3):
    t=grid(d)
    e=np.minimum(t/attack,1)*np.minimum((d-t)/release,1)**1.75
    x=noise(t,low,hi)*.72+noise(t,low,low+370)*.46
    put(at,x*e,volume,pan,.06)
def pluck(at,hz,gain,pan=.05,decay=.55):
    t=grid(2.85)
    x=np.zeros_like(t)
    for k in range(1,14):
        f=hz*k*(1+.000082*k*k)
        p=phase*f*(t+.0001*(1-np.exp(-t*74)))+.003*sin(k*.2)
        x+=np.sin(p+.09*k)*sin(k*1.02)*np.exp(-t*(1+k**1.26*.28)/decay)/(k**1.42)
    x+=.081*noise(t,1150,8400)*np.exp(-t*216)
    put(at,x*np.minimum(t*870,1),gain,pan,.31)
sin=np.sin
melody=[392,466.164,523.25,440,293.665]
pluck(hit['rabbit2'],392,.102,.29)
for times,ratio,gain,pan,decay in [
 ([5.2,5.6,6.1,6.55,7],1,.083,-.3,.62),
 ([7.4,7.73,8.06,8.39,8.72],.958,.072,.39,.7),
 ([13.46,14.38,15.3,16.22,17.14],.5,.108,-.13,1.08),
 ([59,59.8,60.6,61.3,62],2,.034,.2,.47)]:
    for t,f in zip(times,melody):pluck(t,f*ratio,gain,pan,decay)
for k,f in enumerate([523.25,440]):pluck(hit['nod_'+str(k+1)],f,.078,.18)
for k in range(3):pluck(23.46+k*1.05,melody[k]*(.5-k*.014),.048,.24)
# Each drop excites the same two thin metal panels from a different distance.
rain=curve([(0,1),(9.8,1),(10.3,1.16),(15,.82),(23,.82),(26.7,.68),(27.4,0),(35.3,0),(36,.21),(41,.126),(42,.25),(49.5,.49),(51,0),(58,0),(59,.09),(61.33,.21),(62.4,1),(63,1)])
for ch in range(2):
    bed=.009*noise(T,580,6100)+.006*noise(T,140,640)+.004*noise(T,5000,11200)
    n=round(.08*R)
    bed[-n:]=bed[-n:]*np.linspace(1,0,n)+bed[:n]*np.linspace(0,1,n)
    bed=np.roll(bed,-n)
    dry[:,ch]+=bed*rain
for _ in range(1360):
    at=rng.uniform(0,62.87)
    amp=rain[int(at*R)]
    if amp<.01:continue
    t=grid(.10)
    pitch=rng.uniform(512,1840)
    drop=noise(t,1700,8900)*np.exp(-t*275)+.32*sin(phase*pitch*t)*np.exp(-t*76)+.18*sin(phase*1.61*pitch*t)*np.exp(-t*64)
    put(at,drop,.044*rng.uniform(.25,1)*amp,rng.uniform(-1,1),.08)
# Low resonances from the walls. Phase locked at each end.
for f,a in [(49,.72),(54,.45),(98,.89),(108,.29),(147,.23),(162,.23)]:
    bed=sin(phase*f*T+.5*sin(phase*T*7/63))
    level=curve([(0,.004),(8,.006),(10,.014),(13,.003),(17,.002),(19,.005),(26.7,.016),(27.4,0),(35.3,0),(37,.012),(41,0),(46,.016),(49,.026),(50.89,.031),(51,0),(61,0),(62.4,.004),(63,.004)])
    dry+=(bed*level*a)[:,None]
air(hit['bird'],.24,.021,-.27,320,1800,.028,.19)
air(hit['dog_first'],.19,.019,.45,470,2800,.014,.16)
air(hit['flame_dip'],2.88,.05,-.27,37,122,.16,2.72)
air(10.04,.64,.024,.18,100,620,.044,.58)
air(hit['point'],.33,.014,.25,190,660,.075,.24)
air(26.76,.678,.021,-.14,810,4180,.54,.072)
air(hit["inhale"],.028,.006,-.17,650,1740,.002,.026)
def crack(at,f,amp,pan):
    t=grid(.19)
    impulse=1.26*noise(t,510,7890)*np.exp(-t*298)
    for k,w in [(1,.76),(2.22,.64),(3.72,.25)]:
        impulse+=.48*w*sin(phase*f*k*t*np.exp(-14*t))*np.exp(-t*(140+k*24))
    impulse+=.78*noise(t,182,870)*np.exp(-t*105)
    put(at,impulse,amp,pan,.083)
crack(hit['ear_fold'],713,.067,.24)
for i,k in enumerate(['crack_1','crack_2','crack_3']):
    a=hit[k]
    crack(a,1036-135*i,.108+i*.018,.34-i*.13)
    crack(a+.026+i*.009,620-73*i,.058,.25)
def wood(at,d,amp,pan,f):
    t=grid(d)
    p=np.cumsum(f*(.7+.18*sin(t*21)+.16*sin(t*43)+.27*t/d+.145*noise(t,15,105)))/R
    y=(np.mod(p,1)-.5)
    y=filt(y,249,2320)*(.95+.45*sin(phase*12*t))
    y+=.04*noise(t,400,2100)
    put(at,y*sin(np.pi*t/d)**1.38,amp,pan,.19)
wood(hit['follow'],.44,.052,.42,72)
wood(hit['hat_turn'],.72,.13,.42,115)
for i,a in enumerate([hit['step_'+str(j)] for j in range(1,5)]):
    t=grid(.56);p=.69-.215*i
    x=sin(phase*(88*t-38*t*t))+.55*sin(phase*171*t)+.75*noise(t,78,360)
    put(a,x*np.exp(-t*13)*np.minimum(410*t,1),.054+.011*i,p,.28)
    wood(a+.047,.54,.093,p,68-i*5)
wood(hit['bow'],1.32,.137,.04,51)
a=43.3
while a<50.88:
    for delay,scale in [(0,1),(.148,.65)]:
        t=grid(.215)
        x=sin(phase*(65*t-25*t*t))+.48*sin(phase*127*t)
        put(a+delay,x*np.exp(-t*22)*np.minimum(t*114,1),scale*(.082+.008*(a-43)))
    a+=1.02-.081*(a-43)
air(hit['blow']-.13,.58,.064,.88,115,1050,.135,.428)
air(hit['blow'],.395,.061,.8,440,5200,.011,.374)
for i in range(2):
    a=hit['breath_'+str(i+1)]
    t=grid(1.04)
    throat=.54*noise(t,155,415)+.25*noise(t,610,1350)+.14*noise(t,1900,3000)
    throat*=.89+.12*sin(t*139)+.13*sin(t*38)+.041*noise(t,8,32)
    put(a,throat*np.interp(t,[0,.08,.29,.53,.63,1.04],[0,.32,1,.71,.84,0]),.059+i*.016,.3-i*.46,.018)
    air(a+.018,.84,.009,-.1,810,4300,.27,.56)
a=hit['breath_3'];t=grid(.53)
impact=sin(phase*(103*t-77*t*t))+.5*sin(phase*158*t)+.34*noise(t,85,370)+.36*noise(t,690,4600)
for freq in [492,521,550,992]:impact+=.24*sin(phase*freq*t)
put(a,impact*np.exp(-t*6.3)*np.minimum(t*460,1),.43,0,.18)
air(a,.34,.076,.1,220,3150,.014,.30)
for i,d in enumerate([0,.1,.28,.36,.62]):crack(hit['power_on']+d,1650+i*57,.084,-.11)
hum=curve([(0,0),(58.6,0),(58.64,.012),(62.32,.008),(62.4,0),(63,0)])
dry+=((sin(phase*100*T)+.37*sin(phase*200*T)+.21*sin(phase*401*T))*hum)[:,None]
for ch in (0,1):
    t=grid(.968)
    impulse=noise(t,180,4600)*np.exp(-t*8)*np.minimum(65*t,1)
    impulse/=np.linalg.norm(impulse)
    dry[:,ch]+=fftconvolve(wet[:,ch],impulse)[:len(T)]
# No bed during the held breath. Leave the three isolated cracks and their room tails.
for a,b in [(27.43,29.4),(30.22,30.7),(31.52,32),(32.82,35.30),(51.45,52.8),(55.89,57.35)]:
    j=round(a*R);dry[j-720:j]*=np.linspace(1,0,720)[:,None]
    dry[j:round(b*R)]=0
v=voices()
duck=np.ones(len(T))
for l in TL['lines']:
    i,j=round(l['t0']*R),round(l['t1']*R)
    duck[i-2880:i]=np.linspace(1,.7,2880);duck[i:j]=.7;duck[j:j+5760]=np.linspace(.7,1,5760)
m=dry*duck[:,None]+v
m=np.tanh(m*1.87)
sf.write(W/'mix.wav',m,R,subtype='PCM_24')
assert np.all(m[round(51.45*R):round(52.45*R)]==0)
