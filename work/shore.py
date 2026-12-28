import json,numpy as np
from PIL import Image
from scipy import ndimage as ndi
a=np.asarray(Image.open('site/reykjavik-h.png')).copy(); H,W=a.shape[:2]; K=np.log(170e3/4+1); S=json.load(open('stops_baked.json'))['reykjavik']
r=(4*(np.exp(K*(np.arange(H)+.5)/H)-1))[:,None]; ang=(a[...,0].astype(int)*256+a[...,1])/65535*np.pi-np.pi/2; z=np.tan(ang)*r+S['z']+r*r/(2*6371000)*.87
m=(z<.12)&(r>7)&(r<3200); m=ndi.binary_opening(np.concatenate([m,m[:,:200]],1),np.ones((2,5)))[:,:W]; wt=a[...,2]/255.; lab,n=ndi.label(m|(wt>.5)); big=np.bincount(lab[wt>.5].ravel(),minlength=n+1)>2000; big[0]=False
new=np.maximum(wt,ndi.gaussian_filter((m&big[lab]).astype('float32'),(1.0,2.0),mode=['nearest','wrap'])); a[...,2]=(np.clip(new,0,1)*255).astype('uint8'); Image.fromarray(a).save('site/reykjavik-h.png'); print(wt.mean(),new.mean())
