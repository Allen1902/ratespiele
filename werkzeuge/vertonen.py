# Vertont die Witze aus witze.js mit der Stimme "kerstin" (Piper, CC0) nach voices/witze_l.json und witze_e.json.
# Aufruf im Hauptordner: python3 werkzeuge/vertonen.py ORDNER_DER_STIMME
# Braucht sherpa-onnx 1.12.40, soundfile, ffmpeg, node. Vorhandene Aufnahmen bleiben, gestrichene Witze fallen heraus.
import base64,io,json,os,re,subprocess,sys
import sherpa_onnx,soundfile as sf
P=sys.argv[1]
# Nur für die Aussprache, auf dem Handy steht der Text aus witze.js
AUSSPRACHE={'Chuck':'Tschack','FKK':'Eff Ka Ka','BH':'Be Ha','Viagra':'Wiagra'}
tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=P+'/de_DE-kerstin-low.onnx',tokens=P+'/tokens.txt',data_dir=P+'/espeak-ng-data'),num_threads=4)))
def mp3(text,tempo):
    for a,b in AUSSPRACHE.items():text=re.sub(rf'\b{a}\b',b,text)
    au=tts.generate(text,sid=0,speed=tempo);w=io.BytesIO();sf.write(w,au.samples,au.sample_rate,format='WAV')
    out=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-af','loudnorm=I=-16','-ar','16000','-ac','1','-b:a','32k','-f','mp3','pipe:1'],input=w.getvalue(),capture_output=True,check=True).stdout
    return base64.b64encode(out).decode()
witze=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{WITZE}from'./witze.js';console.log(JSON.stringify(WITZE))"]))
os.makedirs('voices',exist_ok=True)
for v,liste in witze.items():
    f=f'voices/witze_{v}.json';alt=json.load(open(f)) if os.path.exists(f) else {}
    # Die kurzen Pointen langsamer, damit man sie versteht
    neu={t:alt.get(t) or mp3(t,tempo) for w in liste for t,tempo in zip(w,(.95,.82))}
    json.dump(neu,open(f,'w'),ensure_ascii=False);print(f,len(neu),os.path.getsize(f)//1024,'KB')
