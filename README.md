# Generator banera // Cyberpunk TCG

Strona statyczna (GitHub Pages) + opcjonalna synchronizacja Firebase + codzienny zapis cen kart w repozytorium (GitHub Actions).

**AI i programiści: zacznij od `START-HERE.md`, potem `CO-GDZIE.md`** (struktura, funkcje, dane, zasady). Indeks funkcji: `docs/INDEKS.md`; historia zmian: `docs/CHANGELOG.md`.

## Wdrożenie (GitHub Pages)
Strona publikuje się sama z gałęzi `main` (folder `/ (root)`) po każdym commicie - po 1-2 minutach odśwież stronę (Ctrl+F5); w prawym dolnym rogu jest numer wersji (`APP_VER`).

**Zalecane: git** - `git pull`, zmiany, `git commit`, `git push origin main`.

**Ręcznie przez przeglądarkę** (Add file → Upload files): przeciągaj z Eksploratora **całe foldery** (`js`, `css`, `data`, `docs`, `tools`), a nie pliki z ich wnętrza - pliki wrzucone luzem trafiają do katalogu głównego i aplikacja ich nie widzi (ładuje stare z folderów). Ukryte `.github/workflows/prices.yml` i `.nojekyll` utwórz przez **Add file → Create new file**, wpisując pełną ścieżkę jako nazwę.

**Automat „Ceny kart”** (`.github/workflows/prices.yml`, codziennie 05:30 UTC) zapisuje ceny Cardmarket, historię cen, numery i okładki wydań z ripperdeck.gg oraz kolory kart (szczegóły: `CO-GDZIE.md` §8). Jednorazowo: Settings → Actions → General → Workflow permissions = **Read and write permissions**, potem Actions → „Ceny kart” → **Run workflow**.
