# FahrPilot: sichere Releases

- Der in installierten APKs hinterlegte öffentliche Signaturschlüssel bleibt unverändert.
- Der private Schlüssel darf nie in den Repository-Dateien, in Chat-Nachrichten oder in Updates stehen.
- GitHub Actions darf den privaten Schlüssel nur im Environment `fahrpilot-signing` nach manueller Freigabe von Skarnex lesen. Nur main darf deployen.
- Neue Releases per Branch und Pull Request einreichen. Diff vollständig prüfen, den Check **FahrPilot security audit** abwarten, dann mergen. Insbesondere Änderungen an Workflows, Signaturskript und Audits sorgfältig kontrollieren.
- Nach dem Merge unter Actions die konkrete Workflow-Ausführung und den Commit prüfen. Nur dann **Review deployments** / **Approve and deploy** bestätigen. Ein unbekannter oder ungeplanter Run wird abgelehnt.
- GitHub-Konto mit Zwei-Faktor-Anmeldung (vorzugsweise Passkey/Sicherheitsschlüssel) absichern, Recovery-Codes offline verwahren. In den Environment-Einstellungen den Administrator-Bypass deaktivieren.
- Keine unbekannten Personen oder Apps mit Schreibrechten ausstatten. Den vorhandenen privaten Schlüssel offline sichern und niemals weitergeben.
- Die statische Prüfung findet ausgewählte riskante Muster, ersetzt aber keine Codeprüfung und keinen vollständigen Penetrationstest. Ein kompromittiertes GitHub-Konto oder ein gestohlener privater Schlüssel bleiben ein Risiko.
- Bei Verdacht auf Missbrauch Veröffentlichung deaktivieren und Schlüsselrotation mit einer neuen, vertrauenswürdig signierten APK planen.
