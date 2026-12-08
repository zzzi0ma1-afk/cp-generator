# DOKUMENTACJA PROJEKTU — Generator banera // Cyberpunk TCG

> **Dla Claude'a — CZYTAJ NAJPIERW.** Ten plik i `docs/INDEKS.md` mówią, gdzie co jest. Nie otwieraj całego kodu: najpierw znajdź plik w tabeli „Mapa plików” lub w INDEKS.md, potem otwórz **tylko** ten plik (lub jego fragment).
>
> **Zasada pracy (polecenie właściciela):** przy każdym zadaniu, jeśli ułatwi to pracę (Tobie albo przy kolejnych zadaniach), **dopisz do tej dokumentacji najważniejsze rzeczy** (nowe pliki/funkcje, decyzje, pułapki, zmiany modelu danych, klucze zapisu) i dopisz wpis do „Dziennika zmian”. Po zmianach w strukturze uruchom `python3 tools/make_index.py`.
>
> **Wgrywanie plików do rozmowy:** właściciel najlepiej wgrywa projekt jako **ZIP** (nie wchodzi do kontekstu, rozpakowujesz narzędziem) albo tylko jeden potrzebny plik. Wgrany pojedynczy `index.html` z tej struktury jest mały (sama struktura HTML).

## 1. Co to jest
Jednostronicowa aplikacja (czysty HTML/CSS/JS, bez budowania i bez modułów ES) hostowana na **GitHub Pages**. Służy do robienia banerów/liczników kwoty do filmów TikTok z otwierania paczek Cyberpunk 2077 TCG oraz do zbierania i wyceniania kart. Synchronizacja danych między urządzeniami: **Firebase** (Auth + Firestore). Interfejs po polsku. Kod działa także po otwarciu `index.html` z dysku (dlatego zwykłe `<script>`, nie moduły).

## 2. Wersjonowanie i wdrożenie
- Numer wersji jest w **jednym miejscu**: `index.html`, zmienna `window.APP_VER` (np. `'1.22'`). Pokazuje się jako napis „v1.22” w prawym dolnym rogu i jest dopisywany jako `?v=` do adresów plików (żeby przeglądarka pobrała świeże pliki). **Przy każdym wydaniu zwiększ APP_VER.**
- Lista ładowanych plików JS jest w `index.html` w tablicy `F` (loader na końcu body). **Nowy plik JS dopisz tam we właściwym miejscu** (kolejność ma znaczenie).
- Wdrożenie: właściciel wgrywa pliki do repozytorium GitHub (Upload files), Pages publikuje. Szczegóły w `README.md`.
- Firebase: projekt `zzzi0ma1-cp-generator`; konfiguracja wbudowana w `js/70-cloud.js` (`FB_DEFAULT`; klucz nie jest tajny). Reguły Firestore: dostęp tylko do `users/{uid}/…` dla zalogowanego właściciela.

## 3. Zasady kodu (ważne pułapki)
- **Wspólny zasięg globalny.** Wszystkie pliki JS to zwykłe skrypty ładowane po kolei, więc top-level `const/let/function` są wspólne. Kolejność = numer w nazwie pliku.
- **Kod wykonywany podczas ładowania pliku nie może wołać funkcji/zmiennych z plików ładowanych później** (deklaracje są dostępne dopiero po załadowaniu pliku). Dlatego pierwsze wczytanie danych jest w `99-main.js`. Wywołania w funkcjach/handlerach są bezpieczne. Generyczne rzeczy potrzebne wcześnie (np. `uid`, `el`, `money`) są w `00-core.js`.
- Brak `import/export`, brak bundlera. Nie używaj `await` na najwyższym poziomie (tylko wewnątrz funkcji async; START w `99-main.js` jest w `(async()=>{…})()`).
- Elementy DOM tworzymy helperem `el(tag, atrybuty, ...dzieci)` (atrybut `text`, `class`, `onclick`…). Skrót `$('id')` = `getElementById`.
- Teksty UI po polsku. Własne okienka zamiast `confirm/alert`: `askConfirm`, `askAlert` (`25-dialogs.js`) — przeglądarki mogą blokować natywne okienka.
- Pola formularza z `id` są **automatycznie zapamiętywane** w ustawieniach (`72-settings.js`, wyjątki w `SET_SKIP`). Nowe pole = dodaj `id`, a jeśli ma nie być zapamiętywane, dopisz do `SET_SKIP`.
- Dane zapisujemy zawsze przez `saveD()` (zapisuje lokalnie, odświeża scenę wideo i wyzwala synchronizację z chmurą `cloudDirty()`).
- Obsługa błędów sieci/CORS: pobieranie z ripperdeck.gg idzie najpierw bezpośrednio, potem przez publiczne proxy (`fetchHtml` w `24-prices.js`).

