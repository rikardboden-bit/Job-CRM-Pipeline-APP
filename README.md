# AB-kalkylen · uthyrning

Interaktiv privatekonomisk simulator som jämför två scenarier för en uthyrningsverksamhet
(prylar via Hygglo och liknande plattformar):

1. **Fortsätta privat** – överskottet beskattas som inkomst av tjänst/hobbyverksamhet
   ovanpå befintlig anställning (inkl. egenavgifter och marginalskatt).
2. **Starta aktiebolag** – moms, driftskostnader, administration, avskrivningar, lön,
   arbetsgivaravgifter, bolagsskatt, utdelning (3:12/förenklingsregeln) och kvarhållen vinst.

## Funktioner

- **Översikt** – KPI:er (netto privat, netto via AB, skillnad i kr/%, break-even, kvar i
  bolaget, återinvesteringskapacitet, moms- och admineffekt) samt fullständiga, transparenta
  beräkningssteg för båda scenarierna.
- **Min ekonomi / Uthyrningen** – alla antaganden är redigerbara: lön, kommunalskatt,
  brytpunkt, marginalskatt, gränsbelopp, sparat utrymme, intäkter, kostnader, inköp,
  momsandelar, avskrivningstid m.m.
- **Scenarier** – fem färdiga nivåer (20/75/150/300/500 tkr) med rekommendation per nivå,
  plus möjlighet att spara egna scenarier i webbläsaren.
- **Känslighet** – sliders för alla nyckelantaganden, break-even-graf, ackumulerad
  förmögenhet efter 1/3/5 år och tornado-diagram över vilka antaganden som driver resultatet.
- **Slutsats** – regelbaserad ”AI-insikt” som förklarar resultatet på enkel svenska samt
  jämförelse av uttagsvägar (lön vs utdelning vs behålla i bolaget).
- Export till CSV och PDF (utskrift). All data sparas lokalt i webbläsaren – ingen backend.

## Teknik

React 18 · TypeScript · Tailwind CSS 4 · Recharts · Vite · localStorage

```bash
npm install
npm run dev     # utvecklingsserver på http://localhost:5173
npm run build   # typkontroll + produktionsbygge till dist/
```

Appen är helt statisk och kan gratis-deployas på t.ex. Vercel eller Netlify
(bygg med `npm run build`, servera `dist/`).

## Beräkningsmodellen

Hela motorn ligger i [`src/lib/model.ts`](src/lib/model.ts) och är skriven som rena,
transparenta funktioner med kommenterade steg – lätt att granska och justera.
Fasta satser: bolagsskatt 20,6 %, arbetsgivaravgifter 31,42 %, utdelningsskatt 20 %
inom gränsbeloppet, egenavgifter 28,97 %, moms 25 %. Allt annat är redigerbara antaganden.

## Viktigt

Detta är en simuleringsmodell – inte juridisk rådgivning eller skatterådgivning. Modellen
förenklar bl.a. 3:12-reglerna, jobbskatteavdrag och egenavgifternas exakta beräkning.
Kontrollera med redovisningskonsult eller Skatteverket innan beslut.
