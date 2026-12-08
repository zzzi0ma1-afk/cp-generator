/* Pasek odtwarzania i panel „Ustawienia eksportu” (barHTML/expHTML) generowane dla każdej zakładki-sceny. */
/* ---------- interfejs: pasek odtwarzania i eksport (generowane dla każdej zakładki) ---------- */
const opt=(pct,sel)=>`<option value="${pct}"${pct===sel?' selected':''}>${pct}%</option>`;
function barHTML(p){return `<button id="${p}play" type="button">⏸ Pauza</button><input id="${p}seek" type="range" min="0" max="1000" value="0" aria-label="Przewijanie"><span class="tm" id="${p}tm"></span>`}
function expHTML(p,m,g){return `<details><summary>Ustawienia eksportu</summary><div class="grid" style="margin-top:12px">
<label>MP4 — klatki/s<select id="${p}mfps"><option>30</option><option>60</option></select></label>
<label>MP4 — rozmiar<select id="${p}msc">${[100,75,50,25].map(x=>opt(x,m)).join('')}</select></label>
<label>GIF — klatki/s<select id="${p}gfps"><option>10</option><option selected>15</option><option>20</option></select></label>
<label>GIF — rozmiar<select id="${p}gsc">${[100,75,50,25].map(x=>opt(x,g)).join('')}</select></label>
<label>GIF/APNG — podkład pod poświatę<select id="${p}gbg"><option value="none">przezroczysty (ostre krawędzie)</option><option value="#0a0204">ciemny #0a0204</option><option value="#000000">czarny</option><option value="#00ff00">zielony (chroma key)</option><option value="#ffffff">biały</option></select></label>
<label>PNG — rozmiar<select id="${p}psc">${[100,75,50,25].map(x=>opt(x,100)).join('')}</select></label></div></details>
<div class="export"><button class="primary xb" id="${p}bpng" type="button">⬇ Pobierz PNG</button><button class="primary xb" id="${p}bmp4" type="button">⬇ Pobierz MP4</button><button class="primary xb" id="${p}bgif" type="button">⬇ Pobierz GIF</button><button class="primary xb" id="${p}bapng" type="button" title="Animowany PNG z płynną półprzezroczystością">⬇ APNG (półprzezroczysty)</button><button id="${p}bcancel" type="button" style="display:none">Anuluj</button></div>
<div class="prog" id="${p}prog"><i id="${p}progi"></i></div><div class="msg" id="${p}msg"></div>`}
$('bar-c').innerHTML=barHTML('c');$('bar-i').innerHTML=barHTML('i');
$('bar-v').innerHTML=barHTML('v');$('bar-k').innerHTML=barHTML('k');$('exp-k').innerHTML=expHTML('k',100,100);$('exp-v').innerHTML=expHTML('v',100,50);$('exp-c').innerHTML=expHTML('c',100,50);$('exp-i').innerHTML=expHTML('i',100,50);$('bar-w').innerHTML=barHTML('w');$('exp-w').innerHTML=expHTML('w',100,50);