## 4. Mapa plików
Szczegółowa lista funkcji z numerami linii: **`docs/INDEKS.md`** (generowany). Poniżej, co gdzie.

| Plik | Zawartość |
|---|---|
| `index.html` | Struktura HTML: nagłówek, zakładki, panele (`<section id="tab-…">`), stopka; loader CSS/JS; `APP_VER`. |
| `css/fonts.css` | Czcionki base64 (Rajdhani). Nie edytować. |
| `css/base.css` | Układ strony, zakładki (desktop/mobile), panele, pola, scena, komponenty. |
| `css/features.css` | Style funkcji: boxy, rarity, skaner, podgląd klatek, stopka, wykres. |
| `js/vendor/mp4-muxer.js` | Biblioteka mp4-muxer (minified). Nie edytować. |
| `js/00-core.js` | `$`, `el`, `clamp`, `money`, `normS`, `uid`, stałe kolorów, typy kart. |
| `js/05-bars.js` | `barHTML`/`expHTML`: pasek odtwarzania i ustawienia eksportu dla każdej sceny. |
| `js/10-scene-counter.js` | Scena „Licznik v1” (zakładka ukryta w menu, dostępna przyciskiem z Licznika v2). |
| `js/11-scene-intro.js` | Scena „Intro”. |
| `js/12-scene-v2.js` | Scena „Licznik v2” (główny licznik): `readV2`, `renderV2`. |
| `js/13-scene-icons.js` | Scena „Ikony” (w tym HIT): `drawIconShape`. |
| `js/14-scene-secret.js` | Zakładka „Secret” (pikselizacja). |
| `js/20-cards-data.js` | Dane stałe: `CARDS_RAW` (153 karty), `ARTS` (okładki wpisane na stałe). Duże — otwieraj tylko gdy trzeba. |
| `js/21-cards-db.js` | `DB`, `buildDB()`, `bySlug`, `byNorm`. |
| `js/22-art.js` | Okładki (`thumb()`, okno zmiany okładki, `resolveArt`, `getPage`) **oraz stan danych**: `D`, `loadD`, `saveD`, `dMsg`, `parsePrice`, `cardOf`, `Wv`. |
| `js/23-autocomplete.js` | Pole karty w formularzu dodawania (podpowiedzi, podgląd). |
| `js/24-prices.js` | Ceny z ripperdeck.gg, `getPrices`, `suggestPrice`, **`addEntry`**. |
| `js/25-dialogs.js` | `askConfirm`, `askAlert`. |
| `js/26-price-history.js` | Historia cen, plakietka stara→obecna, wykres zmiany ceny, odświeżanie. |
| `js/27-drag.js` | Przeciąganie wpisów (zmiana kolejności w obrębie paczki). |
| `js/28-rarity.js` | Ikony rarity i ściągawka (`rarEl`, `rarKey`, `RAR`). |
| `js/29-boxes-undo.js` | Boxy, numeracja topper/paczki, widok „wg boxów” (`renderBoxes`), cofanie (`pushUndo`, `undo`). |
| `js/30-data-list.js` | Lista DANE: `renderD`/`renderD0` (widoki paczki/lista/karty), `entryRow`, `movePack`, `drawChart`. |
| `js/33-chart.js` | Wykres bilansu w Dane (od 1.33): `drawChart` (przeniesiony z `30-data-list.js`), stan `CHT`, przybliżanie (kółko myszy, szczypanie), przesuwanie, wybór punktu `chPick`, panel szczegółów `chShowPanel`. |
| `js/51-pack-open.js` | Animacja otwierania paczki na początku wideo z paczki (od 1.35): `drawOpening(c,t,…)` wołane z `renderPack`, `drawPack` (paczka z paskiem do odcięcia), `drawBack` (rewers karty), stała `OPEN_T`=3.6 s. Fazy: wjazd paczki → napięcie → laser tnie górny pasek (odpada) → karty wysuwają się rewersami → paczka opada → obrót wierzchniej karty na awers (pierwsza karta). Włączane polem `#wopen` (`Wv.open`); po wyłączeniu zostaje stary start (0,9 s „OTWIERAMY…”). Przy włączonej animacji pierwsza karta leży już na środku (bez wlotu z boku). |
| `js/34-collection.js` | Zakładka „Konto” (dawniej „Dane”; id `tab-data` i `data-tab="data"` bez zmian) ma dwie podzakładki: „Dodaj karty” (`#kt-add`, cała dotychczasowa zawartość) i „Kolekcja” (`#kt-col`, od 1.34). `ktShow('add'|'col')`, `renderCol` (siatka kart z `DB` + wpisy spoza bazy), `colModel` (posiadane sztuki wg `D.entries` + grupy wariantów: karty o tej samej postaci = ten sam tekst przed „ - ”), filtry (szukaj, typ, rarity, „Pokaż nieposiadane” = wyszarzone, sortowanie), `colTilt` (pochylanie pod kursorem, powrót ~1 s, wył. na dotyku i przy `prefers-reduced-motion`), `colOpen` (szczegóły: sztuki, wartość, egzemplarze, wydania/ceny z `MK`, przełączanie wariantów przyciskami lub ← →). Moduł tylko czyta dane kolekcji. Stan filtrów i ostatnia podzakładka: `cp_col_ui_v1`. `renderD` woła `colRefresh()`. |
| `js/31-counter-generator.js` | Generowanie liczników dla paczki (`genPack`, `genPanel`), ZIP. |
| `js/32-data-backup.js` | Eksport/import samego spisu (JSON/CSV), czyszczenie. |
| `js/40-scanner.js` | Skaner: OCR (Tesseract.js z CDN), dopasowanie nazw, odczyt numeru, `renderScan`, `addScanned`. |
| `js/41-scanner-video.js` | Skaner nagrań: tryb ręczny (podgląd po pauzie, zoom, suwak) i auto (`buildItems`). |
| `js/50-scene-pack-video.js` | Zakładka „Wideo” (`renderPack`) + **rejestr scen `scenes`**, przełączanie zakładek, pętla `loop`. |
| `js/60-export.js` | Eksport PNG/MP4/GIF/APNG, `download()`. |
| `js/70-cloud.js` | Firebase: logowanie, synchronizacja, okno „☁ Chmura” (`openCloud`, od 1.24 nowy wygląd: ikony SVG w `CLI`/`clIco`, zakładki Zaloguj/Załóż konto, podgląd hasła, klasy `.cl-*` w `features.css`). |
| `js/71-backup-all.js` | Eksport/import wszystkiego (dane + ustawienia + obrazy). |
| `js/72-settings.js` | Zapamiętywanie pól formularzy (`SETT`), „Przywróć domyślne”. |
| `js/80-best.js` | Zakładka „The Best”: ranking najdroższych wydań kart (dane rynkowe `MK` z ripperdeck.gg), „Pokaż więcej” (5→25), miniaturki wykresu cen, przyciski pobierania/odświeżania cen. Filtry (od 1.24): dropdowny z kafelkami w `bestFilters` (Rarity; Zestaw/box podzielony na Retail i Pre-release/Beta/Demo wg słowa „retail” w nazwie), stan otwarcia `bsOpen`, zamykanie klikiem poza/Esc. |
| `js/73-cm-data.js` | Wbudowany stan cen Cardmarket (`CMS`: data + wiersze `[nazwa,idZestawu,idProduktu,trend,najniższa,trend foil,najniższa foil]`), generowany narzędziem `tools/make_cm_data.py` z plików `price_guide_23.json` i `products_singles_23.json` (adresy w nagłówku narzędzia). Odświeżenie: pobrać oba pliki, uruchomić narzędzie, wgrać nowy plik. |
| `js/74-pricesrc.js` | Źródło cen (od 1.25): ustawienie `SETT.psrc` (`rd`=ripperdeck.gg, `cm`=Cardmarket), ikona ⚙ `#setbtn` i okno Ustawienia z przełącznikiem, `cmList(c)` (lista wydań karty z danych Cardmarket w formacie ripperdecka — `getPrices` w `24-prices.js` zwraca ją, gdy źródło = `cm`), `cmLiveStart` (próba pobrania świeżych plików, błąd = zostaje stan wbudowany/zapamiętany), `repriceAll` (aktualizacja cen dodanych kart: to samo wydanie wg `setId`, przy kilku wariantach najbliższa cena), `CM_EXP` (numery zestawów Cardmarket → nazwy; potwierdzone: 6761 Retail, 6764 Box Toppers Retail, 6954 Night City Showdown S1; wnioskowane: 6714 Beta, 6717 Box Toppers Beta, 6762 The Heist, 6763 Embracing Power). Cena z Cardmarket: trend → trend foil → najniższa. Box Toppers (`CM_NOVA`) mają rarity Nova Rare. |
| `js/75-history-srv.js` | Historia cen z serwera (od 1.40): wczytuje `data/price-history.json` (`shLoad`, kopia w `cp_srv_hist_v1`), `shHist` łączy ją z lokalną `PH`, `shPid` zamienia (karta, zestaw, numer) na idProduktu Cardmarket, `shCardChart` = wykres w szczegółach karty (Kolekcja), wyszukiwarka `#bsq` w The Best, status `#bshist`. Podpięte w `histOf` (`26-price-history.js`), `bestRow` (`80-best.js`), `colOpen` (`34-collection.js`). |
| `js/76-totop.js` | Przycisk „na górę” `#totop` (prawy dolny róg, pojawia się po przewinięciu >300 px; strzałka = ścieżka ikony Uncommon `RPATH.uncommon`; styl `.totop` w `features.css`). |
| `js/82-wiedza.js` | Zakładka „Wiedza”: poradniki o TCG. Nowy poradnik = jeden obiekt w tablicy `KW` (`id`, `title`, `html`; `html:null` → „Wkrótce”). Spis po lewej (sticky) i podświetlanie robią się same. |
| `js/99-main.js` | START: wczytanie danych, ustawienia, pętla, `cloudBoot`, `window.__ready`. |
| `tools/update_history.py` | Dopisuje ceny z `js/73-cm-data.js` do `data/price-history.json` (tylko zmiany ceny; dzień = dni od 1970). Uruchamia automat. |
| `data/price-history.json` | Historia cen wszystkich kart (klucz = idProduktu Cardmarket). Zapisuje ją automat, nie edytować ręcznie. |
| `.github/workflows/prices.yml` | Automat GitHub Actions, codziennie 05:30 UTC (i ręcznie: Actions → „Ceny kart” → Run workflow): pobiera pliki Cardmarket → `make_cm_data.py` → `update_history.py` → commit. Zastępuje dawny `cm-data.yml`. |
| `tools/make_index.py` | Generuje `docs/INDEKS.md`. |
| `tools/smoke-test.js`, `tools/test-boxes-undo-chart.js` | Testy Playwright (patrz „Testowanie”). |

