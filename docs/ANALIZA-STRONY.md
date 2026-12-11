# Analiza strony CP Generator (8.12.2026, wersja 1.49)

Przegląd strony na żywo (desktop 800 px i telefon 375 px), jako nowy użytkownik bez danych.

## Najważniejsze wnioski (TL;DR)

1. **Strona nie mówi, czym jest.** Nagłówek to „Generator banera // Cyberpunk TCG”, a najmocniejsze funkcje to kolekcja, ceny i statystyki kart. Nowa osoba nie wie, od czego zacząć.
2. **Kolejność zakładek jest „od twórcy”, nie „od użytkownika”.** TikTok, Skaner i Wideo są pierwsze, a Konto (kolekcja) jest na końcu, po prawej.
3. **Na telefonie menu jest ucięte** („IDEO”, „WIED”). Nie widać, że da się je przewijać, a Konto jest ukryte za krawędzią.
4. **Dużo tekstu technicznego** (opisy pod zakładkami, stopka o MP4/PNG i eksporcie) widać wszędzie, nawet gdy nie dotyczy danej zakładki.
5. **Brak „haczyka” powrotu.** Nie ma powiadomień o zmianie cen, celów kolekcji ani osiągnięć, czyli powodów, żeby wrócić jutro.

## Co dodać (najlepsze pomysły, od największego efektu)

| # | Pomysł | Dlaczego | Trudność |
|---|---|---|---|
| 1 | **Strona startowa / Pulpit**: wartość kolekcji, zmiana od wczoraj, top 3 wzrosty i spadki rynku, szybkie „+ Dodaj kartę” | Pierwszy ekran od razu pokazuje wartość, a nie formularz licznika | średnia |
| 2 | **Lista życzeń (Wishlist)** z ceną docelową i oznaczeniem „tanieje / osiągnęła cenę” | Powód do codziennych odwiedzin | średnia |
| 3 | **Cele i postęp kolekcji**: „Komplet Retail 87/153”, paski postępu per zestaw i rarity, odznaki (pierwsza Legenda, 100 kart, pełny kolor) | Dopamina i poczucie postępu | mała–średnia |
| 4 | **Udostępnianie profilu linkiem** (`?u=nick`) i obrazek profilu do social (PNG z nickiem, wartością, top kartą) | Ludzie sami reklamują stronę | średnia |
| 5 | **Porównanie z innym kolekcjonerem / wymiany**: „masz duplikaty, których mi brakuje” | Społeczność wokół Publicznych | duża |
| 6 | **Alerty cenowe** (lokalnie przy wejściu: „3 Twoje karty zdrożały o >10%”) | Szybka korzyść | mała |
| 7 | **Skanowanie aparatem jako główny sposób dodawania na telefonie** (1 przycisk) | Wpisywanie nazw na telefonie męczy | średnia (skaner już jest) |
| 8 | **PWA**: instalacja na ekranie głównym, ikonka, działa offline | Strona zachowuje się jak aplikacja | mała |
| 9 | **Ranking Publicznych** (największa wartość, najwięcej unikalnych, najlepszy bilans paczek) | Rywalizacja | mała, gdy reguły Firestore są gotowe |
| 10 | **Kalkulator „czy opłaca się otworzyć box”** (oczekiwana wartość paczki z rozkładu rarity i cen) | Unikalna treść, dobra do TikToka | średnia |
| 11 | **Więcej poradników w Wiedzy** (rarity i jak je rozpoznać, jak sprzedawać na Cardmarket, podróbki) | Ruch z Google | mała (treść) |
| 12 | **Wersja angielska** (przełącznik PL/EN) | Gra jest globalna, Cardmarket to cała Europa | duża |

## Co ulepszyć

