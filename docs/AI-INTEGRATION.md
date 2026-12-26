# LESS MINDLOAD · TEACH — KI-Integration

## Zielbild

Ein zentraler KI-Assistent ist über einen Button im Dashboard erreichbar. Die Unterhaltung kann Text, Spracheingabe sowie hochgeladene Bilder und Dokumente aufnehmen. Der Assistent arbeitet mit dem Unterrichtskontext der Anwendung und unterstützt den Lehrer, ersetzt ihn aber nicht.

**Grundprinzip:** Die KI darf Entwürfe und Vorschläge erstellen. Änderungen an Kursen, Reihen, Stunden, Stundenplan oder Materialien werden erst nach einer verständlichen Vorschau und ausdrücklicher Bestätigung geschrieben.

## Ist-Zustand (26.12.2026)

- Frontend: React + TypeScript + Vite, Veröffentlichung über GitHub Pages.
- Daten: `localStorage` unter `less-mindload-teach-data-v1`; Materialdateien in IndexedDB.
- Es gibt noch keinen Backend-Dienst, keine Anmeldung, keine zentrale Datenbank und keinen KI-API-Zugang.
- Der Dashboard-Einstieg und eine ehrliche Verbindungs-/Setup-Ansicht sind vorbereitet. Die Senden-Funktion bleibt absichtlich deaktiviert, bis ein sicherer Backend-Zugang eingerichtet ist.
- **Niemals** einen KI-API-Schlüssel als `VITE_*`-Variable oder im Frontend hinterlegen. Vite-Variablen sind öffentlich auslesbar.

## Vorgeschlagene Architektur

1. **Frontend (GitHub Pages):** Chat-Oberfläche, Dateiauswahl, Gesprächsverlauf, Kontextanzeige, Aktionsvorschau und Freigabe.
2. **Backend (Supabase Edge Function oder vergleichbarer Serverless-Dienst):** Authentifizierung prüfen, Datenzugriff autorisieren, KI-Aufrufe ausführen, Rate Limits und Größenlimits durchsetzen. Der KI-Schlüssel liegt ausschließlich als Server-Secret.
3. **Datenbank und Dateispeicher:** PostgreSQL mit Row Level Security (RLS); private Storage-Buckets für Unterrichtsmaterialien. Zunächst ausschließlich persönlicher Betrieb mit einem angemeldeten Nutzerkonto. Die Tabellen besitzen eine owner_id/user_id und RLS-Policies, damit später bei Bedarf eine saubere Erweiterung möglich bleibt; Multi-Tenant-Funktionen werden jetzt nicht gebaut.
4. **KI-Anbieter:** Cloud-Modell über serverseitige API. Modell und Kostenlimit konfigurierbar; keine direkte Browser-Verbindung mit geheimem Schlüssel.
5. **Lehrplan-/Materialsuche:** kuratierte Quellen und Saarland-Lehrpläne werden indexiert. Antworten zu Lehrplaninhalten sollen Quellenhinweise enthalten; nicht belegte Aussagen werden als Vorschlag/Unsicherheit gekennzeichnet.

## Kontext für jede Anfrage

Nur tatsächlich benötigte Daten übermitteln:
- **Schuljahres- und Halbjahreszeiträume:** Beginn und Ende des 1. und 2. Halbjahres als reine Kalenderdaten. Die KI darf daraus das Halbjahr eines Datums bestimmen und Unterrichts-/Planungszeiträume korrekt einordnen. Diese Kalenderdaten sind keine Schüler-Leistungsdaten und dürfen als allgemeiner Planungskontext bereitgestellt werden.
- Die KI darf Halbjahresgrenzen nicht raten, wenn sie nicht im Kontext vorhanden sind; sie fragt dann nach oder kennzeichnet die Zuordnung als unsicher.
- Leistungsdaten, Schülernamen, Mitarbeitseinträge und Noten aus der separaten Leistungserfassung bleiben grundsätzlich ausgeschlossen.

Nur tatsächlich benötigte Daten übermitteln:
- aktueller Kurs: Fach, Jahrgang, Schuljahr und vorhandene Jahresplanung;
- relevante Unterrichtsreihe: Zeitraum, Ziele und bereits geplante Stunden;
- Stundenstatus und verfügbare Unterrichtszeiten;
- bereits vorhandene Materialien und ggf. freigegebene Lehrplan-Auszüge.

Nicht standardmäßig den gesamten Datenbestand oder alle bisherigen Chatnachrichten mitsenden. Lange Gespräche werden mit einer kompakten, überprüfbaren Zusammenfassung fortgeführt. Wiederkehrende statische Anweisungen können – soweit beim gewählten Anbieter verfügbar – gecacht werden.

## Geplante Werkzeuge / Aktionen

