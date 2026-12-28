import numpy as np, json, sys, os
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
from pyproj import Transformer, CRS
from scipy import ndimage as ndi
M0=(64.9,-18.9); AE=CRS.from_proj4(f'+proj=aeqd +lat_0={M0[0]} +lon_0={M0[1]} +R=6371000 +units=m')
U='EPSG:32627'; ll2u=Transformer.from_crs(4326,U,always_xy=True); u2a=Transformer.from_crs(U,AE,always_xy=True); a2u=Transformer.from_crs(AE,U,always_xy=True); a2l=Transformer.from_crs(AE,4326,always_xy=True); u2l=Transformer.from_crs(U,4326,always_xy=True)
smp=lambda a,r,c,o=1,cv=np.nan: ndi.map_coordinates(a,[r,c],order=o,mode='constant',cval=cv,prefilter=False)
I=np.load('g3/iceland250.npz'); iz=I['z'].astype('float32')/8; ix0,iy1=float(I['x0']),float(I['y1'])
D=np.load('g2/dem20.npz'); dz=D['z'].astype('float32')/10; dx0,dy1=float(D['x0']),float(D['y1'])
def png16(h,b,p): h=np.clip(np.round(h),0,65535).astype('uint16'); Image.fromarray(np.stack([h>>8,h&255,b],-1).astype('uint8')).save(p,optimize=False,compress_level=9); print(p,os.path.getsize(p)//1000,'KB')
what=sys.argv[1:] or ['map','stops']
# ---------- colours of the snowy country, as reflectance
def ref(path,scale,box=None):
    im=Image.open(path); im=im.crop(box) if box else im
    return im
if 'map' in what:
    W,H=1536,1184; X=np.linspace(-292e3,292e3,W); Y=np.linspace(225e3,-225e3,H); XX,YY=np.meshgrid(X,Y); ux,uy=a2u.transform(XX,YY)
    h=smp(iz,(iy1-uy)/250-.5,(ux-ix0)/250-.5); h=np.nan_to_num(h); h[h<0]=0
    L=np.asarray(Image.open('g3/landsat250.png')).astype('float32'); val=L.min(2)>0; Lr=((L-1)/254)**2*1.1
    lo,la=a2l.transform(XX,YY); t34=Transformer.from_crs(4326,3413,always_xy=True); px,py=t34.transform(lo,la)
    V=[np.asarray(Image.open(f'{d}_{n}.png').convert('RGB')).astype('float32')/255 for d in ('g/day','g3/day4') for n in ('MODISTerra','VIIRSSNPP','MODISAqua')]
    c=(px-800000)/500-.5; r=(-1750000-py)/500-.5
    S=np.stack([np.stack([smp(v[...,k],r,c) for k in range(3)],-1) for v in V]); S=np.nan_to_num(S)
    lum=S.mean(-1); land=ndi.binary_dilation(h>.5,iterations=1)
    k=np.argsort(np.where(lum>.02,lum,9),0)[2]; day=np.take_along_axis(S,k[None,...,None],0)[0]   # middle of three passes, which drops most cloud
    day=day**2.0
    rr=(iy1-uy)/250-.5; cc=(ux-ix0)/250-.5; A=np.stack([smp(np.where(val,Lr[...,q],np.nan).astype('float32'),rr,cc) for q in range(3)],-1); ok=np.isfinite(A).all(-1)
    w=ndi.gaussian_filter(ndi.binary_erosion(ok,iterations=6).astype('float32'),5)[...,None]; w[~ok]=0
    gain=np.nanmedian(A[ok&land].mean(-1))/np.median(day[ok&land].mean(-1)); print('gain',gain)
    alb=np.clip(np.nan_to_num(A)*w+day*gain*(1-w),0,1.2)
    # sea is sea: one dark blue, so clouds and seams don't show
    sea=ndi.gaussian_filter((h<=.5).astype('float32'),.8); 
    # ice free pixels keep colour; snow is pulled toward clean white
    mx=alb.max(-1,keepdims=True); alb=np.where(mx>.45,np.clip(alb/np.maximum(mx,.01)*.35+.60,0,1),alb*1.25)
    alb=alb*(1-sea[...,None])+np.array([.010,.020,.032])*sea[...,None]
    Image.fromarray((np.sqrt(np.clip(alb,0,1))*255).astype('uint8')).save('site/map.jpg',quality=86,subsampling=1)
    png16(h*20,(sea*255),'site/map-h.png')
    B=np.asarray(Image.open('g2/lights4326.png').convert('RGB')).astype('float32'); b=np.clip(B[...,0]-B[...,2]*.9,0,255)+np.clip(B.min(2)-120,0,255); lights=smp(b,(67-la)/4*1500-.5,(lo+25)/12*2600-.5,1,0)
    Image.fromarray(np.clip(np.sqrt(np.clip(lights,0,400)/400)*255,0,255).astype('uint8')).save('site/lights.jpg',quality=85); np.savez_compressed('lights.npz',l=np.clip(lights,0,None).astype('float32'))
    Image.open('site/map.jpg').resize((1024,790)).save('/tmp/map.jpg'); json.dump(dict(w=292,h=225),open('map.json','w'))
if 'cols' in what:
    import gc
    gy,gx=np.gradient(ndi.gaussian_filter(dz,1.2),20); gy=gy.astype('float32'); gx=gx.astype('float32'); n_=np.sqrt(1+gx*gx+gy*gy); slope=np.hypot(gx,gy)
    # daylight at the moment of the picture (sun low in the south) is divided out, so what is left is the colour of the ground
    sa,saz=np.radians(18),np.radians(188); sv=np.array([np.cos(sa)*np.sin(saz),np.cos(sa)*np.cos(saz),np.sin(sa)],'float32'); sh=(-gx*sv[0]+gy*sv[1]+sv[2])/n_/np.sin(sa); sh=(.30+.70*np.clip(sh,0,2.2)).astype('float32'); del gx,gy,n_; gc.collect()
    im=Image.open('g/s2_rgb.jpg'); im.draft('RGB',(7000,6500)); s2=np.asarray(im.resize((7000,6500),Image.BOX)); del im; l20=np.asarray(Image.open('g2/landsat20.jpg')); gc.collect(); print(s2.shape,l20.shape)
    LS=((np.arange(256)/255)**2*1.1).astype('float32'); LL=((np.clip(np.arange(256)-1,0,None)/254)**2*1.1).astype('float32')
    oks=ndi.binary_erosion(s2.max(2)>14,iterations=4); okl=l20.min(2)>4; w=(ndi.gaussian_filter(oks.astype('float32'),8)*oks).astype('float32'); b=(oks&okl)[::7,::7]; k=np.median(LS[s2[::7,::7]][b].mean(-1))/np.median(LL[l20[::7,::7]][b].mean(-1)); print('S2 share',w.mean(),'match',k)
    ok20=oks|okl; out=np.zeros(s2.shape,'uint8'); lum=np.zeros(dz.shape,'float32')
    for ch in range(3): v=LS[s2[...,ch]]*w+LL[l20[...,ch]]*k*(1-w); lum+=v/3; out[...,ch]=np.clip(v/sh*200,0,255).astype('uint8'); del v; gc.collect()
    del s2,l20,sh,w; gc.collect()
    water=(ok20&(lum<.11)&(slope<.05))|((dz<.6)&(slope<.02)); del lum,slope; gc.collect(); lab,n=ndi.label(water); cnt=np.bincount(lab.ravel()); cnt[0]=0; water=(cnt>40)[lab]; print('water',water.mean())
    np.savez('cols.npz',alb=out,ok=ok20,water=water)
if 'stops' in what:
    lights=np.load('lights.npz')['l']; c_=np.load('cols.npz'); alb20=c_['alb']; ok20=c_['ok']; water=c_['water']; mapa=(np.asarray(Image.open('site/map.jpg')).astype('float32')/255)**2
    STOPS={'thingvellir':(64.25541,-21.12812),'gullfoss':(64.32672,-20.12505),'geysir':(64.31195,-20.2999),'langjokull':(64.64447,-20.5624),'hraunfossar':(64.70205,-20.97795),'reykjavik':(64.14772,-21.92235),'holmsheidi':(64.09630,-21.69233)}
    if len(what)>1: STOPS={k:v for k,v in STOPS.items() if k in what} or STOPS
    out=json.load(open('stops_baked.json')) if os.path.exists('stops_baked.json') else {}
    NA,NR=4096,1100; R0=4.; RM=170e3; K=np.log(RM/R0+1)
    for name,(la,lo) in STOPS.items():
        q=np.load(f'g2/dem2_{name}.npz'); z2=q['z'].astype('float32')/20; z2[z2<-900]=np.nan; qx,qy=float(q['x0']),float(q['y1']); x,y=ll2u.transform(lo,la)
        xx=qx+1+2*np.arange(z2.shape[1]); yy=qy-1-2*np.arange(z2.shape[0]); gg=smp(dz,(dy1-yy[::10])[:,None]*np.ones(320)/20-.5,(xx[::10]-dx0)[None]*np.ones((320,1))/20-.5); off=np.nanmedian(z2[::10,::10]-gg); z2=np.where(np.isfinite(z2),z2-off,0); print(name,'2 m to sea level',round(float(off),1))
        # grid convergence: polar angles are true bearings
        lx,ly=u2l.transform(x,y+1000); conv=np.arctan2((lx-lo)*np.cos(np.radians(la)),(ly-la))
        az=(np.arange(NA)+.5)/NA*2*np.pi; sj=(np.arange(NR)+.5)/NR; r=R0*(np.exp(K*sj)-1); A,R=np.meshgrid(az,r); E=x+R*np.sin(A-conv)*.9996; N=y+R*np.cos(A-conv)*.9996
        Z=np.zeros_like(R)
        def levels(src,res,ox,oy,m):   # pick a blur that fits the spacing at each distance
            o=np.full(R.shape,np.nan); sp=R*K/NR*.5; last=None
            for lv in range(0,7):
                sg=[0,.6,1.2,2.4,4.8,9.6,19][lv]; lo_,hi_=(0 if lv==0 else [0,.6,1.2,2.4,4.8,9.6,19][lv]*res*.7),([.6,1.2,2.4,4.8,9.6,19,1e9][lv]*res*.7); k=m&(sp>=lo_)&(sp<hi_)
                if k.any(): b=ndi.gaussian_filter(src,sg) if sg else src; o[k]=smp(b,(oy-N[k])/res-.5,(E[k]-ox)/res-.5,1)
            return o
        far=levels(iz,250,ix0,iy1,R>40e3); Z=np.nan_to_num(far)
        mid=levels(dz,20,dx0,dy1,(R>2500)&(R<80e3)); w=np.isfinite(mid)*np.clip((78e3-R)/20e3,0,1); Z=Z*(1-w)+np.nan_to_num(mid)*w
        nr=levels(z2,2,qx,qy,R<3180); w=np.isfinite(nr)*np.clip((3150-R)/500,0,1); Z=Z*(1-w)+np.nan_to_num(nr)*w; Z=np.maximum(Z,0)
        z0=float(np.median(Z[(R<3.5)]))+1.75; drop=R*R/(2*6371000)*.87; ang=np.degrees(np.arctan2(Z-z0-drop,R)); print('  stand at',round(z0,1),'m; horizon',round(float(ang[R>1500].max()),1),'deg')
        # colour and water
        c,rw=(E-dx0)/20-.5,(dy1-N)/20-.5; ins=(c>2)&(c<dz.shape[1]-3)&(rw>2)&(rw<dz.shape[0]-3)
        al=np.zeros(R.shape+(3,),'float32'); ax,ay=u2a.transform(E,N); mc,mr=(ax/292e3+1)/2*1535,(1-ay/225e3)/2*1183
        for ch in range(3):
            fm=smp(mapa[...,ch],mr,mc,1,0); fr=np.where(ins,smp(np.where(ok20,alb20[...,ch]/np.float32(200),np.float32(-1)).astype('float32'),rw,c,1,-1),-1); al[...,ch]=np.where(fr>=0,fr,fm)
        wt=np.where(ins,smp(water.astype('float32'),rw,c,1,0),0); wt=np.where((Z<=.05)&(R>3000),1,wt); wt=np.clip((wt-.35)/.3,0,1)
        g2y,g2x=np.gradient(z2,2); sl=smp(ndi.gaussian_filter(np.hypot(g2x,g2y),1),(qy-N)/2-.5,(E-qx)/2-.5,1,0)   # steep rock sheds snow
        mx=al.max(-1,keepdims=True); snow=np.clip((mx-.28)/.35,0,1); al=al*(1-snow)+np.clip(al/np.maximum(mx,.01)*.25+.68,0,.95)*snow
        rock=np.clip((np.where(R<3000,sl,0)-.75)/.5,0,1)[...,None]; al=al*(1-rock)+np.array([.075,.068,.062])*rock
        wt=wt*(1-rock[...,0]); nw=(np.clip((320-R)/220,0,1)*(1-rock[...,0])*(1-np.clip(wt*2,0,1)))[...,None]; al=al*(1-nw)+np.array([.80,.815,.84])*nw; 
        png16((ang+90)/180*65535,wt*255,f'site/{name}-h.png'); Image.fromarray((np.sqrt(np.clip(al,0,1))*255).astype('uint8')).resize((2560,NR),Image.LANCZOS).save(f'site/{name}-c.jpg',quality=84,subsampling=1); print('  ',os.path.getsize(f'site/{name}-c.jpg')//1000,'KB')
        # glow of towns on the horizon, by bearing
        H,W=lights.shape; LY,LX=np.mgrid[0:H,0:W]; X=(LX/(W-1)*2-1)*292e3; Y=(1-LY/(H-1)*2)*225e3; px,py=u2a.transform(x,y); th=np.arctan2(X-px,Y-py)%(2*np.pi); d=np.hypot(X-px,Y-py)/1000+1.5; g=np.histogram(th,96,(0,2*np.pi),weights=lights/d**2.2)[0]; g=ndi.gaussian_filter1d(g,2.2,mode='wrap')
        out[name]=dict(lat=la,lon=lo,z=round(z0,1),glow=[round(float(v),3) for v in g]); print('  glow max',g.max().round(2),'at',int(np.argmax(g)/96*360),'deg')
        Image.fromarray(((ang-ang.min())/(np.ptp(ang))*255).astype('uint8')).resize((1024,300)).save(f'/tmp/ph_{name}.png')
        json.dump(out,open('stops_baked.json','w'))
