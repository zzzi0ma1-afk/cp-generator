# INDEKS (generowany automatycznie — nie edytuj ręcznie)

Wygenerowano przez `tools/make_index.py`. Pokazuje deklaracje na najwyższym poziomie plików JS (plik:linia).

## js/00-core.js  (31 linii)
_RDZEŃ: skróty ($, el), stałe, pomocnicze funkcje (clamp, money, normS, uid). Ładowany pierwszy._
YEL:2, $:3, clamp:4, rng:5, num:6, GL:7, normS:9, TYPE_PL:10, TYPE_L:11, money:12, el:13, uid:15, stampName:17, _scrA:20, smoothTo:21, smoothEl:30

## js/02-owner.js  (47 linii)
_WŁAŚCICIEL STRONY i NICKI (2.12)._
OWNER_UIDS:5, OWNER_EH:6, OWN_RESERVED:8, OWN_TABS:9, IS_OWNER:10, ownSha:11, ownCheck:12, ownSet:17, ownLeave:25, nickNorm:27, nickKey:28, nickBad:29, nickFree:35, nickClaim:38

## js/05-bars.js  (16 linii)
_Pasek odtwarzania i panel „Ustawienia eksportu” (barHTML/expHTML) generowane dla każdej zakładki-sceny._
opt:3, barHTML:4, expHTML:5

## js/10-scene-counter.js  (60 linii)
_SCENA „Licznik v1” (zakładka ukryta w menu; dostępna przyciskiem w Liczniku v2): odczyt pól i rysowanie._
CW:3, cv:4, snap:5, bgc:6, fmt:15, P:16, readCounter:17, valueAt:29, renderCounter:30

## js/11-scene-intro.js  (111 linii)
_SCENA „Intro”: odczyt pól (readIntro) i rysowanie (renderIntro)._
FORMATS:3, cv2:4, snap2:5, bg2:6, I:7, buildBg2:8, readIntro:16, renderIntro:46

## js/12-scene-v2.js  (116 linii)
_SCENA „Licznik v2” (główny licznik kwoty): readV2, renderV2, tło miasta buildBgv._
BH:3, VEXT:4, cv3:5, snap3:6, bgv:7, buildBgv:8, ease3:18, fmtP:19, V:20, readV2:21, shapePath:44, renderV2:50

## js/13-scene-icons.js  (100 linii)
_SCENA „Ikony”: ikony (ostrzeżenie, strzałka, gwiazda, HIT, serce, monety) — readIcon, drawIconShape, renderIcon._
IC:3, cv4:4, lay:5, lsn:6, K:7, ICOL:8, readIcon:9, poly:10, chamf:11, starPts:12, octPts:13, drawCoin:14, drawIconShape:24, renderIcon:64

## js/14-scene-secret.js  (80 linii)
_Zakładka „Secret” (pikselizacja obrazu): wczytanie zdjęcia, zaznaczanie obszarów, zapis._
S:3, scv:4, mkc:5, secBlock:6, secPath:7, secRender:13, secDraw:34, secLoad:35, setSMsg:44, sst:46, spt:49, secClose:63, secSave:70

## js/20-cards-data.js  (6 linii)
_DANE STAŁE: CARDS_RAW (lista 153 kart: slug, nazwa, typ, koszt), ART (adres okładek), ARTS (okładki wpisane na stałe)._
CARDS_RAW:3, ART:4, ARTS:5

## js/21-cards-db.js  (16 linii)
_Baza kart w pamięci (DB, bySlug, byNorm), buildDB() łączy CARDS_RAW + karty własne (cp_cards_extra)._
DB:2, buildDB:3

