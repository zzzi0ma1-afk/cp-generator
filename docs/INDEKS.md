# INDEKS (generowany automatycznie — nie edytuj ręcznie)

Wygenerowano przez `tools/make_index.py`. Pokazuje deklaracje na najwyższym poziomie plików JS (plik:linia).

## js/00-core.js  (34 linii)
_RDZEŃ: skróty ($, el), stałe, pomocnicze funkcje (clamp, money, normS, uid). Ładowany pierwszy._
YEL:2, $:3, clamp:4, rng:5, num:6, GL:7, normS:9, TYPE_PL:10, TYPE_L:11, money:12, DASHX:14, el:16, uid:18, stampName:20, _scrA:23, smoothTo:24, smoothEl:33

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
_SCENA „Ikony”: ikony (ostrzeżenie, strzałka, gwiazda, HIT, serce, monety) - readIcon, drawIconShape, renderIcon._
IC:3, cv4:4, lay:5, lsn:6, K:7, ICOL:8, readIcon:9, poly:10, chamf:11, starPts:12, octPts:13, drawCoin:14, drawIconShape:24, renderIcon:64

## js/14-scene-secret.js  (80 linii)
_Zakładka „Secret” (pikselizacja obrazu): wczytanie zdjęcia, zaznaczanie obszarów, zapis._
S:3, scv:4, mkc:5, secBlock:6, secPath:7, secRender:13, secDraw:34, secLoad:35, setSMsg:44, sst:46, spt:49, secClose:63, secSave:70

## js/15-secret-video.js  (214 linii)
_Zakładka „Secret wideo”: przycięcie filmu, pikselizacja obszarów (które mogą jechać za kartą) i zapis MP4; opcjonalnie fragment doklejony na początek całego filmu._
SV:4, svv:5, svMsg:6, svFmt:7, svAt:9, svLive:13, svPath:14, svPaint:18, svDraw:28, svTl:36, svList:42, svPush:48, svKey:49, svLoad:55, svGo:77, svToggle:78, svTrim:81, svPt:92, svBox:93, svUp:110, svEd:118, svSeek:126, svGrab:128, svAudio:146, svProbe:150, svRaw:159, svExport:160

## js/20-cards-data.js  (6 linii)
_DANE STAŁE: CARDS_RAW (lista 153 kart: slug, nazwa, typ, koszt), ART (adres okładek), ARTS (okładki wpisane na stałe)._
CARDS_RAW:3, ART:4, ARTS:5

## js/21-cards-db.js  (16 linii)
_Baza kart w pamięci (DB, bySlug, byNorm), buildDB() łączy CARDS_RAW + karty własne (cp_cards_extra)._
DB:2, buildDB:3

## js/22-art.js  (178 linii)
_OKŁADKI (własna → ARTS → pobrana z ripperdeck.gg), thumb(), okno „Zmień okładkę”, getPage; ORAZ STAN DANYCH: D, loadD, saveD, dMsg, parsePrice, cardOf, Wv (stan wideo)._
ART_KEY:3, artCache:4, artCustom:5, saveArt:6, saveArtCustom:7, ckey:8, prevCard:9, pageCache:10, getPage:11, parseArtFile:19, artPending:30, artPump:31, resolveArt:32, artUrl:55, PA_KEY:58, paFile:59, paLoad:60, imgToDataUrl:66, THQ:76, thLazy:77, thumb:78, openArtDialog:104, cardOf:162, D:164, LS:165, pmeta:166, pcost:167, plabel:168, dNote:169, dMsg:170, loadD:171, CL:172, Wv:173, saveD:174, parsePrice:175, parseSigned:176

## js/23-autocomplete.js  (55 linii)
_Pole „Karta” w formularzu dodawania: podpowiedzi (acSearch/acRender/acPick) i podgląd (showPrev)._
dcard:3, acNumWant:5, numNorm:6, numEq:7, acNumSearch:8, acSearch:19, showPrev:26, acRender:32, acPick:43

## js/24-prices.js  (65 linii)
_CENY (Cardmarket): fetchHtml (+proxy), getPrices, suggestPrice, addEntry (dodanie wpisu)._
PRC_PROXIES:3, fetchHtml:4, pickDefaultPrinting:18, getPrices:19, psug:20, psugClear:21, chipLabel:23, suggestPrice:24, addEntry:52

