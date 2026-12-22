# Stand am 22.12.2026

Zum Weiterarbeiten in einem neuen Chat: zuerst diese Datei lesen, dann VERLAUF.md (alle Entscheidungen).

## Hier geht es weiter
- Alles liegt im Zweig claude/project-thread-bupkep, Pull Request 1. Noch nicht zusammengeführt, die Live-Adresse zeigt deshalb eine ältere Version. Onlinestellen nur nach ausdrücklicher Freigabe
- Als Nächstes: Muster in bilder/ aussuchen, Rest in bilder.js eintragen. Danach erscheint die Kategorie "Bilder und Clips" von selbst
- Die Kategorie ist mit Testbildern auf zwei simulierten Handys geprüft, alles andere mit drei simulierten Handys. Auf echten Handys ist noch nichts geprüft

## Anwendung "Spieleabend"
- Trinkspiele für Erwachsene, Humor und Erotik. Rein ab 18, kein netter Ton, keine Auswahl "ohne Alkohol"
- Live: https://allen1902.github.io/ratespiele/?v=27 (bei Änderungen die Versionsnummern in index.html, spiel.js und den Importen erhöhen)
- Ohne AR, ohne Unity. Bis zu 8 Handys, Verbindung über MQTT (netz.js), verschlüsselt; der Schlüssel steht nur im QR-Code
- Start: Abfrage ab 18, Name, weiblich oder männlich, Liste der Spiele (spiele.js). Im gewählten Spiel "Freunde einladen" (QR-Code, gilt für den ganzen Abend)
- Design: Bar am späten Abend, Schwarz und Gold, Rot für Buzzer und Karten, alles sehr dunkel, Gold nur als Linie und Schrift, viel Tiefe und Kontrast (ausdrücklich gewünscht, Freigabe steht noch aus) oben in stil.css, Schriften in schriften/ (freie Lizenz). Stimmung über Licht, Farbe und Texte
- Gruppe ergibt sich aus den Angaben: Frauenrunde, Männerrunde, gemischte Gruppe
- Keine Figuren und keine Moderation mehr (ausdrücklich gewünscht). Die erotischen, frechen Sprüche bleiben als Text (sprueche.js)
- Alles wird gelesen, ohne Stimme. Ausnahme: "Nicht lachen!". Kurze Töne (Jubel, Alarm) bleiben
- Nach der Auswahl eines Spiels steht eine kurze Erklärung (regeln in spiele.js), auch auf den Handys der Mitspieler

## Spiel "Nicht lachen!" (nichtlachen.js, Witze in witze.js, Stimme in stimme.js)
- Reine Witzrunden laufen nur auf dem Handy des Gastgebers (ausdrücklich gewünscht): kein Einladen, kein Antippen, kein Alarm auf anderen Handys. Verbundene Handys zeigen nur einen Hinweis
- Alle nehmen einen kleinen Schluck Wasser in den Mund (im Sitzen), das Handy erzählt Witze. Wer lacht, trinkt, die Runde passt selbst auf. Der Gastgeber tippt auf "Nächster Witz"
- Endet der Aufbau mit einer Frage, kommt die Pointe nach 3 Sekunden, sonst nach 1,2. Sie steht erst da, wenn die Stimme sie gesprochen hat
- Mehrere Kategorien wählbar, dazu "Alles gemischt". Jede gewählte kommt etwa gleich oft vor, ohne Wiederholung am selben Abend
- Kategorie Bilder und Clips (bilder.js, Ordner bilder/): erscheint erst, wenn die Liste gefüllt ist. Dann verbinden sich alle über den QR-Code, Bilder und Clips laufen auf allen Handys, Clips haben nur beim Gastgeber Ton. Vorgelesen wird nur beim Gastgeber. Nur CC0 oder gemeinfrei, weil das Repository öffentlich ist
- 190 Witze, vorläufig: Lustig 45 (Flachwitze, richtige Witze), Chuck Norris 105 (97 nach einer gelieferten Liste, in eigenen Worten), Erotisch 40. es wird noch gestrichen und ergänzt
- Chuck Norris ist am 19.3.2026 gestorben, Witze über seinen Tod bleiben draußen
- Stimme: Kobold mit Helium (ausdrücklich gewählt) für Lustig und Chuck Norris, Frauenstimme Neu 1 für die erotischen Witze. Nach Änderungen an witze.js: werkzeuge/vertonen.py. Ohne Aufnahme liest das Handy selbst vor
- Der Kobold lacht ab und zu nach der Pointe (voices/lachen_1.mp3 bis lachen_5.mp3): echte Lacher von Erwachsenen, bigsoundbank.com, CC0, höher und heller gemacht
- vorrat.js sorgt dafür, dass sich Sätze und Witze am selben Abend nicht wiederholen

