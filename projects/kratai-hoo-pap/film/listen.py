import subprocess,numpy as np
from faster_whisper import WhisperModel
import sys,os
from pathlib import Path
model=WhisperModel('turbo',device='cpu',compute_type='int8',cpu_threads=4,local_files_only=True)
for name in sys.argv[1:]:
 print(name,flush=True)
 a=np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",name,"-vn","-ar","16000","-ac","1","-f","f32le","-"]),np.float32)
 for s in model.transcribe(a,language='th',beam_size=5,condition_on_previous_text=False,vad_filter=True,vad_parameters={'min_silence_duration_ms':550})[0]:
  print(round(s.start,2),round(s.end,2),s.text,flush=True)
