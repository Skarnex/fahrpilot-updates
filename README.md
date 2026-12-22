# FahrPilot Update-Feed
Dieses Repository enthält ausschließlich den signierbaren Funktionsstand und den Veröffentlichungsworkflow. Fragenkatalog, Bilder, Lernfortschritt, APK-Signierschlüssel und private Release-Schlüssel gehören nicht hierher.

Bei einer neuen Version wird `release-source/FahrPilot.fpupdate.json` ersetzt. Versionsnummer erhöhen, den unveränderten Katalog-Hash beachten. Ein Push auf main signiert die Datei über das Repository-Secret FAHRPILOT_SIGNING_KEY und veröffentlicht sie auf GitHub Pages. Keine privaten Schlüssel in Commits. Den Zugriff auf main und das Secret nur vertrauenswürdigen Personen erlauben.
