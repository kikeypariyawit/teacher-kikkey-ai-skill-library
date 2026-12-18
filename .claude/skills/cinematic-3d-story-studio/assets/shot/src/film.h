#include "art.h"
// A standalone rehearsal of the approved dialogue shot. t starts at zero in this shot.
P pr(V a,float k=0){return P{a.x,a.y,a.z,k};}
frame film(float local){
 float t=local+98.625f; // phase within the reference acting / shader cycle
 V moon=norm(V{-.091,.253,-1});
 hills(t,false);
 school(W.shift({-2.5f,-3.68f,-17}),t,true,0);
 auto bob=[&](V pos,float yaw){
   return W.shift(pos+Y*(.027*sin(t*2.55+pos.z))).yaw(yaw)
    .roll(.009*sin(t*2+pos.z)).pitch(.034*sin(t*2.95+pos.x));
 };
 Tr hero=bob({0,0,1.33},.021),ghost=bob({.25,0,-.92},.018);
 boat(hero,0,0,t,0);
 person(hero.shift({-.83,.426,0}).yaw(2.824),3,t,0,0,hero);
 boat(ghost,3,1,t,true);
 Tr lamp=ghost.shift({1.55,.472,0}).scale(1.18f);
 for(float k:{-1.f,1.f}){
  line(lamp,{k*.057f,.323,0},{k*.105f,.335,0},.009,brass*.8,7,10);
  ball(lamp,{k*.103f,.334f,0},{.014,.013,.012},brass*.86f,7,10);
 }
 V light=ghost.at({1.55,.726,0});
 float strength=1.25f*(1+.057*sin(t*13.23)+.028*sin(t*28.6));
 float u=S(98.51f,102.4f,t);
 V E=hero.at(mix({.35f,1.195f,-2.35f},{.10f,1.114f,-1.606f},u));
 V C=hero.at(mix({-.526f,.84f,-.228f},{-.628f,1.043f,-.18f},S(98.57,101.98,t)));
 float fov=54.8f-8.8f*u;
 E=E+Y*(.012*sin(t*2.121));
 V F=norm(C-E),R=norm(cross(F,Y)),U=cross(R,F);
 float k=tan(fov*PI/360);
 return {pr(E),pr(R*k),pr(U*k*.5625f),pr(F),pr(light,strength),{t,1,.017,.89},{0,0,0,1},{.25,-.92,0,0},pr(moon,.041f)};
}