## Spiel "Ich hab noch nie" (nochnie.js, Sätze in nochnie_saetze.js)
- Ab 2 Personen. Alle antworten geheim, wer Ja sagt, trinkt. "Noch nie" und "Sag ich nicht" werden nie angezeigt
- Variante Lustig oder Erotisch: wählt der Gastgeber vor dem Start, gilt für alle. Andere Spiele können sie über 'variante' in felder (spiele.js) nutzen
- 200 Sätze, 100 je Variante, vorläufig: es wird noch gestrichen und ergänzt. Gespielte Sätze wiederholen sich am selben Abend erst, wenn alle dran waren (Speicher im Gastgeberhandy, 12 Stunden)
- Manche Sätze gelten nur für Frauen oder nur für Männer

## Spiel "Wer bin ich?"
- Trinkregeln: falsch 1 Schluck, richtig verteilt 3 bis 1 Schlucke je nach Hinweis, weiß es keiner, trinken alle
- Richtige Antwort: 4 Sekunden "Richtig!" auf allen Handys mit Name, Lösung, Konfetti und Jubelton (treffer.js), danach ein Spruch und Verteilen
- Schlucke verteilen: Wer richtig rät, tippt eine Person an oder lässt den Zufall entscheiden (nach 30 Sekunden automatisch). Deren Handy vibriert und zeigt "Du musst trinken" (alarm.js). iPhone kann im Browser nicht vibrieren, dort Ton und Blinken
- Ablauf: Begrüßung, Hinweis groß auf der Karte, nach einer Lesepause ein Spruch darunter
- Universalmarker "Alldingo Gaming" (marker.png) liegt für spätere Spiele bereit

## Stimmen für eine spätere Auswahl
Alle behalten (ausdrücklich gewünscht), Hörproben im Ordner stimmen/. Supertonic 3 über sherpa-onnx, Modell unter OpenRAIL-M: Aufnahmen frei nutzbar, müssen als künstlich erzeugt gekennzeichnet sein. Je Text mehrere Versuche, der lebendigste verständliche gewinnt.

| Name | Einstellung |
| --- | --- |
| Neu 1 | Stimme 2, Tempo 0,98 |
| Neu 2 | Stimme 0, Tempo 1,0 |
| Neu 3 | Stimme 4, Tempo 0,98 |
| Mann neu | Stimme 5, Tempo 1,0 |
| Kobold | Stimme 8, Tempo 1,04, lacht über das Zeichen <laugh>, danach mit ffmpeg verfremdet |
| Mann, tiefer und lustiger | Stimme 5, danach mit pyworld umgeformt: Höhe 0,8, Klangfarbe 0,92, Schwung 1,35 |
| Kobold mit Helium | Kobold vor der Verfremdung, Höhe 1,85, Klangfarbe 1,42, Schwung 1,4 |
| Kobold mit viel Helium | wie eben, Höhe 2,3, Klangfarbe 1,55 |
| Frau A, Frau B | Stimme 2 und 4, Tempo 0,82, tiefer |
| Mann A, Mann B | Stimme 6 und 9, Tempo 0,84 |
| Frau C, jetzt (bis 22.12. im Spiel) | Piper kerstin (CC0) |
| Mann C | Piper thorsten (CC0) |

- Keine Kinderstimme: Die Anwendung ist ab 18

## Regeln für Inhalte
1. Mindestalter 18 Jahre
2. Keine Nacktheit, keine sexuellen Handlungen, keine sexualisierten Bilder
3. Nichts Sexuelles über echte Personen. Über Chuck Norris nur in seiner eigenen Variante
4. Keine Herablassung gegenüber Gruppen; erotische, verführerische Sprüche mit Humor gewünscht

