# Generator banera // Cyberpunk TCG

Strona statyczna (GitHub Pages) + opcjonalna synchronizacja Firebase.

## Wdrożenie na GitHub Pages
1. Rozpakuj ZIP na komputerze.
2. W repozytorium: **Add file → Upload files** i przeciągnij **zawartość** rozpakowanego folderu (index.html, foldery css, js, docs, tools oraz plik .nojekyll). Zatwierdź (**Commit changes**). Istniejące pliki zostaną nadpisane.
3. Settings → Pages: Source = branch `main`, folder `/ (root)`.
4. Po 1–2 minutach otwórz stronę i odśwież (Ctrl+F5). W prawym dolnym rogu widać numer wersji (np. v1.22).

## Dokumentacja
Opis struktury, modelu danych i zasad pracy: `docs/DOKUMENTACJA.md`. Indeks funkcji: `docs/INDEKS.md` (generowany: `python3 tools/make_index.py`).