## 5. Zakładki i sceny
Menu główne (od 1.24): `tiktok`, `scan` (Skaner), `pack` (Wideo), `best` (The Best), `wiedza` (Wiedza), `public` (Publiczne, „Coming soon”), `data` (Dane, po prawej). „TikTok” to grupa: pokazuje podmenu `#subtabs` z podzakładkami `v2` (Licznik v2), `intro`, `counter` (Licznik v1, ukryta), `icons`, `secret`; kliknięcie „TikTok” wraca do ostatniej podzakładki (`ttLast`). Przełączanie: `50-scene-pack-video.js` (handler `.tab`, stałe `TT_SUB`, `TAB_KEYS`); `SETT.tab` zapamiętuje konkretną podzakładkę. Nowa zakładka: przycisk w `.tabs` (lub `#subtabs`), panel `tab-…`, wpis w `TAB_KEYS`.
**Scena** (`scenes.<nazwa>`) to obiekt: `p` (prefiks id paska eksportu), `cv`, `W`/`H`, `total()`, `render(t, czysta)`, `read()`, `name()`, `tpos`, `playing`, opcjonalnie `alpha()`. Prefiksy ids paska eksportu: `v` = Licznik v2, `c` = v1, `i` = intro, `k` = ikony, `w` = wideo z paczki (np. `vmfps`, `wgsc`). Nowa scena: obiekt w `scenes`, panel `tab-…`, przycisk `data-tab`, `barHTML/expHTML` w `05-bars.js`/`index.html`, wpis w liście zakładek w handlerze.

