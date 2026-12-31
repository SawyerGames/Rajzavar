# Crazy Painter – 2.4.0

A SawyerGames kooperatív, papíron rajzolós társasjátéka. Ez a kiadás 2–4 telefonos játékosnak készült, a beküldött grafikai és zenei készlettel. Magyar és angol felület. Androidon és iPhone-on böngészőből használható, PWA-ként a kezdőképernyőhöz is adható. Internetkapcsolat szükséges.

## 2.4-es frissítőcsomag – a meglévő 2.3-ra

A ZIP csak az új és módosított fájlokat tartalmazza. A játék korábbi, már feltöltött `data/` teljes képkészletei és a változatlan grafikai, zenei elemek **maradjanak a repositoryban**. Ezeket nem kell újra feltölteni.

Újdonságok a 2.4-ben:
- A már sikeresen megnyitott/telepített játék azonnal a helyben tárolt, Crazy Painter-stílusú műtermi betöltőképernyőt jeleníti meg, miközben a Render felébred. A program a valódi JSON állapotválaszt várja, nem a Render köztes HTML-oldalát. Szobanyitás és csatlakozás előtt is ellenőrzi a szerver készenlétét.
- A legelső közvetlen Render-látogatás esetén még nincs helyben tárolt játék, és a Render saját indítóoldalát az alkalmazás nem tudja felülírni. Erre külön, opcionális, GitHub Pagesen futtatható indítóoldal készült a `docs/` mappában, amely előbb a játék arculatában várakozik, és csak működő szerverre irányít át.
- A rajzolási és festési idő kizárólag a létrehozott csapat hostjának szobabeállításaiban választható. Más résztvevők a saját nevüket, nyelvüket és hangbeállításaikat továbbra is módosíthatják; a szerver a vendég időmódosítását figyelmen kívül hagyja.
- A kezdőoldal alján kisméretű SawyerGames, A game by Zsolnai Tamás és aktuális verziószám felirat látható.
- Minden 2.3-as funkció megmaradt.

### Frissítés a már meglévő Render alkalmazásra

A meglévő GitHub repository: https://github.com/SawyerGames/Rajzavar

