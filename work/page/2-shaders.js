const NOISE=`
float h1(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.55+n2(p*2.03+7.1)*.28+n2(p*4.1+3.7)*.17;}
`;
/* 1. The footprint: how brightly the air glows above each spot of ground, seen as a map.
      Texel spacing is fine under the viewer and coarse far away. Red: rayed curtains, green: soft glow, blue: how hard the rain of electrons hits, alpha: high red. */
const FS_FOOT=NOISE+`in vec2 uv;out vec4 o;
uniform vec2 uC;uniform float uS,uD,uT,uN,uA,uSt,uRay,uPatch,uDiff,uOmega,uTex;uniform vec4 uV[10];uniform vec2 uMn;uniform vec2 uLrv;
uniform sampler2D uUv,uUv4,uDnb;uniform vec4 uUw;uniform float uUvOn,uDnbOn;
void main(){
 vec2 u=uv*2.-1.;float ru=length(u)+1e-6,rr=uS*sinh(min(ru,1.42)*asinh(uD/uS));vec2 q=uC+u/ru*rr;float px=uTex*sqrt(1.+rr*rr/(uS*uS));
 vec2 me=vec2(uMn.y,-uMn.x);vec2 p0=vec2(dot(q-uLrv,me),dot(q-uLrv,uMn)),p=p0;
 p.y+=34.*(n1(p.x*.0042+uT*.0024+40.)-.5)+74.*(n1(p.x*.0015-uT*.0013+90.)-.5);
 // the morning side: tall tongues of light that drift east
 float om=n1(p.x*.0068-uT*.006+200.);p.y-=uOmega*95.*pow(om,2.2)*smoothstep(-160.,20.,p.y-uN);
 for(int i=0;i<10;i++){vec4 v=uV[i];vec2 d=p-v.xy;float dd=dot(d,d)/(v.z*v.z);if(dd<7.){float w=exp(-dd)-.0009;float a=v.w*w,c=cos(a),s=sin(a);p=v.xy+mat2(c,s,-s,c)*d;}}
 p+=(vec2(n2(p*.03+vec2(uT*.014,3.)),n2(p*.03+vec2(9.,-uT*.012)))-.5)*(5.+16.*uSt);
 float E=0.,H=0.,Rd=0.,fa=smoothstep(1.7,.45,px);
 for(int j=0;j<7;j++){float f=float(j);
  float off=j==0?0.:j==1?46.:j==2?-38.:j==3?98.:j==4?-84.:j==5?165.:250.;
  float b=j==0?1.:j==1?.8:j==2?.75*smoothstep(.25,.7,uA):j==3?.6:j==4?.6*smoothstep(.5,.95,uA):j==5?.5:.42;
  float y=uN+off*(1.+.35*(n1(uT*.0021+f*9.)-.5))+(14.+20.*uSt)*(n1(p.x*.0105+f*13.1+uT*.007)-.5)+(5.+9.*uSt)*(n1(p.x*.046+f*3.3-uT*.035)-.5);
  float d=p.y-y;if(abs(d)>13.*(3.4*(1.+.5*uSt)+px*.35))continue;float w=(1.3+2.1*n1(p.x*.017+f*5.+uT*.01))*(1.+.5*uSt)+px*.35;if(abs(d)>13.*w)continue;
  float pr=(d>0.?exp(-d/(w*2.1)):exp(-d*d/(w*w*.4)))*(1.+.5*exp(-d*d/(w*w*.5)));
  float al=smoothstep(.27,.80,n1(p.x*.0058-uT*(.006+.012*uSt)*(mod(f,2.)<.5?1.:-1.)+f*17.7));
  float rn=n1(p.x*.62+uT*(.35+1.1*uSt)*(mod(f,2.)<.5?1.:-1.)+f*31.)*.62+n1(p.x*1.35-uT*.5+f*11.)*.38;
  float ry=mix(1.,.22+2.1*pow(rn,2.1),uRay*fa);
  float beat=1.+uSt*.9*(n1(p.x*.02+uT*(.22+.5*uSt)+f*3.)-.5);
  float e=b*pr*al*ry*beat;E+=e;H+=e*smoothstep(.3,1.,al*(.35+uSt));Rd+=b*al*(exp(-d*d/(w*w*30.))-.0036)*(.35+.65*fa*rn);}
 E*=uA;
 float dn=(p0.y-uN+22.)/(60.+48.*uA),D=uDiff*exp(-dn*dn)*(.35+1.1*fb(p*.0085+vec2(uT*.003,0.)));
 // after the storm: patches that blink on and off every few seconds, each on its own beat
 if(uPatch>.01){vec2 z=vec2(p.x*.021-uT*.013,p.y*.03);float n=fb(z+5.),id=floor(n2(z*.6+20.)*7.)+floor(n2(z*.8+60.)*5.)*7.;float bk=.5+.5*sin(uT*(.55+.5*h1(id+3.))+6.28*h1(id));
  D+=uPatch*smoothstep(.47,.66,n)*(.25+.75*bk)*smoothstep(260.,60.,abs(p0.y-uN));}
 // what the ultraviolet cameras saw at 18:39, 20:01, 20:20 and 21:43 sets where the evening light was
 if(uUvOn>.01){vec2 g=vec2(p0.x/1800.+.5,.5-p0.y/1400.);vec2 cl=smoothstep(vec2(0.),vec2(.30),g)*smoothstep(vec2(1.),vec2(.70),g);float k=cl.x*cl.y;vec4 t=vec4(texture(uUv,g).rgb,texture(uUv4,g).r);float m=dot(t*t,uUw);
  float gain=.20+1.75*m;E=mix(E,E*gain+.03*uA*m*uRay,uUvOn*k);D=mix(D,D*(.3+1.2*m)+.040*m,uUvOn*k);Rd=mix(Rd,Rd*gain,uUvOn*k);}
 // what the night camera on Suomi NPP photographed at 4:06 am
 if(uDnbOn>.01){vec2 g=q/1000.*vec2(1.,-1.)+.5;vec2 cl=smoothstep(vec2(0.),vec2(.16),g)*smoothstep(vec2(1.),vec2(.84),g);float k=cl.x*cl.y*uDnbOn;float m=texture(uDnb,g).r;m=m*m;
  E=mix(E,1.55*m*(.75+.6*n1(p0.x*.4+uT*.5)*fa),k);D=mix(D,.20*m+.004,k);H=mix(H,m*.35,k);Rd=mix(Rd,m*.35,k);}
 float hd=clamp(H/(E/max(uA,.05)+.05),0.,1.);
 o=vec4(min(E,6.),min(D,4.),hd,min(Rd*uA,5.));}`;
