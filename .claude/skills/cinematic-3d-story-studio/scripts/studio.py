#!/usr/bin/env python3
"""Offline project starter, shot-plan validation and video checks. Never submits a job."""
import argparse, csv, json, math, re, shutil, subprocess as sp
from fractions import Fraction
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
COLS='id first_frame end_exclusive purpose start_pose action end_pose camera light sound speaker dialogue'.split()

def create(a):
    root=a.directory
    if a.frames<=0: raise ValueError('Use a positive frame count')
    root.mkdir(parents=True,exist_ok=False)
    for folder in ['audio','render','review','src']:
        (root/folder).mkdir()
    (root/'brief.md').write_text('# '+a.title+'\n\n'+
        f'24 fps • 16:9 • {a.frames} เฟรม • {a.frames/24:.3f} วินาที\n\n'+
        '## สิ่งที่คนดูจะสงสัย\n\n## หลักฐานที่ปูไว้และคำตอบ\n\n## ตัวละครและสิ่งที่เปลี่ยนระหว่างเรื่อง\n\n## เสียงที่เล่าแทนคำพูด\n\n## บทพากย์และบทสนทนา\n\n## งบและขอบเขตที่อนุมัติในงานนี้\n\n## สมมติฐานที่จะทดสอบหลังเผยแพร่\n',encoding='utf-8')
    with (root/'shots.csv').open('x',encoding='utf-8-sig',newline='') as f:
        csv.writer(f).writerow(COLS)
    (root/'audio'/'costs.csv').write_text('asset,provider,account_label,model,takes,estimate,unit,approved_limit,actual,local_file\n',encoding='utf-8')
    if a.rig:
        shutil.copytree(BASE/'assets/shot',root/'rig',ignore=shutil.ignore_patterns('__pycache__','.DS_Store'))
    print(root.resolve())

def plan(a):
    with a.csv.open(encoding='utf-8-sig',newline='') as f:
        reader=csv.DictReader(f)
        if not set(COLS)<=set(reader.fieldnames or []): raise ValueError('Need columns '+','.join(COLS))
        rows=list(reader)
    ids=set()
    next_frame=0
    for row in rows:
        if None in row or not all((row[k] or '').strip() for k in COLS[:-2]):
            raise ValueError('Missing shot information or misplaced comma at '+str(row.get('id')))
        n=row['id'].strip()
        start,end=int(row['first_frame']),int(row['end_exclusive'])
        if n in ids or start!=next_frame or end<=start: raise ValueError(f'{n} duplicate ID, overlap, gap or nonpositive shot, expected start {next_frame}')
        if row['dialogue'] and not row['speaker']: raise ValueError('Missing speaker or VO label for '+n)
        next_frame=end
        ids.add(n)
    if not rows or next_frame!=a.frames: raise ValueError(f'Planned {next_frame}, expected {a.frames}')
    print(f'{len(rows)} shots • {next_frame} frames • {next_frame/24:.3f}s')

def check(a):
    f=str(a.video.resolve(strict=True))
    data=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))
    stream=lambda t: [s for s in data['streams'] if s['codec_type']==t]
    v=stream('video')[0]
    au=stream('audio')
    n=a.frames
    times=sorted(float(p) for p in sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',f],text=True).splitlines())
    if not n>0 or len(times)!=n or Fraction(v['avg_frame_rate'])!=24 or any(abs(i/24-t)>.001 for i,t in enumerate(times)):
        raise ValueError(f'Expected {n} regular frames at 24 fps, found {len(times)} at '+v['avg_frame_rate'])
    if (v['width'],v['height'])!=(a.width,a.width*9//16): raise ValueError('Unexpected dimensions')
    if not au and not a.allow_silent: raise ValueError('Missing sound')
    if au and (abs(float(au[0]['duration'])-n/24)>1/24 or abs(float(au[0].get('start_time',0)))>1/24):
        raise ValueError('Audio timeline differs by more than one frame')
    out=dict(frames=n,seconds=n/24,width=v['width'],height=v['height'],fps=24,color=v.get('color_space'),video=v['codec_name'],subtitles=len(stream('subtitle')))
    cmd=['ffmpeg','-nostdin','-v','info','-xerror','-i',f,'-map','0:v:0']
    if au:
        cmd+=['-map','0:a:0','-af','ebur128=peak=true:framelog=verbose']
        out.update(audio=au[0]['codec_name'],sample_rate=au[0]['sample_rate'],channels=au[0]['channels'])
    proc=sp.run(cmd+['-f','null','-'],stderr=sp.PIPE,text=True)
    if proc.returncode: raise ValueError(proc.stderr[-550:])
    if au:
        summary=proc.stderr.split('Summary:')[-1]
        for key,tag in [('LUFS','I'),('dBTP','Peak')]:
            match=re.search(r'\b'+tag+r':\s*([-+\d.]+|-inf)\s',summary)
            if not match or not math.isfinite(float(match[1])): raise ValueError('Unmeasurable audio '+key)
            out[key]=float(match[1])
        if out['LUFS']<=-69.9 or out['dBTP']>=0: raise ValueError('Check for silence or clipping '+str(out))
    if a.srt:
        sub=sp.check_output(['ffmpeg','-nostdin','-v','error','-i',f,'-map','0:s:0','-f','srt','-'],text=True)
        if sub.strip()!=a.srt.read_text(encoding='utf-8-sig').strip(): raise ValueError('Subtitle text or timing mismatch')
        out['matching_subtitle_cues']=sub.count('-->')
    print(json.dumps(out,indent=2))
    
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    sub=parser.add_subparsers(dest='verb',required=True)
    for name,fn in [('new',create),('plan',plan),('check',check)]:
        p=sub.add_parser(name)
        p.set_defaults(fn=fn)
        p.add_argument('--frames',type=int,default=2880)
        if name=='new':
            p.add_argument('directory',type=Path)
            p.add_argument('--title',default='หนังสั้นเรื่องใหม่')
            p.add_argument('--rig',action='store_true')
        elif name=='plan': p.add_argument('csv',type=Path)
        else:
            p.add_argument('video',type=Path)
            p.add_argument('--width',type=int,default=1920)
            p.add_argument('--srt',type=Path)
            p.add_argument('--allow-silent',action='store_true')
    a=parser.parse_args()
    try: a.fn(a)
    except (ValueError,KeyError,IndexError,TypeError,OSError,sp.CalledProcessError) as e: parser.error(str(e))
if __name__=='__main__': main()