## js/22-art.js  (177 linii)
_OKŁADKI (własna → ARTS → pobrana z ripperdeck.gg), thumb(), okno „Zmień okładkę”, getPage; ORAZ STAN DANYCH: D, loadD, saveD, dMsg, parsePrice, cardOf, Wv (stan wideo)._
ART_KEY:3, artCache:4, artCustom:5, saveArt:6, saveArtCustom:7, ckey:8, prevCard:9, pageCache:10, getPage:11, parseArtFile:19, artPending:30, artPump:31, resolveArt:32, artUrl:55, PA_KEY:58, paFile:59, paLoad:60, imgToDataUrl:66, THQ:76, thLazy:77, thumb:78, openArtDialog:103, cardOf:161, D:163, LS:164, pmeta:165, pcost:166, plabel:167, dNote:168, dMsg:169, loadD:170, CL:171, Wv:172, saveD:173, parsePrice:174, parseSigned:175

## js/23-autocomplete.js  (56 linii)
_Pole „Karta” w formularzu dodawania: podpowiedzi (acSearch/acRender/acPick) i podgląd (showPrev)._
dcard:3, acNumWant:5, numNorm:6, numEq:7, acNumSearch:8, acSearch:19, showPrev:26, acRender:33, acPick:44

## js/24-prices.js  (97 linii)
_CENY z ripperdeck.gg: fetchHtml (+proxy), parsowanie wydań, getPrices, suggestPrice, addEntry (dodanie wpisu)._
PRC_KEY:3, prcCache:4, savePrc:5, PRC_PROXIES:7, fetchHtml:8, parsePrintingsText:22, parsePrintings:35, pickDefaultPrinting:42, getPrices:43, psug:53, psugClear:54, chipLabel:56, suggestPrice:57, addEntry:85

## js/25-dialogs.js  (21 linii)
_Własne okienka potwierdzeń askConfirm/askAlert (zamiast confirm/alert przeglądarki)._
askConfirm:3, askAlert:11, askThree:13

## js/26-price-history.js  (56 linii)
_HISTORIA CEN: zapis pobrań (recSnap), plakietka stara→obecna (deltaBadge), wykres zmiany ceny, odświeżanie cen._
HK:3, savePH:4, pkey:5, basePrice:7, histOf:9, recSnap:12, deltaBadge:18, refreshCard:27, openPriceChart:36

## js/27-drag.js  (32 linii)
_Przeciąganie wpisów uchwytem ⠿ (zmiana kolejności w obrębie paczki), mysz i dotyk._
dragOK:3, dragHandle:4, drag:5, dragEnd:6

## js/28-rarity.js  (41 linii)
_RARITY: ikony SVG, mapa slug→rarity (RAR), ściągawka po najechaniu (rarShow), rarEl()._
RARS:3, RPATH:5, RVB:13, rarKey:15, RAR:16, setRar:17, rarIcon:18, rtTimer:21, rarHide:22, rarShow:23, rarEl:35

## js/29-boxes-undo.js  (55 linii)
_BOXY (nazwa setu, ikonka, numeracja topper/paczki w boxie), widok „wg boxów” (renderBoxes) i COFANIE (pushUndo/undo)._
UNDO:3, pushUndo:4, updUndo:5, undo:6, bxs:9, allPackIds:10, boxOf:11, boxOrder:12, packsOfBox:13, newPackId:14, packOrd:15, boxName:16, updPackHint:17, iconFromBlob:19, ensureBoxes:20, addPackTo:21, typBtn:22, packBlock2:23, boxBlock:36, renderBoxes:48

## js/30-data-list.js  (106 linii)
_Zakładka DANE – lista: przenoszenie ± (movePack), wiersz karty (entryRow), wykres bilansu (drawChart), renderD/renderD0 i przełączniki widoków._
dview:3, movePack:4, entryRow:13, packCost:23, dnObs:30, dnLock:32, dnMob:33, dnSet:34, dnBtnUpd:35, buildDNav:48, renderD:68, renderD0:69

## js/31-counter-generator.js  (64 linii)
_GENEROWANIE LICZNIKÓW dla paczki: genPack, genPanel, ZIP (zipFiles), nazwy plików._
GEN:3, safeName:4, zipFiles:5, genPack:18, genPanel:44

## js/32-data-backup.js  (56 linii)
_Eksport/import samego spisu kart (JSON/CSV), import listy kart, czyszczenie._
csvCell:3, importEntriesJson:7, parseCardList:19