/* 2. The curtains: walk each line of sight through the air from 88 to 420 km up, and add the light.
      Every point is traced down Earth's magnetic field to the footprint, so rays lean and meet overhead as they really do. */
const AUR=`uniform sampler2D uF;uniform vec2 uC;uniform float uS,uD,uTex,uAs;uniform vec2 uMd;uniform vec3 uSun;uniform float uGain;
const float RE=6371.;
vec2 aeqd(vec3 n){float s2=dot(n.xy,n.xy);return n.xy*RE*(1.+s2/6.+.075*s2*s2);}
vec4 foot(vec2 q,float hs){vec2 d=q-uC;float r=length(d)+1e-4;float ts=uTex*sqrt(1.+r*r/(uS*uS));float k=asinh(r/uS)*uAs;if(k>.995)return vec4(0.);return textureLod(uF,.5+.5*d/r*k,log2(max(hs/ts,1.)))*smoothstep(.995,.9,k);}
vec3 glow(vec3 P,float a,float hs){vec3 n=normalize(P+vec3(0,0,RE));vec2 q=aeqd(n)+uMd*(a-110.)/3.87;vec4 f=foot(q,hs);if(f.r+f.g+f.a<.0015)return vec3(0.);
 float k=f.b,lo=mix(107.,96.,k),x=a-lo;
 float g=smoothstep(-5.,7.,x)*exp(-max(x-6.,0.)/mix(30.,20.,k));                               // green: oxygen, just above the lower edge
 float gt=smoothstep(0.,30.,x)*exp(-max(x-30.,0.)/50.)*.10;                                     // and thinner, on up the ray
 float pk=exp(-(x+1.5)*(x+1.5)/34.)*k;                                                          // pink fringe: nitrogen, only where it hits hard
 float bl=smoothstep(-2.,34.,x)*exp(-max(x-34.,0.)/48.);                                          // blue-violet: nitrogen
 float rd=smoothstep(135.,215.,a)*exp(-max(a-225.,0.)/70.)*smoothstep(420.,330.,a);                                     // red: oxygen, very high
 vec3 s=P+vec3(0,0,RE);float ds=dot(s,uSun);float lit=ds>0.?1.:smoothstep(RE+18.,RE+70.,length(s-uSun*ds));   // tops still in sunlight turn violet
 vec3 c=f.r*(vec3(.16,1.,.30)*(g+gt)+vec3(1.,.13,.50)*pk*1.45+vec3(.20,.22,1.)*bl*.27)+f.g*(vec3(.20,1.,.34)*g*.8+vec3(.2,.26,1.)*bl*.12)+f.a*(vec3(1.,.07,.34)*rd*.105+vec3(.42,.22,1.)*lit*smoothstep(130.,190.,a)*exp(-max(a-200.,0.)/80.)*smoothstep(420.,320.,a)*.10);
 return c;}
vec3 aurora(vec3 o,vec3 d,int N,float jit){vec3 oc=o+vec3(0,0,RE);float b=dot(oc,d),c0=dot(oc,oc),h=sqrt(c0)-RE;const float A0=88.,A1=420.;vec3 s=vec3(0.);float fn=float(N);
 float dlo=b*b-c0+(RE+A0)*(RE+A0);bool chord=h>A0&&b<0.&&dlo<0.;
 if(chord){float dhi=b*b-c0+(RE+A1)*(RE+A1);if(dhi<0.)return s;float t0=max(-b-sqrt(dhi),0.),t1=-b+sqrt(dhi),dt=(t1-t0)/fn;for(int i=0;i<N;i++){float t=t0+(float(i)+jit)*dt;vec3 P=o+d*t;float a=length(P+vec3(0,0,RE))-RE;s+=glow(P,a,dt*.5)*dt;}return s*uGain;}
 bool down=h>A0&&b<0.;float a0=down?A0:max(h,A0),a1=down?min(h,A1):A1;if(a1-a0<1.)return s;
 for(int i=0;i<N;i++){float u=(float(i)+jit)/fn,a=a0+(a1-a0)*u*u*(.55+.45*u),da=(a1-a0)*(1.1*u+1.35*u*u)/fn;float q=sqrt(max(b*b-c0+(RE+a)*(RE+a),1e-3));float t=down?-b-q:-b+q;if(t<0.)continue;float dl=(RE+a)*da/q;vec3 P=o+d*t;float ez=(b+t)/(RE+a);float hs=dl*sqrt(max(1.-ez*ez,0.));s+=glow(P,a,hs*.24)*min(dl,60.);}
 return s*uGain;}`;