## Offen
- Muster aussuchen: 12 Bilder und 2 Clips, Nummern, Quellen und Lizenzen in bilder/QUELLEN.md
- Sprüche zu den Bildern im Spiel anzeigen? Vorschlag: ja. Dafür fehlt noch ein Feld in bilder.js und in der Anzeige
- Mehr Clips. Wikimedia bremst automatisches Laden, Pixabay und Pexels lehnen es ab. Clips können von Hand geladen und geschickt werden, dann Lizenz prüfen
- Undeutliche Witze nennen. Die automatische Prüfung war unsicher bei: Nach Farbe. / Dann ist Matt. / Chuck Norris trägt keine Uhr. / Alle von Chuck Norris. / Es flieht vor Chuck Norris. / Chuck Norris lügt nie. / Chuck Norris zielt nie. / Google fragt bei ihm nach. / Bei Chuck Norris hunderteinundvierzig. / Chuck Norris schon. / Allein. / Wie klingt es, wenn Chuck Norris angeln geht? / Er kaut Bienen. / Ohne Schein. / Chuck Norris liest keine Bücher. / Chuck Norris hat im Lotto gewonnen.
- Lacher des Kobolds beurteilen (voices/lachen_1.mp3 bis lachen_5.mp3)
- Listen streichen und ergänzen: listen/saetze.md, listen/witze.md
- Drei Chuck-Norris-Witze über seinen Tod: bleiben sie draußen?
- Dunkles Design freigeben
- Test auf echten Handys, danach Onlinestellen freigeben
- Weitere Spiele: Wer würde eher?, Wahrheit oder Schluck, Musikratespiel (eigene MP3 auf dem Gastgeberhandy), eine Art Bier Pong
- Spruchliste mit 18 Vorschlägen (unten) noch nicht abgestimmt

## Spruchvorschläge
1. Na, ihr Süßen. Schön, dass ihr gekommen seid. Ich habe mich extra für euch hübsch gemacht.
2. Kommt ruhig näher. Ich beiße nur auf Wunsch.
3. Spitzt die Ohren. Ich flüstere nur ungern zweimal.
4. Ein kleines Geheimnis. Nur für euch.
5. Aufgepasst, jetzt wird es prickelnd.
6. Lenke ich euch etwa ab? Wie schmeichelhaft.
7. Lasst euch Zeit. Ich mag es, wenn man sich Mühe gibt.
8. Schaut mir ruhig in die Augen. Dort steht die Antwort aber auch nicht.
9. So still? Dabei hatte ich auf Herzklopfen gehofft.
10. Jetzt muss ich streng werden. Und ihr genießt das auch noch.
11. So viel Warten hält nicht mal mein Lippenstift aus.
12. Treffer. Kluge Köpfe finde ich unwiderstehlich.
13. Oh, richtig. Jetzt wird mir ganz warm.
14. Das verdient ein Zwinkern. Und was für eins.
15. Daneben. Aber dein Lächeln rettet dich.
16. Falsch, mein Lieber. Versuch es noch einmal, mit Gefühl.
17. Schade. Ich fing gerade an zu schwärmen.
18. Keiner? Dann bleibt mein Geheimnis heute bei mir.

## Werkzeuge (Ordner werkzeuge/)
Die Pfade in den Tests zeigen auf /tmp/t und /home/user und müssen angepasst werden. Die Tests brauchen Playwright, aedes und websocket-stream.
- vertonen.py: Witze vertonen. Braucht das Modell Supertonic 3 und whisper-small für sherpa-onnx (Veröffentlichungen auf GitHub, k2-fsa/sherpa-onnx)
- stimmen/: Skripte, mit denen die Hörproben entstanden sind
- tests.sh: startet abend.js (alle Spiele, drei simulierte Handys) und bilder_test.js (Bilder auf zwei Handys, mit einer Kopie samt Testbildern in /tmp/t/probe), dazu abend_broker.js
- pause.mjs, misch.mjs, breite_test.js, vorschau_test.js: Pause, Mischung, Breiten, Vorschau
- vorschau.py mit vorschau_netz.js: baut die private Vorschau mit simulierten Mitspielerinnen
