# Questlog

## Om projektet

Inlämningsuppgift där en React-app för en personlig spelbacklog byggdes. Appen skapar, läser, ändrar och tar bort spel i ett externt API. Spelen kan listas och filtreras på status och varje spel har en egen sida med omslag, plattform, betyg och anteckningar. Webbplatsen är responsiv och sidomenyn blir en hamburgarmeny på mindre skärmar.

**Live-sida:** [https://isabelletherese-questlog.vercel.app/](https://isabelletherese-questlog.vercel.app/)

**Handle i API:t:** `isabelletherese`

---

## 🧪 Testning – Inlämningsuppgift 1

Projektet har vidareutvecklats inom kursen Testning med fokus på automatiserade E2E-tester i Cypress.

### Testkommandon

Starta utvecklingsservern med `npm run dev` och låt den vara igång på `http://localhost:5173`. Kör sedan något av följande kommandon i en annan terminal.

| Kommando           | Beskrivning                                                              |
| ------------------ | ------------------------------------------------------------------------ |
| `npm run test:e2e` | Kör alla E2E-tester och visar resultatet i terminalen.                   |
| `npm run cypress`  | Öppnar Cypress där du kan välja E2E Testing och köra en testfil i taget. |

Testerna använder det riktiga API:t. Flera tester förutsätter att biblioteket innehåller fem spel, däribland Zelda. Testerna för spelhantering skapar och raderar spel.

### Testtabell

| Testfil                                  | Användarflöde | Vad testas                                                                                       | Antal |
| ---------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------ | ----: |
| [search.cy.ts](cypress/e2e/search.cy.ts) | Sökning       | Sökning på titel och plattform, sökningar utan träffar och sökord med avslutande mellanslag.     |     4 |
| [filter.cy.ts](cypress/e2e/filter.cy.ts) | Filtrering    | Filtrering på status, återställning med All och att valt filter finns kvar efter omladdning.     |     3 |
| [games.cy.ts](cypress/e2e/games.cy.ts)   | Spelhantering | Skapa, redigera och radera spel samt försöka lägga till ett spel utan titel (negativt testfall). |     4 |

Totalt 11 E2E-tester fördelade på tre användarflöden.

### Upptäckt och åtgärdad bugg

#### Problembeskrivning

En sökning på `Zelda` gav en träff. Om användaren råkade lägga till ett mellanslag efter titeln försvann spelet från sökresultatet.

#### Testet som misslyckades

I `search.cy.ts` kontrollerade jag först att Zelda fanns i listan. Sedan sökte jag på titeln med ett extra mellanslag på slutet.

```ts
cy.contains('h2', 'Zelda').should('be.visible')

cy.get('[aria-label="Search games or console"]').type('Zelda ')

cy.get('ul li').should('have.length', 1)
cy.contains('h2', 'Zelda').should('be.visible')
```

Testet misslyckades eftersom listan innehöll noll spel när testet förväntade sig ett.

#### Orsak

I `Games.tsx` omvandlades söktexten till små bokstäver med `toLowerCase()`. Mellanslaget fanns kvar och blev därför en del av texten som `includes()` letade efter.

#### Åtgärd

Jag använde `trim()` för att ta bort mellanslag i början och slutet av söktexten. Samma söktext används sedan för både titel och plattform.

```ts
const normalizedSearch = search.trim().toLowerCase()
const visibleGames = games.filter((game) => {
  const matchesSearch =
    game.title.toLowerCase().includes(normalizedSearch) ||
    game.platform.toLowerCase().includes(normalizedSearch)
  return matchesSearch
})
```

### Reflektion

#### Val av testverktyg

Jag valde Cypress eftersom det fanns demovideor i kursen som jag kunde följa och lära mig av vilket gjorde det enklare för mig att komma igång med E2E-testningen. Något jag uppskattar med Cypress är att jag visuellt kan följa varje steg i ett test och se hur applikationen reagerar. Det underlättar även felsökningen eftersom jag kan gå tillbaka och se vad som hände när ett test misslyckades.

#### Kvalitetssäkring

- **Prettier** använder jag för att få en konsekvent kodstil genom hela projektet. Eftersom jag använder det som ett tillägg i VS Code kan jag fokusera på att skriva kod utan att behöva lägga tid på formatering, samtidigt som koden blir mer lättläst.

- **ESLint** använder jag för att få löpande återkoppling på min kod under utvecklingen och uppmärksammas på potentiella problem, exempelvis oanvända variabler eller saknade beroenden i `useEffect`. Jag brukar även köra `npm run lint` som en avslutande kontroll av hela projektet.

#### Användning av AI

Under arbetet har jag använt ChatGPT och Codex som stöd, framför allt när jag fastnat eller behövt få något förklarat mer ingående. Jag har främst efterfrågat guidning istället för färdiga lösningar för att själv få resonera mig fram till hur jag ska lösa problemen. Vid vissa tillfällen har jag även fått kodförslag som jag kunnat resonera kring och få förklarade för mig, för att sedan kunna skriva min egen kod och förstå varför den fungerar.

För mig är det viktigt när jag använder AI som hjälp att förstå varför jag ska göra på ett visst sätt. Jag ifrågasätter mycket och vill ha förklaringar till sådant jag inte förstår. Jag upplever ibland att AI komplicerar saker mer än nödvändigt, vilket visade sig i ett av testerna jag skrev.

Det var ett test där jag skulle hämta ett spels ID från URL:en för att kunna radera testdatan efter varje test. AI föreslog att jag skulle använda `split()` för att dela upp sökvägen och sedan plocka ut spelets ID. Jag ifrågasatte om det verkligen var nödvändigt att dela upp strängen när jag redan visste vilken del av sökvägen jag ville ta bort. Jag valde därför att använda `replace()` istället, vilket jag tyckte gjorde koden enklare och mer lättläst.

Jag upplever däremot att AI är särskilt användbart för att få nya perspektiv och upptäcka potentiella problem som jag själv inte tänkt på.

Ett exempel är när jag tog hjälp av AI för att identifiera en möjlig bugg i sökfunktionen. Jag fick då förslaget att testa vad som händer om användaren råkar skriva mellanslag före eller efter en speltitel. Genom att skriva ett E2E-test kunde jag bekräfta att sökningen inte fungerade som förväntat. Efter att ha resonerat kring problemet kom jag själv fram till att `trim()` skulle kunna lösa det.

Det jag framför allt tar med mig är vikten av att kritiskt granska de förslag jag får eftersom det ofta finns flera sätt att lösa samma problem. För mig handlar det också om att själv kunna motivera mina val och säkerställa att testerna faktiskt kontrollerar det beteende jag vill testa.

### Testresultat

#### E2E-tester (Cypress)

![Testresultat för E2E-tester i Cypress](src/assets/screenshots/e2e_results.png)

---

## Teknik

**💻 Utveckling**

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB) ![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white) ![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)