- **Onboarding**: przy pustej kolekcji zamiast „Kolekcja jest pusta…” dać 3 kroki z przyciskami: „1. Dodaj pierwszą kartę → 2. Zobacz wartość → 3. Zrób film na TikToka”.
- **Dodaj karty**: duży pusty podgląd „?” jest przed formularzem (na telefonie zajmuje cały ekran). Podgląd powinien być mały, obok pola „Karta”, i pojawiać się dopiero po wyborze karty.
- **Ceny**: przy każdej cenie pokazywać datę i źródło małym tekstem (już częściowo jest w The Best), a przy statystykach podawać kwoty w zł i €.
- ~~**The Best**: na górze wpisy z obrazkami ładują się z opóźnieniem. Dobrze byłoby dodać szary „szkielet” karty zamiast pustej ramki. Wykres mógłby mieć oś czasu i tooltip.~~ (szkielet miniatur - 2.96)
- **Wiedza**: nad gotowym artykułem wciąż wisi baner „COMING SOON”. Trzeba go usunąć albo zamienić na „Więcej poradników wkrótce” na dole.
- **Stopka** (MP4, PNG, eksport, import) powinna być tylko w ⚙ Ustawieniach albo zwinięta do „Kopia danych ▾”.
- **Szybkość**: ładuje się 40+ plików JS naraz. Można dzielić je na „kolekcja” i „wideo/TikTok” i ładować te drugie dopiero po wejściu w zakładkę (`F` w `index.html`).
- **SEO/udostępnianie**: dodać tytuł strony, `og:image` i opis (teraz w karcie przeglądarki jest „Generator banera — licznik kwoty”).

## Co zmienić

- **Nazwa i nagłówek**: np. „CP Collector // Cyberpunk TCG” albo „Cyberpunk TCG — kolekcja i ceny”. „Generator banera” zostaje jako zakładka dla twórców.
- **Kolejność zakładek**: Kolekcja (Konto) → The Best (Rynek) → Publiczne → Wiedza → Narzędzia twórcy (TikTok, Wideo, Skaner w jednym menu).
- **Zakładka „Konto”** to w praktyce „Moja kolekcja”. Nazwa „Konto” sugeruje logowanie i ustawienia.
- **Teksty instrukcji** pod zakładkami skrócić do jednej linii z ikonką „?”, która rozwija pełny opis.

## Telefon — analiza (szczegóły i wdrożenie w drugiej części)

Problemy widoczne na 375 px:
1. Górne menu przewija się poziomo i jest ucięte z obu stron. Nie ma dolnego paska nawigacji, który jest standardem w aplikacjach mobilnych.
2. Nagłówek z tytułem, ⚙ i Chmurą zajmuje ~90 px, a nic nie daje użytkownikowi.
3. Konto → Dodaj karty: najpierw ogromny pusty podgląd, formularz dopiero niżej.
4. Kolekcja: 4 pełnoszerokie panele filtrów przed pierwszą kartą. Pusta kolekcja ma tekst ściśnięty w wąskiej kolumnie.
5. The Best: 2 przyciski, wyszukiwarka i 2 filtry zajmują cały pierwszy ekran.
6. Pola „liczbowe” licznika (TikTok) w jednej kolumnie, czyli bardzo długie przewijanie.
7. Przyciski i pola są małe względem palca w niektórych miejscach (chipy, strzałki).

## Zrobione 8/9.12.2026 (wersje 1.50–2.20)