## js/33-chart.js  (107 linii)
_WYKRES BILANSU (zakładka Dane): rysowanie, przybliżanie (kółko myszy / szczypanie), przesuwanie, wybór punktu i panel szczegółów._
CHT:3, chZoomed:4, chBuild:5, chPrice:13, drawChart:14, chSetView:54, chZoom:55, chReset:56, chPick:58, chClosePanel:64, chShowPanel:65

## js/34-collection-art.js  (3 linii)
_DANE: rewers karty jako SVG (COL_BACK_SVG: yellow = zwykła karta, dark = odwrócony rewers Legend). Od 1.49 przerysowany czysto: bryły z krawędziami w pionie/poziomie/45°, proste linie, napis z wektorowych konturów liter (Rajdhani). Jedna bardzo długa linia — NIE otwieraj tego pliku w całości. Źródłowe pliki: assets/images/rewers-*.svg. Używa ich 34-collection.js (colBackFace) i 51-pack-open.js (backImg)._
COL_BACK_SVG:2

## js/34-collection.js  (499 linii)
_KONTO → „Kolekcja” (od 1.34): podzakładki „Dodaj karty” / „Kolekcja”, siatka kart z pochylaniem pod kursorem, filtry, karty nieposiadane (wyszarzone), widok szczegółów z wariantami postaci. Dane tylko do odczytu z D.entries i DB — nic tu nie zmienia kolekcji._
COL_KEY:2, COLS:3, COL_SORTS:6, setOn:9, colSave:10, colKey:11, colWish:14, colWished:15, colWishToggle:16, colWishT:18, colWishHit:19, colMinPrice:20, colBase:21, colVarName:22, colRarLabel:23, COL_NOSET:25, colSetsOf:26, colRarsOf:35, RORD:42, colEntRar:43, colVariants:49, colVarSets:56, colMinPriceR:63, colOwnOf:64, colSet:65, colNumC:68, colNum:69, colMkt:73, COLC_KEY:80, COLC:81, colcSave:82, colcSrvD:83, colcLoad:84, colParseColors:91, colCI:98, colcBusy:99, colFetchColors:100, colModel:113, colList:125, colTilt:151, colTile:160, colRow:170, BIND_MQ:182, colBinder:184, BIND_PRE:204, bindPre:205, bindAnim:214, bindSnap:215, bindFlip:221, bindRO:271, bindNameH:272, COL_BACK:284, colBackFace:286, colCloudNag:290, COL_LAST:297, colOpen:298, colFB:398, colFilt:399, colUI:433, colBuild:434, colWelcome:449, renderCol:457, colVisible:476, colRefresh:477, ktShow:480, ktVis:488, colTrend:494

## js/35-stats.js  (168 linii)
_KONTO → „Statystyki” (od 1.45): podsumowanie kolekcji liczone z D.entries / D.meta (tylko odczyt): wydatki i bilans, paczki (najlepsza / najgorsza),_
renderStats:3, stBadgeData:66, stBadges:88, stMissing:97, stCopyBtn:114, stDupes:117, NL:122, stValueHist:125, BDG_MAX:141, bdgPins:142, bdgPinInfo:144, bdgSetPin:145, bdgPop:148, bdgRow:167

## js/36-account.js  (155 linii)
_KONTO (od 1.49): Konto → „Ustawienia konta” (nick, avatar, profil publiczny, przycisk Zapisz), baner profilu (Statystyki, Kolekcja),_
ACC_DEF:4, accGet:5, accSummary:11, accOwned:17, accAv:18, accStats:19, accProg:29, accBanner:32, accTabBtn:42, accImg:49, accRender:51, accPublish:83, pubLink:96, pubShare:97, pubCard:100, pubTry:122, renderPublic:123, pubMyCnt:154