const SKYC=`uniform float uSa;uniform vec3 uSd;uniform vec3 uUp;
// night air, and what is left of the sunset
vec3 night(vec3 d){float e=dot(d,uUp),az=dot(normalize(d-uUp*e+1e-5),normalize(uSd-uUp*dot(uSd,uUp)+1e-5));float H=exp(-max(e,0.)*4.5),h2_=exp(-max(e,0.)*11.);
 vec3 c=vec3(.0016,.0023,.0044)+vec3(.0020,.0028,.0024)*H;
 float t1=smoothstep(-17.,-5.,uSa),t2=smoothstep(-12.,-2.,uSa),t3=smoothstep(-7.,1.,uSa);
 c+=vec3(.010,.022,.060)*t1*(.35+.65*H*(.6+.4*az));c+=vec3(.05,.10,.22)*t2*t2*(.5+.5*az*H+.3*H);c+=mix(vec3(.9,.30,.07),vec3(1.,.55,.24),e*4.)*h2_*pow(max(.5+.5*az,0.),3.)*(t1*.03+t2*.16+t3*.5);c+=vec3(.16,.27,.45)*t3*t3*.9;return c;}`;
const FS_AUR=NOISE+AUR+`in vec2 uv;out vec4 o;uniform vec3 uO;uniform mat3 uCam;uniform vec2 uTan;uniform float uFr,uHist;uniform int uSteps;uniform sampler2D uPrev;uniform mat3 uPcam;uniform vec2 uPtan;uniform vec2 uRes;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 c=(uv*2.-1.)*uTan;vec3 d=normalize(uCam*vec3(c,-1.));float j=fract(ign(gl_FragCoord.xy)+uFr*.61803399);
 vec3 oc=uO+vec3(0,0,RE);float b=dot(oc,d),e=b/length(oc),h=length(oc)-RE;vec3 s=vec3(0.);
 if(!(h<60.&&e<-.03))s=aurora(uO,d,uSteps,j);
 if(h<60.)s*=mix(vec3(.10,.07,.05),vec3(1.),smoothstep(-.03,.30,e));
 vec3 pd=transpose(uPcam)*d;vec2 pu=pd.xy/(-pd.z)/uPtan*.5+.5;if(uHist>0.&&pd.z<0.&&pu.x>0.&&pu.y>0.&&pu.x<1.&&pu.y<1.){vec3 p=texture(uPrev,pu).rgb;s=mix(s,p,uHist);}
 o=vec4(s,1.);}`;
/* 3. A small picture of the whole sky, used to light the snow and to fill the lakes */
const FS_PANO=NOISE+AUR+SKYC+`in vec2 uv;out vec4 o;uniform vec3 uO;uniform mat3 uB;uniform float uFr;uniform float uGlow[96];
void main(){float az=uv.x*6.2831853,el=(uv.y-.5)*3.14159265;vec3 l=vec3(cos(el)*sin(az),cos(el)*cos(az),sin(el));vec3 d=uB*vec3(l.xy,max(l.z,.004));d=normalize(d);
 vec3 s=aurora(uO,d,18,fract(h2(gl_FragCoord.xy)+uFr*.618))*mix(.12,1.,smoothstep(0.,.3,l.z))+night(d);float gi=az/6.2831853*96.;int i0=int(gi)%96;float g=mix(uGlow[i0],uGlow[(i0+1)%96],fract(gi));s+=vec3(1.,.55,.24)*.0032*g*exp(-max(l.z,0.)*9.);
 if(l.z<0.)s*=.75;o=vec4(s,1.);}`;
