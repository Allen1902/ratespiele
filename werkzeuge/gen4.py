import json,base64,subprocess,io,glob,os,soundfile as sf,sherpa_onnx
def tts(dirn):
    p=f'voices/{dirn}';m=glob.glob(p+'/*.onnx')[0]
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=m,tokens=p+'/tokens.txt',data_dir=p+'/espeak-ng-data'),num_threads=2)))
SID=dict(hint=4,bored=5,rage=1,hair=1,joy=6,cry=2,laugh=0,sulk=2)
def mp3(au,flt):
    w=io.BytesIO();sf.write(w,au.samples,au.sample_rate,format='WAV')
    out=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-af',flt+'loudnorm=I=-16','-ar','22050','-ac','1','-b:a','48k','-f','mp3','pipe:1'],input=w.getvalue(),capture_output=True,check=True).stdout
    return base64.b64encode(out).decode()

SID.update(sag=4,nach=0)
js="const s=await import('data:text/javascript;base64,'+Buffer.from(require_).toString('base64'))"
src=base64.b64encode(open('ratespiele/sprueche.js','rb').read()).decode()
d=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"const s=await import('data:text/javascript;base64,{src}');console.log(JSON.stringify({{G:s.GRUSS,A:s.ANSAGE,N:s.NACH}}))"]))
need={('sag',x) for x in d['A']}|{('sag',x) for a in d['G'].values() for t in a.values() for x in t}|{('nach',x) for t in d['N'].values() for x in t}
T=tts('vits-piper-de_DE-thorsten_emotional-medium')
for v,(e,sid,flt) in {'karlsson':(tts('vits-piper-de_DE-karlsson-low'),lambda m:0,''),'kerstin':(tts('vits-piper-de_DE-kerstin-low'),lambda m:0,''),'quietsch':(T,lambda m:SID[m],'rubberband=pitch=1.6:tempo=1.05,')}.items():
    f=f'ratespiele/voices/{v}/saetze.json';o=json.load(open(f))
    for m,x in sorted(need): o[f'{m}|{x}']=mp3(e.generate(x,sid=sid(m),speed=1.0),flt)
    json.dump(o,open(f,'w'));print(v,len(o),len(need),flush=True)
