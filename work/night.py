import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from pyproj import Transformer,CRS
AE=CRS.from_proj4('+proj=aeqd +lat_0=64.9 +lon_0=-18.9 +R=6371000 +units=m'); a2l=Transformer.from_crs(AE,4326,always_xy=True); t34=Transformer.from_crs(4326,3413,always_xy=True)
W=1200; ext=500e3; X,Y=np.meshgrid((np.arange(W)+.5)/W*2*ext-ext,ext-(np.arange(W)+.5)/W*2*ext); lo,la=a2l.transform(X,Y); px,py=t34.transform(lo,la); C=[(-1500000-py)/500-.5,(px-500000)/500-.5]
P=[ndi.map_coordinates(ndi.gaussian_filter(np.asarray(Image.open(f'g3/dnbw_2017-03-0{d}.png').convert('L')).astype('float32'),.6),C,order=1,mode='constant') for d in (1,2,3)]
mh=np.asarray(Image.open('site/map-h.png')).astype('float32'); land=ndi.map_coordinates(255-mh[...,2],[(1-Y/225e3)/2*mh.shape[0]-.5,(X/292e3+1)/2*mh.shape[1]-.5],order=1,cval=0)/255>.5
p1,p2,p3=P; print('range',np.percentile(p2,[1,50,99]))
Image.fromarray(np.clip(p2,0,255).astype('uint8')).save('site/night-0406.jpg',quality=84)
def pct(a,m,q,n):   # percentile of only the masked pixels, on a coarse grid
    s=12; H=W//s; o=np.full((H,H),np.nan)
    for i in range(H):
        for j in range(H):
            y0,y1,x0,x1=max(0,i*s-n),i*s+n,max(0,j*s-n),j*s+n; v=a[y0:y1:3,x0:x1:3][m[y0:y1:3,x0:x1:3]]
            if v.size>60: o[i,j]=np.percentile(v,q)
    ix=ndi.distance_transform_edt(np.isnan(o),return_distances=False,return_indices=True); o=ndi.gaussian_filter(o[tuple(ix)],1.5); return ndi.zoom(o,s,order=1)[:W,:W]
towns=ndi.gaussian_filter(np.minimum(p1,p3),1.0)-np.where(land,pct(np.minimum(p1,p3),land,50,60),pct(np.minimum(p1,p3),~land,50,60)); tm=ndi.binary_dilation(towns>26,iterations=5)&ndi.binary_dilation(land,iterations=8)
q=p2.copy(); ix=ndi.distance_transform_edt(tm,return_distances=False,return_indices=True); q=np.where(tm,ndi.median_filter(q[tuple(ix)],15),q)
bg=np.where(land,pct(q,land,38,75),pct(q,~land,38,75)); d=ndi.gaussian_filter(q,1.1)-bg; yy,xx=np.mgrid[0:W,0:W]*900/W; ln=520+.4276*(xx-60); seam=np.where((yy-ln>-5)&(yy-ln<34)&(xx>400),45.,0)+np.where(xx>890-(yy-480)*.19*(yy>480),60,0)+np.where((yy<165-xx*1.0)|(yy>640+xx*2.6),60,0)
d=np.where(land,(d-13)/60,(d-27-seam)/72); a=np.clip(d,0,1); a=ndi.gaussian_filter(a,.8); sm_=ndi.gaussian_filter(d,4.0); lab,nl=ndi.label(sm_>.10); mx=ndi.maximum(sm_,lab,np.arange(nl+1)); rough=ndi.mean(np.abs(ndi.gaussian_filter(q,.7)-ndi.gaussian_filter(q,2.2)),lab,np.arange(nl+1)); okc=(mx>.30)&(rough<6.5); cy,cx=np.array(ndi.center_of_mass(np.ones_like(sm_),lab,np.arange(nl+1))).T*900/W; okc&=~((cy<250)|(cy>695)|((cy<390)&(cx<420))); okc[0]=False; print('kept',okc.sum(),'of',nl); keep=ndi.gaussian_filter(okc[lab].astype('float32'),4); a=np.maximum(a*np.clip(keep*1.6-.15,0,1),0)
edge=np.clip(np.minimum(np.minimum(np.arange(W),W-1-np.arange(W))[None]*np.ones((W,1)),np.minimum(np.arange(W),W-1-np.arange(W))[:,None]*np.ones((1,W)))/60,0,1)
Image.fromarray((np.sqrt(a*edge)*255).astype('uint8')).save('site/aurora-0406.jpg',quality=88)
Image.fromarray(np.concatenate([np.clip(p2,0,255),np.sqrt(a*edge)*255],1).astype('uint8')).resize((1800,900)).save('/tmp/n.jpg')
