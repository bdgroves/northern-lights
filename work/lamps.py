import json,numpy as np,sys
from pyproj import Transformer
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
from PIL import Image
ll2u=Transformer.from_crs(4326,32627,always_xy=True); S=json.load(open('stops_baked.json')); L=np.load('lights.npz')['l']
from pyproj import CRS
AE=CRS.from_proj4('+proj=aeqd +lat_0=64.9 +lon_0=-18.9 +R=6371000 +units=m'); a2u=Transformer.from_crs(AE,32627,always_xy=True)
D=np.load('g2/dem20.npz'); dz=D['z'].astype('float32')/10; dx0,dy1=float(D['x0']),float(D['y1'])
NA,NR=1024,275; R0=4.; K=np.log(170e3/4+1)
for k,s in S.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]: continue
    q=np.load(f'g2/dem2_{k}.npz'); z2=q['z'].astype('float32')/20-66.8; qx,qy=float(q['x0']),float(q['y1']); x0,y0=ll2u.transform(s['lon'],s['lat']); lx,ly=0,0
    def height(x,y):
        a=ndi.map_coordinates(z2,[(qy-y)/2-.5,(x-qx)/2-.5],order=1,cval=np.nan); b=ndi.map_coordinates(dz,[(dy1-y)/20-.5,(x-dx0)/20-.5],order=1,cval=0); return np.where(np.isfinite(a)&(a>-50),a,b)
    j=json.load(open(f'g/osm_{k}.json')); P=[]; rng=np.random.default_rng(5); lit={'residential','tertiary','secondary','primary','unclassified','living_street','pedestrian','trunk','trunk_link','service','footway','cycleway'}
    for e in j['elements']:
        t=e.get('tags',{}); g=e.get('geometry'); 
        if not g: continue
        X,Y=ll2u.transform([p['lon'] for p in g],[p['lat'] for p in g]); X=np.array(X); Y=np.array(Y)
        if (k=='reykjavik' and t.get('highway') in lit-{'footway','cycleway','service'}) or (k=='holmsheidi' and t.get('highway') in ('residential','living_street','trunk')):
            seg=np.hypot(np.diff(X),np.diff(Y)); c=np.r_[0,np.cumsum(seg)]
            for d in np.arange(rng.uniform(0,30),c[-1],34): P.append((np.interp(d,c,X)+rng.uniform(-3,3),np.interp(d,c,Y)+rng.uniform(-3,3),6.5,.15+.35*rng.random()))
        if t.get('building'):
            if k!='reykjavik' or np.hypot(X.mean()-x0,Y.mean()-y0)<900:
                n=2 if k!='reykjavik' else rng.integers(1,4); 
                for _ in range(n):
                    i=rng.integers(0,len(X)); f=rng.random(); a,b=X[i],Y[i]; c_,d_=X[(i+1)%len(X)],Y[(i+1)%len(X)]; P.append((a+(c_-a)*f,b+(d_-b)*f,2.2+3*rng.random()*(k=='reykjavik'),.45+.5*rng.random()))
    if k=='holmsheidi':      # floodlights round the prison
        for u in np.linspace(0,1,22,endpoint=False):
            a=u*2*np.pi; P.append((x0-190+62*np.sign(np.cos(a))*abs(np.cos(a))**.5,y0+362+50*np.sign(np.sin(a))*abs(np.sin(a))**.5,8.5,.97))
    near=np.array(P) if P else np.zeros((0,4)); 
    if len(near):
        d=np.hypot(near[:,0]-x0,near[:,1]-y0); near=near[(d<3100)&(d>14)]
        if len(near)>5200: near=near[np.argsort(np.hypot(near[:,0]-x0,near[:,1]-y0))[:5200]]
    # towns and farms farther off, from the satellite's map of lights
    H,W=L.shape; r,c=np.where(L>14); ax=(c/(W-1)*2-1)*292e3; ay=(1-r/(H-1)*2)*225e3; ux,uy=a2u.transform(ax,ay); d=np.hypot(ux-x0,uy-y0); m=(d>3000)&(d<95e3); F=[]
    for X,Y,v in zip(ux[m],uy[m],L[r,c][m]):
        for _ in range(int(np.clip(v/45,1,7))): F.append((X+rng.uniform(-190,190),Y+rng.uniform(-190,190),7,.15+.4*rng.random()))
    F=np.array(F) if F else np.zeros((0,4)); 
    if len(F)>6000: F=F[rng.permutation(len(F))[:6000]]
    A=np.r_[near,F]; z=height(A[:,0],A[:,1])+A[:,2]; E,N=A[:,0]-x0,A[:,1]-y0; dd=np.hypot(E,N); conv=0
    lo2,la2=Transformer.from_crs(32627,4326,always_xy=True).transform(x0,y0+1000); conv=np.arctan2((lo2-s['lon'])*np.cos(np.radians(s['lat'])),la2-s['lat']); E,N=E*np.cos(conv)+N*np.sin(conv),-E*np.sin(conv)+N*np.cos(conv)
    zz=z-s['z']-dd*dd/(2*6371000)*.87; out=np.c_[E/1000,N/1000,zz/1000,A[:,3]]; json.dump([[round(float(v),5) if i<3 else round(float(v),2) for i,v in enumerate(p)] for p in out],open(f'site/{k}-x.json','w'),separators=(',',':'))
    img=np.zeros((NR,NA)); 
    if len(near):
        az=(np.arange(NA)+.5)/NA*2*np.pi; rr=R0*(np.exp(K*(np.arange(NR)+.5)/NR)-1); AZ,RR=np.meshgrid(az,rr); gx,gy=RR*np.sin(AZ),RR*np.cos(AZ); m=RR<3300; T=cKDTree(np.c_[out[:len(near),0],out[:len(near),1]]*1000); d,_=T.query(np.c_[gx[m],gy[m]],k=min(6,len(near)),distance_upper_bound=110); img[m]=np.where(np.isfinite(d),1/(1+(d/(8 if k=='reykjavik' else 5))**2.2),0).sum(-1)
    Image.fromarray((np.sqrt(np.clip(img,0,1))*255).astype('uint8')).save(f'site/{k}-l.jpg',quality=85); print(k,'near',len(near),'far',len(F))
