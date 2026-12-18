// The gesture is solved in the boat's space so the knuckles follow the rolling rail.
#include "speaking.h"
struct Acting {
 float bend,turn,down,raise,lookDown,worry,swallow;
 V fist;
};
Acting acting(float t){
 bool wait=t<85;
 const float contact=2338.f/24.f;
 float lift=S(76.14,77.37,t),stop=S(77.61,78.013,t),recover=S(78.13,78.48,t);
 float lean=S(93.24,95.54,t),gather=S(95.65,96.81,t);
 float hit=S(contact-.163f,contact,t),release=S(contact,contact+.188f,t);
 float after=S(97.81,98.65,t);
 float h=wait?.103f+.241f*lift-.268f*stop+.032f*recover-.015f*S(78.74,80.28,t)
             :.137f+.078f*gather+.045f*S(97.12,97.27,t)-.261f*hit+.102f*release-.031f*after;
 float lower=wait?S(76.64,77.57,t)-.89f*S(78.12,78.94,t):S(93.04,94.71,t)-.79f*after;
 float pitch=wait?.185f+.105f*S(76.69,77.82,t)-.065f*recover:
                   .147f+.405f*lean-.062f*gather+.046f*hit-.022f*release-.086f*after;
 float x=wait?-.322f+.146f*lift-.022f*stop:-.202f+.012f*lean;
 float displacement=wait?-.095f*(1-lift)+.013f*stop:-.048f*(1-lean);
 V edge=rail(x,-1);
 V fist=edge+Y*(.0324f+.0665f+h)-Z*displacement;
 float breath=wait?.78f*pulse(t,78.4,.34):.47f*pulse(t,96.24,.45);
 if(t>=98.61f){
  float settle=S(98.54,99.39,t),releaseHand=S(98.94,100.24,t);
  float easeOut=S(101.13,102.62,t),nod=pulse(t,101.48,.35);
  float down=S(102.53,103.35,t);
  fist=mix(fist,{-.399,.576,-.397},releaseHand);
  fist.y+=.041f*sin(PI*releaseHand);
  float head=.016f+.035f*nod-.036f*pulse(t,99.47,.316)+.045f*down;
  return {.404f-.275f*settle-.043f*easeOut+.026f*nod,-.494f-.143f*settle+.075f*easeOut,
    head-.253f+.129f*settle,.067f,.12f+.53f*down,.58f-.453f*easeOut,
    pulse(t,99.94,.214f)+.44f*pulse(t,101.7,.36f),fist};
 }
 return {pitch,-.54f+.272f*lower, .005f+(wait?.221f:.145f)*lower-.060f*(1-lower),h,lower,
  wait?.96f-.13f*stop:.73f-.52f*release,breath,fist};
}
void gestureArm(Tr T,V shoulder,Acting ac,float t,V cloth){
 // The bottom arc of digit two is tangent to the cylindrical gunwale at F2338.
 Tr F=T.shift(ac.fist).yaw(2.815f);
 V fist=ac.fist;
 V wrist=fist+V{-.048f,.043f,.092f};
 V path=wrist-shoulder;
 float dist=len(path);V tangent=norm(path);
 V pole=norm(V{.85f,-.68f,.53f}-tangent*(.85f*tangent.x-.68f*tangent.y+.53f*tangent.z));
 float elbowD=(dist*dist+.339f*.339f-.328f*.328f)/(2*dist);
 float offset=sqrtf(max(0.f,.339f*.339f-elbowD*elbowD));
 V elbow=shoulder+tangent*elbowD+pole*offset;
 V fore=norm(wrist-elbow);
 V cuff=wrist-fore*.048f;
 V c=cloth*.92f;
 ball(T,shoulder,{.098,.108,.098},cloth,17,18);
 line(T,shoulder,elbow,.098,cloth,17,22,.081);
 ball(T,elbow,{.084,.085,.083},c,17,22);
 line(T,elbow,cuff,.083,c,17,24,.074);
 for(int j=0;j<3;j++){
  V u=elbow+fore*(.044f+.026f*j);
  line(T,u-fore*.014,u,.082,cloth*(.83+.044*j),17,24,.087);
  line(T,u,u+fore*.012,.087,c,17,24,.081);
 }
 line(T,cuff-fore*.038,cuff,.076,cloth*.81f,17,24,.065);
 line(T,cuff-fore*.006,cuff+fore*.001,.067,cloth*1.11f,17,24,.066);
 ball(T,cuff,{.061,.061,.061},cloth*.71f,17,18);
 line(T,cuff,wrist,.053,skin,18,20,.047);
 ball(T,wrist,{.049,.05,.051},skin,18,20);
 line(T,wrist,fist+V{-.003,.015,.01},.048,skin,18,24,.054);
 ball(F,{0,.017,-.016},{.068,.053,.077},skin,18,22);
 for(int j=0;j<4;j++){
  float x=(j-1.5f)*.031f;
  float dz=.004f*abs(j-1);
  V a={x,.035f-dz,-.021},b={x,.016f,.035f-dz},c0={x,-.0475f+dz,.002f},d={x,-.036f,-.029f};
  line(F,a,b,.019,skin,18,13,.020);ball(F,b,{.020,.022,.022},skin,18,14);
  line(F,b,c0,.019,skin,18,14);ball(F,c0,{.018,.019,.018},skin,18,14);
  line(F,c0,d,.018,skin,18,12,.015);ball(F,d,{.015,.015,.015},skin,18,12);
 }
 V thumb={.061,.012,-.025},tip={.065,-.016,.026};
 line(F,thumb,tip,.025,skin,18,16,.018);ball(F,thumb,{.025,.025,.025},skin,18,14);
 line(F,tip,{.037,-.015,.046},.019,skin,18,16,.016);ball(F,tip,{.019,.019,.019},skin,18,14);
 ball(F,{.038,-.015,.046},{.016,.016,.016},skin,18,14);
 ball(F,{.043,-.014,.061},{.011,.007,.002},V{.88,.49,.32},18,12);
}