1. A ZIP-et bontsd ki. **Ne a ZIP-et töltsd fel!** A kibontott mappában találod a program fájljait.
2. Nyisd meg a repositoryt, válaszd ki a `main` ágat. A repository gyökérkönyvtárába töltsd fel az új csomag **tartalmát**, az almappákkal együtt. Cseréld a meglévő, azonos nevű fájlokat. A `package.json`, `server.js`, `Dockerfile`, `public/`, `src/` és `data/` ugyanazon a gyökérszinten legyenek. A régi változatot érdemes külön ágban vagy mentésként megőrizni.
3. Ellenőrizd a fájlokat, majd készíts commitot a `main` ágra. A készülő fájlok egyenként 25 MB alattiak.
4. Nyisd meg a Render dashboardot (https://dashboard.render.com/), majd válaszd a meglévő **Rajzavar** webszolgáltatást. Ha az automatikus deploy be van kapcsolva, az új commit települ. Ha nincs, válaszd a **Manual Deploy → Deploy latest commit** lehetőséget. A szolgáltatásnak Docker runtime-mal a mellékelt Dockerfile-t kell használnia (Dockerfile Path: `./Dockerfile`, Root Directory üres). A `render.yaml` csak új Blueprint telepítéséhez szükséges; a meglévő szolgáltatást nem kell megszüntetni.
5. A sikeres telepítés után ugyanaz a cím marad: **https://rajzavar.onrender.com/**. A szerver verziója ellenőrizhető a https://rajzavar.onrender.com/healthz címen, ahol `version: "2.4.0"` jelenik meg.
6. Ha a régi felület marad, frissítsd az oldalt, amikor a Render már működik, és várd meg a 2.4.0 verzió megjelenését. Ne töröld a böngészőadatokat: azokban van a képválasztási memória és a betöltőképernyő is.

**Ne hozz létre új Render szolgáltatást, ha meg szeretnéd tartani a meglévő URL-t.**

### Opcionális: saját indítóoldal az első megnyitáskor is

A Render ingyenes szolgáltatása hosszabb inaktivitás után leáll, ezért közvetlenül a Render címére érkezve először a szolgáltató mutathat várakozóoldalt. A telepített játék saját gyorsítótárazott képernyője ezt a következő megnyitásoknál kiváltja. Az első megnyitás teljesen saját arculatához egyszer kell a statikus GitHub Pages indítót bekapcsolni:

1. Töltsd fel a csomag teljes `docs/` mappáját is, a gyökérbe.
2. A GitHub repositoryban nyisd meg a **Settings → Pages** menüt.
3. **Source: Deploy from a branch**, ág: **main**, mappa: **/docs**, majd **Save**.
4. Várd meg a Pages közzétételét. A Pages felületén megjelenő nyilvános cím várhatóan `https://sawyergames.github.io/Rajzavar/`. Ezt oszd meg az első alkalommal érkező játékosokkal. Az indítóoldal csak a Render nyilvános állapotát ellenőrzi, és utána automatikusan megnyitja a szokásos játékcímet. Sem játékosadatot, sem szobakódot nem küld a Pages oldal.
5. A játék továbbra is a Render címén fut. A Pages csak indítóoldal, nem második játékpéldány. Ha a Pages nem érhető el a repository beállításai miatt, a Render cím és a már telepített játék továbbra is használható.

A frissítés után legalább egyszer nyisd meg a játékot, amikor a Render már működik, hogy a 2.4-es helyi alkalmazásváz letöltődjön. A helyi böngészőadatok és gyorsítótár törlése esetén ismét szükséges ez az első sikeres megnyitás. A betöltőképernyő nem gyorsítja fel a Render ébredését, és nem tartja folyamatosan ébren: csak a játék megnyitásáig próbálkozik.

### Node.js beállítás (ha a szolgáltatás nem Docker runtime-mal fut)

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/healthz`
- Port: a Render által adott `PORT` környezeti változó automatikusan használatba kerül.

## Helyi teszt

Node.js 20+ szükséges.

```bash
npm install
npm test
npm start
```

Helyileg a játék címe: http://localhost:10000/. A webkamera/fotózás HTTPS oldalon (például Renderen) vagy localhoston támogatott. A szerver nem használ költséges külső AI- vagy adatbázis-szolgáltatást.

## Játékmenet

- Beállítások: festőnév, magyar/angol nyelv, 30/60/90/120/150/180 másodperc rajzolás és festés, 0–100% zene- és hangeffekthangerő. A rajzolási és festési időt csak a csapatvezető állíthatja a létrehozott szoba beállításaiban; az egész csapatra érvényes.
- A csapatvezető a lapozható katalógusban kiválasztja a létszámot, majd megosztja a 4 jegyű kódot. Csak ő tudja elindítani a játékot, és csak teljes csapattal.
- A megrendelő röviden köszönti a csapatot, majd mindig az adott szint előtt ismerteti a feladatot. Minden szint előtt mindenki készenlétet jelez; közös visszaszámlálás indul.
- 1. szint: mindenki azonos véletlen képet rajzol önállóan.
- 2. szint: a program egy véletlen portrét közel azonos területű, részletgazdagság alapján kiválasztott téglalapokra oszt. Mind a 30 portré sorra kerül, minden képhez a legkiegyensúlyozottabb felosztást választja a játék; a sorrend véletlenszerű. A megrajzolt részleteket a papír háttere nélkül, aránytartó méretezéssel illeszti össze.
- 3. szint: a megadott, létszámfüggő jelenetek egyikét választja, a játékosok a saját szereplőjük kivágott mintáját látják. Rajzaik a megadott .1 háttérre kerülnek, a szereplők eredeti helyére.
- Az idő lejártával a minta eltűnik. Mindenki lefotózza a fehér papírra készült rajzot. A beolvasón a négy sarokkal jelöljétek ki a rajzterületet; az előnézet alapján jóváhagyható a feltöltés. A négy pont csak kivágást jelöl; nincs perspektívakorrekció, a rajz mindkét tengelyen azonos arányban kerül a képhelyre. A papírfehérítés opcionális, alapból kikapcsolt. A 3. szinten az eredeti vonalakat változatlanul hagyjuk, a teljes lapon lehet festeni. A szerver a kész festményt a végén körülvágja, a körvonalon belüli festetlen részeket fehér, átlátszatlan papírral tölti ki. Nyitott vagy rosszul megvilágított rajzoknál a határ közelítő lehet.
- Ha minden rajz megérkezett, 10 másodperces értékelési képernyők jelennek meg. A 2. szinten a közös mű és az egyéni részletek kapnak pontot. A 3. szinten először minden nyers rajz 10 másodperces külön értékelést kap, majd indul a festés. Utána a közös festményt és az egyéni festett részleteket is értékeli a megrendelő. A 3. szint közös pontozása a lerajzolt előtérelemekre összpontosít, nem a változatlan háttérre.
- A pontszámokhoz az előírt megrendelő-grafika társul: 1–30 dühös, 31–60 elégedetlen, 61–80 gondolkodó, 81–100 elégedett.
- Az utolsó képernyőn az egyéni három szint összege adja a rangsort (maximum 300); a harmadik szint értéke a két külön pont kerekített átlaga. A győztes (holtversenyben minden első helyezett) hat másodperces gratulációt, konfettit és tűzijátékot lát a saját telefonján. A galériában az egyéni és közös alkotások menthetők PNG-ként.

## Technikai tudnivalók

- Pontozás: automatikus vizuális hasonlósági prototípus, amely a fő körvonalakat, vonalakat, eloszlást és sűrűséget hasonlítja össze. Nem generatív AI és nem emberi művészeti értékelés. A valódi papírrajzokon kapott értékeket játékteszt közben érdemes finomhangolni.
- A szobák a szerver memóriájában vannak, nincs állandó adatbázis. Szerverújraindítás/deploy esetén a futó játék nem folytatható; a nem használt szobákat a szerver idővel törli. A Render ingyenes szolgáltatás első indítása várakozással járhat.
- A beküldött logó és ikon grafikáján a „Crazy Painters” felirat szerepel; az alkalmazás neve a manifestben és a HTML-ben „Crazy Painter”. Az eredeti képi arculatot változtatás nélkül használtuk fel.
- A fényképfeltöltés és automatikus pontozás helyi tesztje után javasolt egy teljes, valós 2–4 telefonos próba, különösen iPhone és Android készüléken, valamint különböző megvilágítású papírlapokkal.

## Fájlok

- `server.js` – Node.js HTTP-kiszolgáló, API, statikus fájlok.
- `src/game.js` – szobák, játékfázisok, időzítés, értékelés, rangsor.
- `src/images.js` – képfelosztás, kompozitálás, pontozás, PNG előállítás.
- `src/portrait.js` – a 2. szint papírháttér-eltávolítása, arányos igazítás és összerakás.
- `src/paint.js` – szerveroldali körülvágás, fehér belső kitöltés és festékréteg kompozitálása.
- `public/painting.js` – a telefonon használható védett ecsetfelület; `public/sounds.js` – gomb- és lapozási effekt.
- `public/` – PWA, felület, aránytartó kivágó, assetek.
- `data/` – a játék belső képkészletei; nem nyilvános szerverútvonal.
- `public/boot.js`, `public/boot.css`, `public/sw.js` – a saját betöltőképernyő, szerver-készenlét, verziózott alkalmazásváz.
- `docs/` – opcionális, a Rendertől független GitHub Pages indító.
- `tests/game.test.js`, `tests/dialogue.test.js`, `tests/boot.test.js` – automatizált játékmenet-, képfeldolgozás-, betöltési- és felülettartalom-tesztek.

Az eredeti grafikai elemek és zene a felhasználó által átadott Játék.zip csomagból származnak.