/* 4. The sky you look at */
const FS_SKY=NOISE+SKYC+`in vec2 uv;out vec4 o;uniform vec3 uO;uniform mat3 uCam,uB,uEq;uniform vec2 uTan;uniform sampler2D uAur,uMw,uDn;uniform float uGlow[96];uniform float uSpace,uEye,uPhoto;const float RE=6371.;
void main(){vec3 d=normalize(uCam*vec3((uv*2.-1.)*uTan,-1.));vec3 a=texture(uAur,uv).rgb;vec3 oc=uO+vec3(0,0,RE);float b=dot(oc,d),L=length(oc),h=L-RE,e=b/L;vec3 c=vec3(0.);
 vec3 q=transpose(uEq)*d;vec2 m=vec2(atan(q.y,q.x)/6.2831853,.5-asin(clamp(q.z,-1.,1.))/3.14159265);float mw=textureLod(uMw,m,0.).r;mw*=mw;float day=smoothstep(-14.,-6.,uSa);
 float disc=b*b-L*L+RE*RE;bool hit=b<0.&&disc>0.&&h>.5;
 if(!hit)c+=vec3(.0085,.0088,.0105)*mw*(1.-day)*(uSpace>.5?1.:smoothstep(-.02,.35,e));
 if(uSpace<.5||h<60.){float f=smoothstep(70.,12.,h);vec3 l=transpose(uB)*d;float g=0.;float gi=(atan(l.x,l.y)/6.2831853+1.)*96.;int i0=int(gi)%96;g=mix(uGlow[i0],uGlow[(i0+1)%96],fract(gi));if(!hit)c+=f*(night(d)+vec3(1.,.55,.24)*.0032*g*exp(-max(l.z,0.)*9.));}
 if(hit){float t=-b-sqrt(disc);vec3 n=normalize(oc+d*t);float fr=pow(clamp(1.-dot(n,-d),0.,1.),4.);c=vec3(.0012,.0022,.0042)+vec3(.004,.008,.014)*fr;if(uPhoto>.01){float s2=dot(n.xy,n.xy);vec2 g=n.xy*RE*(1.+s2/6.+.075*s2*s2)/1000.*vec2(1.,-1.)+.5;vec2 ed=smoothstep(vec2(0.),vec2(.12),g)*smoothstep(vec2(1.),vec2(.88),g);float m=texture(uDn,g).r;c=mix(c,vec3(.94,.98,1.)*m*m*m*.75,uPhoto*ed.x*ed.y);}}
 if(h>20.){float bb=-b;float mn=sqrt(max(L*L-b*b,0.))-RE;if(b<0.){c+=vec3(.010,.022,.012)*exp(-pow((mn-95.)/7.,2.))+vec3(.02,.035,.07)*exp(-max(mn,0.)/16.)*step(0.,mn)*(.25+day);}}
 o=vec4(c+a*(1.-uPhoto),1.);}`;
