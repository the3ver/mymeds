/**
 * Structured changelog data for MyMeds.
 * Offline-first, multilingual release notes.
 */

export const changelog = [
  {
    version: '1.10.42',
    date: '2026-12-04',
    title: {
      de: 'Zurück-Geste',
      en: 'Back Gesture'
    },
    highlights: {
      de: [
        'Zurück schließt zuerst offene Menüs und Dialoge, wechselt dann zum Medikamenten-Tab und sperrt den Tresor',
        'In der Tresor-Liste beendet erst ein zweites Zurück innerhalb von 2 Sekunden die App'
      ],
      en: [
        'Back first closes open menus and dialogs, then switches to the Medications tab and locks the vault',
        'In the vault list, only a second back within 2 seconds exits the app'
      ]
    }
  },
  {
    version: '1.10.41',
    date: '2026-12-04',
    title: {
      de: 'Uhrzeit in der Erinnerung',
      en: 'Time in the Reminder'
    },
    highlights: {
      de: ['Die Erinnerung nennt die Uhrzeit, zu der sie fällig ist, z. B. "Erinnerung 08:00 Uhr"'],
      en: ['The reminder names the time it is due, e.g. "Reminder 08:00"']
    }
  },
  {
    version: '1.10.40',
    date: '2026-12-04',
    title: {
      de: 'Zähler in der Navigation',
      en: 'Navigation Badges'
    },
    highlights: {
      de: ['Die Zähler über Medikamenten und Kalender sind bei großer Anzeige wieder vollständig sichtbar'],
      en: ['The badges above Medications and Calendar are fully visible again with large display sizes']
    }
  },
  {
    version: '1.10.38',
    date: '2026-12-04',
    title: {
      de: 'Symbol der Erinnerung',
      en: 'Reminder Icon'
    },
    highlights: {
      de: ['Erinnerungen zeigen in der Statusleiste eine Pille statt eines weißen Quadrats'],
      en: ['Reminders show a pill in the status bar instead of a white square']
    }
  },
  {
    version: '1.10.36',
    date: '2026-12-04',
    title: {
      de: 'Rezeptzeilen verschieben',
      en: 'Reorder Prescription Lines'
    },
    highlights: {
      de: [
        'In der Rezeptanzeige schieben die Pfeile ein Medikament nach oben oder unten, auch auf das nächste oder vorige Rezept'
      ],
      en: [
        'In the prescription view, the arrows move a medication up or down, also onto the next or previous prescription'
      ]
    }
  },
  {
    version: '1.10.34',
    date: '2026-12-03',
    title: {
      de: 'Updates ohne Entsperren suchen',
      en: 'Check for Updates Without Unlocking'
    },
    highlights: {
      de: [
        'Auf der Tresor-Übersicht sucht der Update-Button oben nach einer neuen App-Version, ohne dass ein Tresor offen sein muss'
      ],
      en: ['On the vault overview, the update button at the top checks for a new app version without unlocking a vault']
    }
  },
  {
    version: '1.10.31',
    date: '2026-12-03',
    title: {
      de: 'Pünktliche Erinnerungen in der Android-App',
      en: 'On-Time Reminders in the Android App'
    },
    highlights: {
      de: [
        'Die Android-App plant Einnahme-Erinnerungen als Wecker ein, sie kommen jetzt auch bei schlafendem Handy pünktlich',
        'Einstellungen > Tägliche Erinnerungen: "Uhrzeiten an Android übertragen" und einmal "Wecker und Erinnerungen" erlauben'
      ],
      en: [
        'The Android app schedules intake reminders as alarms, so they now arrive on time even while the phone sleeps',
        'Settings > Daily Reminders: tap "Hand times to Android" and allow "Alarms & reminders" once'
      ]
    }
  },
  {
    version: '1.10.30',
    date: '2026-11-27',
    title: {
      de: 'Rezepte-Button und Übersichtskarte',
      en: 'Prescriptions Button and Overview Card'
    },
    highlights: {
      de: [
        'Der Rezeptbedarf öffnet sich jetzt über den Button "Rezepte" neben der Sortierung',
        'Die Übersichtskarte über der Medikamentenliste lässt sich in den Einstellungen ausblenden'
      ],
      en: [
        'Prescriptions needed now opens from the "Prescriptions" button next to the sort button',
        'The overview card above the medication list can be hidden in Settings'
      ]
    }
  },
  {
    version: '1.10.29',
    date: '2026-11-27',
    title: {
      de: 'Rezeptbedarf und größere Schrift',
      en: 'Prescriptions Needed and Larger Text'
    },
    highlights: {
      de: [
        'Neu: Rezeptbedarf. Das Rezept-Symbol im Vorrats-Banner zeigt, wie viele Packungen du bis zu einem Datum brauchst, aufgeteilt auf Rezepte mit höchstens 3 Medikamenten',
        'Bei der Zeitumstellung im Herbst wird nicht mehr die doppelte Tagesdosis abgezogen',
        'Alle drei Darstellungsgrößen zeigen Text noch einmal rund 10 % größer',
        'Bearbeiten und Löschen stehen bei großer Schrift untereinander statt über den Rand hinaus'
      ],
      en: [
        'New: prescriptions needed. The prescription icon in the overview banner shows how many packages you need until a date, split into prescriptions of at most 3 medications',
        'The end of daylight saving time no longer deducts a double daily dose',
        'All three display sizes show text about 10% larger again',
        'Edit and delete stack on top of each other with large text instead of running off screen'
      ]
    }
  },
  {
    version: '1.10.26',
    date: '2026-11-24',
    title: {
      de: 'Kein Neuladen beim Herunterziehen',
      en: 'No Reload on Pull-Down'
    },
    highlights: {
      de: ['Herunterziehen am Listenanfang lädt die App nicht mehr neu und schließt den Tresor nicht mehr'],
      en: ['Pulling down at the top of a list no longer reloads the app and locks the vault']
    }
  },
  {
    version: '1.10.25',
    date: '2026-11-24',
    title: {
      de: 'Größere Schrift',
      en: 'Larger Text'
    },
    highlights: {
      de: [
        'Alle drei Darstellungsgrößen (Klein, Normal, Groß) zeigen Text rund 10 % größer',
        'Kleine Beschriftungen wie Dosis-Chips, Einnahmezeiten und Vorratskacheln sind besser lesbar',
        'Lange deutsche Wörter werden jetzt mit Bindestrich getrennt statt mitten im Wort umbrochen'
      ],
      en: [
        'All three display sizes (small, normal, large) show text about 10% larger',
        'Small labels such as dose chips, intake times and supply tiles are easier to read',
        'Long words now break with a hyphen instead of mid-word'
      ]
    }
  },
  {
    version: '1.10.24',
    date: '2026-11-22',
    title: {
      de: 'Handbuch vervollständigt',
      en: 'Manual Completed'
    },
    highlights: {
      de: [
        'Neue Kapitel im Handbuch: Geräte-Synchronisation, Medikationsplan (BMP), Tresore mit Biometrie und Einnahme-Erinnerungen',
        'Bestehende Kapitel beschreiben jetzt Mehr-Tab, Einnahmerhythmus, Nachfüllen, Rückgängig, Uhrzeit und Links im Kalender sowie dauerhaften Speicher'
      ],
      en: [
        'New manual chapters: device sync, medication plan (BMP), vaults with biometrics and intake reminders',
        'Existing chapters now cover the More tab, intake rhythm, refill, undo, time and links in the calendar, and persistent storage'
      ]
    }
  },
  {
    version: '1.10.23',
    date: '2026-11-22',
    title: {
      de: 'Sync-Umschalter wieder sichtbar',
      en: 'Sync Tabs Visible Again'
    },
    highlights: {
      de: [
        'Der Umschalter Senden/Empfangen in der Geräte-Synchronisation bleibt auch in niedrigen Browserfenstern sichtbar'
      ],
      en: ['The Send/Receive tabs in device sync stay visible in short browser windows']
    }
  },
  {
    version: '1.10.22',
    date: '2026-11-22',
    title: {
      de: 'Tresor-Liste passt wieder aufs Handy',
      en: 'Vault List Fits the Phone Again'
    },
    highlights: {
      de: [
        'Der Ansichts-Umschalter der Tresor-Liste ist wieder ein Symbol, so bleiben Einstellungen und der Plus-Button auch bei großer Schrift sichtbar',
        'Medikamente und Einträge eines Tresors stehen mit Symbolen untereinander statt mit hängendem Trennpunkt'
      ],
      en: [
        'The vault list view toggle is an icon again, so settings and the plus button stay visible even with large text',
        'A vault shows its medications and entries with icons instead of a dangling separator dot'
      ]
    }
  },
  {
    version: '1.10.21',
    date: '2026-11-22',
    title: {
      de: 'Neues Design im Material-3-Stil',
      en: 'New Material 3 Design'
    },
    highlights: {
      de: [
        'Untere Navigation mit Medikamenten, Kalender und dem neuen Mehr-Tab für Einstellungen, Sync, Backup und Handbuch',
        'Medikamente und Kalendereinträge öffnen Details als Bottom Sheet, mit Nachfüllen um eine Packung und Rückgängig nach dem Löschen',
        'Filter-Chips direkt im Kalender und Suche im Benutzerhandbuch',
        'Brüche wie 1/2 lassen sich auf Android wieder in die Dosisfelder tippen'
      ],
      en: [
        'Bottom navigation with medications, calendar and a new More tab for settings, sync, backup and the manual',
        'Medications and calendar entries open details in a bottom sheet, with a one-pack refill and undo after deleting',
        'Filter chips right in the calendar and search in the user manual',
        'Fractions such as 1/2 can be typed into the dose fields on Android again'
      ]
    }
  },
  {
    version: '1.10.20',
    date: '2026-11-22',
    title: {
      de: 'Plus-Buttons für Bildschirmleser benannt',
      en: 'Plus Buttons Named for Screen Readers'
    },
    highlights: {
      de: [
        'Die runden Plus-Buttons in der Tresor-Liste und im Kalender werden von Bildschirmlesern jetzt mit ihrer Funktion angesagt'
      ],
      en: ['Screen readers now announce the purpose of the round plus buttons in the vault list and the calendar']
    }
  },
  {
    version: '1.10.19',
    date: '2026-11-22',
    title: {
      de: 'Bessere Darstellung auf schmalen Handys',
      en: 'Better Layout on Narrow Phones'
    },
    highlights: {
      de: [
        'Dialoge, Buttons und Dosis-Eingabe passen jetzt auch auf schmale Displays wie das Pixel 9',
        'Die BMP-DataMatrix wird in fester Größe angezeigt und lässt sich zuverlässig scannen',
        'Sync, BMP-Scan und Tresor-Anlage schließen nicht mehr durch einen Tipp daneben, solange ungespeicherte Daten offen sind',
        'Mehrzahl-Formen, Farbnamen und Bildschirmleser-Beschriftungen ergänzt'
      ],
      en: [
        'Dialogs, buttons and dose input now fit narrow screens such as the Pixel 9',
        'The BMP DataMatrix renders at a fixed size and scans reliably',
        'Sync, BMP scan and vault creation no longer close on an outside tap while unsaved data is open',
        'Added plural forms, color names and screen reader labels'
      ]
    }
  },
  {
    version: '1.10.18',
    date: '2026-11-07',
    title: {
      de: 'Einstellungen zurücksetzen funktioniert wieder',
      en: 'Resetting Settings Works Again'
    },
    highlights: {
      de: [
        'Das Zurücksetzen der Einstellungen brach beim Speichern der Erinnerungszeiten ab. Alle Einstellungen werden jetzt vollständig zurückgesetzt',
        'Die Android-App setzt jetzt Android 7.0 oder neuer voraus. Auf älteren Geräten läuft MyMeds weiter im Browser'
      ],
      en: [
        'Resetting the settings failed while saving the reminder times. All settings are now reset completely',
        'The Android app now requires Android 7.0 or newer. On older devices MyMeds keeps running in the browser'
      ]
    }
  },
  {
    version: '1.10.17',
    date: '2026-11-07',
    title: {
      de: 'Uhrzeit für Kalendereinträge',
      en: 'Time for Calendar Entries'
    },
    highlights: {
      de: [
        'Kalendereinträge haben ein optionales Uhrzeitfeld. Die Uhrzeit steht hinter dem Datum, Einträge am selben Tag sind danach sortiert',
        'Der Kalender-Export übernimmt die Uhrzeit als Termin mit 60 Minuten Dauer'
      ],
      en: [
        'Calendar entries have an optional time field. The time is shown after the date, and entries on the same day are sorted by it',
        'The calendar export uses the time as a 60 minute appointment'
      ]
    }
  },
  {
    version: '1.10.16',
    date: '2026-11-07',
    title: {
      de: 'Korrekte Quartale und Überweisungs-Symbole',
      en: 'Correct Quarters and Referral Icons'
    },
    highlights: {
      de: [
        'Quartalsüberschriften im Kalender standen auf dem letzten Tag des Vorquartals. Sie stehen jetzt auf dem ersten Tag des Quartals',
        'Die Symbole für Überweisungen (vorhanden, benötigt, offen) fehlten. Sie werden jetzt angezeigt'
      ],
      en: [
        'Quarter headers in the calendar sat on the last day of the previous quarter. They now sit on the first day of the quarter',
        'Referral icons (present, needed, open) were missing. They are shown again'
      ]
    }
  },
  {
    version: '1.10.15',
    date: '2026-10-02',
    title: {
      de: 'Neuigkeiten-Dialog erscheint nur noch einmal',
      en: "What's New Dialog Shows Only Once"
    },
    highlights: {
      de: [
        'Der Dialog „Was gibt es Neues“ öffnete sich bei jedem Start der App. Er erscheint jetzt nur noch einmal pro neuer Version'
      ],
      en: ["The What's New dialog opened on every app start. It now appears only once per new version"]
    }
  },
  {
    version: '1.10.13',
    date: '2026-09-28',
    title: {
      de: 'Zuverlässiges Speichern beim Sperren',
      en: 'Reliable Saving on Lock'
    },
    highlights: {
      de: [
        'Änderungen kurz vor dem Sperren des Tresors werden jetzt immer gespeichert',
        'Interne Aufräumarbeiten an der Vorratsberechnung und der Verschlüsselung'
      ],
      en: [
        'Changes made right before locking the vault are now always saved',
        'Internal cleanup of stock calculation and encryption code'
      ]
    }
  },
  {
    version: '1.10.12',
    date: '2026-09-28',
    title: {
      de: 'Quartalsweises Überweisungstracking für Facharzttermine',
      en: 'Quarterly Referral Tracking for Doctor Visits'
    },
    highlights: {
      de: [
        'Erfassung des Überweisungsstatus für Facharzttermine in drei Stufen: Zu besorgen, Liegt vor und Abgegeben (#39, #40)',
        'Dynamische Quartals-Aggregation: Sobald für eine Praxis im selben Quartal eine Überweisung als abgegeben markiert ist, gilt der Bedarf für alle weiteren Termine dieser Praxis automatisch als erfüllt (#41)',
        'Hinweis-Banner am Kopf des Kalenders erinnert rechtzeitig an fehlende Überweisungen für anstehende Termine (#42)',
        'Neuer Filter „Offene Überweisungen“ im Filter-Dialog zum gezielten Isolieren anstehender Termine mit Handlungsbedarf (#43)',
        'Farbige Status-Chips direkt auf den Terminkarten im Kalender zur schnellen Übersicht'
      ],
      en: [
        'Track referral requirements for doctor appointments across three states: Needed, Obtained, and Submitted (#39, #40)',
        'Dynamic quarterly aggregation: Submitting a referral for a medical clinic automatically covers all other appointments at the same clinic in that quarter (#41)',
        'Alert banner at the top of the calendar highlights upcoming visits that still require a referral (#42)',
        'New "Open referrals" filter in the calendar filter dialog to quickly locate upcoming appointments with missing referrals (#43)',
        'Color-coded status chips directly on appointment cards in the calendar for instant visual clarity'
      ]
    }
  },
  {
    version: '1.10.3',
    date: '2026-09-23',
    title: {
      de: 'Fehlerbehebung beim PWA-Update & nahtloser Reload',
      en: 'Fix PWA Update Reload & Seamless Activation'
    },
    highlights: {
      de: [
        'Behebt einen kritischen Fehler (Weißer Bildschirm / 404), wenn nach einer Update-Meldung "Für Update neu laden" geklickt wurde',
        'Neuer Service Worker übernimmt sofort die Kontrolle (clientsClaim), bevor der Reload auf controllerchange sicher ausgeführt wird',
        'SPA-Navigation-Fallback für Anfragen mit Query-Parametern im Service Worker integriert',
        'Burger-Menü-Icon links oben in der App-Bar wiederhergestellt',
        'Fehlende Komponenten-Imports im Navigationsmenü behoben (Einstellungen-, Synchronisations- und Hilfe-Dialoge öffnen wieder zuverlässig)'
      ],
      en: [
        'Fixes a critical bug (blank white screen / 404) when clicking "Reload for update" after an update is announced',
        'New Service Worker immediately takes control (clientsClaim) before reload is safely executed on controller change',
        'SPA navigation fallback in Service Worker for requests with query parameters',
        'Restored missing hamburger menu icon in the top app bar',
        'Fixed component imports in navigation drawer (Settings, Sync, and Help dialogs open properly again)'
      ]
    }
  },
  {
    version: '1.10.2',
    date: '2026-09-23',
    title: {
      de: 'Stilisierte Pillenformen, Größen & erweiterte Farbpalette',
      en: 'Stylized Pill Shapes, Sizes & Expanded Color Palette'
    },
    highlights: {
      de: [
        'Auswahl aus 18 stilisierten Vektor-Pillenformen und Darreichungsformen (Rund, Bruchkerben, Kapsel, Oblong, Herz, Diamant, Tropfen, Spray etc.)',
        'Pillengrößen-Auswahl (Klein S, Mittel M, Groß L) zur einfachen visuellen Unterscheidung ähnlich aussehender Tabletten',
        'Smart-Default für zweifarbige Kapseln (Kappe farbig, Körper weiß) und optimierte plastische 3D-Darstellung weißer Tabletten',
        'Erweiterte Farbpalette um Weiß, Deep-Orange und Amber (Gelb) mit interaktiver Live-Vorschau im Dialog'
      ],
      en: [
        'Choice of 18 stylized vector pill shapes and administration forms (round, scored, capsule, oblong, heart, diamond, drops, spray, etc.)',
        'Pill size selector (Small S, Medium M, Large L) for easy visual distinction between similar medications',
        'Smart default for dual-color capsules (colored cap, white body) and optimized 3D embossed look for white pills',
        'Expanded color palette with white, deep-orange, and amber (yellow) with interactive live preview in dialog'
      ]
    }
  },
  {
    version: '1.10.1',
    date: '2026-09-23',
    title: {
      de: 'Bundle- & Ladezeit-Optimierung',
      en: 'Bundle & Load Time Optimization'
    },
    highlights: {
      de: [
        'Massive Reduzierung der initialen Bundle-Größe (Initiales JS von 1,75 MB auf 155 kB / CSS von 848 kB auf 405 kB reduziert) (#21)',
        'Automatisches Tree-Shaking für Vuetify über vite-plugin-vuetify (#21)',
        'Code-Splitting via dynamic imports für schwere Dialoge (Barcode-Scanner, Export, Cloud-Sync) (#21)',
        'Optimierter WOFF2-Icon-Subset eliminiert 3,2 MB nicht benötigter Font-Dateien (#21)'
      ],
      en: [
        'Massive reduction of initial bundle size (Initial JS reduced from 1.75 MB to 155 kB / CSS from 848 kB to 405 kB) (#21)',
        'Automatic Vuetify tree-shaking via vite-plugin-vuetify (#21)',
        'Code-splitting via dynamic imports for heavy dialogs (barcode scanner, export, cloud sync) (#21)',
        'Optimized WOFF2 icon subset eliminating 3.2 MB of unused font files (#21)'
      ]
    }
  },
  {
    version: '1.10.0',
    date: '2026-09-23',
    title: {
      de: 'Wöchentliche Einnahmepläne & flexible Intervalle',
      en: 'Weekly Intake Schedules & Flexible Intervals'
    },
    highlights: {
      de: [
        'Unterstützung für wöchentliche Einnahmen (feste Wochentage) und flexible Intervalle (alle X Tage) (#8)',
        'Taggenauer automatischer Abzug und Reichweitenberechnung für Nicht-Tagesdosierungen (#8)',
        'Bundesmedikationsplan (BMP / DataMatrix) Export: Automatische Übernahme flexibler Einnahmen in das offizielle Freitext-Attribut (#8)'
      ],
      en: [
        'Support for weekly intakes (selected weekdays) and custom intervals (every X days) (#8)',
        'Accurate daily deduction and supply calculation for non-daily schedules (#8)',
        'Bundesmedikationsplan (BMP / DataMatrix) export: Automatic export of flexible schedules to official freetext attribute (#8)'
      ]
    }
  },
  {
    version: '1.9.3',
    date: '2026-09-23',
    title: {
      de: 'Zuverlässigere Benachrichtigungen & Android-Akku-Leitfaden',
      en: 'Reliable Notifications & Android Battery Guidance'
    },
    highlights: {
      de: [
        'Anleitung zur Android-Akku-Freigabe („Nicht eingeschränkt“) in den Einstellungen ergänzt (#38)',
        'Dynamische Prüfung auf Notification-Triggers und optimierte Hintergrundprüfungen (#38)'
      ],
      en: [
        'Added Android battery optimization guidance ("Unrestricted") in reminder settings (#38)',
        'Dynamic check for Notification Triggers and optimized background checks (#38)'
      ]
    }
  },
  {
    version: '1.9.2',
    date: '2026-09-23',
    title: {
      de: 'Sicherheitsabfrage beim Löschen von Kalendereinträgen',
      en: 'Confirmation Dialog for Calendar Entry Deletion'
    },
    highlights: {
      de: ['Bestätigungsdialog vor dem endgültigen Löschen eines Kalendereintrags hinzugefügt (#32)'],
      en: ['Added confirmation dialog before deleting calendar entries (#32)']
    }
  },
  {
    version: '1.9.1',
    date: '2026-09-20',
    title: {
      de: 'Moderne PWA-Funktionen (Speicherschutz, Shortcuts, Badging & Haptik)',
      en: 'Modern PWA Features (Storage Protection, Shortcuts, Badging & Haptics)'
    },
    highlights: {
      de: [
        'Automatischer Schutz der verschlüsselten IndexedDB-Tresore vor Browser-Löschung (Storage Eviction) und Speicheranzeige in den Einstellungen',
        'Schnellzugriff über App-Shortcuts direkt vom Homescreen (Medikamente, Kalender, Barcode/BMP scannen)',
        'App Badging API zur Kennzeichnung kritischer Bestände am App-Icon mit automatischem Reset beim Sperren des Tresors',
        'Haptisches Feedback (Vibration API) bei erfolgreichem Barcode-/BMP-Scan und Fehleingaben (in den Einstellungen deaktivierbar)'
      ],
      en: [
        'Automatic protection of encrypted IndexedDB vaults against browser deletion (Storage Eviction) and storage display in settings',
        'Quick access via App Shortcuts directly from the homescreen (Medications, Calendar, Scan Barcode/BMP)',
        'App Badging API indicating critical medication stock on the app icon with zero-knowledge reset on vault lock',
        'Haptic feedback (Vibration API) on barcode/BMP scans and input warnings (configurable in app settings)'
      ]
    }
  },
  {
    version: '1.9.0',
    date: '2026-09-18',
    title: {
      de: 'Übersichtliche Tresor-Ansicht & Umschaltfunktion',
      en: 'Calm Vault View & Display Toggle'
    },
    highlights: {
      de: [
        'Einführung einer ruhigen, aufgeräumten Tresor-Darstellung mit kompakter Zusammenfassung',
        'Auslagerung sekundärer Tresor-Aktionen (Umbenennen, Sync, Biometrie, Löschen) in ein 3-Punkte-Kontextmenü',
        'Umschaltbarkeit zwischen einfacher und detaillierter Ansicht über Einstellungen und Schnellschalter'
      ],
      en: [
        'Introduced a calm, clean vault layout with a compact summary of meds and entries',
        'Moved secondary vault actions (rename, sync, biometrics, delete) into a 3-dots context menu',
        'Toggle between simple and detailed views via app preferences and quick switch button'
      ]
    }
  },
  {
    version: '1.8.3',
    date: '2026-09-18',
    title: {
      de: 'CI/CD Android SDK-Kompatibilität für Bubblewrap',
      en: 'CI/CD Android SDK Compatibility for Bubblewrap'
    },
    highlights: {
      de: [
        'Bereitstellung von Kompatibilitäts-Symlinks für sdkmanager im Android SDK Pfad für Bubblewrap',
        'Synchronisierung der Android TWA Versionierung auf v1.8.3'
      ],
      en: [
        'Provided compatibility symlinks for sdkmanager in Android SDK path for Bubblewrap',
        'Synchronized Android TWA versioning to v1.8.3'
      ]
    }
  },
  {
    version: '1.8.0',
    date: '2026-09-18',
    title: {
      de: 'Bundesmedikationsplan (BMP) 2D-DataMatrix Anzeige & Export',
      en: 'Medication Plan (BMP) 2D DataMatrix Display & Export'
    },
    highlights: {
      de: [
        'Anzeige der Medikationsliste als offizieller 2D-DataMatrix-Code (Bundesmedikationsplan / BMP)',
        'KBV-konforme XML-Generierung im Ultrakurzformat (UKF 026) mit ZLIB/Deflate-Komprimierung',
        'Auswahl einzelner Medikamente und optionaler Patientendaten für den Export',
        'PNG-Bild-Download, Web-Share und Kopieren des XML-Codes direkt in die Zwischenablage'
      ],
      en: [
        'Display medication list as official 2D DataMatrix code (Bundesmedikationsplan / BMP)',
        'KBV-compliant Ultrakurzformat (UKF 026) XML generation with ZLIB/Deflate compression',
        'Selective inclusion of medications and optional patient data for doctor matching',
        'PNG image download, Web Share, and copying raw XML code directly to clipboard'
      ]
    }
  },
  {
    version: '1.7.0',
    date: '2026-09-16',
    title: {
      de: 'Bundesmedikationsplan (BMP) Scan & Import',
      en: 'Medication Plan (BMP) Scan & Import'
    },
    highlights: {
      de: [
        'Einscannen von gedruckten 2D-DataMatrix-Codes des Bundesmedikationsplans (BMP) via Kamera',
        'Foto- & Bild-Upload zur Erkennung abfotografierter Medikationspläne',
        'Automatische Dekomprimierung (ZLIB/Deflate) und Erkennung von Dosierungen, Wirkstoffen & PZN',
        'Strukturierte Import-Vorschau mit Bestandsmengen-Schnellauswahl und Hinzufügen/Ersetzen-Optionen'
      ],
      en: [
        'Scan printed 2D DataMatrix barcodes from official Medication Plans (BMP) via camera',
        'Photo & image upload to recognize photographed medication schedules',
        'Automatic decompression (ZLIB/Deflate) and parsing of doses, active ingredients & PZN',
        'Structured import preview with pill count presets and append/replace modes'
      ]
    }
  },
  {
    version: '1.6.3',
    date: '2026-09-06',
    title: {
      de: 'Android 13+ Benachrichtigungen & Einstellungs-Fix',
      en: 'Android 13+ Notifications & Settings Fix'
    },
    highlights: {
      de: [
        'Native Benachrichtigungs-Berechtigung (POST_NOTIFICATIONS) für Android 13+ in der APK integriert',
        'Nativer Berechtigungsdialog wird direkt beim ersten App-Start auf Android 13+ angefordert',
        'Fehlerbehebung für Test- und Einnahme-Benachrichtigungen durch Umstellung auf kompatible PNG-Symbole',
        'Zuverlässige Speicherung der Erinnerungs-Einstellungen beim Verlassen und erneuten Öffnen des Dialogs'
      ],
      en: [
        'Integrated native POST_NOTIFICATIONS permission for Android 13+ in the APK',
        'Native permission prompt requested directly on app launch on Android 13+',
        'Fixed test and intake notifications by switching to compatible PNG status icons',
        'Reliable reminder settings persistence when closing and reopening settings'
      ]
    }
  },
  {
    version: '1.6.2',
    date: '2026-09-06',
    title: {
      de: 'Optimierte Lesbarkeit & Layout der Tresor-Karten',
      en: 'Enhanced Readability & Layout for Vault Cards'
    },
    highlights: {
      de: [
        'Deutlich größere, gestochen scharfe Typografie mit voller Deckkraft (100 %) für alle Tresor-Informationen',
        'Moderne horizontale Anordnung von Medikamenten- und Terminbeständen als gut lesbare Kacheln',
        'Optimale Ausnutzung der Bildschirmbreite für Erstellungs- und Änderungsdaten',
        'Größere Icons und Touch-Bereiche für komfortablere Bedienung auf Smartphones'
      ],
      en: [
        'Larger, high-contrast typography with 100% opacity for all vault information',
        'Modern horizontal stat tiles for medication and calendar entry counts',
        'Optimized horizontal layout utilizing screen width for creation and modification dates',
        'Larger icons and touch targets for easier interaction on mobile devices'
      ]
    }
  },
  {
    version: '1.6.0',
    date: '2026-09-06',
    title: {
      de: 'Tägliche Einnahme-Erinnerungen für Android (TWA)',
      en: 'Daily Intake Reminders for Android (TWA)'
    },
    highlights: {
      de: [
        'Tägliche Einnahme-Erinnerungen über Periodic Background Sync im Service Worker',
        'Vorgaben für Morgens, Mittags, Abends und Zur Nacht sowie beliebig viele benutzerdefinierte Zeiten im 30-Minuten-Raster',
        'Volle Zero-Knowledge-Sicherheit: Neutrale Benachrichtigungen ohne Klartextdaten bei gesperrtem Tresor',
        'Bedingte Anzeige: Die Funktion wird nur angezeigt, wenn sie vom System (Android TWA / WebAPK) unterstützt wird'
      ],
      en: [
        'Daily intake reminders via Periodic Background Sync in the Service Worker',
        'Presets for morning, noon, evening, night, plus custom times in 30-minute intervals',
        'Full zero-knowledge privacy: generic notifications without plaintext data while vault is locked',
        'Conditional visibility: feature is only shown when supported by the system (Android TWA / WebAPK)'
      ]
    }
  },
  {
    version: '1.5.3',
    date: '2026-09-05',
    title: {
      de: 'Neues Icon für die Tresor-Synchronisation',
      en: 'New Icon for Vault Synchronization'
    },
    highlights: {
      de: ['Klareres Hoch-Runter-Pfeil-Icon (mdi-swap-vertical) auf den Tresorkarten für den Datentransfer'],
      en: ['Clearer up-down transfer arrow icon (mdi-swap-vertical) on vault cards for synchronization']
    }
  },
  {
    version: '1.5.2',
    date: '2026-09-05',
    title: {
      de: 'Tresorname für biometrische Schlüssel (Windows Hello & Touch ID)',
      en: 'Vault Name for Biometric Credentials (Windows Hello & Touch ID)'
    },
    highlights: {
      de: [
        'Biometrische Schlüssel werden nun mit dem vergebenen Namen des Tresors benannt statt mit einer generischen ID',
        'Bessere Übersicht bei mehreren Tresoren in den Windows- und Browser-Passkey-Einstellungen'
      ],
      en: [
        'Biometric credentials are now labeled with the user-defined vault name instead of a generic ID',
        'Improved clarity when managing multiple vaults in Windows and browser passkey settings'
      ]
    }
  },
  {
    version: '1.5.1',
    date: '2026-09-05',
    title: {
      de: 'Kompatibilitäts-Fix für WebAuthn PRF & CI/CD Update',
      en: 'Compatibility Fix for WebAuthn PRF & CI/CD Update'
    },
    highlights: {
      de: [
        'Verbesserte Puffer-Kompatibilität bei der biometrischen Schlüsselableitung',
        'Behebung von Cross-Realm-ArrayBuffer-Problemen unter verschiedenen Runtimes',
        'Aktualisierung der CI/CD-Pipelines auf Node.js 22 LTS'
      ],
      en: [
        'Improved buffer compatibility during biometric key derivation',
        'Resolved cross-realm ArrayBuffer issues across different runtimes',
        'Updated CI/CD pipelines to Node.js 22 LTS'
      ]
    }
  },
  {
    version: '1.5.0',
    date: '2026-09-05',
    title: {
      de: 'Biometrisches Entsperren mit Fingerabdruck & Face ID',
      en: 'Biometric Unlock with Fingerprint & Face ID'
    },
    highlights: {
      de: [
        'Hardware-geschützte Entsperrung via WebAuthn PRF (Windows Hello, Touch ID, Face ID)',
        'Optionale Merk-Funktion pro Gerät beim regulären Entsperren mit Passwort',
        'Biometrie-Statusanzeige und gezieltes Deaktivieren direkt auf der Tresor-Karte',
        'Einstellung zum schnellen Aufheben aller biometrischen Gerätekopplungen'
      ],
      en: [
        'Hardware-backed unlocking via WebAuthn PRF (Windows Hello, Touch ID, Face ID)',
        'Optional "Remember on this device" toggle during standard password unlock',
        'Biometric badge and quick revocation directly on vault cards',
        'Settings option to clear all biometric device pairings at once'
      ]
    }
  },
  {
    version: '1.4.2',
    date: '2026-09-05',
    title: {
      de: 'Manuelle Update-Prüfung & Was-gibt’s-Neues-Dialog',
      en: 'Manual Update Check & What’s New Dialog'
    },
    highlights: {
      de: [
        'Expliziter Button zur manuellen Update-Prüfung in der installierten PWA',
        'Neuer „Was gibt’s Neues“-Changelog-Dialog bei Updates und auf Abruf',
        'Hintergrund-Benachrichtigungen bei neu bereitgestellten Versionen'
      ],
      en: [
        'Explicit manual update check button in the installed PWA',
        'New "What\'s New" changelog dialog on update and on demand',
        'Background notifications when a new version is ready to reload'
      ]
    }
  },
  {
    version: '1.4.1',
    date: '2026-09-05',
    title: {
      de: 'Stabilitäts- & Synchronisations-Fix',
      en: 'Stability & Synchronization Fix'
    },
    highlights: {
      de: [
        'Behebung eines Fehlers beim Speichern empfangener Tresore auf Mobilgeräten (Proxy-Entkopplung)',
        'Zuverlässigere Puffer-Verarbeitung bei der Datenübertragung',
        'Flexiblere Entschlüsselung für bestehende und importierte Tresore'
      ],
      en: [
        'Fixed an issue when saving synchronized vaults on mobile devices (Proxy decoupling)',
        'More reliable buffer slicing during data transfer',
        'More flexible decryption support for existing and imported vaults'
      ]
    }
  },
  {
    version: '1.4.0',
    date: '2026-09-05',
    title: {
      de: 'Modularer TypeScript-Core & Architektur',
      en: 'Modular TypeScript Core & Architecture'
    },
    highlights: {
      de: [
        'Auslagerung der Zero-Knowledge-Kryptographie in ein modulares TypeScript-Paket',
        'Vorbereitung für künftige biometrische Entsperrung (WebAuthn / Passkeys)',
        'Generischer E2EE-Relay-Sync mit MQTT über WebSockets'
      ],
      en: [
        'Decoupled Zero-Knowledge encryption into a modular TypeScript core',
        'Architectural preparation for future biometric unlocking (WebAuthn / Passkeys)',
        'Generic E2EE relay sync with MQTT over WebSockets'
      ]
    }
  },
  {
    version: '1.3.1',
    date: '2026-08-27',
    title: {
      de: 'Geräteübergreifender E2EE-Relay-Sync',
      en: 'Cross-Device E2EE Relay Sync'
    },
    highlights: {
      de: [
        'Sichere Ende-zu-Ende-verschlüsselte Synchronisation zwischen Geräten',
        'Verbindung über kurzlebige 6-stellige Einmal-Codes oder QR-Code',
        'Zuverlässige Verbindung auch über Mobilfunk und Firewalls'
      ],
      en: [
        'Secure End-to-End encrypted synchronization between devices',
        'Pairing via ephemeral 6-digit one-time codes or QR code',
        'Reliable connection across mobile networks and firewalls'
      ]
    }
  },
  {
    version: '1.3.0',
    date: '2026-08-26',
    title: {
      de: 'P2P-Sync & Medizinischer Haftungsausschluss',
      en: 'P2P Sync & Medical Disclaimer'
    },
    highlights: {
      de: [
        'Einführung des direkten Tresor-Austauschs',
        'Medizinischer Haftungsausschluss und aktualisiertes Handbuch',
        'Verbesserte UI-Anpassungen im Dunkelmodus'
      ],
      en: [
        'Introduction of direct vault exchange',
        'Medical disclaimer onboarding and updated user manual',
        'Improved UI contrast in dark mode'
      ]
    }
  }
];

export function getLatestChangelog() {
  return changelog[0];
}

export function getChangelogForVersion(version) {
  const cleanVersion = String(version || '').replace(/^v/, '');
  return changelog.find((entry) => entry.version === cleanVersion);
}

export function getAllChangelogs() {
  return changelog;
}
