# Stimme umformen: hoehe = Grundton-Faktor, formant = Klangfarbe (>1 kleiner Mundraum), schwung = Hoehen und Tiefen verstaerken
import pyworld as pw
from hoer import *
def form(y,sr,hoehe,formant,schwung):
    y=np.asarray(y,np.float64);f,t=pw.harvest(y,sr,f0_floor=60,f0_ceil=450);f=pw.stonemask(y,f,t,sr);sp=pw.cheaptrick(y,f,t,sr);ap=pw.d4c(y,f,t,sr)
    v=f>0
    if v.any():
        m=np.median(f[v]);f=np.where(v,np.clip(m*hoehe*(np.maximum(f,1)/m)**schwung,45,700),0.)
    n=sp.shape[1];x=np.arange(n);q=np.minimum(x/formant,n-1)
    w=lambda A,log:np.array([np.interp(q,x,np.log(a) if log else a) for a in A])
    return pw.synthesize(f,np.exp(w(sp,1)).copy(order='C'),np.clip(w(ap,0),0,1).copy(order='C'),sr).astype(np.float32)