const VS_STAR=`layout(location=0) in vec3 p;layout(location=1) in vec2 mb;uniform mat4 uVP;uniform mat3 uEq;uniform vec3 uUp,uO;uniform float uPx,uT,uK,uSpace;out vec3 c;out float s;
void main(){vec3 d=uEq*p;float e=dot(d,uUp);gl_Position=uVP*vec4(d*1000.,0.);gl_Position.z=gl_Position.w*.99999;float m=mb.x,bv=mb.y;
 float tw=uSpace>.5?1.:1.+.35*sin(uT*(5.+fract(p.x*91.)*6.)+p.y*400.)*(1.-smoothstep(.1,.8,e));float ext=uSpace>.5?1.:exp(-.22*(1./(max(e,0.)+.06)-1.));float I=pow(10.,-.4*(m-1.2))*uK*tw*ext;
 float sz=clamp(1.2+1.15*pow(max(I,0.),.36),1.,6.5)*uPx;gl_PointSize=sz+1.;s=sz;float w=1.15*uPx;I*=(w*w)/(sz*sz)*2.2;
 c=mix(mix(vec3(.68,.79,1.),vec3(1.,.97,.93),clamp((bv+.2)/.7,0.,1.)),vec3(1.,.70,.45),clamp((bv-.5)/1.1,0.,1.))*I;if(e<-.02&&uSpace<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
FS_STAR=`in vec3 c;in float s;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*(s+1.)/s*2.;o=vec4(c*smoothstep(1.,.1,r),1.);}`;
const VS_LINE=`layout(location=0) in vec3 p;uniform mat4 uVP;uniform mat3 uEq;uniform vec3 uUp;out float a;void main(){vec3 d=uEq*p;a=smoothstep(-.01,.08,dot(d,uUp));gl_Position=uVP*vec4(d*1000.,0.);gl_Position.z=gl_Position.w*.99999;}`,FS_LINE=`in float a;out vec4 o;uniform float uK;void main(){o=vec4(vec3(.55,.75,1.)*a*uK,1.);}`;
/* the Moon and planets */
const VS_BODY=`uniform mat4 uVP;uniform vec3 uDir,uRt,uUpv;uniform float uSz;out vec2 q;void main(){vec2 c=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;q=c;gl_Position=uVP*vec4(uDir*1000.+(uRt*c.x+uUpv*c.y)*uSz*1000.,0.);gl_Position.z=gl_Position.w*.99998;}`,
FS_BODY=NOISE+`in vec2 q;out vec4 o;uniform float uKind,uSz,uRad,uB;uniform vec2 uSunp;uniform float uPh;uniform vec3 uCol;
void main(){float r=length(q)*uSz/uRad;vec3 c=vec3(0.);if(uKind<.5){vec2 p=q*uSz/uRad;float r2=dot(p,p),ed=smoothstep(1.04,.96,r);if(r<1.06){vec3 n=vec3(p,sqrt(max(1.-r2,0.)));vec3 L=normalize(vec3(uSunp*sqrt(1.-uPh*uPh),uPh));float l=clamp(dot(n,L)*3.,0.,1.);float mar=.82+.3*fb(p*2.3+4.)-.25*smoothstep(.45,.7,n2(p*1.7+11.));c=(vec3(1.,.96,.88)*l*mar*1.6+vec3(.028,.036,.05)*mar)*ed;}
  c+=vec3(1.,.93,.82)*(.030/(1.+r*r*.35)+.004/(1.+r*.25))*smoothstep(1.,.5,length(q));}
 else{c=uCol*(exp(-r*r*2.2)+.028/(1.+r*r*.6))*smoothstep(1.,.4,length(q));}
 o=vec4(c*uB,1.);}`;
/* 5. The ground at each stop: rings around your boots, fine near, coarse far */
const POLAR=`uniform sampler2D uH;uniform float uK;const float R0=.004;const float PI=3.14159265;
float ht(vec2 t){ivec2 s=textureSize(uH,0);t=t*vec2(s)-.5;vec2 f=fract(t);ivec2 i=ivec2(floor(t));
 #define T(a,b) (dot(texelFetch(uH,ivec2((i.x+a+s.x)%s.x,clamp(i.y+b,0,s.y-1)),0).rg*255.,vec2(256.,1.)))
 return mix(mix(T(0,0),T(1,0),f.x),mix(T(0,1),T(1,1),f.x),f.y)/65535.*PI-PI*.5;}
