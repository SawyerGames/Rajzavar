# Crazy Painter – 2.2.0

A SawyerGames kooperatív, papíron rajzolós társasjátéka. Ez a kiadás 2–4 telefonos játékosnak készült, a beküldött grafikai és zenei készlettel. Magyar és angol felület. Androidon és iPhone-on böngészőből használható, PWA-ként a kezdőképernyőhöz is adható. Internetkapcsolat szükséges.

## 2.2-es frissítőcsomag – a meglévő 2.1-re

A ZIP csak a módosított fájlokat tartalmazza. A játék korábbi, már feltöltött `data/` teljes képkészletei és a változatlan grafikai, zenei elemek **maradjanak a repositoryban**. Ezeket nem kell újra feltölteni.

Újdonságok a 2.2-ben:
- Négy pontos aránytartó kivágás, perspektivikus torzítás nélkül.
- Az eredeti rajz vonalvastagsága megmarad. Szabad ecsetelés a teljes festőfelületen.
- A 3. szint nyers rajzait és megfestett alkotásait külön értékeljük; a végső pont az alak- és színegyezést is figyelembe veszi.
- A kész festmény körvonalán belüli festetlen részek fehérek és átlátszatlanok, a külső papír le van vágva.
- Csak az első helyezett(ek) telefonján jelenik meg a hat másodperces győzelmi tűzijáték, konfetti és gratuláció.
- A 2.1-es arculat, hangok, csapatkód és időbeállítások megmaradtak.

### Frissítés a már meglévő Render alkalmazásra

A meglévő GitHub repository: https://github.com/SawyerGames/Rajzavar

1. A ZIP-et bontsd ki. **Ne a ZIP-et töltsd fel!** A kibontott mappában találod a program fájljait.
2. Nyisd meg a repositoryt, válaszd ki a `main` ágat. A repository gyökérkönyvtárába töltsd fel az új csomag **tartalmát**, az almappákkal együtt. Cseréld a meglévő, azonos nevű fájlokat. A `package.json`, `server.js`, `Dockerfile`, `public/`, `src/` és `data/` ugyanazon a gyökérszinten legyenek. A régi változatot érdemes külön ágban vagy mentésként megőrizni.
3. Ellenőrizd a fájlokat, majd készíts commitot a `main` ágra. A készülő fájlok egyenként 25 MB alattiak.
4. Nyisd meg a Render dashboardot (https://dashboard.render.com/), majd válaszd a meglévő **Rajzavar** webszolgáltatást. Ha az automatikus deploy be van kapcsolva, az új commit települ. Ha nincs, válaszd a **Manual Deploy → Deploy latest commit** lehetőséget. A szolgáltatásnak Docker runtime-mal a mellékelt Dockerfile-t kell használnia (Dockerfile Path: `./Dockerfile`, Root Directory üres). A `render.yaml` csak új Blueprint telepítéséhez szükséges; a meglévő szolgáltatást nem kell megszüntetni.
5. A sikeres telepítés után ugyanaz a cím marad: **https://rajzavar.onrender.com/**. A szerver verziója ellenőrizhető a https://rajzavar.onrender.com/healthz címen, ahol `version: "2.2.0"` jelenik meg.
6. Ha a régi felület marad, frissítsd az oldalt. Ha korábban a telefon kezdőképernyőjére telepítetted, távolítsd el a régi parancsikont, nyisd meg a címet a böngészőből, majd add hozzá ismét a kezdőképernyőhöz. Az Android/iOS esetenként gyorsítótárazza az alkalmazás nevét vagy ikonját.

**Ne hozz létre új Render szolgáltatást, ha meg szeretnéd tartani a meglévő URL-t.**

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

- Beállítások: festőnév, magyar/angol nyelv, 30/60/90/120/150/180 másodperc rajzolás és festés, 0–100% zene- és hangeffekthangerő. A csapatvezető rajzolási ideje érvényes az egész csapatra.
- A csapatvezető a lapozható katalógusban kiválasztja a létszámot, majd megosztja a 4 jegyű kódot. Csak ő tudja elindítani a játékot, és csak teljes csapattal.
- A megrendelő bemutatja a három szintet. Minden szint előtt mindenki készenlétet jelez; közös visszaszámlálás indul.
- 1. szint: mindenki azonos véletlen képet rajzol önállóan.
- 2. szint: a program egy véletlen portrét közel azonos területű, részletgazdagság alapján kiválasztott téglalapokra oszt. A választás a kiegyensúlyozottabb képek és felosztások közül történik; a sorrend véletlenszerű.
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
- `src/paint.js` – szerveroldali körülvágás, fehér belső kitöltés és festékréteg kompozitálása.
- `public/painting.js` – a telefonon használható védett ecsetfelület; `public/sounds.js` – gomb- és lapozási effekt.
- `public/` – PWA, felület, aránytartó kivágó, assetek.
- `data/` – a játék belső képkészletei; nem nyilvános szerverútvonal.
- `tests/game.test.js` – automatikus szerveroldali regressziós tesztek.

Az eredeti grafikai elemek és zene a felhasználó által átadott Játék.zip csomagból származnak.
