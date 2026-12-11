# AFTERLIFE — plan prac (sesja 9–10.12.2026)

Polecenie użytkownika (9.12.2026, ok. 23:05):
- Pracować TYLKO nad zakładką Afterlife (gra). Cel: gra ma wyglądać i działać jak naprawdę dobra, wciągająca gra, nie jak strona — może być „okno gry”.
- Kolejność: grywalność → animacje → intuicyjność; potem burza mózgów, co jeszcze ulepszyć, i wdrażanie.
- Limit: pracować do 95% limitu 5-godzinnego (nie trzeba publikować), potem czekać na odświeżenie o 1:40 (00:40 UTC),
  potem znowu pracować do 95%, wtedy OPUBLIKOWAĆ (commit + push, wersja + changelog + CO-GDZIE + make_index)
  i zaplanować wyłączenie komputera za 5 min (`shutdown /s /t 300`).

## Zadania
1. [x] Znacznik LAG: w stylu naszego przycisku (żółty, ucięte rogi), w lewym górnym rogu karty, wystaje do połowy nad kartę i do połowy w lewo, napis „LAG”.
2. [x] Tryb okna gry: partia na pełnym oknie (fixed, ukrywa stronę), przycisk pełnego ekranu, własny pasek u góry (logo, tura, ED, PL, zgłoś, wyjście).
3. [x] Animacje: FLIP ruchu kart między renderami (ręka→pole, obrót zużycia), baner „TWOJA TURA / TURA RYWALA”, rzut kością (kręcąca się kość), atak (karta skacze do celu), walka (wstrząs, rozbłysk, pokonana karta zanika do trasha), kradzież giga (kość leci na drugą stronę), dobieranie (karta wjeżdża z talii).
4. [x] Intuicyjność: podpowiedź fazy/akcji („Co możesz teraz zrobić”), podświetlanie kart, które można zagrać/atakować, licznik €$ widoczny przy ręce, tooltip słów kluczowych.
5. [ ] Burza mózgów (dopisać tu) i wdrażanie: dźwięki (WebAudio, wyłączane), ekran wygranej/przegranej z nagrodami, samouczek pierwszej partii, statystyki partii, lepszy bot.

## Stan
- 2.38 opublikowane (stół jak mata). Pliki gry: js/85-game-core.js, 86-game-cards.js, 87-game-ui.js, 88-game-table.js, css/game.css.

## Burza mózgów (9.12.2026) — co jeszcze, żeby chciało się grać
Zrobione w 2.39: okno gry, LAG, baner tury, kość, walka, kradzież, przeciąganie wskaźnikiem, podpowiedź „Możesz…”, dźwięki, ekran końca z rewanżem.
Do zrobienia (kolejność wg wpływu):
- [x] Ręka rywala jako wachlarz rewersów u góry (widać, ile ma kart; karta leci z niej przy zagraniu).
- [x] Strzałka ataku od atakującego do kursora/celu podczas wyboru celu.
- [x] Latające liczby: +1 €$ przy sprzedaży, −siła w walce, „+gig” przy kradzieży.
- [x] Ustawienie tempa animacji (normalne / szybkie / bez) + skróty: Spacja = koniec tury, Esc = anuluj/pomiń.
- [x] Samouczek pierwszej partii: dymki-wskazówki krok po kroku (kość → zagraj → atak → koniec tury).
- [x] Długie przytrzymanie / prawy klik = podgląd karty (telefon).
- [x] XP i poziom gracza na ekranie końca (pasek postępu), odznaki za serie.
- [x] Muzyka tła (cicha, wyłączana) — może później.
- [ ] Gigi jako trójwymiarowe kości (rozbłysk przy max wartości - zrobiony w 2.95).
- [x] Menu jak ekran startowy gry (hero, kafelki talii z Legendami, duży GRAJ).
- [x] Wersja na telefon (kompaktowy nagłówek, Legendy/Eddies w kolumnie).
- [x] Naprawione: w czasie początku tury dało się zagrywać karty (blokada G.busy w gLoop).
- [x] Sklep: podgląd maty na miniaturze stołu (2.82: .gmatmini).
- [ ] Animacja zagrania karty przez bota: karta leci z wachlarza rewersów (FLIP działa po gid — sprawdzić wizualnie).
- [x] Ekran VS, talie jako kafelki, wizualny kreator talii, otwieranie paczek z animacją, licznik €$.
- [x] CHANGELOG + CO-GDZIE dla 2.39 przygotowane (commity lokalne, NIE wypchnięte).

