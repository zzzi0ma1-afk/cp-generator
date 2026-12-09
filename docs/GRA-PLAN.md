# Strona główna + gra online — burza mózgów i plan (12.2026)

## 1. Nazwa zakładki z grą — kandydaci

| Nazwa | Plusy | Minusy |
|---|---|---|
| **Afterlife** ✅ | Kultowy bar najemników z Night City — tam się „gra o gigi”; krótka, klimatyczna, łatwa do zapamiętania i do linku (`#/afterlife`) | Osoba spoza uniwersum nie wie od razu, że to gra → dopisek „Graj online” pod nazwą |
| Arena | Każdy rozumie | Bezbarwna, wszędzie jest „arena” |
| Night City Live | Klimat + „na żywo” | Długa |
| Gig Wars | Nawiązuje do mechaniki gigów | Brzmi jak inna gra |
| Symulator / Emulator | Precyzyjna | Techniczna, nie zachęca |
| Netrunning | Klimat | Myli się z kartami „Netrunner” |

**Wybór: „Afterlife”** z podpisem „Graj online”. W menu ikona kości d20.

## 2. Strona główna („Start”, pierwsza od lewej)

Cel: nowa osoba w 10 sekund wie, co tu jest, i ma ochotę założyć konto.

Pomysły (zrobione ✅ / później ⏳):
- ✅ Hero: duży nagłówek + 2 przyciski: „Załóż darmowe konto” i „Zagraj w Afterlife”.
- ✅ Okno z **pokazową partią**: dwie strony stołu, karty wjeżdżają, atak, kradzież giga, licznik gigów 0→7, zwycięstwo — pętla, bez interakcji (zachęta do gry).
- ✅ Kafle funkcji: Kolekcja i Binder, Ceny z Cardmarketu, Skaner kart z kamery, Profil publiczny i odznaki, Afterlife.
- ✅ Liczby na żywo: liczba kart w bazie, wartość Twojej kolekcji (jeśli jest), liczba profili publicznych.
- ✅ „Jak zacząć w 3 krokach” (konto → dodaj karty → graj).
- ✅ Karuzela najdroższych kart dnia (z danych cen).
- ⏳ Opinie/społeczność, ranking tygodnia z Afterlife.

## 3. Afterlife — gra

Menu główne gry:
- ✅ **Graj z botem** (3 poziomy: Łatwy / Średni / Trudny).
- ⏳ **Graj ze znajomym** — pokój z kodem przez Firestore (ruchy jako dokumenty; reguły bezpieczeństwa jak dla nicków).
- ⏳ **Graj rankingowo** — dobieranie po ELO, sezon miesięczny; wymaga trybu online.
- ✅ **Talie** — kreator talii: 3 Legendy + 40–50 kart, limit 3 kopii, limit RAM wg Legend (zasady oficjalne). Gotowe talie startowe w 4 kolorach.
- ✅ **Sklep** — paczki cyfrowe za **ED** (Eddies w grze), osobno od prawdziwej kolekcji i binderów.
- ✅ **Nagrody**: codzienne wejście (seria dni = większa nagroda), 3 dzienne zadania (wygraj partię, zagraj 10 jednostek, ukradnij 5 gigów…), nagroda za wygraną z botem.
- ✅ **Kolekcja cyfrowa** — na start wszystkie karty odblokowane (prośba), paczki dają duplikaty → można je **sprzedać za ED** (tak powstaje ekonomia), a później wprowadzić tryb „tylko zdobyte karty”.
- ✅ **Tłumaczenie kart** (przełącznik PL/EN): podstawia polski opis, ale **nie tłumaczy** nazw akcji i słów kluczowych: GO SOLO, CALL, PLAY, ATTACK, DEFEATED, SPEND, QUICK, BLOCKER, ADRENALINE, nazw typów (Program, Gear, Unit, Legend) ani klasyfikacji (ARASAKA, MERC…).

Zasady silnika — wg gosolo.pl/zasady i /pelne-zasady (tłumaczenie oficjalnych Comprehensive Rules):
- talia 40–50 + 3 Legendy, ręka 6, 1 mulligan; kości d4–d12 + d20 w fixerze;
- tura: wygrana przy 7+ gigach na starcie tury → odświeżenie → dobranie → rzut kością z fixera (d20 na końcu);
- faza główna: sprzedaj 1 kartę (Sell → Eddie), przywołaj Legendę (1 €$), zagrywaj, atakuj (tylko zużyte jednostki albo strefę gigów);
- walka na siłę, remis = obie giną; kradzież: 1 gig + 1 za każde 10 siły; Blocker przekierowuje (bez kradzieży);
- dogrywka, gdy kości się skończą.

Efekty kart: 154 karty z danymi z API netdeck.gg (`data/game-cards.json`, narzędzie `tools/update_game_cards.py`).
Każda karta ma skrypt efektu w `js/86-game-cards.js`; karty bez skryptu działają jako „wanilia” (koszt + siła + słowa kluczowe), a ich tekst pokazuje się w podglądzie.

## 4. Kolejność prac
1. Adresy zakładek ✅ (2.35)
2. Dane kart + silnik zasad + bot (Łatwy/Średni) ✅
3. Lobby, talie startowe, kreator talii, sklep, ED, nagrody dzienne ✅
4. Strona główna z pokazową partią ✅
5. Tłumaczenia PL ✅
6. ⏳ Gra ze znajomym (Firestore), ranking, więcej skryptów kart, animacje stołu