// A continuous crown under overlapping swept locks, with a short fringe.
void haircut(Tr H,float t,Acting act){
 V base={.019,.015,.026};
 ball(H,{0,.079,-.018},{.168,.152,.179},base,21,30);
 ball(H,{0,.014,-.069},{.165,.196,.137},base,21,28);
 auto lock=[&](float a,float w,float yEnd,float wave,float comb,int i){
  V c=base*(1.07+.21*sin(4.1f*i));
  auto knot=[&](int j,int k){
    float u=j/8.f,s=k*.5f-1;
    float angle=a+comb*(1-u)+s*w*sqrtf(1.02f-u)+.035f*sin(PI*u);
    float y=.212f*(1-u)+u*yEnd+.018f*sinf(PI*u);
    float r=.058f*(1-u)+.178f*u+.058f*sinf(PI*u)+.007f*(1-s*s)+wave*.008f*u;
    return H.at({r*cos(angle),y,r*sin(angle)-.023f*(1-u)-.016f*(1-sat(sin(angle)))});
  };
  for(int j=0;j<8;j++)for(int k=0;k<4;k++)
    quad(knot(j,k),knot(j,k+1),knot(j+1,k+1),knot(j+1,k),c*(1.f+.07f*k),21);
 };
 for(int i=0;i<31;i++){
   float a=tau*i/31.f;
   float wave=sin(i*2.77f)+.11f*sin(2.9f*t+i);
   float front=S(.59,.816,sin(a));
   float y=-.102f+.037f*wave+.152f*front+.024f*sat(sin(a));
   if(front>.94)y=.048f+.024f*wave+.018f*cos(a*6.1);
   lock(a,.164f,y,wave,.21f*cos(a-.48f)+.18f*front,i);
 }
}
