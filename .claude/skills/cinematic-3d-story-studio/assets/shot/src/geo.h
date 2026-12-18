#include <simd/simd.h>
#include <vector>
#include <algorithm>
#include <random>
#include <cmath>
using namespace std;
struct V{
float x,y,z;
V(float a=0,float b=0,float c=0):x(a),y(b),z(c){}
V(simd_float3 v):x(v.x),y(v.y),z(v.z){}
operator simd_float3() const{return simd_float3{x,y,z};}
V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
V operator-()const{return {-x,-y,-z};}
V operator*(float k)const{return {x*k,y*k,z*k};}
V operator/(float k)const{return *this*(1.f/k);}
V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
V operator/(V b)const{return {x/b.x,y/b.y,z/b.z};}
};
V operator*(float k,V b){return b*k;}
V cross(V a,V b){return V{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
float len(V v){return sqrtf(v.x*v.x+v.y*v.y+v.z*v.z);}
using P=simd_float4;
float sat(float x){return min(1.f,max(0.f,x));}
float ease(float x){x=sat(x); return x*x*(3-2*x);}
float S(float a,float b,float x){return ease((x-a)/(b-a));}
float pulse(float t,float a,float w){return expf(-powf((t-a)/w,2));}
V norm(V a){return len(a)>1e-7?a/len(a):V{0,1,0};}
V X={1,0,0},Y={0,1,0},Z={0,0,1},O={0,0,0};
V col(int h){return V{float(h>>16),float((h>>8)&255),float(h&255)}/255.f;}
float PI=3.14159265, tau=PI*2;
V circle(float r){return X*cosf(r)+Z*sinf(r);}
struct Tr{
 V p=O,x=X,y=Y,z=Z;
 V dir(V a)const{return x*a.x+y*a.y+z*a.z;}
 V at(V a)const{return p+dir(a);}
 Tr shift(V a)const{return {at(a),x,y,z};}
 Tr yaw(float a)const{return {p,x*cosf(a)-z*sinf(a),y,z*cosf(a)+x*sinf(a)};}
 Tr roll(float a)const{return {p,x*cosf(a)+y*sinf(a),y*cosf(a)-x*sinf(a),z};}
 Tr pitch(float a)const{return {p,x,y*cosf(a)+z*sinf(a),z*cosf(a)-y*sinf(a)};}
 Tr scale(float k)const{return {p,x*k,y*k,z*k};}
};
Tr W;
struct frame{P eye,R,U,F,light,env,mood,params,moon;};
struct vert{V p,n,c,tex;float m;};
vector<vert>g;
mt19937 gen;
float rr(){return (gen()&0xffff)/65536.f;}
float rg(float a,float b){return a+(b-a)*rr();}
void tri(V a,V b,V d,V c,int m=0){
 V n=norm(cross(b-a,d-a));for(V p:{a,b,d})g.push_back({p,n,c,{p.x,p.y,p.z},float(m)});
}
void quad(V a,V b,V d,V e,V c,int m=0){
 V n=norm(cross(b-a,e-a));
 float u=len(a-b),v=len(e-a);
 vert A{a,n,c,{0,0,0},float(m)},B{b,n,c,{u,0,0},float(m)},D{d,n,c,{u,v,0},float(m)},E{e,n,c,{0,v,0},float(m)};
 g.insert(g.end(),{A,B,D,A,D,E});
}
void box(Tr T,V p,V size,V c,int m=0){
 p=T.at(p);V x=T.x*size.x*.5f,y=T.y*size.y*.5f,z=T.z*size.z*.5f;
 for(float k:{-1.f,1.f}){
 V a=p+k*z;quad(a-x-y,a+x-y,a+x+y,a-x+y,c,m);
 a=p+k*y;quad(a-x-z,a+x-z,a+x+z,a-x+z,c,m);
 a=p+k*x;quad(a-z-y,a+z-y,a+z+y,a-z+y,c,m);}
}
void ring(Tr T,float y0,float r0,float y1,float r1,V c,int m=0,int n=20){
 V a=T.at({r0,y0,0}),b=T.at({r1,y1,0});
 for(int j=1;j<=n;j++){V q=circle(tau*j/n);V u=T.at(q*r0+y0*Y),v=T.at(q*r1+y1*Y);
 if(!r0)tri(a,b,v,c,m);else if(!r1)tri(a,b,u,c,m);else quad(a,u,v,b,c,m);
 a=u;b=v;}
}
void rod(V a,V b,float r,V c,int m=0,int n=8,float end=-1){
 V y=norm(b-a),x=norm(cross(y,abs(y.x)<.8f?X:Z)),z=cross(x,y);
 ring({a,x,y,z},0,r,len(b-a),end<0?r:end,c,m,n);
}
void line(Tr T,V a,V b,float r,V c,int m=0,int n=7,float end=-1){rod(T.at(a),T.at(b),r*len(T.x),c,m,n,end<0?-1:end*len(T.x));}
void ball(Tr T,V p,V size,V c,int m=0,int n=12){
 T=T.shift(p);int h=n/2+1;
 vert row[36],prev[36];
 for(int i=0;i<=h;i++){float el=PI*(float(i)/h-.5f);for(int j=0;j<=n;j++){
 V u=circle(tau*j/n)*cosf(el)+Y*sinf(el);
 row[j]={T.at(size*u),norm(T.dir(u/size)),c,u,float(m)};
 if(i&&j)g.insert(g.end(),{prev[j-1],prev[j],row[j],prev[j-1],row[j],row[j-1]});
 }copy(row,row+n+1,prev);}
}
const V wood={.26,.105,.047},dark={.039,.021,.024},brass={.64,.32,.08},steel={.101,.114,.106},red={.58,.043,.021},cream={.94,.74,.43};
void lamp(Tr T,float on){
 V a=steel*.58f,b=brass*.68f;
 ring(T,0,.087,.045,.103,a,7);ring(T,.045,.103,.091,.058,b,7);
 ring(T,.091,.058,.102,.09,a,7);ring(T,.102,.09,.12,.09,a,7);ring(T,.12,.09,.13,0,b,7);
 V flame=V{4.7,1.63,.18f}*on+V{.09,.112,.09};
 ring(T,.12,.057,.186,.079,flame,4);ring(T,.186,.079,.308,.052,flame*.79f,4);
 ball(T,{0,.179,0},{.087,.064,.084},flame*1.4f,4);
 for(int j=0;j<6;j++){
 V q=circle(tau*j/6);
 line(T,q*.09f+Y*.1f,q*.069f+Y*.32f,.004,a,7);
 line(T,q*.1f+Y*.04f,q*.09f+Y*.1f,.007,a,7);}
 ring(T,.304,.086,.328,.073,b,7);ring(T,.328,.073,.38,.039,a,7);ring(T,.38,.039,.397,.039,a,7);ring(T,.397,.039,.416,.0,a,7);
 for(int j=0;j<16;j++){
 auto v=[](float r){return V{.104f*cosf(r),.335f+.2f*sinf(r),0};};
 line(T,v(PI*j/16),v(PI*(j+1)/16),.005,b,7);}
}
void bell(Tr T,float swing,float age){
 T=T.roll(swing);V c=brass*(.71f-.131f*age);
 vector<pair<float,float>>p={{0,0},{.09,-.03},{.17,-.063},{.19,-.108},{.208,-.26},{.247,-.48},{.29,-.54},{.346,-.582},{.341,-.606},{.29,-.608},{.22,-.52},{.15,-.21},{0,-.18}};
 for(int j=1;j<p.size();j++)ring(T,p[j-1].second,p[j-1].first,p[j].second,p[j].first,j>9?dark:c,7,44);
 for(float y:{-.11f,-.14f,-.43f,-.46f,-.573f}){float r=y<-.52?.35:y<-.41?.253:.202;ring(T,y,r,y+.012,r,c*1.46f,7,40);}
 for(int j=0;j<16;j++){
 Tr q=T.yaw(tau*j/16);
 ball(q,{0,-.244,.207},{.017,.017,.014},c*1.65f,7,8);
 line(q,{0,-.39,.23},{.042,-.338,.22},.006,c*1.3f,7);
 line(q,{0,-.39,.23},{-.042,-.338,.22},.006,c*1.3f,7);}
 Tr a=T.roll(-swing*1.044f);line(a,O,{0,-.655f,0},.014,steel);
 ring(a,-.645f,.022f,-.672f,.021f,brass*.7f,7,12);
 ball(a,{0,-.596,0},{.061,.07,.061},c,7,18);
 line(a,{0,-.66,0},{0,-1.3,0},.012,red);
 for(int j=0;j<3;j++)ring(a,-.713f-.019f*j,.019f,-.73f-.019f*j,.019f,j==1?cream*.67f:red,0,9);
}
void palm(Tr T,float h,float scale){
 V tree=V{.046,.14,.078};
 auto pt=[&](float k){return V{.11f*h*k*k,k*h,0};};
 for(int i=0;i<10;i++)line(T,pt(.1f*i),pt(.1f*i+.1f),h*(.020-.00075*i),wood*.42f,3,7,h*(.019-.00075*i));
 for(int i=0;i<13;i++){
 Tr a=T.shift(pt(1)).yaw(2.4f*i);
 float l=h*rg(.27,.5)*scale,w=rg(.018,.041)*h;
 float slope=rg(-.14,.67);
 auto leaf=[&](float x){return V{l*x, l*(slope*x-x*x*.76f+.32f*sinf(x*PI)),.12f*l*x*x};};
 V cc=tree*rg(.71,1.42);
 for(int j=0;j<18;j++){float f=j/18.f;V p=leaf(f),q=leaf(f+.062);
 for(float side:{-1.f,1.f}){V b=V{.083f*l,-w*rg(.65,1.84),w*side}*sqrtf(sinf(PI*(f+.027)));
 quad(a.at(p),a.at(q),a.at(q+b),a.at(p+b*.93f+X*l*.018f),cc,5);}
 }}
}
void school(Tr A,float t,float age,float sw){
 V w=wood*(1-age*.48f),wall=V{.76,.61,.39}*(1-age*.58f);
 // school and verandah
 box(A,{0,2.03,0},{14,2.62,3.72},wall,3);
 for(int k=-6;k<=6;k++){
 box(A,{float(k),2.04,1.90},{.105,2.85,.132},w,1);
 box(A,{k+.0f,1.95,2.72},{.101,3.36,.105},w*.5f,1);
 if(k==6)continue;
 box(A,{k+.5f,2.14,1.92},{.8,1.55,.09},dark,1);
 box(A,{k+.5f,2.14,1.974},{.73,1.42,.035},V{.033,.077,.083},3);
 for(int j=0;j<3;j++)box(A,{k+.5f,1.76f+j*.38f,2},{.79,.04,.037},w*.6f);
 box(A,{k+.5f,2.14,2},{.038,1.53,.035},w*.75f);
 }
 box(A,{0,.71,2.37},{15,.25,1.36},w);box(A,{0,3.21,2.7},{14.6,.24,.14},w,1);
 for(float v:{-1.f,1.f}){
 auto B=A.shift(Y*5.18f).pitch(v*.546f);
 box(B,{0,0,v*1.71f},{15.18,.16,3.54},V{.37,.091,.042},2);
 for(int k=-39;k<=39;k++)box(B,{k*.19f,.097f,1.74f*v},{.059,.063,3.47},w*.65f);
 box(B,{0,-.02f,v*3.48f},{15.5,.24,.14},w*.6f,1);
 }
 line(A,{-7.82,5.24,0},{7.82,5.24,0},.116,w*.7f);
 // carved triangular central gable
 V ridge={0,5.96,3.22};
 tri(A.at(ridge),A.at({-2,3.38,3.22}),A.at({2,3.38,3.22}),w,1);
 for(float v:{-1.f,1.f}){
 auto B=A.shift(ridge).roll(-v*.896f);
 box(B,{v*1.74f,.02,-1.88},{3.63,.22,4.04},w*.72f,2);
 box(B,{v*1.72f,.06,.16},{3.64,.098,.15},cream*.62f,1);
 box(B,{v*1.72f,-.11,.14},{3.7,.12,.12},dark,1);
 line(A,{v*2.1f,3.28,3.36},{v*2.32f,3.68,3.36},.083,w,0,8,.009);}
 line(A,ridge,{0,6.53,3.24},.13,brass*.49f,7,8,.009);
 ball(A,{0,4.37,3.205},{.46,.46,.095},cream*.71f,7,24);
 ball(A,{0,4.37,3.24},{.39,.39,.09},dark,19,20);
 for(int i=0;i<12;i++)ball(A,{.31f*cosf(i*PI/6),4.37f+.31f*sinf(i*PI/6),3.34},{.025,.025,.02},cream,0,6);
 line(A,{0,4.37,3.34},{0,4.651,3.34},.019,cream);line(A,{0,4.37,3.34},{.16,4.26,3.34},.025,cream);
 for(int k=0;k<5;k++)box(A,{0,.72f-k*.155f,3.34f+k*.28f},{3,.18,.4},wall);
 // Thai flag
 auto F=A.shift({-4,0,3.82});line(F,O,Y*7,.044,steel);
 for(int i=0;i<16;i++){
 auto p=[&](int j,int k){return F.at({-j*.111f,6.95f-.17f*k-.01f*j+.046f*sin(j*.73-t*4),.19f*sin(j*.5-t*4)});};
 for(int k=0;k<6;k++)quad(p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1),k==2||k==3?V{.025,.046,.21f}:k==0||k==5?red:V{.85,.85,.75});}
 auto B=A.shift({4.6,0,5.25});
 for(float v:{-1.f,1.f}){box(B,{v*.688f,2.97,0},{.156,5.95,.16},w,1);box(B,{v*.688f,5.2,0},{.175,.25,.184},red*.63f,1);
 box(B.shift(Y*6.55f).roll(-v*.59f),{v*.65f,0,0},{1.38,.12,1.34},w,2);}
 box(B,{0,5.8,0},{1.92,.19,.23},w,1);
 line(B,{0,5.75,0},{0,5.54,0},.04,dark);bell(B.shift({0,5.55,0}).scale(1.39),sw,age);
}
