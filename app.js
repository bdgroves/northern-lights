window.__V='?v=c6212f6e';
'use strict';
/* March 1, 2017: the northern lights over Iceland, from what was measured that night.
   Frame G: kilometers, origin at sea level in the middle of Iceland (64.9 N, 18.9 W), x east, y north, z up, on a round Earth. */
const R=6371,D2=Math.PI/180,M0=[64.9,-18.9],$=q=>document.querySelector(q),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,f)=>a+(b-a)*f,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const v3={add:(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)],mul:(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]]};
const ecef=(la,lo)=>{la*=D2;lo*=D2;return[Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)]},enuB=(la,lo)=>{const u=ecef(la,lo),e=[-Math.sin(lo*D2),Math.cos(lo*D2),0];return{e,n:v3.cross(u,e),u}},B0=enuB(...M0),toG=v=>[v3.dot(v,B0.e),v3.dot(v,B0.n),v3.dot(v,B0.u)];
const llG=(la,lo,h=0)=>{const g=toG(ecef(la,lo));return[g[0]*(R+h),g[1]*(R+h),g[2]*(R+h)-R]},basisG=(la,lo)=>{const b=enuB(la,lo);return[...toG(b.e),...toG(b.n),...toG(b.u)]};   // columns: east, north, up
const cv=$('#gl'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__SHOT});
const FLT=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));if(gl)gl.getExtension('OES_texture_float_linear');
function prog(vs,fs,name){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(name+': '+gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(name+': '+gl.getProgramInfoLog(p));
 const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');U[k]={l:gl.getUniformLocation(p,a.name),t:a.type,n:a.size}}return{p,U}}
let unit=0;function use(P,u){gl.useProgram(P.p);unit=0;set(P,u)}
function set(P,u){for(const k in u){const x=P.U[k];if(!x)continue;const v=u[k];switch(x.t){case gl.FLOAT:x.n>1?gl.uniform1fv(x.l,v):gl.uniform1f(x.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(x.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(x.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(x.l,v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(x.l,false,v);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(x.l,false,v);break;case gl.INT:gl.uniform1i(x.l,v);break;case gl.SAMPLER_2D:gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,v);gl.uniform1i(x.l,unit++);break}}}
function tex(w,h,o={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,o.f||gl.RGBA16F,w,h,0,gl.RGBA,o.f===gl.RGBA8?gl.UNSIGNED_BYTE:gl.HALF_FLOAT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,fb,w,h}}
const kill=o=>{if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.fb)}};
const V=window.__V||'',BASE=window.__BASE||'';let loadedBytes=0;
async function img(u,o={}){let r;for(let k=0;k<4;k++){try{r=await fetch(BASE+u+V);if(r.ok)break}catch(e){}await new Promise(f=>setTimeout(f,500*(k+1)))}if(!r||!r.ok)throw Error('Could not load '+u);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,b);const near=o.near;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,near?gl.NEAREST:o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(o.mip)gl.generateMipmap(gl.TEXTURE_2D);const out={t,w:b.width,h:b.height};
 if(o.keep){const c=document.createElement('canvas');c.width=b.width;c.height=b.height;const x=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});x.drawImage(b,0,0);out.px=x.getImageData(0,0,b.width,b.height).data}b.close();return out}
const quad=()=>{gl.bindVertexArray(VA0);gl.drawArrays(gl.TRIANGLES,0,3)},VS='out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}';let VA0;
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
/* ---------- data and scene ---------- */
let D,P={},T_={},FBO={},stop=null,STOP={},loading={};
const PH=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<820;
const HALF=[292,225],KPOL=Math.log(170000/4+1);
const MN=[Math.sin(-25*D2),Math.cos(-25*D2)],MD=[Math.sin(-13.4*D2),Math.cos(-13.4*D2)];   // toward the auroral oval's pole; and along the compass needle
const LRV=(()=>{const g=llG(64.18,-21.70);return[g[0],g[1]]})();
function buffers(){VA0=gl.createVertexArray();
 const mk=(arr,idx,attrs,stride)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);for(const [i,n,o] of attrs){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,o*4)}if(idx){const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}gl.bindVertexArray(null);return va};
 // rings around the viewer, in 16 slices so only what is in view is drawn
 const lo=lv<4,NA=lo?768:1152,NR=lo?320:460,v=new Float32Array((NA+1)*NR*2);let k=0;for(let j=0;j<NR;j++)for(let i=0;i<=NA;i++){v[k++]=i/NA;v[k++]=(j+.5)/NR}
 const SL=16,per=NA/SL,ix=new Uint32Array(NA*(NR-1)*6);k=0;for(let s=0;s<SL;s++)for(let j=0;j<NR-1;j++)for(let i=s*per;i<(s+1)*per;i++){const a=j*(NA+1)+i;ix[k++]=a;ix[k++]=a+1;ix[k++]=a+NA+1;ix[k++]=a+1;ix[k++]=a+NA+2;ix[k++]=a+NA+1}
 T_.gnd=mk(v,ix,[[0,2,0]],2);T_.gn=per*(NR-1)*6;T_.sl=SL;
 const W=PH?460:760,H=Math.round(W*HALF[1]/HALF[0]),m=new Float32Array(W*H*2),mi=new Uint32Array((W-1)*(H-1)*6);k=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++){m[k++]=i/(W-1)*2-1;m[k++]=1-j/(H-1)*2}k=0;for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i;mi[k++]=a;mi[k++]=a+W;mi[k++]=a+1;mi[k++]=a+1;mi[k++]=a+W;mi[k++]=a+W+1}
 T_.map=mk(m,mi,[[0,2,0]],2);T_.mapn=mi.length;
 const c=[];for(const f of [[0,1,2],[1,2,0],[2,0,1]])for(const s of [-1,1]){const q=(a,b)=>{const p=[0,0,0];p[f[0]]=s;p[f[1]]=a;p[f[2]]=b;return p};c.push(...q(-1,-1),...q(1,-1),...q(1,1),...q(-1,-1),...q(1,1),...q(-1,1))}T_.box=mk(new Float32Array(c),null,[[0,3,0]],3);T_.boxn=36;T_.mk=mk}
