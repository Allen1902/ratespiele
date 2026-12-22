const L={
frech:{
hint:['Spitzt die Ohren. Oder was auch immer ihr da am Kopf habt.','Ein Hinweis. Ich male ihn euch leider nicht auf.','Achtung, jetzt kommt Bildung. Nicht erschrecken.','Kleiner Tipp. Passend zum geistigen Fassungsvermögen.','Ich sage es langsam. Für die Herrschaften in der letzten Reihe. Also für alle.'],
bored:['Hallo? Ist da oben jemand zu Hause?','Ich höre euch denken. Klingt wie ein leerer Eimer.','Meine Schildkröte wäre längst fertig. Und die ist aus Plüsch.','Soll ich Pizza bestellen? Das dauert hier ja noch.','Googeln gilt nicht. Obwohl, bei euch würde selbst das nichts bringen.'],
rage:['Jetzt reicht es! Ich kündige! Ich werde Toastbrot-Erklärer!','Seid ihr wahnsinnig? Das weiß doch jeder Goldfisch!','Ich raste aus! Mein Doktortitel raucht schon!','Aaaah! Wer hat euch durch die Schule gelassen?'],
hair:['Letzter Hinweis. Wenn ihr das nicht wisst, gebt eure Handys ab.','Einfacher geht es nicht. Höchstens noch mit Fingerpuppen.'],
joy:['Nein! Doch! Ooh! Ein Treffer! Ruft die Zeitung an!','Richtig! Sicher nur geraten, aber ich tanze trotzdem.','Unfassbar! Da wurde tatsächlich eine Gehirnzelle gesichtet!'],
cry:['Falsch! So falsch, dass es wehtut. Mama!','Nein, nein, nein! Ich habe für diese Sendung studiert!','Daneben! Nicht knapp. Sondern Nachbarkontinent.'],
laugh:['Ha ha ha! Sag das nochmal, ich nehme es auf!','Hi hi hi! Selten so gelacht. Und so wenig gewusst.','Ho ho! Das war keine Antwort, das war Kunst.'],
sulk:['Niemand? Gut. Ich rede jetzt nur noch mit der Wand. Die hört zu.','Toll. Ganz toll. Ich gehe zu den Pinguinen, die schätzen mich.']},
nett:{
hint:['Hier kommt ein Hinweis für euch.','Gut zuhören, ihr schafft das.'],
bored:['Na, raucht schon der Kopf?','Ich warte gern. Noch.'],
rage:['Oh je, jetzt werde ich aber ganz zappelig!'],
hair:['Letzter Hinweis. Jetzt klappt es bestimmt.'],
joy:['Hurra! Das war richtig!','Großartig! Ich tanze für dich!'],
cry:['Ach nein, leider daneben.','Knapp vorbei ist auch traurig.'],
laugh:['Hihi, das war lustig. Aber leider falsch.'],
sulk:['Keiner? Na gut, nächstes Mal.']}};
const INTRO={prof:'Guten Tag. Ich bin der Professor. Glaube ich jedenfalls.',lehr:'Na, ihr Süßen. Ich bin Frau Doktor Spitz. Aber heute dürft ihr mich duzen.',gob:'Hehe! Der Goblin ist da. Haltet eure Taschen fest.'};
const EXTRA={
lehr:{
hint:['Aufgepasst, meine Lieben.'],
bored:['Ich lehne mich solange zurück. Lasst euch ruhig Zeit, ich genieße eure Blicke.','So eine lange Stille. Dabei hatte ich mir den Abend aufregender vorgestellt.','Während ihr grübelt, lackiere ich mir die Nägel.','Na los. Ich mag Menschen, die sich etwas trauen.'],
rage:['Also wirklich! So viel Ahnungslosigkeit ist nicht mal mehr niedlich!','Strengt euch an! Ich habe mich doch nicht umsonst schick gemacht!','Jetzt werde ich streng. Und das wollt ihr nicht erleben. Oder doch?'],
hair:['Letzter Hinweis. Wer jetzt richtig liegt, bekommt mein schönstes Lächeln.'],
joy:['Oh, richtig. Kluge Köpfe finde ich ja äußerst anziehend.','Treffer. Dafür gibt es ein Küsschen. Durch die Luft, versteht sich.','Sieh an. Da wird mir ja richtig warm ums Herz.'],
cry:['Ach nein. Und ich hatte so große Pläne mit dir.','Falsch. Schade, ich fing gerade an, dich zu mögen.'],
laugh:['Falsch. Aber du guckst dabei so süß.','Netter Versuch. Sehr charmant und völlig daneben.'],
sulk:['Niemand? Dann hätte ich den Abend auch mit meiner Katze verbringen können.']},
gob:{
hint:['Psst! Ein Geheimnis. Hab ich geklaut.','Hier, ein Hinweis. Kostet euch nur eure Socken.','Sperrt die Lauscher auf, ihr Kartoffelköpfe.'],
bored:['Schnarch. Sogar mein Fußpilz denkt schneller.','Während ihr grübelt, esse ich eure Chips.','Na? Na? Na? Nichts. Wie schön.','Ich kratze mich solange. Überall.'],
rage:['Grrr! Ich beiße gleich ins Handy!','Ihr Hohlbirnen! Ihr Suppenschüsseln!','Ich stampfe! Ich spucke! Ich petze!'],
hair:['Letzter Hinweis, ihr Trantüten. Dann behalte ich die Punkte selbst.'],
joy:['Richtig? Igitt! Na gut, ich tanze.','Pfui, ein Schlaumeier! Nimm deine Punkte und geh.','Stimmt. Du hast geschummelt. Ich bin stolz auf dich.'],
cry:['Falsch! Ich heule. Vor Glück. Nein, vor Mitleid.','Buhuu! So viel Unsinn verkraftet kein Goblin.'],
laugh:['Hihihi! Falsch! Nochmal, nochmal!','Harhar! Selbst mein Stein weiß mehr. Und er heißt Bernd.'],
sulk:['Keiner weiß es. Die Punkte gehören jetzt mir. Ätsch.']}};
L.frech.hint.push('Also, der Hinweis lautet. Wo war ich? Ach ja. Wer seid ihr?');
L.frech.bored.push('Hat jemand meine Brille gesehen?');
// Begrüßung: erst freundlich, dann frech (e = ein Spieler, v = mehrere)
const GRUSS={
e:{frech:['Hallo, schön, dass wir etwas spielen.','Jetzt gebe ich dir den ersten Hinweis. Wenn ich mir dich so anschaue, werde ich wohl viele Hinweise geben müssen.'],
nett:['Hallo, schön, dass wir etwas spielen.','Jetzt gebe ich dir den ersten Hinweis. Viel Spaß und viel Glück.']},
v:{frech:['Hallo zusammen, schön, dass wir etwas spielen.','Jetzt gebe ich euch den ersten Hinweis. Wenn ich mir die Teilnehmer so anschaue, werde ich wohl viele Hinweise geben müssen.'],
nett:['Hallo zusammen, schön, dass wir etwas spielen.','Jetzt gebe ich euch den ersten Hinweis. Viel Spaß und viel Glück.']}};
const ANSAGE=['Hier ist Hinweis Nummer eins.','Achtung, jetzt kommt Hinweis Nummer zwei.','Aufgepasst, es folgt Hinweis Nummer drei.','Nun kommt Hinweis Nummer vier.','Und jetzt der letzte Hinweis, Nummer fünf.'];
// Sprüche nach dem Hinweis
const NACH={
nett:['Na, habt ihr eine Idee?','Überlegt in Ruhe.','Ich bin gespannt.'],
prof:['Na, klingelt es? Oder ist das nur der Tinnitus?','Ich sehe viele Fragezeichen und wenig Gehirn.','Lasst euch Zeit. Ich habe nur Jahrzehnte geforscht.','Das war eigentlich schon zu leicht. Eigentlich.','Ich sehe förmlich, wie es bei euch nicht arbeitet.'],
lehr:['Na? Oder lenke ich euch zu sehr ab?','Schaut nicht nur mich an, denkt nach. Obwohl, ein bisschen dürft ihr schon.','Ich warte. Und ich warte sehr dekorativ.','Na, Herzklopfen? Oder nur Denkschmerzen?','Wer es weiß, darf beim Buzzern ruhig forsch sein.'],
gob:['Na, ihr Kartoffelköpfe? Keine Ahnung? Herrlich!','Hehe. Die gucken wie Frösche im Regen.','Ich verrate nichts. Außer ihr gebt mir Kekse.','So viel Grübeln. Gleich qualmen eure Ohren.']};
export{L,INTRO,EXTRA,GRUSS,ANSAGE,NACH};