- Telefon: dolny pasek (Kolekcja z avatarem, Rynek, Publiczne, Wiedza, Więcej), arkusz „Więcej” (TikTok, Wideo, Skaner, Ustawienia, Chmura, eksport/import), niski nagłówek z nazwą sekcji, podzakładki Konta w jednej linii + przesuwanie palcem, Dodaj karty z polem „Karta” na górze, filtry pod jednym przyciskiem (Kolekcja, Rynek), karty 2 w rzędzie, niższy ranking Rynku, szczegóły karty na pełnym ekranie z przewijaniem palcem między kartami, skaner i eksport w siatce, pola licznika w 2 kolumnach, większe pola dotyku, opisy skrócone do 2 linii.
- Wszędzie: PWA (instalacja na ekranie głównym), nowy tytuł i opis strony, powitanie w pustej kolekcji (3 kroki), lista życzeń (♥), Publiczne: sortowanie i link do profilu, usunięty baner „Coming soon” w Wiedzy, poprawka „null” w podglądzie karty.
- 1.55–1.60: lista życzeń w Chmurze + cena docelowa (zielone ♥ gdy karta potaniała), pasek „% kompletu” w profilu, 13 odznak w Statystykach (też w profilu publicznym i sortowaniu), service worker (instalacja i offline), wibracja po dodaniu karty, opcje kolekcji w panelu filtrów.
- 1.61–1.64: nowa osoba na telefonie startuje od powitania, przypomnienie o Chmurze gdy kolekcja jest tylko w przeglądarce, „+ Dodaj do kolekcji” w szczegółach karty, kartkowanie Bindera palcem.
- 1.65–1.67: poprawka szerokości dla telefonów 320 px (sprawdzone wszystkie zakładki na 320 i 375 px), bezpieczny obszar iPhone (notch), poradniki „Sprzedaż kart: wycena i wysyłka” i „Rodzaje sleeves’ów” (1.68).
- 1.69–1.72: okno „Co nowego” raz po aktualizacji, wartość kolekcji + zmiana z 7 dni w Kolekcji, poprawka pustego „Profilu” po przeładowaniu, systemowe „Wstecz” w telefonie zamyka okna zamiast wychodzić ze strony.
- 1.73–1.79: wykres bilansu i przyciski spisu na telefonie, klawiatura „Dalej/Gotowe/Szukaj” bez autokorekty, znacznik pozycji karty nie zasłania treści, klikalna linia listy życzeń (filtr), „Zainstaluj jako aplikację” w Więcej (Android + instrukcja iPhone), ✕ w wyszukiwarkach, cały wiersz Rynku otwiera kartę.
- 1.80–1.87: Statystyki „Do kompletu” (koszt brakujących, najtańsze), pomocnik wymiany w Publicznych (co ktoś ma, a Tobie brakuje ⇄ Twoje duplikaty), kopiowanie list „Szukam…”/„Mam na wymianę…”, odświeżone „Co nowego”, pasek „Brak internetu”, poradnik „Jak korzystać z CP Generatora”.
- 1.88–1.93: usunięty napis „null” w oknie Chmury (sprawdzone wszystkie zakładki), szukanie po nicku w Publicznych, cena „od €X” przy brakujących kartach w Liście, link do karty `?c=` + „Udostępnij kartę”, czytelniejszy drobny tekst na telefonie, mniejszy przycisk „do góry”.
- 1.94–1.97: cena „od €X” w podpowiedziach przy dodawaniu karty, bieżący wynik paczki pod „Paczka nr” (karty, wartość, bilans), zielona kropka na „Kolekcja” gdy karta z listy życzeń jest w cenie docelowej, filtr Rynku „Wszystkie / Mam / Nie mam”; 1.98–1.99: zaproszenie do profilu publicznego, cena „od €X” na kafelkach brakujących kart; 2.00: wykres wartości kolekcji z 30 dni w Statystykach; 2.03: „♡ do listy życzeń” w Rynku; 2.04–2.05: „Szukaj” na klawiaturze chowa klawiaturę, „Udostępnij mój profil” w Profilu; 2.06: „Ruchy cen — 7 dni” w Rynku (najwięcej zyskały / straciły); 2.07: przełącznik 2/3 kart w rzędzie w Kolekcji na telefonie; 2.08–2.11: wibracja tylko po udanym dodaniu karty (bez podwójnej), przyklejony i niższy pasek wyszukiwania w Kolekcji; 2.20: narzędzia twórcy i pobieranie cen tylko dla właściciela, unikalne nicki, „Zaloguj / Zarejestruj”, poprawki Dodaj kartę / boxów / Bindera 2×4 / skanera na telefonie, przypinanie odznak, licznik w WebM i MOV.
- Podgląd przed/po: `docs/podglad-mobile/index.html` (lokalnie, poza repozytorium).

## Zostało (propozycje na kolejne kroki)

- ~~Pulpit/strona startowa~~ - zrobione (zakładka Start: „Twoja kolekcja dziś”, Karta dnia, Co nowego).
- Powiadomienia push o cenie docelowej (wymaga serwera).
- ~~Kalkulator opłacalności boxa~~ - zrobione w 2.83 (Statystyki → „Czy opłaca się otwierać paczki?” → Kalkulator boxa).
- Wersja angielska.
- Kolejność zakładek na komputerze (Kolekcja pierwsza) i zmiana nazwy „Generator banera” — wymaga Twojej decyzji.
