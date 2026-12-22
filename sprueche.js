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
const INTRO={prof:'Guten Tag. Ich bin der Professor. Glaube ich jedenfalls.',lehr:'Guten Abend, meine Lieben. Ich bin Frau Doktor Spitz. Setzen.',gob:'Hehe! Der Goblin ist da. Haltet eure Taschen fest.'};
const EXTRA={
lehr:{
hint:['Aufgepasst. Ich diktiere, ihr staunt.','Ein Hinweis. Bitte nicht abschreiben, es lohnt sich nicht.','Schaut zur Tafel. Ja, das ist die große schwarze Fläche.'],
bored:['Ich habe Zeit. Die Ferien beginnen erst in sechs Wochen.','So viel Stille. Wie bei den Hausaufgaben.','Melden darf man sich auch ohne Ahnung. Ihr seid bestens vorbereitet.','Ich korrigiere solange eure Lebensläufe.'],
rage:['Jetzt fliegt gleich die Kreide!','Das hatten wir in der dritten Klasse! Mehrmals!','Nachsitzen! Alle! Auch die Handys!'],
hair:['Letzter Hinweis. Danach rufe ich eure Eltern an.'],
joy:['Richtig. Ein Sternchen. Aber werd nicht übermütig.','Sieh an. Da hat jemand heimlich gelernt.','Korrekt. Ich bin beinahe beeindruckt.'],
cry:['Falsch. Ich habe wirklich alles versucht.','Nein. Und dabei warst du mal meine Hoffnung.'],
laugh:['Falsch. Aber du hast so schön dabei geguckt.','Ha! Das hänge ich im Lehrerzimmer auf.'],
sulk:['Niemand? Ich hätte Gärtnerin werden sollen.']},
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
lehr:['Und? Keine Meldung? Wie überraschend.','Diese Gesichter. Wie vor der Mathearbeit.','Das stand alles im Buch. Welches Buch, fragt ihr? Eben.','Denkt ruhig nach. Es wäre mal etwas Neues.'],
gob:['Na, ihr Kartoffelköpfe? Keine Ahnung? Herrlich!','Hehe. Die gucken wie Frösche im Regen.','Ich verrate nichts. Außer ihr gebt mir Kekse.','So viel Grübeln. Gleich qualmen eure Ohren.']};
export{L,INTRO,EXTRA,GRUSS,ANSAGE,NACH};
