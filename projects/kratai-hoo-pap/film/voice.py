"""Free review tracks only. Never contacts a paid voice service."""
import asyncio,json,os
from pathlib import Path
import edge_tts
from gtts import gTTS

lines=json.load(open('../timeline.json'))['lines']
scratch=Path('.work/scratch')
guide=Path('.work/guide')
def ready(path):
    return path.exists() and path.stat().st_size>1500
async def main():
    scratch.mkdir(exist_ok=True,parents=True)
    guide.mkdir(exist_ok=True,parents=True)
    for l in sorted(lines,key=lambda l:l['who']!='it'):
        it=l['who']=='it'
        path=scratch/(l['id']+'.mp3')
        if ready(path): continue
        if not it and all(ready(guide/(k['id']+'.mp3')) for k in lines if k['who']!='it'): break
        voice='th-TH-NiwatNeural' if it else 'th-TH-PremwadeeNeural'
        try:
            tmp=path.with_suffix('.tmp')
            await edge_tts.Communicate(l['text'].replace('…',' '),voice,
                pitch='+0Hz' if it else '+22Hz',rate='+0%' if it else '+9%').save(str(tmp))
            if ready(tmp):tmp.replace(path)
        except Exception as error:
            print(l['id'],type(error).__name__)
            if not it:break
    if not ready(scratch/'D01.mp3'): raise RuntimeError('Niwat unavailable. Retry or supply VOICE_DIR.')
    if any(not ready(scratch/(l['id']+'.mp3')) for l in lines):
        print('Premwadee set incomplete. Keeping the same Thai guide voice on all female cues.')
        for l in lines:
            path=guide/(l['id']+'.mp3')
            if l['who']=='it' or ready(path):continue
            gTTS('กระต่าย พยักหน้า แล้วชี้ให้หนูเป่าเทียน' if l['id']=='N07' else l['text'].replace('…',','),lang='th').save(str(path))
asyncio.run(main())
