exec(open('gen.py').read().split('# 2) Alle Sätze')[0].split("s=open('professor.html').read()")[0])
import os
exec("def tts"+open('gen.py').read().split("def tts")[1].split("T=tts(")[0])
d=json.loads(subprocess.check_output(['node','--input-type=module','-e',"const s=await import('/home/claude/app/sprueche.js');const p=(await import('/home/claude/app/personen.js')).default;console.log(JSON.stringify({L:s.L,E:s.EXTRA,I:s.INTRO,p}))"]))
need={('bored','Na dann. Sag den Namen.')}
for t in list(d['L'].values())+list(d['E'].values()):
    for m,a in t.items(): need|={(m,x) for x in a}
need|={('hint',x) for x in d['I'].values()}
T=tts('vits-piper-de_DE-thorsten_emotional-medium')
voices={'karlsson':(tts('vits-piper-de_DE-karlsson-low'),lambda m:0,''),'kerstin':(tts('vits-piper-de_DE-kerstin-low'),lambda m:0,''),'quietsch':(T,lambda m:SID[m],'rubberband=pitch=1.6:tempo=1.05,')}
for v,(e,sid,flt) in voices.items():
    os.makedirs(f'app/voices/{v}',exist_ok=True)
    json.dump({f'{m}|{x}':mp3(e.generate(x,sid=sid(m),speed=1.0),flt) for m,x in sorted(need)},open(f'app/voices/{v}/saetze.json','w'))
    for i,p in enumerate(d['p']):
        json.dump({x:mp3(e.generate(x,sid=sid('hint'),speed=1.0),flt) for x in p[3]+[f'Es war {p[0]}.']},open(f'app/voices/{v}/p{i}.json','w'))
    print(v,flush=True)
