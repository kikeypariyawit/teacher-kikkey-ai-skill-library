import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const {openDemo,closeServer}=await import(process.env.LIB+'/core/render/page.mjs')
const {shots,dur,fps}=JSON.parse(fs.readFileSync('../timeline.json'))
const [,,width,selection]=process.argv,w=+width||1080,h=w*16/9
const folder='.work/v'+w
fs.mkdirSync(folder,{recursive:true})
const wanted=shots.filter(s=>!selection||selection.split(',').includes(s.id))
async function worker(){
 const {page,browser}=await openDemo(process.cwd(),{w,h})
 const start=Date.now()
 let n=0
 for(let shot;shot=wanted.shift();){
  const out=folder+'/'+shot.id+'.mp4'
  const ff=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-threads','3','-preset','veryfast','-crf','15','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709',out],{stdio:['pipe','inherit','inherit']})
  const done=once(ff,'close')
  for(let f=Math.round(shot.t0*fps);f<Math.round(shot.t1*fps);f++){
   const data=await page.evaluate(t=>{
    window.render(t)
    if(window.__glLost)throw Error('WebGL context lost')
    return document.querySelector('canvas').toDataURL("image/jpeg",.975).split(',')[1]
   },f/fps)
   if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
   if(++n%60===0)console.log(shot.id,f,Math.round((Date.now()-start)/n),'ms/frame')
  }
  ff.stdin.end()
  if((await done)[0])throw Error('encode failed')
  console.log(out)
 }
 await browser.close()
}
await Promise.all(Array.from({length:Number(process.env.JOBS||2)},worker))
closeServer()
fs.writeFileSync(folder+'/join.txt',shots.map(s=>'file '+s.id+'.mp4').join('\n'))
process.exit(0)
