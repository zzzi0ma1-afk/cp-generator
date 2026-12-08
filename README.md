# Generator banera // Cyberpunk TCG

Strona statyczna (GitHub Pages) + opcjonalna synchronizacja Firebase + codzienny zapis cen kart w repozytorium (GitHub Actions).

**AI i programiści: zacznij od `START-HERE.md`, potem `CO-GDZIE.md`** (struktura, funkcje, dane, zasady). Indeks funkcji: `docs/INDEKS.md`; historia zmian: `docs/CHANGELOG.md`.

## Wdrożenie na GitHub Pages
1. Rozpakuj ZIP.
2. W repozytorium: **Add file → Upload files**, przeciągnij **zawartość** rozpakowanego folderu (w tym foldery `css`, `js`, `data`, `assets`, `docs`, `tools`, `.github` oraz plik `.nojekyll`). Zachowaj foldery — luźne pliki w katalogu głównym są ignorowane. **Commit changes.**
3. Settings → Pages: Source = branch `main`, folder `/ (root)`.
4. Settings → Actions → General → Workflow permissions: **Read and write permissions**.
5. Actions → „Ceny kart” → **Run workflow** (potem działa codziennie samo).
6. Po 1–2 minutach otwórz stronę, odśwież (Ctrl+F5); w prawym dolnym rogu jest numer wersji (np. v1.41).