Nur über ein typisiertes Backend-Toolset. Beispiele:
- `get_teacher_context`, `search_curriculum`, `search_materials`;
- `propose_annual_plan`, `propose_unit`, `propose_lesson`, `draft_worksheet`;
- `create_course`, `create_unit`, `create_lesson`, `update_lesson_status`, `attach_material`.

Lesende Werkzeuge können nach Berechtigungsprüfung ausgeführt werden. Schreibende Werkzeuge liefern zunächst einen strukturierten Änderungsvorschlag. Die Anwendung zeigt eine Vorschau und ruft die bestätigende Mutation erst nach Klick des Lehrers auf. Kein stilles Überschreiben.

## Reihenfolge der Umsetzung

### Phase 1 — Grundlage
- [x] Zentralen Dashboard-Einstieg und Assistentenansicht vorbereiten.
- [x] Verbindungsstatus transparent darstellen; keine simulierte KI-Antwort.
- [x] Betriebsmodus festgelegt: zunächst nur ein Nutzer (Mike).
- [x] Supabase-Schema für persönlichen Betrieb vorbereitet: `supabase/migrations/202612260001_single_user_schema.sql`.
- [x] Authentifizierter KI-Proxy vorbereitet: `supabase/functions/ai-chat/index.ts` (JWT-Prüfung aktiv, API-Key nur als Server-Secret).
- [ ] Supabase-Projekt anlegen und Zugangsdaten/Secrets konfigurieren.
- [ ] Authentifizierung, Datenbankschema, RLS und private Dateispeicherung einrichten.
- [ ] Sichere Chat-API mit Limits, Protokollierung ohne unnötige personenbezogene Inhalte und Kostenkontrolle.

### Phase 2 — echter Chat
- [ ] Cloud-Modell anbinden.
- [ ] Kontext aus Kursen, Reihen und Stunden serverseitig bereitstellen.
- [ ] Gesprächsverlauf und kompakte Kontextzusammenfassungen speichern.
- [ ] Uploads für PDF/DOCX/Bilder mit Dateigrößen- und Typprüfung.
- [ ] Sprachaufnahme bzw. Transkription als separaten, optionalen Schritt integrieren.

### Phase 3 — kontrollierte Aktionen
- [ ] Vorschläge für Jahresplanung, Unterrichtsreihen und einzelne Stunden.
- [ ] Aktionsvorschau mit betroffenen Datensätzen.
- [ ] Explizite Bestätigung und erst danach Datenbankmutation.
- [ ] Stundenplan aus Text oder Foto erkennen, Unsicherheiten anzeigen und erst nach Bestätigung übernehmen.

### Phase 4 — Quellen und Unterrichtsmaterial
- [ ] Saarland-Lehrpläne als versionierte Quellen einpflegen.
- [ ] Kuratierte, freigegebene Materialien mit Metadaten und Quellenindex.
- [ ] RAG-Suche mit Quellenangaben und klarer Trennung von Quelle und KI-Vorschlag.
- [ ] Arbeitsblätter, Lösungen, Merkhefte und differenzierte Varianten erstellen.

## Datenschutz und Sicherheit

- Keine Klarnamen, Noten, Diagnosen oder sonstige personenbezogene Schülerdaten an das Modell senden, solange keine geprüfte Rechtsgrundlage und freigegebene schulische Lösung vorliegen.
- Datenminimierung, Mandantentrennung, RLS, sichere Secrets, HTTPS, Zugriffskontrolle, Löschkonzept und Backups sind Pflicht vor produktivem Einsatz.
- Vor Nutzung mit echten Schülerdaten müssen schulische Vorgaben und DSGVO-Anforderungen geprüft werden. Der aktuelle Prototyp ist dafür nicht freigegeben.
- Uploads werden serverseitig auf Dateityp und Größe geprüft; Dokumentinhalte gelten als nicht vertrauenswürdig und dürfen keine Systemanweisungen überschreiben.

## Noch benötigte Einrichtung

Die Integration kann erst echte KI-Aufrufe ausführen, wenn ein Supabase-Projekt und ein API-Anbieter eingerichtet sind. Das Schema und die Edge Function liegen bereits im Repository; sie sind noch nicht deployed und nicht mit der App verbunden. Dafür werden später benötigt:
- Backend-Projekt-URL und öffentlicher Client-Key (Frontend-Konfiguration);
- serverseitiges KI-API-Secret, ausschließlich im Secret-Store des Backends;
- Supabase-Projekt-URL und öffentlicher Anon-Key für die Anmeldung im Frontend.
- Server-Secrets `OPENAI_API_KEY` und `OPENAI_MODEL` sowie optional `APP_ORIGIN`.

Bis dahin bleibt die bestehende lokale App unverändert nutzbar und die neue Assistentenansicht behauptet ausdrücklich nicht, bereits mit einer KI verbunden zu sein.
