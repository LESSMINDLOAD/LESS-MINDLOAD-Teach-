# Aufgabenbibliothek und Leistungsnachweis-Baukasten

## Ziel

Die bestehende Materialstruktur bleibt erhalten und wird gezielt erweitert. Die Aufgabenbibliothek dient dazu, einzelne Aufgaben aus Unterrichtsmaterialien wiederzuverwenden und daraus eigenständige KLN und GLN zusammenzustellen.

## Bestehende Materialübersicht

Die Grundbereiche bleiben:

- Stundenplanungen
- Merkheft
- Aufgaben
- Leistungsüberprüfungen

Ergänzung:

- Tafelanschriften

Der bestehende Bereich **Aufgaben** bleibt für Arbeitsblätter und Experimente zuständig. Er wird nicht durch eine zweite allgemeine Aufgabenverwaltung ersetzt.

## Aufgabenbibliothek innerhalb der Leistungsüberprüfungen

Unter **Leistungsüberprüfungen** wird eine gesonderte Aufgabenbibliothek vorgesehen. Sie enthält einzelne Aufgaben, nicht komplette Arbeitsblätter.

Aufgaben werden automatisch aus gespeicherten Arbeitsblättern übernommen. Geeignete Schüleraufträge und Auswertungsaufgaben aus Experimenten können ebenfalls als einzelne Bibliothekseinträge übernommen werden.

Jeder Eintrag behält seine Herkunft und Verknüpfungen:

- Fach und Thema
- fachliche und prozessbezogene Kompetenzen
- Aufgabenformat
- benötigte Vorkenntnisse
- erforderliche Lösungsverfahren
- Aufgabenfamilie / verwandte Varianten
- zugehörige Unterrichtsstunde
- Ursprungsmaterial (Arbeitsblatt oder Experiment)
- Datum der Unterrichtsstunde bzw. des Ursprungsmaterials

Die Bibliothek muss nach Kompetenzen, Themen, Aufgabenformaten, Kurs/Jahrgang und Herkunft filterbar sein.

## Keine feste didaktische Voreinteilung

Beim Speichern einer Aufgabe wird keine feste Kategorie wie Eisbrecher, Anwendungsaufgabe, Textaufgabe oder Transferaufgabe vergeben.

Die Bibliothek speichert objektive Aufgabenmerkmale. Die KI ordnet eine Aufgabe erst im konkreten Planungskontext ein: abhängig von Lernstand, behandelten Inhalten, vorausgesetzten Kenntnissen und gewünschtem Aufgabenprofil.

### Situative Aufgabenprofile

**Eisbrecheraufgabe**
- Eine bereits bekannte Aufgabenstruktur wird verwendet.
- Das erforderliche Lösungsverfahren wurde bereits behandelt und geübt.
- Veränderungen beschränken sich beispielsweise auf Zahlen, Parameter oder geringfügige Kontextanpassungen.
- Die Aufgabenstellung ist schnell verständlich.
- Es ist keine wesentliche neue Denkstrategie erforderlich.
- Die Aufgabe kann auch kontextlos sein.

**Anwendungsaufgabe**
- Bildet die Brücke zwischen Eisbrecher- und Textaufgabe.
- Bekanntes Wissen und bekannte Lösungsverfahren werden selbstständig auf eine leicht veränderte Aufgabenstellung angewendet.
- Es ist mehr Eigenständigkeit als beim direkten Wiederholen nötig, aber noch keine umfangreiche Erschließung eines neuen Sachzusammenhangs.

**Textaufgabe mit Sachzusammenhang**
- Bekanntes Wissen wird in einem neuen Kontext benötigt.
- Relevante Informationen müssen aus der Aufgabenstellung erschlossen werden.
- Die Anwendbarkeit des Wissens muss erkannt und eine bekannte Lösungsstrategie ausgewählt werden.
- Das Lösungsverfahren selbst ist bekannt.

**Transferaufgabe**
- Das vorhandene Wissen allein reicht zur Lösung nicht aus.
- Bekanntes Wissen muss erweitert, kombiniert oder angepasst werden.
- Neue Zusammenhänge müssen erkannt oder hergeleitet und ein Lösungsweg entwickelt werden.

Eine Aufgabe kann abhängig vom konkreten Lernstand und Planungskontext unterschiedlich eingeordnet werden. Mehrfachzuordnungen sind zulässig.

## Herkunft und Varianten

Die Bibliothek unterscheidet:

