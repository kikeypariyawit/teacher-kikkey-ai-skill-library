#include "cues.h"
struct Phoneme { float open,w,round,teeth,relief; };
Phoneme shapeOfVoice(float worldTime){
 float t=worldTime-98.625f;
 float opening=0,rounded=0,teeth=0,spread=0;
 for(const auto &cue:cues){
  float v=S(cue.a-.023f,cue.a+cue.rise,t)*(1.f-S(cue.b-cue.decay,cue.b+.013f,t));
  opening+=cue.open*v; rounded+=cue.round*v; teeth+=cue.teeth*v; spread+=cue.spread*v;
 }
 float relief=S(2.188f,3.27f,t); // soften the face after the line
 return {sat(opening),.034f-.013f*rounded+.009f*spread+relief*.004f,sat(rounded),sat(teeth),relief};
}
void speak(Tr H,Phoneme u){
 float dropped=.0081f*u.open;
 auto surface=[&](float x,float y){
  float yn=(y+.063f+.58f*dropped)/(.13f+.45f*dropped);
  return .048f+.126f*sqrtf(max(.04f,1.f-x*x/(.126f*.126f)-yn*yn));
 };
 auto pt=[&](float a,float v,float s){
  float x=a*u.w;
  float blend=powf(max(.0f,1-a*a),.75f);
  float y=-.099f+(.011f*u.relief-.0022f)*a*a+blend*(.0016f+u.open*(.011f-.033f*v)+.0015f*(1-2*v));
  return H.at({x,y,surface(x,y)+s+.0048f*u.round*blend});
 };
 V darkLip={.144,.033,.031},inner={.049,.011,.017};
 for(int j=0;j<28;j++){
  float a=j/14.f-1,b=(j+1)/14.f-1;
  auto band=[&](float k,float l,V c,float d){
   quad(pt(a,k,d),pt(b,k,d),pt(b,l,d),pt(a,l,d),c);
  };
  band(0.,1.,inner,.0015f);
  if(u.open>.10f){
   float edge=.21f*u.teeth*sat(3.0f*u.open);
   band(.014f,edge+.018f,{.67,.53,.394},.0021f);
   band(.81f-.09f*u.open,1.,{.46,.081,.077},.0023f);
  }
  rod(pt(a,0,.0027f),pt(b,0,.0027f),.00194f,darkLip,0,7);
  rod(pt(a,1,.0025f),pt(b,1,.0025f),.00136f,{.30,.069,.05},0,7);
 }
}
