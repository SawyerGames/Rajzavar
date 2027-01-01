# Crazy Painter v2.6.0

**SawyerGames · A game by Zsolnai Tamás**

Közös rajzjáték 2–4 festőnek. Mindenki saját telefonról csatlakozik. Készítsetek elő fehér papírt, ceruzát és megfelelő fényt a fotózáshoz. A felület magyarul és angolul használható.

## Kis méretű GitHub-kiadás

Az alábbi két csomag közül egyet válassz. Ha bizonytalan vagy a korábbi verzióban, válaszd a Teljes csomagot. Ha a 2.5.0 már hiánytalanul a tárolóban van, a Frissites csomag elegendő. Mindkét csomag a 2.6.0-s játékot adja.

A tömörített képkatalógus megőrzi az összes feladványt és képméretet. A JPEG-tömörítés miatt a színek, az apró képrészletek és egyes pontszámok kis mértékben eltérhetnek. A fehér háttérhez külön veszteségmentes maszk tartozik. A szerver a régi képkatalógusokat is olvassa. A beépített dekóder a src/vendor/jpeg-js mappában van a licencekkel együtt. A játékban szóló zene változatlan. A korábbi, használaton kívüli music.mp3 nincs a csomagban. A játékosok beküldött rajzainak feldolgozása változatlan maradt.

- A **Teljes** ZIP önálló projekt. Tartalmazza a játékszervert, a telefonos alkalmazást, a teljes képkészletet, a zenét, az ikonokat, a telepítési fájlokat és a teszteket.
- A **Frissites** ZIP a 2.5.0-s projektre másolható. A már meglévő képeket, háttérzenét és a korábbi adatkészleteket hagyd a helyükön. A teljes csomag tartalmazza a frissítést is.

A játékhoz futó szerver szükséges. A `public/index.html` közvetlen megnyitása önmagában nem indít szervert.

## Gyors próba számítógépen