/* how much each machine can draw: pixels (millions), share of them for the lights, steps through the air, size of the footprint, how many frames one footprint takes, smoothing */
const LV=[[.42,.40,20,640,6,0],[.62,.40,24,768,5,0],[.90,.40,28,896,4,2],[1.2,.42,33,1024,3,2],[1.6,.45,40,1152,2,4],[2.1,.47,48,1408,2,4],[2.8,.50,58,1536,1,4]];
let FT=0,strips=1,msaa=4,capMP=2,lv=(()=>{if(!gl)return 3;const x=gl.getExtension('WEBGL_debug_renderer_info'),r=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'';return PH?3:/swiftshader|llvmpipe|basic render/i.test(r)?1:/intel/i.test(r)&&!/arc/i.test(r)?2:/nvidia|geforce|radeon rx|apple m/i.test(r)?5:4})();
function setLevel(n){lv=clamp(n,0,LV.length-1);const L=LV[lv];capMP=L[0];qA=L[1];stepsA=L[2];strips=L[4];msaa=L[5];if(FT!==L[3]){FT=L[3];kill(FBO.foot);kill(FBO.back);FBO.foot=tex(FT,FT,{mip:1});FBO.back=tex(FT,FT,{mip:1});T_.fc=null;T_.cy=null}sizeUp(1)}
async function boot(progress){D=await(await fetch(BASE+'data.json'+V)).json();P.foot=prog(VS,FS_FOOT,'foot');P.aur=prog(VS,FS_AUR,'aur');P.pano=prog(VS,FS_PANO,'pano');P.sky=prog(VS,FS_SKY,'sky');P.star=prog(VS_STAR,FS_STAR,'star');P.line=prog(VS_LINE,FS_LINE,'line');P.body=prog(VS_BODY,FS_BODY,'body');P.gnd=prog(VS_GND,FS_GND,'gnd');P.nrm=prog(VS,FS_NRM,'nrm');P.map=prog(VS_MAP,FS_MAP,'map');P.us=prog(VS_US,FS_US,'us');P.lamp=prog(VS_LAMP,FS_LAMP,'lamp');P.blur=prog(VS,FS_BLUR,'blur');P.end=prog(VS,FS_END,'end');buffers();progress(.15);
 const st=fetch(BASE+'stars.bin'+V).then(r=>r.arrayBuffer()).then(b=>{const a=new Int16Array(b),n=a.length/5,f=new Float32Array(n*5);for(let i=0;i<n;i++){f[i*5]=a[i*5]/32767;f[i*5+1]=a[i*5+1]/32767;f[i*5+2]=a[i*5+2]/32767;f[i*5+3]=a[i*5+3]/1000;f[i*5+4]=a[i*5+4]/1000}T_.star=T_.mk(f,null,[[0,3,0],[1,2,3]],5);T_.starn=n});
 let done=0;const L=[['mw','milkyway.jpg',{rep:1}],['mapc','map.jpg',{mip:1}],['maph','map-h.png',{near:1}],['nm','map-n.jpg',{mip:1}],['li','lights.jpg',{mip:1}],['uv','uv.png'],['uv4','uv4.png'],['dnb','aurora-0406.jpg'],['raw','night-0406.jpg']];
 await Promise.all([st,...L.map(async([k,u,o])=>{T_[k]=(await img(u,o)).t;progress(.15+.45*(++done/L.length))})]);
 {const q=[],e=([a,d])=>[Math.cos(d*D2)*Math.cos(a*D2),Math.cos(d*D2)*Math.sin(a*D2),Math.sin(d*D2)];for(const [,ls] of D.lines)for(const l of ls)for(let i=0;i<l.length-1;i++){const a=e(l[i]),b=e(l[i+1]),m=(f,s)=>{const A=s?b:a,B=s?a:b;return A.map((v,k)=>v*(1-f)+B[k]*f)},g=Math.min(.3,.009/Math.hypot(...a.map((v,k)=>v-b[k])));q.push(...m(g,0),...m(g,1))}T_.line=T_.mk(new Float32Array(q),null,[[0,3,0]],3);T_.linen=q.length/3}
 T_.black=(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t})();
 FBO.pano=tex(PH?256:384,PH?128:192,{mip:1,rep:1});setLevel(window.__SHOT?6:lv)}
function loadStop(k){if(STOP[k])return Promise.resolve(STOP[k]);return loading[k]=loading[k]||(async()=>{const s=D.stops[k],[h,c,l,x]=await Promise.all([img(k+'-h.png',{near:1,keep:1}),img(k+'-c.jpg'),s.lamps?img(k+'-l.jpg'):null,s.lamps?fetch(BASE+k+'-x.json'+V).then(r=>r.json()):null]);
 const o={k,h,c,l,B:basisG(s.lat,s.lon),T:llG(s.lat,s.lon,s.z/1000),glow:new Float32Array(s.glow.map(v=>v*(k==='reykjavik'?.18:1))),s};{const t=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,6,gl.RGB10_A2,h.w,h.h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,h.w,h.h);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);use(P.nrm,{uH:h.t,uK:KPOL});quad();gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);o.n=t}
 if(x){o.lamp=T_.mk(new Float32Array(x.flat()),null,[[0,4,0]],4);o.lampn=x.length}
 const px=h.px,W=h.w,H=h.h;o.at=(xm,ym)=>{const r=Math.hypot(xm,ym)/1000,a=(Math.atan2(xm,ym)/(2*Math.PI)+1)%1,sx=a*W-.5,sy=Math.log(r/.004+1)/KPOL*H-.5,i=Math.floor(sx),j=clamp(Math.floor(sy),0,H-2),f=sx-i,g=clamp(sy-j),q=(i,j)=>{const p=(j*W+((i+W)%W))*4;return px[p]*256+px[p+1]};const v=mix(mix(q(i,j),q(i+1,j),f),mix(q(i,j+1),q(i+1,j+1),f),g);return Math.tan(v/65535*Math.PI-Math.PI/2)*r*1000};   // height below the eye, m
 // keep only the last few places in memory
 const old=Object.keys(STOP).filter(q=>q!=='thingvellir'&&q!==stop?.k);if(old.length>(PH?1:2)){const q=old[0],z=STOP[q];for(const t of [z.h.t,z.c.t,z.l&&z.l.t,z.n])if(t)gl.deleteTexture(t);delete STOP[q];delete loading[q]}
 return STOP[k]=o})().catch(e=>{loading[k]=null;throw e})}
/* ---------- the night, minute by minute ---------- */
const at=(a,t)=>{const x=clamp((t-D.t0)/D.dt,0,a.length-1.001),i=Math.floor(x);return mix(a[i],a[i+1],x-i)},hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const UVT=[18.66,20.02,20.35,21.73];
function director(t,ta,c){const A=at(D.A,t),S=at(D.S,t),N=at(D.N,t),u={uA:.34+1.15*A,uSt:clamp(.12+S*1.05,0,1.15),uN:N+16,uRay:clamp(.55+.5*S+.2*A),uDiff:.030+.075*A,uPatch:sm(25.3,27.2,t)*(1-sm(30.3,31.3,t))*(.16+.30*A),uOmega:sm(24.4,26.4,t),uUvOn:sm(18.1,18.6,t)*(1-sm(21.8,22.4,t))*.9,uDnbOn:sm(27.72,28.02,t)*(1-sm(28.2,28.6,t))};
 const w=[0,0,0,0];let i=UVT.findIndex(x=>x>t);if(i<0)w[3]=1;else if(i===0)w[0]=1;else{const f=sm(0,1,(t-UVT[i-1])/(UVT[i]-UVT[i-1]));w[i-1]=1-f;w[i]=f}u.uUw=w;
 // whirls: they come and go along the brightest curtain, stronger when the needle was jumping
 const V=[],mx=(c[0]-LRV[0])*MN[1]-(c[1]-LRV[1])*MN[0];for(let j=0;j<10;j++){const life=26+34*hash(j*3.1),q=ta/life+hash(j*7.7)*9,n=Math.floor(q),f=q-n,s=n*13+j*101,big=j<3;const env=Math.sin(Math.PI*f)**2;V.push(mx+(hash(s+1)-.5)*(big?900:420)+ta*.0,u.uN+(hash(s+2)-.45)*(big?130:80),(big?55+75*hash(s+3):9+22*hash(s+3)),(hash(s+4)<.5?-1:1)*env*(big?1.1+1.6*S:1.4+3.4*S)*(.35+.9*clamp(A*1.4+S*.5)))}
 u.uV=new Float32Array(V);return u}
/* ---------- sun, moon, stars ---------- */
function heavens(t){const g=(D.gst0+(t-18)*15.0410686*D2),c=Math.cos(g),s=Math.sin(g),eqG=v=>toG([v[0]*c+v[1]*s,-v[0]*s+v[1]*c,v[2]]),x=clamp((t-18)*2,0,28.999),i=Math.floor(x),f=x-i,dir=n=>{const a=D.eph[n][i],b=D.eph[n][i+1],ra=mix(a[0],b[0],f)*D2,de=mix(a[1],b[1],f)*D2;return v3.norm(eqG([Math.cos(de)*Math.cos(ra),Math.cos(de)*Math.sin(ra),Math.sin(de)]))};
 return{eq:new Float32Array([...eqG([1,0,0]),...eqG([0,1,0]),...eqG([0,0,1])]),dir}}