## 6. Model danych (zapis w przeglądarce, `localStorage`)
| Klucz | Zawartość |
|---|---|
| `cp_dane_v1` | `D = {v, entries[], next, lastPack, meta{}}` |
| `cp_settings_v1` | `SETT = {f:{id:wartość}, tab}` — pola formularzy i ostatnia zakładka |
| `cp_cards_extra` | karty własne / tłumaczenia (import listy kart) |
| `cp_art_custom_v1` | własne okładki (obrazy data: URL) po kluczu karty (`slug` lub nazwa znormalizowana) |
| `cp_art_v1` | cache nazw plików okładek pobranych z ripperdeck.gg |
| `cp_price_cache_v1` | cache wydań/cen kart (6 h) |
| `cp_price_hist_v1` | historia cen (`PH[slug|num|set] = [[czas, €],…]`) |
| `cp_numidx_v1` | indeks numer karty → slug (skaner) |
| `cp_rar_v1` | `RAR[slug]` = rarity |
| `cp_market_v1` | `MK[slug] = {t, l:[[zestaw, numer, rarity, €],…]}` — ceny wszystkich wydań (The Best); zapisuje je `recSnap`/`getPrices` |
| `cp_best_filter` | filtry The Best (`BF.r` rarity, `BF.s` zestawy; domyślnie wszystko zaznaczone) |
| `cp_col_ui_v1` | Kolekcja: ostatnia podzakładka Konta i filtry (`kt`, `q`, `types`, `rars`, `miss`, `sort`) |
| `cp_srv_hist_v1` | kopia pliku `data/price-history.json` (offline / otwarcie z dysku) |
| `cp_cloud_cfg` | własna konfiguracja Firebase (opcjonalnie; domyślna wbudowana) |