1. Bontsd ki a teljes csomagot egy mappába. Ha még nincs Node.js a gépen, a [Node.js oldaláról](https://nodejs.org/) telepíts legalább 20-as verziót. A mellékelt Dockerfile a 22-es verziót használja.
2. Windows alatt kattints duplán az `INDITAS.cmd` fájlra. Ezt követően hagyd nyitva a terminált a próba végéig. Más rendszeren ugyanebben a mappában futtasd a `node src/local.js` parancsot.
3. A terminálban kiírt helyi címet nyisd meg két külön böngészőlapon. Az egyik lapon hozz létre kétfős csapatot, a másik lapon csatlakozz a négyjegyű kóddal, egy másik néven. Ha az első név megjelenik, a fogaskerékkel írd át. Új lapot nyiss, a futó játék lapjának megkettőzése átviheti a meglévő munkamenetet.
4. Próba közben a **Kép kiválasztása** gombbal helyi fotót is használhatsz. A leállításhoz nyomj Ctrl+C-t a terminálban.

A gyors próba csak az adott gépen érhető el. A telefonos csatlakozáshoz használd az alábbi webes telepítést.

## Frissítés a GitHubon és a Renderen

1. Bontsd ki az egyik ZIP-et. A meglévő 2.5.0-s projekthez elég a kisebb frissítés. Ha másik verzióról indulsz, használd a teljes csomagot.
2. Nyisd meg a [SawyerGames/Rajzavar tárolót](https://github.com/SawyerGames/Rajzavar), a `main` ágon az **Add file → Upload files** menüpontot.
3. A kibontott mappa **tartalmát** húzd be egyszerre, az almappákkal együtt. A feltöltést a tároló legfelső szintjén kezdd. Ha a meglévő tárolót frissíted, tartsd meg a többi fájlt. A `server.js`, `package.json`, `Dockerfile`, `data/`, `public/` és `src/` a projekt gyökerébe tartozik. Kerüld a külső csomagmappa vagy a ZIP feltöltését. Ellenőrizd, hogy a `src/vendor/jpeg-js/decoder.js`, a `data/museum.json` és a `public/assets/medals-v26.webp` is a megfelelő útvonalon van.
4. A **Commit changes** gombbal mentsd a módosítást. Ha a Render automatikus telepítése aktív, várd meg, amíg az új kiadás él. Kézi indításhoz a [Render irányítópultján](https://dashboard.render.com/) a már meglévő Rajzavar szolgáltatáson válaszd a **Manual Deploy → Deploy latest commit** műveletet.
5. Ellenőrizd a [szerver verzióját](https://rajzavar.onrender.com/healthz). Az új kiadásban a `version` értéke `2.6.0`. Nyisd meg a [játékot](https://rajzavar.onrender.com/), majd ellenőrizd a főképernyő alján a verziószámot is. A korábban telepített alkalmazást elég bezárni, majd internetkapcsolattal újra megnyitni.
6. Androidon a Chrome menüjében keresd a telepítést vagy a kezdőképernyőhöz adást. iPhone-on a Safariban a Megosztás menüből válaszd a kezdőképernyőhöz adást. A többjátékos menethez aktív internetkapcsolat kell.

A Render szolgáltatás maradhat Docker környezetben, üres gyökérkönyvtár-beállítással és `./Dockerfile` elérési úttal. Node környezetben a build parancs `npm ci`, az indítóparancs `npm start`. A kiszolgáló a `PORT` környezeti változót használja, ennek hiányában az 10000-es portot. Az állapotellenőrzés útvonala `/healthz`.

### Saját betöltőképernyő

A helyben gyorsítótárazott játék az első sikeres megnyitást követően a saját betöltőképernyőjét jelenítheti meg. Ha a szolgáltató az első látogatáskor még ébreszti a szervert, a közvetlen Render-címen előbb a szolgáltató képernyője jelenhet meg.

A külön indítólaphoz a teljes `docs/` mappa szükséges. GitHub Pages alatt a **Settings → Pages → Deploy from a branch** részen válaszd a `main` ágat és a `/docs` mappát. Az ott kapott címet lehet megosztani a játékosokkal. Az indító a nyilvános szerverállapotot ellenőrzi, és az alkalmazás készenlétekor átirányít a játékhoz. Más szervercím használatakor írd át a `docs/launch.js` fájlban a `GAME` értékét is.

## A játék menete

A **Játék indítása → Csapat toborzása** útvonalon lapozd a létszámkatalógust. A könyv alatt választható a játékmód és a megrendelő szigorúsága. Mondd meg a csapatnak a négyjegyű kódot. A többi festő a **Csapathoz csatlakozás** gombbal léphet be.

Kizárólag a csapatvezető állíthatja a játékmódot, az időt és a szigorúságot a váró fogaskerekével. A rajzolási idő 30, 60, 90, 120, 150 vagy 180 másodperc. Mindenki a saját nevét, nyelvét és hangerejét állíthatja. A böngésző az első érintésig visszatarthatja a háttérzenét.

| Játékmód | Szabály |
| --- | --- |
| Klasszikus | Három megrendelés a választott rajzolási idővel. |
| Vakfestő | A minta 10 másodpercig látható. Utána külön indul a teljes rajzolási idő, és a szerver lezárja a mintát. |
| Fordított világ | A minta 180 fokkal elfordítva jelenik meg. Rajzolj a helyes irányban. A zsűri az eredeti állású képpel vet össze. |
| Remekmű vagy katasztrófa | Az első két fordulóban híres alkotás és portré érkezik a múzeumi gyűjteményből. A fináléban a játék saját, rétegekre bontott jelenete következik. |
| Időnyomás | Az első szinten a teljes idő, a másodikon a 75 százaléka, a harmadikon a fele áll rendelkezésre, egész másodpercre kerekítve. 60 másodpercről indulva 60, 45, majd 30 másodpercet kaptok. |

Csak a csapatvezető indíthatja a teljes létszámú játékot. A megrendelő minden szint előtt elmondja az aktuális feladatot. Ha mindenki készen áll, a közös visszaszámlálás három másodperc.

1. **Önálló remekmű.** Mindenki külön rajzolja le ugyanazt a mintát.
2. **Közös portré.** A szerver közel azonos méretű, lehetőség szerint hasonló részletességű darabokat oszt ki. Csak a saját részletedet látod. A kész rajzok papírhátterét eltávolítja, a vonalakat arányosan igazítja és a rövid, párosítható hézagokat finoman összeköti egy közös fehér lapon.
3. **A nagy festmény.** Mindenki saját szereplőt kap. A nyers vázlatot a megrendelő külön értékeli. A játék a rajz zárt területeit a mintából vett színekkel, fényekkel, árnyékokkal és finom ecsetnyomokkal tölti ki. A háttérre illesztés egyenletes méretezéssel történik. A kézi kifestés továbbra is ki van kapcsolva.

Idő lejártakor tedd le a ceruzát. Felülről fotózz, lehetőleg egyenletes fényben. A négy arany fogóponttal kerítsd körbe a rajzot. Az előnézetben láthatod a vágást. A kivágás megtartja a képarányt. A rajzok csak a közös leleplezéskor láthatók a többieknek. A képernyőn egy-egy értékelésre 10 másodperc jut. A keretre koppintva nagyíthatsz. A képtárban a játék végén korlátlanul válthatsz a minta és az alkotás között, amíg a szoba él.

## Pontozás és díjak

A megrendelő a körvonalakat, a ceruzavonalak elhelyezkedését, a részletek sűrűségét és a színes alkotásnál a színeket is összeveti. Az Enyhe, Normális és Szigorú fokozat ugyanazt a hasonlósági eredményt más görbével értékeli. Az üres lap 1 pont. A 3. szint egyéni eredménye a vázlat és a színes változat pontjának kerekített átlaga. Az egyéni rangsor a három szint összege alapján készül, legfeljebb 300 ponttal. A közös festménynél csak az előtér számít.

A négy hangulathoz egyenként 30 kétnyelvű szöveg tartozik. A megrendelő 1–30 pont között dühös, 31–60 között elégedetlen, 61–80 között töpreng, 81–100 között elégedett. A szobán belül mindenki ugyanazt a reakciót kapja a saját nyelvén.

- **Az év festője** kapta a legtöbb pontot összesen.
- **A portrékirály** készítette a legmagasabbra értékelt portrérészletet.
- **A legkreatívabb művész** díját az első szinten a vonalirányok, tónusok és a térkitöltés változatossága alapján osztja ki a játék. Ez játékos különdíj.
- **A legnagyobb művészeti katasztrófa** a legalacsonyabb, 1 pont fölötti egyéni szinteredményhez jár.
- **A legjobb csapatalkotás** a két közös munka közül a magasabbra értékelt kép.

Holtversenyben minden érintett megkapja a díjat. Az első helyezettek hat másodperces, bezárható tűzijátékot kapnak. Üres beküldésért nem jár egyéni díj.

A **Képtár** fülön egyenként mentheted a képeket. A **Plakát** fülön kiválaszthatod a közös portrét vagy a nagy festményt. Az 1080 × 1350 képpontos PNG tartalmazza az eredetit, a csapat alkotását, a közös pontot, a játékosneveket és az összpontokat. A telefon saját megosztási lehetősége akkor jelenik meg, ha a böngésző támogatja a fájlmegosztást. A mentés külön is elérhető.

## Technikai tudnivalók

- A képfeldolgozás és a pontozás a saját Node.js-szerveren fut. A plakát a böngészőben készül. A játékhoz nincs külső képgenerálás, fizetős AI-hívás, API-kulcs, adatbázis vagy külön telepítendő programkönyvtár. A tárhely és az adatforgalom a saját szolgáltatói csomagodtól függ.
- A feldolgozás szabályalapú. A nyitott vonalakat, erős árnyékokat, rosszul vágott lapokat vagy egymástól nagyon eltérő arányokat időnként félreértheti. Az eredeti fotó a telefonon marad, a kivágott és átméretezett képpontok a szobát kezelő szerverre kerülnek.
- A szobák a szerver memóriájában élnek. Újratelepítéskor vagy újraindításkor elvesznek. Egy szerverfolyamat legfeljebb 30 szobát enged. Ez felső korlát, nem terhelési garancia. A lezárt kiállítás az utolsó kilépéskor vagy 30 perc inaktivitás után megszűnik. Más inaktív szobák 6 óra után járnak le. Mentsd a képeket kilépés előtt.
- A képválasztás külön kezeli az egyéni, portré-, múzeumi és létszámfüggő jelenetkészleteket. Az adott pakli összes lapja sorra kerül a következő keverés előtt. A csapatvezető böngészőjében tárolt előzmény induláskor átkerül a szobába, a csapat tagjai a saját készülékükre is elmentik. A helyi böngészőadatok törlésekor ez az előzmény is elveszik.
- A játék neve Crazy Painter. A korábban beküldött grafikai logón a Crazy Painters felirat látható. A sorozat meglévő illusztrációi és zenéje a korábban átadott játékanyagból származnak. A 2.6.0 hat új díj- és múzeumikonja a `public/assets/medals-v26.webp` képen található. A Lora betűkészlet licencét a `public/assets/lora-OFL.txt` tartalmazza.
- A hibakereséshez futtasd az `npm test` parancsot a projektmappában. A `server.js` tartalmazza a HTTP-kiszolgálót, a `src/` mappa a játékmenetet, képfeldolgozást és díjazást, a `public/` mappa a böngészős felületet, a `data/` mappa a szerver képanyagát.

## Múzeumi források

A 20 alaprajz, 30 portré és 10 jelenet mellé a The Metropolitan Museum of Art nyílt gyűjteményének 11 közkincsként jelölt reprodukciója került a `data/museum.json` állományba. A fájl a festő, a műcím, a készítési idő és az eredeti műtárgyoldal adatait is tartalmazza. A játék a saját szerveréről szolgálja ki a képeket. Az adatlapot a képtárban megnyitott mű alatti hivatkozással érheted el.


- John Singer Sargent – [Madame X](https://www.metmuseum.org/art/collection/search/12127), 1883–84
- Paul Cézanne – [Csendélet almákkal és körtékkel](https://www.metmuseum.org/art/collection/search/435883), ca. 1891–92
- Vincent van Gogh – [Napraforgók](https://www.metmuseum.org/art/collection/search/436524), 1887
- Vincent van Gogh – [Íriszek](https://www.metmuseum.org/art/collection/search/436528), 1890
- Vincent van Gogh – [Az arles-i nő](https://www.metmuseum.org/art/collection/search/436529), 1888–89
- Vincent van Gogh – [Önarckép szalmakalapban](https://www.metmuseum.org/art/collection/search/436532), 1887
- Vincent van Gogh – [Cipők](https://www.metmuseum.org/art/collection/search/436533), 1888
- Vincent van Gogh – [Búzamező ciprusokkal](https://www.metmuseum.org/art/collection/search/436535), 1889
- Rembrandt – [Önarckép](https://www.metmuseum.org/art/collection/search/437397), 1660
- Auguste Renoir – [A tengerparton](https://www.metmuseum.org/art/collection/search/437430), 1883
- Johannes Vermeer – [Fiatal nő vizeskancsóval](https://www.metmuseum.org/art/collection/search/437881), ca. 1662