/* ---------- camera ---------- */
const cam={O:[0,0,900],F:[0,0,-1],U:[0,1,0],fov:55,space:1,local:[0,0,0]};
const headG=(B,az,el)=>v3.mul(B,[Math.sin(az)*Math.cos(el),Math.cos(az)*Math.cos(el),Math.sin(el)]);
function matrices(asp){const f=v3.norm(cam.F),r=v3.norm(v3.cross(f,cam.U)),u=v3.cross(r,f),M=new Float32Array([...r,...u,-f[0],-f[1],-f[2]]),tv=Math.tan(cam.fov*D2/2),tan=[tv*asp,tv],n=cam.space?Math.max(.5,cam.alt*.02):.0009,fa=cam.space?9000:420,V=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,0,0,0,1],p=[1/tan[0],0,0,0,0,1/tan[1],0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0],m=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=p[k*4+j]*V[i*4+k];m[i*4+j]=s}return{M,VP:m,tan}}
/* ---------- one frame ---------- */
let W=1,H=1,qA=.45,stepsA=40,hist=0,frame=0,prevM=null,eye=0,eyeT=0,expo=1,black=1,photo=0,showUs=1,stars=1,nameT=0,MS=null;
function sizeUp(force){const w=innerWidth,h=innerHeight,mx=1.75;let p=Math.min(devicePixelRatio||1,mx,Math.sqrt(capMP*1e6/(w*h)));if(window.__PR)p=window.__PR;const nw=Math.max(2,Math.round(w*p)),nh=Math.max(2,Math.round(h*p));if(nw===W&&nh===H&&!force)return;W=nw;H=nh;cv.width=W;cv.height=H;for(const k of ['a0','a1','hd','b0','b1','c0','c1'])kill(FBO[k]);if(MS){gl.deleteFramebuffer(MS.fb);gl.deleteRenderbuffer(MS.c);gl.deleteRenderbuffer(MS.d)}
 const aw=Math.ceil(W*qA),ah=Math.ceil(H*qA);FBO.a0=tex(aw,ah);FBO.a1=tex(aw,ah);FBO.hd=tex(W,H);FBO.b0=tex(W>>2,H>>2);FBO.b1=tex(W>>2,H>>2);FBO.c0=tex(W>>4||1,H>>4||1);FBO.c1=tex(W>>4||1,H>>4||1);
 let n=Math.min(msaa,gl.getParameter(gl.MAX_SAMPLES));const mk=n=>{const c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),fb=gl.createFramebuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA16F,W,H);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);return{fb,c,d,ok:gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE}};MS=mk(n);if(!MS.ok)MS=mk(0);prevM=null}
const to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f.fb);gl.viewport(0,0,f.w,f.h)};
function draw(t,ta,moving){frame++;const s=stop,sp=cam.space,Os=v3.add(cam.O,[0,0,R]),L=v3.len(Os);cam.alt=L-R;const up=sp?v3.norm(Os):s.B.slice(6),hv=heavens(t),sun=hv.dir('Sun'),sa=Math.asin(clamp(v3.dot(sun,up),-1,1))/D2;eye+=(eyeT-eye)*.08;
 // footprint, centered under the camera
 const n=v3.norm(Os),gc=[n[0]*R,n[1]*R].map(v=>v*(1+(n[0]*n[0]+n[1]*n[1])/6)),uS=clamp(cam.alt*1.1,46,1500),uD=1700,dir=director(t,ta,gc);
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);// the footprint is drawn in strips over a few frames, then swapped in whole
 const jump=!T_.fc||Math.abs(t-T_.ft)>.03;T_.ft=t;if(!T_.cy||jump)T_.cy={i:0,gc,uS,uTex:uS*Math.asinh(uD/uS)*2/FT,dir,ta:ta%7200};{const y=T_.cy;to(FBO.back);gl.enable(gl.SCISSOR_TEST);use(P.foot,{...y.dir,uC:y.gc,uS:y.uS,uD,uTex:y.uTex,uT:y.ta,uMn:MN,uLrv:LRV,uUv:T_.uv,uUv4:T_.uv4,uDnb:T_.dnb});for(let q=jump?strips:1;q>0;q--){const y0=Math.floor(y.i*FT/strips),y1=Math.floor((y.i+1)*FT/strips);gl.scissor(0,y0,FT,y1-y0);quad();y.i++}gl.disable(gl.SCISSOR_TEST);
 if(y.i>=strips){gl.bindTexture(gl.TEXTURE_2D,FBO.back.t);gl.generateMipmap(gl.TEXTURE_2D);const f=FBO.foot;FBO.foot=FBO.back;FBO.back=f;T_.fc=[y.gc,y.uS,y.uTex,1/Math.asinh(uD/y.uS)];T_.cy=null}}
 const F={uF:FBO.foot.t,uC:T_.fc[0],uS:T_.fc[1],uD,uTex:T_.fc[2],uAs:T_.fc[3],uMd:MD,uSun:sun,uGain:.0165},SK={uSa:sa,uSd:sun,uUp:up},glow=s?s.glow:new Float32Array(96),fr=frame%64;
 if(!sp&&(lv>3||frame%2||T_.ps!==s||jump)){T_.ps=s;to(FBO.pano);use(P.pano,{...F,...SK,uO:cam.O,uB:s.B,uFr:fr,uGlow:glow});quad();gl.bindTexture(gl.TEXTURE_2D,FBO.pano.t);gl.generateMipmap(gl.TEXTURE_2D)}
 const {M,VP,tan}=matrices(W/H),a=FBO.a0,b=FBO.a1;to(a);use(P.aur,{...F,uO:cam.O,uCam:M,uTan:tan,uFr:fr,uSteps:stepsA+(sp?8:0),uPrev:b.t,uPcam:prevM?prevM.M:M,uPtan:prevM?prevM.tan:tan,uHist:prevM&&!moving?.80:0,uRes:[a.w,a.h]});quad();FBO.a0=b;FBO.a1=a;prevM={M,tan};
 gl.bindFramebuffer(gl.FRAMEBUFFER,MS.fb);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.depthMask(false);const B=s?s.B:new Float32Array([1,0,0,0,1,0,0,0,1]);
 use(P.sky,{...SK,uO:cam.O,uCam:M,uB:B,uEq:hv.eq,uTan:tan,uAur:a.t,uMw:T_.mw,uGlow:glow,uSpace:sp?1:0,uEye:eye,uPhoto:sp?photo:0,uDn:T_.raw});quad();
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);const dayk=1-sm(-13,-5.5,sa),px=Math.max(1,H/900);
 if(dayk>.01){use(P.star,{uVP:VP,uEq:hv.eq,uUp:up,uO:cam.O,uPx:px,uT:ta%600,uK:1.5*dayk*stars,uSpace:sp?1:0});gl.bindVertexArray(T_.star);gl.drawArrays(gl.POINTS,0,T_.starn);if(names===true&&!sp&&mode==='free'){use(P.line,{uVP:VP,uEq:hv.eq,uUp:up,uK:.10*dayk});gl.bindVertexArray(T_.line);gl.drawArrays(gl.LINES,0,T_.linen)}}
 const bodies=[['Moon',0,.26*2.6,.26,[1,1,1],5],['Venus',1,.75,.075,[1,.97,.90],34],['Mars',1,.36,.045,[1,.62,.38],5],['Jupiter',1,.52,.055,[1,.92,.80],9]];gl.bindVertexArray(VA0);
 for(const [nm,kind,sz,rad,col,br] of bodies){const d=hv.dir(nm),e=v3.dot(d,up);if(e<-.03&&!sp)continue;const rt=v3.norm(v3.cross(d,[0,0,1])),uu=v3.cross(rt,d),x=[v3.dot(sun,rt),v3.dot(sun,uu)],l=Math.hypot(...x),ph=v3.dot(sun,d),k=kind?1:1,ext=sp?1:Math.exp(-.24*(1/(Math.max(e,0)+.05)-1));if(sp&&nm!=='Moon')continue;use(P.body,{uVP:VP,uDir:d,uRt:rt,uUpv:uu,uSz:sz*D2*(kind?px*.9:1.25)*4*(kind?1:.9),uRad:rad*D2*(kind?1:1.25),uKind:kind,uSunp:[x[0]/l,x[1]/l],uPh:-ph,uCol:col,uB:br*ext*(kind?.35+.65*sm(3,-6,sa):1)});gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);gl.depthMask(true);
 const moon=hv.dir('Moon');
 if(sp){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);use(P.map,{uVP:VP,uO:cam.O,uH:T_.maph,uNm:T_.nm,uCo:T_.mapc,uLi:T_.li,uF:FBO.foot.t,uDn:T_.raw,uAur:a.t,uRes:[W,H],uHalf:HALF,uC:T_.fc[0],uS:T_.fc[1],uD,uSa:sa,uPhoto:photo,uEx:mix(1,2.2,sm(40,300,cam.alt)),uFade:1,uLk:mix(.6,1.25,sm(80,600,cam.alt))*(photo>.5?.0:1)});gl.bindVertexArray(T_.map);gl.drawElements(gl.TRIANGLES,T_.mapn,gl.UNSIGNED_INT,0);gl.disable(gl.BLEND)}
 if(!sp){const lm=[v3.dot(moon,B.slice(0,3)),v3.dot(moon,B.slice(3,6)),v3.dot(moon,B.slice(6))],mk=.020*sm(-.01,.12,lm[2]),c={uVP:VP,uO:cam.local,uB:B,uPano:FBO.pano.t,uMoon:lm,uMk:mk};
  use(P.gnd,{...c,uH:s.h.t,uK:KPOL,uNr:s.n,uCo:s.c.t,uLm:s.l?s.l.t:T_.black,uT:ta%3600,uLamp:.62,uFade:1});gl.bindVertexArray(T_.gnd);const f=[v3.dot(cam.F,B.slice(0,3)),v3.dot(cam.F,B.slice(3,6)),v3.dot(cam.F,B.slice(6))],hd=Math.atan2(f[0],f[1]),hf=Math.atan(tan[0]*1.15)+Math.PI/T_.sl+.12,all=Math.abs(f[2])>.72||Math.hypot(cam.local[0],cam.local[1],cam.local[2])>.0003||tan[0]>1.6;
  for(let i=0;i<T_.sl;i++){const a=(i+.5)/T_.sl*2*Math.PI;let d=Math.abs(((a-hd)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);if(all||d<hf/Math.max(Math.cos(Math.asin(clamp(f[2],-1,1))),.35))gl.drawElements(gl.TRIANGLES,T_.gn,gl.UNSIGNED_INT,i*T_.gn*4)}
  if(showUs&&s.us){use(P.us,{...c,uAt:s.us.at,uHd:s.us.hd,uT:ta%600});gl.bindVertexArray(T_.box);gl.drawArrays(gl.TRIANGLES,0,T_.boxn)}
  if(s.lamp){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);use(P.lamp,{...c,uPx:px});gl.bindVertexArray(s.lamp);gl.drawArrays(gl.POINTS,0,s.lampn);gl.disable(gl.BLEND)}}
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,MS.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FBO.hd.fb);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
 const bl=(src,A,Bb)=>{to(Bb);use(P.blur,{uX:src,uDx:[1.4/A.w,0]});quad();to(A);use(P.blur,{uX:Bb.t,uDx:[0,1.4/A.h]});quad()};bl(FBO.hd.t,FBO.b0,FBO.b1);bl(FBO.b0.t,FBO.c0,FBO.c1);bl(FBO.c0.t,FBO.c0,FBO.c1);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);use(P.end,{uX:FBO.hd.t,uBl:FBO.b0.t,uB2:FBO.c0.t,uExp:expo*(sp?1.5:1.95),uEye:eye,uFr:fr,uBlack:black,uRes:[W,H]});quad();return{VP,up,hv,sa,dir}}
