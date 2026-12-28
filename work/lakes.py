import json,numpy as np,cv2
from pyproj import Transformer
S=json.load(open('stops_baked.json')); fw=Transformer.from_crs(4326,32627,always_xy=True); bk=Transformer.from_crs(32627,4326,always_xy=True)
s2=cv2.imread('g/s2_rgb.jpg',cv2.IMREAD_REDUCED_COLOR_2); ls=cv2.imread('g2/landsat20.jpg'); X0,Y1=420000,7215000; print(s2.shape,ls.shape)
K=np.log(170e3/4+1)
for k,s in S.items():
    if k=='reykjavik': continue
    x,y=fw.transform(s['lon'],s['lat']); n=3200; ox,oy=x-n*5,y+n*5; M=np.zeros((n,n),'uint8'); used=[]
    for e in json.load(open(f'g/osm_{k}.json'))['elements']:
        if e.get('tags',{}).get('natural')!='water': continue
        rings=[('outer',e['geometry'])] if e.get('geometry') else [(m.get('role'),m['geometry']) for m in e.get('members',[]) if m.get('geometry')]
        if not rings: continue
        # stitch relation members into closed rings
        def stitch(L):
            L=[[(p['lon'],p['lat']) for p in g] for g in L]; out=[]
            while L:
                c=L.pop(0)
                while c[0]!=c[-1]:
                    for i,o in enumerate(L):
                        if o[0]==c[-1]: c+=o[1:]; L.pop(i); break
                        if o[-1]==c[-1]: c+=o[::-1][1:]; L.pop(i); break
                    else: break
                out.append(c)
            return out
        P=np.zeros((n,n),'uint8')
        for role,v in (('outer',255),('inner',0)):
            for c in stitch([g for r,g in rings if (r or 'outer')==role]):
                a=np.array(fw.transform(*np.array(c).T)).T; cv2.fillPoly(P,[np.round(np.c_[(a[:,0]-ox)/10,(oy-a[:,1])/10]*16).astype('int32')],v,shift=4)
        area=(P>0).sum()*100
        if area<15000: continue
        r,c=np.where(P>0); q=np.random.default_rng(1).integers(0,len(r),2000); E=ox+c[q]*10+5; N=oy-r[q]*10-5; i=((Y1-N)/20).astype(int); j=((E-X0)/20).astype(int); g=(i>=0)&(i<6500)&(j>=0)&(j<7000)
        a=s2[i[g],j[g]].max(1).astype(int); b=ls[i[g],j[g]].max(1).astype(int); v=np.where(a>0,a,b); md=np.median(v) if g.any() else 255; dark=(v<95).mean()
        if dark>.6: M=np.maximum(M,P); used.append((e['tags'].get('name'),round(area/1e6,2),int(md),round(float(dark),2)))
    print(k,sorted(used,key=lambda u:-u[1])[:8])
    if not M.any(): continue
    a=cv2.imread(f'site/{k}-h.png'); H,W=a.shape[:2]; lx,ly=bk.transform(x,y+1000); conv=np.arctan2((lx-s['lon'])*np.cos(np.radians(s['lat'])),(ly-s['lat'])); az=(np.arange(W)+.5)/W*2*np.pi; r=4*(np.exp(K*(np.arange(H)+.5)/H)-1); A,R=np.meshgrid(az,r)
    E=x+R*np.sin(A-conv)*.9996; N=y+R*np.cos(A-conv)*.9996; w=cv2.remap(cv2.GaussianBlur(M,(0,0),.7),((E-ox)/10-.5).astype('float32'),((oy-N)/10-.5).astype('float32'),cv2.INTER_LINEAR,borderValue=0); a[...,0]=np.maximum(a[...,0],w); cv2.imwrite(f'site/{k}-h.png',a)
    c=cv2.imread(f'site/{k}-c.jpg').astype('float32'); w2=cv2.resize(w,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_AREA)[...,None]/255.; hole=cv2.dilate((w2[...,0]>.02).astype('uint8'),np.ones((9,9)))[...,None]*(1-w2); c=c*(1-hole*.0); cv2.imwrite(f'site/{k}-c.jpg',c,[cv2.IMWRITE_JPEG_QUALITY,88])
