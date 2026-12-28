import numpy as np,glob,cv2,datetime as dt,subprocess,json
from scipy import signal,ndimage as ndi
import soundfile as sf
FS=16000; P={s:np.load(f'g5/pos_{s}.npz') for s in 'ab'}
def alt(s,t): q=P[s]; x=[np.interp(t,q['t'],q['xyz'][:,i]) for i in range(3)]; return (np.linalg.norm(x)-6371)/1.609
def run(s,h,i0,n):
    w=np.load(f'g5/w_{s}_{h}.npz'); t=w['t'][i0:i0+n]; R=[w['a'][i].astype('float32')/24000*w['sc'][i] for i in range(i0,i0+n)]; m=int(FS*.12); r=np.sin(np.linspace(0,np.pi/2,m)); y=R[0]
    for z in R[1:]: y=np.concatenate([y[:-m],y[-m:]*r[::-1]+z[:m]*r,z[m:]])
    return y,float(t[0])
def clean(y,lo,hi,floor=.08,steady=.22):
    y=signal.sosfiltfilt(signal.butter(4,[lo,hi],'bandpass',fs=FS,output='sos'),y); f,tt,Z=signal.stft(y,FS,nperseg=1024,noverlap=768); A=np.abs(Z); nz=np.percentile(A,22,axis=1,keepdims=True); nz=ndi.minimum_filter1d(ndi.uniform_filter1d(nz,9,axis=0),41,axis=0)*2.4; G=np.clip((A-nz)/(A+1e-9),floor,1); st_=ndi.percentile_filter(A,35,size=(1,95)); G*=np.clip((A-.9*st_)/(A+1e-9),steady,1); G=ndi.uniform_filter(G,(3,2)); _,y=signal.istft(Z*G,FS,nperseg=1024,noverlap=768)
    e=np.sqrt(ndi.uniform_filter1d(y*y,int(FS*.35))+1e-12); g=(e/np.percentile(e,95)+.05)**-.45; y=y*g; p=np.percentile(np.abs(y),99.5); y=y/p; y=np.where(np.abs(y)<1,y,np.sign(y)*(1+.5*np.tanh((np.abs(y)-1)/.5))); return y*.55
C=[('w2010','a','20170301t20',4,4,900,7600),('c2239','a','20170301t22',12,4,500,5000),('c0011','a','20170302t00',0,4,500,5000),('c0022','a','20170302t00',6,None,500,5000),('c0032','a','20170302t00',12,None,500,5000),('c0046','a','20170302t00',18,None,500,5000),('c0241','b','20170302t02',14,None,700,7600),('c0258','b','20170302t02',20,None,1500,7600)]
out=[];im=[]
for n,s,h,i0,k,lo,hi in C:
    t=np.load(f'g5/w_{s}_{h}.npz')['t']; g=np.r_[True,np.abs(np.diff(t)-6)>.2]; st=max(i for i in range(i0+1) if g[i]); en=next((i for i in range(st+1,len(t)) if g[i]),len(t)); y,t0=run(s,h,st,en-st); y=clean(y,lo,hi); f=int(FS*.6); y[:f]*=np.linspace(0,1,f)**2; y[-f:]*=np.linspace(1,0,f)**2
    sf.write(f'snd/{n}.wav',y,FS); d=dt.datetime.fromtimestamp(t0,dt.UTC); a=alt(s,t0); out.append(dict(id=n,p=s.upper(),t=round(d.hour+d.minute/60+d.second/3600+(24 if d.day==2 else 0),3),d=round(len(y)/FS,2),mi=int(round(a,-2)))); print(out[-1],st,en)
    top=7600 if hi>7000 else 3200; ff,tt,Z=signal.spectrogram(y,FS,nperseg=1024 if hi>7000 else 1400,noverlap=1024-96 if hi>7000 else 1400-96,nfft=4096); k2=int(top/(FS/4096)); S=10*np.log10(Z[:k2]+1e-13); S=np.clip((S-np.percentile(S,62))/(np.percentile(S,99.85)-np.percentile(S,62)),0,1)[::-1]**.85; S=cv2.resize(S.astype('float32'),(960,150),interpolation=cv2.INTER_AREA)
    stops=np.array([[7,16,26],[18,58,66],[42,150,110],[134,247,180],[240,255,246]],float); v=np.clip(S,0,1)*4; ii=np.minimum(v.astype(int),3); fr=(v-ii)[...,None]; col=stops[ii]*(1-fr)+stops[ii+1]*fr; cv2.imwrite(f'site/{n}.jpg',col[...,::-1].astype('uint8'),[cv2.IMWRITE_JPEG_QUALITY,82]); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'snd/{n}.wav','-ar','32000','-b:a','72k',f'site/{n}.mp3'],check=True)
    ff,tt,Z=signal.spectrogram(y,FS,nperseg=1024,noverlap=1024-160); S=10*np.log10(Z[:480]+1e-12); S=np.clip((S-np.percentile(S,55))/(np.percentile(S,99.8)-np.percentile(S,55)),0,1)[::-1]; q=cv2.applyColorMap((cv2.resize(S.astype('float32'),(1100,150),interpolation=cv2.INTER_AREA)*255).astype('uint8'),cv2.COLORMAP_INFERNO); cv2.putText(q,f'{n} {len(y)/FS:.0f}s',(6,14),0,.45,(255,255,255),1); im.append(q)
cv2.imwrite('/tmp/sp.jpg',np.vstack(im)); json.dump(out,open('snd/clips.json','w'))