/* ---------- where the camera is, the guided night, and the controls ---------- */
const NIGHT=[19,32.4];let mode='intro',T=19.6,ta=600,playing=true,rate=0,hd=.4,el=.4,drag=null,fly=null,last=0,shot=-1,shotT=0,lookV=[0,0],gyro=null,orb={az:200,el:38,r:1250,c:[-60,-20]},zoom=1,names=false,slowN=0;
const hm=t=>{const h=((t%24)+24)%24,m=Math.floor(h*60+.001),H=Math.floor(m/60),p=H>=12?'pm':'am';return(H%12||12)+':'+String(m%60).padStart(2,'0')+' '+p},dateOf=t=>t<24?'March 1, 2017':'March 2, 2017';
const spaceCam=o=>{const c=llG(...inv(o.c)),n=v3.norm(v3.add(c,[0,0,R])),e=v3.norm(v3.cross([0,1,0],n)),N=v3.cross(n,e),a=o.az*D2,h=o.el*D2,d=v3.norm([0,1,2].map(i=>n[i]*Math.sin(h)+(e[i]*Math.sin(a)+N[i]*Math.cos(a))*Math.cos(h)));return{O:v3.add(c,d,o.r),F:d.map(v=>-v),U:n}};
function inv(q){const r=Math.hypot(...q),th=r/R;if(r<1e-6)return M0;const la0=M0[0]*D2,sa=q[0]/r,ca=q[1]/r,la=Math.asin(Math.sin(la0)*Math.cos(th)+Math.cos(la0)*Math.sin(th)*ca),lo=M0[1]*D2+Math.atan2(sa*Math.sin(th)*Math.cos(la0),Math.cos(th)-Math.sin(la0)*Math.sin(la));return[la/D2,lo/D2]}
function setGround(s,h,e,loc=[0,0,0]){cam.space=0;cam.local=loc;cam.O=v3.add(s.T,v3.mul(s.B,loc));cam.F=headG(s.B,h,e);cam.U=s.B.slice(6);if(Math.abs(e)>1.45)cam.U=headG(s.B,h,e+Math.PI/2)}
function placeUs(s){if(s.us)return;const [a,d]=s.s.us,x=Math.sin(a*D2)*d,y=Math.cos(a*D2)*d;s.us={at:[x/1000,y/1000,(s.at(x,y)-.03)/1000],hd:-s.s.hd*D2-.15}}
const seePill=b=>{const p=b.parentElement;if(p.scrollWidth>p.clientWidth)p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})};
async function goto(k,opt={}){const s=await loadStop(k);placeUs(s);for(const b of document.querySelectorAll('#places button')){const on=b.dataset.k===k;b.setAttribute('aria-pressed',on);if(on)seePill(b)}if(stop===s&&!cam.space&&!fly){return s}
 const h=(opt.hd??s.s.hd)*D2,e=(opt.el??s.s.el)*D2;if(cam.space||opt.air){stop=s;fly={t:0,d:opt.d||7,s,a:{O:cam.O.slice(),F:v3.norm(cam.F),U:cam.U.slice()},h,e}}else{await fade(1);stop=s;hd=h;el=e;setGround(s,hd,el);prevM=null;await fade(0)}say(opt.say);return s}
let fadeTo=0;const fade=v=>new Promise(r=>{fadeTo=v;setTimeout(r,v?420:60)});
function rise(){const f=spaceCam(orb);if(!cam.space&&stop){fly={t:0,d:6.5,up:1,s:stop,a:{O:cam.O.slice(),F:v3.norm(cam.F),U:cam.U.slice()},b:f}}else Object.assign(cam,f,{space:1})}
function stepFly(dt){const f=fly;f.t+=dt/f.d;const x=clamp(f.t),s=f.s;if(f.up){const u=x*x*x*(x*(6*x-15)+10),h=Math.exp(mix(Math.log(.004),Math.log(v3.len(v3.add(f.b.O,s.T,-1))),u)),dir=v3.norm(v3.add(f.b.O,s.T,-1)),up=s.B.slice(6),d=v3.norm(v3.mix(up,dir,sm(.25,.95,x))),O=v3.add(s.T,d,h);cam.O=O;const F=v3.norm(v3.mix(f.a.F,f.b.F,sm(.05,.85,x)));cam.F=F;cam.U=v3.norm(v3.mix(f.a.U,f.b.U,x));cam.space=h>26?1:0;cam.local=v3.mul([s.B[0],s.B[3],s.B[6],s.B[1],s.B[4],s.B[7],s.B[2],s.B[5],s.B[8]],v3.add(O,s.T,-1));if(x>=1){fly=null;cam.space=1}return}
 const u=1-Math.pow(1-x,3.2),D0=v3.add(f.a.O,s.T,-1),L=v3.len(D0),up=s.B.slice(6),back=headG(s.B,f.h+Math.PI,0),end=v3.norm(v3.add(up.map(v=>v*.34),back)),h=Math.exp(mix(Math.log(L),Math.log(.0005),u)),d=v3.norm(v3.mix(D0.map(v=>v/L),end,sm(.35,.98,u)));let O=v3.add(s.T,d,x>=1?0:h);const F1=headG(s.B,f.h,f.e),tgt=v3.norm(v3.add(s.T,O,-1));cam.F=v3.norm(v3.mix(v3.mix(f.a.F,tgt,sm(0,.25,x)),F1,sm(.55,.97,x)));cam.U=v3.norm(v3.mix(f.a.U,up,sm(.1,.7,x)));cam.O=O;cam.space=h>26?1:0;cam.local=v3.mul([s.B[0],s.B[3],s.B[6],s.B[1],s.B[4],s.B[7],s.B[2],s.B[5],s.B[8]],v3.add(O,s.T,-1));if(x>=1){fly=null;hd=f.h;el=f.e}}
