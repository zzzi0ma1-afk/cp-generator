# AFTERLIFE — plan prac (sesja 9–10.12.2026)

Polecenie użytkownika (9.12.2026, ok. 23:05):
- Pracować TYLKO nad zakładką Afterlife (gra). Cel: gra ma wyglądać i działać jak naprawdę dobra, wciągająca gra, nie jak strona — może być „okno gry”.
- Kolejność: grywalność → animacje → intuicyjność; potem burza mózgów, co jeszcze ulepszyć, i wdrażanie.
- Limit: pracować do 95% limitu 5-godzinnego (nie trzeba publikować), potem czekać na odświeżenie o 1:40 (00:40 UTC),
  potem znowu pracować do 95%, wtedy OPUBLIKOWAĆ (commit + push, wersja + changelog + CO-GDZIE + make_index)
  i zaplanować wyłączenie komputera za 5 min (`shutdown /s /t 300`).

## Zadania
1. [ ] Znacznik LAG: w stylu naszego przycisku (żółty, ucięte rogi), w lewym górnym rogu karty, wystaje do połowy nad kartę i do połowy w lewo, napis „LAG”.
2. [ ] Tryb okna gry: partia na pełnym oknie (fixed, ukrywa stronę), przycisk pełnego ekranu, własny pasek u góry (logo, tura, ED, PL, zgłoś, wyjście).
3. [ ] Animacje: FLIP ruchu kart między renderami (ręka→pole, obrót zużycia), baner „TWOJA TURA / TURA RYWALA”, rzut kością (kręcąca się kość), atak (karta skacze do celu), walka (wstrząs, rozbłysk, pokonana karta zanika do trasha), kradzież giga (kość leci na drugą stronę), dobieranie (karta wjeżdża z talii).
4. [ ] Intuicyjność: podpowiedź fazy/akcji („Co możesz teraz zrobić”), podświetlanie kart, które można zagrać/atakować, licznik €$ widoczny przy ręce, tooltip słów kluczowych.
5. [ ] Burza mózgów (dopisać tu) i wdrażanie: dźwięki (WebAudio, wyłączane), ekran wygranej/przegranej z nagrodami, samouczek pierwszej partii, statystyki partii, lepszy bot.

## Stan
- 2.38 opublikowane (stół jak mata). Pliki gry: js/85-game-core.js, 86-game-cards.js, 87-game-ui.js, 88-game-table.js, css/game.css.
