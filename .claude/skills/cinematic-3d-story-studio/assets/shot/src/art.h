V mix(V a,V b,float v){return a+(b-a)*v;}
// Layered ridgelines and eroded limestone towers around the reservoir
void mountainRanges(){
 for(int j=0;j<3;j++){
 float d=35+j*25;
 auto pt=[&](int k){float a=k*.006f;float l=d*(1+.108*sin(9*a+3*j));
 float h=(.102+.055*cos(6*a+1.7*j)+.024*sin(17*a+3*j)+.01*sin(41*a+5*j)+.005*cos(131*a)+rg(-.004,.004))*(j*.42+.57);
 h*=1.-.36f*pulse(a,.192,.216);
 return V{l*sin(a),l*h,-l*cos(a)};};
 V p=pt(-525);for(int k=-524;k<=525;k++){V q=pt(k);
 quad(p,q,{q.x,-2,q.z},{p.x,-2,p.z},V{.016,.061,.078}*rg(.89,1.19),14);p=q;}
 }
 for(int j=0;j<24;j++){
 float a=j<6?(-.86f+.155f*j):(.47f+.304f*(j-6));
 if(j==5)continue;
 float dist=rg(41,64),r=rg(4.6,11.5),h=rg(7.5,16.4);
 if(j==2||j==7)h=18.4; if(j==4){h=11.7;r=6.85;a=-.293;}
 if(j==6){h=10.6;r=5.7;}
 Tr A=W.shift({dist*sin(a),0,-dist*cos(a)}).yaw(-a);
 const int N=41;V b[6][N];
 float radii[]={1.33f,1.08f,.86f,.75f,.52f,.16f},heights[]={-.14f,.18f,.45f,.79f,.95f,1.0f};
 for(int i=0;i<N;i++){
 float u=tau*i/N,k=rg(.89,1.07)+.105*sin(u*3.);float shoulder=.06*cos(4*u)+rg(-.036,.037);
 for(int v=0;v<6;v++){
 float elev=heights[v],mult=radii[v]*k*rg(.938,1.094);
 if(v>=3)elev+=.054f*sin(2*u+j)+.023f*cos(6*u-j);
 b[v][i]=A.at(circle(u)*(r*mult)+Y*(h*(elev+shoulder)) + X*(r*.19f*elev));}}
 for(int i=0;i<N;i++){int k=(i+1)%N;
 for(int v=1;v<6;v++){
 V stone=(v==5?V{.033,.104,.073}:V{.105,.162,.142})*rg(.42,1.35);
 quad(b[v-1][i],b[v][i],b[v][k],b[v-1][k],stone,15);
 }
 if((i+j)%3==0){
 V v=b[4][i];
 for(int m=0;m<6;m++){
 V ctr=mix(v,b[4][k],.16*m);float height=.29f+.153f*cos(i*j+6.3*m);
 V horizon=circle(i*2.4+m)*height;
 tri(ctr-horizon,ctr+Y*height*1.9f,ctr+horizon,V{.036,.092,.067},15);
 }}
 tri(b[5][i],b[5][k],A.at(Y*h+X*(.19*r)),V{.04,.116,.076},15);
 }}
}
void grove(Tr T,int count,float spread,float height){
 for(int i=0;i<count;i++){
 V p={rg(-spread,spread),0,rg(-spread,spread)*.45f};
 float h=rg(.43,1.07)*height;
 line(T,p,p+Y*h,h*.036,dark,3,5,h*.014);
 for(int j=0;j<3;j++){
 V c=V{.043,.152,.074}*rg(.54,1.31);
 V pos=p+Y*h*(1-.18*j)+circle(j*2.4f+i)*h*.245f;
 ball(T,pos,{h*.32f,h*.301f,h*.31f},c,16,6);
 for(int m=0;m<6;m++){
 V u=circle(m*2.41f+j)*h*.26f+Y*h*(.09f+.123f*sin(3.7f*m+i));
 ball(T,pos+u,V{.139,.156,.139}*h,c*(1.03+.37*sin(i*1.37f+m*1.81f)),16,4);}

 }}
}
void village(float t,bool past){
 for(float side:{-1.f,1.f})for(int i=0;i<5;i++){
 float a=side*(.57f+i*.53f+rg(-.055,.079)),dist=rg(24.1,32.1);
 Tr P=W.shift({dist*sin(a),0,-dist*cos(a)}).yaw(-a);
 ball(P,{0,-.812,-.56},{7.72,1.24,3.87},V{.056,.143,.084},16,14);
 grove(P.shift({0,.16,-2.12}),10,5.98,4.38);
 for(int j=-1;j<=1;j++){
 Tr B=P.shift({j*3.44f,.24f,rg(.44,2.06)}).yaw(rg(-.38,.32)).scale(rg(.68,1.15));
 for(float v:{-1.f,1.f}){
 for(float k:{-1.f,1.f}) line(B,{v,-.48f,k*.7f},{v,.58f,k*.7f},.064,dark,0,5);
 box(B.shift(Y*2.22f).roll(-v*.49f),{v*.776f,0,0},{1.61,.092,2.23},(i+j)%2?red*.34f:steel*.7f,2);
 }
 box(B,{0,.524,0},{2.77,.119,2.21},wood*.64f);
 box(B,{0,1.067,0},{2.28,1.04,1.55},wood*rg(.55,1.16),1);
 tri(B.at({-1.14,1.55,.764}),B.at({0,2.2,.764}),B.at({1.14,1.55,.764}),wood*.64,1);
 bool lit=rr()<.64&&t<111&&!past;
 for(int a=0;a<4;a++){
 box(B,{a*.226f-.348f,1.074,.785},{.174,.462,.025},lit?V{1.31,.415,.066}*rg(.61,1.24):dark,lit?4:0);}
 }
 }
}
void wingFlight(float t){
 float clk=t>=111?t-111:t>=9?t-9:t;
 for(int j=0;j<8;j++){
 float phase=clk*5.83f+1.42f*j;
 V p={-12.1f+clk*3.42f-j*1.04f,5.56f+.231f*j+.31f*sin(j*1.93f+clk),-21.f-j*.572f};
 if(t<9)p.x+=6.3;
 if(t>=111)p.x+=12.7;
 Tr A=W.shift(p).yaw(.53f);
 V c=t<9?V{.14,.26,.368}:V{.016,.032,.041};
 for(float k:{-1.f,1.f}){
 V root=A.at(O),el=A.at({.01,.082f+.099f*sin(phase),.155f*k}),tip=A.at({-.04,.044f+.235f*sin(phase-.52),.345f*k});
 quad(root+X*.051f,root-X*.109f,el-X*.07f,el+X*.015f,c);tri(el-X*.07f,el+X*.015f,tip,c);}
 }
}
void waterGarden(float t){
 for(int j=0;j<5;j++){
 float a=j%2?-1:1;V start={a*(j<2?5.89f:8.43f),.005f,j<2?3.54f:float(-j*2.8+4)};
 for(int i=0;i<28;i++){
 V p=start+V{rg(-1.32,1.32),rg(0,.012),rg(-.81,.81)};
 Tr P=W.shift(p).yaw(i*1.83f).roll(.066*sin(t*1.4+i));
 float r=rg(.066,.215);
 V c=V{.057,.174,.081}*rg(.58,1.5);
 for(int k=1;k<13;k++){
 V u=circle(tau*k/13)*r,v=circle(tau*(k+1)/13)*r;
 tri(P.at(O),P.at(u+Y*.018f),P.at(v+Y*.018f),c,16);}
 if(i%8==0){
 float h=rg(.17,.38);line(P,O,Y*h,.007,c);
 for(int k=0;k<10;k++){Tr B=P.shift(Y*h).yaw(.6283*k).pitch(k%2?.88:.52);
 ball(B,{0,.048,0},{.028,.072,.019},V{.97,.33,.42}*rg(.64,1.1),0,6);}
 }
 }
 for(int i=0;i<63;i++){
 V p=start+V{rg(-.78,.78),-.033f,rg(-.37,.37)};
 float h=rg(.13,.84);V lean=circle(i*1.9f)*h*.329f+X*(.037*sin(t*1.52+p.z*3.));
 V mid=p+Y*h*.69+lean*.37;
 V c=V{.086,.174,.052}*rg(.52,1.25);
 quad(p-X*.021,p+X*.021,mid+X*.012,mid-X*.012,c);
 tri(mid+X*.012,mid-X*.012,p+Y*h+lean,c);
 }}
}
void hills(float t,bool past){
 gen.seed(163);
 mountainRanges();
 village(t,past);
 for(int i=0;i<12;i++){
 float s=i%2?1:-1;
 palm(W.shift({s*rg(11.2,22),past?0.f:-3.62f,rg(-24,-11)}).yaw(rg(-3,3)),rg(5.8,10.5),rg(.73,1.12));}
 if(t<5.12||(t>=9&&t<13.5)||(t>=111&&t<114.8))wingFlight(t);
 if(!past)waterGarden(t);
 gen.seed(213);
 if(past){
 box(W,{-2,.11,-18},{19,.32,13.8},V{.133,.184,.078},3);
 for(float side:{-1.f,1.f}){
 grove(W.shift({-2.f+side*7.79f,.22f,-19.67f}),7,2.32,4.31);
 for(int j=0;j<65;j++){
 V p={-2+side*rg(1.31,9.19),.28f,rg(-11.52,-10.41)};
 ball(W,p,{.275f,.236f,.24f},V{.117,.293,.056}*rg(.38,1.23),16,6);
 if(j%2==0)ball(W,p+Y*.201,{.068,.072,.069},j%3?V{.95,.34,.013}:cream,0,6);}
 }
 for(int i=0;i<36;i++)box(W,{-2,.35,-11.15f+i*.227f},{1.64,.16,.22},wood*rg(.66,1.38),1);
 for(int i=0;i<8;i++)for(float k:{-1.f,1.f}){
 V p={-2+.84f*k,0,-11.06f+i*1.09f};line(W,p-Y,p+Y*.86,.073,wood*.65,1);
 for(int a=0;a<3;a++)line(W,p+Y*(.62+.038*a),p+Y*(.66+.038*a),.082,cream*.61);}
 }else{
 for(int i=0;i<21;i++){
 float k=i%2?-1:1;Tr A=W.shift({k*rg(9.86,17.3),-.31f,rg(-13,1)}).yaw(rg(-2,2)).roll(rg(-.49,.49));
 float h=rg(1,4);line(A,O,Y*h,.132,dark,3,8,.013);for(int j=0;j<4;j++){
 V b=Y*rg(.4,h*.77),c=b+circle(rg(-3,3))*.54+Y*.45;
 line(A,b,c,.058,dark,3,6,.023);line(A,c,c+Y*.37,.023,dark,3,6,.006);}
 }
 }
}
const V navy={.026,.069,.129},saffron={.93,.38,.028},skin={.74,.347,.176},ivory={.83,.85,.78},hair={.017,.012,.021};
V rail(float x,float s,float k=1){
 float q=x/3.1;float a=q*q;
 return {x*(.917f+.083f*k),-.31f+.71f*k+.28f*a+.159f*a*a*a,(.644f-.257f*(1-k))*(1-a*.749f-a*a*.245f)*s};
}
void boat(Tr T,int marks,bool old,float t,bool light){
 gen.seed(128);V c=old?wood*1.25:wood*.69;
 for(float s:{-1.f,1.f}){
 auto v=[&](float x,float k){return T.at(rail(x,s,k));};
 for(int i=-20;i<20;i++){
 float a=i*.155,b=a+.155;
 for(int j=0;j<6;j++){float k=j/6.f,l=k+1/6.f;
 V cc=(j==5?(old?red*.77f:navy*1.7f):c*(.83+.103*j));
 // Continuous coordinates on all six planks, including the tapered bow.
 auto normal=[&](float x,float y){
 return norm(cross(v(x+.006,y)-v(x-.006,y),v(x,y+.006)-v(x,y-.006)))*s;};
 auto vertex=[&](float x,float y){return vert{v(x,y),normal(x,y),cc,{x,y,float(j)},float(10+marks)};};
 vert v0=vertex(a,k),v1=vertex(b,k),v2=vertex(b,l),v3=vertex(a,l);
 g.insert(g.end(),{v0,v1,v2,v0,v2,v3});
 }
 rod(v(a,1),v(b+.002,1),.032,old?brass*.76f:wood*.85f,20,14);
 ball(T,rail(a,s),{.0324,.0323,.0324},old?brass*.74f:wood*.86f,20,8);
 
 if(i%3==0&&i!=15&&i!=12){
 rod(v(a,.015),v(a,1),.022,wood*.47f,1,8);
 for(float level:{.49f,.78f,.905f}){
 V u=rail(a,s,level)+Z*s*.021f;ball(T,u,{.008,.008,.005},brass*.65f,7,6);}}
 if(s>0)for(float level:{.015f,.484f})quad(v(a,level),v(b,level),T.at(rail(b,-s,level)),T.at(rail(a,-s,level)),c*(level>.3?.41f:.72f),1);
 if(s>0)rod(v(a,.484),T.at(rail(a,-s,.484)),.004,dark,0,4);
 }
 }
 for(float x:{-2.f,-.87f,.45f,1.47f}){
 if(!old&&x==.45f)continue;
 float y=.34f+.036f*x*x,span=rail(abs(x)+.18,1,.89).z;
 box(T,{x,y,0},{.408,.069,span*1.80f},c*1.17f,1);
 for(float side:{-1.f,1.f}){
 box(T,{x,(y+.035f)*.5f,span*.598f*side},{.21,y-.028f,.05},c*.72,1);
 for(float a:{-1.f,1.f})ball(T,{x+.138f*a,y+.034f,span*.624f*side},{.011,.005,.011},brass*.69f,7,6);
 }
 }
 for(float s:{-1.f,1.f}){
 Tr B=T.shift({s*3.05f,.71,0}).roll(-s*.43f);
 box(B,{0,.084,0},{.14,.6,.085},c*1.1,1);
 if(s<0||!old)continue;
 for(int j=0;j<8;j++)box(B,{0,.071f+.022f*j,0},{.17,.031,.131},j==3||j==4?brass:red*.8f);
 for(int j=0;j<3;j++){V p={0,.18,.068f+.013f*j};for(int n=1;n<10;n++){
 V q={-.042f*n+.022f*sin(n*.71+t*3+j),.18f-.065f*n+.011f*sin(n+t*5),.068f+.013f*j+.023f*n};quad(B.at(p),B.at(q),B.at(q+X*.04),B.at(p+X*.04),j==2?saffron:red);p=q;}}
 for(int j=0;j<=17;j++){float a=PI*j/17.f;ball(B,{.11f*cos(a),.11f-.31f*sin(a),.074},{.034,.034,.035},j%6<2?saffron:cream,0,6);}
 }
 if(t>=34.5f&&t<42.6f){
 // Keel and overlapping underside planks catch the intermittent light.
 auto chine=[&](float x,float u){
  V r=rail(x,u,0);
  float scale=1.f-x*x/9.61f;
  return T.at(r-Y*((1-u*u)*.114f*scale));
 };
 for(int i=-20;i<20;i++){
  float x=i*.155f,y=x+.155f;
  for(int j=-4;j<4;j++){
   float a=j*.25f,b=a+.25f;
   V tint=V{.205f,.101f,.057f}*(1+.113f*cosf(15.1f*j));
   quad(chine(x,a),chine(y,a),chine(y,b),chine(x,b),tint,22);
   rod(chine(x,a),chine(y,a),.006f,dark,22,5);
  }
  rod(chine(x,0),chine(y,0),.038f,wood,22,10);
 }
 }
 if(old&&light&&!(t>=76&&t<80.3)&&!(t>=93&&t<103.25)){
 Tr handle=T.shift({1.55,.472,0}).scale(1.18f);
 for(float k:{-1.f,1.f}){
  line(handle,{k*.057f,.323,0},{k*.105f,.335,0},.009,brass*.8,7,10);
  ball(handle,{k*.103f,.334f,0},{.014,.013,.012},brass*.86f,7,10);
 }}
 if(old){lamp(T.shift({1.55,.472,0}).scale(1.18f),light?1.05f+.06f*sin(t*16):.006f);}
 else {
 Tr B=T.shift({.83,.054,0});for(int i=0;i<12;i++)ring(B,.033*i,.243f+i*.005,.033*i+.029,.243f+i*.005,cream*(.26f+.05f*(i%3)),1);
 for(int k=0;k<30;k++)line(B,circle(k*.21f)*.246,Y*.39+circle(k*.21f)*.303,.0086,wood);
 for(int k=0;k<9;k++)ball(B,{rg(-.16,.16),rg(.34,.42),rg(-.17,.17)},{.127,.086,.074},steel*.73,3,8);
 for(int i=0;i<22;i++)for(int d:{-1,1}){
 V p={.32f+(i+1)*.036f,.13,-.12};for(int j=1;j<=9;j++){float u=j/9.f;
 V q={.32f+(i+1)*.036f+d*.14f*u,.13f+u*.24f+.18f*sin(PI*u),-.12f-.398f*u};line(T,p,q,.0029,steel*2.7f,0,4);p=q;}
 }}
}
float dotV(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
#include "reply.h"
void person(Tr T,int who,float t,float look,float reach,Tr hull=W){
 // seated local character facing forward +Z
 bool father=who==1,kid=who==2;V cloth=father?navy:kid?ivory:saffron;
 bool performing=who==3;
 bool talking=performing&&t>=98.61f; Phoneme lips=shapeOfVoice(t);
 Acting act=acting(t);
 float breathe=performing?.007*sin(t*2.34)-.008*act.swallow:.013*sin(t*2.61);
 Tr B=T.pitch(.09+.14*reach).roll(.017*sin(t*1.8));
 if(performing)B=T.pitch(act.bend).roll(t<85?.162f+.021f*act.lookDown:.055f+.035f*act.lookDown);
 V chest={0,.454f+breathe,0};
 ball(B,{0,.299,0},{.235,.337,.154},cloth,(father||kid)?0:17,22);
 ball(B,chest,{.262,.129,.143},cloth,(father||kid)?0:17,24);
 if(father||kid){
 V piping=father?V{.104,.16,.23}:V{.58,.64,.65};
 for(float h:{-1.f,1.f}){
 V a=B.at({.095f*h,.581,.115}),b=B.at({.101f*h,.471,.162}),e=B.at({0,.488,.172});
 tri(a,b,e,piping);line(B,{.095f*h,.581,.115},{.101f*h,.471,.162},.006,piping*1.37f);}
 for(int j=0;j<4;j++)ball(B,{0,.461f-j*.061f,.154},{.009,.009,.005},brass,7,8);
 box(B,{.119,.358,.128},{.081,.078,.017},cloth*.73f);
 }
 for(float k:{-1.f,1.f}){
 V knee={k*.169f,.002,.351},p={k*.119f,.032,0};
 line(T,p,knee,.119,navy,0,12,.094);ball(T,knee,{.094,.092,.095},navy);
 line(T,knee,knee+V{0,-.33,(!kid&&!father)?-.017f:.05f},.083,kid?skin:navy,0,10,.065);
 if(performing){
   V sh=B.at(chest+X*(.219*k));
   if(k<0){
    gestureArm(hull,{dotV(sh-hull.p,hull.x),dotV(sh-hull.p,hull.y),dotV(sh-hull.p,hull.z)},act,t,cloth);
    continue;
   }
   V el=T.at({.314f,.193f,.108f}),palm=T.at({.175f,.135f,.309f});
   ball(W,sh,{.096,.106,.095},cloth,17,16);
   rod(sh,el,.094,cloth,17,17,.077);ball(W,el,{.078,.081,.079},cloth,17,18);
   rod(el,palm,.077,cloth,17,18,.058);
   V dir=norm(palm-el);rod(palm-dir*.034,palm,.064,cloth*.74f,17,18,.059);
   ball(T,{.167,.13,.338},{.066,.044,.069},skin,18,18);
   for(int j=0;j<4;j++){
    V a={.121f+.028f*j,.13,.36},b=a+V{-.009,-.027,.06};
    line(T,a,b,.016,skin,18,10,.014);ball(T,b,{.014,.016,.016},skin,18,10);}
   continue;
 }
 V sh=chest+X*(.222*k),el={.316f*k,.208,.062f},hand=k<0?V{-.19f,.124,.319}:V{.164,.134,.291};
 if(father||kid){hand.y+=k<0?.085f:.061f;hand.z+=.015f;hand.x+=k<0?-.01f:.004f;}
 if(k>0){el=el+V{.042f,reach*.15f,0};hand=hand+V{.23f,.19f,.14f}*reach;}
 ball(B,sh,{.091,.105,.095},cloth);line(B,sh,el,.094,cloth,0,12,.076);ball(B,el,{.076,.084,.077},cloth);
 line(B,el,hand,.076,kid?skin:cloth,0,12,.054);
 Tr palm=B.shift(hand).roll(-k*.127f).pitch(.166f);
 ball(palm,{0,.0,.009},{.067,.044,.072},skin,18,16);
 V toward=norm(hand-el);
 if(!kid)line(B,hand-toward*.046f,hand-toward*.016f,.062f,cloth*.74f,0,14,.06);
 for(int j=0;j<4;j++){
  float u=(j-1.5f)*.03f;
  V a={u,.008,.04},b={u,-.011f,.092f-.007f*abs(j-1)},d=b+V{0,-.028,.009};
  line(palm,a,b,.017f,skin,18,11,.014f);ball(palm,b,{.015,.015,.015},skin,18,12);line(palm,b,d,.014f,skin,18,10,.012f);ball(palm,d,{.012,.012,.012},skin,18,10);
 }
 line(palm,{-k*.049f,.017,0},{-k*.074f,-.01,.05},.023,skin,18,14,.017);
 ball(palm,{-k*.074f,-.01,.05},{.017,.017,.017},skin,18,12);
 }
 line(B,{0,.46,0},{0,.707,0},.081,skin);
 if(!father&&!kid){ball(B,{0,.431,-.121},{.249,.167,.157},cloth*.71f);ball(B,{0,.45,-.157},{.226,.139,.136},cloth);
 for(float i:{-.22f,.22f})line(B,{i,.50,-.081},{i,.24,-.08},.014,cream);}
 if(!father&&!kid){
   for(float side:{-1.f,1.f}){
    V u={.108f*side,.55f,.095f},v={.088f*side,.467f,.157f};
    line(B,u,v,.024,cloth*.78f,17,14,.015);
    line(B,v,{side*.017f,.44,.154},.015,cloth*1.04,17,12,.011);
    V w={side*.091f+.013f*sin(t*2),.29f+.025f*side,.158f+.076f*act.bend};
    line(B,v,w,.0044,cream*.78,0,9);line(B,w,w-Y*.025,.006,brass,7,9);}
   line(B,{0,.43,.158},{0,.165,.147},.0057,cloth*.58f,17);
   box(B,{0,.386,.159},{.016,.034,.014},brass,7);
 }
 Tr H=B.shift({0,.734f+breathe,0}).yaw(look).pitch(.06+.11*reach+.026*sin(t*1.9));
 if(performing)H=B.shift({0,.73f+breathe,0}).yaw(act.turn).pitch(act.down+.015*sin(1.77*t)).roll(.043f*act.worry);
 ball(H,O,{.151,.19,.16},skin,18,26);
 if(talking)ball(H,{0,-.063f-.004698f*lips.open,.048},{.126f,.130f+.003645f*lips.open,.126f},skin,18,32);
 else ball(H,{0,-.063,.048},{.126,.13,.126},skin,18,26);
 ball(H,{0,-.049,.17},{.015,.012,.013},skin*(performing?.91f:.81f),performing?18:0,performing?16:10);
 float shut=1-.963f*(pulse(t,14.57,.078)+pulse(t,17.39,.081)+pulse(t,18.82,.08)+pulse(t,27.61,.062));
 if(performing)shut=1-.987f*(pulse(t,77.92,.074)+pulse(t,79.9,.069)+pulse(t,93.74,.078)+pulse(t,96.66,.083)+pulse(t,97.51,.084));
 if(talking)shut=(1.f-.986f*(pulse(t,98.82,.073)+pulse(t,99.986,.079)+pulse(t,102.106,.101)))*(1.f-.154f*lips.relief);
 if(!father&&!kid)haircut(H,t,act);
 else {
 ball(H,{0,.082,-.004},{.165,.149,.177},hair,0,28);
 ball(H,{0,.058,-.041},{.173,.185,.169},hair,0,18);
 for(int i=0;i<26;i++){
 float a=tau*i/26;V k=circle(a);
 V p=k*.134+Y*.115,q=k*.171f+Y*(.026+.031*sin(11*a)-.134*sat(.95-k.z))-Z*.019;
 line(H,p,q,.055,hair*(.7+.6*abs(sin(a*3))),0,6,.003);}
 }
 for(float k:{-1.f,1.f}){
 ball(H,{k*.149f,-.032,0},{.026,.047,.027},skin);
 Tr e=H.shift({k*.057f,-.018,.157}).yaw(k*.31);
 ball(e,O,{.031,.016f*shut,.008},ivory);
 Tr iris=performing?e.shift({-.0035f+.004f*act.lookDown,-.003f*act.lookDown,.0002}):e;
 ball(iris,{.003,0,.007},{.015,.0155f*shut,.006},V{.087,.038,.014});
 ball(iris,{.003,.002,.011},{.011f,.0115f*shut,.005f},hair);
 if(talking&&shut>.55f){
 ball(iris,{.009,-.002,.015},{.0018,.0018,.002},V{.96,.53,.16},4,8);
 }
 if(shut>.5)ball(iris,{-.002,.007,.017},{.0034,.0034,.001},ivory,4,8);
 line(e,{-.029,.004f*shut,.005},{0,.014f*shut,.01},.0025,hair);
 line(e,{0,.014f*shut,.01},{.029,.004f*shut,.005},.0025,hair);
 
 if(performing){
 float r=act.worry*.011f;
 line(e,{-.025f*k,.036f+r,.003},{.012f*k,.034f,.006},.0056,hair,0,8,.0049);
 line(e,{.012f*k,.034f,.006},{.032f*k,.029f,.003},.005,hair,0,8,.002);
 }else line(e,{-.026,.034,.003},{.029,.032,.005},.005,hair);}
 if(talking)speak(H,lips);
 else {
 float smile=who==0?-.006f:performing?-.006f-.004f*act.worry+.006f*S(97.52,98.52,t):.007f*S(16.77,18.77,t);
 for(int j=0;j<8;j++){
 auto pt=[&](int i){float a=i*.25f-1;return V{a*.033f,-.099f+a*a*(.005f+smile),.17f-.004f*a*a};};
 line(H,pt(j),pt(j+1),.00245,V{.18,.044,.023});}
 }
 if(father){
 Tr hat=H.shift({0,.108,0}).pitch(.061);ring(hat,0,.364,.217,.066,cream*.53f,1,40);ring(hat,.217,.066,.232,0,cream*.56f);
 for(int j=0;j<14;j++){float y=.015*j,r=.365f-y*1.37f;ring(hat,y,r,y+.005,r,wood*1.53f,1,40);}
 for(float dir:{-1.f,1.f}){
 line(H,{dir*.189f,.134,.034},{dir*.138f,-.11,.058},.0034,wood);
 line(H,{dir*.138f,-.11,.058},{0,-.215,.102},.0034,wood);}
 for(int j=0;j<28;j++)line(hat,circle(tau*j/28)*.367,circle(tau*j/28)*.066+Y*.215,.0031,wood);}
}
void tap(Tr T,float lift,V sleeve){
 // right hand, curled fingers and thumb
 Tr A=T.shift({.21,.501f+lift*.134f,.622f-.042f*lift}).roll(-.048-.19*lift);
 line(A,{1.94,.375,-.375},{.173,.041,-.065},.205,sleeve,17,26,.084);
 line(A,{.215,.056,-.079},{.175,.042,-.064},.092,sleeve*.72f,17,26,.094);
 ball(A,{.175,.042,-.064},{.066,.092,.094},sleeve*.67f,17,24);
 for(float u:{.186f,.206f})line(A,{u,.052,-.069},{u+.004f,.053,-.070},.095,sleeve*1.17f,17,26);
 line(A,{.216,.047,-.072},{.061,.013,-.012},.063,skin,18,24,.051);ball(A,{.068,.014,-.015},{.061,.052,.054},skin,18,18);
 ball(A,{.031,.019,-.012},{.095,.051,.071},skin,18,26);
 for(int j=0;j<4;j++){float z=(j-1.5)*.034f;
 V a={-.021,.018,z},b={-.072f+.006f*abs(j-1),-.008,z+.001f*j},c=b+V{.021,-.039,0},e=c+V{.037,.004,0};
 line(A,a,b,.021,skin,18,14);ball(A,b,{.021,.021,.021},skin,18,14);line(A,b,c,.020,skin,18,14);ball(A,c,{.02,.021,.019},skin,18,14);line(A,c,e,.018,skin,18,9,.015);
 }
 line(A,{.079,.017,.02},{.018,.004,.075},.026,skin,18,12,.022);
 ball(A,{.018,.004,.075},{.024,.023,.022},skin,18,14);
 line(A,{.018,.004,.075},{-.025,-.017,.071},.022,skin,18,18,.018);ball(A,{-.025,-.017,.071},{.019,.019,.019},skin,18,14);
 ball(A,{-.018,-.012,.091},{.012,.007,.003},V{.82,.455,.326},18,14);
}
