import re,json,base64,subprocess,io,glob,soundfile as sf,sherpa_onnx
s=open('professor.html').read()

# 1) Seite auf Audiodateien umstellen
a=s.index("const pitch={");b=s.index("const enable=")
s=s[:a]+'''let ctx,nodes=[],job=0;const cache={};
const load=id=>cache[id]||(cache[id]=fetch('voices/'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete cache[id];throw e}));
const stop=()=>{job++;nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes=[]};
async function say(mood,parts){
  const me=job;
  try{
    const set=await load($('vsel').value);
    const bufs=await Promise.all(parts.map(p=>{const c=set[mood+'|'+p];return ctx.decodeAudioData(Uint8Array.from(atob(c),x=>x.charCodeAt(0)).buffer)}));
    if(me!==job)return;
    let at=ctx.currentTime+.05;
    for(const buf of bufs){const n=ctx.createBufferSource();n.buffer=buf;n.connect(ctx.destination);n.start(at);nodes.push(n);at+=buf.duration+.12}
    talkUntil=performance.now()+(at-ctx.currentTime)*1000;
  }catch(e){if(me===job)$('bubble').textContent+=' (Ton konnte nicht geladen werden.)'}
}
function act(mood,parts,prefix=''){
  const text=prefix+parts.join(' ');
  $('bubble').textContent=text;setMood(mood);stop();
  talkUntil=performance.now()+Math.min(6000,text.length*65);
  if(voice){ctx=ctx||new AudioContext();ctx.resume();say(mood,parts)}
}
'''+s[b:]
s=s.replace("const who=t=>{const n=$('name').value.trim();return n?n+'! '+t:t};","const who=()=>{const n=$('name').value.trim();return n?n+'! ':''};")
rep={
"act(final?'hair':'hint',pick(final?'hair':'hint')+' '+hints[idx]);":"act(final?'hair':'hint',[pick(final?'hair':'hint'),hints[idx]]);",
"act('bored',pick('bored'))),8);":"act('bored',[pick('bored')]),8);",
"later(()=>act('bored',pick('bored')),8);":"later(()=>act('bored',[pick('bored')]),8);",
"later(()=>act('rage',pick('rage')+' Nochmal: '+hints[idx]),14);":"later(()=>act('rage',[pick('rage'),'Nochmal:',hints[idx]]),14);",
"act('sulk',pick('sulk')+' Es war Albert Einstein.')":"act('sulk',[pick('sulk'),'Es war Albert Einstein.'])",
"act('bored',who('Na dann. Sag den Namen.'))":"act('bored',['Na dann. Sag den Namen.'],who())",
"later(()=>act('bored',pick('bored')),7)":"later(()=>act('bored',[pick('bored')]),7)",
"act('joy',who(pick('joy')))":"act('joy',[pick('joy')],who())",
"act(m,who(pick(m)))":"act(m,[pick(m)],who())",
"act(m,pick(m))":"act(m,[pick(m)])",
}
for k,v in rep.items(): s=s.replace(k,v)
s=s.replace("if(!voice)try{speechSynthesis.cancel()}catch(x){}","if(!voice)stop()")
a=s.index("let voices=[];");b=s.index("const L={")
s=s[:a]+"const SAMPLE='So klinge ich jetzt. Auch nicht schlimmer als euer Allgemeinwissen.';\n$('vsel').onchange=()=>act('laugh',[SAMPLE]);\n"+s[b:]
V=[('thorsten','Stimme: Professor mit Gefühlen (Thorsten)'),('kerstin','Stimme: Frau Professor (Kerstin)'),('karlsson','Stimme: Herr Karlsson'),('quietsch','Stimme: Quietschzwerg'),('brumm','Stimme: Brummbär')]
s=s.replace('<select id="vsel" aria-label="Stimme wählen"></select>','<select id="vsel" aria-label="Stimme wählen">'+''.join(f'<option value="{i}">{n}</option>' for i,n in V)+'</select>')
open('site/index.html','w').write(s)

# 2) Alle Sätze sammeln
L=s[s.index('const L={'):s.index('const hints=')]
H=s[s.index('const hints='):].split('\n')[0]
d=json.loads(subprocess.check_output(['node','-e',L+H+';console.log(JSON.stringify({L,hints}))']))
need=set()
for t in d['L'].values():
    for m,a in t.items():
        for x in a: need.add((m,x))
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
