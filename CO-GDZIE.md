# CO-GDZIE — główna dokumentacja techniczna (wersja 2.39)

> Przeczytałeś już `START-HERE.md`? Tu jest mapa projektu. Szukaj Ctrl+F po słowie (np. „wykres”, „cena”, `renderBest`). Dokładne numery linii wszystkich funkcji: `docs/INDEKS.md` (generowany: `python3 tools/make_index.py`). Historia zmian: `docs/CHANGELOG.md`.

## 1. Projekt
Jednostronicowa aplikacja po polsku do filmów TikTok z otwierania paczek **Cyberpunk 2077 TCG**: generuje banery/liczniki kwoty (PNG/MP4/GIF/APNG/WEBM/MOV), wideo z otwierania paczki, skanuje karty (OCR), prowadzi spis i kolekcję kart z cenami, ranking „The Best” i wykresy cen. Hostowana na **GitHub Pages**, dane użytkownika w `localStorage` + opcjonalnie Firebase.

## 2. Technologia i jak to działa
- Czysty HTML/CSS/JS. **Bez bundlera, bez modułów ES, bez npm.** Działa też po otwarciu `index.html` z dysku (`file://`; wtedy nie działa tylko wczytanie historii cen z serwera).
- `index.html` zawiera całą strukturę HTML (zakładki `<section id="tab-…">`), `APP_VER` i **loader**: tablicę `F` z listą plików JS dopisywanych przez `document.write` w tej kolejności (+ `?v=APP_VER` przeciw cache).
- Wszystkie pliki JS to zwykłe skrypty o **wspólnym zasięgu globalnym** (top-level `const/let/function` widoczne w każdym pliku). Kolejność = lista `F` = numer w nazwie.
- Dane i ustawienia: `localStorage` (klucze w §9). Synchronizacja między urządzeniami: Firebase Auth + Firestore (`js/70-cloud.js`).
- W tle (poza przeglądarką): GitHub Actions co dzień zapisuje ceny Cardmarket w repozytorium (§8).

## 3. Struktura folderów i plików
```
index.html                 struktura HTML, APP_VER, loader plików JS
README.md                  skrót + wdrożenie
START-HERE.md              instrukcja startowa dla AI (czytaj pierwszy)
CO-GDZIE.md                ten plik (główna dokumentacja)
.nojekyll                  wyłącza Jekyll na GitHub Pages (nie usuwać)
.github/workflows/prices.yml   automat: codzienne ceny + historia
assets/images/             rewers-ciemny.svg, rewers-zolty.svg (grafiki referencyjne; kod ich NIE ładuje — te same rewersy są wbudowane w js/34-collection-art.js)
assets/audio/money.mp3     dźwięk do eksportu WEBM/MOV Licznika v2 (ładowany przez fetch, `sndLoad` w 60-export.js)
css/                       fonts.css (3x @font-face → assets/fonts/rajdhani-500/600/700.woff), base.css, features.css, mobile.css (telefon ≤640 px, ładowany ostatni)
data/price-history.json    historia cen (zapisuje automat; nie edytować ręcznie)
data/printing-art.json     obrazki wydań {d, a:{slug:{"numer|zestaw":plik}}} (zapisuje automat razem z printings.json)
data/printings.json       wydania kart {d, m:{slug:[[zestaw,numer,rarity],…]}} BEZ cen (zapisuje automat; kolejność numerów = kolejność idProduktu Cardmarket, tak parujemy)
data/card-colors.json      kolory kart {d, c:{slug:[kolory]}} (uzupełnia automat; nie edytować ręcznie)
docs/                      INDEKS.md (generowany), CHANGELOG.md
tools/                     make_cm_data.py, update_history.py, update_colors.py, update_printings.py, update_top_decks.py, make_index.py, smoke-test.js, test-boxes-undo-chart.js
js/                        kod aplikacji (tabela niżej)
js/vendor/mp4-muxer.js     biblioteka (minified; nie edytować)
```

