from pathlib import Path
import numpy as np, json, os, subprocess as sp, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
R=48000
TL=json.load(open('../timeline.json'))
lines=TL['lines']
W=Path('.work')
def read(file):
    return np.frombuffer(sp.check_output(['ffmpeg','-nostdin','-v','error','-i',str(file),'-ar',str(R),'-ac','1','-f','f32le','-']),np.float32).astype(float)
def stretch(a,f):
    args=['ffmpeg','-v','error','-f','f32le','-ac','1','-ar',str(R),'-i','-','-af',f'atempo={f}','-f','f32le','-']
    return np.frombuffer(sp.run(args,input=a.astype('f').tobytes(),capture_output=True,check=True).stdout,np.float32).astype(float)
def filt(x,lo,hi):
    return sosfilt(butter(2,[lo,hi],fs=R,btype='bandpass',output='sos'),x)
def rms(a):return (np.mean(a*a)+1e-12)**.5
def cut(a):
    ok=np.flatnonzero(abs(a)>max(abs(a))*.009)
    return a[max(0,ok[0]-900):ok[-1]+1300]
def tc(t):
    ms=round(t*1000)
    return f'00:{ms//60000:02d}:{ms//1000%60:02d},{ms%1000:03d}'
def voices():
    out=np.zeros((63*R,2))
    captions=[]
    custom=os.environ.get('VOICE_DIR')
    use_guide=not custom and any(not p.is_file() or p.stat().st_size<1500 for p in [W/'scratch'/(l['id']+'.mp3') for l in lines])
    dest=Path(custom or '.work/scratch')
    for l in lines:
        name=l['id'];it=l['who']=='it';slot=l['t1']-l['t0']
        file=next((k for k in dest.glob(name+'.*') if k.stat().st_size>1400),None)
        temp=use_guide and not it
        if temp:file=W/'guide'/(name+'.mp3')
        if not file:raise RuntimeError('Missing voice '+name)
        x=cut(read(file))
        if temp:
            # Remove excessive blank pauses before fitting without losing Thai consonants.
            x=resample_poly(x,100,114)
            win=480;end=len(x)//win
            active=np.max(abs(x[:end*win].reshape(-1,win)),axis=1)>.013*np.max(abs(x))
            edges=np.flatnonzero(np.diff(np.r_[1,active.astype(int),1]))
            for a,b in reversed(edges.reshape(-1,2)):
                if b-a>14:x=np.r_[x[:(a+7)*win],x[(b-6)*win:]]
        elif not it and 'VOICE_DIR' not in os.environ:x=resample_poly(x,100,106)
        elif it and 'VOICE_DIR' not in os.environ:x=resample_poly(x,100,95)
        x=filt(x,94 if not it else 105,7000 if l['who']=='scene' else 11500)
        n=round(slot*R); factor=len(x)/(n-1200)
        if factor>1 or factor<.94:x=stretch(x,max(.8,factor))
        if len(x)>n+520:x=resample_poly(x,1000,round(len(x)/n*1000)+1)
        x=x[:n];x*=np.interp(np.arange(len(x)),[0,150,len(x)-500,len(x)-1],[0,1,1,0])
        x=np.tanh(.216*x/rms(x))
        if it:
            # Breath shaped by the syllables. No reflections on the left channel.
            air=np.random.default_rng(67).normal(size=len(x))
            whisper=np.zeros_like(x)
            edges=np.geomspace(148,9800,34)
            for low,high in zip(edges[:-1],edges[1:]):
                band=filt(x,low,high)
                mod=sosfilt(butter(2,61,fs=R,output='sos'),abs(band))
                hiss=filt(air,low,high)
                whisper+=mod*hiss/rms(hiss)
            air=filt(air,2200,8300)
            env=sosfilt(butter(2,64,fs=R,output='sos'),abs(x))
            x=.33*x+.91*whisper+.21*air*env
        x*= (.106 if it else .098 if name=='G01' else .123)/rms(x)
        j=round(l['t0']*R)
        out[j:j+len(x)]+=x[:,None]*([1,.018] if it else [.98,.98])
        if l['who']=='scene':
            for delay,vol in [(.033,.15),(.073,.084),(.136,.05)]:
                k=j+round(delay*R);out[k:k+len(x)]+=vol*x[:,None]
        print(name,file,round(len(x)/R,3),round(slot,2))
        s=l['text']
        for keyword in ['แต่กระต่ายบนผนัง','กระต่ายของพ่อ','แล้วชี้ให้หนู','ทำกระต่ายให้หนู']:
            s=s.replace(' '+keyword,'\n'+keyword)
        captions.append(f"{len(captions)+1}\n{tc(l['t0'])} --> {tc(l['t1'])}\n{s}\n")
    Path('subtitles_th.srt').write_text('\n'.join(captions),encoding='utf-8')
    sf.write(W/'dialogue.wav',out,R,subtype='PCM_24')
    return out
if __name__=='__main__': voices()
