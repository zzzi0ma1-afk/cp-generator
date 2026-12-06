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
| `js/31-counter-generator.js` | Generowanie liczników dla paczki (`genPack`, `genPanel`), ZIP. |
| `js/32-data-backup.js` | Eksport/import samego spisu (JSON/CSV), czyszczenie. |
| `js/40-scanner.js` | Skaner: OCR (Tesseract.js z CDN), dopasowanie nazw, odczyt numeru, `renderScan`, `addScanned`. |
| `js/41-scanner-video.js` | Skaner nagrań: tryb ręczny (podgląd po pauzie, zoom, suwak) i auto (`buildItems`). |
| `js/50-scene-pack-video.js` | Zakładka „Wideo” (`renderPack`) + **rejestr scen `scenes`**, przełączanie zakładek, pętla `loop`. |
| `js/60-export.js` | Eksport PNG/MP4/GIF/APNG, `download()`. |
| `js/70-cloud.js` | Firebase: logowanie, synchronizacja, okno „☁ Chmura”. |
| `js/71-backup-all.js` | Eksport/import wszystkiego (dane + ustawienia + obrazy). |
| `js/72-settings.js` | Zapamiętywanie pól formularzy (`SETT`), „Przywróć domyślne”. |
| `js/80-best.js` | Zakładka „The Best”: ranking najdroższych wydań kart (dane rynkowe `MK` z ripperdeck.gg), filtry rarity i zestawów, „Pokaż więcej” (5→25), miniaturki wykresu cen, przyciski pobierania/odświeżania cen. |
| `js/99-main.js` | START: wczytanie danych, ustawienia, pętla, `cloudBoot`, `window.__ready`. |
| `tools/make_index.py` | Generuje `docs/INDEKS.md`. |
| `tools/smoke-test.js`, `tools/test-boxes-undo-chart.js` | Testy Playwright (patrz „Testowanie”). |

## 5. Zakładki i sceny
Zakładki (`data-tab`): `v2` (Licznik v2), `intro`, `counter` (Licznik v1, ukryta), `icons`, `secret`, `scan` (Skaner), `pack` (Wideo), `best` (The Best), `data` (Dane). Przełączanie: `50-scene-pack-video.js` (handler `.tab`), lista paneli `tab-…`.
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
| `cp_cloud_cfg` | własna konfiguracja Firebase (opcjonalnie; domyślna wbudowana) |

**Wpis (`D.entries[]`)**: `{id (unikalna liczba z uid()), pack, name, slug|null, ps ('numer|zestaw' wybranego wydania), rar, price (€), ts}`. Kolejność w tablicy = kolejność w paczce.
**`D.meta`**: `D.meta[idPaczki] = {type:'pack'|'topper', cost (zł, brak = domyślny; topper domyślnie 0), box (id boxu), name, gstart, gscene, gfmt}`; `D.meta._boxes = {idBoxu: {name, icon(data URL)}}`. Paczka istnieje, gdy ma wpisy **lub** wpis w `D.meta`. Numeracja „PACZKA #n / BOX TOPPER #n” liczona w obrębie boxu i rodzaju (`packOrd`, `plabel`). Brak boxów → `ensureBoxes()` zakłada jeden box ze wszystkimi paczkami.
**Chmura** (`70-cloud.js`): `users/{uid}/e/{id}` (wpisy, pole `o` = kolejność), `users/{uid}/a/{klucz}` (własne okładki `{u}`), `users/{uid}/m/packs` (`{json}` = `D.meta`), `users/{uid}/m/settings` (`{json}` = `SETT`). Synchronizowane zmiany idą przez `saveD()`/`persistSettings()`/`saveArtCustom()` → `cloudDirty()`. Historia cen, rarity i indeks numerów nie są synchronizowane (lokalne).

## 7. Częste zadania — gdzie zmieniać
- Wygląd wiersza karty w DANE → `entryRow` (`30-data-list.js`) + `css/features.css`/`base.css`.
- Widok „wg boxów” → `renderBoxes`, `boxBlock`, `packBlock2` (`29-boxes-undo.js`). Stary widok „wg paczek” → `renderD0` w `30-data-list.js`.
- Dodawanie karty / cena z ripperdeck.gg → `24-prices.js` (`addEntry`, `suggestPrice`, `parsePrintings`). Okładki → `22-art.js`.
- Wykres bilansu → `drawChart`; wykres zmiany ceny karty → `openPriceChart` (`26-price-history.js`).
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
- **1.23** — Zakładka „The Best” (ranking najdroższych wydań, filtry rarity/zestawów, top 5→25, miniaturki wykresu, odświeżanie cen); skaner: nowa paczka trafia do ostatniego boxu jako zwykła paczka, a etykieta „PACZKA #n” liczy się w obrębie boxu (topper osobno); nazwy kopii zapasowych z datą i godziną (`stampName()` w `00-core.js`, np. `6-12-2026-05-39`); z listy „do zrobienia” usunięto poprawkę MP4 dla Firefoksa (właściciel używa Opery) i brakującą kartę (prawdopodobnie set Beta).
- **1.22** — Podział monolitu `index.html` na `css/`, `js/` (28 plików; od 1.23: 29 z `80-best.js`), loader z jedną wersją `APP_VER`; dokumentacja i indeks; `uid` w core; pierwsze wczytanie danych w `99-main.js`.
- 1.21 — Układ „wg boxów”, numeracja topper/paczki w boxie, cofanie, wykres z przełącznikami, e-mail/hasło w logowaniu, wbudowana konfiguracja Firebase.
- 1.20 — Rarity z ściągawką, wideo: ramka i odwracanie kolejności, Licznik v1 jako podkategoria v2, ciemna stopka.
- 1.19 — Zakładki bez nakładania, podgląd klatek (zoom, suwak), ręczne dodawanie kart w skanerze.