/* the guided night. t: clock at the start and end of the shot; look: heading and height, start to end */
const S_=[
 {d:12,t:[19.05,19.25],space:{az:196,el:33,r:1500,c:[-70,-10]},to:{az:188,el:36,r:1180},h:'March 1, 2017',p:'Seven in the evening. Three days ago Reykjavík got its deepest February snow on record. Tonight it’s clear, and a fast wind from the Sun has just reached us.'},
 {d:19,t:[19.25,19.62],go:'thingvellir',look:[[250,15],[238,19]],fly:7.5,h:'Þingvellir',p:'We logged a geocache right here, on the lip of the cliff. In the southwest, a thin Moon hangs with Venus and Mars.'},
 {d:20,t:[19.62,20.15],look:[[318,17],[372,22]],h:'The first ones',p:'After 7:30 the needle at the observatory outside Reykjavík starts to swing. Green curtains come up in the north.'},
 {d:20,t:[20.2,20.6],look:[[372,22],[318,24]],h:'8:20 pm',p:'A big fold of light sits just northwest of Iceland. An ultraviolet camera on a passing satellite scanned it at this minute.'},
 {d:23,t:[22.35,22.85],k:'holmsheidi',look:[[344,10],[374,27]],h:'Where we stood',p:'Hólmsheiði, on the dark edge of Reykjavík, as best we remember. Those lights are the prison. By half past ten the curtains are nearly overhead.'},
 {d:18,t:[23.12,23.4],k:'reykjavik',look:[[9,8],[31,12]],h:'By the water',p:'The bay picks it up too. Out there tonight, the crew of a boat writes that the sky is “on green fire with pinks in between.”'},
 {d:26,t:[23.72,24.2],k:'holmsheidi',look:[[380,46],[520,72]],h:'Straight up',p:'Around midnight, the strongest of the night. Every ray leans toward one spot just south of overhead. That’s Earth’s magnetic field, seen from underneath.'},
 {d:21,t:[24.367,24.6],k:'holmsheidi',look:[[205,30],[246,38]],clip:'c0022',off:2.6,h:'The real sound of it',p:'At 12:22 am a NASA probe was flying through this same storm, 18,900 miles up. These chirps are the radio waves it picked up, turned straight into sound.'},
 {d:12,t:[28.06,28.102],up:1,space:{az:180,el:62,r:1150,c:[-80,-30]},to:{az:180,el:80,r:1050},h:'4:06 am, from space',p:'The Suomi NPP satellite crosses right over Reykjavík and photographs the lights. This is its picture.',photo:[0,1]},
 {d:13,t:[28.102,28.115],space:{az:180,el:80,r:1050,c:[-80,-30]},to:{az:172,el:44,r:900},h:'The same swirls',p:'Here they are again, stood back up at their real height. The biggest one is right over southwest Iceland.',photo:[1,0]},
 {d:17,t:[29.2,29.6],go:'holmsheidi',look:[[352,13],[376,22]],fly:6.5,h:'We were there',p:'It keeps going until the first light of morning.'}];
const TOT=S_.reduce((a,s)=>(s.a=a,a+s.d),0);let gt=0;
function say(h,p){const c=$('#cap');if(!h){c.classList.remove('on');return}$('#c-t').textContent=h;$('#c-p').textContent=p||'';c.classList.add('on')}
function guided(dt){gt+=dt;if(gt>=TOT){toFree();return}let i=S_.findIndex(s=>gt<s.a+s.d);const s=S_[i],x=clamp((gt-s.a)/s.d);if(i!==shot){shot=i;say();playClip(s.clip,s.off);setTimeout(()=>{if(shot===i&&mode==='relive')say(s.h,s.p)},s.go||s.up?2600:900);for(const n of S_.slice(i+1,i+3))if(n.k)loadStop(n.k).catch(()=>{});if(s.go){loadStop(s.go).then(o=>{placeUs(o);if(shot===i&&mode==='relive'){stop=o;fly={t:0,d:s.fly,s:o,a:{O:cam.O.slice(),F:v3.norm(cam.F),U:cam.U.slice()},h:s.look[0][0]*D2,e:s.look[0][1]*D2}}}).catch(oops)}else if(s.look){const k=s.k||'thingvellir';if(stop?.k!==k){black=1;loadStop(k).then(o=>{placeUs(o);if(shot===i&&mode==='relive'&&!cam.space){stop=o;prevM=null}}).catch(oops)}}else if(s.up){orb={...s.space};fly={t:0,d:6,up:1,s:stop,a:{O:cam.O.slice(),F:v3.norm(cam.F),U:cam.U.slice()},b:spaceCam(orb)}}}
 T=mix(s.t[0],s.t[1],x);photo=s.photo?mix(s.photo[0],s.photo[1],s.up?sm(.62,.78,x):sm(.22,.5,x)):0;const e=x*x*(3-2*x);
 if(s.space&&!fly){const a=s.space,b=s.to;orb={az:mix(a.az,b.az,e),el:mix(a.el,b.el,e),r:mix(a.r,b.r,e),c:a.c};if(!s.up||true)Object.assign(cam,spaceCam(orb),{space:1})}
 else if(s.look&&!fly&&stop&&!cam.space){const k=s.fly?clamp((gt-s.a-s.fly)/(s.d-s.fly)):x,q=k*k*(3-2*k);hd=mix(s.look[0][0],s.look[1][0],q)*D2+lookV[0];el=mix(s.look[0][1],s.look[1][1],q)*D2+lookV[1];if(!drag){lookV[0]*=.985;lookV[1]*=.985}setGround(stop,hd,clamp(el,-.6,1.55))}
 const cut=x>.955&&S_[i+1]&&!S_[i+1].go&&!S_[i+1].up&&(S_[i+1].t[0]-s.t[1]>.15||S_[i+1].look&&s.look&&S_[i+1].look[0][0]!==s.look[1][0]);fadeTo=cut||s.look&&!s.go&&stop?.k!==(s.k||'thingvellir')?1:0}
/* ---------- free time ---------- */
const RATES=[['Hold the clock',0],['Slowly',1/60],['Fast',1/8]];
function free(dt){if(playing&&!document.activeElement?.matches?.('#clock')){T+=dt/60*(rate===1?1.6:7);if(T>NIGHT[1])T=NIGHT[0]}
 if(fly)return;if(cam.space){photo+=((names===2?1:0)-photo)*.05;Object.assign(cam,spaceCam(orb),{space:1})}else if(stop){photo=0;if(gyro&&!drag){hd=gyro.h;el=gyro.e}setGround(stop,hd,clamp(el,-.7,1.55))}}