## js/25-dialogs.js  (21 linii)
_Własne okienka potwierdzeń askConfirm/askAlert (zamiast confirm/alert przeglądarki)._
askConfirm:3, askAlert:11, askThree:13

## js/26-price-history.js  (42 linii)
_HISTORIA CEN: plakietka stara→obecna (deltaBadge), wykres zmiany ceny, odświeżanie cen._
HKC:3, savePH:4, pkey:5, basePrice:7, histOf:9, deltaBadge:12, refreshCard:21, openPriceChart:22

## js/27-drag.js  (32 linii)
_Przeciąganie wpisów uchwytem ⠿ (zmiana kolejności w obrębie paczki), mysz i dotyk._
dragOK:3, dragHandle:4, drag:5, dragEnd:6

## js/28-rarity.js  (41 linii)
_RARITY: ikony SVG, mapa slug→rarity (RAR), ściągawka po najechaniu (rarShow), rarEl()._
RARS:3, RPATH:5, RVB:13, rarKey:15, RAR:16, setRar:17, rarIcon:18, rtTimer:21, rarHide:22, rarShow:23, rarEl:35

## js/29-boxes-undo.js  (128 linii)
_BOXY (nazwa setu, ikonka, numeracja topper/paczki w boxie), widok „wg boxów” (renderBoxes) i COFANIE (pushUndo/undo)._
UNDO:3, pushUndo:4, updUndo:5, undo:6, bxs:9, allPackIds:10, boxOf:11, boxOrder:12, packsOfBox:13, packsOpenOrder:15, boxIds:18, BXUI:20, bxUiSave:21, bxOpen:22, bxAllIds:23, bxG:24, bxTgUpd:25, bxAnim:28, bxSetAct:40, bxToggle:42, bxAll:43, bxTgBtn:44, bxSpacer:46, bxObs:50, bxObserve:51, newPackId:57, packOrd:58, boxName:59, updPackHint:60, DPF:65, dpE:66, dpKart:68, dpLoose:69, dpFrom:70, dpDraw:71, dpResolve:84, iconFromBlob:91, ensureBoxes:92, addPackTo:93, typBtn:94, packBlock2:95, boxBlock:108, renderBoxes:120

## js/30-data-list.js  (141 linii)
_Zakładka DANE - lista: przenoszenie ± (movePack), wiersz karty (entryRow), wykres bilansu (drawChart), renderD/renderD0 i przełączniki widoków._
dview:3, movePack:4, entryRow:13, packCost:23, NBP_KEY:25, rate:26, nbpShow:27, nbpLoad:28, dnObs:39, dnLock:41, dnMob:42, dnSet:43, dnBtnUpd:44, DNRE:57, dnReorder:58, buildDNav:73, renderD:103, renderD0:104

## js/31-counter-generator.js  (72 linii)
_GENEROWANIE LICZNIKÓW dla paczki: genPack, genPanel, ZIP (zipFiles), nazwy plików._
GEN:3, safeName:4, zipFiles:5, genCaption:19, genPack:23, genPanel:51

## js/32-data-backup.js  (56 linii)
_Eksport/import samego spisu kart (JSON/CSV), import listy kart, czyszczenie._
csvCell:3, importEntriesJson:7, parseCardList:19

## js/33-chart.js  (132 linii)
_WYKRES BILANSU (zakładka Dane): rysowanie, przybliżanie (CTRL + kółko myszy / szczypanie), przesuwanie, wybór punktu i panel szczegółów._
CHT:3, chZoomed:4, chBuild:5, chPrice:13, drawChart:14, chSetView:56, chZoom:57, chReset:58, chPick:60, chStep:67, chTip:75, chClosePanel:84, chShowPanel:85

## js/34-collection-art.js  (3 linii)
_DANE: rewers karty jako SVG (COL_BACK_SVG: yellow = zwykła karta, dark = odwrócony rewers Legend). Od 1.49 przerysowany czysto: bryły z krawędziami w pionie/poziomie/45°, proste linie, napis z wektorowych konturów liter (Rajdhani). Jedna bardzo długa linia — NIE otwieraj tego pliku w całości. Źródłowe pliki: assets/images/rewers-*.svg. Używa ich 34-collection.js (colBackFace) i 51-pack-open.js (backImg)._
COL_BACK_SVG:2

