"""Which way is older. Fits one direction in the face maker from two hundred faces whose ages were judged by eye. Run it once, faces.py uses the result."""
from faces import *
D0 = os.path.join(os.environ.get('PANO_DIR', '../src/'), 'face/'); A=dict(zip(range(400,499),[30,30,25,38,28,16,24,20,60,38,58, 45,32,50,25,28,28,25,33,45,28,38, 28,4,5,40,48,45,12,55,24,25,50, 35,38,62,32,16,25,50,35,38,28,28, 30,25,38,35,17,22,2,2,4,14,38, 55,2,55,6,20,28,8,52,52,30,33, 9,40,20,35,28,4,11,58,25,26,52, 45,45,45,48,38,42,33,12,38,32,25, 3,2,35,25,35,32,26,28,36,2,18]))
A.update(zip(range(500,599),[3,42,24,13,45,7,45,30,25,19,58, 48,30,28,20,28,25,28,55,32,24,3, 28,45,25,36,38,26,78,15,28,42,24, 5,28,45,52,20,33,52,22,33,20,9, 32,45,18,1,32,3,52,42,54,72,33, 24,4,48,38,42,30,24,45,16,20,45, 48,28,35,48,28,54,32,38,24,2,32, 26,8,35,52,4,22,58,35,24,42,23, 52,45,38,33,7,38,24,33,26,32,50]))
X=torch.cat([w(s,1.)-MEAN for s in A]).numpy().astype(np.float64); y=np.array(list(A.values()),float); y=np.sqrt(y); m=y.mean()
lam=np.trace(X@X.T)/len(X)*.6; a=np.linalg.solve(X@X.T+lam*np.eye(len(X)),y-m); D=X.T@a; print('fit',np.corrcoef(X@D,y)[0,1])
# held-out check
r=np.random.default_rng(0).permutation(len(X)); P=np.zeros(len(X))
for k in range(5):
    te=r[k::5]; tr=np.setdiff1d(r,te); aa=np.linalg.solve(X[tr]@X[tr].T+lam*np.eye(len(tr)),y[tr]-y[tr].mean()); P[te]=X[te]@(X[tr].T@aa)
print('held out',np.corrcoef(P,y)[0,1]); D=torch.from_numpy((D/np.linalg.norm(D)).astype(np.float32))[None]
np.save(D0 + 'age.npy',D.numpy())
