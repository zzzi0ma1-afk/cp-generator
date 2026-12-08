# CO GDZIE JEST (wersja 1.40)

## 1. Co się zmieniło w tej paczce
**Ceny wszystkich kart zapisują się na serwerze (w repozytorium GitHub), a nie w przeglądarce.**
Wyczyszczenie cache nic nie kasuje: aplikacja przy każdym wejściu czyta plik z historią ze strony.

| Co | Gdzie | Po co |
|---|---|---|
| Automat codzienny | `.github/workflows/prices.yml` | Co dzień 05:30 UTC pobiera ceny Cardmarket i dopisuje je do historii (można też odpalić ręcznie w Actions). |
| Historia cen | `data/price-history.json` | Ceny **wszystkich** kart (zapisywane tylko przy zmianie ceny). Plik startowy ma stan z 7.12.2026. |
| Skrypt dopisujący | `tools/update_history.py` | Dopisuje dzisiejsze ceny do historii (uruchamia go automat). |
| Czytanie historii w aplikacji | `js/75-history-srv.js` | Wczytuje `data/price-history.json`, łączy z historią lokalną, rysuje wykres w szczegółach karty. |
| Cena „na dziś” | `js/73-cm-data.js` | Też odświeżana automatem (jak dawniej). |

**Gdzie zobaczysz wykresy:**
- **The Best** — miniaturka wykresu przy każdej z top kart (klik = duży wykres) oraz nowe pole „**Wykres ceny dowolnej karty**” (wpisz nazwę).
- **Konto → Kolekcja** — kliknij dowolną kartę (także nieposiadaną): w szczegółach jest sekcja „Historia ceny” z wykresem, a wybór wydania w liście „Wydania i ceny” przełącza wykres na to wydanie.
- **Konto → Dodaj karty** — plakietka „cena przy dodaniu → obecna” i wykres zmiany ceny oraz wykres bilansu korzystają teraz z danych serwera.

**Ważne:** Cardmarket nie udostępnia cen z przeszłości, więc historia zaczyna się w dniu pierwszego uruchomienia automatu i rośnie z każdym dniem. Wykres pojawia się, gdy są co najmniej 2 dni danych (przy pierwszym uruchomieniu — po kolejnym dniu). Wcześniejsza historia zapisana w Twojej przeglądarce (jeśli jeszcze jest) jest dołączana przed danymi serwera.

## 2. Poprawka układu plików
W poprzednim ZIP-ie pliki `28-rarity.js`, `34-collection.js`, `51-pack-open.js`, `80-best.js` i `features.css` leżały w głównym katalogu (to były **nowsze** wersje), a strona ładowała **stare** z `js/` i `css/`. Teraz są na właściwych miejscach — nic nie trzeba przenosić.
**Przy wgrywaniu na GitHub usuń z głównego katalogu repozytorium te luźne pliki** (`28-rarity.js`, `34-collection.js`, `51-pack-open.js`, `80-best.js`, `features.css`), jeśli tam jeszcze są — aplikacja ich nie używa.

## 3. Jak uruchomić zapis cen (jednorazowo)
1. Wgraj zawartość tego ZIP-a do repozytorium (razem z folderem `.github` i plikiem `.nojekyll`). Jeśli przeciąganie folderu `.github` się nie uda: **Add file → Create new file**, w nazwie wpisz `.github/workflows/prices.yml` i wklej zawartość pliku.
2. **Settings → Actions → General → Workflow permissions → Read and write permissions → Save.**
3. **Actions → „Ceny kart” → Run workflow.** Zielony ptaszek = działa; w repozytorium pojawi się commit „Ceny Cardmarket RRRR-MM-DD”.
4. Dalej już samo, codziennie. Stan widać w The Best: napis „Historia z serwera: … zbierana od …”.
Jeśli w Actions jest czerwony krzyżyk: najczęściej brak uprawnień zapisu (krok 2) albo Cardmarket chwilowo niedostępny — wystarczy uruchomić ponownie.

## 4. Mapa katalogów
- `index.html` — struktura strony, numer wersji (`APP_VER`), lista ładowanych plików JS.
- `css/` — style (`base.css`, `features.css`, `fonts.css`).
- `js/` — kod aplikacji (pliki ładowane po kolei wg numeru). Najważniejsze dla cen: `24-prices.js`, `26-price-history.js`, `33-chart.js`, `73-cm-data.js`, `74-pricesrc.js`, `75-history-srv.js`, `80-best.js`, `34-collection.js`.
- `data/` — dane zapisywane automatem (historia cen).
- `tools/` — skrypty: `make_cm_data.py`, `update_history.py`, `make_index.py`, testy.
- `.github/workflows/` — automat Actions.
- `docs/DOKUMENTACJA.md` — pełna dokumentacja (mapa plików, model danych, dziennik zmian); `docs/INDEKS.md` — gdzie jest każda funkcja.