## Stan harmonogramu (9.12, ~23:30)
- Etap 1: pracuję do 95% limitu 5h (reset 00:40 UTC = 1:40). Bez publikacji.
- Etap 2: po 1:40 dalej do 95%, potem: make_index, commit, `git push origin main`, `shutdown /s /t 300`.
- [x] Zadania z paskami, zasady ze schematem, historia partii, animowany obrót, poddanie dymkiem.
- [x] Atak: strzałka do celu + podpis (gAtkShow), zamiast dużej karty.
- Uwaga: zrzuty z podglądu bywają nieaktualne, gdy panel jest ukryty — weryfikować przez DOM.
- [x] Ksywki botów, złote Eddies, dźwięk dobierania. Pełna partia z animacjami OK (23:55).
## Dalsze pomysły (jeszcze nie zrobione)
- [x] Objaśnienia słów kluczowych (BLOCKER, QUICK, ADRENALINE, GO SOLO…) w podglądzie karty.
- [x] Tryb „gorące krzesło” — ZROBIONY 01:2x (GME = widok, gStartHot/gHotTurn/gPassScreen/gHotEnd/gHotPick). Wcześniej: ODŁOŻONE: stół ma 41 miejsc z perspektywą gracza 0 (G.p[0], me(0), G.act===0); wymaga refaktoru „widz = me”.
- [x] Przełącznik rozmiaru kart S/M/L (GSV.csz → --cz).
- [x] Muzyka tła (cicha, wyłączana).
- [x] Lepszy bot „Trudny” (25:5 z Łatwym).
- [x] Podpowiedzi w pustych strefach (FIELD/EDDIES). Limit 5h ~73% o 23:58.
## Jak kontynuować po kompresji
- Wszystko jest w lokalnych commitach (git log), NIE wypchnięte. Wersja w index.html = 2.39, changelog 2.39 gotowy.
- Testy: preview „cpgen”, zrzuty bywają nieaktualne przy ukrytym panelu → weryfikacja przez DOM (javascript_tool).
- Przy 95%: przestać pracować, poczekać do 00:40 UTC (1:40), potem pracować do 95% i: python tools/make_index.py, commit, git push origin main, shutdown /s /t 300.
- [x] Bonus pierwszej wygranej dnia, seria zwycięstw, ostrzeżenie o niewykorzystanych atakach.
- [x] Osiągnięcia (9), pomoc „?”, Enter w menu, ostrzeżenie 6–7 gigów, kości-bryły, bot komentuje (gBotSay). Limit ~84% o 00:43.
- [x] Bilans talii, remis≠porażka, ostrzeżenie gigów na telefonie, przechył 3D w ręce, wstrząs, lądowanie karty, uzupełnij do 40, siatka w hero, Wyzwanie dnia. Limit 91% o ~22:47 UTC → czekam na 00:40 UTC.
## Pomysły na sesję po 1:40
- [ ] Animacja kart bota lecących z jego ręki (sprawdzić wizualnie).
- [x] Ekran „Kolekcja” w grze: ile kart z ilu posiadasz, z filtrami (już jest).
- [x] Dźwięk/efekt przy awansie poziomu na ekranie końca (już jest: gSnd lvl + .glvup w gOnEnd).
- [ ] Pełny test regresji + publikacja + shutdown /s /t 300.
- [x] (po 1:40) Awans z animacją, zakładka Kolekcja, karta bota z ręki, znacznik ⚔.
## Test silnika (szybki, odporny na ukrytą kartę)
Podmień setTimeout(…,0) na queueMicrotask i pompuj Promise.resolve() — 200 partii bot-vs-bot w <1 s. Zwykłe setTimeout w ukrytej karcie są dławione → fałszywe „zawieszenia”.
- [x] (po 1:40) Talie bota wg poziomu (Łatwy: startowe/szybkie, Trudny i wyzwanie: 🏆), seria zwycięstw → GSV.wstreak (GSV.streak = seria wejść z 87!), gSimBots (dev), GBOT parametry (tuning nic nie dał, ~54%).
- [x] Hot-seat przetestowany: 14 tur auto-gry bez błędów, ekran końca bez nagród, powrót GME=0.
- [x] Changelog uzupełniony (hot-seat, Kolekcja, talie bota).
- Publikacja przy 95%: make_index, commit, git push origin main (pull --rebase gdy odrzuci), shutdown /s /t 300. Limit 18% o 01:00 UTC.
- [x] (01:30) Ranga RP (gRank/GRANKS, GSV.rp), rekord serii GSV.wbest, holo Legend w Kolekcji, Arena (gArena/gArOpts/gArPick/gArDeck, GSV.arena, zakładka w 87) — przetestowane. Limit 22%.
## Następne pomysły
- [x] Efekt zagrania programu (kolorowy błysk wg koloru karty).
- [x] Ekran Arena: podgląd talii (lista kart) przed meczem.
- [x] Sprawdzić wygląd nowych ekranów na telefonie (Arena, Kolekcja, hot-seat).
- [ ] Na koniec: pełna partia z animacjami + make_index + push + shutdown.
- [x] (01:40) 3 nowe osiągnięcia (Arena/Edgerunner/Kolekcjoner = 12), Arena: gArPlay (od 2 wygranych talie 🏆, od 3 Trudny), przycisk „Następny mecz Areny”. CO-GDZIE zaktualizowane. Limit 26% o 01:05 UTC.
## Stan na kompresję (01:40 PL)
- Wszystko w lokalnych commitach, NIE wypchnięte. Kontynuować Afterlife do 95% 5h limitu, potem: test (pełna partia), python tools/make_index.py, commit, git push origin main, shutdown /s /t 300, wrap_up + podsumowanie PL.
- Pomysły dalej: samouczek (prowadzona pierwsza partia), statystyki gracza, dźwięk głośność, animacja tasowania talii na starcie, emotki gracza (dymki do bota).
- Cache przeglądarki: po edycji JS rób fetch(url,{cache:'reload'}) przed reload (?v=2.39 trzyma stare pliki).
- [x] (01:55) Emotki gracza 💬 (GEMO, gBotSay(k,force)), tasowanie gShufAnim, Samouczek (GTUT/gTutStart/gTutTick, GSV.tutDone) — przetestowane.
- [x] Profil gracza w Zadaniach. Regresja gSimBots OK (mirror 49:51, Trudny–Łatwy 79%).
- [x] Koszulki kart (SLEEVES, GSV.slv/slvs) w Sklepie — przetestowane.
- [x] Panel dźwięku (gSndPanel, GSV.vol), podsumowanie tury rywala (gRecap) — pełna partia OK.
- [x] MVP partii (gMvp), licznik ED (gCountUp), przechył przeciąganej karty, neonowy deszcz (#tab-game.gwin::before). Limit 37%.
- [x] Kampania (gCamp/GCAMP, GSV.camp, zakładka w 87, osiągnięcie camp) — przetestowane desktop+mobile. Limit 40%.
- [x] Cięcie/glitch w walce, tworzenie kart (gCraftCost), auto-koniec, kampania w menu. Limit 44%.
- [x] Wykres gigów (gGigChart, GT.gh), fix: animacja kradzieży z limitem czasu (ukryta karta). Pełna partia 15 tur OK.
- [x] Teksty bossów kampanii (GCAMPT), wymiana zadania (GSV.qr), splash gSplash (87 renderGame woła). Limit ~48%.
- [x] Odznaka rangi (grkb), podpowiedź gSuggest (💡/H), ⚙ gmore na telefonie. Limit 52%.
- [x] Nagrody za poziomy (GLVR/gLvReward/gLvNext) — przetestowane. Limit 54% (02:30 PL).
## Stan (02:30 PL)
- Wszystko w lokalnych commitach, NIE wypchnięte. Dalej: dopracowanie Afterlife do 95%, potem: pełna partia testowa, python tools/make_index.py, commit, git push origin main, shutdown /s /t 300, wrap_up + podsumowanie PL.
- Testy w podglądzie: po fetch(cache:'reload') NIE odpalaj kolejnego skryptu przed przeładowaniem (wyścig) — czekaj w osobnym wywołaniu. Przeglądarka ma prefers-reduced-motion=on (animacje CSS off w testach).
- [x] Afterlife jako pełne okno gry (GSV.fullwin, .gwinb, MutationObserver zdejmuje gwin-open). Info o koszulkach z poziomów.
- [x] Zakładki z ikonami/kropkami, dźwięk zakładek, odliczanie zadań (gqtimer), rekord Areny (GSV.arbest). Limit 59%.
- [x] Combo kradzieży (gCombo, GT.tst), winieta gperil/gnear, ksywka GSV.nick. Limit ~61%.
- [x] Kopiuj wynik, neutralne formy (gRecap/MVP/sprzedaż), kalendarz serii (gstrk). Limit 61%.
- [x] QA hot-seat z nowościami OK (11 tur, bez nagród, GME=0). Neutralne formy: „Gotowe ▶”, boss „ty w pojedynkę”. Limit 64% (≈02:40 PL).
## Stan (02:40 PL)
- Wszystko w lokalnych commitach, NIE wypchnięte. Do 95%: dalsze drobne dopracowania Afterlife; potem pełna partia testowa (normalna, gwin), python tools/make_index.py, commit, git push origin main, `shutdown /s /t 300`, wrap_up + podsumowanie PL.
- [x] Łup po wygranej (gloot) — przetestowany na kampanii.
- [x] NOWA w Kolekcji (GSV.seen, kropka coll), poziom bota przy nicku (grkb blN). Limit 66%.
- [x] Dźwięk awansu (gSnd lvl), poziom Koszmar (lvl 4: dodatkowa karta bota, ED 90, RP 50/-20, osiągnięcie hard liczy >=3). Limit ~68%.
- [x] Postęp osiągnięć (GACHP). Limit ~70%.
- [x] Weekend ×2 ED (gWknd, .gwknd). Limit ~71%.
- [x] Osiągnięcie Koszmar (14), klawisze 1–9. Limit ~71%.
- [x] Talia rywala po partii. Limit ~72%.
- [x] Animowane saldo ED (.ged up/down, window.__led). Limit ~72%.
- [x] Napis walki z bossem (gcombo.boss). Limit ~73%. NASTĘPNIE: dalsze drobne poprawki albo finał (test, make_index, push, shutdown).
- [x] Nagroda +100 ED za samouczek (raz). Limit 74% (≈02:45 PL).
## Stan (02:45 PL) — po kompresji czytaj od tutaj
- Wszystko w lokalnych commitach, NIE wypchnięte. CHANGELOG 2.39 i CO-GDZIE na bieżąco.
- Do ~93%: drobne dopracowania tylko Afterlife. Pomysły: kolorowe tło kart w Arenie wg koloru, statystyki kart, lepszy wygląd zakładki Talie/Zasady w oknie gry.
- FINAŁ przy ~93–95%: pełna partia testowa (gwin, bez błędów konsoli) → `python tools/make_index.py` → commit → `git push origin main` (przy odrzuceniu `git pull --rebase origin main`) → `shutdown /s /t 300` → wrap_up + podsumowanie PL.
- [x] Poświata Arena (garo cX), kradzieże w dzienniku (gtl-s). Limit ~75%.
- [x] Filtr „Stać mnie” w Kolekcji. Limit 74% (≈02:50 PL). Dalej wg sekcji „Stan (02:45 PL)”.
- [x] Samouczek w Zasadach, wykonane zadania na ekranie końca (goach.gq).
- [x] Bilans talii w Talie, beforeunload w trakcie partii. Limit ~81%.
- [x] Opublikowano 48dc7b5 (83%). Karta dnia w Sklepie (gCotd).
- [x] Kropka Sklepu (karta dnia), poziomy na mobile 2×2, Następny cel na ekranie końca. Limit ~87%.
- [x] Ulubiona karta (GSV.fcard). FINAŁ: regresja OK, opublikowano, zaplanowano wyłączenie.
## Stan 10.12 wieczór — mobile (2.40 opublikowane ff350c7)
- Zrobione 16–20 (gra dotykiem, arkusz Więcej/history, totop, przyciski, Binder rozkładówka).
- TERAZ: szukanie błędów telefon vs komputer do 85% limitu 5h, potem changelog 2.40 (dopisać), make_index, push. Test: preview cpgen, resize_window mobile, prawdziwe kliknięcia (computer), animacje w podglądzie są wolne — czekać ~3 s.
- [x] (5h 38%) podtytuł nagłówka home/game, .cdpos padding, edytor talii: .gdepill + szersza nazwa. Sprawdzone OK: Start, Dodaj (autocomplete stuknięciem), Statystyki, Rynek, okno karty.
- DALEJ do 85% (5h): Publiczne, Wiedza, Profil konta, Wideo/Skaner na telefonie; Afterlife: Arena/Kampania/Sklep/Zadania/Kolekcja na 375 px; desktop regresja.
- [x] (5h ~63%) przegląd telefon/tablet/poziom: Afterlife (kampania, zakładki, Arena 2 stuknięcia + fix .gkpl, edytor talii −/przytrzymaj/podpowiedź, Kolekcja/Karta dnia/talia Areny podgląd, Sterowanie dotykowe), pola 16 px, cele dotyku, placeholdery, Wiedza spis, Skaner/Wideo przyciski, telefon w poziomie w grze = prośba o obrót.
- [x] Układ stołu w poziomie na telefonie (css/game.css, blok „telefon w poziomie”; test 812×375 i 667×375: zagranie, płatność, tura bota, ekran końca przewijany).
- POMYSŁ NA PÓŹNIEJ: ikonka rarity — dymek tylko na hover.
- [x] 2.41: gra online (PeerJS), talie/startery/kopiowanie, rewersy, ręka, blok, płacenie, Kiroshi, stopka. POMYSŁY: TURN dla sieci blokujących połączenia bezpośrednie, wznawianie po rozłączeniu.