function ui(m){mode=m;document.body.dataset.mode=m;$('#intro').hidden=m!=='intro';$('#bar').hidden=m!=='relive';$('#free').hidden=m!=='free';$('#modes').hidden=m==='intro';$('#m-r').setAttribute('aria-pressed',m==='relive');$('#m-f').setAttribute('aria-pressed',m==='free')}
function startRelive(){SPC.free=false;$('#b-sp').setAttribute('aria-pressed','false');playClip();gt=0;shot=-1;stop=null;cam.space=1;fly=null;playing=true;names=false;ui('relive');$('#play').focus({preventScroll:true});marks();syncPlay()}
async function toFree(k){say();playClip();ui('free');lookV=[0,0];photo=0;fadeTo=0;names=false;marks();$('#satb').setAttribute('aria-pressed','false');if(!stop||k||cam.space){fly=null;await goto(k||'holmsheidi',{d:6})}T=clamp(T,...NIGHT);syncPlay()}
function above(){if(cam.space&&!fly)return;say();for(const b of document.querySelectorAll('#places button')){b.setAttribute('aria-pressed',b.id==='up');if(b.id==='up')seePill(b)}orb={az:190,el:46,r:Math.max(1150,1150/Math.min(1,innerWidth/innerHeight)*.72),c:[-60,-20]};rise()}
const syncPlay=()=>{for(const [b,s] of [[$('#play'),''],[$('#fplay'),'the clock']]){b.textContent=playing?'❚❚':'►';b.setAttribute('aria-label',(playing?'Pause ':'Play ')+s)}};
const oops=e=>{$('#err').hidden=false;$('#err').textContent='Something didn’t load. Check your connection and reload the page. ('+e.message.slice(0,120)+')';console.error(e)};
/* ---------- names in the sky and on the map ---------- */
const LB={};function marks(){const L=$('#labels');L.innerHTML='';for(const k in LB)delete LB[k];if(mode!=='free')return;if(cam.space||fly?.up){for(const k in D.stops){const s=D.stops[k],b=document.createElement('button'),n=document.createElement('span');b.type='button';n.textContent=s.n;b.append(n);b.onclick=()=>goto(k);L.append(b);LB[k]={e:b,g:llG(s.lat,s.lon,1.2)}}}
 else if(names)for(const [n,ra,de] of [['Polaris',37.95,89.26],['Big Dipper',185,57],['Cassiopeia',14,60],['Orion',84,3],['Capella',79.2,46],['Vega',279.2,38.8],['Moon'],['Venus'],['Mars'],['Jupiter'],['Sirius',101.3,-16.7],['Pleiades',56.8,24.1],['Gemini',113,27],['Leo',160,17],['Arcturus',213.9,19.2]]){const b=document.createElement('span');b.textContent=n;b.className='st';L.append(b);LB[n]={e:b,ra,de}}
 if(mode==='free'&&names===true&&!cam.space&&stop?.k==='holmsheidi')for(const [n,la,lo,h] of [['IKEA, 7 miles that way',64.07445,-21.92003,.05],['The prison',64.0995,-21.6963,.118]]){const b=document.createElement('span');b.textContent=n;b.className='st pl';L.append(b);LB[n]={e:b,g:llG(la,lo,h),near:1}}}
