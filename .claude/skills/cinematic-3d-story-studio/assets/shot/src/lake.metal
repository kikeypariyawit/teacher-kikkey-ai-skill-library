#include <metal_stdlib>
using namespace metal;
constexpr sampler wrap(address::repeat,filter::linear,mip_filter::linear);
constexpr sampler edge(address::clamp_to_edge,filter::linear,mip_filter::linear);
struct Frame{float4 eye,R,U,F,light,env,mood,params,moon;};
struct Vert{packed_float3 p,n,c,tex;float m;};
struct V{float4 pos[[position]];float3 p,n,c,tex;float m;};
struct Quad{float4 pos[[position]];float2 uv;};
vertex Quad screen(uint id[[vertex_id]]){
 float2 uv=float2((id<<1)&2,id&2);return {float4(2*uv.x-1,1-2*uv.y,.999999,1),uv};}
float sat(float x){return saturate(x);}
float lin(float a,float b,float x){return sat((x-a)/(b-a));}
float hash(float2 p){float3 h=fract(p.xyx*float3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float noise(texture2d<float>n,float2 p){return n.sample(wrap,p/512.,level(0)).r;}
float fb(texture2d<float>n,float2 p){float a=noise(n,p);p=p*2.14+93.;a+=.54*noise(n,p);p=p*2.11+17.;a+=.28*noise(n,p);p=p*2.18+7.;a+=.15*noise(n,p);return a*.507;}
float3 ray(constant Frame &f,float2 uv){return normalize(f.F.xyz+(uv.x*2-1)*f.R.xyz+(1-2*uv.y)*f.U.xyz);}
float3 sunCoord(float3 p,float3 sun){
 float3 right=normalize(cross(float3(0,1,0),sun)),up=cross(sun,right);
 float3 v=p-float3(0,1,-8);
 return float3(dot(v,right)/18.,dot(v,up)/12.,.5-dot(v,sun)/85.);
}
vertex float4 shadowVertex(uint id[[vertex_id]],const device Vert*a[[buffer(0)]],constant Frame&f[[buffer(1)]]){
 Vert v=a[id];float3 p=v.p;
 if(v.m==5.)p.x+=.027*sin(3.12*f.env.x+p.x+p.z*1.13)*v.tex.y;
 return float4(sunCoord(p,f.moon.xyz),1);
}
float visibility(depth2d<float> sm,float3 p,float3 N,float3 sun){
 constexpr sampler shadowFilter(address::clamp_to_edge,filter::linear,compare_func::less_equal);
 float3 q=sunCoord(p+N*.011,sun);
 float inside=1.-smoothstep(.83,.992,max(abs(q.x),abs(q.y)));
 if(inside<=0.||q.z>=1.||q.z<0.)return 1.;
 float2 uv=q.xy*float2(.5,-.5)+.5;
 float2 dl=float2(.77,.32)/2048.,dr=float2(-dl.y,dl.x);float z=q.z-.00011;
 float a=sm.sample_compare(shadowFilter,uv+dl,z)+sm.sample_compare(shadowFilter,uv+dr,z)+sm.sample_compare(shadowFilter,uv-dl,z)+sm.sample_compare(shadowFilter,uv-dr,z);
 return mix(1.,a*.25,inside);
}
float3 mist(constant Frame&f,float h){
 float day=f.mood.x,dawn=step(111.,f.env.x);
 float3 sky=mix(float3(.073,.203,.325),mix(float3(.679,.568,.46),float3(.586,.67,.72),dawn),day);
 return mix(sky,mix(float3(.023,.067,.165),float3(.19,.413,.609),day),sat(h*1.4))*(1.+f.mood.z*1.53);
}
float3 skycolor(float3 d,constant Frame &f,texture2d<float> n){
 float day=f.mood.x,t=f.env.x,dawn=step(111.,t);
 float v=max(0.,d.y),ds=length(d-f.moon.xyz),g=exp(-ds*5.);
 float3 horizon=mist(f,0.)*(1.+.38*day);
 float3 zenith=mix(float3(.004,.008,.04),mix(float3(.036,.162,.342),float3(.017,.218,.453),dawn),day);
 float3 col=mix(horizon,zenith,1-exp(-v*5.13));
 float3 shine=mix(float3(.53,.817,1.),float3(1.,.63,.285),day);
 col+=shine*(.64*g+1.21*exp(-ds*22.));
 float r=f.moon.w,disk=1.-smoothstep(r-.0008,r+.0008,ds);
 float2 sp=d.xy*238./(.24+abs(d.z));
 col+=pow(sat(1-3.25*length(fract(sp)-.5)),2.)*step(.942,hash(floor(sp)))*1.18*(1.-day)*lin(.08,.39,v);
 float2 q=d.xz*float2(4.1,3.05)/(v+.155)+float2(.07*t,2.);
 float shape=fb(n,q),fine=fb(n,q*3.8+shape*.46);
 float a=shape+.26*(fine-.5)+f.mood.y*.31;
 float cloud=smoothstep(.47,.714,a)*smoothstep(.01,.172,v);
 float edgeLight=(1.-smoothstep(.49,.66,a))*(.13+.82*g)*smoothstep(.37,.544,a);
 float3 clouds=mix(float3(.014,.032,.085),mix(float3(.408,.263,.277),float3(.447,.482,.597),dawn),day);
 clouds=clouds*(1.33-.62*shape)+shine*(.37*g+edgeLight+.055*fine);
 col=mix(col,clouds,cloud*.92);
 col+=shine*edgeLight*.25;
 col+=disk*(.66+noise(n,d.xy*167.)*.38)*(1.-.85*cloud)*mix(float3(1.27,1.6,1.83),float3(6.1,3.72,1.82),day);
 return col+float3(.54,.64,.72)*f.mood.z;
}
fragment half4 sky(Quad i[[stage_in]],constant Frame&f[[buffer(0)]],texture2d<float>n[[texture(0)]]){
 float3 d=ray(f,i.uv);d.y*=f.env.y;
 return half4(half3(skycolor(d,f,n)),1);
}
vertex V shape(uint id[[vertex_id]],const device Vert*a[[buffer(0)]],constant Frame&f[[buffer(1)]]){
 Vert v=a[id];float3 p=float3(v.p);float m=v.m;
 if(m==5.)p.x+=.027*sin(3.12*f.env.x+p.x+p.z*1.13)*v.tex.y;
 float3 d=p*float3(1,f.env.y,1)-f.eye.xyz;
 float z=dot(d,f.F.xyz);
 return {float4(dot(d,f.R.xyz)/dot(f.R.xyz,f.R.xyz),dot(d,f.U.xyz)/dot(f.U.xyz,f.U.xyz),z*1.00017-.041,z),p,float3(v.n),float3(v.c),float3(v.tex),m};
}
fragment half4 solid(V i[[stage_in]],depth2d<float> sm[[texture(3)]],constant Frame&f[[buffer(0)]],texture2d<float>n[[texture(0)]]){
 if(i.p.y<-.015)discard_fragment();
 float3 p=i.p;float3 N=normalize(i.n);float3 view=f.eye.xyz*float3(1,f.env.y,1)-p;float d=length(view);view/=d;
 bool inside=dot(N,view)<0; if(inside)N=-N;
 int m=int(i.m+.5);float day=f.mood.x,time=f.env.x;
 float3 sun=f.moon.xyz;
 float3 L=f.light.xyz-p;float r2=dot(L,L);L=normalize(L);
 float3 col=i.c;
 float dawn=step(111.,time),paint=0.,wet=0.;
 if(m>=10&&m<=13){
  float x=i.tex.x,h=i.tex.y;
  float bend=noise(n,float2(x*1.4,h*6.4));
  float2 st=float2(x*3.1,h*73.+2.4*bend+.7*sin(x*7.1+h*12.));
  float fiber=noise(n,st),lineFine=noise(n,st*3.64+fiber*.91);
  float patina=fb(n,float2(x*3.,h*12.));
  float grain=.61+.38*fiber+.13*lineFine+.11*bend+.108*patina;
  float aa=clamp(fwidth(h),.0009,.04);
  col=mix(col,float3(.8,.581,.25),1.-smoothstep(.011,.011+aa,abs(h-.839)));
  col*=grain;
  float joint=abs(fract(h*6.+.5)-.5)/6.;
  col*=.59+.41*smoothstep(.001,.006+aa*.49,joint);
  col+=float3(.041,.024,.011)*smoothstep(.938,.994,fract(h*6.));
  if(!inside && m!=10 && x>1.6 && x<2.66){
   float ink=0.;
   for(int j=0;j<3;j++){
    if(m==12 && j==2)break;
    float l=x-(1.892+.181*float(j));
    float u=l-.246*(h-.50);
    float rad=.038+.003*cos(6.1*h+j)+.004*sin(18.*h+j)+.004*(fiber-.5);
    float brush=noise(n,float2(u*360.,h*8.));
    float tail=.508+.014*sin(j*4.)-.043*brush;
    float top=.908+.029*brush+.01*sin(5.*j+u*42.);
    float dx=clamp(fwidth(x)*.69,.00075,.028);
    float streak=(1.-smoothstep(rad-dx,rad+dx,abs(u+.0048*(brush-.5))))*smoothstep(tail-aa,tail+aa,h)*(1.-smoothstep(top-aa,top+aa,h));
    if(m==12){
     float run=smoothstep(114.83,119.53,time);
     float low=j==0?.424-.054*run:.451-.035*run;
     float path=l+.004+.053*(.5-h)+.0018*sin(h*32.+j*3.);
     float width=.0055+.008*smoothstep(.443,.50,h);
     float drip=(1.-smoothstep(width-dx,width+dx,abs(path)))*smoothstep(low-aa,low+aa,h)*(1.-smoothstep(.51,.55,h));
     float drop=length(float2(path,(h-low)*.55));
     drip=max(drip,1.-smoothstep(.009-dx,.009+dx,drop));
     streak=max(streak,drip);
     wet+=.89*(1.-smoothstep(.0,.004,length(float2(path-.003,(h-low)*.55-.003))));
    }
    ink=max(ink,streak*(.84+.16*brush));
   }
   paint=ink*(m==12?1.:.59+.36*lineFine);
   col=mix(col,(m==12?float3(1.,.948,.797):float3(.835,.708,.463))*(.84+.16*grain)*(.76+.24*smoothstep(.0,.004+aa*.44,joint)),paint);
   wet+=m==12?paint*(.064+.035*lineFine):0.;
  }
 }
 if(m==1 || m==2){
  float2 tc=i.tex.xy;
  float grain=noise(n,float2(tc.x*4,tc.y*96)+.9*noise(n,tc*2.3));
  col*=.51+.48*grain+.19*noise(n,tc*64.)+.18*noise(n,tc*4.)+.14*noise(n,p.xy*float2(4,104.));
  col*=.84+.31*noise(n,p.xz*float2(1.3,6.7)+p.y*11.);
  if(m==2)col*=.57+.55*smoothstep(.045,.35,fract(tc.y*8.));
 }else if(m==3||m==7){
  float2 tc=(p.xy+p.z*float2(.52,.41));
  col*=.57+.74*noise(n,tc*3.)+.22*noise(n,tc*41.);
 }
 float sunVis=visibility(sm,p,N,sun);
 if(m==20)col*=.71+.32*noise(n,float2(p.x*2.,p.y*96.+p.z*13.))+.17*noise(n,float2(p.x*3.,p.y*180.));
 if(m==17)col*=.89+.19*noise(n,p.xy*230.);
 float3 key=mix(float3(.344,.684,1.066),mix(float3(1.49,.865,.448),float3(1.49,1.014,.622),dawn),day)+f.mood.z*2.6;
 float direct=sat(dot(N,sun)*.93+.104)*sunVis;
 float hemi=.5+.5*N.y;
 float3 A=mix(float3(.15,.273,.461),mix(float3(.518,.462,.459),float3(.537,.57,.635),dawn),day)*(.51+.64*hemi)*(.83+.17*sunVis);
 float3 light=float3(1.0,.431,.105)*f.light.w/(r2+.19);
 float3 spec=normalize(L+view);
 float specStr=m==7?.72:m>=10?.18:m==1||m==2?.135:.036;
 float rim=pow(1.-sat(dot(N,view)),3.5);
 float3 lit=col*(A+key*(direct*.85)+light*(.107+sat(dot(N,L))*.9));
 lit+=light*(specStr*pow(sat(dot(N,spec)),34.)+.12*rim*sat(dot(L,N)));
 lit+=key*(rim*.19*direct+pow(sat(dot(normalize(view+sun),N)),62.)*specStr*sunVis);
 if(m==4)lit=col;
 if(m==7){
  float3 v=reflect(-view,N);
  float edgeBand=pow(sat(.5+.5*sin(v.x*8.+v.y*4.)),5.);
  lit+=col*float3(.24,.29,.359)*(.37+.46*hemi+.65*edgeBand)*(1.-.54*day);
  lit+=float3(.09,.144,.198)*(1.-day)*pow(sat(.5+v.y*.5),12.);
 }
 if(m==18||m==17){
  float soft=sat(dot(N,normalize(float3(-.36,.81,.36))));
  lit+=col*float3(.27,.291,.397)*(.25+.75*soft)*(1.-day*.789);
  if(m==18)lit+=pow(sat(dot(N,normalize(view+float3(-.48,.74,.33)))),23.)*float3(.048,.029,.022);
 }
 if((time>=76.&&time<80.3)||(time>=93.&&time<103.25)){
  if(m==21||m==17||m==18){
   float encounter=sat(dot(N,L)*.75+.25);
   float gold=pow(sat(1.-abs(dot(view,N))),2.)*encounter;
   if(m==21){
    lit=lit*.46+float3(.046,.024,.011)*encounter*encounter+float3(.155,.085,.033)*gold;
   }else{
    float3 mixlight=float3(.91,.842,.745);
    lit=lit*mixlight + col*float3(.09,.028,.011)*encounter + float3(.16,.097,.046)*gold;
    if(m==17)lit*=float3(.97,.80,.75);
   }
  }
 }
 if(m==22){
  float woodShade=noise(n,p.xz*float2(3.,52.)+p.y*2.);
  lit*=.87+.25*woodShade;
  lit+=float3(.044,.073,.101)*(.22+.78*hemi)*(.59+.57*woodShade);
  lit+=float3(.174,.247,.324)*pow(sat(dot(normalize(view+sun),N)),29.);
 }
 if(m==19)lit+=col*float3(.11,.204,.32)*(1.-day);

 if(m==14)lit=col*float3(.63,.69,.87)*(.55+day*.47);
 if(m==15){
 float edgeRock=fb(n,p.xz*1.19+p.y*.115);
 float stria=fb(n,float2(3.*p.x+1.3*p.z,p.y*.29)+edgeRock*.92);
 lit*=(.29+.61*edgeRock+.41*stria);
 lit+=float3(.042,.073,.068)*day*(.2+.8*stria)*smoothstep(.5,.7,edgeRock);

 }
 if(m==16)lit*=.58+.62*fb(n,p.xy*7.34+p.z*1.65);
 if(m>=10&&m<=13){
  lit+=wet*float3(.98,1.,1.08);
  lit+=paint*float3(.098,.087,.071)*dawn*sat(.3+.65*noise(n,i.tex.xy*float2(170.,11.)));
  lit+=float3(.056,.085,.103)*pow(sat(1.-N.y),3.)*(.59+day*.4)*rim;
 }
 float low=exp(-max(0.,p.y)*.64);
 float haze=f.env.z*(.46+1.46*low);
 haze*=1.+(.99*fb(n,p.xz*.18+float2(.14*time,p.y*.68))-.49)*(1.-smoothstep(.44,4.92,p.y));
 if(m==14||m==15)haze*=1.48;
 float fog=1-exp(-d*haze);
 float3 fogCol=mist(f,(p.y-f.eye.y)/max(d,1.));
 fogCol+=float3(1.,.49,.207)*exp(-length(view+sun)*5.)*day*.64;
 lit*=.56+.44*lin(.01,.28,p.y);
 lit=mix(lit,fogCol,fog);
 return half4(half3(lit),1);
}
fragment half4 water(Quad i[[stage_in]],depth2d<float> sm[[texture(3)]],constant Frame&f[[buffer(0)]],texture2d<float>n[[texture(0)]],texture2d<half>refl[[texture(1)]]){
 float3 d=ray(f,i.uv);if(d.y>=-.0004)discard_fragment();
 float dist=-f.eye.y/d.y;float3 p=f.eye.xyz+d*dist;
 float t=f.env.x;float2 x=p.xz;
 float2 u=x*float2(1.6,5.8);
 float a=noise(n,u+float2(-.48*t,1.32*t));
 float b=noise(n,u*2.13+float2(.56*t,-2.36*t));
 float e=noise(n,x*float2(.85,1.15)+t*.46);
 float z=noise(n,u*5.3+float2(.8*t,4.3*t));
 float flat=(1-lin(12.,150.,dist))*(1+f.mood.y*.73);
 float ripple=(a-.5+.53*(b-.5)+.32*(z-.5)+.54*(e-.5))*flat;
 float r=length(x-f.params.xy);
 ripple+=.38*sin(r*21.-t*8.4)*exp(-abs(r-1.3)*1.23);
 float foam=0.;
 if(f.mood.y>0.){
  float2 local=x-float2(.23,-2.38);
  local=float2(dot(local,float2(.976,-.218)),dot(local,float2(.218,.976)));
  float hull=length(local*float2(.224,1.));
  float fringe=abs(hull-.60+.056*sin(4.1*t+local.x*2.)+.09*(b-.5));
  foam=(1.-smoothstep(.012,.19,fringe))*smoothstep(.32,.79,z*.5+b*.31+a*.2);
  ripple+=.034*sin(42.*hull-t*10.)*exp(-.85*fringe);
 }
 float2 uv=i.uv+float2((b-.5)*.0085*flat,ripple*.026)*(1.+f.mood.y);
 float3 orig=float3(refl.sample(edge,uv).rgb);
 float fres=.248+.697*pow(sat(1.+d.y),2.65);
 float3 col=mix(float3(.006,.022,.039)+f.mood.x*float3(.008,.072,.082),orig,fres);
 float3 N=normalize(float3((b-.5)*.16*flat,1.,ripple*.314));
 float3 V=reflect(d,N);
 float sunDot=sat(dot(V,f.moon.xyz));
 float vis=visibility(sm,p,float3(0,1,0),f.moon.xyz);
 col+=mix(float3(.38,.76,1.),float3(1.,.645,.264),f.mood.x)*(pow(sunDot,732.)*1.76+.128*pow(sunDot,85.))*vis;
 col*=.964+.036*vis;
 col+=foam*float3(.077,.153,.192)*(1.+f.mood.z);
 float3 ll=f.light.xyz-p;
 col+=float3(1,.42,.083)*(pow(sat(dot(V,normalize(ll))),95.)*3.+.049)/(dot(ll,ll)+.16)*f.light.w;
 col+=.085*pow(sat(1.7*(ripple-.25)),3.)*float3(.48,.68,.76);
 col=mix(col,mist(f,0.)*.75,lin(45.,222.,dist));
 return half4(half3(col),1);
}
float3 grade(float3 a){return saturate((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14));}
fragment half4 finish(Quad i[[stage_in]],constant Frame&f[[buffer(0)]],texture2d<float>n[[texture(0)]],texture2d<half>pic[[texture(1)]],depth2d<float>dz[[texture(2)]]){
 float2 uv=i.uv;float t=f.env.x;
 float3 col=float3(pic.sample(edge,uv).rgb);
 float dep=dz.read(uint2(i.pos.xy));
 if(dep<.999991){
 float z=.041/(1.00017-dep);
 float ao=0.;float2 size=float2(pic.get_width(),pic.get_height());
 for(int j=0;j<12;j++){
 float a=float(j)*2.4;float2 offset=float2(cos(a),sin(a));
 float scale=(.002+.023*float(j+1)/12.)*min(1.,4./z);
 float smp=dz.read(uint2(clamp(i.pos.xy+offset*scale*size.x,float2(0.),size-1.)));
 float dd=z-.041/(1.00017-smp);
 ao+=smoothstep(.001*z,.007*z,dd)*(1.-smoothstep(.025*z,.145*z,dd));
 }
 col*=1.-.024*ao;
 }
 if((t>=76.&&t<80.3)||(t>=93.&&t<103.25)){
 float z=.041/max(.00001,1.00017-dep);
 float nearBlur=t<81.?1.-smoothstep(2.25,4.06,z):0.;
 float distant=smoothstep(t<81.?6.:3.8,t<81.?14.:8.,z);
 float lod=nearBlur*2.9+distant*2.56;
 if(lod>.04){
 float3 soft=float3(pic.sample(edge,uv,level(lod)).rgb);
 col=mix(col,soft,saturate(.83*distant+.88*nearBlur));
 }
 }
 if(t>=13.5&&t<19.5){
  float z=.041/max(.00001,1.00017-dep);
  float falloff=smoothstep(4.25,12.5,z);
  if(falloff>.015)col=mix(col,float3(pic.sample(edge,uv,level(2.42*falloff)).rgb),falloff*.83);
 }
 float3 blur=float3(pic.sample(edge,uv,level(3)).rgb)*.39+float3(pic.sample(edge,uv,level(5)).rgb)*.35+float3(pic.sample(edge,uv,level(6)).rgb)*.26;
 col+=max(blur-.36,0.)*.205;
 float2 center=(uv-.5)*float2(1.65,1);
 float3 lamp=f.light.xyz-f.eye.xyz;float depth=dot(f.F.xyz,lamp);
 float2 delt=float2(dot(lamp,f.R.xyz)/dot(f.R.xyz,f.R.xyz),-dot(lamp,f.U.xyz)/dot(f.U.xyz,f.U.xyz))/depth*.5+.5;
 float2 off=(uv-delt)*float2(1.777,1);
 if(depth>0 && all(delt>0.) && all(delt<1.)){
 float k=length(off)*clamp(depth*.38,1.,4.);
 float occ=sat(float(pic.sample(edge,delt,level(2)).r)*1.13-.18);
 if(t>=76.&&t<80.3)occ*=smoothstep(0.,.13,min(min(delt.x,1.-delt.x),min(delt.y,1.-delt.y)));
 col+=float3(1,.324,.045)*occ*(.52*exp(-k*9.)+.11*exp(-abs(off.x)*10.-abs(off.y)*200.)+.055*exp(-k*2.))*f.light.w;
 }
 // Tiny drifting pollen catches a grazing shaft of light
 if(f.mood.y==0. && (f.mood.x>.2 || (t>51. && t<111.))){
 float2 uv1=(uv-.5)*float2(1.78,1.);
 for(int j=0;j<2;j++){
 float2 a=uv1*(9.+j*4.)+float2(.13*t,.16*t)+float2(f.F.x,-f.F.y)*(8.+j*2.);
 float r=hash(floor(a));float2 k=fract(a)-.5+.265*cos(float2(23.,14.)*r+t*.74);
 float u=1.-smoothstep(.0,.044-j*.014,length(k));col+=float3(.99,.73,.29)*u*u*step(.90,r)*(.24+.19*sin(r*12.+t))*(.52+.28*f.mood.x);
 }}
 float rain=f.mood.y; if(rain>0.){
 for(int j=0;j<2;j++){
 float2 a=uv*float2(178.-j*93.,8.-j*4.);
 a.x+=a.y*2.89;a.y-=t*(9.+3.*j);a.y+=hash(float2(floor(a.x),float(j)))*10.;
 float b=hash(floor(a));float2 k=fract(a)-.5;
 float r=1.-smoothstep(0.,.115,abs(k.x+.25*sin(b*40.)));
 col+=float3(.39,.58,.75)*r*max(.0,1.-abs(k.y)*3.5)*rain*.21*step(.5,b);
 }}
 float vignette=1.-.265*dot(center,center);
 col=pow(grade(max(0.,col-.005)*vignette*f.env.w),float3(.48));
 col=1.041*col-.029+float3(.003,.006,.012);
 col+=(hash(i.pos.xy+fract(t*31.)*543.)-.5)*.008;
 col*=f.mood.w;
 return half4(half3(col),1);
}
