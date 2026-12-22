# Vertont die Witze aus witze.js nach voices/witze_<Variante>.json, {Text: mp3 als Base64}.
# Aufruf im Hauptordner: python3 werkzeuge/vertonen.py ORDNER_SUPERTONIC ORDNER_WHISPER [Variante ...]
# Braucht sherpa-onnx, pyworld, librosa, numpy, ffmpeg, node. Vorhandene Aufnahmen in AUFNAHMEN bleiben,
# zum Neuaufnehmen dort die Datei löschen. Gestrichene Witze fallen heraus.
import base64,difflib,hashlib,json,os,re,subprocess,sys
from multiprocessing import Pool
import librosa,numpy as np,pyworld as pw,sherpa_onnx as S

# sid und tempo gelten für Supertonic 3. form: Höhe, Klangfarbe (über 1 heller, unter 1 dunkler), Schwung (über 1 mehr Höhen und Tiefen)
STIMMEN={
    'neu1':dict(sid=2,tempo=.98),
    'neu2':dict(sid=0,tempo=1.),
    'neu3':dict(sid=4,tempo=.98),
    'mann_tief':dict(sid=5,tempo=.94,form=(.8,.92,1.35)),
    'kobold_helium':dict(sid=8,tempo=1.04,form=(1.85,1.42,1.4),
        klang='tremolo=f=34:d=0.22,highpass=f=180,equalizer=f=3400:t=q:w=1:g=5,vibrato=f=7:d=0.2,asoftclip=type=tanh:threshold=0.8'),
}
# Stimme je Variante. Der Kobold spricht nicht die erotischen Witze
WER={'l':'kobold_helium','c':'kobold_helium','e':'neu1'}
# Nur für die Aussprache, auf dem Handy steht der Text aus witze.js
AUSSPRACHE={}
AUFNAHMEN='/tmp/aufnahmen'
RATE=24000

def laden():
    global tts,hoeren
    D,W=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/small-'
    tts=S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=S.OfflineTtsSupertonicModelConfig(
        duration_predictor=D+'duration_predictor.int8.onnx',text_encoder=D+'text_encoder.int8.onnx',vector_estimator=D+'vector_estimator.int8.onnx',
        vocoder=D+'vocoder.int8.onnx',tts_json=D+'tts.json',unicode_indexer=D+'unicode_indexer.bin',voice_style=D+'voice.bin'),num_threads=1)))
    hoeren=S.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='de',num_threads=1)

def sprechen(text,st):
    g=S.GenerationConfig();g.sid=st['sid'];g.num_steps=10;g.speed=st['tempo'];g.extra['lang']='de'
    a=tts.generate(text,g);y=librosa.resample(np.array(a.samples,np.float32),orig_sr=a.sample_rate,target_sr=RATE)
    laut=np.where(np.abs(y)>.01)[0]
    return y[max(0,laut[0]-int(.12*RATE)):laut[-1]+int(.2*RATE)]

nur=lambda s:re.sub(r'[^a-zäöüß ]','',s.lower())
def verstanden(text,y):
    y=np.concatenate([np.zeros(6000,np.float32),librosa.resample(y,orig_sr=RATE,target_sr=16000),np.zeros(8000,np.float32)])
    s=hoeren.create_stream();s.accept_waveform(16000,y);hoeren.decode_stream(s)
    return difflib.SequenceMatcher(None,nur(text),nur(s.result.text)).ratio(),s.result.text

def tonhoehe(y):
    y=np.asarray(y,np.float64);f,t=pw.harvest(y,RATE,f0_floor=60,f0_ceil=450);return y,pw.stonemask(y,f,t,RATE),t
def lebendig(y):
    f=tonhoehe(y)[1];f=f[f>0]
    return float(np.subtract(*np.percentile(12*np.log2(f),[95,5]))) if len(f)>5 else 0.

def umformen(y,hoehe,farbe,schwung):
    y,f,t=tonhoehe(y);sp=pw.cheaptrick(y,f,t,RATE);ap=pw.d4c(y,f,t,RATE);v=f>0
    if v.any():
        m=np.median(f[v]);f=np.where(v,np.clip(m*hoehe*(np.maximum(f,1)/m)**schwung,45,700),0.)
    x=np.arange(sp.shape[1]);q=np.minimum(x/farbe,len(x)-1)
    zieh=lambda A:np.array([np.interp(q,x,a) for a in A]).copy(order='C')
    return pw.synthesize(f,np.exp(zieh(np.log(sp))),np.clip(zieh(ap),0,1),RATE)

def aufnehmen(auftrag):
    datei,text,stimme=auftrag;st=STIMMEN[stimme]
    if os.path.exists(datei):return None
    sagen=text
    for a,b in AUSSPRACHE.items():sagen=re.sub(rf'\b{a}\b',b,sagen)
    # Bis zu vier Versuche: lebendig und von der Spracherkennung verstanden
    k=[]
    for n in range(4):
        y=sprechen(sagen,st)
        if n==0 and lebendig(y)<7:continue
        k.append((*verstanden(sagen,y),y))
        if k[-1][0]>=.93:break
    q,gehoert,y=max(k,key=lambda x:x[0])
    if 'form' in st:y=umformen(y,*st['form'])
    y=y/max(1e-6,np.sqrt(np.mean(y[np.abs(y)>.01*np.abs(y).max()]**2)))*.12
    af=(st['klang']+',' if 'klang' in st else '')+'alimiter=limit=0.85'
    mp3=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(RATE),'-ac','1','-i','pipe:0','-af',af,'-ar',str(RATE),'-b:a','40k','-f','mp3','pipe:1'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
    open(datei,'wb').write(mp3)
    return round(q,2),text,gehoert

if __name__=='__main__':
    witze=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{WITZE}from'./witze.js';console.log(JSON.stringify(WITZE))"]))
    os.makedirs(AUFNAHMEN,exist_ok=True);os.makedirs('voices',exist_ok=True)
    varianten=sys.argv[3:] or list(witze);alles={}
    for v in varianten:
        for w in witze[v]:
            for text in w:
                name=hashlib.sha1(f'{WER[v]}|{text}|'.encode()).hexdigest()[:16]
                alles[v,text]=(f'{AUFNAHMEN}/{name}.mp3',text,WER[v])
    with Pool(4,laden) as p:
        for e in p.imap_unordered(aufnehmen,alles.values()):
            if e and e[0]<.9:print(*e,sep=' | ',flush=True)
    for v in varianten:
        f=f'voices/witze_{v}.json'
        json.dump({t:base64.b64encode(open(a[0],'rb').read()).decode() for (x,t),a in alles.items() if x==v},open(f,'w'),ensure_ascii=False)
        print('fertig',f,os.path.getsize(f)//1024,'KB',flush=True)