float rad(float s){return R0*(exp(uK*s)-1.);}
vec3 pt(vec2 t){float r=rad(t.y),a=t.x*2.*PI;return vec3(sin(a)*r,cos(a)*r,tan(ht(t))*r);}`;
const VS_GND=POLAR+`layout(location=0) in vec2 g;uniform mat4 uVP;uniform vec3 uO;uniform mat3 uB;out vec2 t;out vec3 P;void main(){t=g;P=pt(g);gl_Position=uVP*vec4(uB*(P-uO),1.);}`;
const LIGHT=`uniform sampler2D uPano;vec2 dirUv(vec3 d){return vec2(fract(atan(d.x,d.y)/6.2831853),asin(clamp(d.z,-1.,1.))/3.14159265+.5);}
vec3 irr(vec3 n){vec3 s=vec3(0.);for(int k=0;k<6;k++){float a=float(k)*1.0471976;s+=textureLod(uPano,vec2(float(k)/6.,.66),4.6).rgb*max(dot(n,vec3(.866*sin(a),.866*cos(a),.5)),0.);}for(int k=0;k<3;k++)s+=textureLod(uPano,vec2(float(k)/3.+.1,.87),4.6).rgb*max(n.z,0.)*.55;return s*.42;}`;
const FS_NRM=POLAR+`in vec2 uv;out vec4 o;void main(){vec2 t=uv;float r=rad(t.y);vec2 e=vec2(1.)/vec2(textureSize(uH,0))*vec2(1.,1.2);e.x*=max(1.,.0035/max(r,.002));vec3 a=pt(t+vec2(e.x,0.))-pt(t-vec2(e.x,0.)),b=pt(t+vec2(0.,e.y))-pt(t-vec2(0.,e.y));vec3 n=normalize(cross(b,a));if(n.z<0.)n=-n;o=vec4(sign(n.xy)*sqrt(abs(n.xy))*.5+.5,0.,1.);}`;
const FS_GND=NOISE+LIGHT+`in vec2 t;in vec3 P;out vec4 o;uniform sampler2D uH,uNr,uCo,uLm;uniform vec3 uO,uMoon;uniform float uMk,uT,uLamp,uFade;
void main(){float r=length(P.xy);vec2 nq=texture(uNr,t,-1.).rg*2.-1.;nq*=abs(nq);vec3 n=vec3(nq,sqrt(max(1.-dot(nq,nq),.0004)));
 vec3 al=textureLod(uCo,t,0.).rgb;al*=al;float wt=texture(uH,t).b;vec3 V=normalize(P-uO);float d=length(P-uO);
 float nr=smoothstep(.10,.004,r);float sn=smoothstep(.35,.6,al.g);
 if(nr>0.){vec2 q=P.xy*1000.;float k=nr*sn;vec2 g=vec2(fb(q*.9+vec2(.12,0.))-fb(q*.9-vec2(.12,0.)),fb(q*.9+vec2(0.,.12))-fb(q*.9-vec2(0.,.12)))*1.1+vec2(n2(q*.23+.3)-n2(q*.23-.3),n2(q*.23+vec2(3.,.3))-n2(q*.23+vec2(3.,-.3)))*.55;n=normalize(n-vec3(g,0.)*k);}
 if(sn>0.&&wt<.5){float o1=log2(max(r*1000.,6.)*.09),oi=floor(o1),of=o1-oi;vec2 q=P.xy*1000.;vec2 g=vec2(0.);for(int i=0;i<2;i++){float f=exp2(-(oi+float(i)))*1.15;vec2 z=vec2(q.x*f*.55+q.y*f*.25,q.y*f*1.15-q.x*f*.5);float w=i==0?1.-of:of;g+=w*vec2(fb(z+vec2(.25,0.))-fb(z-vec2(.25,0.)),fb(z+vec2(0.,.25))-fb(z-vec2(0.,.25)));}n=normalize(n-vec3(g*.42*sn*smoothstep(12.,1.5,r),0.));al*=1.-.16*sn*fb(q*.011+3.)*smoothstep(20.,2.,r);}
 vec3 L=irr(n);float lm=max(dot(n,uMoon),0.)*uMk;vec3 c=al*(L+vec3(.9,.95,1.)*lm);
 float lp=textureLod(uLm,t,0.).r;lp*=lp;c+=al*vec3(1.,.56,.22)*lp*uLamp;
 if(sn>.2&&r<.05){vec2 q=P.xy*1000.*34.;vec2 id=floor(q);float g=h2(id);vec3 h=normalize(vec3(h2(id+3.)-.5,h2(id+9.)-.5,.75));vec3 rf=reflect(V,h);float s=smoothstep(.985,1.,g)*smoothstep(.45,.1,length(fract(q)-.5));c+=s*textureLod(uPano,dirUv(rf),2.).rgb*2.2*smoothstep(.05,.006,r);}
 if(wt>.02){vec2 q=P.xy*1000.;float w1=.012;vec2 g=(vec2(n2(q*.5+uT*.5),n2(q*.5+40.-uT*.45))-.5)*.10+(vec2(n2(q*.07+uT*.2),n2(q*.07+90.-uT*.17))-.5)*.05;g/=1.+d*.6;vec3 wn=normalize(vec3(g,1.));vec3 rf=reflect(V,wn);rf.z=abs(rf.z)+.004;float f=.03+.97*pow(clamp(1.-dot(-V,wn),0.,1.),5.);vec3 w=textureLod(uPano,dirUv(normalize(rf)),1.2).rgb;float ff=smoothstep(.3,2.5,d);if(ff>0.){vec2 u=vec2(dirUv(rf).x,0.);vec3 m=vec3(0.);for(int i=0;i<4;i++){float fi=float(i);m+=textureLod(uPano,vec2(u.x,.515+.045*fi+.03*(n2(q*.02+fi*9.+uT*.05)-.5)),2.2).rgb;}w=mix(w,m*.25,ff*.75);}w=w*f+vec3(.0006,.0012,.0018);c=mix(c,w,wt);}
 float hz=1.-exp(-max(d-1.5,0.)/95.);vec3 hc=textureLod(uPano,vec2(dirUv(V).x,.512),2.5).rgb;c=mix(c,hc,hz*.8);if(!(dot(c,c)<1e6))c=vec3(0.);o=vec4(c,uFade);}`;
/* 6. The map: Iceland on the round Earth */
const VS_MAP=`layout(location=0) in vec2 g;uniform mat4 uVP;uniform vec3 uO;uniform sampler2D uH;uniform float uEx;uniform vec2 uHalf;out vec2 q;out vec3 P;const float RE=6371.;
void main(){q=g*uHalf;vec2 u=vec2(g.x*.5+.5,.5-g.y*.5);vec4 h=textureLod(uH,u,0.);float z=(h.r*65280.+h.g*255.)/20000.*uEx;float th=length(q)/RE;float s=th>1e-6?sin(th)/th:1.;vec2 xy=q*s;P=vec3(xy*(1.+z/RE),(RE+z)*cos(th)-RE);gl_Position=uVP*vec4(P-uO,1.);}`,
FS_MAP=NOISE+`in vec2 q;in vec3 P;out vec4 o;uniform sampler2D uNm,uCo,uLi,uF,uDn,uAur;uniform vec2 uHalf,uC,uRes;uniform float uS,uD,uSa,uPhoto,uEx,uFade,uLk;uniform vec3 uO;uniform vec2 uMd;
void main(){vec2 u=vec2(q.x/uHalf.x*.5+.5,.5-q.y/uHalf.y*.5);vec3 nm=texture(uNm,u).rgb;vec2 nn=(nm.rg-.502)*2.;vec3 n=vec3(nn,sqrt(max(1.-dot(nn,nn),.05)));
 vec3 al=texture(uCo,u).rgb;al*=al;float sea=nm.b;
 // light from the glow overhead: the footprint, blurred
 vec2 d=q-uC;float r=length(d)+1e-4,k=asinh(r/uS)/asinh(uD/uS);vec4 f=textureLod(uF,.5+.5*d/r*k,5.5),f2=textureLod(uF,.5+.5*(d+n.xy*70.)/r*k,4.8);vec3 L=vec3(.10,.55,.20)*(f.r*.8+f.g*.8)*.30+vec3(.10,.5,.18)*(f2.r+f2.g)*.22;
 float day=smoothstep(-14.,0.,uSa);vec3 amb=vec3(.034,.046,.075)*(.10+1.25*pow(clamp(dot(n,normalize(vec3(-.6,.5,.62))),0.,1.),1.6))+day*vec3(.10,.13,.22);
 vec3 c=al*(L*(.35+.65*n.z)+amb);c+=sea*vec3(.0008,.0016,.0030);
 float l=texture(uLi,u).r;float lb=textureLod(uLi,u,2.5).r;c+=(vec3(1.,.66,.30)*l*l*1.6+vec3(1.,.5,.18)*lb*.10)*uLk;
 if(uPhoto>.01){vec2 g=q/1000.*vec2(1.,-1.)+.5;float m=texture(uDn,g).r;c=mix(c,vec3(.94,.98,1.)*m*m*m*.75,uPhoto);}
 vec2 ed=smoothstep(vec2(1.),vec2(.84),abs(q/uHalf));c+=texture(uAur,gl_FragCoord.xy/uRes).rgb*(1.-uPhoto);o=vec4(c,uFade*ed.x*ed.y);}`;
/* 7. Two people, looking up. Soft round shapes, lit only by the sky */
const VS_US=`layout(location=0) in vec3 p;uniform mat4 uVP;uniform vec3 uO,uAt;uniform mat3 uB;out vec3 W;void main(){W=p*vec3(.95,.95,1.12)+vec3(0,0,1.0);gl_Position=uVP*vec4(uB*(uAt+W*.001-uO),1.);}`,
FS_US=NOISE+LIGHT+`in vec3 W;out vec4 o;uniform vec3 uO,uAt;uniform float uT,uHd,uMk;uniform vec3 uMoon;uniform mat4 uVP;uniform mat3 uB;
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float su(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float who(vec3 p,float s,float side,out float m){p/=s;float br=.006*sin(uT*1.3+side*2.);
 float legs=min(cap(p,vec3(-.09,0.,.05),vec3(-.08,.0,.82),.075,.10),cap(p,vec3(.10,.03,.05),vec3(.08,0.,.82),.075,.10));legs=min(legs,min(cap(p,vec3(-.09,.02,.05),vec3(-.095,.13,.045),.075,.06),cap(p,vec3(.10,.05,.05),vec3(.115,.16,.045),.075,.06)));
 float body=su(cap(p,vec3(0.,0.,.80),vec3(0.,-.02,1.36),.175,.165+br),cap(p,vec3(-.13,-.02,1.38),vec3(.13,-.02,1.38),.09,.09),.10);
 float arm=cap(p,vec3(-side*.20,-.02,1.38),vec3(-side*.27,.0,1.10),.070,.062);arm=min(arm,cap(p,vec3(-side*.27,.0,1.10),vec3(-side*.245,.10,.86),.062,.052));
 float hold=cap(p,vec3(side*.20,-.02,1.38),vec3(side*.285,-.01,1.10),.070,.060);hold=min(hold,cap(p,vec3(side*.285,-.01,1.10),vec3(side*.315,.03,.86),.060,.050));
 vec3 hc=vec3(0.,-.045,1.665);float head=length((p-hc)*vec3(1.,.92,.9))-.112;float hat=max(length((p-hc-vec3(0.,-.025,.025))*vec3(1.,.95,.95))-.128,-(p.z-hc.z)*.86+(p.y-hc.y)*.6-.02);float pom=length(p-hc-vec3(0.,-.10,.155))-.045;float neck=cap(p,vec3(0.,-.02,1.42),vec3(0.,-.03,1.56),.085,.075);
 float d=min(legs,su(body,min(arm,hold),.05));m=legs<body-.01?1.:2.;d=min(d,neck);if(head<d){d=head;m=3.;}float ht=min(hat,side>0.?pom:9.);if(ht<d){d=ht;m=4.;}return d*s;}
float mp(vec3 p,out float m){float c=cos(uHd),s=sin(uHd);p.xy=mat2(c,-s,s,c)*p.xy;float m1,m2;float a=who(p-vec3(-.315,0.,0.),1.02,1.,m1),b=who(p-vec3(.305,.03,0.),.93,-1.,m2);m=a<b?m1:m2+10.;return min(a,b);}
void main(){vec3 ro=(uO-uAt)*1000.,rd=normalize(W-ro);vec3 mn=vec3(-.95,-.95,-.12),mx=vec3(.95,.95,2.12),ta=(mn-ro)/rd,tb=(mx-ro)/rd,t0=min(ta,tb),t1=max(ta,tb);float t=max(max(t0.x,t0.y),max(t0.z,0.)),te=min(t1.x,min(t1.y,t1.z)),m,near=9.,d=1.;
 for(int i=0;i<70;i++){vec3 p=ro+rd*t;d=mp(p,m);near=min(near,d/max(t,.1));if(d<.0012*t||t>te)break;t+=d*.86;}
 if(t>te||d>.01*t)discard;vec3 p=ro+rd*t;vec2 e=vec2(.004,0.);float q;vec3 n=normalize(vec3(mp(p+e.xyy,q)-mp(p-e.xyy,q),mp(p+e.yxy,q)-mp(p-e.yxy,q),mp(p+e.yyx,q)-mp(p-e.yyx,q)));
 float who_=m>5.?1.:0.;m=mod(m,10.);vec3 al=m<1.5?vec3(.035,.04,.055):m<2.5?mix(vec3(.05,.09,.20),vec3(.34,.055,.06),who_):m<3.5?vec3(.52,.36,.28):mix(vec3(.45,.43,.40),vec3(.62,.58,.50),who_);
 float ao=clamp(.35+p.z*.55,0.,1.);float ph=sin(p.z*46.)*.5+.5;if(m>1.5&&m<2.5)n=normalize(n+vec3(0.,0.,(ph-.5)*.35));vec3 c=al*(irr(n)*ao+textureLod(uPano,vec2(.5,.8),8.).rgb*.25*(1.-n.z*.5)+vec3(1.)*max(dot(n,uMoon),0.)*uMk);
 float rim=pow(clamp(1.-dot(n,-rd),0.,1.),3.);c+=textureLod(uPano,dirUv(reflect(rd,n)),4.).rgb*rim*.55*ao;
 vec4 cp=uVP*vec4(uB*(uAt+p*.001-uO),1.);gl_FragDepth=clamp(cp.z/cp.w*.5+.5,0.,1.);o=vec4(c,1.);}`;
/* lamps */
const VS_LAMP=`layout(location=0) in vec4 a;uniform mat4 uVP;uniform vec3 uO;uniform mat3 uB;uniform float uPx;out float k;out float w;void main(){vec3 p=a.xyz-uO;gl_Position=uVP*vec4(uB*p,1.);float d=length(p);w=a.w;float s=clamp(.010/d*900.,.0,34.)*uPx;gl_PointSize=max(s,2.2*uPx);k=min(s/(2.2*uPx),1.);k*=k;}`,FS_LAMP=`in float k;in float w;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(mix(vec3(1.,.60,.26),vec3(1.,.86,.66),w)*(exp(-r*r*30.)*2.+exp(-r*r*4.)*.12)*max(k,.10),1.);}`;
/* 8. The last step: bloom, and either the camera's rich colors or the eye's quieter ones */
const FS_BLUR=`in vec2 uv;out vec4 o;uniform sampler2D uX;uniform vec2 uDx;void main(){vec3 c=texture(uX,uv).rgb*.227;c+=(texture(uX,uv+uDx*1.385).rgb+texture(uX,uv-uDx*1.385).rgb)*.316;c+=(texture(uX,uv+uDx*3.231).rgb+texture(uX,uv-uDx*3.231).rgb)*.0703;o=vec4(min(c,vec3(20.)),1.);}`;
const FS_END=NOISE+`in vec2 uv;out vec4 o;uniform sampler2D uX,uBl,uB2;uniform float uExp,uEye,uFr,uBlack;uniform vec2 uRes;
void main(){vec3 c=texture(uX,uv).rgb;vec3 b=texture(uBl,uv).rgb*.10+texture(uB2,uv).rgb*.11;c=c*.92+b;c*=uExp;
 float l=dot(c,vec3(.22,.68,.10));float sat=mix(1.42,mix(.30,.92,smoothstep(.02,.75,l)),uEye);c=max(mix(vec3(l)*mix(vec3(1.),vec3(.88,1.,1.12),uEye),c,sat),0.);c*=mix(1.,.62,uEye);
 // keep hue when bright: compress the brightest channel, then let it bleach a little
 float m=max(c.r,max(c.g,c.b))+1e-5;float k=(1.-exp(-m*1.25))/m;c*=k;c=mix(c,vec3(1.),smoothstep(.72,1.5,m*k*(.5+.5*k))*.35*smoothstep(1.2,4.,m));
 vec2 v=uv-.5;c*=1.-.32*dot(v,v)*1.6;c=pow(max(c,0.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.18);c+=(h2(gl_FragCoord.xy+fract(uFr*.137)*911.)-.5)*(1.6/255.+.010*(1.-uEye)*(1.-smoothstep(0.,.3,m)));o=vec4(c*(1.-uBlack),1.);}`;
