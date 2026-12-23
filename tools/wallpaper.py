"""Your own phone's wallpaper: scrubland at dusk."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import camera,cv2,numpy as np
v=camera.view('scrub',90,2,0,56,390/844,ev=-.9,wb=(.96,1,1.06)); b=camera.enlarge(v); print(v.shape,b.shape); b=cv2.resize(b,(860,1861),interpolation=cv2.INTER_AREA).astype(np.float32)/255
yy=np.linspace(0,1,1861)[:,None,None]; dusk=np.float32([.62,.36,.22]); warm=np.float32([.30,.46,.95]); h=np.exp(-((yy-.50)/.13)**2)
sky=yy<.56; g=b.mean(2,keepdims=True); f=b*.55+g*.1; f=f*(np.float32([1.12,.92,.86])); f=f*(1-h*.35)+h*.42*warm*(.4+g); f=f*(1-.35*np.clip((yy-.6)/.4,0,1))
f=cv2.addWeighted(f.astype(np.float32),1.25,cv2.GaussianBlur(f.astype(np.float32),(0,0),1.6),-.25,0); f+=np.random.default_rng(1).normal(0,.006,f.shape[:2])[...,None]
cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../img/photos/mt_bridge.webp'),(f.clip(0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,80])
