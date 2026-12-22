import numpy as np,subprocess as sp,sys,json
from PIL import Image,ImageDraw
from pathlib import Path
W=Path('.work')
filename=sys.argv[1] if len(sys.argv)>1 else 'kratai-hoo-pap.mp4'
checks=[0,1.6,8,12.2,17.8,25,30,34,41.2,47,49.2,53.2,55.1,57.5,61.5]
def get(t):return round(t*30)
strips=[(1,2),(7,9.2),(9.8,11.6),(29,34),(40.6,43.4),(50.4,58.8)]
def grid(name,ids,n,w):
    h=round(w*16/9)
    img=Image.new('RGB',(w*n,((len(ids)+n-1)//n)*(h+17)))
    d=ImageDraw.Draw(img)
    for i,k in enumerate(ids):
        x=i%n*w;y=i//n*(h+17)
        img.paste(frames[k].resize((w,h)),(x,y))
        d.text((x+6,y+h),f'{k/30:.2f}',fill='white')
    img.save(W/(name+'.jpg'),quality=94)
ids={get(t) for t in checks}|set(range(0,1890,30))|set(range(1872,1890))
for a,b in strips:ids.update(range(get(a),get(b)+1,6))
frames={};flash=[];lum=[]
cmd=['ffmpeg','-v','error','-i',filename,'-vf','scale=270:480:flags=area','-pix_fmt','rgb24','-f','rawvideo','-']
with sp.Popen(cmd,stdout=sp.PIPE) as p:
    for k in range(1890):
        raw=p.stdout.read(270*480*3);assert len(raw)==270*480*3,k
        img=Image.frombytes('RGB',(270,480),raw)
        if k in ids:frames[k]=img
        lum.append(np.asarray(img.convert('L')).mean())
        if 1530<=k<1740:
            rgb=np.asarray(img,dtype=np.int16)
            if (rgb[60:,:,0]-rgb[60:,:,1]>16).sum()>1500:flash.append(k)
    assert not p.stdout.read()
    assert p.wait()==0
err=[np.abs(np.asarray(frames[k],dtype=float)-np.asarray(frames[0])).mean() for k in range(1872,1890)]
print('loop mean error 0–255',max(err),'red frames',len(flash),len(flash)/30,'s',flush=True)
print('pulses',[(p[0]/30,(p[-1]+1)/30) for p in np.split(flash,np.where(np.diff(flash)>1)[0]+1) if len(p)])
print('unexpected dark', [k for k,l in enumerate(lum) if l<2 and not 1530<=k<1760][:50])
grid('mobile',list(map(get,checks)),5,270)
grid('all',list(range(0,1890,30)),9,150)
for a,b in strips:grid('strip'+str(int(a)),list(range(get(a),get(b)+1,6)),7 if a==29 else 8 if a>39 else 6,144 if a>39 else 168)