## js/37-mobile.js  (184 linii)
_1.50: wersja na telefon — dolny pasek nawigacji (.mnav), arkusz „Więcej” (.msheet), zwijane filtry (.mfbtn) i rozwijane opisy._
MOB_MQ:4, MOB_IC:5, MOB_TABS:12, MOB_TOOLS:13, mobTab:14, mobCur:15, mobSync:16, mobWishHits:29, mobSheet:30, mobBuild:31, MOB_KT:58, mobSwipe:59, mobFilt:69, mobDense:81, mobFilters:87, mobInit:91, WN_VER:107, whatsNew:115, MOB_BIP:147, mobStandalone:148, mobIOS:149, mobCanInstall:150, mobInstall:153, qxAdd:163, QX_SEL:167, qxScan:168

## js/40-scanner.js  (117 linii)
_SKANER (zdjęcia i kamera): OCR (Tesseract.js), dopasowanie nazw, odczyt numeru z rogu, lista wyników renderScan, dodawanie do paczki._
NK:5, saveNum:6, numIdxAdd:7, numFromFiles:8, lev:9, simil:10, scoreName:11, analyzeOCR:12, tessP:26, loadTess:27, tw:29, ocrCanvas:30, convexHull:31, readNumber:36, SCN:58, skmsg:59, scanSource:60, findCardByText:72, renderScan:73, scanTargetBox:94, addScanned:95, guard:108

## js/41-scanner-video.js  (114 linii)
_SKANER – nagrania: tryb ręczny (podgląd po pauzie, zoom, suwak klatek, ręczne dodawanie) i tryb auto (pula silników OCR, buildItems)._
PV:3, pvDims:4, pvRect:5, pvDraw:6, pvOpen:15, pvClose:16, pvSeek:17, pvStep:22, addManualCard:41, POOL:58, poolInit:59, poolPump:60, ocrPool:61, analyzeFrame:62, buildItems:73

## js/50-scene-pack-video.js  (159 linii)
_ZAKŁADKA „Wideo” (wideo z paczki) + REJESTR SCEN (const scenes), przełączanie zakładek, pętla animacji (loop)._
cv5:3, buildBg:4, packImg:22, readPack:28, wrapText:47, drawFace:48, renderPack:56, scenes:100, active:111, sizeLabels:112, loop:115, TT_SUB:135, TAB_KEYS:136, ttLast:137

## js/51-pack-art.js  (3 linii)
_DANE: grafika paczki (PACK_ART, WebP jako data-URL, żeby canvas nie był „skażony” przy eksporcie wideo). Jedna bardzo długa linia — NIE otwieraj tego pliku w całości, nie ma tu logiki. Używa jej 51-pack-open.js (drawPack)._
PACK_ART:2

## js/51-pack-open.js  (108 linii)
_ANIMACJA OTWIERANIA PACZKI (od 1.35) na początku filmu w zakładce „Wideo”: zamknięta paczka → rozcięcie od góry → karty wysuwają się rewersami do kamery → obrót → pierwsza karta._
OPEN_T:3, packOK:6, BACK_IMG:8, backImg:9, backVar:13, packShape:16, drawPack:23, drawPackOld:30, drawBack:43, drawBackOld:48, drawOpening:57, glow2:107

## js/60-export.js  (312 linii)
_EKSPORT PNG/MP4/GIF/APNG/WEBM/MOV (exportPNG, exportMP4, exportGIF, exportAPNG, exportWEBM, exportMOV; dźwięk sndLoad/sndTrack), download()._
cancel:3, sleep:4, setMsg:5, setProg:6, busy:7, download:8, scaled:9, endT:10, exportPNG:12, exportMP4:18, frameData:47, emptyA:48, grabFrame:50, matteFix:52, CRCT:54, crc32:55, pngChunk:56, pngParts:57, exportAPNG:60, exportGIF:83, SND:103, sndLoad:104, sndTrack:116, sndOn:122, webmDur:124, EB:137, webmBuild:149, webmOpus:174, exportWEBM:190, exportWEBMrt:218, qtB:250, qtW:251, QT_M:252, qtTrak:253, exportMOV:261, run:298

