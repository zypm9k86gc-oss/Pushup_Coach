# Lauftraining an die Venu 3 senden

SuperPaul nutzt die inoffizielle Python-Bibliothek [garminconnect](https://github.com/cyberjunky/python-garminconnect). Du brauchst kein Claude-Plugin. Der Rechner muss beim Senden online und wach sein. Das iPhone kann in einem anderen Netz sein.

## Am Rechner

1. [bridge.py herunterladen](https://github.com/zypm9k86gc-oss/Pushup_Coach/raw/refs/heads/main/garmin/bridge.py) und im Downloadordner speichern. Die Datei enthält den Laufplan bis zum Schliersee-Halbmarathon 2027.
2. Installiere bei Bedarf [uv](https://docs.astral.sh/uv/getting-started/installation/). Öffne im Downloadordner ein Terminal oder PowerShell. Mit dem folgenden Befehl prüfst du den Plan lokal. uv richtet die Python-Umgebung beim ersten Aufruf ein.

```sh
uv run bridge.py --test
```

3. Starte die Brücke im selben Ordner.

```sh
uv run bridge.py
```

4. Melde dich zuerst mit dem SuperPaul-Cloudkonto vom iPhone an. Danach folgt dein Garmin-Konto und bei Bedarf ein Bestätigungscode. Bei der Passworteingabe bleiben die Felder unsichtbar. Warte auf „Bereit“ und lasse das Terminal geöffnet. Mit Strg+C beendest du die Verbindung.

Die Anmeldedaten gehen über HTTPS an den jeweiligen Dienst. Die Brücke schreibt keine Passwörter oder Sitzungsschlüssel in Dateien. Gib keine Zugangsdaten in Chats oder GitHub ein. Bei jedem Neustart ist eine Anmeldung erforderlich.

## Am iPhone

1. In [SuperPaul](https://zypm9k86gc-oss.github.io/Pushup_Coach/) die Cloud-Anmeldung und den Abgleich abschließen.
2. Unter **Laufen → An Venu 3 übertragen** einen offenen Lauf ab heute auswählen. Datum und Schritte prüfen, **An Garmin senden** antippen und bestätigen.
3. Auf „In Garmin Connect … eingeplant“ warten. In Garmin Connect den Kalender prüfen und die Venu 3 synchronisieren. Bei weit entfernten Terminen kann die Übertragung auf die Uhr erst später erfolgen.

Die Brücke fragt alle sechs Sekunden den Versandstatus ab. Die Cloud speichert pro Lauf die Plan-ID, den Termin und technische Auftragsdaten im eigenen Konto. Nach 90 Sekunden verfällt ein noch unbearbeiteter Auftrag. Zum erneuten Versuch die Brücke starten und erneut senden. Bei unklarem Status zuerst in Garmin Connect nachsehen. Ein unterbrochener Versand kann dort schon ein Training angelegt haben. Nach zehn Minuten kann ein hängen gebliebener Auftrag erneut bestätigt werden.

Spätere Verschiebungen und Absagen werden nicht automatisch an Garmin weitergegeben. Passe den Termin auch in Garmin Connect an. Bei Änderungen des Trainingsprogramms bitte die aktuelle Brücke herunterladen. Garmin kann die inoffizielle Verbindung ändern oder sperren. Der bisherige FIT-Download bleibt verfügbar.