- **Originalaufgabe:** unverändert aus einem Arbeitsblatt oder Experiment übernommen.
- **Abgeleitete Variante:** aus einer vorhandenen Aufgabe entwickelt oder verändert.
- **Leistungsnachweis-Aufgabe:** eigens für einen KLN oder GLN entwickelt; sie muss zuvor nicht in einem Arbeitsblatt vorkommen.

Varianten und Originale werden miteinander verknüpft, nicht als unverbundene Dubletten geführt.

## Leistungsnachweis-Baukasten

Der Bereich Leistungsüberprüfungen enthält zwei getrennte Bereiche:

1. **Aufgabenbibliothek** – Einzelaufgaben suchen, filtern und auswählen.
2. **Erstellte Leistungsnachweise** – KLN und GLN entwerfen, bearbeiten, speichern und archivieren.

Der Leistungsnachweis-Baukasten ist ein eigenständiger Editor, kein Modus im Arbeitsblatt-Editor. Er soll dieselben grundlegenden Gestaltungsmöglichkeiten und Baukastenelemente nutzen (u. a. intelligentes 12-Spalten-Raster, Aufgaben, Text, LaTeX, Rechenkästchen, Tabellen, Bilder, Diagramme und Koordinatensysteme), aber eigene Dokumenttypen und Prüfungsfunktionen besitzen.

## KI-Unterstützung

Bei der Planung erhält die KI den konkreten Kontext (Fach, Thema, Kurs/Jahrgang, Lernstand, behandelte Inhalte, Lernziele, Kompetenzen und gewünschte Aufgabenprofile).

Die KI soll:
1. zuerst passende vorhandene Aufgaben suchen,
2. pro gewünschtem Aufgabenprofil möglichst drei hochwertige Vorschläge machen,
3. vorhandene Aufgaben unverändert vorschlagen, wenn sie passen,
4. bei Bedarf Varianten aus vorhandenen Aufgaben entwickeln,
5. nur wenn nötig neue Aufgaben erstellen.

Die Lehrkraft wählt aus, gibt Feedback und entscheidet über die Übernahme. Die KI soll begründen, warum eine Aufgabe passt. Qualität hat Vorrang vor der Anzahl generierter Aufgaben.

## Wiederverwendung und Warnung

Wird eine Aufgabe in einem KLN oder GLN verwendet, wird diese Verwendung mit dem Leistungsnachweis verknüpft. Bei späterer Auswahl wird eine Warnung angezeigt, wenn die Aufgabe bereits in einem früheren KLN oder GLN verwendet wurde. Sie bleibt trotzdem auswählbar; es gibt keinen automatischen Ausschluss.

## Technische und UX-Grundsätze

- Die Aufgabenbibliothek und beide Editoren müssen auch ohne KI vollständig bedienbar bleiben.
- Aufgaben werden möglichst automatisch aus gespeicherten Arbeitsblättern und geeigneten Experimenten übernommen.
- Die KI darf vorhandene Aufgaben oder Dokumente nicht ohne Zustimmung verändern.
- Herkunft, Original und Varianten bleiben nachvollziehbar.
- Gemeinsame Baukastenelemente und Rasterlogik sollen technisch wiederverwendet werden, während Arbeitsblatt- und Leistungsnachweis-Editor eigenständige Oberflächen bleiben.
- Leistungsdaten einzelner Schüler bleiben vom KI-Kontext getrennt.
- Die konkrete UI wird vor der größeren Implementierung abgestimmt.

## Umsetzung in Etappen

1. Datenmodell und automatische Extraktion einzelner Aufgaben aus Arbeitsblättern/Experimenten samt Herkunftsverknüpfungen.
2. Aufgabenbibliothek mit Suche und Kompetenz-/Themen-/Formatfiltern.
3. Leistungsnachweis-Baukasten mit Auswahl aus der Bibliothek und Warnung bei bereits verwendeten Aufgaben.
4. Gemeinsame Baukastenelemente und Rasterfunktionen zwischen Arbeitsblatt- und Leistungsnachweis-Editor.
5. KI-gestützte Kompetenzanalyse, situative Aufgabenklassifikation und Vorschlagsworkflow.
6. Ergänzung und Sichtbarkeit des Bereichs Tafelanschriften in der Materialübersicht.

Die aktuelle App speichert wesentliche Unterrichtsdaten lokal im Browser. Eine spätere Umstellung auf zentrale Datenhaltung und eine geschützte KI-Anbindung ist gesondert zu planen; dieses Dokument allein aktiviert weder Datenbank- noch KI-Funktionen.