## js/70-cloud.js  (162 linii)
_CHMURA Firebase: logowanie (Google/e-mail), synchronizacja kart/paczek/ustawień/okładek (cloudApply/cloudPush), okno ☁ Chmura._
CK:3, FB_DEFAULT:4, fbErr:5, loadScript:6, fbLoad:7, parseCfg:8, ser:13, eDoc:14, cmsg:15, cloudBtnLbl:17, cloudDirty:18, localSave:19, cloudStop:20, cloudStart:21, cloudListen:26, cloudApply:32, cloudPush:57, cloudBoot:74, CLI:77, clIco:86, openCloud:88

## js/71-backup-all.js  (44 linii)
_„Eksport wszystkiego” i „Import wszystkiego” (JSON ze wszystkimi danymi i ustawieniami)._
BK_KEYS:3, imAllFile:15

## js/72-settings.js  (29 linii)
_Zapamiętywanie ustawień pól formularzy w przeglądarce (SETT) i przycisk „Przywróć domyślne”._
SET_KEY:3, SET_SKIP:4, setOK:5, SETT:6, persistSettings:7, restoreSettings:8, onSetChange:16

## js/73-cm-data.js  (3 linii)
_DANE CARDMARKET (wygenerowane: tools/make_cm_data.py). Wiersz: [nazwa, idZestawu, idProduktu, trend, najniższa, trend foil, najniższa foil]._
CMS:2

## js/74-pricesrc.js  (170 linii)
_ŹRÓDŁO CEN: ripperdeck.gg albo Cardmarket (oficjalny plik cen), ikona ⚙ „Ustawienia”, aktualizacja cen dodanych kart po zmianie źródła._
CM_BASE:3, CM_EXP:5, CM_NOVA:6, MK_KEYS:7, CMD:8, psrc:9, psrcName:10, cmEur:11, cmIsLow:12, cmLabel:13, cmIndex:14, _rdm:16, rdMk:17, cmRarFor:18, cmList:24, cmLoadCache:36, cmLiveStart:37, setId:51, pickFor:56, pickForHist:62, repriceAll:63, readJ:77, loadStores:78, setSrc:79, phPut:86, cmRecord:87, cmSnapAll:95, cmFillMK:101, cmEnsureMK:110, cmAfterData:111, openSettings:112

## js/75-history-srv.js  (83 linii)
_HISTORIA CEN Z SERWERA (od 1.40): plik data/price-history.json dopisywany codziennie przez GitHub Actions (.github/workflows/prices.yml, tools/update_history.py)._
SH_KEY:4, SH:5, shCache:7, shLoad:8, shStatus:21, shPid:28, shSeries:38, shHist:45, shCardChart:54

## js/76-totop.js  (15 linii)
_Przycisk „na górę” (prawy dolny róg): pokazuje się po przewinięciu strony, strzałka z ikony Uncommon._
(brak deklaracji na najwyższym poziomie)

## js/80-best.js  (140 linii)
_THE BEST: ranking najdroższych wydań kart (ceny z wybranego źródła — ripperdeck.gg lub Cardmarket — zapisane w MK); filtry rarity i zestawów; „Pokaż więcej” do top 25; wykres zmiany ceny._
BF_KEY:2, MK:3, BF:4, mkSave:5, mkSet:6, BEST_MAX:7, bestAll:8, bestShort:13, bestItems:14, sparkline:15, bestRow:24, bsOpen:34, bestFilters:35, renderBest:81, bestFetch:92, mkSrvD:108, mkSrvLoad:109, bestMovers:131

## js/82-wiedza.js  (36 linii)
_WIEDZA: poradniki o TCG. Lewy spis jest przyklejony (sticky) i podświetla czytany poradnik._
KW:5, kwObs:13, renderWiedza:14

## js/84-home.js  (74 linii)
_STRONA GŁÓWNA („Start”): hero z zachętą do konta, pokazowa partia Afterlife (animacja), funkcje strony, 3 kroki, najdroższe karty._
goTab:2, homeDemo:3, renderHome:4, homeTop:37, homeDemoEl:44, gShufH:73

