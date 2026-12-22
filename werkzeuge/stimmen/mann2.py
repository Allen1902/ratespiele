from form import *
t=lade(4);te=[]
T=[(W[0][0],4,.95),(W[0][1],2,.9),(W[1][0],1.2,.95),(W[1][1]+' <laugh>',2,.9),(W[2][0],1.2,.97),(W[2][1],1,.92)]
for x,p,sp in T:
    (g,q,h,s),k=beste(t,x,5,sp,3);print(round(q,2),round(h,1),s,flush=True);te.append((g.samples,p));sr=g.sample_rate
np.save('/tmp/t/mann2.npy',np.array([(np.array(a,np.float32),p) for a,p in te]+[(sr,0)],dtype=object),allow_pickle=True)
