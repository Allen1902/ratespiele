import sys,os,io,re,subprocess,difflib,base64,json;sys.path.insert(0,'/tmp/tts')
from ton import *;import soundfile as sf
D='/tmp/tts/sherpa-onnx-whisper-small/small-'
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='de',num_threads=1)
norm=lambda s:re.sub(r'[^a-zäöüß ]','',s.lower())
def wert(text,a):
    y=np.concatenate([np.zeros(6000,np.float32),librosa.resample(np.array(a.samples,np.float32),orig_sr=a.sample_rate,target_sr=16000),np.zeros(8000,np.float32)])
    s=r.create_stream();s.accept_waveform(16000,y);r.decode_stream(s);q=difflib.SequenceMatcher(None,norm(text),norm(s.result.text)).ratio()
    f,v,_=librosa.pyin(y,fmin=90,fmax=450,sr=16000,frame_length=1024,hop_length=320);f=f[v] if v.any() else np.array([1.]);st=12*np.log2(f/np.median(f));return q,float(np.percentile(st,95)-np.percentile(st,5)),s.result.text
def beste(t,text,sid,sp,n=3):
    k=[]
    for _ in range(n):
        a=sprich(t,text,sid,sp,16);k.append((a,*wert(text,a)))
    gut=[x for x in k if x[1]>=max(y[1] for y in k)-.04]
    return max(gut,key=lambda x:min(x[2],14)),[(round(x[1],2),round(x[2],1)) for x in k]
def fertig(name,teile,sr):
    p=lambda s:np.zeros(int(sr*s),np.float32);y=np.concatenate([z for t,q in teile for z in (np.array(t,np.float32),p(q))]);w=io.BytesIO();sf.write(w,y,sr,format='WAV')
    subprocess.run(['ffmpeg','-v','error','-y','-i','pipe:0','-af','highpass=f=60,equalizer=f=180:t=q:w=0.9:g=2,loudnorm=I=-17:TP=-2:LRA=14','-ar','44100','-ac','1','-b:a','96k',f'/tmp/tts/proben/{name}.mp3'],input=w.getvalue(),check=True)
if __name__=='__main__':
    t=lade(1);name,sid,sp=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
    teile=[]
    for a,b in W:
        for x in (a,b):
            (g,q,h,txt),alle=beste(t,x,sid,sp);print(name,round(q,2),round(h,1),alle,txt[:60],flush=True)
            teile.append((g.samples,(4 if x.endswith('?') else 1.2) if x is a else 2));sr=g.sample_rate
    np.save(f"/tmp/t/{name}.npy",np.array([(np.array(t,np.float32),q) for t,q in teile],dtype=object),allow_pickle=True);fertig(name,teile,sr)