**Wpis (`D.entries[]`)**: `{id (unikalna liczba z uid()), pack, name, slug|null, ps ('numer|zestaw' wybranego wydania), rar, price (€), p0 (opcjonalnie: cena przy dodaniu, zapisywana przez `repriceAll` zanim nadpisze `price`; `basePrice(e)` = p0 albo price), ts}`. Kolejność w tablicy = kolejność w paczce.
**`D.meta`**: `D.meta[idPaczki] = {type:'pack'|'topper', cost (zł, brak = domyślny; topper domyślnie 0), box (id boxu), name, gstart, gscene, gfmt}`; `D.meta._boxes = {idBoxu: {name, icon(data URL)}}`. Paczka istnieje, gdy ma wpisy **lub** wpis w `D.meta`. Numeracja „PACZKA #n / BOX TOPPER #n” liczona w obrębie boxu i rodzaju (`packOrd`, `plabel`). Brak boxów → `ensureBoxes()` zakłada jeden box ze wszystkimi paczkami.
**Chmura** (`70-cloud.js`): `users/{uid}/e/{id}` (wpisy, pole `o` = kolejność), `users/{uid}/a/{klucz}` (własne okładki `{u}`), `users/{uid}/m/packs` (`{json}` = `D.meta`), `users/{uid}/m/settings` (`{json}` = `SETT`). Synchronizowane zmiany idą przez `saveD()`/`persistSettings()`/`saveArtCustom()` → `cloudDirty()`. Historia cen, rarity i indeks numerów nie są synchronizowane (lokalne).

## 7. Częste zadania — gdzie zmieniać
- Wygląd wiersza karty w DANE → `entryRow` (`30-data-list.js`) + `css/features.css`/`base.css`.
- Widok „wg boxów” → `renderBoxes`, `boxBlock`, `packBlock2` (`29-boxes-undo.js`). Stary widok „wg paczek” → `renderD0` w `30-data-list.js`.
- Dodawanie karty / cena z ripperdeck.gg → `24-prices.js` (`addEntry`, `suggestPrice`, `parsePrintings`). Okładki → `22-art.js`.
- Wykres bilansu → `drawChart` (`33-chart.js`); wykres zmiany ceny karty → `openPriceChart` (`26-price-history.js`).
- Liczniki/ikony/intro → odpowiedni plik `1x-scene-*.js`; eksport plików → `60-export.js`.
- Skaner → `40-scanner.js` (zdjęcia/kamera) i `41-scanner-video.js` (nagrania).
- Synchronizacja → `70-cloud.js` (nowe pola wpisu dopisz do `ser` i `eDoc`).
- Nowy wpis do menu zakładek → `index.html` (`.tabs`) + panel `tab-…` + lista w handlerze zakładek.

## 8. Testowanie (środowisko Claude'a)
Playwright jest w `/opt/npm-tools/node_modules` (uruchamiaj: `NODE_PATH=/opt/npm-tools/node_modules node tools/smoke-test.js file:///ścieżka/index.html`). Do sprawdzenia składni: `cat js/0*.js js/1*.js js/2*.js js/3*.js js/4*.js js/5*.js js/6*.js js/7*.js js/9*.js > /tmp/all.js && node --check /tmp/all.js`.
- `tools/smoke-test.js` — ładuje stronę, sprawdza `window.__ready`, wersję i brak błędów w konsoli.
- `tools/test-boxes-undo-chart.js` — boxy, numeracja, ikonka boxu, cofanie, wykres, stary widok.
- Wzorce testów na atrapach: Tesseract (podmieniony `window.Tesseract.createWorker`), Firebase (podmieniony `window.firebase` + `cp_cloud_cfg`), zablokowane `ripperdeck.gg` (`page.route`). Hover/kliknięcia na elementach poza ekranem wymagają `scrollIntoViewIfNeeded`.
- Nagrania do testów skanera są ciężkie — wystarczy kilka klatek (`ffmpeg`).