**🛠️ Verktyg**

![Visual Studio Code](https://img.shields.io/badge/Visual%20Studio%20Code-0078d7.svg?style=for-the-badge&logo=visual-studio-code&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3.svg?style=for-the-badge&logo=ESLint&logoColor=white)

**🚀 Versionshantering & driftsättning**

![Git](https://img.shields.io/badge/git-%23F05033.svg?style=for-the-badge&logo=git&logoColor=white) ![GitHub](https://img.shields.io/badge/github-%23121011.svg?style=for-the-badge&logo=github&logoColor=white) ![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

## Funktioner

- Lista alla spel och filtrera på status (All, Want to play, Playing, Completed, Dropped)
- Det valda filtret sparas i `localStorage` och finns kvar efter en omladdning
- Spelen kan sökas på titel eller plattform och en räknare visar hur många spel som matchar av alla spel i biblioteket
- Egen sida per spel (`/games/:id`) med omslag, plattform, status, betyg och anteckningar
- Formulär för nytt spel där obligatoriska fält är markerade
- Redigering av alla fält i en modal som återanvänder samma formulär som "nytt spel"
- Borttagning av spel med en bekräftelse innan spelet tas bort
- Laddningsindikatorer och felmeddelanden när något går fel, samt en 404-sida
- Responsiv layout där sidomenyn blir en hamburgarmeny som låser sidans scroll när den är öppen

## Skärmdumpar

**Desktop**
<img src="src/assets/screenshots/questlog_games_desktop.webp">
<img src="src/assets/screenshots/questlog_gamedetails_desktop.webp">
<img src="src/assets/screenshots/questlog_editgame_desktop.webp">
<img src="src/assets/screenshots/questlog_newgame_desktop.webp">

**Tablet**
<img src="src/assets/screenshots/questlog_games_tablet.webp">
<img src="src/assets/screenshots/questlog_menu_tablet.webp">
<img src="src/assets/screenshots/questlog_gamedetails_tablet.webp">
<img src="src/assets/screenshots/questlog_editgame_tablet.webp">
<img src="src/assets/screenshots/questlog_newgame_tablet.webp">

**Mobil**
<img src="src/assets/screenshots/questlog_games_mobile.webp">
<img src="src/assets/screenshots/questlog_menu_mobile.webp">
<img src="src/assets/screenshots/questlog_gamedetails_mobile.webp">
<img src="src/assets/screenshots/questlog_editgame_mobile.webp">
<img src="src/assets/screenshots/questlog_newgame_mobile.webp">

## Tillgänglighet

Lighthouse-analysen gjordes på den publicerade sidan och gav 100 i tillgänglighet.

**Desktop**
<img src="src/assets/screenshots/lighthouse_desktop.png">

**Mobil**
<img src="src/assets/screenshots/lighthouse_mobile.png">

## API

Appen använder [Questlog API](https://questlog-api.vercel.app/docs). API:t har ingen inloggning, utan spelen sparas under ett valfritt handle. Basadressen, med handle, ligger i `src/config.ts`.

| Metod  | API-adress   | Gör                             | Används i appen             |
| ------ | ------------ | ------------------------------- | --------------------------- |
| GET    | `/games`     | Lista spel, valfritt `?status=` | Startsidan, filtret         |
| GET    | `/games/:id` | Hämta ett spel                  | Specifik spelsida           |
| POST   | `/games`     | Skapa ett spel                  | Formuläret "nytt spel"      |
| PATCH  | `/games/:id` | Ändra ett spel                  | Redigeringsmodalen          |
| DELETE | `/games/:id` | Ta bort ett spel                | Delete-knappen på spelsidan |

## Hooks

All fetch-logik ligger i egna hooks i `src/hooks/`. Komponenterna anropar hooksen och visar resultatet.

Jag följde den föreslagna uppdelningen av custom hooks: `useGames(status)`, `useGame(id)` och `useSaveGame()`.

- **`useGames(status)`** hämtar listan med alla spel, filtrerad på status om en status skickas in. Den returnerar `games`, `isLoading` och `error`. Varje gång filtret ändras hämtas listan på nytt automatiskt.
- **`useGame(id)`** hämtar ett enskilt spel. Den returnerar också `setGame`, så att sidan kan visa det uppdaterade spelet direkt efter en redigering utan en ny hämtning.
- **`useSaveGame()`** innehåller `addGame`, `updateGame` och `deleteGame` (POST, PATCH och DELETE). Den hämtar ingenting när sidan laddas, utan gör något först när en av funktionerna anropas. Den returnerar även `isSaving` och `error`.
- **`useLocalStorage(key, initialValue)`** fungerar som `useState` men hämtar startvärdet från `localStorage` och sparar varje ändring dit. Den används för att komma ihåg det valda statusfiltret.

### Varför jag byggt det så

Jag valde att samla fetch-logiken i egna hooks så att komponenterna kunde fokusera på det som visas och hantera UI medan hooks fick sköta logiken. Jag tycker att det i slutändan gjorde koden lättare att läsa och förstå samt enklare att ändra utan att behöva leta på flera ställen.

Det har dock varit både lärorikt och mycket frustrerande att arbeta med komponenter och custom hooks tillsammans. Det som varit klurigast är att avgöra hur en hook ska utformas och vad den behöver returnera för att fungera i komponenterna. Under arbetet har jag fått en bättre förståelse för hur hooks kan användas för att strukturera och återanvända kod men jag tycker fortfarande att det är svårt att veta vilken information och vilka funktioner som behöver skickas tillbaka.

## Köra projektet lokalt

För att köra projektet lokalt behöver du ha Node.js och npm installerat.

### 1. Klona repot

```bash
git clone https://github.com/isabelletherese/questlog.git
cd questlog
```

### 2. Installera beroenden

```bash
npm install
```

### 3. Starta utvecklingsservern

```bash
npm run dev
```

Öppna adressen som visas i terminalen i din webbläsare. Som standard är det `http://localhost:5173`.

### Tillgängliga script

| Kommando          | Beskrivning                                                        |
| ----------------- | ------------------------------------------------------------------ |
| `npm run dev`     | Startar utvecklingsservern.                                        |
| `npm run build`   | Kontrollerar TypeScript-koden och bygger projektet för produktion. |
| `npm run preview` | Förhandsvisar produktionsbygget lokalt.                            |
| `npm run lint`    | Kontrollerar koden med ESLint.                                     |

## Projektstruktur

```
src/
├── components/   # Sidebar, GameCard, StatusFilter, GameForm, EditGame
├── hooks/        # useGames.ts (useGames, useGame, useSaveGame), useLocalStorage.ts
├── pages/        # Root, Games, GameDetails, NewGame, NotFound
├── types/        # game.ts (Game, GameInput), status.ts (Status, statusLabels)
├── assets/       # bakgrundsbild och skärmdumpar
├── config.ts     # API-adress med handle
└── index.css     # Tailwind-tema, färger och typsnitt
```
