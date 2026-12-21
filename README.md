# Questlog

## Om projektet

Inlämningsuppgift där en React-app för en personlig spelbacklog byggdes. Appen skapar, läser, ändrar och tar bort spel i ett externt API. Spelen kan listas och filtreras på status och varje spel har en egen sida med omslag, plattform, betyg och anteckningar. Webbplatsen är responsiv och sidomenyn blir en hamburgarmeny på mindre skärmar.

**Live-sida:** [https://isabelletherese-questlog.vercel.app/](https://isabelletherese-questlog.vercel.app/)

**Handle i API:t:** `isabelletherese`

## Testning – Inlämningsuppgift 2

**Branch:** `feature/integration`

### Testkommandon

| Kommando             | Beskrivning                                                                     |
| -------------------- | ------------------------------------------------------------------------------- |
| `npm test`           | Kör enhets- och integrationstester med Vitest samt komponenttester med Cypress. |
| `npm run test:watch` | Kör Vitest i watch-läge vid filändringar.                                       |
| `npm run test:e2e`   | Kör E2E-tester med Cypress från inlämningsuppgift 1.                            |
| `npm run cypress`    | Öppnar Cypress interaktiva gränssnitt.                                          |

### Testtabell

| Testfil               | Typ         | Vad testas                                                                                                                                                                                                                            | Vad mockas                                      |
| --------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `filterGames.test.ts` | Enhet       | Filtrering på titel och plattform, skiftlägesokänslig sökning, inga matchningar, tom söksträng samt flera matchande spel.                                                                                                             | Inget                                           |
| `Games.test.tsx`      | Integration | Att spel visas vid lyckad hämtning, att ett felmeddelande visas och spelräknaren döljs vid serverfel (500), samt att ett meddelande visas när spelbiblioteket är tomt.                                                                | API-anrop via `fetch` med `vi.spyOn()`          |
| `GameForm.cy.tsx`     | Komponent   | Inmatning av titel, val av status och betyg, validering av obligatoriska fält och ogiltig URL, felmeddelande vid misslyckad sparning, inaktiverad knapp under sparning samt att formuläret skickas in exakt en gång med korrekt data. | Formulärets `onSubmit`-funktion med `cy.stub()` |
| `StatusFilter.cy.tsx` | Komponent   | Att alla fem filterknappar visas, att All är förvalt, att Playing markeras vid klick och att filtret kan återställas till All.                                                                                                        | Inget                                           |

Totalt 22 tester fördelade på 6 enhetstester, 3 integrationstester och 13 komponenttester.

### Upptäckt och åtgärdad bugg

#### Problembeskrivning

Med hjälp av AI identifierade jag en potentiell bugg i spelräknaren som jag sedan kunde bekräfta genom ett misslyckat integrationstest.

Buggen innebar att spelräknaren visades trots att ett eller båda API-anropen misslyckades. Detta gav användaren missvisande information om antalet spel i biblioteket.

#### Testet som misslyckades

I `Games.test.tsx` utökade jag integrationstestet `should display an error message when the server returns 500` med en kontroll av att spelräknaren inte skulle visas vid serverfel.

```tsx
expect(screen.queryByText('Showing 0 of 0 games')).not.toBeInTheDocument()
```

Testet misslyckades eftersom spelräknaren fortfarande visades tillsammans med felmeddelandet.

#### Orsak

I min `useGames`-hook har `isLoading` startvärdet `true` för att indikera att hämtningen pågår. När hämtningen avslutas sätts `isLoading` till `false` i ett `finally`-block oavsett om API-anropet lyckas eller misslyckas. Detta görs för att laddningsmeddelandet ska försvinna även om ett fel uppstår.

Problemet var att spelräknaren i `Games.tsx` endast kontrollerade om hämtningarna var avslutade genom villkoret `!isLoading && !isLoadingAll`. Det saknades alltså en kontroll av om båda hämtningarna hade lyckats.

Beroende på vilket API-anrop som misslyckades kunde detta ge olika resultat.

- **Båda API-anropen misslyckades.** `games` och `allGames` behöll sina startvärden i form av tomma arrayer. Eftersom spelräknaren baserades på arrayernas längd visades `Showing 0 of 0 games` vilket gav användaren intrycket av att spelbiblioteket var tomt.

- **Hämtningen av samtliga spel misslyckades.** `games` innehöll de hämtade spelen medan `allGames` fortfarande var en tom array. Detta kunde resultera i att spelräknaren visade exempelvis `Showing 3 of 0 games`.

- **Hämtningen av den filtrerade spellistan misslyckades.** `games` förblev en tom array medan `allGames` innehöll samtliga spel i biblioteket. Detta kunde resultera i att spelräknaren visade exempelvis `Showing 0 of 5 games` vilket gav användaren intrycket av att inga spel matchade filtret.

Integrationstestet bekräftade det första scenariot. De övriga två identifierades genom att analysera koden.

#### Åtgärd

Jag skapade en gemensam variabel, `isReady`, som kontrollerar att båda API-anropen är avslutade OCH att inga fel har uppstått.

```tsx
const isReady = !isLoading && !isLoadingAll && !error && !errorAll
```

Jag använde sedan `isReady` för att styra visningen av spelräknaren samt meddelandena för tomt spelbibliotek och tomma sökresultat.

Jag uppdaterade även laddnings- och felmeddelandena för att ta hänsyn till båda API-anropen.

Efter åtgärden passerade det tidigare misslyckade integrationstestet.

### Reflektion

En lärdom jag tar med mig från denna kurs är att mockning är särskilt användbart när jag vill testa situationer som är svåra att framkalla själv. I Questlog kunde jag t.ex. testa hur appen hanterar ett tomt spelbibliotek utan att behöva ta bort alla mina spel. Jag kunde även simulera ett serverfel utan att det faktiskt var något fel på API:t. Även om det inte varit aktuellt för mig i detta projekt har jag också fått med mig kunskapen om att mockning kan göra tester snabbare och minska kostnaderna om man använder ett API som tar betalt per anrop.

Om jag däremot vill kontrollera att ett spel som jag har lagt till faktiskt har sparats skulle jag inte mocka anropet. Med ett mockat anrop hade jag bara kunnat kontrollera hur appen reagerar på en lyckad sparning och risken är då att testet blir grönt trots att spelet aldrig sparades i databasen.

Jag har använt AI som bollplank när jag fastnat och för att få förklaringar till sådant jag haft svårt att förstå. Jag fick även hjälp att identifiera en möjlig bugg i spelräknaren som jag sedan kunde bekräfta genom att utöka ett av mina integrationstester. Det jag tyckte var intressant var att mitt ursprungliga test faktiskt var grönt trots att det fanns en bugg. Jag hade ju kontrollerat att felmeddelandet visades men inte tänkt på att även kontrollera vad som inte skulle visas.

### Testresultat

#### Enhets- och integrationstester (Vitest)

![Enhets- och integrationstester](src/assets/screenshots/vitest_results.png)

#### Komponenttester (Cypress)

![GameForm](src/assets/screenshots/gameform_results.png)

![StatusFilter](src/assets/screenshots/statusfilter_results.png)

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