function labels(o){const w=innerWidth,h=innerHeight,m=o.VP,put=[];for(const k in LB){const l=LB[k];let v,vis=true;if(l.g){v=v3.add(l.g,cam.O,-1);vis=l.near?!cam.space:!fly&&cam.space}else{const d=l.ra!==undefined?v3.norm([0,1,2].map(i=>o.hv.eq[i]*Math.cos(l.de*D2)*Math.cos(l.ra*D2)+o.hv.eq[3+i]*Math.cos(l.de*D2)*Math.sin(l.ra*D2)+o.hv.eq[6+i]*Math.sin(l.de*D2))):o.hv.dir(k);v=d.map(x=>x*100);vis=v3.dot(d,o.up)>.02&&o.sa<-5}const X=m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],Y=m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],Z=m[3]*v[0]+m[7]*v[1]+m[11]*v[2]+m[15];vis=vis&&Z>0&&Math.abs(X/Z)<1.05&&Math.abs(Y/Z)<1.02;l.e.style.opacity=vis?1:0;l.e.style.visibility=vis?'visible':'hidden';if(!vis)continue;const x=(X/Z*.5+.5)*w,y=(.5-Y/Z*.5)*h;if(l.g&&!l.near)put.push({l,x,y,w:l.w||(l.w=l.e.offsetWidth)});else l.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
 put.sort((a,b)=>b.y-a.y);const done=[];for(const p of put){let up=24;for(let n=0;n<14;n++){const t=p.y-up-22;if(done.some(q=>Math.abs(q.x-p.x)<(q.w+p.w)/2-4&&Math.abs(q.t-t)<23))up+=8;else break}done.push({x:p.x,w:p.w,t:p.y-up-22});p.l.up=p.l.up===undefined?up:p.l.up+(up-p.l.up)*.2;p.l.e.style.setProperty('--h',p.l.up.toFixed(1)+'px');p.l.e.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`}}
/* ---------- the needle: magnetometer trace under the clock ---------- */
function needle(){const c=$('#needle'),r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);if(!r.width)return;c.width=r.width*k;c.height=r.height*k;const x=c.getContext('2d');x.scale(k,k);const W=r.width,H=r.height,X=t=>(t-NIGHT[0])/(NIGHT[1]-NIGHT[0])*W;x.clearRect(0,0,W,H);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7dffb0');g.addColorStop(1,'#7dffb022');x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i++){const t=NIGHT[0]+i/W*(NIGHT[1]-NIGHT[0]);x.lineTo(i,H-2-at(D.A,t)/1.25*(H-6))}x.lineTo(W,H);x.closePath();x.fillStyle=g;x.fill();x.fillStyle='#ced8de';x.font='500 12px Figtree,system-ui,sans-serif';for(const h of W>520?[20,22,24,26,28,30]:[20,24,28]){x.fillRect(X(h),H-4,1,4)}}
let sndOn=false,AC=null,SN={},SPC={c:null,t0:0,src:null,buf:{},free:false,wait:0};
/* Sound. Wind and a quiet chord, made here. Faint crackles, made here too, that come when the needle jumps: people do report them on cold still nights.
   And the real thing: radio waves the two Van Allen Probes picked up that same night, turned straight into sound. */
function setSound(on){if(on&&!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const n=AC.createBuffer(1,AC.sampleRate*6,AC.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.985+(Math.random()*2-1)*.06;d[i]=b}const m=AC.createGain();m.gain.value=0;m.connect(AC.destination);SN.m=m;const am=AC.createGain();am.connect(m);SN.am=am;const src=AC.createBufferSource();src.buffer=n;src.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=320;f.Q.value=.5;const g=AC.createGain();g.gain.value=.5;src.connect(f).connect(g).connect(am);src.start();SN.f=f;SN.g=g;SN.p=[];const rv=AC.createConvolver(),ir=AC.createBuffer(2,AC.sampleRate*4,AC.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,2.6)}rv.buffer=ir;rv.connect(am);SN.rv=rv;
  for(const [fr,v] of [[73.42,.08],[110,.055],[146.83,.038],[220,.022],[277.18,.012],[329.63,.010]]){const o=AC.createOscillator(),o2=AC.createOscillator(),a=AC.createGain();o.type='sine';o2.type='triangle';o.frequency.value=fr;o2.frequency.value=fr*1.003;a.gain.value=0;const l=AC.createBiquadFilter();l.frequency.value=900;o.connect(a);o2.connect(a);a.connect(l).connect(rv);o.start();o2.start();SN.p.push({a,v,ph:Math.random()*6.28,s:.05+Math.random()*.09})}
  const sg=AC.createGain();sg.gain.value=.9;sg.connect(m);SN.sp=sg;
  // a handful of crackles and one-off pops to draw from
  SN.cr=[];for(let k=0;k<9;k++){const pop=k>5,L=pop?.09:.25+Math.random()*.6,u=AC.createBuffer(1,Math.ceil(L*AC.sampleRate),AC.sampleRate),q=u.getChannelData(0),N=pop?1:6+Math.floor(Math.random()*26);for(let e=0;e<N;e++){const at0=pop?0:Math.floor(Math.pow(Math.random(),1.4)*(L-.03)*AC.sampleRate),dec=(pop?.011:.0009+.0035*Math.random())*AC.sampleRate,amp=pop?1:.2+.8*Math.pow(Math.random(),2),w=6.283*(pop?700+500*Math.random():1800+3800*Math.random())/AC.sampleRate;for(let i=0;i<dec*7&&at0+i<q.length;i++)q[at0+i]+=amp*Math.exp(-i/dec)*(.55*Math.sin(w*i)+.45*(Math.random()*2-1))}SN.cr.push(u)}}
 if(!AC)return;if(on)AC.resume();sndOn=on;SN.m.gain.cancelScheduledValues(AC.currentTime);SN.m.gain.setTargetAtTime(on?.85:0,AC.currentTime,.4);$('#b-snd').setAttribute('aria-pressed',on);if(on&&SPC.c)voice();if(!on)setTimeout(()=>{if(!sndOn)AC.suspend()},1800)}
function crackle(S,A){const u=SN.cr[Math.floor(Math.random()*SN.cr.length)],s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain(),l=AC.createBiquadFilter();s.buffer=u;s.playbackRate.value=.8+Math.random()*.5;l.type='lowpass';l.frequency.value=2600+2600*Math.random();g.gain.value=(.035+.10*S+.03*A)*(.4+.6*Math.random());if(p.pan)p.pan.value=Math.random()*1.7-.85;s.connect(l).connect(g).connect(p);p.connect(SN.am);const r=AC.createGain();r.gain.value=.5;p.connect(r);r.connect(SN.rv);s.start()}
function hum(now,dt){spec(now);if(!sndOn)return;const A=at(D.A,T),S=at(D.S,T),t=AC.currentTime;SN.am.gain.setTargetAtTime(SPC.c?.22:1,t,.7);SN.g.gain.setTargetAtTime(cam.space?.05:.32+.16*Math.sin(now*.23)+.1*Math.sin(now*.61),t,.6);SN.f.frequency.setTargetAtTime(280+90*Math.sin(now*.17),t,.8);SN.p.forEach((p,i)=>p.a.gain.setTargetAtTime(p.v*(.25+.9*A)*(i>3?.2+S:1)*(.55+.45*Math.sin(now*p.s*6.28+p.ph)),t,1.2));
 if(!cam.space&&!fly&&Math.random()<dt*(.05+1.1*S*S+.35*S)*(sm(19.4,19.8,T)))crackle(S,A)}
/* the recordings */
async function voice(){const c=SPC.c;if(!c||!sndOn)return;try{const b=SPC.buf[c.id]||(SPC.buf[c.id]=await fetch(BASE+c.id+'.mp3'+V).then(r=>r.arrayBuffer()).then(a=>new Promise((y,n)=>AC.decodeAudioData(a,y,n))));if(SPC.c!==c||!sndOn)return;hush();const off=Math.max(0,performance.now()/1000-SPC.t0);if(off>c.d-.3)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=0;g.gain.setTargetAtTime(1,AC.currentTime,.25);s.connect(g);g.connect(SN.sp);const r=AC.createGain();r.gain.value=.10;g.connect(r);r.connect(SN.rv);s.start(0,off);SPC.src={s,g}}catch(e){delete SPC.buf[c.id]}}
function hush(){const q=SPC.src;if(q&&AC){q.g.gain.setTargetAtTime(0,AC.currentTime,.15);try{q.s.stop(AC.currentTime+.9)}catch(e){}}SPC.src=null}
function playClip(id,off=0){const c=id&&D.clips.find(q=>q.id===id);if(!c){SPC.c=null;hush();$('#spec').hidden=true;return}const nw=SPC.c!==c;SPC.c=c;SPC.t0=performance.now()/1000-off;if(nw){$('#spec img').src=BASE+c.id+'.jpg'+V;$('#spec img').alt=(c.id[0]==='w'?'Lightning whistlers':'Rising chirps')+' drawn as a picture: time runs left to right, pitch from low to high';$('#spec figcaption').innerHTML='<b>'+(c.id[0]==='w'?'Lightning, heard from space':'Chorus, heard from space')+'</b>'+hm(c.t)+' · Van Allen Probe '+c.p+' · '+c.mi.toLocaleString('en-US')+' miles up'}$('#spec').hidden=false;voice()}
const near=t=>D.clips.reduce((a,c)=>Math.abs(c.t-t)<Math.abs(a.t-t)?c:a);
function spec(){const c=SPC.c;if(SPC.free&&mode==='free'){const n=near(T);if(n!==c){if(!SPC.wait)SPC.wait=performance.now();if(!c||performance.now()-SPC.wait>700){SPC.wait=0;playClip(n.id)}}else SPC.wait=0}if(!SPC.c)return;const x=performance.now()/1000-SPC.t0;$('#spec i').style.left=clamp(x/SPC.c.d)*100+'%';if(x>SPC.c.d+1.1&&(SPC.free||playing))playClip(SPC.c.id)}
function spaceOn(v){SPC.free=v;$('#b-sp').setAttribute('aria-pressed',v);if(!v)playClip();else{if(!sndOn)setSound(true);playClip(near(T).id)}}
/* ---------- input ---------- */
const ptr=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{if(mode==='intro')return;cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];if(gyro){gyro=null;$('#b-gy').setAttribute('aria-pressed','false')}});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoomBy(pinch/d);pinch=d;return}const k=cam.fov*D2/innerHeight,dx=e.clientX-o[0],dy=e.clientY-o[1];if(cam.space){orb.az+=dx*.25;orb.el=clamp(orb.el+dy*.2,12,89)}else if(mode==='relive'){lookV[0]-=dx*k;lookV[1]+=dy*k}else{hd-=dx*k/Math.max(.35,Math.cos(el));el=clamp(el+dy*k,-.7,1.55)}});
const pu=e=>{ptr.delete(e.pointerId);if(!ptr.size)drag=null;pinch=0};cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
const zoomBy=f=>{if(cam.space)orb.r=clamp(orb.r*f,320,3200);else zoom=clamp(zoom/f,.7,3)};cv.addEventListener('wheel',e=>{e.preventDefault();if(mode!=='intro')zoomBy(Math.exp(e.deltaY*.0011))},{passive:false});
addEventListener('keydown',e=>{if(e.target.matches('input,dialog *')||e.metaKey||e.ctrlKey)return;const k=e.key;if(k===' '&&!e.target.matches('button,a')){e.preventDefault();playing=!playing;syncPlay()}else if(mode==='relive'&&(k==='ArrowLeft'||k==='ArrowRight')&&!e.shiftKey){skip(k==='ArrowRight'?1:-1)}else if(k.startsWith('Arrow')&&mode!=='intro'){e.preventDefault();const s=.06/zoom;if(cam.space){orb.az+=k==='ArrowLeft'?-4:k==='ArrowRight'?4:0;orb.el=clamp(orb.el+(k==='ArrowUp'?3:k==='ArrowDown'?-3:0),12,89)}else{hd+=k==='ArrowLeft'?-s:k==='ArrowRight'?s:0;el=clamp(el+(k==='ArrowUp'?s:k==='ArrowDown'?-s:0),-.7,1.55)}}else if(k==='f'){window.__fps=!window.__fps;$('#fps').hidden=!window.__fps}else if(k==='+'||k==='=')zoomBy(.85);else if(k==='-')zoomBy(1.18)});
function skip(d){const i=clamp((shot<0?0:shot)+d,0,S_.length-1);seek(S_[i].a+.01)}
function seek(g){const i=S_.findIndex(s=>g<s.a+s.d),s=S_[i<0?S_.length-1:i];gt=g;fly=null;if(s!==S_[shot]){shot=-1;if(s.space&&!s.up){cam.space=1}if(s.look&&!s.go){loadStop(s.k||'thingvellir').then(o=>{placeUs(o);stop=o;cam.space=0;setGround(o,s.look[0][0]*D2,s.look[0][1]*D2)}).catch(oops)}if(s.go){cam.space=1;Object.assign(cam,spaceCam({az:190,el:40,r:900,c:[-60,-20]}))}if(s.up&&!stop){cam.space=1;loadStop('thingvellir').then(o=>{stop=o})}}}
async function tilt(){if(gyro){gyro=null;$('#b-gy').setAttribute('aria-pressed','false');return}try{if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return}catch(e){return}let off=null;const on=e=>{if(e.beta===null)return;const a=e.alpha*D2,b=e.beta*D2,g=e.gamma*D2,o=(screen.orientation?.angle||0)*D2,cA=Math.cos(a),sA=Math.sin(a),cB=Math.cos(b),sB=Math.sin(b),cG=Math.cos(g),sG=Math.sin(g);const f=[-(cA*sG+cG*sA*sB),-(sA*sG-cA*cG*sB),-cB*cG];const h=Math.atan2(f[0],f[1]),E=Math.asin(clamp(f[2],-1,1));if(e.webkitCompassHeading!==undefined&&off===null&&Math.abs(E)<1.2)off=0;if(off===null)off=hd-h;const real=h+off;if(!gyro){gyro={h:real,e:E}}else{let d=real-gyro.h;d=Math.atan2(Math.sin(d),Math.cos(d));gyro.h+=d*.25;gyro.e+=(E-gyro.e)*.25}};if(!window.__gy){window.__gy=1;addEventListener('deviceorientation',e=>{if(window.__gyOn)window.__gyOn(e)})}window.__gyOn=on;gyro=null;$('#b-gy').setAttribute('aria-pressed','true');setTimeout(()=>{if(!gyro)$('#b-gy').setAttribute('aria-pressed','false')},900)}
/* ---------- loop ---------- */
let fA=[];
function tick(now){if(window.__SHOT&&window.__ready)return;now/=1000;const raw=now-(last||now),dt=Math.min(.1,raw);last=now;if(document.hidden){prevM=null;requestAnimationFrame(tick);return}
 adapt(raw);step(dt,now);if(window.__fps){fpsN++;if(now-fpsT>1){$('#fps').textContent=Math.round(fpsN/(now-fpsT))+' frames a second, level '+lv+', '+W+'×'+H;fpsN=0;fpsT=now}}requestAnimationFrame(tick)}
function step(dt,now){if(playing||mode!=='relive')ta+=dt*(mode==='free'?(rate===2&&playing?5:2.2):3.4);if(fly)stepFly(dt);
 if(mode==='intro'){T=22.85+.2*Math.sin(now*.05);Object.assign(cam,spaceCam({az:196+Math.sin(now*.03)*9,el:29,r:innerWidth<innerHeight?1750:1350,c:innerWidth<innerHeight?[-40,-420]:[-150,-240]}),{space:1})}else if(mode==='relive'){if(playing)guided(dt);else if(stop&&!cam.space&&!fly){setGround(stop,hd+0,clamp(el,-.6,1.55))}}else free(dt);
 const asp=innerWidth/innerHeight,bf=cam.space?46:asp<1?74:asp<1.4?66:58;cam.fov+=(clamp(2*Math.atan(Math.tan(bf*D2/2)/zoom)/D2,14,96)-cam.fov)*.2;black+=(fadeTo-black)*Math.min(1,dt*7);sizeUp();
 if(window.__skip)return;const o=draw(T,ta,!!fly);labels(o);hum(now,dt);
 const tx=hm(T);if($('#h-c').textContent!==tx){$('#h-c').textContent=$('#clock-o').textContent=tx;$('#h-d').textContent=dateOf(T);$('#clock').setAttribute('aria-valuetext',tx+', '+dateOf(T))}if(mode==='relive'){$('#prog b').style.transform=`scaleX(${gt/TOT})`;$('#seek').value=gt/TOT*1000}else if(mode==='free'&&document.activeElement!==$('#clock'))$('#clock').value=T;$('#hand').style.left=((T-NIGHT[0])/(NIGHT[1]-NIGHT[0])*100)+'%';
}
/* keep it smooth: each machine finds the most detail it can draw at full speed */
let good=0,top_=6,again=0,calm=0,skipN=3,was=0,lock=false,fpsN=0,fpsT=0;
function adapt(raw){if(raw<=0||lock||window.__SHOT)return;if(raw>.6){fA=[];skipN=6;return}   // a pause that long is the browser resting a covered window, not a slow machine
 if(skipN>0){skipN--;return}fA.push(raw);if(fA.length<(raw>.12?3:raw>.045?8:30))return;const m=fA.sort((x,y)=>x-y)[fA.length>>1];fA=[];
 if(was>.030&&was<.036&&m>.030&&m<.036){setLevel(Math.min(lv+2,PH?3:4));lock=true;return}   // a screen held to 30 frames a second, not a slow one
 if(m>.0235&&lv>0){top_=Math.min(top_,lv-1);was=m;good=0;setLevel(lv-(m>.15?3:m>.055?2:1));skipN=4}else if(m<.0178&&lv<Math.min(top_,PH?4:6)){if(++good>=4){good=0;was=0;setLevel(lv+1);skipN=4}}else if(m<.0178&&lv===top_&&again<2&&lv<(PH?4:6)){if(++calm>=20){calm=0;again++;top_++}}else good=calm=0}
/* ---------- start ---------- */
(async()=>{if(!gl||!FLT){$('#start').textContent='This browser can’t draw it';$('#err').hidden=false;$('#err').textContent='This page needs WebGL 2. Try a current version of Chrome, Edge, Safari or Firefox.';return}
 try{sizeUp(1);const pg=f=>{$('#start').textContent='Loading the night… '+Math.round(f*100)+'%'};await boot(pg);const pl=$('#places');const u=document.createElement('button');u.type='button';u.className='p';u.id='up';u.textContent='From above';u.onclick=()=>{names=false;$('#b-nm').setAttribute('aria-pressed','false');$('#satb').hidden=false;above();marks()};for(const k in D.stops){const b=document.createElement('button');b.type='button';b.className='p';b.dataset.k=k;b.textContent=D.stops[k].n;b.onclick=()=>{photo=0;names=false;$('#satb').hidden=true;$('#satb').setAttribute('aria-pressed','false');goto(k).then(()=>{marks();say(D.stops[k].n,D.stops[k].d);clearTimeout(say.t);say.t=setTimeout(()=>{if(mode==='free')say()},6500)}).catch(oops)};pl.append(b)}pl.append(u);
 requestAnimationFrame(t=>{last=0;tick(t)});fadeTo=0;await loadStop('thingvellir');placeUs(STOP.thingvellir);pg(1);$('#start').textContent='Take us back';$('#start').disabled=$('#start2').disabled=false}catch(e){oops(e);return}
 $('#start').onclick=()=>{setSound(true);startRelive()};$('#start2').onclick=()=>{T=23.75;toFree('holmsheidi')};$('#m-r').onclick=startRelive;$('#m-f').onclick=()=>toFree();$('#play').onclick=$('#fplay').onclick=()=>{playing=!playing;syncPlay()};$('#prev').onclick=()=>skip(-1);$('#next').onclick=()=>skip(1);$('#seek').oninput=e=>seek(e.target.value/1000*(TOT-.5));
 $('#clock').min=NIGHT[0];$('#clock').max=NIGHT[1];$('#clock').oninput=e=>{T=+e.target.value;if(names===2){names=false;$('#satb').setAttribute('aria-pressed','false')}};$('#clock').onchange=e=>e.target.blur();
 $('#b-eye').onclick=e=>{eyeT=eyeT?0:1;e.currentTarget.setAttribute('aria-pressed',!!eyeT)};$('#b-us').onclick=e=>{showUs=showUs?0:1;e.currentTarget.setAttribute('aria-pressed',!!showUs)};$('#b-nm').onclick=e=>{names=names===true?false:true;e.currentTarget.setAttribute('aria-pressed',names);marks()};$('#satb').onclick=e=>{if(names===2){names=false}else{names=2;T=28.1;playing=false;syncPlay();orb={az:180,el:84,r:1200,c:[-60,-20]}}e.currentTarget.setAttribute('aria-pressed',names===2)};
 $('#b-snd').onclick=()=>setSound(!sndOn);$('#b-sp').onclick=()=>spaceOn(!SPC.free);$('#b-about').onclick=()=>{$('#about').showModal();$('#about').scrollTop=0};$('#ab-x').onclick=()=>$('#about').close();if(PH&&window.DeviceOrientationEvent){$('#b-gy').hidden=false;$('#b-gy').onclick=tilt}addEventListener('resize',()=>{needle();sizeUp()});needle();new ResizeObserver(needle).observe($('#needle'));
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#err').hidden=false;$('#err').textContent='The graphics stopped. Reload the page to start again.'});window.__ready=1})();