## js/34-collection.js  (514 linii)
_KONTO → „Kolekcja” (od 1.34): podzakładki „Dodaj karty” / „Kolekcja”, siatka kart z pochylaniem pod kursorem, filtry, karty nieposiadane (wyszarzone), widok szczegółów z wariantami postaci. Dane tylko do odczytu z D.entries i DB - nic tu nie zmienia kolekcji._
COL_KEY:2, COLS:3, COL_SORTS:6, setOn:9, colSave:10, colKey:11, colWish:14, colWished:15, colWishToggle:16, colWishT:18, colWishHit:19, colMinPrice:20, colBase:21, colVarName:22, colRarLabel:23, COL_NOSET:25, colSetsOf:26, colRarsOf:35, RORD:42, colEntRar:43, colVariants:49, colVarSets:56, colMinPriceR:63, colOwnOf:64, colVarPs:66, colSet:71, colNumC:74, colNum:75, colMkt:79, COLC_KEY:86, COLC:87, colcSave:88, colcSrvD:89, colcLoad:90, colParseColors:97, colCI:104, colcBusy:105, colFetchColors:106, colModel:119, colList:131, colTilt:159, colTile:168, colRow:178, BIND_MQ:190, colBinder:192, BIND_PRE:212, bindPre:213, bindAnim:222, bindSnap:223, bindFlip:229, bindRO:281, bindNameH:282, COL_BACK:294, colBackFace:296, colCloudNag:300, COL_LAST:307, colOpen:308, colFB:411, colFilt:412, colUI:446, colBuild:447, colWelcome:463, renderCol:471, colVisible:491, colRefresh:492, ktShow:495, ktVis:503, colTrend:509

## js/35-stats.js  (221 linii)
_KONTO → „Statystyki” (od 1.45): podsumowanie kolekcji liczone z D.entries / D.meta (tylko odczyt): wydatki i bilans, paczki (najlepsza / najgorsza),_
renderStats:3, stBadgeData:70, stBdgAll:115, stBadges:116, stMissing:127, stCopyBtn:144, stDupes:147, NL:152, stValueHist:155, BDG_MAX:171, bdgPins:172, bdgPinInfo:174, bdgSetPin:175, bdgPop:178, bdgRow:198, stWorth:200, stBoxCalc:209

## js/36-account.js  (179 linii)
_KONTO (od 1.49): Konto → „Ustawienia konta” (nick, avatar, profil publiczny, przycisk Zapisz), baner profilu (Statystyki, Kolekcja),_
ACC_DEF:4, accGet:5, accSummary:11, accOwned:17, accAv:18, accStats:19, accProg:29, accBanner:32, accTabBtn:42, accImg:49, accRender:51, accPublish:83, pubLink:96, pubShare:97, pubCard:100, pubTry:131, renderPublic:132, pubMyCnt:168, pubDecks:170, pubTopCards:172

## js/36a-private.js  (55 linii)
_1.0234: „Publiczne” - podgląd kont NIEPUBLICZNYCH, tylko dla właściciela strony i tylko do odczytu._
PRIV:5, privReset:6, privJson:7, privLoad:8, privCards:21, privBar:29, privCard:33, privList:42

## js/37-mobile.js  (189 linii)
_1.50: wersja na telefon - dolny pasek nawigacji (.mnav), arkusz „Więcej” (.msheet), zwijane filtry (.mfbtn) i rozwijane opisy._
MOB_MQ:4, MOB_IC:5, MOB_TABS:15, MOB_TOOLS:16, mobTab:17, mobCur:18, mobSync:19, mobWishHits:32, mobSheet:33, mobBuild:34, MOB_KT:60, mobSwipe:61, mobFilt:71, mobDense:83, mobFilters:89, mobInit:93, WN_VER:109, whatsNew:117, MOB_BIP:149, mobStandalone:150, mobIOS:151, mobCanInstall:152, mobInstall:155, qxAdd:165, QX_SEL:169, qxScan:170

## js/38-decks.js  (163 linii)
_2.47: TALIE Z PRAWDZIWYCH KART (Konto → Talie). Talie zapisane w SETT.pdecks (idą do chmury razem z ustawieniami)._
PD:4, pdList:5, pdSave:6, pdIsLeg:7, pdOwned:8, pdMissing:10, pdCheck:14, pdSum:20, renderDecks:21, pdEditor:44, pdImport:78, pdToGame:87, pdText:95, pdParse:97, pdPaste:109, pdB64:117, pdUnB64:118, pdLink:119, pdFromUrl:120, pdCurve:129, pdImage:132, cardsImage:137

