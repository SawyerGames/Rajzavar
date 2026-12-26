# Festőműhely · SawyerGames

**V0.1.0 – működő, továbbfejleszthető prototípus**  
A „Festőműhely” ideiglenes munkacím, nem jóváhagyott végleges név.

2–8 játékos, külön telefon, közös virtuális műhely. A játékosok 30 másodpercig rajzolják titkos képrészletüket papírra, majd fényképezik, az alkalmazás az eredeti pozíciókba helyezi és értékeli a lapokat.

## 1. Első teszt saját számítógépen

1. Telepítsd a Node.js 22 vagy újabb verzióját (https://nodejs.org/).
2. Csomagold ki a projektet, nyisd meg a mappát terminálban.
3. Írd be:

   ```bash
   npm start
   ```

4. Nyisd meg a `http://localhost:8080` címet.
5. A kétjátékos teszthez nyiss egy normál és egy privát böngészőablakot. Az egyik hozzon létre műhelyt, a másik a hatjegyű kóddal csatlakozzon. (Két teljesen független böngészőprofil is használható.)

Nincs szükség npm-csomag telepítésére, API-kulcsra, Firebase-fiókra vagy fizetős AI-ra az alapverzióhoz.

**Helyi Wi-Fi próba:** ugyanazon a Wi-Fi-n másik telefonon a számítógép helyi IP-címével és a 8080-as porttal nyitható meg a játék, ha a tűzfal engedi. A böngészőbe épített élő kamera általában HTTPS-t vagy localhostot igényel; az egyszerű kamerás fotóbevitelt külön is meg lehet próbálni. A teljes mobilos teszteléshez használj HTTPS-es hosztolást.

## 2. Feltöltés a GitHubra

A csomag már Git-repozitóriumként használható. A GitHub-tárhely azonban **nem futtat Node.js szervert**: a többjátékos játékhoz külön futtatókörnyezet kell.

1. Hozz létre egy új repót a SawyerGames GitHub-fiókban, például `festomuhely` néven.
2. A ZIP-et csomagold ki. Töltsd fel a **kicsomagolt projekt tartalmát**, ne magát a ZIP-et. A rejtett `.github` mappa és a `.gitignore` is kerüljön a tárolóba.
3. Ha a terminálos Git-feltöltést választod, az üres repó címe alapján:

   ```bash
   git init
   git add .
   git commit -m "Initial Festomuhely PWA v0.1.0"
   git branch -M main
   git remote add origin https://github.com/SAWYERGAMES/festomuhely.git
   git push -u origin main
   ```

   A feltöltéshez a saját GitHub-hitelesítésed szükséges; a címet igazítsd a ténylegesen létrehozott repóhoz.

## 3. Több telefonon való használat: ajánlott telepítés

A projekt Node.js szervere ugyanazon a HTTPS címen szolgálja ki a PWA-t és a játék API-ját; így nincs külön CORS-beállítás és a telepítés is egyszerűbb. Tetszőleges Node-kompatibilis tárhely használható.

Példa: Render (https://render.com/).

- Hozz létre egy Node Web Service-t, és kösd hozzá az előző pontban elkészült GitHub repót.
- Build parancs: `npm install`.
- Start parancs: `npm start`.
- Health check: `/api/health`.
- A projekt tartalmaz opcionális `render.yaml` Blueprint-konfigurációt is.
- Ellenőrizd a szolgáltatónál az aktuális csomagokat, árakat és esetleges alvó állapotot. A szolgáltatást itt nem állítottuk üzembe.

Az elkészült szerver HTTPS-címét nyissa meg minden telefon.

- **Android:** Chrome vagy megfelelő PWA-böngésző → menü → alkalmazás telepítése / hozzáadás a kezdőképernyőhöz.
- **iPhone:** Safari → Megosztás → Főképernyőhöz adás.
- A telefon kamerájához engedélyt kell adni.
- A telepített alkalmazás internetkapcsolatot igényel az online játékhoz. A PWA csak a felület alapfájljait gyorsítótárazza, nem az online szobákat.

Alternatíva: Docker:
```bash
docker build -t festomuhely .
docker run --rm -p 8080:8080 festomuhely
```

## 4. Opcionális: külön GitHub Pages frontend

A legegyszerűbb a 3. pont, de ha ragaszkodsz a korábbi GitHub Pages-módszerhez:

1. Előbb futtasd a szervert egy publikus HTTPS-címen.
2. A backend környezeti változóiban az `ALLOWED_ORIGINS` értéke legyen a GitHub Pages **originje** (például `https://sawyergames.github.io`, projektútvonal nélkül).
3. A repository Actions Variables részében hozd létre a `PWA_API_URL` változót a backend HTTPS-címével (origin).
4. A GitHub Pages forrásaként válaszd a GitHub Actions-t.
5. Indítsd kézzel az „Opcionális GitHub Pages kiadás” workflow-t. A workflow csak a `public/` mappát publikálja; az eredeti rajzok és a szerverfájlok nem kerülnek a Pages weboldalra.
6. Nyisd meg az elkészült Pages címet, és hozz létre próbaszobát.

A különálló Pages konfigurációt nem telepítettük és nem teszteltük élő szolgáltatón.

## 5. A V0.1.0 működése

- 2–8 játékos, szerver által generált hatjegyű kód, megosztható meghívólink.
- Saját név, emoji-avatar, szobavezető, lobby, készenlét.
- A szerver osztja ki a különböző méretarányú, közel azonos területű téglalapokat. A teljes eredeti kép nem jut el a kliensekhez a leleplezés előtt.
- 3 mp közös visszaszámlálás → 30 mp rajzolás → 30 mp fotózás és beolvasás.
- Élő kamera vagy a telefon natív fotóbeviteli vezérlője. A négy papírsarok **kézi** kijelölése, perspektívakorrekció, egyszerű egységesített fehér háttér, előnézet és elfogadás.
- A teljes kijelölt rajzfelület méretezése a csempébe, nem a tinta határa mentén. Nincs vonalillesztés, rajzjavítás vagy generatív képalkotás.
- A szerveren a teljes közös kép PNG-ként áll össze; be nem küldött rész fehér.
- Leleplezés (5 mp), majd az eredeti, pontszám és megrendelői reakció.
- 3 élet, 60 ponttól sikeres megrendelés, 95 ponttól extra élet a 3-as maximumig, az előzetes szabályzat szerinti aranyjutalmak.
- Minden harmadik sikeres rendelés után szintlépés, legfeljebb 5 szint. 30 eredeti, programozott fekete-fehér prototípus-vonalrajz.
- A pontszámhoz közelítő, determinisztikus képhasonlósági algoritmus öt súlyozott összetevővel: felismerhetőség-közelítés, formák, elhelyezés, illeszkedés és részletek.
- Galéria az adott szobában, eredeti/közös kép összehasonlítás, helyi PNG-mentés.
- Explicit kilépés, szobavezető-váltás kilépéskor, visszacsatlakozás ugyanazzal a sessionnel böngészőfrissítés után.
- Egyszeri feltöltés fordulónként; minden szerveroldali állapotváltás ellenőrzött.
- A játék véget ér az életek elfogyásakor vagy ha az aktuális szint még fel nem használt képei elfogytak.

## 6. Amit a következő verziókban kell fejleszteni

- Végleges név, logó, karaktergrafikák, animációk, hangok és gazdagabb rajzkatalógus.
- QR-kód-generálás; az első verzióban kód és meghívólink csatlakozást használ.
- Automatikus papírszél-felismerés, világítás- és árnyékkorrekció, fizikai telefonkamerák tesztelése. A fotóinput egyes eszközökön lehetőséget ad meglévő képek kiválasztására is.
- A pontszám **nem mesterséges intelligencián alapul**. Tényleges rajzokkal kalibrálandó, a 60-as küszöb finomítható. A `src/scoring.js` cserélhető egy szerveroldali AI-modulra.
- A szerver memóriában tartja a szobákat és rajzokat. Újraindításkor minden szoba elveszik. Három órán át inaktív szobák törlődnek; nincs bejelentkezés, tartós mentés vagy nyilvános ranglista.
- Nincs automatikus technikai feltöltési türelmi idő, gépi csalásfelismerés vagy automatikus host-átadás kapcsolatmegszakadáskor. A határidő után a be nem érkezett rajz üresen marad; a folyamatot a többi játékos vagy a szoba gazdája tudja folytatni, illetve új szoba indítható. Tartósan offline játékos a készenléti szakaszban blokkolhatja a játékot.
- A jelenlegi kód prototípus, nem nagy forgalmú üzemi szolgáltatás: egyetlen szerverpéldány használható. Később adatbázis, képtárolás, tartós szobakezelés, forgalomkorlátozás, tesztelés és adatvédelmi feltételek szükségesek.

## 7. Programstruktúra

| Fájl/mappa | Szerep |
| --- | --- |
| `public/index.html`, `style.css`, `app.js` | Reszponzív, magyar nyelvű játékfelület |
| `public/scanner.js` | Kamerás fotózás, sarokkijelölés, perspektívakorrekció |
| `public/manifest.webmanifest`, `sw.js` | PWA és kezdőképernyős telepítés |
| `src/server.js` | HTTP API, hitelesített szoba-műveletek, fájlkiszolgálás |
| `src/game.js` | Játékállapot, fordulók, szabályok és jutalmak |
| `src/images.js` | Képfelosztás, összeillesztés, PNG-mentés |
| `src/scoring.js` | Kísérleti pontozási algoritmus |
| `data/` | Eredeti 480 × 480 képek, szerveroldali katalógus |
| `tools/make_art.py` | Eredeti tesztgrafikák és alkalmazásikon újragenerálása (Pillow) |
| `test/` | Automatikus tesztek |
| `.github/workflows/` | Tesztek futtatása és opcionális Pages-kiadás |

Új képek: a katalógus jelenleg nyers szürkeárnyalatos, 480 × 480 pixeles képeket olvas (230 400 bájt/kép). A `data/catalog.json` fájlban szerepel az azonosító, cím és nehézség. A végleges illusztrációknál később külön importáló eszközt készíthetünk.

## 8. Ellenőrzés

```bash
npm run check
npm test
```

A tesztek ellenőrzik a 2–8 fős felosztás teljes lefedettségét, az eredeti képpontok változatlan újraösszeillesztését, az azonos és üres képek pontozását, a perspektívakorrekciót, valamint a tényleges HTTP API-n át a külön játékosazonosítókat, a szinkronizált fordulót, a beküldést, a leleplezést, az életeket és a továbblépést. A tényleges kamerás/telepítési próba külön iPhone és Android eszközön még hátravan.

© SawyerGames – prototípus. Végleges licenc nincs meghatározva.
