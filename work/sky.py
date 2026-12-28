import numpy as np, json, os, ephem, math
from PIL import Image
from scipy import ndimage as ndi
from pyproj import Transformer, CRS
M0=(64.9,-18.9); AE=CRS.from_proj4(f'+proj=aeqd +lat_0={M0[0]} +lon_0={M0[1]} +R=6371000 +units=m'); a2l=Transformer.from_crs(AE,4326,always_xy=True); l2a=Transformer.from_crs(4326,AE,always_xy=True)
D={}
# 1. the storm, minute by minute, from the Leirvogur magnetometer (18:00 on March 1 to 08:30 on March 2)
q=np.load('lrv.npz'); h=q['h']-24; b=q['b']; t=np.arange(18,32.5+1/120,1/60); f=lambda v,s: np.interp(t,h,ndi.gaussian_filter1d(v,s))
H,Dd,Z=(f(b[:,i],9) for i in range(3)); hz=np.hypot(b[:,0],b[:,1]); step=np.abs(np.gradient(ndi.gaussian_filter1d(b[:,0],3),10/60)); S=np.interp(t,h,ndi.gaussian_filter1d(ndi.maximum_filter1d(step,31),12)); A=np.interp(t,h,ndi.gaussian_filter1d(ndi.maximum_filter1d(hz,25),18))
q45=0
north=110*np.clip(Z*np.sign(H)/np.maximum(np.hypot(H,Dd*.5),35),-2.2,2.2); north=ndi.gaussian_filter1d(north,14)   # km north (+) or south (-) of Reykjavik, from which way the needle dipped
D['t0']=18; D['dt']=1/60; D['H']=[int(round(v)) for v in H]; D['A']=[round(float(v),3) for v in np.clip(A/620,0,1.25)]; D['S']=[round(float(v),3) for v in np.clip(S/200,0,1.3)]; D['N']=[int(round(v)) for v in north]
for hh in np.arange(18,32.6,.5): i=int(round((hh-18)*60)); print(f'{int(hh)%24:02d}:{int(hh%1*60):02d}',D['H'][i],D['A'][i],D['S'][i],D['N'][i],end=' | ')
print()
# 2. the ultraviolet scans, in magnetic km around Reykjavik: 18:39, 20:01, 20:20, 21:43
u=np.load('ssusi_maps.npz'); want=[18.66,20.02,20.35,21.73]; ch=[]
for w in want:
    i=int(np.argmin(abs(u['ut']-w))); a=u['a'][i]; a=ndi.gaussian_filter(ndi.median_filter(a,3),1.6); ch.append(np.clip(np.sqrt(np.clip(a,0,None)/3200)*255,0,255).astype('uint8')); print(round(float(u['ut'][i]),2),a.max().round(),ch[-1].mean().round(1))
Image.fromarray(np.stack(ch[:3],-1)).save('site/uv.png'); Image.fromarray(ch[3]).save('site/uv4.png'); print('uv',ch[0].shape)
# 3. the night picture at 4:06 am, aurora only: take away what is there every night (towns, snow, coast)
def g(d,k='dnb'): return np.asarray(Image.open(f'g/dnb_{k}_2017-03-{d}.png').convert('L')).astype('float32')
n1,n2,n3=g('01'),g('02'),g('03'); t34=Transformer.from_crs(4326,3413,always_xy=True); W=1000; ext=500e3; X,Y=np.meshgrid(np.linspace(-ext,ext,W),np.linspace(ext,-ext,W)); lo,la=a2l.transform(X,Y); px,py=t34.transform(lo,la); C=[(-1750000-py)/500-.5,(px-800000)/500-.5]
P=[ndi.map_coordinates(ndi.gaussian_filter(n,.7),C,order=1,mode='nearest') for n in (n1,n2,n3)]
mh=np.asarray(Image.open('site/map-h.png')).astype('float32'); land=ndi.map_coordinates(255-mh[...,2],[(1-Y/225e3)/2*1183,(X/292e3+1)/2*1535],order=1,cval=0)/255
np.savez_compressed('dnb_ae.npz',p=np.stack(P).astype('float32'),land=land.astype('float32'))
Image.fromarray(np.concatenate([np.clip(p,0,255).astype('uint8') for p in P]+[(land*255).astype('uint8')],1)).resize((2000,500)).save('/tmp/dnbae.jpg')
# 4. stars to magnitude 6.6, moved to the sky of 2017
s=json.load(open('stars/stars.8.json')); R=[]
T=(2017.166-2000)/100; ze,z_,th=[math.radians(v*T/3600) for v in (2306.2181,2306.2181,2004.3109)]
for x in s['features']:
    m=x['properties']['mag']
    if m>6.6: continue
    ra,de=map(math.radians,x['geometry']['coordinates']); bv=float(x['properties']['bv'] or .6)
    A_=math.cos(de)*math.sin(ra+ze); B_=math.cos(th)*math.cos(de)*math.cos(ra+ze)-math.sin(th)*math.sin(de); C_=math.sin(th)*math.cos(de)*math.cos(ra+ze)+math.cos(th)*math.sin(de); r2=math.atan2(A_,B_)+z_; d2=math.asin(C_); R.append((math.cos(d2)*math.cos(r2),math.cos(d2)*math.sin(r2),math.sin(d2),m,bv))