## js/39-top-decks.js  (106 linii)
_1.0232: TOPOWE TALIE (Konto → Talie → „🏆 Topowe talie”). Najczęściej grane: data/top-decks.json (automat tools/update_top_decks.py, raz dziennie),_
TOPD:6, topCnt:8, topSw:9, topEff:10, TOP_ROLE:13, topRoles:17, topScore:18, topSubs:22, topSwap:30, topKeep:31, topTr:33, topTrEl:34, topTrBtn:35, topShort:37, topLoad:38, topOpen:47, topBar:48, topBtn:50, TOPCOL:59, topCols:60, topMiss:62, renderTop:63, topTip:79, topDetail:80

## js/39a-top-tips.js  (84 linii)
_1.0233: porady „Jak grać” i karty kluczowe topowych talii (używa 39-top-decks.js)._
TOP_TIPS:5, TOP_LEG:55

## js/40-scanner.js  (119 linii)
_SKANER (zdjęcia i kamera): OCR (Tesseract.js), dopasowanie nazw, odczyt numeru z rogu, lista wyników renderScan, dodawanie do paczki._
NK:5, saveNum:6, numIdxAdd:7, numFromFiles:8, lev:9, simil:10, scoreName:11, analyzeOCR:12, tessP:26, loadTess:27, tw:29, ocrCanvas:30, convexHull:31, readNumber:36, SCN:58, skmsg:59, scanSource:60, findCardByText:72, renderScan:73, scanTargetBox:96, addScanned:97, guard:110

## js/41-scanner-video.js  (142 linii)
_SKANER - nagrania: tryb ręczny (podgląd po pauzie, zoom, suwak klatek, ręczne dodawanie) i tryb auto (pula silników OCR, buildItems)._
PV:3, pvDims:4, pvRect:5, pvDraw:6, pvOpen:15, pvClose:16, pvSeek:17, pvStep:22, addManualCard:41, POOL:58, poolInit:59, poolPump:60, ocrPool:61, analyzeFrame:62, buildItems:77, skPriceTxt:119, skDrawTag:120, SKL_LAST:129, skLive:130, skTagThumb:138

## js/50-scene-pack-video.js  (159 linii)
_ZAKŁADKA „Wideo” (wideo z paczki) + REJESTR SCEN (const scenes), przełączanie zakładek, pętla animacji (loop)._
cv5:3, buildBg:4, packImg:22, readPack:28, wrapText:47, drawFace:48, renderPack:56, scenes:100, active:111, sizeLabels:112, loop:115, TT_SUB:135, TAB_KEYS:136, ttLast:137

## js/51-pack-art.js  (3 linii)
_DANE: grafika paczki (PACK_ART, WebP jako data-URL, żeby canvas nie był „skażony” przy eksporcie wideo). Jedna bardzo długa linia — NIE otwieraj tego pliku w całości, nie ma tu logiki. Używa jej 51-pack-open.js (drawPack)._
PACK_ART:2

## js/51-pack-open.js  (108 linii)
_ANIMACJA OTWIERANIA PACZKI (od 1.35) na początku filmu w zakładce „Wideo”: zamknięta paczka → rozcięcie od góry → karty wysuwają się rewersami do kamery → obrót → pierwsza karta._
OPEN_T:3, packOK:6, BACK_IMG:8, backImg:9, backVar:13, packShape:16, drawPack:23, drawPackOld:30, drawBack:43, drawBackOld:48, drawOpening:57, glow2:107

## js/52-automation.js  (619 linii)
_Zakładka „Automatyzacja” (TikTok, tylko właściciel): montaż nagrania z otwierania paczki._
AU:7, auv:9, auMsg:10, auFmt:11, auId:12, AU_KEY:13, auR2:16, auPln:17, auSavePos:18, AU_LINES_KEY:20, auSaveLines:22, auKey:25, auSave:26, auLoadProj:28, auPush:29, auUndo:30, auDB:32, auIdb:33, auSnd:34, auItems:42, auIdx:48, auSpans:49, auAuto:57, auChain:68, auV:76, auPrepV:82, auIntroCfg:93, auPrepIntro:94, auPlan:98, AU_SM:107, auPix:108, auRects:118, auOverlay:120, auSnapDraw:133, auSnap:141, auPosSave:144, auPosList:154, auDraw:165, auSeekTo:177, auEnter:182, auTick:183, auSndCross:189, auPlaySnd:190, auPlay:192, auPause:202, auToggle:203, auStep:204, auTlScroll:205, auChanged:208, auSndKey:210, auVolOf:211, auVolUI:212, auCut:224, auKill:231, auLane:237, auDrop:238, auStr0:248, auTl:260, auCardObj:288, auPop:295, auPopOut:300, auPopClose:301, auB:302, auSegMenu:303, auCardMenu:318, auCustomSnd:337, auTimer:342, auIntroEdit:358, auBoxes:380, auCards:393, AU_HEVC:411, auSniff:412, auLoad:414, auNav:441, auPt:459, auHit:460, auUp:470, auWas:507, auThumbText:516, auThumbLabel:520, auSeek:536, auGrab:538, auTS:558, auAudio:564, auExport:574

