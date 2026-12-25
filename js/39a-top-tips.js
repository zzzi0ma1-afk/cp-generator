/* 1.0233: porady „Jak grać” i karty kluczowe topowych talii (używa 39-top-decks.js).
   TOP_TIPS[id] = {k:[karty kluczowe - bez zamiennika, gdy nie masz ani jednej], t:[początek, pomysł na grę, uwaga]}.
   Id = archetyp z ripperdeck (te same 3 Legendy, więc porada pasuje też po odświeżeniu listy kart) albo „t-…” dla turniejowych.
   Nowy archetyp bez wpisu dostaje poradę złożoną z TOP_LEG (jedno zdanie na Legendę), a kluczowe są jego Legendy. */
const TOP_TIPS={
 'alt-cunningham-soulkiller-architect-hanako-arasaka-daughter-of-the-emperor-jackie-welles-pour-one-out-for-me':{k:['alt-cunningham-soulkiller-architect','lizzy-wizzy-delicate-weapon','pyramid-song'],t:[
  'Od początku zbijaj swoje gigi do 1 (Trust No One, Jackie). Im więcej takich gigów, tym taniej Alt zagrywa programy.',
  'Lizzy Wizzy zagrywa za darmo program za 3 lub mniej. Najlepiej Pyramid Song: gdy Twoja k4 pokazuje 1, działają oba efekty i pozbywasz się jednostki rywala.',
  'Zostaw w ręce programy do odrzucenia. Bez nich Maman Brigitte i Placide nie usuną jednostek rywala.']},
 'dum-dum-maelstrom-triggerman-river-ward-detective-on-the-hunt-royce-psycho-on-the-edge':{k:['royce-psycho-on-the-edge','river-ward-detective-on-the-hunt','cyberpsychosis'],t:[
  'Wystaw tanie jednostki i zakładaj im sprzęt. River Ward zagrywa za darmo sprzęt za 2 lub mniej, więc używaj go w każdej turze.',
  'Royce ma w Twojej turze +2 siły za każdy założony sprzęt. Załóż mu 2-3 sztuki i zaatakuj przez Go Solo.',
  'Cyberpsychosis daje +3 siły za każdy sprzęt, ale jednostka, która walczyła lub ukradła gig, ginie na końcu tury. Zostaw go na decydujący atak.']},
 'goro-takemura-hands-unclean-saburo-arasaka-stubborn-patriarch-yorinobu-arasaka-embracing-destruction':{k:['saburo-arasaka-stubborn-patriarch','goro-takemura-losing-his-way'],t:[
  'Odkrywaj Legendy jak najszybciej (jedna na turę). Arasaka Emergency Radioport pozwala zrobić to za darmo.',
  'Gdy wszystkie Legendy są odkryte, Goro Takemura - Losing His Way atakuje z siłą 10 (razem z +1 od Saburo) i kradnie dodatkowy gig.',
  'Poniżej 20 Street Cred Yorinobu po dobraniu każe odrzucić kartę. Podbijaj gigi, np. Industrial Assembly.']},
 'alt-cunningham-soulkiller-architect-judy-a-lvarez-braindance-maestro-v-streetkid':{k:['alt-cunningham-soulkiller-architect','pyramid-song','chrome-reverie'],t:[
  'Zbijaj gigi do 1 (Trust No One) i zapełniaj trash. V, Judy i Hacked Corpo wrzucają tam karty, a przy okazji dają Ci programy.',
  'Alt zagrywa programy z trasha, a każdy BRAINDANCE dzięki Judy daje jednostce +1 siły. Chrome Reverie i Pyramid Song powstrzymują rywala.',
  'Za program z trasha nadal płacisz, a potem trafia na spód talii. Zostaw sobie eddies na ten ruch.']},
 'adam-smasher-ender-of-legends-padre-man-of-the-cross-v-streetkid':{k:['adam-smasher-ender-of-legends','pepe-najarro-working-doubles','carnage-at-the-colosseum'],t:[
  'Broń się Meredith Stout i podbijaj gigi do 8 lub więcej (Industrial Assembly). Za każdy taki gig Carnage at the Colosseum jest tańszy.',
  'Zrób dwa gigi o tej samej wartości (Padre, Peace Offering) i atakuj Pepe Najarro. Przygotuje wtedy V i Adama Smashera do ponownego użycia.',
  'Adam Smasher kosztuje 9, więc zbieraj na niego wcześniej. Przy wejściu niszczy jednostkę rywala - zostaw go na największą.']},
 'jackie-welles-mama-s-favorite-padre-man-of-the-cross-v-streetkid':{k:['padre-man-of-the-cross','sandevistan','don-t-fear-the-reaper'],t:[
  'Zacznij od MaxTac Squadron i Meredith Stout. Sandevistan przygotowuje jednostkę na koniec tury, więc po ataku nie zostaje zużyta.',
  'Najpierw zużyj jednostkę rywala (Padre, Memory Relapse), potem ją zniszcz: Wild in the Streets albo Overwatch.',
  '(Don\'t Fear) The Reaper za 7 zostaw na moment, gdy rywal ma pełne pole. Jackie za 1 €$ może zginąć zamiast Twojej jednostki.']},
 'adam-smasher-ender-of-legends-river-ward-detective-on-the-hunt-viktor-vektor-sit-down-and-relax':{k:['river-ward-detective-on-the-hunt','viktor-vektor-sit-down-and-relax'],t:[
  'Odkryj Viktora, gdy brakuje Ci sprzętu: z 5 wierzchnich kart bierzesz do 2 sztuk za 2 lub mniej. River Ward zagrywa je potem za darmo.',
  'Załóż sprzęt Johnny\'emu Silverhandowi. Po pierwszej wygranej walce w turze znów jest gotowy i może zaatakować drugi raz.',
  'Live with the Aftermath niszczy też jedną Twoją jednostkę, więc miej na polu coś słabego. Adrenaline Converter pozwala atakować od razu dopiero, gdy rywal ma o 2 gigi więcej.']},
 't-berliner':{k:['v-streetkid','bonnie-and-clyde','carnage-at-the-colosseum'],t:[
  'Broń się Meredith Stout i podbijaj gigi (Industrial Assembly, Dexter). Każdy gig o wartości 8+ obniża koszt Carnage at the Colosseum.',
  'V wrzuca 3 karty do trasha i oddaje Ci z niego program BRAINDANCE. Każdy zagrany BRAINDANCE dzięki Judy daje jednostce +1 siły.',
  'Chrome Reverie i Nocturne trzymaj na największą jednostkę rywala. Zatrzymują ją na turę, a Ty spokojnie kradniesz gigi.']},
 't-mill':{k:['trauma-team-operatives','all-is-lost','the-heist'],t:[
  'Wrzucaj własne karty do trasha: All is Lost, The Heist i V. Za każdym razem coś z nich bierzesz do ręki.',
  'Trauma Team Operatives są tańsi o 1 za każdą jednostkę w trashu, a Yorinobu wystawia z niego za darmo jednostkę za 4 lub mniej.',
  'Pilnuj, ile kart zostało w talii. Gdy masz już przewagę na polu, przestań ją przewijać i kradnij gigi.']},
 't-rrg':{k:['adam-smasher-ender-of-legends','pepe-najarro-working-doubles','carnage-at-the-colosseum'],t:[
  'Zacznij od jednostek za 3-4 i załóż im Mantis Blades albo Satori. Valentino Street Racer pozwala innej jednostce atakować od razu.',
  'Zrób dwa gigi o tej samej wartości (Padre, Peace Offering) i atakuj Pepe Najarro. Przygotuje wtedy V i Adama Smashera do ponownego użycia.',
  'Yorinobu wystawia za darmo jednostkę za 4 lub mniej, także z trasha. Zagraj go, gdy jest co odzyskać.']},
 't-bbg':{k:['alt-cunningham-soulkiller-architect','lizzy-wizzy-delicate-weapon','pyramid-song'],t:[
  'Nie śpiesz się z atakiem. Zbijaj gigi do 1 (Trust No One) i dobieraj karty przez Three Mouths One Desire.',
  'Lizzy Wizzy zagrywa za darmo program za 3 lub mniej, a Alt zagrywa programy z trasha. Pyramid Song usuwa jednostki rywala jedna po drugiej.',
  'Towerfall za 6 zostaw na pełne pole rywala. Gdy masz mniej Street Cred niż on, działają oba efekty naraz.']},
 't-gry':{k:['panam-palmer-nomad-cavalry','river-ward-detective-on-the-hunt'],t:[
  'Zakładaj sprzęt na jednostki i odkryte Legendy. River Ward zagrywa za darmo sprzęt za 2 lub mniej.',
  'Gdy na koniec tury masz sprzęt na co najmniej 5 jednostkach i Legendach, Panam przygotowuje je wszystkie. Po ataku nic nie zostaje zużyte.',
  'Saul Bright kosztuje 8, ale daje innym jednostkom +2 siły w ataku. Wystaw go, gdy masz już kilka jednostek na polu.']}
};
const TOP_LEG={
 'v-streetkid':'V wrzuca 3 karty do trasha i oddaje Ci program BRAINDANCE - miej ich w talii sporo.',
 'royce-psycho-on-the-edge':'Royce ma +2 siły za każdy założony sprzęt, więc uzbrój go przed atakiem Go Solo.',
 'adam-smasher-ender-of-legends':'Zbieraj eddies na Adama Smashera: za 9 wchodzi i od razu niszczy jednostkę rywala.',
 'dexter-deshawn-off-the-grid':'Dexter podnosi gig o 2 w każdej turze, w której go zużyjesz.',
 'johnny-silverhand-rocking-renegade':'Johnny pozwala świeżo zagranej jednostce atakować zużyte jednostki rywala, najtaniej przy gigach 8+.',
 'yorinobu-arasaka-embracing-destruction':'Atakuj jednostkami ARASAKA - pierwszy atak w turze dobiera kartę dzięki Yorinobu.',
 'rogue-amendiares-preem-solo':'Kradnij gigi Legendami: Rogue za parzysty dobiera kartę, a za nieparzysty rywal odrzuca swoją.',
 'dum-dum-maelstrom-triggerman':'Dum Dum daje jednostce +1 siły za każdy jej sprzęt, także w turze rywala.',
 'kerry-eurodyne-axe-attitude-audience':'Kerry pozwala przerzucić kość gigu, a za najniższy lub najwyższy wynik dobierasz kartę.',
 'muamar-reyes-el-capita-n':'Muamar zmienia gig o 1 - ustawiaj nim wartości potrzebne innym kartom.',
 'river-ward-detective-on-the-hunt':'River Ward zagrywa za darmo sprzęt za 2 lub mniej, więc używaj go w każdej turze.',
 'viktor-vektor-sit-down-and-relax':'Odkryj Viktora, gdy brakuje Ci sprzętu: znajdzie do 2 tanich sztuk.',
 'goro-takemura-hands-unclean':'Goro za 5 wchodzi przez Go Solo i potrafi blokować.',
 'jackie-welles-mama-s-favorite':'Jackie za 1 €$ może zginąć zamiast Twojej jednostki - chroń nim najważniejszą.',
 'goro-takemura-vengeful-bodyguard':'Goro daje jednostce za 4 lub mniej Blocker w turze rywala.',
 'hanako-arasaka-daughter-of-the-emperor':'Hanako zamienia gigi z rywalem, a na początku tury dobiera kartę za każdą parę gigów o tej samej wartości.',
 'padre-man-of-the-cross':'Padre wyrównuje gig do innego - tak zrobisz parę gigów o tej samej wartości.',
 'panam-palmer-nomad-cavalry':'Zakładaj sprzęt szeroko: przy 5 uzbrojonych jednostkach i Legendach Panam przygotowuje je na koniec tury.',
 'saburo-arasaka-stubborn-patriarch':'Saburo daje jednostkom ARASAKA +1 siły w ataku - przy sile 10 kradną dodatkowy gig.',
 'sasha-yakovleva-won-t-let-you-down':'Sasha w ataku dobiera kartę i dostaje siłę równą jej kosztowi.',
 'v-corporate-exile':'V za 5 wchodzi przez Go Solo z siłą 8 i od razu może atakować.',
 'alt-cunningham-soulkiller-architect':'Zbijaj gigi do 1 - Alt zagrywa wtedy programy taniej, a potem także z trasha.',
 'evelyn-parker-beautiful-enigma':'Evelyn oddaje eddie, gdy jednostka CORPO lub GANGER kradnie gig.',
 'jackie-welles-pour-one-out-for-me':'Pierwsza niebieska jednostka w turze obniża dzięki Jackiemu gig o 2, a gdy spadnie on do minimum, dobierasz kartę.',
 'judy-a-lvarez-braindance-maestro':'Każdy zagrany BRAINDANCE dzięki Judy daje jednostce +1 siły.',
 'lucyna-kushinada-fresh-beginnings':'Odkryj Lucy, gdy masz 2 gigi o wartości 1 - dobierzesz 2 karty.',
 'wakako-okada-peace-and-harmony':'Wakako obniża gig o 2 w każdej turze, w której ją zużyjesz.'
};
