# 🎨 Brand Studio — Varumärkesverktyg

Ett visuellt beslutsverktyg för varumärkesutveckling. Samla, jämför och utvärdera
**företagsnamn, förkortningar, slogans och logotypförslag** — och testa identiteten
på merchandise. Byggt som en fristående webbapp i **HTML, CSS och vanilla JavaScript**.
All data sparas automatiskt i webbläsarens **LocalStorage**.

> Ingen backend, inga externa databaser, inget byggsteg. Öppna bara `index.html`.

## 🚀 Kom igång

1. Ladda ner/klona mappen.
2. **Dubbelklicka på `index.html`** (öppnas i din webbläsare).
   - Alternativt, för snyggare typsnitts­laddning, kör en enkel lokal server:
     ```bash
     python3 -m http.server 8000
     # öppna sedan http://localhost:8000
     ```
3. Klart! Appen laddar exempeldata från den ursprungliga namnlistan. Allt du ändrar
   sparas automatiskt lokalt i webbläsaren.

Appen fungerar **offline**. Google Fonts laddas om internet finns, annars används
systemtypsnitt som reserv — inget kraschar.

## 🧭 Funktioner

| Sektion | Vad du kan göra |
|---|---|
| **Dashboard** | Nyckeltal, topp 5, senast tillagda, saknar betyg, aktuell vinnare |
| **Namn** | Snabbregistrering, tabell-/kortvy, filter, sortering, sök, favoriter, status |
| **Betyg** | Sammanvägt 1–10 + 10 detaljkriterier med automatiskt snitt |
| **Slogans** | Skapa, betygsätt, koppla till namn + lokal **sloganidé-generator** |
| **Logotypstudio** | Bygg logotyper i SVG (8 varianter, typsnitt, färg, symbol) — export **PNG/SVG** |
| **Merch Studio** | 11 produktmockups (t-shirt, hoodie, keps, tygkasse, mugg m.fl.) + brand board |
| **Jämför** | Ställ 2–4 namn sida vid sida, bäst per kriterium markeras, utse vinnare |
| **Brand boards** | Presentationssida per finalist — skriv ut / spara som PDF |
| **Inställningar** | Ljust/mörkt läge, JSON-import/export, CSV-export, massimport, återställ/radera |

## 📂 Filstruktur

```
.
├── index.html      # Struktur, navigation, modal-/toast-värdar
├── styles.css      # All design (ljust + mörkt tema, responsivt, utskrift)
├── app.js          # All logik: state, rendering, SVG-logotyper & mockups
└── assets/         # (valfritt) plats för framtida bilder/ikoner
```

## 🗃️ Datamodell

All data ligger i `localStorage` under nyckeln `brandStudio.v1`:

```js
{
  names:   [{ id, name, abbreviation, background, category, rating, useAuto,
              detail:{…10 kriterier}, comment, status, favorite, createdAt,
              pros:[], cons:[], selectedLogoId, selectedSloganId }],
  slogans: [{ id, text, nameIds:[], language, tone, rating, comment, favorite, status }],
  logos:   [{ id, nameId, variant, config:{…}, rating, favorite, selected }],
  merch:   [ … ],
  settings:{ theme, primaryMetric }
}
```

Objekten kopplas ihop via unika ID:n (`n_…`, `s_…`, `l_…`).

## 💾 Säkerhetskopiering

Data ligger bara i den webbläsare du använder. Använd **Inställningar → Exportera JSON**
för backup och **Importera JSON** för att flytta mellan datorer. Namnlistan kan även
exporteras som **CSV**.

## 🔌 Framtida AI-integration

Sloganeneratorn (`app.js` → `generateSlogans()`) är en lokal offline-generator men har
en färdig async-signatur. Byt ut `genLocal(...)` mot ett riktigt API-anrop så fungerar
resten oförändrat.

## Licens

MIT — använd hur du vill.
