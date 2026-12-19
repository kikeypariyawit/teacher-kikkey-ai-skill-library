import * as T from "three";
import {rabbit} from "./silhouettes.js";
const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
function brush(c){
  const fill=(s,d)=>{c.fillStyle=s;c.fill(new Path2D(d))},rect=(s,...a)=>{c.fillStyle=s;c.fillRect(...a)},
  oval=(s,x,y,w,h,r=0)=>{c.fillStyle=s;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()},
  line=(s,w,d)=>{c.lineJoin=c.lineCap='round';c.strokeStyle=s;c.lineWidth=w;c.stroke(new Path2D(d))},
  fade=(x,y,a,b,...cs)=>{let f=c.createLinearGradient(x,y,a,b);cs.forEach((s,i)=>f.addColorStop(i/(cs.length-1),s));return f};
  return {fill,rect,oval,line,fade};
}
function wood(cv,rnd,w,h,n,horizontal){
  return cv(horizontal?h:w,horizontal?w:h,c=>{
    if(horizontal)c.transform(0,1,1,0,0,0)
    const {rect,oval,line,fade}=brush(c);
    rect('#211c1e',0,0,w,h)
    for(let x=0;x<w;x+=n){
      const v=Math.round(116+34*rnd());
      rect('rgb('+v+','+(v-9)+','+(v-20)+')',x,0,n-1,h)
      rect('#3e30286a',x,0,2,h);rect('#f6dba66b',x+2,0,1,h)
      for(let i=0;i<14;i++){
        let y=rnd()*h,a=x+Math.floor(2+rnd()*(n-4)),len=5+55*rnd()
        rect(i%3?'#150d111c':'#ebdcb51a',a,y,1+Math.floor(3*rnd()),len)
      }
      const y=rnd()*h,a=x+n*(.28+.45*rnd());
      for(let i=-4;i<=4;i+=2)line('#372c2866',.6,'M'+(a+i)+' '+(y-32)+'q0 19 '+i+' 29t'+(-i)+' 36')
      oval('#3a2b256b',a,y,2,5,.1);oval('#22171877',a,y,1,3)
      for(let j=0;j<n*5;j++)rect(rnd()<.5?'#fff3d314':'#06030a25',Math.floor(x+n*rnd()),Math.floor(h*rnd()),1,1+rnd()*3)
      for(let y of [13,Math.floor(h*.56),h-12])for(let dx of [4,n-5]){
        rect('#d8b888',x+dx,y+1,1,1);rect('#352a2b',x+dx,y,1,1)
      }
    }
    rect(fade(0,0,0,h,'#100b164f','#08071400','#19121809','#120e1b25','#100c17b0'),0,0,w,h)
  })
}
function memorial(c,insert=false){
 const {fill,rect,oval,line,fade}=brush(c)
 rect('#241a17',0,0,146,184)
 for(let i of [2,6,9,12]){c.lineWidth=i==9?3:1;c.strokeStyle=i==9?'#32251c':'#bc9560';c.strokeRect(i,i,146-2*i,184-2*i)}
 c.save();c.beginPath();c.rect(14,14,118,156);c.clip()
 rect(fade(23,14,119,150,'#858584','#e6e4df','#838383'),14,14,118,156)
 fill('#252527','M5 179L10 136 Q12 121 45 114L76 115 Q108 121 117 149L129 178Z')
 fill('#aaa9a6','M46 91L46 116L60 133L76 115L75 90Z')
 fill('#575655','M46 93L46 105L62 115L75 103L75 95Z')
 fill('#e5e4de','M45 108L60 131L76 109L84 117L68 141L60 132L51 140L37 115Z')
 for(let x of [34,85])oval('#999996',x,75,5,9)
 fill(fade(34,74,85,74,'#696967','#bebebc','#d4d3cf','#9a9a99'),'M34 54Q42 30 78 42L86 55L83 85L75 99L66 107L56 107L44 99L35 84Z')
 fill('#1b1c1e','M34 76Q21 36 43 31L37 27L52 28Q83 18 85 39Q95 44 85 76L82 58L77 46Q59 55 45 51L50 48L38 55Z')
 line('#555556',1,'M35 46Q44 29 67 32M78 40L85 49')
 for(let x of [48,72]){
   oval('#817f7e',x,70,8,4);oval('#302e2e',x,70,6,2);rect('#e4e1dd',x+2,69,1,1)
   line('#2a2928',2,'M'+(x-7)+' 64q4 -2 13 0')
 }
 fill('#8f8d8a','M59 70L55 85L64 85L60 82Z');line('#534e4d',1.3,'M53 93L61 94L68 92')
 if(insert){
   rect(fade(69,95,138,95,'#241f2000','#3430319e','#191417ce'),65,26,70,139)
   c.translate(100,149);c.scale(436,-436)
 }else{c.translate(105,151);c.scale(396,-396)}
 c.fillStyle='#4e4e4d';rabbit(c,{fold:1,armTo:[.026,-.15]})
 c.translate(.004,.004);c.fillStyle='#dfdeda';rabbit(c,{fold:1,armTo:[.026,-.15]})
 for(let i=0;i<3;i++)line('#898785',.002,'M-.002 '+(.021+i*.011)+'q.02 -.005 .038 .001')
 c.restore()
 rect(fade(15,15,80,146,'#a2d4df25','#ffffff00','#1d12111a'),14,14,118,156)
}
export function makeSet({cv,tex,rnd,scene,add}){
 const lam=o=>new T.MeshLambertMaterial(o),box=(x,y,z,w,h,d,o)=>add(new T.BoxGeometry(w,h,d),lam(o),x,y,z),
 plane=(x,y,z,w,h,o)=>add(new T.PlaneGeometry(w,h),lam(o),x,y,z),
 cyl=(x,y,z,a,b,h,col)=>add(new T.CylinderGeometry(a,b,h,24),lam({color:col}),x,y,z)
 const walltex=tex(wood(cv,rnd,440,470,26,false)),floorTex=tex(wood(cv,rnd,455,440,19,true));
 // Light through the shutters breaks up the dark wall.
 const woodCtx=walltex.image.getContext("2d"),bb=brush(woodCtx)
 woodCtx.save();woodCtx.globalCompositeOperation='screen'
 for(let i=0;i<7;i++){
   woodCtx.save();woodCtx.translate(3,50+i*22);woodCtx.rotate(.31)
   bb.rect(bb.fade(0,0,254,0,'#68c7df9c','#51a6ca4b','#132a3d00'),0,0,250,11)
   woodCtx.restore()
 }
 woodCtx.restore()
 const room=plane(0,2.35,0,4.4,4.7,{map:walltex})
 plane(0,0,2.27,4.4,4.55,{map:floorTex,color:0x99958d}).rotation.x=-Math.PI/2
 const beam={color:0x483a34},rail={color:0x6e5440};
 for(const s of [-1,1]){
  plane(2.2*s,2.35,2.2,4.4,4.7,{map:walltex}).rotation.y=-s*Math.PI/2
  box(1.54*s,2,.05,.14,4,.12,beam);box(1.54*s-.064*s,2,.11,.014,4,.01,rail)
 }
 for(let y of [.08,3.26,3.48])box(0,y,.027,4.4,.14,.05,beam)
 for(let y of [.15,3.19,3.54])box(0,y,.05,4.4,.017,.06,rail)
 // Thai timber transom, carved angled battens
 for(let i=-14;i<=14;i++){
   box(i*.108,3.37,.07,.025,.25,.025,rail).rotation.z=.68
   box(i*.108,3.37,.07,.025,.25,.025,beam).rotation.z=-.68
 }
 const vent=plane(0,3.37,.002,3.08,.18,{color:0x223845,emissive:0x254b58})
 const desk={map:tex(wood(cv,rnd,96,152,24,true)),color:0xb89677}
 box(.15,.266,2.2,.86,.055,.60,desk);box(.15,.22,2.2,.80,.055,.54,beam)
 box(.15,.249,2.2,.865,.008,.604,rail)
 for(let x of [-.22,.52])for(let z of [1.97,2.43]){
   box(x,.12,z,.053,.24,.053,beam);box(x,.17,z,.064,.025,.064,rail);box(x,.03,z,.065,.06,.065,beam)
 }
 const shade=(x,y,z,w,h)=>{
   let t=tex(cv(128,128,c=>{let f=c.createRadialGradient(64,64,0,64,64,64);f.addColorStop(0,'#06020aff');f.addColorStop(.54,'#06020aa8');f.addColorStop(1,'#06020a00');c.fillStyle=f;c.fillRect(0,0,128,128)}),false);
   const m=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),x,y,z);m.rotation.x=-Math.PI/2;return m
 }
 const under=shade(-.62,.009,1.65,1.4,.9);shade(.15,.005,2.18,1.5,1.1);shade(.14,.295,2.19,.34,.34)
 cyl(.15,.31,2.2,.094,.062,.026,0x433e3c);cyl(.15,.324,2.2,.096,.09,.008,0x948063)
 cyl(.15,.329,2.2,.083,.082,.004,0x52514b)
 const wax=cyl(.15,.402,2.2,.024,.028,.15,0xcdbfa1)
 wax.material.emissive.set('#ff8e3b')
 for(let j=0;j<13;j++){
   let h=.006+.045*rnd();cyl(.15+.024*sin(j*2),.475-h/2,2.2+.024*cos(j*2),.005,.003,h,0xe6d8be)
 }
 cyl(.15,.483,2.2,.002,.002,.02,0x291716)
 box(-1.12,1.62,.135,.79,.04,.27,beam);box(-1.12,1.64,.25,.8,.015,.035,rail)
 for(let x of [-1.4,-.84])box(x,1.54,.1,.035,.2,.04,beam).rotation.x=.8
 const portrait=plane(-1.12,1.916,.10,.42,.54,{map:tex(cv(146,184,memorial))})
 const normalPic=portrait.material.map,insertPic=tex(cv(146,184,c=>memorial(c,true)))
 const flowers=cv(155,190,c=>{
  const {oval,rect,line}=brush(c)
  for(let k=0;k<=46;k++){
    let a=Math.PI*k/46,x=77+63*cos(a),y=55+94*sin(a)
    if(k===23)for(let q of [-1,1])for(let i=0;i<6;i++)oval(i>3?'#be3c24':'#ecd7af',x+q*(5+i),y+i*6,4+i*.46,5)
    let col=k%12<3?['#851d12','#da5721','#b22c0d']:['#a2723c','#f9d487','#ffe8c7']
    oval('#301e1a',x,y+4,7,7)
    for(let j=0;j<14;j++)oval(col[j%3],x+4*cos(j*1.7),y+4*sin(j*1.7)+rnd()*2,1+rnd()*2,1+rnd()*2,j)
  }
 })
 plane(-1.12,1.894,.135,.495,.565,{map:tex(flowers),alphaTest:.4})
 cyl(-.838,1.69,.15,.036,.024,.09,0x75433a);cyl(-.838,1.73,.15,.037,.037,.009,0xcda163)
 for(let i=0;i<3;i++)cyl(-.85+i*.012,1.8,.15,.002,.002,.18,0x975337).rotation.z=(1-i)*.07
 const key=new T.PointLight('#b6e8e4',0,1.9);key.position.set(-.86,1.92,.85);scene.add(key)
 return {wax,room:{under,vent,key,normalPic,insertPic},portrait}
}
function child(c,state,raise,bird,guard,breath){
 const {fill,rect,oval,line,fade}=brush(c)
 const back=['play','back'].includes(state),ink='#0b0a14',dress='#ded4b9',mid='#998e85',shadow='#575464',skin='#e8a576',glint='#ffd798'
 const cloth=fade(26,81,91,102,shadow,'#b4aea4',dress,'#fff1cf')
 const hair='M34 40Q34 11 56 9Q75 5 85 22Q94 35 89 56L93 105L88 100L89 112L83 108L82 114L76 110L69 111L47 109L32 114L35 106L29 111Q34 85 34 40'
 if(!back)fill(ink,hair)
 oval(shadow,60,132,40,10)
 fill(cloth,'M42 76Q59 70 78 76L96 131Q84 140 57 137L26 134L32 105Z')
 fill(shadow,'M39 94L43 114L38 135L42 136L51 110L51 137L59 138L55 100Z')
 fill(mid,'M69 99L73 136L77 135L73 110L82 134L86 132Z')
 line('#7b4238',1.5,'M27 131Q59 137 96 129')
 if(!back){
  fill('#ad715d','M54 62L54 77L62 84L69 76L69 61Z')
  fill('#efe1be','M51 71L61 82L55 90L44 78ZM69 71L61 82L68 89L75 76Z')
  line('#996454',1.3,'M45 78L55 89L61 82L67 89L75 76M61 82L61 130')
  for(let y=92;y<121;y+=10)oval('#7f5040',64,y,1.2,1.3)
 }
 for(let q of [-1,1]){
   c.save();c.translate(60,0);c.scale(q,1);
   let u=back?(q>0?raise:bird):guard*(q>0?.48:0)
   let ex=27+7*u,ey=103-29*u,hx=back?23+21*u:27+28*u,hy=back?124-68*u:120-51*u
   let d='M16 82L'+ex+' '+ey+'L'+hx+' '+hy
   line('#403d46',15,d);line(mid,13,d);line(dress,9,d)
   line('#895245',2,'M'+(hx-6)+' '+(hy+6*u-6*(1-u))+'l11 1')
   oval(skin,hx,hy,5,6);if(!back&&u>.15)for(let i=0;i<4;i++)line(i===0?glint:skin,1.9,"M"+(hx+1)+" "+(hy-3+2*i)+"l"+(8-i)+" -3")
   if(u>.15&&back){
    for(let j=0;j<4;j++)line(j<2?skin:glint,2.1,'M'+(hx-3+2*j)+' '+hy+'l'+((j-1)*u*2)+' '+(-u*(back?(j<=1?11:5):10-j)))
   }
   c.restore()
 }
 c.translate(0,breath)
 if(!back){c.save();c.clip(new Path2D("M0 0H120V125H84L80 67L72 70L47 70L44 122H0Z"))}
 fill(ink,hair)
 fill('#171925','M35 38Q40 4 67 10Q39 17 39 68L33 102Z')
 line('#5b7479',1.4,'M33 67Q31 25 45 17Q54 8 66 10')
 line('#b57d54',1.3,'M76 14Q92 24 89 62L92 99')
 for(let i=0;i<11;i++){
   let x=34+i*5.5
   line(i%2?'#1c1b25':'#131320',1.4,'M'+(60+(x-60)*.35)+' 14Q'+x+' 23 '+x+' 58L'+(x+2*sin(i))+' '+(102+6*cos(i)))
   line(i<6?'#2e3742':'#372931',1.8,'M'+(x+1)+' '+(32+2*sin(i))+'l1 '+(2+cos(i)))
 }
 if(!back)c.restore()
 if(back){
   for(let i=0;i<8;i++)line('#080811',1,'M'+(38+i*6)+' 85l-2 '+(24+i%3*3))
   return
 }
 const cheek=fade(50,38,64,72,'#4b2f35','#a16a55','#eeb081','#ffd19b')
 fill(cheek,'M42 33Q60 25 83 35L81 56Q78 66 65 71L60 71Q48 67 44 57Z')
 fill('#98584d','M43 39L49 43L47 59L52 64L44 59Z')
 fill('#191621','M40 47L43 24Q57 15 76 23L84 36L82 54L78 39L74 42L72 31L71 42L65 41L63 35L63 43L56 42L55 35L53 42L49 42L48 36L45 45Z')
 fill(ink,'M38 40Q47 16 66 19L78 25L80 39L76 35L75 40L71 37L66 41L64 30L62 41L58 41L55 30L54 41L50 40L49 31L44 45L44 86L40 74Z')
 line('#30252b',1.2,'M83 40L81 72L78 80M46 40L47 66L45 83')
 for(let q of [-1,1]){
   let x=63+q*9
   line('#452831',1,'M'+(x-4)+' 46q3 -1 7 0')
   if(state==='blow'||state==='soft'){
     line('#21141a',1.65,'M'+(x-4)+' 51q3 2 7 0')
   }else{
     oval('#503033',x,51,4.9,2.8)
     oval('#21151c',x,51,4.3,2.2)
     oval('#080810',x+(state==='fear'?1:0),51,2.6,3)
     rect('#ffdeb0',x+1,51,1.1,1.2)
     line('#753f38',.9,'M'+(x-3)+' 55l6 0')
   }
 }
 rect('#aa6050',63,57,2,1);rect(glint,65,56,1,1)
 if(state==='blow')oval('#54292b',64,63,1.8,1.9)
 else line('#57292d',state==='fear'?2:1,'M61 63L66 63')
 rect('#ffd4a7',61,65,4,1)
 for(let i=0;i<4;i++)rect('#6b403a',39+i,36+i,2,2)
}
function apparition(c,near){
 const {fill,oval,line,fade}=brush(c)
 c.save()
 if(near){c.translate(135,194);c.rotate(-.31);c.scale(2.55,2.55)}
 else {c.translate(107,84);c.rotate(-.36)}
 let edge=near?'#f04a23':'#8e1f12',base='#100207'
 fill(fade(-77,90,45,112,edge,'#571011','#23060a',base),'M-14 42L-23 46L-42 51L-55 67L-67 164L-76 202L-75 224L-68 222L-56 202L-40 112L-32 95L-44 262L68 265L47 102L83 205L98 198L61 62L28 44L17 40Z')
 fill('#1d0306','M-17 40L17 40L26 55L3 114L-22 54Z')
 line(edge,1.6,'M-45 55L-20 45L-29 65L-21 66L-25 72L3 114L30 62L23 62L29 46')
 for(let i=0;i<4;i++)line('#460709',.8,'M'+(-40+i*4)+' 77l-9 77')
 fill('#3d0708','M-8 24L8 25L10 54L2 69L-9 51Z')
 fill(fade(-34,-72,45,-35,'#5d1010','#1b0307','#120407'),'M-34 -18L-29 -68Q-24 -74 -3 -69Q26 -72 30 -65L35 -19Z')
 line('#691010',1,'M-31 -45Q-3 -40 32 -44')
 oval(fade(0,-31,0,-9,'#0c0205','#460609',edge),0,-22,61,12)
 oval('#0a0103',0,-26,62,9)
 const face=fade(-4,-22,-7,40,'#080204','#220307',near?'#54090a':'#1d0206',near?'#ff7843':'#3a0709')
 fill(face,'M-22 -20Q-27 9 -14 30Q-8 40 0 41Q15 39 19 21Q25 4 21 -19Q1 -24 -22 -20Z')
 line(near?edge:'#4c0b0c',1,'M-23 -2Q-22 26 -8 37')
 c.restore()
 if(!near){
   for(let i=0;i<5;i++)line('#8c160e',1.8,'M'+(116+i*2)+' 294l'+(i-3)+' 13l'+(i-3)+' 12')
 }else{
  for(let j=0;j<5;j++){
    const x=22+j*51,y=[339,310,298,319,359][j]
    const d='M'+(x-53)+' 500L'+(x-14)+' '+(y+79)+'L'+x+' '+(y+25)+'l-2 -25'
    line('#070106',24,d);line(fade(x,y,x,y+168,'#db3b1a','#6e100e','#150207'),18,d)
    line('#ff6833',1.4,'M'+(x-10)+' '+(y+3)+'l1 21l-12 48')
    line('#460505',2,'M'+(x-7)+' '+(y+29)+'l10 1')
  }
 }
}
export function makeCast({cv,tex,add}){
 const sprite=(w,h,map)=>{const m=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.49,side:T.DoubleSide}),0,0,0);m.geometry.translate(0,h/2,0);return m}
 const bank=new Map()
 const girl=sprite(.94,1.09,tex(cv(120,140,()=>{})))
 function poseGirl(state,t,em,L){
   t=Math.floor(t*10+1e-5)/10
   if(t>=22.5&&t<26.6)state='stare'
   if(t>=42&&t<43)state='stare'
   const params=[state,1-smooth((t-8.4)/.6),smooth((t-5.3)/.3)*(1-smooth((t-8.4)/.6)),smooth((t-46)/.7),Math.round(.72*sin(t*3)-2*smooth((t-26.9)/.6)*(1-smooth((t-32.6)/.3)))]
   const key=params.join('/')
   if(!bank.has(key))bank.set(key,tex(cv(120,140,c=>child(c,...params))))
   girl.material.map=bank.get(key)
   if(t>=51&&t<58)girl.material.color.setRGB(.92*em,.033*em,.016*em)
   else girl.material.color.setRGB(.44*L+.08,.32*L+.065,.25*L+.09)
 }
 const body=sprite(1.88,2.13,tex(cv(264,305,c=>apparition(c,false))))
 const close=sprite(1,16/9,tex(cv(270,480,c=>apparition(c,true))))
 close.geometry.translate(0,-8/9,0);close.renderOrder=50;close.material.depthTest=false
 const palms=sprite(.52,.36,tex(cv(208,144,c=>{
   const {fill,oval,line,fade}=brush(c)
   for(let q of [-1,1]){
    c.save();c.translate(104,0);c.scale(q,1)
    let skin=fade(23,60,105,95,'#fff4b4','#f3a55c','#914a35','#493037','#1d1724')
    for(let i=3;i>=0;i--){
      let x=[44,37,39,48][i],y=[33,50,66,81][i],d='M109 95L71 '+(y+16)+'L'+(x+12)+' '+(y+8)+'L'+x+' '+y
      line('#1f1018',18,d);line(skin,15,d);line('#b76541',1.3,'M'+(x+12)+' '+(y+5)+'l-4 7');line('#e18a4c',1,'M'+(x+15)+' '+(y+7)+'l-4 6')
      oval('#ffd18c',x+1,y-1,5,3,.48)
      line('#ffcb80',1.5,'M'+(x-4)+' '+(y-5)+'l12 4')
    }
    fill(skin,'M114 44L78 65L54 92Q37 112 67 129L119 144Z')
    line('#391817',19,'M79 119Q37 112 34 92');line(skin,16,'M79 119Q37 112 34 92')
    c.restore()
   }
 })))
 palms.geometry.translate(0,-.18,0)
 return {girl,poseGirl,body,close,palms}
}
const lens=new T.Vector3()
export function finish({g,scene,camera,renderer,t,id,TL,light,dark,lit,L,em,p3,ember,tip,cl,amb,tube,tubeOn,glow,el,wax,room,portrait,jx,lv}){
  let w=g.canvas.width,h=g.canvas.height
  const flash=Math.exp(-(((t-10.04)/.075)**2))+.45*Math.exp(-(((t-10.31)/.045)**2))
  cl.color.set('#ffdaa9');cl.intensity=id==="S09"?Math.max(4.2,L*6.9):L*5.15
  cl.position.y=.67;cl.decay=1.55
  amb.color.set(light?'#a2c4c2':'#70b1c3');amb.groundColor.set('#1c2838')
  amb.intensity=dark?0:light?.18+.94*tubeOn:.31+flash*.85
  tube.color.set('#b2d6c6')
  room.vent.material.emissiveIntensity=dark?0:light?tubeOn:1.2+flash
  portrait.material.map=id==='S04'?room.insertPic:room.normalPic
  room.key.intensity=dark||light?0:id==='S04'?(.84-.34*smooth((t-16)/1.9)):.28
  room.under.visible=!light;room.under.position.x=['S06','S07','S11'].includes(id)?-.15:id==='S05'?-.40:-.62
  el.distance=1.05;el.intensity=em*.39;el.position.set(.15,.515,2.23)
  wax.material.emissiveIntensity=lit?.17*L:0
  scene.background.set(dark?'#000000':'#060c12')
  tip.visible=false;glow.visible=false
  renderer.render(scene,camera)
  g.save();g.scale(w/1080,h/1920)
  g.drawImage(renderer.domElement,0,0,1080,1920)
  if(!dark){
   const wash=g.createLinearGradient(0,0,0,1920)
   wash.addColorStop(0,'#03152080');wash.addColorStop(.42,'#071e2400');wash.addColorStop(.77,'#020a1200');wash.addColorStop(1,'#08121a77')
   g.fillStyle=wash;g.fillRect(0,0,1080,1920)
  }
  const {fill,rect,fade,oval,line}=brush(g)
  function bloom(x,y,r,cs){
    let glow=g.createRadialGradient(x,y,0,x,y,r)
    cs.forEach((s,i)=>glow.addColorStop(i/(cs.length-1),s))
    rect(glow,x-r,y-r,2*r,2*r)
  }
  if(!dark){
    g.globalCompositeOperation='lighter'
    bloom(51,650,910,['#27455835','#1634401c','#16233100'])
    g.globalCompositeOperation='source-over'
    for(let j=0;j<88;j++){
      let x=540+589*sin(j*93.3)+27*sin(t*.51+j), y=((j*317+2050-t*(7+j%4))%2050)
      rect('rgba(224,204,164,'+(.07+.10*sin(j+t*1.2))+')',x,y,2+j%3,2+j%3)
    }
  }
  if(lit||dark&&!p3){
    lens.copy(ember.position);lens.y=.49;lens.project(camera)
    let x=(lens.x+1)*540,y=(1-lens.y)*960,scale=2568/lens.z/Math.max(.6,camera.position.z-2.2)
    g.save();g.translate(x,y);g.scale(scale/1000,scale/1000)
    g.globalCompositeOperation='lighter'
    if(lit){
      bloom(0,-25,238,['#ff95394e','#fc772925','#fe831412','#ff831600'])
      bloom(0,-27,80,['#ffd17bb0','#ff8f3466','#ff78241a','#ff581200'])
      const ht=78*(.55*lv+.45)*(.95+.09*sin(t*28))*(1-.5*smooth((t-50.8)/.19)),dx=id==="S10"?-6-36*smooth((t-50.14)/.84)+3*sin(t*17):jx*1100
      g.transform(1,0,-dx/ht,1,0,0)
      fill(fade(0,0,0,-ht,'#5c83e4','#fff8ad','#fe9b21'),'M0 0Q-29 -4 0 '+(-ht)+'Q26 -7 0 0')
      oval('#fff7d3',0,-20,10,18)
    }else{
      bloom(0,0,34+100*em,['#ff47198a','#ad19062d','#ff250000'])
      oval('#ff5a1a',0,0,4+em*4,5+em*4);oval('#ffce6f',0,0,2+em*2,2+em*2)
    }
    g.restore()
  }
  // Cool bounce and falling dust leave the central action sharp.
  if(!dark){
    g.globalCompositeOperation='lighter'
    bloom(206,510,630,['#29697b27','#173b4d16','#10253500'])
    g.globalCompositeOperation='source-over'
  }
  g.save();g.translate(540,id==='S09'?880:1030);g.scale(1,1.64)
  let v=g.createRadialGradient(0,0,120,0,0,758)
  v.addColorStop(0,'#02030b00');v.addColorStop(.45,'#01051122');v.addColorStop(.77,'#01040d90');v.addColorStop(1,'#01020aff')
  rect(v,-550,-680,1100,1350);g.restore()
  rect(fade(0,0,0,id==='S07'?300:620,'#030510de','#05091266','#05071500'),0,0,1080,id==='S07'?300:620)
  g.font='600 32px Trirong';g.fillStyle='#d7d9cd96';g.fillText('เรื่องแต่ง',46,139)
  g.textAlign='center';g.shadowColor='#020306';g.shadowBlur=12;g.shadowOffsetY=4
  const cover=location.search.includes('cover')
  const ln=TL.lines.find(l=>t>=l.t0-.08&&t<Math.min(l.t1+.23,l.id==='D01'?57.29:62.4))
  const br={N05:'นิ้วพ่อหัก กางไม่ได้…\nกระต่ายของพ่อเลยหูพับ',N07:'กระต่ายพยักหน้า…\nแล้วชี้ให้หนูเป่าเทียน',N11:'คืนไหนไฟดับ…\nทำกระต่ายให้หนูดูหน่อยนะ'}
  if(t<5||cover){
    g.font='84px Chonburi';g.fillStyle='#f7eee0'
    g.fillText(cover?'เล่นเงาคนเดียว':'เล่นเงาอยู่คนเดียว',540,343,938)
    if(t>=1.25||cover){
      g.fillStyle='#f4c594';g.fillText('แต่มีกระต่าย 2 ตัว',540,462,930)
    }
  }else if(ln){
    g.font='600 61px Trirong'
    const y=ln.id==='N08'?906:ln.id==='N07'?822:ln.id==='D01'?899:303
    g.fillStyle=ln.id==='D01'?'#bc4636':ln.id==='G01'?'#f2c49c':'#f6efdf'
    for(const [i,s] of (br[ln.id]||ln.text).split('\n').entries()){
      g.strokeStyle='#0704059c';g.lineWidth=5;g.strokeText(s,532,y+85*i,912);g.fillText(s,532,y+85*i,912)
    }
  }
  g.restore()
}
