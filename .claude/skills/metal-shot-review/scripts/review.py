import argparse,hashlib,json,math,subprocess as sp,sys
from pathlib import Path
parser=argparse.ArgumentParser()
commands=parser.add_subparsers(dest='cmd',required=True)
p=commands.add_parser('preview')
p.add_argument('renderer',type=Path);p.add_argument('out',type=Path)
p.add_argument('frames',nargs='+',type=int);p.add_argument('--columns',type=int,default=4);p.add_argument('--width',type=int,default=800);p.add_argument('--cell',type=int,default=400)
v=commands.add_parser('verify');v.add_argument('output');v.add_argument('reference')
args=parser.parse_args()
if args.cmd=='preview':
 w=args.width;h=w*9//16;c=args.columns;n=len(args.frames)
 if w%16 or min(w,c,args.cell)<1 or min(args.frames)<0:parser.error('Invalid frame or dimensions')
 frames=sp.check_output([str(args.renderer.resolve()),str(w),'0',str(n),'0',*map(str,args.frames)])
 if len(frames)!=4*w*h*n:sys.exit('Expected a complete set of RGBA frames')
 args.out.parent.mkdir(exist_ok=True,parents=True)
 sp.run(['ffmpeg','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s',f'{w}x{h}','-i','-','-vf',f'scale={args.cell}:-1,tile={c}x{math.ceil(n/c)}','-frames:v','1','-y',str(args.out)],input=frames,check=True)
else:
 def inspect(f):
  p=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,duration,avg_frame_rate:packet=pts_time','-of','json',f]))
  ts=sorted(float(a['pts_time']) for a in p['packets']); info=p['streams'][0]
  h=sp.check_output(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-']).decode().strip()
  print(f,len(ts),info,h[:20])
  return ts,info,h
 a,b=inspect(args.output),inspect(args.reference)
 if a[:2]!=b[:2]:sys.exit('Different timing or video format')
 if a[2]!=b[2]:sys.exit('Audio packets differ')
 print('Matching video presentation times, dimensions and audio payload')