## js/53-auto-adjust.js  (82 linii)
_Automatyzacja: suwaki „Dostosuj” jak w TikToku (jasność, kontrast, nasycenie, blask, temperatura...)._
AU_ADJ:5, AU_ADJ_LAST:9, auAdj0:10, auAdjOn:12, auAdjCurve:14, auAdjFilter:30, auGrainC:47, auGrain:48, auAdjTmp:51, auAdjApply:52, auAdjUI:66, auAdjSaved:81

## js/54-auto-icons.js  (41 linii)
_Automatyzacja: ikony z zakładki Ikony na filmie (kafelki w zakładce „Edycja” razem z intro)._
AU_ICONS:4, auIcName:5, auIcRender:7, AU_ICT:8, auIcThumb:9, auIcActive:11, auIconsDraw:12, auIconAt:16, auIconMenu:21

## js/60-export.js  (331 linii)
_EKSPORT PNG/MP4/GIF/APNG/WEBM/MOV (exportPNG, exportMP4, exportGIF, exportAPNG, exportWEBM, exportMOV; dźwięk sndLoad/sndTrack), download()._
cancel:3, sleep:5, setMsg:6, setProg:7, busy:8, download:9, scaled:10, endT:11, exportPNG:13, exportMP4:19, frameData:48, emptyA:49, grabFrame:51, matteFix:53, CRCT:55, crc32:56, pngChunk:57, pngParts:58, exportAPNG:61, exportGIF:84, SND:104, sndLoad:105, sndTrack:117, sndOn:123, webmDur:125, EB:138, webmBuild:150, webmOpus:175, webmStore:193, alphaSplit:194, exportWEBM:197, exportWEBMrt:237, qtB:269, qtW:270, QT_M:271, qtTrak:272, exportMOV:280, run:317

## js/70-cloud.js  (168 linii)
_CHMURA Firebase: logowanie (Google/e-mail), synchronizacja kart/paczek/ustawień/okładek (cloudApply/cloudPush), okno ☁ Chmura._
CK:3, FB_DEFAULT:4, fbErr:5, loadScript:6, fbLoad:7, parseCfg:8, ser:13, eDoc:14, cmsg:15, cloudBtnLbl:17, cloudDirty:18, localSave:19, cloudStop:20, cloudStart:21, cloudListen:26, cloudApply:32, cloudPush:62, cloudBoot:80, CLI:83, clIco:92, openCloud:94

## js/71-backup-all.js  (48 linii)
_„Eksport wszystkiego” i „Import wszystkiego” (JSON ze wszystkimi danymi i ustawieniami)._
BK_SMALL:3, BK_KEYS:4, imAllFile:16

## js/72-settings.js  (29 linii)
_Zapamiętywanie ustawień pól formularzy w przeglądarce (SETT) i przycisk „Przywróć domyślne”._
SET_KEY:3, SET_SKIP:4, setOK:5, SETT:6, persistSettings:7, restoreSettings:8, onSetChange:16

## js/73-cm-data.js  (3 linii)
_DANE CARDMARKET (wygenerowane: tools/make_cm_data.py). Wiersz: [nazwa, idZestawu, idProduktu, trend, najniższa, trend foil, najniższa foil]._
CMS:2

## js/74-pricesrc.js  (146 linii)
_CENY CARDMARKET (oficjalny plik cen) - jedyne źródło cen od 2.42; numery i rzadkości wydań z data/printings.json; ikona ⚙ „Ustawienia”._
CM_BASE:3, CM_EXP:5, CM_NOVA:6, MK_KEY:7, CMD:9, cmEur:10, cmIsLow:11, cmLabel:12, cmIndex:13, PRN_KEY:15, prnOf:16, prnLoad:17, appReady:24, prnApply:25, cmList:34, cmLoadCache:46, cmLiveStart:47, setId:61, pickFor:66, pickForHist:73, repriceAll:74, readJ:80, phPut:82, cmRecord:83, cmSnapAll:91, cmFillMK:96, cmEnsureMK:104, cmAfterData:105, openSettings:106, prnReady:143, fcmd:145