## 9. Znane ograniczenia i do zrobienia
- Skanowanie na żywo z aparatu (ramka + automatyczne łapanie karty) — niezrobione (dziś: przycisk „Skanuj kartę”).
- Skaner nagrań: automatyczny odczyt słaby przy pochylonych kartach i małym tekście; pomysł: odrzucanie rozmazanych klatek i powtórek, prostowanie karty (OpenCV.js).
- Import „Dołącz” (`71-backup-all.js`) nie scala nazw/kosztów paczek i boxów (tylko „Zastąp”).
- Zakładka „Publiczne” (profile z nickiem, podgląd bez konta, konto tylko do dodawania) — pomysł, niezrobione; wymaga reguł Firestore z odczytem publicznym.
- Ceny/okładki z ripperdeck.gg zależą od dostępności strony i CORS (fallback przez publiczne proxy).

## 10. Dziennik zmian
- **1.40** — Historia cen zapisywana na serwerze (w repozytorium), niezależnie od cache przeglądarki. Automat `.github/workflows/prices.yml` codziennie dopisuje ceny WSZYSTKICH kart do `data/price-history.json`; aplikacja czyta ten plik (`js/75-history-srv.js`) i łączy z lokalną historią. Efekty: sparklines w The Best, plakietka „stara → obecna”, wykres zmiany ceny i wykres bilansu (tryb „po odświeżeniu”) korzystają z danych serwera; w szczegółach każdej karty w Kolekcji jest wykres historii ceny; w The Best pole „Wykres ceny dowolnej karty”. Seria dla wydania: `shPid` (zestaw przez `setId`, numer wariantu, najbliższa cena) → idProduktu. Historia zaczyna się w dniu pierwszego uruchomienia automatu (Cardmarket nie udostępnia danych wstecz); plik startowy ma stan z 2026-12-07. Źródło historii to zawsze Cardmarket (cena trend, a gdy brak — trend foil; sama „najniższa oferta” jest pomijana); w trybie ripperdeck.gg są to te same ceny (ripperdeck pokazuje trend Cardmarket). **Porządki:** w paczce ZIP pliki `28-rarity.js`, `34-collection.js`, `51-pack-open.js`, `80-best.js` i `features.css` leżały w katalogu głównym (nowsze wersje 1.36–1.39), a aplikacja ładowała stare z `js/` i `css/` — przeniesiono je na właściwe miejsce. W dzienniku brak wpisów 1.36–1.39 (nie były dopisane).
- **1.35** — animacja otwierania paczki na początku filmu (nowy plik `js/51-pack-open.js`, pole „Animacja otwierania paczki” w zakładce Wideo, domyślnie włączone; wydłuża film o ok. 2,7 s). Eksport PNG/MP4/GIF/APNG bez zmian — korzystają z tego samego `renderPack`.
- **1.34** — (1) The Best: cienka ramka przy każdej karcie (`.bsrow`), gruba żółta ramka co 5 kart (`.bsgrp`) z przerwą między piątkami; zewnętrzna ramka całej listy usunięta (`.bsbox` bez obramowania). (2) Plakietka „cena przy dodaniu → obecna”: wszystkie karty pokazywały „X → X”, bo `repriceAll` (zmiana źródła cen / odświeżenie Cardmarket z „Tak”) nadpisywał `e.price` — teraz zachowuje pierwotną cenę w `e.p0` (`basePrice`; ręczna zmiana ceny w wierszu kasuje `p0`; `p0` jest w `ser`/`eDoc` chmury i w imporcie JSON). Puste miejsce zamiast plakietki miały wpisy, których wydanie (`ps`, np. „cena główna”) nie istnieje w aktualnym źródle — `pickFor` zwracał `null`, więc nie powstawała historia; dodano `pickForHist` (to samo wydanie albo najbliższa cena), `histOf` (fallback do `slug|def`) oraz plakietkę „X → —” zamiast pustki, gdy historii brak. Import JSON nie gubi już `ps`/`rar`. Starsze wpisy, którym `repriceAll` już nadpisał cenę, mają `p0` puste (pierwotna cena przepadła). (3) Zakładka „Dane” → „Konto” z podzakładkami „Dodaj karty” i „Kolekcja” (nowy plik `js/34-collection.js`).
- **1.33** — Interaktywny wykres bilansu (nowy plik `js/33-chart.js`, dopisany do listy `F` w `index.html`; `drawChart` przeniesiony z `30-data-list.js`): kółko myszy przybliża/oddala wokół kursora, na telefonie szczypanie dwoma palcami, przeciąganie przesuwa przybliżony wykres, przycisk „↺ Reset powiększenia” i dwuklik wracają do pełnego widoku. Kliknięcie linii lub osi X wybiera najbliższy punkt (wyróżniony kółkiem i pionową prowadnicą) i rozwija pod wykresem panel (animacja `rtst` jak ściągawka rarity, linie pojawiają się po kolei): wartość salda, zmiana, przyczyna (otwarcie paczki/Box Toppera z kosztem albo zdobycie karty — z grafiką, nazwą, ceną, rzadkością i wydaniem). Przyczyny wynikają wyłącznie z `D.entries` i `pcost`; przy wykresie „po odświeżeniu” cena karty pochodzi z `PH`. Wybór zapamiętywany po kluczu (`start`/`p<paczka>`/`e<id wpisu>`), więc przeżywa odświeżenie danych. Poprawka przy okazji: wykres narysowany, gdy zakładka Dane była ukryta, miał szerokość awaryjną 600 px — teraz `ResizeObserver` przerysowuje go po pokazaniu. Uwaga: kółko myszy nad wykresem nie przewija strony (przybliża).
- **1.32** — The Best: ikona rarity przy każdej karcie rankingu ma teraz ściągawkę (najechanie / dotknięcie), taką samą jak w spisie kart. Wcześniej w `bestRow` była gołą ikoną (`rarIcon`) bez obsługi, więc podpowiedź nie pojawiała się wcale. Nowa wspólna funkcja `rarTip(k)` w `28-rarity.js` (używa jej `rarEl` i `bestRow`); na dotyku ignoruje `mouseleave` po tapnięciu (ściągawka znika po kliknięciu poza nią lub przewinięciu). Wydania o nierozpoznanej rarity („inne”) nie mają ikony, więc i ściągawki.
- **1.31** — Skaner: lista wyników ma cienką linię (1 px) między kartami i grubą żółtą (4 px, klasa `.srow.g5`) po każdej 5. karcie (poza ostatnią); kliknięcie klatki z nagrania albo okładki karty otwiera duży podgląd `cardZoom(src,nazwa)` w `40-scanner.js` (wysokość 80% okna, zamknięcie: klik, ✕, Esc; style `.cpv*` w `features.css`). Okładka do podglądu: `cardArtSrc` (to, co załadowała miniatura, inaczej `resolveArt`/opengraph). Uwaga: miniatury klatek skanera mają 200 px szerokości, więc ich powiększenie jest mało ostre.
- **1.30** — Nawigacja i przyciski: lewy spis w Dane — etykiety „Box Topper #n” / „Paczka #n”, kliknięcie zaznacza wybraną pozycję (`dnLock` w `30-data-list.js` na ~1,3 s wyłącza automatyczne podświetlanie przy przewijaniu, więc zaznaczona zostaje klikana sekcja, także gdy jest tuż przy końcu strony). Przyciski „⚙ Ustawienia” (lewy) i „☁ Chmura” (prawy) są razem w nagłówku (`.topbtns` w `index.html`/`features.css`), oba o wysokości 34 px; `#cloudbtn` usunięty z panelu Dane (id bez zmian).
- **1.29** — Usunięty tryb debug (`dbgLine`/`dbgBest`/`psugDebug`, `SETT.dbg`). Cardmarket: rarity wydania dobierana w `cmList` przez `cmRarFor` (z zapisanych danych ripperdeck, dla Retail awaryjnie `RAR[slug]`), a wpisy bez `rar` są uzupełniane w `cmRecord`/`cmSnapAll`. Własna okładka zmieniona w wierszu spisu dotyczy tylko tego wpisu (`artCustom['e:'+id]`, `thumb(c,{eid})`, `openArtDialog(c,eid)`; wartość `'rd'` = wymuś okładkę z ripperdeck mimo własnej na karcie); okładka karty (klucz `ckey`) działa dalej jako fallback. The Best: numer `#N` w żółtej ramce. Dane: lewy spis boxów i paczek (`buildDNav` w `30-data-list.js`, style `.dwrap`/`.kwnav`).
- **1.28** — The Best, historia cen i wykresy podążają za źródłem cen z ⚙ Ustawień: osobne magazyny dla każdego źródła (`PH`: `cp_price_hist_v1` / `cp_price_hist_cm_v1`; `MK`: `cp_market_v1` / `cp_market_cm_v1`, mapa `MK_KEYS`), podmieniane w `setSrc`/`loadStores`. W trybie Cardmarket The Best liczy się lokalnie z danych Cardmarket (`cmFillMK`, bez pobierania stron; rarity: Box Toppers = Nova Rare, reszta dziedziczona z danych ripperdeck, jeśli były pobrane), a historia dodanych kart zapisuje się przy każdym wejściu/odświeżeniu (`cmRecord`, `cmSnapAll`). Ceny bez trendu (tylko najniższa oferta, `_lo`) nie trafiają do rankingu The Best. Tryb debug (`SETT.dbg`): druga linia cen z drugiego źródła przy dodawaniu karty (`psugDebug`), na liście kart (`dbgLine`) i w The Best (`dbgBest`). `getPrices(c,src)` przyjmuje opcjonalne źródło.
- **1.27** — Przycisk „na górę” w prawym dolnym rogu (ścięte rogi, żółta strzałka).
- **1.26** — Ustawienia: przycisk „↻ Odśwież ceny Cardmarket teraz” (próba pobrania z przeglądarki; po sukcesie pytanie o aktualizację dodanych kart). Automat `.github/workflows/cm-data.yml`: codziennie 05:00 UTC pobiera pliki Cardmarket, uruchamia `tools/make_cm_data.py` i zapisuje `js/73-cm-data.js` w repozytorium (można też uruchomić ręcznie: Actions → Run workflow).
- **1.25** — Ikona ⚙ „Ustawienia” (prawy górny róg) z przełącznikiem źródła cen ripperdeck.gg ⟷ Cardmarket; przy zmianie, gdy są dodane karty, okno „Czy aktualizować ceny dodanych kart?” (Tak / Nie / Anuluj; Anuluj i Esc cofają przełącznik); nowe pliki `73-cm-data.js`, `74-pricesrc.js`, `askThree` w `25-dialogs.js`. Zakładka The Best nadal korzysta z danych ripperdeck.
- **1.24** — Menu: główne zakładki TikTok / Skaner / Wideo / The Best / Wiedza / Publiczne / Dane, podmenu TikToka (Licznik v2, Intro, Ikony, Secret); nowe zakładki „Wiedza” (`82-wiedza.js`) i „Publiczne” (placeholder); The Best: filtry jako dropdowny z kafelkami; okno Chmura w nowym wyglądzie; nowe ikony rarity (własny `viewBox` każdej ikony w `RVB`, nowe kolory, rozmiar 20 px). Stare style `.bsfilt/.bsfg/.bsfl` usunięte.
- **1.23** — Zakładka „The Best” (ranking najdroższych wydań, filtry rarity/zestawów, top 5→25, miniaturki wykresu, odświeżanie cen); skaner: nowa paczka trafia do ostatniego boxu jako zwykła paczka, a etykieta „PACZKA #n” liczy się w obrębie boxu (topper osobno); nazwy kopii zapasowych z datą i godziną (`stampName()` w `00-core.js`, np. `6-12-2026-05-39`); z listy „do zrobienia” usunięto poprawkę MP4 dla Firefoksa (właściciel używa Opery) i brakującą kartę (prawdopodobnie set Beta).
- **1.22** — Podział monolitu `index.html` na `css/`, `js/` (28 plików; od 1.23: 29 z `80-best.js`; od 1.24: 30 z `82-wiedza.js`), loader z jedną wersją `APP_VER`; dokumentacja i indeks; `uid` w core; pierwsze wczytanie danych w `99-main.js`.
- 1.21 — Układ „wg boxów”, numeracja topper/paczki w boxie, cofanie, wykres z przełącznikami, e-mail/hasło w logowaniu, wbudowana konfiguracja Firebase.
- 1.20 — Rarity z ściągawką, wideo: ramka i odwracanie kolejności, Licznik v1 jako podkategoria v2, ciemna stopka.
- 1.19 — Zakładki bez nakładania, podgląd klatek (zoom, suwak), ręczne dodawanie kart w skanerze.