R=np.array(sorted(R,key=lambda r:r[3])); out=np.zeros((len(R),5),'int16'); out[:,:3]=np.round(R[:,:3]*32767); out[:,3]=np.round(R[:,3]*1000); out[:,4]=np.round(np.clip(R[:,4],-.4,2)*1000); out.tofile('site/stars.bin'); print('stars',len(R))
L=[]
for f_ in json.load(open('stars/constellations.lines.json'))['features']:
    if f_['id'] in ('UMa','UMi','Cas','Ori','Gem','Tau','Leo','Cyg','Lyr','Per','Aur','Dra','Peg','And','CMi','Boo'): L.append([f_['id'],[[[round(c[0],2),round(c[1],2)] for c in l] for l in f_['geometry']['coordinates']]])
D['lines']=L
# 5. the Milky Way, from its outlines
from PIL import ImageDraw
acc=np.zeros((512,1024),'float32')
for f_ in json.load(open('stars/mw.json'))['features']:
    im=Image.new('L',(3072,1536)); d=ImageDraw.Draw(im); lev=Image.new('L',(3072,1536)); 
    for poly in f_['geometry']['coordinates']:
        for ri,ring in enumerate(poly):
            p=np.array(ring); 
            for sh in (-360,0,360):
                q_=np.unwrap(np.radians(p[:,0])); q_=np.degrees(q_); xs=(q_+sh)/360*3072; ys=(90-p[:,1])/180*1536; t_=Image.new('L',(3072,1536)); ImageDraw.Draw(t_).polygon(list(zip(xs,ys)),fill=1); a=np.asarray(lev)^np.asarray(t_); lev=Image.fromarray(a)
    acc+=np.asarray(Image.fromarray((np.asarray(lev)*255).astype('uint8')).resize((1024,512),Image.BOX)).astype('float32')/255
acc=ndi.gaussian_filter(acc,(5,6),mode=('nearest','wrap')); rng=np.random.default_rng(3); no=sum(ndi.gaussian_filter(rng.normal(size=acc.shape),s_,mode='wrap')*s_*w_ for s_,w_ in ((3,.8),(7,.9),(16,1.))); acc=np.clip(acc/acc.max()*(1+.35*no),0,1); Image.fromarray((np.sqrt(acc)*255).astype('uint8')).save('site/milkyway.jpg',quality=82)
# 6. Sun, Moon and planets every half hour (equator of date), and sidereal time
E={k:[] for k in ('Sun','Moon','Venus','Mars','Jupiter')}; o=ephem.Observer(); o.lat,o.lon='64.2554','-21.1281'; o.pressure=0; gst=[]
for k in range(30):
    o.date=ephem.Date('2017/3/1 18:00')+k*.5/24; g0=ephem.Observer(); g0.lon='0'; g0.date=o.date; gst.append(float(g0.sidereal_time()))
    for n in E: b_=getattr(ephem,n)(o); E[n].append([round(math.degrees(b_.ra),3),round(math.degrees(b_.dec),3)])
D['eph']=E; D['gst0']=round(gst[0],6); D['moon']=round(float(ephem.Moon(o).phase),1)
json.dump(D,open('sky.json','w'),separators=(',',':')); print(os.path.getsize('sky.json'))