### Pliki JS (kolejność ładowania)
| Plik | Zawartość |
|---|---|
| `02-owner.js` | właściciel strony (`OWNER_UIDS`, `OWNER_EH` = SHA-256 e-maila, `IS_OWNER`, `ownCheck`, `html.owner`, `.own-only`, `OWN_TABS`) i nicki (`nickNorm`, `nickKey`, `nickBad`, `nickFree`, `nickClaim`, `OWN_RESERVED`, Firestore `nicks/{nick}`); reguły: `docs/firestore.rules` |
| `00-core.js` | `$`, `el(tag,attrs,…dzieci)`, `clamp`, `money`, `normS`, `uid`, `stampName`, stałe kolorów i typów kart, płynne przewijanie `smoothTo(y)`/`smoothEl(el)` |
| `05-bars.js` | pasek odtwarzania i panel „Ustawienia eksportu” (`barHTML`/`expHTML`) dla każdej sceny |
| `10-scene-counter.js` … `14-scene-secret.js` | sceny: Licznik v1 (ukryty), Intro, Licznik v2 (`readV2`/`renderV2`, główny), Ikony (`drawIconShape`, HIT), Secret (pikselizacja) |
| `15-secret-video.js` | zakładka Secret wideo: `SV` (stan), `svPaint` (klatka z pikselizacją), `svAt` (pozycja obszaru w czasie), `svGrab`/`svExport` (zapis MP4) ; `SV.modal` = edytor otwarty w okienku Automatyzacji |
| `52-automation.js` | zakładka TikTok → Automatyzacja (tylko właściciel): `AU` (stan montażu), `auItems` (oś: intro z pikselami + fragmenty, czasy na osi i w filmie), `auSpans`/`auChain`/`auAuto` (karty → etapy licznika v2 i domyślne czasy), `auV` (obiekt V dla `renderV2`, `V.sl` = czas wysuwania), `auPrepIntro` (stan sceny Intro), `auOverlay` (licznik + baner w chwili T), `auIntroEdit` (edytor Secret wideo w okienku, `SV.modal`), `auTimer`, `auExport`/`auAudio` (MP4: nagranie bez wyciszonych, przyspieszenie OLA, dźwięki money/glitch/własne z IndexedDB `cp_auto`); montaż w `cp_auto_v1`, pozycje w `cp_auto_pos`; `auSniff` rozpoznaje HEVC z nagłówka (komunikat `AU_HEVC`); karta `k:'pack'` = cena za paczkę (delta odwrotna niż karty, napis CENA PACZKI, kwota z `pcost`); ceny w zł: `auPln(c)` (karta: `c.pln` = € × `rate()` z chwili dodania, `c.kurs`), `auZl`; karty zawsze +, paczka -; napis na miniaturze: `auThumbText` (z intro) + `auThumbLabel` (ramka), pole `#authtxt`; głośność: `AU.vol[klucz]` + `c.vol` na karcie, `auVolOf`, `auSndKey`, panel `auVolUI`; zapisane pozycje: `AU.lines` w localStorage `cp_auto_lines`, `auSnap`/`auSnapDraw`/`auPosSave`/`auPosList` |
| `53-auto-adjust.js` | Automatyzacja: suwaki „Dostosuj obraz” (`AU.adj`, `auAdjApply` po narysowaniu klatki, filtr SVG `auAdjFilter` z krzywymi `auAdjCurve`, winieta i ziarno, panel `auAdjUI`, ostatnie ustawienia w `cp_auto_adj_last`) |
| `54-auto-icons.js` | Automatyzacja: ikony na filmie - kafelki `k:'icon'` (pas osi `auLane`='i', `#auicl`), `auIconsDraw` (renderIcon z 13-scene-icons, K przywracane), `auIconAt` (trafienie z obrotem), `auIconMenu`, zakładki Karty/Edycja (`AU.ctab`, `#autabs`) |
| `20-cards-data.js` | dane stałe: `CARDS_RAW` (153 karty), `ARTS`, `ART` (adres okładek). Długie linie — nie otwieraj w całości |
| `21-cards-db.js` | `DB`, `buildDB()`, `bySlug`, `byNorm` |
| `22-art.js` | okładki (`thumb`, `resolveArt`, `getPage`, okno zmiany okładki) **oraz stan danych**: `D`, `loadD`, `saveD`, `dMsg`, `parsePrice`, `cardOf`, `Wv`; 2.96: szkielet ładowania miniatur (`.th.ldg`) |
| `23-autocomplete.js` | pole „Karta” w formularzu dodawania |
| `24-prices.js` | ceny Cardmarket: `fetchHtml` (+proxy), `getPrices(c)`, `suggestPrice`, `addEntry` |
| `25-dialogs.js` | `askConfirm`, `askAlert`, `askThree` (własne okienka zamiast natywnych) |
| `26-price-history.js` | lokalna historia cen `PH`, `recSnap`, `histOf` (łączy z serwerem), `deltaBadge`, `openPriceChart`, odświeżanie cen |
| `27-drag.js` | przeciąganie wpisów (kolejność w paczce) |
| `28-rarity.js` | ikony rarity (`rarIcon`, `rarEl`, `rarShow`, `RAR`, `RARS`) |
| `29-boxes-undo.js` | boxy, numeracja „PACZKA #n / BOX TOPPER #n”, widok „wg boxów” (`renderBoxes`), cofanie (`pushUndo`, `undo`) Kolejność boxów `boxIds()` (D.meta._boxord), zwijanie `BXUI`/`bxAnim`/`bxSetAct`/`bxToggle`/`bxAll`/`bxObserve`/`bxSpacer` (1.0215). Formularz: wybór boxu/paczki `DPF`/`dpDraw`/`dpResolve` (#dpack ukryte, setter), `packsOpenOrder()`, pamięć zwinięcia `cp_boxui` (1.0217). |
| `30-data-list.js` | lista w Koncie: `renderD`/`renderD0`, `entryRow`, `movePack`, lewy spis `buildDNav` Spis: `.dnh` z „⇊” i „⠿”, przesuwanie boxów `dnReorder` (DNRE) (1.0215). |
| `31-counter-generator.js` | generowanie liczników dla paczki (`genPack`, `genPanel`, ZIP) |
| `32-data-backup.js` | eksport/import samego spisu (JSON/CSV), czyszczenie |
| `33-chart.js` | wykres bilansu: `drawChart`, `chBuild`, zoom/przesuwanie, panel punktu `chShowPanel` Kolejność paczek na wykresie = `packsOpenOrder()` (1.0217). |
| `34-collection-art.js` | **dane**: `COL_BACK_SVG` (`yellow` = zwykła karta, `dark` = Legenda; 1 długa linia — nie otwieraj) |
| `34-collection.js` | Konto → podzakładka „Kolekcja”: `renderCol`, `colModel`, filtry i sortowanie `colFilt` (Rarity, Typ, Zestaw / box `colSetsOf`, Sortuj `COL_SORTS`), Binder `colBinder`/`bindNameH`, `colOpen(c,{eid,art})` (szczegóły karty + wykres historii + przyciski okładki), kolory kart `COLC`/`colcLoad`, przełączanie podzakładek Konto `ktShow`/`ktVis` (add/col/stat/acc), `colTilt`, domyślny filtr zestawów `setOn` (Retail), rewers `colBackFace(c)`, lista życzeń `SETT.wish` (od 1.55; `colWish`; cena docelowa `{t:€}` — `colWishT`/`colWishHit`)/`colWishToggle`/`colMinPrice` (od 1.52), powitanie pustej kolekcji `colWelcome` |
| `35-stats.js` | Konto → podzakładka „Statystyki”: `renderStats` (podsumowanie, odznaki `stBadges`/`stBadgeData`, wykres 30 dni `stValueHist`, „Do kompletu” `stMissing`, kopiowanie list `stCopyBtn`/`stDupes` (liczba też w `accSummary`), paczki, najdroższe, rozkłady, kompletność, duplikaty); 2.75: „Obrazek kolekcji”; 2.83: kalkulator boxa `stBoxCalc`; 2.85: odznaka „Znawca cen”; 3.06: odznaka „Codzienny gracz” (ikony odznak muszą być unikalne - przypinanie szuka po ikonie) |
| `36-account.js` | Konto → „Ustawienia konta” i zakładka „Publiczne”: `accGet` (`SETT.acc`: nick, av, pub, st, bd), `accRender`, zapis `accPublish` (Firestore `pub/{uid}`), baner profilu `accBanner({fold})` (Statystyki, Kolekcja; zwijanie `COLS.ban`), przycisk zakładki z nickiem `accTabBtn`, `renderPublic`/`pubCard`, sortowanie `PUB_SORT`, link do profilu `?u=uid` (`pubLink`/`pubShare`); pomocnik wymiany przy cudzym profilu (`.pubtr`, `pubMyCnt`); szukanie po nicku `.pubq` (`PUB_Q`, `PUB_F`); 2.77-2.93: znaczek/sort „lista życzeń” w Publicznych, `pubTopCards` (najczęstsze karty w taliach społeczności) |
| `36a-private.js` | „Publiczne” → podgląd kont niepublicznych dla właściciela: `PRIV`, `privBar`, `privList`, `privLoad` (grupa kolekcji `m`), `privCards` (karty na żądanie), `privReset` przy wylogowaniu; dostęp pilnują reguły w `docs/firestore.rules` |
| `37-mobile.js` | Telefon (≤640 px, style w `css/mobile.css`): dolny pasek `.mnav` (`MOB_TABS`, klika istniejące `.tab[data-tab]`), arkusz „Więcej” `.msheet` (`mobSheet`), przycisk „Filtry i sortowanie” `mobFilt` (Kolekcja `.colfl`, The Best `#bsf`; klasa `.mfwrap/.mfopen`), rozwijanie `p.sub`, start w Kolekcji przy pierwszej wizycie; okno „Co nowego” `whatsNew` (raz na wersję `WN_VER`, znacznik `cp_wn`, tylko gdy są karty w spisie); „Wstecz” zamyka okna `.artov` i arkusz (pushState/popstate, tylko ≤640 px); „Zainstaluj jako aplikację” `mobInstall` (`beforeinstallprompt` / instrukcja iOS); ✕ w polach wyszukiwania `qxAdd` (`QX_SEL`, owija input w `.qxw`); cały wiersz `.bsrow` w Rynku otwiera szczegóły (klik przekazany do `.bsth`); pasek offline `.offbar`; kropka „cena docelowa” na Kolekcji `mobWishHits`/`.mhit`; siatka 3 w rzędzie `mobDense` (`COLS.dense`); 2.40: przycisk Wstecz/arkusz — przy cofaniu zachowuje bieżący adres (`window.__ignoreHash` pomija jeden `hashchange` w 99-main), Import z arkusza tworzy własne pole pliku i woła `imAllFile`; krótsze placeholdery #bsq/#skadd na ≤640 px |
| `40-scanner.js`, `41-scanner-video.js` | skaner zdjęć/kamery (Tesseract z CDN) i skaner nagrań; 2.47: `skLive` (podgląd klatki), `skDrawTag`/`skTagThumb` (cena w miejscu nazwy karty), `skPriceTxt` |
| `38-decks.js` | Konto → Talie (`#/konto/talie`): talie z prawdziwych kart w `SETT.pdecks` (`renderDecks`, `pdEditor`, `pdMissing`), import z Afterlife (`pdImport`), kopia do gry (`pdToGame` → `gMissing`/`gMissShow`); 2.49: tekst `pdText`/`pdParse`/`pdPaste`, link `pdLink` + `pdFromUrl` (`?talia=`); 2.73/2.75: obrazek PNG z kartami `cardsImage` (talia: `pdImage`, kolekcja: przycisk w Statystykach) |
| `39-top-decks.js` | Talie → „🏆 Topowe talie”: `TOPD`, `topLoad` (`data/top-decks.json` + wpisy `top` z `data/game-decks.json`), `renderTop` (miniatury), `topDetail` (karty, wyszarzone brakujące), `topBar`, `topBtn` („Stwórz talię” przy 100% → `SETT.pdecks`, pole `top`); wywoływane z `renderDecks` ; 1.0233: zamienniki `topSubs`/`topScore` (role z tekstu kart `TOP_ROLE`), podmiany w pamięci `TOPD.sw` (`topSwap`, `topEff`), tłumaczenie `topTrBtn`/`topTrEl` (`SETT.pdtr`, też w `pdEditor`), kolory Legend `topCols` |
| `39a-top-tips.js` | Porady „Jak grać” i karty kluczowe: `TOP_TIPS[id talii]`, zapas dla nowych archetypów `TOP_LEG[slug Legendy]` |
| `50-scene-pack-video.js` | zakładka „Wideo” (`renderPack`), **rejestr scen `scenes`**, obsługa zakładek (`TT_SUB`, `TAB_KEYS`), pętla `loop` |
| `51-pack-art.js` | **dane**: `PACK_ART` (grafika paczki jako data-URL, 1 długa linia — nie otwieraj) |
| `51-pack-open.js` | animacja otwierania paczki (`drawOpening`, `drawPack`, `drawBack`, `OPEN_T`) |
| `60-export.js` | `exportPNG/MP4/GIF/APNG/WEBM/MOV`, dźwięk `sndLoad`/`sndTrack`, `download` |
| `70-cloud.js` | Firebase: logowanie, synchronizacja, okno „☁ Chmura” (`openCloud`), przycisk nagłówka „Zaloguj / Zarejestruj” (`cloudBtnLbl`) |
| `71-backup-all.js` | eksport/import wszystkiego; `imAllFile(f)` (wspólne dla #imall i arkusza Więcej), eksport na telefonie przez `navigator.share` z plikiem; 3.04: `BK_SMALL` (rekordy minigier, seria, kalkulator boxa, ostatnio oglądane) |
| `72-settings.js` | zapamiętywanie pól formularzy (`SETT`, `SET_SKIP`), „Przywróć domyślne” |
| `73-cm-data.js` | **dane**: `CMS` (stan cen Cardmarket, 1 długa linia) — generowany automatem, nie edytować ręcznie |
| `74-pricesrc.js` | ceny Cardmarket, ⚙ Ustawienia, `cmList`, `cmLiveStart`, `repriceAll`, `prnLoad`, `CM_EXP` |
| `75-history-srv.js` | historia cen z serwera: `shLoad`, `shHist`, `shPid`, `shCardChart`, wyszukiwarka `#bsq` |
| `76-totop.js` | przycisk „na górę” |
| `80-best.js` | zakładka „The Best”: `renderBest`, `bestAll`, `bestRow`, `sparkline`, filtry `bestFilters`, `MK`; filtr posiadania Wszystkie/Mam/Nie mam (`BF.o`, `.bsown`); „Ruchy cen — 7 dni” `bestMovers`; ♡ lista życzeń w wierszu `.bswish`; 2.65: „Ceny wg rzadkości” `bestRarity`, dodatki w `#bsextra` pod „Pokaż więcej” |
| `82-wiedza.js` | zakładka „Wiedza”: poradniki w tablicy `KW` (gotowe: „Rodzaje ochrony kart” ze schematami SVG, „Rodzaje sleeves’ów”, „Sprzedaż kart: wycena i wysyłka”; style `.kw*` w `features.css`) |
| `84-home.js` | zakładka „Start” (strona główna, `#/start`): hero z CTA konta, `homeDemoEl()` — od 2.47 prawdziwe partie botów: `HOME_GAMES` (ziarno + talie), `homeRecord` (rozgrywka silnikiem z ziarnem losowania), `homeReplay` (odtwarzanie w pętli); stara animacja `homeDemoOld` jako zapas, kafelki funkcji (`goTab`), 3 kroki, najdroższe karty dnia (z `MK`); 2.60-2.91: `homeDeckTip`, Karta dnia `homeCotd`, minigra „Która droższa?” `hlOpen` (rekord `cp_hl_best` + `SETT.hl`); 2.94-3.00: „Dzienne 10” `hlDaily` (`cp_hl_day`) i przycisk ze stanem dnia; 3.03-3.05: seria dni 🔥 i stan z chmury `hlDayState` (`SETT.hld`), strzałki ← → Blok minigier `homeHL()` (baner + 2 jednakowe przyciski, 1.0214). `homeDemoEl(big)` = ramka iframe z pokazem (stary pokaz: homeDemoElOld) (1.0216). |
| `85-game-core.js` | AFTERLIFE — silnik zasad (gosolo.pl): stan `G`, `gNew`, tura (`gStartTurn`/`gEndTurn`, fixer, 7 gigów, dogrywka), zasoby (Eddies, legendy), `gPlay`/`gSell`/`gCall`/`gSolo`, atak/blok/walka/kradzież gigów, bot `gBotTurn`; karty z `data/game-cards.json` |
| `86-game-cards.js` | AFTERLIFE — efekty kart `GC[slug]` (haki: play, attack, call, spend, defeated, aura, cost…); karta bez wpisu gra samą siłą i słowami kluczowymi |
| `87-game-ui.js` | AFTERLIFE — lobby (bot/znajomy/ranking), talie startowe i edytor, sklep ED, nagrody dzienne i zadania (`localStorage cp_game_v1`), stół, wybory gracza, tłumaczenie PL (`data/game-pl.json`, generuje `tools/game_pl.py`), talie oficjalne/turniejowe (`data/game-decks.json`, generuje `tools/game_decks.py`), powitanie z polecanymi starterami (`gWelcome`), zgłoszenia `gReport` → Firestore `reports` i lista dla właściciela `gReports` |
| `89-game-net.js` | AFTERLIFE — gra ze znajomymi online: `gFriends` okno pokoju, `gNetStart` gospodarz, `gNetMsg` wiadomości, `gNetSnap/gNetApply` stan dla gościa, `gNetDo/gNetExec` akcje (przez `gDo/gExec` w 88) |
| `90-game-hand.js` | AFTERLIFE - najeżdżanie na karty w ręce i w mulliganie: karta liczona z położenia kursora (`gHovPick`), klasa `.hov`, bez `:hover` |
| `88-game-table.js` | AFTERLIFE — stół (nadpisuje UI partii): `gRender` (mata: fixer/pole/Legendy/Eddies/talia/trash, paski gigów), `gK` karta, `gFace` skan + nakładka PL (`gTrOver`), `gZoom` podgląd, wachlarz `gFan` + przeciąganie, dymki `gBubble`, wybór na planszy `gUiChoose`/`gPick`/`gBanner`, płacenie `gUiPay`, `gAnnounce`, `gMulligan`, `gStart`, maty `MATS`; 2.39: okno gry `gWinOn`, animacje `gTurnBanner`/`gRollAnim`/`gFightAnim`/`gStealAnim`/FLIP `gFlipFirst`/`gFlipLast`, przeciąganie `gDragStart`, `gHint`, `gSnd`, `gTips`, `gArrow`, `gOnEnd` (XP), `gVsIntro`, `gLoop`, menu `gMenu`, `gDecksView`, kreator `gDeckEdit`; 2.39 dodatki: `gAtkShow` strzałka ataku, `gBotSay` dymki bota (`GSAY`), `gShake`, `gMusic` muzyka, `gHelp` sterowanie, `GACH`/`gAchCheck`/`gAchView` osiągnięcia, `gAutoFill` uzupełnianie talii, `gKwHelp` objaśnienia słów kluczowych, historia partii `GSV.hist`, bilans talii `GSV.dst`, bonus dnia `GSV.dwin`, rozmiar kart `GSV.csz`; `GME` = czyj widok (hot-seat: `gStartHot`/`gHotTurn`/`gPassScreen`/`gHotEnd`/`gHotPick`), Arena `gArena`/`gArOpts`/`gArPick`/`gArDeck` (`GSV.arena`), okno gry `GSV.fullwin` (domyślnie wł.), podpowiedź `gSuggest`, auto-koniec `gAutoEnd` (`GSV.autoend`), Kampania `gCamp`/`GCAMP`/`gCampPlay`/`gCampBot` (`GSV.camp`), Kolekcja `gColl`, koszulki `SLEEVES`/`gSlv`/`gSleevesShop` (`GSV.slv`), samouczek `GTUT`/`gTutStart`, emotki `GEMO`/`gEmote`, ranga `gRank`/`GRANKS` (`GSV.rp`), Wyzwanie dnia `gChal` (`GSV.chal`), seria `GSV.wstreak`/`GSV.wbest` (uwaga: `GSV.streak` = seria wejść z 87), dev `gSimBots(N,lvlA,lvlB)`; poziom ☠ Koszmar (lvl 4), `gWknd` (weekend ×2 ED), `GACHP` (postęp osiągnięć), `GSV.seen` (znaczek NOWA w Kolekcji), klawisze 1–9, 🎲 losowa talia, `gCotd` (karta dnia w Sklepie, `GSV.cotd`), `GSV.fcard` (ulubiona karta w Profilu), „Następny cel” na ekranie końca, ostrzeżenie `beforeunload` w trakcie partii; 2.95: rozbłysk przy maksymalnym rzucie (`.grring`) Tryb pokazu `gWatchBoot()` (?watch=1, GT.watch: zakryte ręce w gFan, pauza w gSleep) (1.0216). |
| `99-main.js` | START: `loadD`, `buildDB`, `restoreSettings`, pętla, `cloudBoot`, `window.__ready`; `?c=slug` otwiera szczegóły karty (1.91); 2.80-2.92: skrót „/”, szybkie szukanie karty `qsOpen` (Ctrl+K), tytuł strony `routeTitle`; 2.97-2.99: lista skrótów „?” `kbHelp`, ostatnio oglądane w Ctrl+K (`cp_recent`), dostępność okien `.artov` (MutationObserver); 3.01-3.07: paleta Ctrl+K `qsNav` (zakładki, poradniki), znaczki ✓/♥ przy kartach |

## 4. Gdzie jest dana funkcja (najczęstsze)
| Chcę zmienić / znaleźć | Miejsce |
|---|---|
| dodawanie karty do spisu | `addEntry` (`24-prices.js`) |
| szukanie karty po numerze (#040) | `acNumSearch`, `acNumWant` (`23-autocomplete.js`, `suggestPrice` w `24-prices.js`) |
| ceny i wydania karty | `cmList`, `prnLoad` (`74-pricesrc.js`), `getPrices` (`24-prices.js`) |
| ceny Cardmarket | `74-pricesrc.js` (`cmList`) |
| okładki kart | `22-art.js` (leniwe ładowanie `thLazy`; okładki wydań: `PA`, `paFile`, `paLoad`, `thumb(c,{ps})`; `openArtDialog`; od 1.43 kliknięcie miniatury w spisie otwiera `colOpen(c,{eid,art:true})` — szczegóły karty z przyciskami okładki pod obrazkiem) |
| wiersz karty w spisie | `entryRow` (`30-data-list.js`) |
| widok „wg boxów” | `renderBoxes`, `boxBlock`, `packBlock2` (`29-boxes-undo.js`) |
| plakietka „stara → obecna cena” | `deltaBadge` (`26-price-history.js`) |
| wykres zmiany ceny jednej karty | `openPriceChart` (`26-price-history.js`) |
| wykres bilansu | `drawChart` (`33-chart.js`) |
| ranking The Best, filtry | `renderBest`, `bestFilters` (`80-best.js`; miniatura w wierszu otwiera `colOpen`) |
| kolekcja, szczegóły karty | `renderCol`, `colOpen` (`34-collection.js`); zdjęcie kafelka innej rzadkości (Iconic/Nova) = `colVarPs` |
| statystyki kolekcji | `renderStats` (`35-stats.js`); przełączanie podzakładek Konto: `ktShow`/`ktVis` (`34-collection.js`) |
| pole „Wykres ceny dowolnej karty” (The Best) | koniec `75-history-srv.js` (`#bsq`, `#bsqac`) |
| filtry/sortowanie Kolekcji (Rarity, Typ, Zestaw / box, Sortuj) | `colFilt`, `colSetsOf`, `COL_SORTS` (`34-collection.js`) |
| Binder (stała wysokość miejsc) | `colBinder`, `bindNameH`, przewracanie `bindFlip` (oś na grzbiecie) (`34-collection.js`) |
| dopasowanie głównego menu do szerokości (komputer) | samowywołująca się funkcja na końcu `99-main.js` (zmienne CSS `--tfs`/`--tpx` na `.tabs`) |
| historia cen z serwera | `75-history-srv.js` |
| animacja otwierania paczki (cięcie, stos kart do góry) | `drawOpening` (`51-pack-open.js`) |
| przejścia kart w filmie (karta do góry i za stos) | `renderPack` (`50-scene-pack-video.js`) |
| eksport wideo/PNG | `60-export.js` (WEBM: `exportWEBM` + `webmDur`; MOV: `exportMOV`, atomy `qtB`/`qtTrak`; przyciski WEBM/MOV i checkbox dźwięku tylko dla Licznika v2 — `expHTML` w `05-bars.js`) |
| skaner | `40-scanner.js`, `41-scanner-video.js` |
| synchronizacja Firebase | `70-cloud.js` (nowe pole wpisu dopisz do `ser` i `eDoc`) |
| zakładki, podmenu TikTok | `index.html` (`.tabs`, `#subtabs`) + handler w `50-scene-pack-video.js` |

## 5. Gdzie zmieniać wygląd
- Układ strony, zakładki, panele, pola, scena: `css/base.css`.
- Style funkcji (boxy, rarity, skaner, The Best `.bs*`, Kolekcja `.col*`/`.cd*`, wykres `.chpanel`, okno Chmura `.cl-*`, stopka): `css/features.css`.
- Wygląd na telefonie (dolny pasek, arkusz Więcej, zwijane filtry, nadpisania układu): `css/mobile.css` + `js/37-mobile.js`.
- PWA: `sw.js` (service worker: najpierw sieć, kopia offline; przy zmianie strategii zmień nazwę cache `C`), `manifest.webmanifest`, ikony `assets/images/icon-192.png`/`icon-512.png` (meta w `<head>` `index.html`).
- Czcionki: `css/fonts.css` + pliki `assets/fonts/rajdhani-*.woff` (od 2.72; preload w index.html).
- Wygląd na canvasie (liczniki, intro, ikony, paczka): kod rysujący w `10…14-scene-*.js`, `50-scene-pack-video.js`, `51-pack-open.js` (nie CSS).
- Wygląd wiersza karty: `entryRow` + `features.css`.
- Rewers karty: `js/34-collection-art.js` (SVG zwektoryzowany ze zdjęcia; Legendy = `dark`, reszta = `yellow`, wybór w `colBackFace(c)` w `34-collection.js` i `backImg` w `51-pack-open.js`).
- Checkboxy, suwaki przewijania, nagłówek paczki (`.phr`, `.pk`) i układ mobilny wierszy spisu: koniec `css/base.css` (sekcje „1.47”).

## 6. Zależności między plikami (ważne)
- Kod wykonywany **podczas ładowania** pliku nie może wołać funkcji/zmiennych z plików ładowanych później. Wywołania wewnątrz funkcji i handlerów są bezpieczne. Pierwsze wczytanie danych jest dlatego w `99-main.js`.
- Dane wbudowane muszą być ładowane **przed** użytkiem: `34-collection-art.js` przed `34-collection.js`, `51-pack-art.js` przed `51-pack-open.js` (`51-pack-open.js` używa też `COL_BACK_SVG` z pliku 34).
- Łańcuch cen: `24-prices.js` (`getPrices`) → `74-pricesrc.js` (`cmList`, gdy źródło = `cm`) → `26-price-history.js` (`recSnap`, `PH`) → `80-best.js` (`mkSet`, `MK`) → `75-history-srv.js` (`shHist` dokleja serwer; wołany z `histOf`, `bestRow`, `colOpen`).
- `histOf` (`26-price-history.js`) zasila: plakietkę, wykres ceny, wykres bilansu (`chPrice` w `33-chart.js`).
- Zapis danych zawsze przez `saveD()` (zapis lokalny + odświeżenie sceny + `cloudDirty()`).

## 7. Kluczowe mechanizmy
- **Ceny: tylko Cardmarket** (od 2.42, ripperdeck usunięty; zostały z niego obrazki oraz numery i rzadkości wydań w `data/printings.json`). Magazyny: `PH` (`cp_price_hist_cm_v1`), `MK` (`cp_market_cm_v1`). The Best liczy się lokalnie z `CMD` (`cmFillMK`), ceny bez trendu (`_lo`) są pomijane. `cmEur`: trend foil, a gdy brak - trend. Kurs € z NBP: `nbpLoad` raz dziennie (`30-data-list.js`).
- **Cena wpisu**: `e.price` = aktualna, `e.p0` = cena przy dodaniu (ustawia `repriceAll`, czyta `basePrice(e)`).
- **Historia z serwera** (`75-history-srv.js`): `data/price-history.json` = `{d, p:{idProduktu:[[dzień od 1970, €],…]}}`, tylko zmiany ceny. `shPid(slug,zestaw,numer,cena)` zamienia wydanie na `idProduktu` przez `cmList` (zestaw przez `setId`, numer wariantu, najbliższa cena). `shSeries` przedłuża linię do daty ostatniego sprawdzenia `d`. `shHist` = lokalna sprzed serwera + serwer + lokalna nowsza. Kopia pliku w `cp_srv_hist_v1`. `shLoad()` jest wołane na końcu pliku (async; po wczytaniu odświeża The Best i listę).
- **Wykres bilansu** (`33-chart.js`): punkty wyłącznie z `D.entries` i `pcost`; przyczyny zmian nie są wymyślane.
- **Sceny**: `scenes.<nazwa>` ma `p` (prefiks id paska eksportu), `cv`, `W/H`, `total()`, `render(t,czysta)`, `read()`, `name()`, opcjonalnie `alpha()` i `sndAt()` (chwila, w której ma wypaść najgłośniejsze miejsce dźwięku — Licznik v2: start „Naliczania ceny”). Prefiksy: `v` Licznik v2, `c` v1, `i` intro, `k` ikony, `w` wideo z paczki.
- **Zakładki**: `tiktok` (grupa z podmenu `v2`, `intro`, `counter`, `icons`, `secret`, `secretv`), `scan`, `pack`, `best`, `wiedza`, `public` (profile publiczne, `#pubroot`, `renderPublic`), `data` (w UI „Konto”: podzakładki „Dodaj karty” `#kt-add` i „Kolekcja” `#kt-col`, „Statystyki” `#kt-stat`, „Ustawienia konta” `#kt-acc` — `SETT.acc` zapisywane przyciskiem Zapisz (`36-account.js`); id `tab-data` bez zmian).
- **Filtr „Zestaw / box”** (The Best `BF.s`, Kolekcja `COLS.sets`): brak wpisu = domyślnie włączone tylko zestawy Retail i „nieznany” (`setOn`).
- **Binder**: na komputerze 2 strony × 3×3, na telefonie (≤640 px) 2 strony × 2×2 (`bindHalf`, `BIND_MQ`).
- **Pola z `id`** w formularzach są automatycznie zapamiętywane (`72-settings.js`); wyjątki w `SET_SKIP`.

## 8. Skąd pochodzą dane
| Dane | Źródło |
|---|---|
| lista kart, typy, koszty | wbudowane `CARDS_RAW` (`20-cards-data.js`) + karty własne (`cp_cards_extra`) |
| okładki | własna wpisu → okładka wydania (`data/printing-art.json`) → własna karty → `ARTS` (Supabase storage, adres `ART` w `20-cards-data.js`) → strona karty na ripperdeck.gg |
| numery i rarity wydań | `data/printings.json` (automat `tools/update_printings.py`), `prnLoad` w `74-pricesrc.js` |
| ceny (tryb `cm`) | `downloads.s3.cardmarket.com/productCatalog/` (`price_guide_23.json`, `products_singles_23.json`); wbudowany stan `73-cm-data.js` + próba świeżego pobrania (`cmLiveStart`) |
| historia cen | `data/price-history.json` (automat) + lokalnie `PH` |
| kolory kart | `data/card-colors.json` (automat, `tools/update_colors.py` z `cyberpunktcg.com/cards/<slug>`) wczytywany przez `colcLoad` (`34-collection.js`) → `cp_colors_v1`; brakujące ręcznie: ⚙ Ustawienia → „Pobierz brakujące kolory kart” (`colFetchColors`) |
| kurs EUR→PLN | `api.nbp.pl` (przycisk w `30-data-list.js`) |
| OCR | Tesseract.js 5.1.1 z `cdn.jsdelivr.net` (`40-scanner.js`) |
| konta/chmura | Firebase (SDK z `gstatic.com`; projekt `zzzi0ma1-cp-generator`; konfiguracja `FB_DEFAULT` w `70-cloud.js`) |

**Automat** `.github/workflows/prices.yml` (codziennie 05:30 UTC, ręcznie: Actions → „Ceny kart” → Run workflow): pobiera 2 pliki Cardmarket → `tools/make_cm_data.py` zapisuje `js/73-cm-data.js` → `tools/update_history.py` dopisuje `data/price-history.json` → `tools/update_printings.py` zapisuje `data/printings.json` (wydania bez cen) i `data/printing-art.json` (obrazki wydań) → `tools/update_colors.py` uzupełnia `data/card-colors.json` (tylko brakujące karty) → `tools/update_top_decks.py` zapisuje `data/top-decks.json` (najczęściej grane talie z ripperdeck.gg: /meta + strony archetypów) → commit. Wymaga: Settings → Actions → General → Workflow permissions = **Read and write**.

## 9. Model danych (localStorage)
| Klucz | Zawartość |
|---|---|
| `cp_dane_v1` | `D = {v, entries[], next, lastPack, meta{}}` |
| `cp_settings_v1` | `SETT = {f:{id:wartość}, tab}` |
| `cp_cards_extra` | karty własne / tłumaczenia |
| `cp_art_custom_v1`, `cp_art_v1` | własne okładki (data URL) / cache nazw okładek |
| `cp_price_cache_v1` | cache wydań/cen (6 h) |
| `cp_price_hist_v1`, `cp_price_hist_cm_v1` | lokalna historia cen `PH[slug|num|set]=[[czas,€],…]` (osobno dla źródeł) |
| `cp_market_v1`, `cp_market_cm_v1` | `MK[slug]={t,l:[[zestaw,numer,rarity,€],…]}` (The Best) |
| `cp_cm_live_v1` | świeżo pobrany stan Cardmarket |
| `cp_srv_hist_v1` | kopia `data/price-history.json` |
| `cp_part_v1` | kopia `data/printing-art.json` (okładki wydań) |
| `cp_numidx_v1`, `cp_rar_v1`, `cp_colors_v1` | indeks numer→slug, rarity, kolory kart |
| `cp_best_filter`, `cp_col_ui_v1` | filtry The Best / UI Kolekcji (`COLS`: `kt`, `types`, `rars`, `sets`, `sort`, `view`, `page`, …) |
| `cp_cloud_cfg` | własna konfiguracja Firebase (opcjonalnie) |

**Wpis** `D.entries[]`: `{id, pack, name, slug|null, ps ('numer|zestaw'), rar, price (€), p0?, ts}`; kolejność w tablicy = kolejność w paczce.
**`D.meta[idPaczki]`** = `{type:'pack'|'topper', cost (zł), box, name, gstart, gscene, gfmt}`; `D.meta._boxes[idBoxu]={name,icon}`. Paczka istnieje, gdy ma wpisy lub wpis w `meta`.
**Chmura** (Firestore): `users/{uid}/e/{id}` (wpisy), `…/a/{klucz}` (okładki), `…/m/packs` (`D.meta`), `…/m/settings` (`SETT`). Profile publiczne: `pub/{uid}` (nick, avatar, podsumowanie, binder; reguła: czyta każdy, pisze właściciel). **Nie synchronizują się:** historia cen, rarity, indeks numerów, kolory.

## 10. Jak dodawać i zmieniać elementy
- **Nowy plik JS:** utwórz w `js/` (nagłówek `/* NAZWA: opis */`), dopisz do tablicy `F` w `index.html` we właściwym miejscu (po plikach, z których korzysta), zwiększ `APP_VER`, uruchom `python3 tools/make_index.py`.
- **Nowa zakładka:** przycisk w `.tabs` (lub `#subtabs`) z `data-tab`, panel `<section id="tab-…">`, wpis w `TAB_KEYS` (`50-scene-pack-video.js`).
- **Nowa scena:** obiekt w `scenes`, panel, przycisk `data-tab`, `barHTML/expHTML` w `05-bars.js`, wpis w handlerze zakładek.
- **Nowy poradnik w „Wiedza”:** jeden obiekt w tablicy `KW` (`82-wiedza.js`): `id`, `title`, `html` (`null` = „Wkrótce”).
- **Nowe pole wpisu karty:** dopisz do `ser` i `eDoc` w `70-cloud.js` oraz do importu JSON w `32-data-backup.js`.
- **Nowe pole formularza:** nadaj `id` (zapamięta się samo); jeśli nie ma się zapamiętywać — `SET_SKIP`.
- **Nowy zestaw Cardmarket:** `CM_EXP` w `74-pricesrc.js` (Box Toppers → `CM_NOVA`).
- **Wydanie:** zwiększ `APP_VER` w `index.html` (jedyne miejsce) i dopisz wpis w `docs/CHANGELOG.md`.

## 11. Bezpieczne dodawanie funkcji (lista kontrolna)
1. Znajdź plik w §3/§4; otwórz tylko jego (lub fragment: `grep -n`, `sed -n`). Nie otwieraj w całości plików z długimi liniami: `34-collection-art.js`, `51-pack-art.js`, `73-cm-data.js`, `20-cards-data.js`.
2. Sprawdź, czy kod uruchamiany przy ładowaniu nie woła czegoś z pliku ładowanego później (§6).
3. Elementy DOM tylko przez `el()`; okienka przez `askConfirm/askAlert/askThree` (nie `confirm/alert`); zapis przez `saveD()`.
4. Składnia (jeśli jest Node): `cat js/0*.js js/1*.js js/2*.js js/3*.js js/4*.js js/5*.js js/6*.js js/7*.js js/8*.js js/9*.js > /tmp/all.js && node --check /tmp/all.js`.
5. Test: `NODE_PATH=/opt/npm-tools/node_modules node tools/smoke-test.js http://localhost:PORT/index.html` (strona z `python3 -m http.server`; sprawdza `__ready`, wersję, błędy konsoli i brakujące pliki); `tools/test-boxes-undo-chart.js` (boxy, cofanie, wykres; wymaga pliku `/tmp/ico.png`). Bez Node: uruchom `python -m http.server` w katalogu projektu, otwórz stronę i sprawdź konsolę, `window.__ready`, `APP_VER` oraz zmienioną funkcję.
6. Zaktualizuj dokumentację (zasady w `START-HERE.md`).

## 12. Znane ograniczenia i problemy
- Historia cen z serwera zaczyna się w dniu pierwszego uruchomienia automatu (Cardmarket nie podaje przeszłości); wykres jednej karty wymaga ≥ 2 dni danych. Serwerowa historia jest zawsze z Cardmarket (trend, a gdy brak — trend foil; „najniższa oferta” pomijana).
- Przy `file://` historia z serwera się nie wczytuje (zostaje kopia z `localStorage`).
- Okładki z ripperdeck.gg zależą od dostępności strony i CORS (fallback przez publiczne proxy).
- Starsze wpisy, którym `repriceAll` nadpisał cenę przed 1.34, mają puste `p0` (pierwotna cena przepadła).
- Import „Dołącz” (`71-backup-all.js`) nie scala nazw/kosztów paczek i boxów (tylko „Zastąp”).
- Skaner nagrań: automatyczny odczyt słaby przy pochylonych kartach/małym tekście. Skanowanie na żywo z aparatu (ramka, auto-łapanie) — niezrobione.
- „Publiczne”: inni widzą profil dopiero po dodaniu w Firebase reguły dla `pub/{uid}` (bez niej: błąd permission-denied, widać tylko własny profil).
- WEBM nagrywa się w czasie rzeczywistym (karta przeglądarki musi zostać widoczna); MOV to PNG w QuickTime — czytają go Premiere, DaVinci, Final Cut, After Effects (CapCut może nie czytać). Dźwięk nie działa przy `file://`.
- Nazwy zestawów Cardmarket 6714, 6717, 6762, 6763 są wnioskowane, nie potwierdzone.
- Kółko myszy nad wykresem bilansu przybliża (nie przewija strony).

## 13. Wdrażanie
GitHub Pages z gałęzi `main`, folder `/ (root)`; publikacja („pages build and deployment”) uruchamia się sama po każdym commicie, ok. 1–2 min. Zalecane: `git pull` → zmiany → `git push origin main`. Ręczne wgrywanie (Add file → Upload files) tylko przeciągając **całe foldery** — luźne pliki trafiają do katalogu głównego i aplikacja ich nie ładuje (tak było przy 1.42 — strona pokazywała nową wersję, ale stary kod). `.github/workflows/prices.yml` i `.nojekyll` przez **Create new file** z pełną ścieżką. Automat „Ceny kart” wymaga Settings → Actions → General → Workflow permissions = **Read and write**; pierwsze uruchomienie: Actions → „Ceny kart” → Run workflow. Przeglądarka i GitHub Pages trzymają pliki do 10 min (`max-age=600`) — po wdrożeniu Ctrl+F5; `?v=APP_VER` w loaderze wymusza nowe JS/CSS po zmianie wersji.

## 14. Zasady, których AI musi przestrzegać
- Nie zmieniaj niczego niezwiązanego z zadaniem; nie przepisuj całych plików bez potrzeby; zachowaj styl, wygląd i działanie.
- Nie usuwaj istniejących funkcji bez wyraźnej zgody. Nie dziel kodu na małe pliki bez konkretnej korzyści.
- UI po polsku. Brak `import/export`, brak `await` na najwyższym poziomie (tylko w funkcjach async).
- Zawsze `saveD()` po zmianie danych; własne okienka zamiast natywnych.
- Każde wydanie = nowy `APP_VER` + wpis w `docs/CHANGELOG.md`.
- Jeśli nie jesteś pewien — sprawdź kod, nie zgaduj. Nie deklaruj testów, których nie wykonałeś.

## 15. Czego nie zmieniać bez wyraźnej potrzeby
- Mechanizm ładowania skryptów w `index.html` (`document.write`, zwykłe skrypty) i kolejność w `F`.
- Wbudowanie `PACK_ART` i `COL_BACK_SVG` jako data-URL/SVG w JS (canvas nie może być „skażony” przy eksporcie wideo — nie zamieniaj na zewnętrzne pliki).
- `id` elementów i klucze `localStorage` (łamią zapisane dane użytkownika i testy); `id="tab-data"` / `data-tab="data"`.
- `js/73-cm-data.js` i `data/price-history.json` — pisze je automat.
- `js/vendor/mp4-muxer.js` — nie edytować.
- Format `data/price-history.json` (czyta go `75-history-srv.js`, pisze `tools/update_history.py` — zmieniaj oba naraz).
- Konfiguracja Firebase `FB_DEFAULT` i struktura Firestore.
- Nazwy plików JS (loader, `make_index.py`, odwołania w dokumentacji).
