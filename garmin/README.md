# SuperPaul Sync für macOS

Der Mac übernimmt offene Läufe für die nächsten 56 Kalendertage einschließlich heute. Er liest den gesicherten SuperPaul-Plan und gleicht Verschiebungen und Absagen bereits übertragener Läufe ab. Die inoffizielle [Garmin-Verbindung](https://github.com/cyberjunky/python-garminconnect) kann sich ändern. Im Zweifel zuerst den Kalender in Garmin Connect prüfen.

## Einmal am Mac einrichten

1. Die alte Brücke im Terminal mit **Ctrl+C** beenden. Am iPhone in SuperPaul prüfen, ob der richtige Trainingsplan in der Cloud gesichert ist.
2. Falls noch nicht vorhanden, [uv installieren](https://docs.astral.sh/uv/getting-started/installation/). Diese Befehle im Terminal laden das Programm und prüfen lokal den Plan sowie die Zeitpläne.

```bash
mkdir -p ~/SuperPaul && cd ~/SuperPaul &&
curl -fL https://raw.githubusercontent.com/zypm9k86gc-oss/Pushup_Coach/main/garmin/sync.py -o sync.py &&
uv run sync.py --test
```

3. Anschließend die Einrichtung im gleichen Terminal starten.

```bash
uv run sync.py --setup
```

4. Das SuperPaul-Konto vom iPhone und das eigene Garmin-Konto anmelden. Passworteingaben bleiben unsichtbar. Bei Bedarf den Garmin-Code eingeben. Erst nach Bestätigung mit **ja** werden die Sitzungen im Mac-Schlüsselbund abgelegt, die Automatik eingerichtet und die ersten acht Wochen übertragen. macOS kann den Zugriff auf den Schlüsselbund abfragen. Die App liegt unter **~/Applications/SuperPaul Sync.app**. Danach kann das Terminal geschlossen werden.

Die Passwörter werden nicht gespeichert. Die lokalen Sitzungsschlüssel ermöglichen Zugriff auf beide Konten. Nur auf einem eigenen, geschützten Mac installieren und nur einen Mac koppeln. Die Cloud speichert Aufträge, Plan-IDs, Termin- und Statusdaten im jeweiligen SuperPaul-Konto. Die Garmin-Sitzung für den Export bleibt auf dem Mac.

## Betrieb und Status

- Die Automatik startet fünf Minuten nach Benutzeranmeldung und täglich um 18 Uhr Ortszeit. Bei Ruhezustand wird der Tagestermin beim Aufwachen nachgeholt. Bei ausgeschaltetem Mac greift der nächste Anmeldestart. Kein permanenter Python-Dienst. Der Abgleich verwendet für den Trainingstag die Zeitzone Europe/Berlin.
- **Laufen → 8 Wochen vormerken** speichert einen Auftrag, der bis zur erfolgreichen Verarbeitung offen bleibt. **Einzellauf vormerken** schließt einen späteren Lauf zusätzlich ein. Änderungen im gesicherten Plan verarbeitet der Mac auch ohne Knopfdruck. Am iPhone offline vorgemerkte Aufträge werden beim nächsten erfolgreichen Cloud-Abgleich übertragen. Die App dafür mit Internet öffnen.
- **Ausstehend** nennt den letzten bekannten Grund. Ohne Rückmeldung kann SuperPaul nicht erkennen, ob der Mac schläft, offline oder abgemeldet ist. Bei abgelaufener SuperPaul-Sitzung kann der Mac keinen Fehler in die Cloud schreiben. Für sofortigen Abgleich oder eine lokale Fehlermeldung im Finder **SuperPaul Sync** doppelklicken. Anschließend am iPhone **Status aktualisieren**.
- **Synchronisiert** bezieht sich auf den Abgleich mit Garmin Connect. Die Venu 3 anschließend in Garmin Connect synchronisieren. Manuell in Garmin veränderte Termine werden nicht laufend kontrolliert. Beim Verschieben und Absagen wird die Terminzuordnung geprüft. Eine Absage entfernt nur den Termin, keine gespeicherte Vorlage und keine Aktivität.
- Bei abgelaufener Sitzung die Einrichtung mit demselben Kontopaar wiederholen. Bei einem unklaren Kalendertermin prüfen, ob es mehrere Einträge mit gleichem SP-Namen gibt. Keinen weiteren Termin auf Verdacht anlegen.
- Bei einer Planänderung im Programm die aktuelle Version erneut herunterladen und einrichten. Die Dateien in ~/Library/Application Support/SuperPaul enthalten die Laufzeitumgebung und die Zuordnung zu Garmin-Terminen. Diese Zuordnung für weitere Abgleiche behalten.

## Automatik und lokale Sitzungen entfernen

```bash
"$HOME/Library/Application Support/SuperPaul/env/bin/python" -I "$HOME/Library/Application Support/SuperPaul/sync.py" --stop
```

Die beiden Startaufträge und die Schlüsselbundeinträge werden entfernt. App, lokale Zuordnung, Cloud-Aufträge und bestehende Garmin-Termine bleiben erhalten. Die alte bridge.py wird von Version 74 nicht mehr benötigt.

## Bestehende Automatik aktualisieren

```bash
mkdir -p ~/SuperPaul && cd ~/SuperPaul &&
curl -fL https://raw.githubusercontent.com/zypm9k86gc-oss/Pushup_Coach/main/garmin/sync.py -o sync.py &&
uv run sync.py --update
```

Die Kopplung und Zeitpläne bleiben erhalten. Öffne SuperPaul Sync im persönlichen Programme-Ordner. Nach dem Abgleich öffnet sich die Übersicht als lokale Seite im Standardbrowser. Sie zeigt Termine, Laufnamen, Kilometer, Anzahl der Abschnitte und den letzten bekannten Übertragungsstatus je Lauf. Bei fehlender Verbindung bleibt der bisherige Stand sichtbar, sofern der Schlüsselbund zugänglich ist. Der automatische Abgleich öffnet kein Fenster. Eine bereits geöffnete Seite aktualisiert sich erst beim erneuten Start der App. Die Übersicht enthält keine Zugangsdaten. Sie ist lokal unter ~/Library/Application Support/SuperPaul/SuperPaul.html gespeichert. Die Bestätigung gilt für Garmin Connect. Die Übernahme auf der Venu 3 erfolgt separat.
