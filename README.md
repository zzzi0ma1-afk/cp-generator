# Generator banera // Cyberpunk TCG

Strona statyczna (GitHub Pages) + opcjonalna synchronizacja Firebase + codzienny zapis cen kart w repozytorium (GitHub Actions).

**Co gdzie jest → `CO-GDZIE.md`** (start tutaj). Szczegóły dla programisty: `docs/DOKUMENTACJA.md`, indeks funkcji: `docs/INDEKS.md`.

## Wdrożenie na GitHub Pages
1. Rozpakuj ZIP na komputerze.
2. W repozytorium: **Add file → Upload files** i przeciągnij **zawartość** rozpakowanego folderu (index.html, foldery css, js, data, docs, tools, plik `.nojekyll` oraz folder `.github`). Zatwierdź (**Commit changes**). Istniejące pliki zostaną nadpisane. Pliki muszą trafić do tych samych folderów co w ZIP-ie (np. `js/80-best.js`, a nie `80-best.js` w głównym katalogu).
3. Settings → Pages: Source = branch `main`, folder `/ (root)`.
4. Settings → Actions → General → Workflow permissions: **Read and write permissions** (inaczej automat nie zapisze cen).
5. Zakładka **Actions** → „Ceny kart” → **Run workflow** (pierwsze uruchomienie ręczne; potem działa samo codziennie).
6. Po 1–2 minutach otwórz stronę i odśwież (Ctrl+F5). W prawym dolnym rogu widać numer wersji (np. v1.40).
