# homeview-weather-card

Wetterkarte für Home-Assistant-Dashboards. **Öffentliches Repo**, Auslieferung über HACS.
Der gesamte Code steht in `homeview-weather-card.js`: keine Abhängigkeiten, kein Build-Schritt – so belassen.

- Texte immer in `HVW_I18N` für `de` und `en`.
- Icons und Hintergründe nur als eigene Zeichnungen (Zusage im README).
- Neue oder geänderte Optionen im `README.md` (englisch) nachziehen.
- Beim Ausliefern `HVW_VERSION` erhöhen.
- Prüfen: `node --check homeview-weather-card.js`. Die Darstellung prüft der Nutzer im Dashboard.
- Kleines Repo: direkt arbeiten, ohne Agenten.

## Ablauf
Eigener Branch → Pull Request → Merge nur nach ausdrücklichem OK. Antworten auf Deutsch.
