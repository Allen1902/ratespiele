# Stand am 22.12.2026

Zum Weiterarbeiten in einem neuen Chat: zuerst diese Datei lesen.

## Anwendung "Spieleabend"
- Trinkspiele für Erwachsene, Humor und Erotik. Rein ab 18, kein netter Ton, keine Auswahl "ohne Alkohol"
- Live: https://allen1902.github.io/ratespiele/?v=22 (bei Änderungen die Versionsnummern in index.html, spiel.js, figuren.js erhöhen)
- Ohne AR, ohne Unity. Bis zu 8 Handys, Verbindung über MQTT (netz.js), verschlüsselt; der Schlüssel steht nur im QR-Code
- Start: Abfrage ab 18, Name, weiblich oder männlich, Liste der Spiele (spiele.js). Im gewählten Spiel "Freunde einladen" (QR-Code, gilt für den ganzen Abend)
- Design: Bar am späten Abend, Schwarz und Gold, Rot für Vorhang, Buzzer und Karten, alles sehr dunkel, Gold nur als Linie und Schrift, viel Tiefe und Kontrast (Wunsch von Allen, Freigabe steht noch aus) oben in stil.css, Schriften in schriften/ (freie Lizenz). Stimmung über Licht, Farbe und Texte
- Gruppe ergibt sich aus den Angaben: Frauenrunde, Männerrunde, gemischte Gruppe
- Moderatorin oder Moderator erscheinen erst im Spiel, Spiele gehen auch ohne sie

## Spiel "Ich hab noch nie" (nochnie.js, Sätze in nochnie_saetze.js)
- Ohne Moderatorin, ab 2 Personen. Alle antworten geheim, wer Ja sagt, trinkt. "Noch nie" und "Sag ich nicht" werden nie angezeigt
- Variante Lustig oder Erotisch: wählt der Gastgeber vor dem Start, gilt für alle. Andere Spiele können sie über 'variante' in felder (spiele.js) nutzen
- 200 Sätze, 100 je Variante, vorläufig: Allen streicht und ergänzt noch. Gespielte Sätze wiederholen sich am selben Abend erst, wenn alle dran waren (Speicher im Gastgeberhandy, 12 Stunden)
- Manche Sätze gelten nur für Frauen oder nur für Männer

## Spiel "Wer bin ich?"
- Trinkregeln: falsch 1 Schluck, richtig verteilt 3 bis 1 Schlucke je nach Hinweis, weiß es keiner, trinken alle
- Richtige Antwort: 4 Sekunden "Richtig!" auf allen Handys mit Name, Lösung, Konfetti und Jubelton (treffer.js), danach Luftkuss und Verteilen
- Schlucke verteilen: Wer richtig rät, tippt eine Person an oder lässt den Zufall entscheiden (nach 30 Sekunden automatisch). Deren Handy vibriert und zeigt "Du musst trinken" (alarm.js). iPhone kann im Browser nicht vibrieren, dort Ton und Blinken
- Belohnung (BELOHNUNGEN in spiel.js): Treffer Luftkuss mit Zwinkern, Sieg Partytanz, angezogen. Bisher nur Moderatorin, die anderen jubeln
- Ablauf: freundliche Begrüßung, dann frech; Hinweis ankündigen, Hinweis allein, kurze Pause, dann Spruch
- Universalmarker "Alldingo Gaming" (marker.png) liegt für spätere Spiele bereit

## Figuren
- Moderatorin (intern "lehr", lehrerin.js, modelle/lehrerin.glb): realistisches Modell, Microsoft Rocketbox Business_Female_04 (MIT), selbst gebauter Rock bis zum Knie und Bluse mit tiefem Ausschnitt, steht (kein Stuhl, kein Tisch), aufgenommene Bewegungen
- Professor und Goblin: noch im alten Comicstil
- Stimme der Moderatorin: Piper "kerstin", vorerst gut

## Regeln für alle Figuren und Animationen
1. Mindestalter 18 Jahre
2. Keine komplette Nacktheit: Intimbereich immer bedeckt, die komplette Brust nie zu sehen, tiefer Ausschnitt erlaubt
3. Keine echten Personen
4. Keine Herablassung, keine sexuellen Handlungen; erotische, verführerische Sprüche mit etwas Humor gewünscht
- Kein Ausziehen und keine erotischen Tänze als Belohnung

## Offen
- Weitere Spiele vorgeschlagen: Wer würde eher?, Wahrheit oder Schluck
- Spieleabend auf echten Handys prüfen
- Moderatorin ist für männliche Teilnehmer gedacht; attraktiver männlicher Moderator folgt (Vorschaubilder der Modelle: Download erst nach Zustimmung)
- Name der Moderatorin (stellt sich noch als "Frau Doktor Spitz" vor)
- Spruchliste mit 18 Vorschlägen (unten) noch nicht abgestimmt und nicht vertont
- Bluse wirkt noch wie eine Jacke, Schuhe klobig; nicht auf echtem Handy geprüft
- Bessere Modelle/Stimmen: Character Creator, Kaufmodelle, ElevenLabs besprochen. Vorsicht: Repository ist öffentlich, gekaufte Modelle dürfen dort meist nicht liegen
- Weitere Spielideen: Musikratespiel (eigene MP3 auf dem Gastgeberhandy), eine Art Bier Pong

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
Hilfsskripte zum Vertonen (gen*.py, sherpa-onnx 1.12.40, Piper), Modell bauen (bauen.py mit kleid.py), Testen (abend.js mit abend_broker.js für den Spieleabend; e2e*.py, fig2.py, broker.js gelten für die alte Oberfläche). Sie enthalten Pfade unter /home/claude. Modell- und Bewegungsdateien kommen aus github.com/microsoft/Microsoft-Rocketbox.
