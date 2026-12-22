# Baut die Vorschau komplett aus dem Repository. netz.js der Vorschau (simulierte Personen) bleibt.
import re,glob,os,shutil
R='/home/user/ratespiele/';V='/home/user/vorschau/'
for f in [*glob.glob(R+'*.js'),R+'index.html',R+'stil.css']:
    n=os.path.basename(f)
    if n=='netz.js':continue
    s=re.sub(r"(\.(?:js|css|json|glb))\?v=\d+",r"\1",open(f).read())
    if n=='spiel.js':
        assert 'PERSONEN.map((_,i)=>i)' in s;s=s.replace('PERSONEN.map((_,i)=>i)','PERSONEN.map((_,i)=>i).slice(0,8)')
    if n=='index.html':
        s=re.sub(r'<script src="[^"]*mqtt[^"]*"></script>\n','',s)
        s=s.replace('<title>Spieleabend</title>','<title>Spieleabend Vorschau</title>\n<meta name="claude:search" content="Vorschau einer Sammlung von Trinkspielen für Erwachsene in Schwarz, Gold und Dunkelrot. Name eingeben, Spiel wählen und mit zwei simulierten Mitspielerinnen Wer bin ich?, Ich hab noch nie oder Nicht lachen! spielen.">')
        s=s.replace('</head>','<style>#qr,#link,#lobbyinfo{display:none!important}#vorschau{color:var(--leise);font-size:16px;border-top:1px solid var(--linie);margin-top:32px;padding-top:12px}</style>\n</head>')
        i=s.index('<div id="treffer"');s=s[:i]+'<p id="vorschau">Vorschau: Tippe im Spiel auf "Freunde einladen", dann spielen Berta und Carla mit. Beide sind simuliert.</p>\n'+s[i:]
    open(V+n,'w').write(s)

shutil.rmtree(V+'voices',ignore_errors=True);shutil.copytree(R+'voices',V+'voices')