## js/75-history-srv.js  (83 linii)
_HISTORIA CEN Z SERWERA (od 1.40): plik data/price-history.json dopisywany codziennie przez GitHub Actions (.github/workflows/prices.yml, tools/update_history.py)._
SH_KEY:4, SH:5, shCache:7, shLoad:8, shStatus:21, shPid:28, shSeries:38, shHist:45, shCardChart:54

## js/76-totop.js  (17 linii)
_Przycisk „na górę” (prawy dolny róg): pokazuje się po przewinięciu strony, strzałka z ikony Uncommon._
(brak deklaracji na najwyższym poziomie)

## js/80-best.js  (121 linii)
_THE BEST: ranking najdroższych wydań kart (ceny Cardmarket zapisane w MK); filtry rarity i zestawów; „Pokaż więcej” do top 25; wykres zmiany ceny._
BF_KEY:2, MK:3, BF:4, mkSave:5, BEST_MAX:6, bestAll:7, bestShort:12, bestOwn:14, bestItems:21, sparkline:22, bestRow:31, bsOpen:41, bestFilters:42, renderBest:88, bestMovers:103, bestRarity:113

## js/82-wiedza.js  (44 linii)
_WIEDZA: poradniki o TCG. Lewy spis jest przyklejony (sticky) i podświetla czytany poradnik._
KW:5, KWCUR:16, kwGet:17, kwLead:18, kwShow:19, kwAll:30, renderWiedza:37

## js/84-home.js  (233 linii)
_STRONA GŁÓWNA („Start”): hero z zachętą do konta, pokazowa partia Afterlife (animacja), funkcje strony, 3 kroki, najdroższe karty._
goTab:2, homeDemo:3, renderHome:4, homeTop:37, homeDemoOld:44, HOME_GAMES:75, HREC:76, hRand:77, homeRecord:78, homeRecAll:94, homeDemoEl:98, homeDemoElOld:113, homeReplay:119, gShufH:144, homeMine:146, HOME_NEWS:162, homeNews:166, homeDeckTip:168, homeCotd:172, hlOpen:184, hlDaySub:203, homeHL:204, hlDayState:213, hlDaily:214

## js/85-game-core.js  (302 linii)
_AFTERLIFE — silnik gry Cyberpunk TCG (zasady wg gosolo.pl/pelne-zasady). Stan gry G, akcje graczy, walka, kradzież gigów, bot._
GDATA:3, GKW:4, gLoad:5, gPlayable:12, G:13, gInst:14, DICE:15, gShuf:16, roll:17, gNew:18, me:27, gLog:28, gName:29, gCred:31, credCmp:32, gPow:33, gEff:39, gHas:40, gAllCards:41, gReady:42, gSpend1:43, gUnits:44, gGigsN:45, gMoney:47, gPay:48, gCost:59, gDraw:62, gChoose:64, uScore:69, gChooseRivalUnit:70, gChooseOwnUnit:71, gLeave:73, gDefeat:80, gBottom:92, gAmt:94, gGigUp:95, gGigDown:101, gGigAdj:105, gMin:109, gPairs:110, g8:111, gSteal:112, gStartTurn:126, gEndTurn:148, gOverCheck:160, gEnd:161, gCanPlay:163, gPlay:168, gCanSell:188, gSell:189, gFreeCall:190, gCanCall:191, gCall:192, gCanSolo:200, gSoloCost:201, gSolo:202, gCanAttack:206, gAdrNow:213, gStealOk:214, gSpentHook:215, gTargets:217, gAttack:223, gFight:248, gWait:266, gBotReact:267, GBOT:273, gBotTurn:274

## js/86-game-cards.js  (194 linii)
_AFTERLIFE — efekty kart (GC[slug]). Haki: play, attack, defeated, call, spend{cost,quick,fn,ok}, aura, selfPow, cost, costMod,_
buff:4, discardR:5, discardMe:6, trashTop:7, toHandFrom:8, searchTop:9, defR:10, spendR:11, cmpCred:12, hasCls:13, oneOf:14, giveSpend:15, once:16, hostOf:17, yes:18, gearsOf:20, killGear:21, gigSwap:23, readyEddies:26, gigTouched:27, plac:28, GC:29, gSpendables:186, gUseSpend:193

