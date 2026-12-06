# Marble Shooter

Bubble Shooter mit fotografierten Glasmurmeln, Physik und prozeduralen Karten. Dritte Fassung des Projekts Bubble Marbles.

**Online spielen:** https://muhsam23.github.io/Marble-Shooter/

## Offline spielen

Das Repository herunterladen und **Start_Offline.html** im Browser öffnen. Fotos, Physik und Ton sind in dieser Datei eingebettet. Installation und Internetverbindung sind nicht nötig. Der Browser muss WebGL beherrschen, das ist bei allen aktuellen Geräten der Fall.

## Steuerung

Mit Finger oder Maus auf das Ziel zeigen und loslassen. Die Murmel fliegt in diese Richtung und prallt an den Seitenbanden ab. Mindestens drei gleiche Murmeln verbinden. Was den Halt zur oberen Bande verliert, rollt den Tisch hinunter und zerspringt an der unteren Bande. Die Stahlkugel sprengt bei Berührung ihre Nachbarn.

Am Bildschirm stehen nur Level und Punktestand. Alles Weitere läuft ohne Anzeige:

- Nach einigen Schüssen ohne Treffer rückt oben eine Reihe nach. Kurz davor beginnen die Murmeln leicht zu zittern.
- Erreichen die Murmeln den Bereich vor der Abschussmurmel, stürzt das Feld ein und das Level beginnt mit dem Punktestand vom Levelanfang neu.
- Tastatur: Pfeil links und rechts zielen, Leertaste schießt, P pausiert, M schaltet den Ton.
- Das Lautsprechersymbol rechts oben neben dem Punktestand schaltet den Ton ein und aus. Die Einstellung bleibt gespeichert.
- Finger oder Maus etwa zwei Sekunden auf der oberen Leiste halten: Neustart bei Level 1.

Level und Punktestand werden lokal gespeichert, soweit der Browser das erlaubt.

## Was sich gegenüber Version 2 geändert hat

**Oberfläche.** Keine Ziellinie, keine Kreise, keine Hinweise, keine Menüs, keine Schaltflächen. Das Spiel startet sofort.

**Darstellung.** Das Spiel rendert mit WebGL. Jede Murmel ist eine echte Kugel, auf der das Foto liegt. Sie rollt und dreht sich räumlich. Licht, Spiegelung der Studiofenster, Fresnel Glanz, Schlagschatten und der farbige Lichtfleck hinter durchsichtigem Glas werden berechnet. Klare Murmeln zeigen den Tisch gebrochen und kopfstehend durch das Glas. Der Tisch besteht aus fotografierten Oberflächen im richtigen Maßstab und wechselt mit Licht und Lichtrichtung von Level zu Level.

**Murmeln.** 68 Typen aus 28 gemeinfreien Fotografien, dazu die Stahlkugel. Es sind dieselben Typen wie im Marble Simulator. Pro Karte wird zufällig bestimmt, wie viele Typen vorkommen (4 bis 10, die Obergrenze wächst in den ersten Leveln von 7 auf 10 und richtet sich nach der Kartengröße). Die Auswahl achtet darauf, dass sich die Typen einer Karte gut unterscheiden. Jede Murmel liegt in einer eigenen zufälligen Drehlage.

**Physik.** Planck.js (Box2D) rechnet mit 120 Schritten pro Sekunde. Der Tisch ist wie ein Flippertisch geneigt, die Schwerkraft entspricht einer 16 mm Murmel auf rund 6,5 Grad Gefälle. Herabrollende Murmeln stoßen aneinander, an hängenden Murmeln und an den Banden. Jede Murmel hat eine eigene Bruchfestigkeit, Stöße summieren sich zu Schaden. Die hängenden Murmeln sind elastisch gekoppelt und federn bei Einschlägen und Brüchen sichtbar nach.

**Scherben.** Jeder Bruch wird neu berechnet. Die Bruchlinien entstehen als Voronoi Zerlegung der Kugel um den Einschlagpunkt, in drei Bruchbildern (gleichmäßig, um den Einschlag verdichtet, strahlenförmig) und mit 2 bis 20 Stücken je nach Wucht. Die Stücke tragen genau ihren Teil des Fotos, haben sichtbare Glasdicke, springen kurz hoch, klirren beim Aufkommen, rutschen mit Reibung den Tisch hinunter, prallen an Murmeln ab und verschwinden unter der unteren Bande.

**Karten.** Zehn Grundformen (voll, Vorhänge, Schale, Bogen, Höhlen, Trauben, Keil, Zickzack, Säulen, Inseln), wahlweise gespiegelt, kombiniert mit sechs Farbmustern (Flecken, Bänder, Diagonalen, Ringe, Spiegelung, Läufe). Reihenzahl und Anzahl der Stahlkugeln sind zufällig.

**Ton.** Aufgenommener Glasbruch mit wechselnder Tonhöhe, dazu im Browser erzeugtes Klacken der Murmeln, Klirren der Scherben und Stöße an den Banden, ausgelöst durch die Physik.

## Inhalt

- `Start_Offline.html`: vollständiges Spiel in einer Datei.
- `dist/index.html`: editierbare Spielquelle mit externen Bildern. Wegen der Sicherheitsregeln für WebGL muss diese Fassung über einen lokalen Webserver laufen, zum Beispiel `python3 -m http.server` im Ordner `dist`.
- `dist/assets/`: Murmelatlas, Tischoberflächen, Umgebungsbilder, Planck.js und `marble-photo-metadata.json` mit Quelle und Ausschnitt jeder Murmel.
- `dist/credits.html`: Quellen und Lizenzen.
- `tests/game.test.cjs`: 14 Prüfungen der Spielregeln, der Kartenerzeugung, der Bruchgeometrie, der Physik und des Tonschalters. Aufruf: `node --test tests/game.test.cjs`.
- `scripts/package-offline.py`: baut `Start_Offline.html` neu aus `dist/index.html`. Mit einem Zielpfad als Argument entsteht zusätzlich die ZIP.

## Quellen und Lizenzen

Murmelfotos: PxHere, CC0. Oberflächen und Studioumgebungen: Poly Haven, CC0. Glasbruch: ZXAudiocraft, CC0. Physik: Planck.js, MIT Lizenz. Einzelnachweise stehen in `dist/credits.html` und in der Metadatendatei.
