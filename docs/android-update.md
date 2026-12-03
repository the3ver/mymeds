# Android-App aktualisieren (APK)

Gilt für die als APK installierte MyMeds-App (`org.mymeds.app`). Pünktliche Erinnerungen per Android-Wecker gibt es ab Version 1.10.31.

## Warum ein Update nötig ist

Die Web-Inhalte aktualisieren sich von selbst über GitHub Pages. Der native Teil der App, der die Wecker stellt, steckt aber in der APK. Ohne neue APK bleibt der Knopf "Uhrzeiten an Android übertragen" wirkungslos.

## 1. Vorher: Backup

MyMeds speichert die Tresore in Chrome, nicht in der APK. Ein Update über die alte App behält sie. Sicherheitshalber trotzdem:

1. MyMeds öffnen, Tresor entsperren.
2. Mehr > Datenverwaltung > Exportieren. Die JSON-Datei an einem sicheren Ort ablegen (sie ist unverschlüsselt).

## 2. Neue APK installieren

1. Auf dem Handy https://github.com/the3ver/mymeds/releases/latest öffnen.
2. Unter "Assets" `MyMeds-release.apk` laden.
3. Die Datei öffnen und "Aktualisieren" bzw. "Installieren" bestätigen. Falls Android fragt: dem Browser "Unbekannte Apps installieren" erlauben.

Meldet Android "App nicht installiert" oder einen Paketkonflikt, ist die neue APK mit einem anderen Schlüssel signiert. Dann die alte App deinstallieren und die neue installieren. Die Tresore bleiben in Chrome erhalten. Falls sie doch fehlen: das Backup aus Schritt 1 importieren.

## 3. Erinnerungen einrichten

1. MyMeds starten. Fragt Android nach Benachrichtigungen: "Zulassen".
2. Einstellungen > Tägliche Erinnerungen: Erinnerungen einschalten, Uhrzeiten wählen.
3. Die App überträgt die Uhrzeiten sofort an Android, auch jede spätere Änderung.
4. Android öffnet beim ersten Mal "Wecker und Erinnerungen": für MyMeds einschalten, dann zurück.
5. Zeigen die Einstellungen den Hinweis, dass Uhrzeiten noch nicht übertragen sind (etwa weil die App nicht erkannt wurde), "Uhrzeiten an Android übertragen" tippen.

## 4. Prüfen

1. Eine eigene Uhrzeit auf die nächste halbe Stunde setzen.
2. Handy sperren und liegen lassen.
3. Die Erinnerung muss zur eingestellten Minute kommen, ohne die App zu öffnen.

Kommt sie nicht:

- App-Info > MyMeds > Benachrichtigungen: erlaubt?
- App-Info > MyMeds > Wecker und Erinnerungen: erlaubt? Ohne diese Freigabe darf Android die Erinnerung um einige Minuten verschieben.
- Nach einem Neustart plant die App die Wecker selbst neu. Kommt danach nichts, MyMeds einmal öffnen und erneut übertragen.
