import re,json,base64,subprocess,io,glob,soundfile as sf,sherpa_onnx
s=open('site/index.html').read()
# 2) Alle Sätze sammeln
L=s[s.index('const L={'):s.index("let tone_c=")]
H=s[s.index('const hints='):].split('\n')[0]
d=json.loads(subprocess.check_output(['node','-e',L+H+';console.log(JSON.stringify({L,hints,EXTRA,INTRO}))']))
need=set()
for t in d['L'].values():
    for m,a in t.items():
        for x in a: need.add((m,x))
for t in d['EXTRA'].values():
    for m,a in t.items():
        for x in a: need.add((m,x))
for x in d['INTRO'].values(): need.add(('hint',x))
for m in ('hint','hair'):
    for h in d['hints']: need.add((m,h))
for h in d['hints']: need.add(('rage',h))
need|={('rage','Nochmal:'),('sulk','Es war Albert Einstein.'),('bored','Na dann. Sag den Namen.'),('laugh','So klinge ich jetzt. Auch nicht schlimmer als euer Allgemeinwissen.')}
need=sorted(need)

def tts(dirn):
    p=f'voices/{dirn}';m=glob.glob(p+'/*.onnx')[0]
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=m,tokens=p+'/tokens.txt',data_dir=p+'/espeak-ng-data'),num_threads=2)))
SID=dict(hint=4,bored=5,rage=1,hair=1,joy=6,cry=2,laugh=0,sulk=2)
def mp3(au,flt):
    w=io.BytesIO();sf.write(w,au.samples,au.sample_rate,format='WAV')
    out=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-af',flt+'loudnorm=I=-16','-ar','22050','-ac','1','-b:a','48k','-f','mp3','pipe:1'],input=w.getvalue(),capture_output=True,check=True).stdout
    return base64.b64encode(out).decode()
def make(vid,engine,sid,flt=''):
    out={f'{m}|{x}':mp3(engine.generate(x,sid=sid(m),speed=1.0),flt) for m,x in need}
    json.dump(out,open(f'site/voices/{vid}.json','w'));print(vid,len(out),flush=True)
T=tts('vits-piper-de_DE-thorsten_emotional-medium')
make('thorsten',T,lambda m:SID[m])
make('quietsch',T,lambda m:SID[m],'rubberband=pitch=1.6:tempo=1.05,')
make('brumm',T,lambda m:SID[m],'rubberband=pitch=0.7:tempo=0.97,')
for n in ('kerstin','karlsson'): make(n,tts(f'vits-piper-de_DE-{n}-low'),lambda m:0)
