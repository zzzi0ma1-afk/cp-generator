# START-HERE (czytaj pierwszy)

**Projekt:** jednostronicowa aplikacja po polsku (czysty HTML/CSS/JS, bez bundlera, GitHub Pages) — generator banerów/liczników do filmów TikTok z paczek Cyberpunk 2077 TCG, wideo z otwierania paczki, skaner kart, spis i kolekcja kart z cenami, ranking „The Best”, wykresy cen. Dane: `localStorage` + opcjonalnie Firebase; ceny, historię cen, okładki wydań i kolory kart zapisuje codziennie automat GitHub Actions (`data/`, `js/73-cm-data.js` — nie edytować ręcznie).

## Kolejność pracy (obowiązkowa)
1. Przeczytaj ten plik.
2. **Natychmiast przeczytaj `CO-GDZIE.md`** — zanim zaczniesz jakiekolwiek zadanie. To pełna dokumentacja techniczna (struktura, funkcje, dane, zasady).
3. Na podstawie obu plików ustal, gdzie są potrzebne elementy (tabele „Pliki JS” i „Gdzie jest dana funkcja”; numery linii funkcji: `docs/INDEKS.md`).
4. Otwieraj **tylko** pliki związane z zadaniem (fragmenty: `grep -n`, `sed -n`). Nie otwieraj w całości plików z długimi liniami: `js/34-collection-art.js`, `js/51-pack-art.js`, `js/73-cm-data.js`, `js/20-cards-data.js`, `css/fonts.css`.
5. Jeśli dokumentacja nie ma potrzebnej informacji, sprawdź odpowiedni kod — nie analizuj całego projektu.

## Zasady edycji
- Zmieniaj tylko to, czego dotyczy zadanie; nie przepisuj całych plików bez konieczności.
- Zachowaj styl, wygląd i działanie; nie usuwaj funkcji bez wyraźnej zgody.
- Nie rozdrabniaj kodu na małe pliki. Nowy plik tylko z konkretną korzyścią.
- Wszystkie pliki JS to zwykłe skrypty o wspólnym zasięgu; nowy plik dopisz do listy `F` w `index.html` (kolejność ma znaczenie). Brak `import/export`.
- Dane zapisuj przez `saveD()`; okienka przez `askConfirm/askAlert`. UI po polsku.
- Każde wydanie: zwiększ `APP_VER` w `index.html` i dopisz wpis w `docs/CHANGELOG.md`.
- Po zmianie sprawdź składnię i zależności; sprawdź stronę w przeglądarce (konsola bez błędów, `window.__ready`, numer wersji) i — jeśli jest Node — testy z `tools/` (komendy w `CO-GDZIE.md` §11). Nie deklaruj testów, których nie wykonałeś.
- Jeśli nie jesteś pewien — sprawdź kod, nie zgaduj.

## Jak oddawać zmiany
- **Z dostępem do repozytorium (git):** commit + `git push origin main` (najpierw `git pull` — automat codziennie commituje dane). Strona aktualizuje się sama; po pushu sprawdź na żywo numer wersji i działanie zmiany.
- **Bez dostępu (np. czat):** zwracaj **tylko pliki zmienione lub nowe**, każdy **w całości**, w jednym ZIP z zachowaniem folderów (np. `js/80-best.js`, `docs/CHANGELOG.md`). Właściciel wgrywa je przeciągając **foldery** (patrz `README.md`).
- Na końcu podaj krótką listę: zmienione pliki, nowe pliki, najważniejsze zmiany, wynik sprawdzenia, nierozwiązane problemy.

## Aktualizacja dokumentacji
Aktualizuj `CO-GDZIE.md` tylko wtedy, gdy zmiana wpływa na informacje w nim zawarte:
- dodajesz/usuwasz/przenosisz plik → zmień strukturę (§3) i tabelę plików JS;
- zmieniasz miejsce funkcji → zmień §4 (i §3);
- zmieniasz działanie ważnego mechanizmu → zmień opis (§7);
- zmieniasz klucze `localStorage`/model danych → §9;
- dodajesz funkcję → krótko: gdzie jest i jak działa;
- zmieniasz źródła danych lub wdrażanie → §8 / §13.
Po zmianie struktury lub funkcji uruchom `python3 tools/make_index.py` (odświeża `docs/INDEKS.md`). Nie dopisuj do dokumentacji rzeczy, które nie istnieją w kodzie, i nie zmieniaj jej bez potrzeby.
