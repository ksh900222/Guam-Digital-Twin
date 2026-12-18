// Static transfer volume. Trace rays through world-space voxels, storing
// sky visibility, diffuse interreflection, cyan bounce and local irradiance.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <thread>
#include <vector>
using namespace std;
constexpr int X=320,Z=736,Y=80, W=X/2,H=Z/2,D=32, N=W*H*D;
uint8_t vox[X*Z*Y], field[N*4];
float lit[X*Z*Y],energy[X*Z*Y];
int idx(int x,int z,int y){return x+X*(z+Z*y);}
void lamp(float x,float z,float range,float strength,int c){
 x=(x+8)*4; z=(z+16)*4; range*=4;
 float y=(c==2?2.8:c==3?7.6:c==1?5.04:4.73)*4+4;
 for(int k=max(0,int(y-range));k<min(Y,int(y+range));k++)
 for(int j=max(0,int(z-range));j<min(Z,int(z+range));j++)
 for(int i=max(0,int(x-range));i<min(X,int(x+range));i++){
  float dx=i+.5f-x,dz=j+.5f-z,dy=k+.5f-y;
  float d2=dx*dx+dy*dy+dz*dz,s=d2/(range*range); if(s>1)continue;
  int n=int(sqrt(d2));float amount=strength*(1-s)*(1-s)/(1+8*s);
  for(int a=2;a<n-1;a++){
    float f=float(a)/n;
    int ix=int(x+dx*f),iz=int(z+dz*f),iy=int(y+dy*f);
    if(ix<0||ix>=X||iz<0||iz>=Z||iy<0||iy>=Y)continue;
    int hit=vox[idx(ix,iz,iy)];
    if(hit==1){amount*=.08;break;}
    if(hit==2)amount*=.72;
  }
  lit[idx(i,j,k)]+=amount;
 }
}
void solve(int worker){
 constexpr int rays=48;
 struct Ray{float x,z,y;};Ray dir[rays];
 for(int i=0;i<rays;i++){
  float y=2.f*(i+.5f)/rays-1,r=sqrt(1-y*y),a=i*2.399963f;
  dir[i]={r*cos(a),r*sin(a),y};
 }
 for(int k=worker;k<D;k+=6)for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  int x=i*2+1,z=j*2+1,y=k*2+1;
  float sky=0,bounce=0,pool=0,warm=0;
  for(auto d:dir){
   float pass=1;
   for(int r=1;r<=46;r++){
    int a=int(x+d.x*r),b=int(z+d.z*r),c=int(y+d.y*r);
    if(a<0||a>=X||b<0||b>=Z||c<0||c>=Y)break;
    int p=idx(a,b,c),type=vox[p];if(!type)continue;
    float q=type==2?.28f:1.f, weight=pass*q/(1.f+.0013f*r*r);
    // First diffuse bounce from the hit surface to this probe.
    bounce+=energy[p]*weight;
    if(type==3)pool+=weight;
    warm+=lit[p]*weight;
    pass*=1-q;if(pass<.02)break;
   }
   sky+=pass*max(d.y,0.f);
  }
  float direct=0;
  for(int n=0;n<8;n++)direct+=lit[idx(x-(n&1),z-((n>>1)&1),y-(n>>2))]/8;
  float values[]={sky*4/rays,2*bounce/rays,4*pool/rays,sqrtf(.54f*direct+.55f*warm/rays)};
  for(int t=0;t<4;t++)field[(i+W*(j+H*k))*4+t]=uint8_t(clamp(values[t],0.f,1.f)*255+.5f);
 }
}
int main(int argc,char**argv){
 if(argc!=4||!ifstream(argv[1],ios::binary).read((char*)vox,sizeof vox))return 1;
 ifstream f(argv[2]);float x,z,r,w;int c;
 while(f>>x>>z>>r>>w>>c)lamp(x,z,r,w,c);
 for(int i=0;i<X*Z;i++){
   float sun=1;
   for(int k=Y-1;k>=0;k--){
     int p=i+k*X*Z;
     if(!vox[p])continue;
     energy[p]=(.17+.83*sun)*(vox[p]==2?.23f:vox[p]==3?.14f:.59f);
     sun*=vox[p]==2?.8:.15;
   }
 }
 vector<thread> threads;
 for(int i=0;i<6;i++)threads.emplace_back(solve,i);
 for(auto&t:threads)t.join();
 return !ofstream(argv[3],ios::binary).write((char*)field,sizeof field);
}
