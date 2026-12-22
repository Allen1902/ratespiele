from hoer import *
t=lade(4);te=[]
T=[(W[0][0],0,4),(W[0][1]+' <laugh> Hähähä!',1,2),(W[1][0],0,1.2),(W[1][1],0,2),(W[2][0],0,1.2),(W[2][1]+' <laugh>',1,1)]
for x,l,p in T:
    (g,q,h,s),k=beste(t,x.replace(' <laugh>','<laugh>') if 0 else x,8,1.04,3);print(round(q,2),round(h,1),s,flush=True);te.append((g.samples,p));sr=g.sample_rate
y=np.concatenate([z for a,p in te for z in (np.array(a,np.float32),np.zeros(int(sr*p),np.float32))]);sf.write('/tmp/t/kob.wav',y,sr)
