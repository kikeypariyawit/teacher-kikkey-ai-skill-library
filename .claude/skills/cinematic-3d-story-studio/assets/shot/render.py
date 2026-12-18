"""Render the dialogue rig on a Mac. Times in cues.csv and any audio start at shot zero."""
import argparse, csv, math, shutil, subprocess as sp, tempfile
from pathlib import Path

def make_cues(source):
    with source.open(encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f))
    if not rows:
        raise ValueError('Missing cues')
    out=['struct Cue {float a,b,rise,decay,open,round,teeth,spread;};','static constexpr Cue cues[]={']
    last=0.
    for row in rows:
        fields=[float(row[k]) for k in 'start end rise decay open round teeth spread'.split()]
        a,b,r,d,*shapes=fields
        if not (all(map(math.isfinite, fields)) and row['syllable'].strip() and last<=a<b<=111/24
                and 0<r and 0<d and r+d<=b-a+1e-7 and all(0<=x<=1 for x in shapes)):
            raise ValueError('Check cue timing and shape: '+str(row))
        last=b
        out.append('{'+','.join('%.7ff'%x for x in fields)+'},')
    return '\n'.join(out+['};',''])

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('output',type=Path)
    ap.add_argument('--width',type=int,choices=[640,960,1280,1920,2560],default=960)
    ap.add_argument('--audio',type=Path,help='Optional pre-aligned audio at shot zero, padded or trimmed to 4.625 s')
    ap.add_argument('--cues',type=Path,default=Path(__file__).parent/'cues.csv')
    args=ap.parse_args()
    out=args.output.resolve()
    if out.suffix.lower()!='.mp4' or out.exists() or not out.parent.is_dir():
        ap.error('Choose a new .mp4 in an existing output directory')
    if args.audio and not args.audio.is_file():
        ap.error('Audio file missing')
    header=make_cues(args.cues)
    w=args.width
    with tempfile.TemporaryDirectory() as wd:
        tmp=Path(wd)
        shutil.copytree(Path(__file__).resolve().parent/'src',tmp/'src')
        (tmp/'src/cues.h').write_text(header)
        sp.run(['clang++','-O3','-std=c++20','-ffast-math','-Wno-c++11-narrowing','-fobjc-arc',
                '-framework','Foundation','-framework','Metal','src/main.mm','-o','rig'],cwd=tmp,check=True)
        cmd=['ffmpeg','-nostdin','-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{w*9//16}',
             '-r','24','-i','pipe:0']
        if args.audio:
            cmd+=['-i',str(args.audio.resolve()),'-map','0:v:0','-map','1:a:0','-af','apad,atrim=duration=4.625','-ar','48000','-c:a','aac','-b:a','192k']
        cmd+=['-vf','scale=out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709',
              '-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-crf','16','-preset','veryfast',
              '-movflags','+faststart',str(tmp/'test.mp4')]
        with sp.Popen(['./rig',str(w),'0','111'],cwd=tmp,stdout=sp.PIPE) as proc:
            try:
                sp.run(cmd,stdin=proc.stdout,check=True)
            finally:
                proc.stdout.close()
            if proc.wait():
                raise RuntimeError('Metal render failed')
        frames=sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',str(tmp/'test.mp4')])
        if int(frames)!=111:
            raise RuntimeError('Incomplete render')
        with out.open('xb') as dst,(tmp/'test.mp4').open('rb') as src:
            shutil.copyfileobj(src,dst)
        print(f'{out} • {w}x{w*9//16} • 111 frames • 24fps')
if __name__=='__main__':
    main()