## js/87-game-ui.js  (248 linii)
_AFTERLIFE — interfejs: lobby (graj z botem / ze znajomym / ranking), talie, sklep (ED), nagrody dzienne i zadania, stół do gry, tłumaczenie kart._
GS_KEY:2, GSV:3, gsSave:5, gsScore:7, gsAdopt:8, today:10, GPL:11, gLoadPL:12, COLN:14, gText:15, gFmt:16, gTextEl:17, gStarter:19, gDeckCheck:29, GDECK_MAX:40, gOwn:41, gMissing:42, gGrantStart:43, gMyDecks:44, gDecks:45, QUESTS:47, gDaily:48, gQuest:53, PACKS:55, gOpenPack:56, gSellVal:62, GV:64, renderGame:65, gMenu:85, gQuests:95, gShop:101, gPackShow:116, gRules:121, gDecksView:132, gDeckEdit:140, gArt:159, gCardEl:160, gPowSafe:168, gEndResolve:170, GSVlvl:171, gLoop:172, gOnEnd:181, gUiReaction:187, gWelcome:202, gReport:212, gReports:237

## js/88-game-table.js  (944 linii)
_AFTERLIFE 2.38 — stół jak prawdziwa mata (fixer z lewej, pole, Legendy + Eddies pod polem, talia/trash z prawej, paski gigów przy krawędzi),_
GME:1, GT:5, MATS:6, gMat:11, GIMG:13, gImgUrl:14, gFace:20, gTrOver:27, gFore:31, gK:37, gZoom:56, gRender:63, gMatEl:82, gMidEl:109, gFan:119, gBubble:131, gHandMenu:138, gUnitMenu:142, gPreview:149, gPileShow:156, gToast:157, gOnBoard:159, gUiChoose:160, gUiBlock:169, gPeek:171, gPick:174, gBanner:175, gAutoPay:183, gUiPay:184, gPayToggle:188, gPayDone:189, gAnnounce:191, gStart:200, gMulligan:209, gAct:221, gPickTarget:222, gDo:224, gExec:225, gWinOn:232, gSleep:235, gFlipFirst:236, gFlipLast:237, gTurnBanner:252, gRollAnim:259, gFightAnim:265, gStealAnim:271, gSafe:278, gHint:281, GAC:289, gSnd:290, gOnEnd:299, gDragStart:333, gFloatAt:356, GMX:361, gArrow:363, gTip:380, gTips:385, gSeeable:396, gById:397, GLP:399, gMenu:403, gConfetti:431, gLoop:433, gVsIntro:444, gDecksView:453, gMissShow:476, gDeckEdit:480, gPackShow:516, gQuests:528, gRules:541, gAtkShow:557, GBOTN:568, GKWH:570, gKwHelp:571, GMUS:574, gMusic:575, gHelp:586, GACH:594, gAchCheck:609, gAchView:610, GACHP:612, GSAY:615, gBotSay:617, gShake:625, gAutoFill:627, gChal:634, gColl:637, gSimBots:653, gPassScreen:660, gHotTurn:663, gStartHot:664, gHotEnd:673, gHotPick:680, GRANKS:686, gRank:687, GAR_COST:690, gArRand:691, gArOpts:692, gArPick:697, gArDeck:698, gArena:699, gArPlay:721, GEMO:725, GEMOR:726, gEmote:727, gShufAnim:733, GTUT:736, gTutStart:745, gTutTick:747, SLEEVES:758, gSleeveSvg:775, gSlv:794, gSleevesShop:795, gVol:800, gSndPanel:801, gRecap:812, gMvp:821, gCountUp:826, GCAMP:831, gCampBot:834, GCAMPT:836, gCampPlay:837, GCAMPD:839, gCampDeck:840, gCamp:841, gAutoEnd:854, gCraftCost:857, gGigChart:860, gSplash:867, gSuggest:874, GLVR:890, gLvReward:891, gLvNext:892, gCombo:899, gWknd:902, gCotd:908, gApp:914, gWatch:918, gWPause:925, gWatchBoot:926

