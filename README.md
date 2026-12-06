# Marble Shooter

Bubble Shooter mit fotografierten Glasmurmeln, in dem die hängenden Murmeln eine Statik haben. Marble Shooter und Marble Simulator sind dasselbe Spiel unter zwei Adressen. Wer schon gespielt hat, behält Level und Punktestand.

**Online spielen:** https://muhsam23.github.io/Marble-Shooter/

## Offline spielen

Das Repository herunterladen und **Start_Offline.html** im Browser öffnen. Fotos, Physik und Ton sind in dieser Datei eingebettet.

## Steuerung

Mit Finger oder Maus auf die Stelle zeigen, die man treffen will, und loslassen. Mindestens drei gleiche Murmeln verbinden. Die Stahlkugel sprengt bei Berührung ihre Nachbarn. Tastatur: Pfeil links und rechts zielen, Leertaste schießt, P pausiert, M schaltet den Ton. Das Lautsprechersymbol rechts oben neben dem Punktestand schaltet den Ton ebenfalls ein und aus, die Einstellung bleibt gespeichert. Zwei Sekunden auf der oberen Leiste halten startet bei Level 1 neu.

## Physik

**Die geschossene Murmel.** Sie läuft wie ein echter Körper über den geneigten Tisch, wird also bergauf langsamer und beschreibt bei schrägen Schüssen einen leichten Bogen. Man zeigt einfach auf die Stelle, die man treffen will, die Abschussrichtung wird so berechnet, dass die Murmel dort durchläuft. Sie prallt von den Seitenbanden ab, stößt fallende Murmeln an und wird von ihnen abgelenkt. Trifft sie eine hängende Murmel, entscheidet der Aufprall: Bei einem ausreichend direkten Treffer bleibt sie haften und rollt das kurze Stück in die Mulde zwischen den Nachbarn. Bei einem schnellen, streifenden Treffer prallt sie ab, verliert Schwung und läuft weiter, bis sie irgendwo haften bleibt. Rollt sie zurück den Tisch hinunter, ist der Schuss verloren: Sie zerspringt an der unteren Bande und zählt als Fehlschuss. Jeder Aufprall erschüttert und beschädigt die getroffene Murmel je nach Wucht.

**Tragfähigkeit.** Jede Murmel trägt das Gewicht aller Murmeln, die über sie an der oberen Bande hängen. Die Last fließt über die Nachbarn nach oben, senkrechte Verbindungen tragen dabei mehr als seitliche. Wer Stützen wegschießt, verlagert die Last auf die verbliebenen Verbindungen. Jede Verbindung hat etwa die doppelte Reserve dessen, was sie zu Beginn trägt. Ein einzelnes Loch hält die Traube deshalb meist aus, erst ein echter Hals reißt. Eine überlastete Verbindung bricht nie schlagartig: Sie knackt, die Sprünge an der Stelle, an der die Murmel hängt, wachsen und blitzen auf, und erst nach etwa einer Sekunde reißt sie. Alles, was darunter hängt, fällt herunter. Frisch erzeugte Karten sind immer stabil.

**Wer den Einsturz verursacht.** Das Spiel merkt sich, ob eine Verbindung durch Wegschießen, Sprengen oder Treffer überlastet wurde oder nur durch Murmeln, die man unten angehängt hat. Ein verdienter Einsturz zählt wie ein normaler Abwurf. Bricht eine Traube dagegen nur unter dem Gewicht angehängter Murmeln, folgt eine Strafe: Es gibt keine Punkte, die Kombo verfällt, es dröhnt dumpf, und dann schieben sich so lange neue, bunt gemischte Reihen von oben herein, bis die vorderste Murmel des Feldes wieder so weit unten hängt wie die vorderste abgebrochene Murmel. Der Boden, den der Einsturz freigemacht hat, ist damit verloren, und es hängen mehr Murmeln im Feld als vorher.