## js/85-game-core.js  (285 linii)
_AFTERLIFE — silnik gry Cyberpunk TCG (zasady wg gosolo.pl/pelne-zasady). Stan gry G, akcje graczy, walka, kradzież gigów, bot._
GDATA:3, GKW:4, gLoad:5, gPlayable:12, G:13, gInst:14, DICE:15, gShuf:16, roll:17, gNew:18, me:27, gLog:28, gName:29, gCred:31, credCmp:32, gPow:33, gEff:39, gHas:40, gAllCards:41, gUnits:42, gGigsN:43, gMoney:45, gPay:46, gCost:55, gDraw:58, gChoose:60, uScore:65, gChooseRivalUnit:66, gChooseOwnUnit:67, gLeave:69, gDefeat:76, gBottom:86, gGigUp:88, gGigDown:93, gGigAdj:95, gMin:98, gPairs:99, g8:100, gSteal:101, gStartTurn:115, gEndTurn:137, gOverCheck:149, gEnd:150, gCanPlay:152, gPlay:157, gCanSell:177, gSell:178, gFreeCall:179, gCanCall:180, gCall:181, gCanSolo:189, gSoloCost:190, gSolo:191, gCanAttack:195, gAdrNow:202, gStealOk:203, gSpentHook:204, gTargets:205, gAttack:210, gFight:233, gWait:249, gBotReact:250, GBOT:256, gBotTurn:257

## js/86-game-cards.js  (181 linii)
_AFTERLIFE — efekty kart (GC[slug]). Haki: play, attack, defeated, call, spend{cost,quick,fn,ok}, aura, selfPow, cost, costMod,_
buff:4, discardR:5, discardMe:6, trashTop:7, toHandFrom:8, searchTop:9, defR:10, spendR:11, cmpCred:12, hasCls:13, oneOf:14, giveSpend:15, once:16, hostOf:17, yes:18, readyEddies:19, gigTouched:20, GC:21, gSpendables:173, gUseSpend:180

## js/87-game-ui.js  (236 linii)
_AFTERLIFE — interfejs: lobby (graj z botem / ze znajomym / ranking), talie, sklep (ED), nagrody dzienne i zadania, stół do gry, tłumaczenie kart._
GS_KEY:2, GSV:3, gsSave:5, today:6, GPL:7, gLoadPL:8, COLN:10, gText:11, gFmt:12, gTextEl:13, gStarter:15, gDeckCheck:25, gDecks:34, QUESTS:36, gDaily:37, gQuest:42, PACKS:44, gOpenPack:45, gSellVal:51, GV:53, renderGame:54, gMenu:74, gQuests:84, gShop:90, gPackShow:104, gRules:109, gDecksView:120, gDeckEdit:128, gArt:147, gCardEl:148, gPowSafe:156, gEndResolve:158, GSVlvl:159, gLoop:160, gOnEnd:169, gUiReaction:175, gWelcome:190, gReport:200, gReports:225