## js/89-game-net.js  (129 linii)
_AFTERLIFE — gra ze znajomymi online (2.41). Połączenie bezpośrednie (WebRTC przez PeerJS z CDN, bez konta)._
NET:4, NET_PRE:5, gNetLib:6, gNetSend:7, gSer:9, gNetSnap:10, NHID:16, gMat1:17, gMatObj:19, gNetApply:20, gNetPush:25, gNetResync:27, gRef:29, gDeref:30, gNetAsk:31, gNetChoose:32, gNetPay:35, gNetBlock:37, gNetPeek:38, gFx:39, NFX:40, gNetStart:42, gNetReset:52, gNetLeave:53, gNetMenu:54, gNetEnd:55, gNetAgain:60, gNetDo:62, gNetExec:63, gNetAnswer:68, gNetFlushQ:75, gNetMsg:77, gNetEmo:98, gNetConn:99, gFriends:103

## js/90-game-hand.js  (31 linii)
_AFTERLIFE — najeżdżanie na karty w ręce i w ręce startowej (2.42)._
HOV:4, gHovPick:5, gHovSet:14, gHovRun:17

## js/99-main.js  (105 linii)
_START: pierwsze wczytanie danych, przywrócenie ustawień, uruchomienie pętli, cloudBoot(), window.__ready. Ładowany ostatni._
ROUTE_TAB:4, ROUTE_KT:5, routeBusy:6, routeParse:7, routeOf:16, RT_BASE:23, routeTitle:24, routeSync:27, qsNav:62, qsOpen:67, kbHelp:80

## Identyfikatory elementów w index.html (wg zakładek)

**Poza zakładkami (nagłówek/stopka):** setbtn, cloudbtn, subtabs

**tab-v2:** tab-v2, goc1, stage3, cv3, bar-v, v2a, v2d, v2end, v2hs, v2pc, v2ph, v2cd, v2he, v2lab, v2cur, v2tag, v2bl, v2bg, v2eh, v2pw, v2sep, exp-v

**tab-counter:** tab-counter, gov2, cv, bar-c, a, b, cd, hs, he, cur, tag, bl, sep, exp-c

**tab-intro:** tab-intro, stage2, cv2, bar-i, ix, iy, id, ititle, ipre, ifmt, exp-i

**tab-scan:** tab-scan, skcam, skshot, skimg, skvid, skvidm, skstop, skint, skidx, skcamv, skvv, skmanual, skadd, skaddb, skprev, skpc, skpm, skfine, skpp, skft, skpscan, skpreset, skpclose, skmsg, sklist, skbar, sknames

**tab-best:** tab-best, bsq, bsqac, bshist, bsf, bslist, bsmore

**tab-pack:** tab-pack, stage5, cv5, bar-w, wpack, wfmt, wdur, wrev, wopen, whit, wbg, wbgfn, wbgf, wmsg, exp-w

**tab-icons:** tab-icons, stage4, cv4, bar-k, icsel, icd, iccol, iclab, icbg, exp-k

**tab-secret:** tab-secret, sfile, sname, sstage, sempty, scv, sclose, sundo, sclear, sval, sstr, sinv, spng, sjpg, smsg

**tab-secretv:** tab-secretv, svfile, svname, svstage, svempty, svvid, svcv, sved, svplay, svprev, svnext, svtime, svtl, svsel, svkeys, svin, svout, svhead, svsa, svsb, svlen, svfull, svundo, svregs, svtools, svfrom, svto, svall, svkdel, svdel, svstr, svq, svinv, svsnd, svjoin, svexp, svcov, svcancel, svprog, svprogi, svmsg

**tab-auto:** tab-auto, aufile, auname, austage, auempty, auvid, aucv, autt, auside, aushowtt, auscc, ausci, auvol, auadj, aupsave, aupslist, auexp, authumb, authtxt, aucancel, auprog, auprogi, aued, aunav, austart, autl, autlin, auicl, aulane, ausegs, aumute, auhead, auzoom, auundo, autabs, aucbar, aubox, aupack, aucards, aumsg

**tab-wiedza:** tab-wiedza, kwnav, kwmain

**tab-home:** tab-home

**tab-game:** tab-game

**tab-public:** tab-public, pubroot

**tab-data:** tab-data, kt-add, dprev, dbox, dboxnew, dpsel, dpack, dpackhint, dcard, dac, dprice, dpsug, dadd, dnote, dmsg, dpackcost, drateinfo, dstats, chA, chR, chreset, dchart, dundo, dfilter, dwrap, dnav, dlist, dexj, dexc, dimj, dclr, dimc, dclrc, dbinfo, kt-col, kt-deck, kt-stat, kt-acc