**Schadensmodell.** Schaden entsteht nur durch echte Treffer: durch den Einschlag der geschossenen Murmel, durch herabfallende Murmeln, durch die Druckwelle der Stahlkugel und vor allem durch Splitter. Splitter fliegen physikalisch, prallen an hängenden Murmeln ab und richten Schaden nach ihrer Bewegungsenergie an. Große, schnelle Splitter treffen hart, Staub richtet nichts an. Jeder Treffer hinterlässt genau an der Einschlagstelle einen Sprungstern mit kurzem Aufblitzen, abplatzenden Glaskrümeln und einem Klirren. Mehrere Treffer ergeben mehrere Sterne, die mit dem Schaden wachsen und sich mit der Murmel mitdrehen. Kurz vor dem Bruch wird Glas milchig und von feinen Sprüngen durchzogen. Ab vollem Schaden zerbricht die Murmel unabhängig von der Farbe, und zwar vom größten Sprung aus. Ihre Splitter treffen wieder die Nachbarn. Die Splitter eines einzelnen Bruchs können eine heile Murmel aber nur anknacksen und nicht zerschlagen. Zerbrechen kann sie erst, wenn sie schon vorher Sprünge hatte, sodass keine Kettenreaktion ohne erkennbaren Anlass durch das Feld läuft. Nur die Splitter der Stahlkugel sind stark genug, um auch heile Murmeln in der Nähe zu zerlegen.

**Schwierigkeit.** Bis Level 10 wachsen Feldgröße und Anzahl der Farben, und der Puffer an Fehlschüssen sinkt von 7 auf 4. Danach wird es mit jedem Zehnerlevel ein kleines Stück schwerer, bis Level 200. Bei jedem Schritt kommt seltener eine Murmel, die gerade passt (von 76 % bis etwa 51 %), und die Farben sind verstreuter verteilt. Ab Level 60 und ab Level 120 hängt die Karte eine Reihe tiefer. Ab Level 70 bringen schon 3 Fehlschüsse eine neue Reihe, ab Level 140 schon 2. Stahlkugeln werden nach und nach seltener. Innerhalb eines Zehnerblocks bleiben die Regeln gleich, ab Level 200 ändern sie sich nicht mehr.

**Murmeln.** 68 Murmeltypen aus 28 gemeinfreien Fotografien: antike Porzellanmurmeln mit Schlingen, Katzenaugen, Klarglas, Rauchquarz, deckende Einfarbige, Ton und mehr. Wie viele Typen auf einer Karte vorkommen, wird zufällig bestimmt.

**Materialien.** Tonmurmeln sind leichter und tragen weniger, zerbröseln dumpf in viele matte Stücke und springen kaum. Glasmurmeln splittern wie bisher. Die Stahlkugel wiegt so viel wie drei Glasmurmeln, belastet ihre Aufhängung entsprechend und bekommt keine Risse.

**Reibung.** Jede Tischoberfläche hat ihre eigene Reibung. Auf Samt und Wollstoff bleiben Scherben und Murmeln schnell liegen, auf Holz rutschen sie weit.

## Inhalt

- `Start_Offline.html`: vollständiges Spiel in einer Datei.
- `dist/index.html`: editierbare Spielquelle mit externen Bildern, läuft über einen lokalen Webserver, zum Beispiel `python3 -m http.server` im Ordner `dist`.
- `dist/assets/`: Murmelatlas, Oberflächen, Umgebungsbilder, Planck.js und Metadaten der Fotos.
- `dist/credits.html`: Quellen und Lizenzen.
- `tests/game.test.cjs`: 33 Prüfungen der Regeln, der Kartenerzeugung, der Schussphysik, der Lastverteilung, des Schadensmodells, der Verursacherregel, der Strafreihen, der Materialien und des Tonschalters. Aufruf: `node --test tests/game.test.cjs`.
- `scripts/package-offline.py`: baut `Start_Offline.html` neu aus `dist/index.html`, mit Zielpfad als Argument zusätzlich die ZIP.

## Quellen und Lizenzen

Murmelfotos: PxHere, CC0. Oberflächen und Studioumgebungen: Poly Haven, CC0. Glasbruch: ZXAudiocraft, CC0. Physik: Planck.js, MIT Lizenz. Einzelnachweise in `dist/credits.html`.
