from form import *
n=sys.argv[1]
if n=='mann':
    d=np.load('/tmp/t/mann2.npy',allow_pickle=True);sr=int(d[-1][0]);y=np.concatenate([z for a,p in d[:-1] for z in (form(a,sr,.8,.92,1.35),np.zeros(int(sr*p),np.float32))]);out='mann_tief'
    af='highpass=f=50,equalizer=f=150:t=q:w=0.9:g=3,equalizer=f=3000:t=q:w=1:g=1.5'
else:
    y,sr=sf.read('/tmp/t/kob.wav');h,fo,out=(1.85,1.42,'kobold_helium') if n=='h1' else (2.3,1.55,'kobold_helium2')
    y=form(y,sr,h,fo,1.4);af='tremolo=f=34:d=0.22,highpass=f=180,equalizer=f=3400:t=q:w=1:g=5,vibrato=f=7:d=0.2,asoftclip=type=tanh:threshold=0.8'
sf.write(f'/tmp/t/{out}.wav',y,sr)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/t/{out}.wav','-af',af+',loudnorm=I=-17:TP=-2:LRA=14','-ar','44100','-ac','1','-b:a','96k',f'/tmp/tts/proben/{out}.mp3'],check=True)
z,_=librosa.load(f'/tmp/tts/proben/{out}.mp3',sr=16000);f,v,_=librosa.pyin(z[:16000*15],fmin=50,fmax=700,sr=16000,frame_length=1024,hop_length=320);f=f[v]
class A:pass
a=A();a.samples=z[:16000*28];a.sample_rate=16000
print('ERG',out,round(len(z)/16000),'Hz',round(np.median(f)),'Schwung',round(float(np.std(12*np.log2(f/np.median(f)))),1),wert('x',a)[2])