## js/88-game-table.js  (843 linii)
_AFTERLIFE 2.38 — stół jak prawdziwa mata (fixer z lewej, pole, Legendy + Eddies pod polem, talia/trash z prawej, paski gigów przy krawędzi),_
GME:1, GT:5, MATS:6, gMat:11, GIMG:13, gImgUrl:14, gFace:20, gTrOver:27, gK:31, gZoom:48, gRender:55, gMatEl:74, gMidEl:101, gFan:111, gBubble:121, gHandMenu:128, gUnitMenu:132, gPreview:139, gPileShow:146, gToast:147, gOnBoard:149, gUiChoose:150, gPick:159, gBanner:160, gAutoPay:168, gUiPay:169, gPayToggle:174, gPayDone:175, gAnnounce:177, gStart:186, gMulligan:195, gAct:207, gPickTarget:208, gWinOn:211, gSleep:214, gFlipFirst:215, gFlipLast:216, gTurnBanner:231, gRollAnim:238, gFightAnim:244, gStealAnim:250, gSafe:257, gHint:260, GAC:268, gSnd:269, gOnEnd:278, gDragStart:311, gFloatAt:334, GMX:339, gArrow:341, gTip:358, gTips:363, gById:374, GLP:376, gMenu:380, gConfetti:407, gLoop:409, gVsIntro:420, gDecksView:429, gDeckEdit:444, gPackShow:479, gQuests:491, gRules:504, gAtkShow:520, GBOTN:531, GKWH:533, gKwHelp:534, GMUS:537, gMusic:538, gHelp:549, GACH:557, gAchCheck:572, gAchView:573, GACHP:575, GSAY:578, gBotSay:580, gShake:588, gAutoFill:590, gChal:597, gColl:600, gSimBots:616, gPassScreen:623, gHotTurn:626, gStartHot:627, gHotEnd:636, gHotPick:643, GRANKS:649, gRank:650, GAR_COST:653, gArRand:654, gArOpts:655, gArPick:660, gArDeck:661, gArena:662, gArPlay:684, GEMO:688, GEMOR:689, gEmote:690, gShufAnim:695, GTUT:698, gTutStart:707, gTutTick:709, SLEEVES:719, gSlv:724, gSleevesShop:725, gVol:730, gSndPanel:731, gRecap:742, gMvp:751, gCountUp:756, GCAMP:761, gCampBot:764, GCAMPT:766, gCampPlay:767, gCamp:768, gAutoEnd:783, gCraftCost:786, gGigChart:789, gSplash:796, gSuggest:802, GLVR:818, gLvReward:819, gLvNext:820, gCombo:827, gWknd:830, gCotd:836, gApp:842

## js/99-main.js  (45 linii)
_START: pierwsze wczytanie danych, przywrócenie ustawień, uruchomienie pętli, cloudBoot(), window.__ready. Ładowany ostatni._
ROUTE_TAB:4, ROUTE_KT:5, routeBusy:6, routeParse:7, routeOf:15, routeSync:21

## Identyfikatory elementów w index.html (wg zakładek)

**Poza zakładkami (nagłówek/stopka):** setbtn, cloudbtn, subtabs

**tab-v2:** tab-v2, goc1, stage3, cv3, bar-v, v2a, v2d, v2end, v2hs, v2pc, v2ph, v2cd, v2he, v2lab, v2cur, v2tag, v2bl, v2bg, v2eh, v2pw, v2sep, exp-v

**tab-counter:** tab-counter, gov2, cv, bar-c, a, b, cd, hs, he, cur, tag, bl, sep, exp-c

**tab-intro:** tab-intro, stage2, cv2, bar-i, ix, iy, id, ititle, ipre, ifmt, exp-i

**tab-scan:** tab-scan, skcam, skshot, skimg, skvid, skvidm, skstop, skint, skidx, skcamv, skvv, skmanual, skadd, skaddb, skprev, skpc, skpm, skfine, skpp, skft, skpscan, skpreset, skpclose, skmsg, sklist, skbar, sknames

**tab-best:** tab-best, bssrc, bsref, bsall, bsmsg, bsq, bsqac, bshist, bsf, bslist, bsmore

**tab-pack:** tab-pack, stage5, cv5, bar-w, wpack, wfmt, wdur, wrev, wopen, whit, wbg, wbgfn, wbgf, wmsg, exp-w

**tab-icons:** tab-icons, stage4, cv4, bar-k, icsel, icd, iccol, iclab, icbg, exp-k

**tab-secret:** tab-secret, sfile, sname, sstage, sempty, scv, sclose, sundo, sclear, sval, sstr, sinv, spng, sjpg, smsg

**tab-wiedza:** tab-wiedza, kwnav, kwmain

**tab-home:** tab-home

**tab-game:** tab-game

**tab-public:** tab-public, pubroot

**tab-data:** tab-data, kt-add, dprev, dpack, dpackhint, dcard, dac, dprice, dpsug, dadd, dnote, dmsg, dpackcost, drate, drfetch, drefr, dstats, chA, chR, chreset, dchart, dundo, dfilter, dwrap, dnav, dlist, dexj, dexc, dimj, dclr, dimc, dclrc, dbinfo, kt-col, kt-stat, kt-acc
