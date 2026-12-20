/* =========================================================
   ZAJEDNIČKI DIJELOVI STRANICE: ikone i grb, gornja traka,
   izbornik i podnožje. Ubacuju se u svaku stranicu na mjesta
   <div data-include="header"> i <div data-include="footer">.
   Promjena ovdje vrijedi za SVE stranice, pa je uređuje jedna osoba.
   ========================================================= */
(function(){
"use strict";
var SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="crest" viewBox="0 0 100 120">
  <path d="M50 3 L94 15 V58 C94 88 73 106 50 118 C27 106 6 88 6 58 V15 Z" style="fill:var(--accent)"/>
  <path d="M50 9.5 L88 20 V58 C88 84 70 100 50 111 C30 100 12 84 12 58 V20 Z" style="fill:var(--brand)"/>
  <path d="M15 24 L50 14.5 L85 24 V40 H15 Z" fill="#fff"/>
  <text x="50" y="35" text-anchor="middle" font-family="Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="11.5" letter-spacing=".6" style="fill:var(--brand)">NK OSNOVNO</text>
  <circle cx="50" cy="64" r="17" fill="#fff"/>
  <polygon points="50,58 55.7,62.1 53.5,68.9 46.5,68.9 44.3,62.1" style="fill:var(--brand)"/>
  <g style="stroke:var(--brand)" stroke-width="1.6" fill="none"><path d="M50 58V47M55.7 62.1L66.2 58.7M53.5 68.9L60 77.8M46.5 68.9L40 77.8M44.3 62.1L33.8 58.7"/></g>
  <text x="50" y="99" text-anchor="middle" font-family="Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="11" letter-spacing="1.5" style="fill:var(--accent)">1950</text>
 </symbol>
 <symbol id="lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
  <g fill="none" stroke="#fff" stroke-width="3"><rect x="40" y="40" width="1120" height="620"/><path d="M600 40V660"/><circle cx="600" cy="350" r="110"/><rect x="40" y="200" width="170" height="300"/><rect x="990" y="200" width="170" height="300"/><rect x="40" y="275" width="60" height="150"/><rect x="1100" y="275" width="60" height="150"/><path d="M210 290a80 80 0 0 1 0 120M990 290a80 80 0 0 0 0 120"/></g>
 </symbol>
 <symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></g></symbol>
 <symbol id="i-users" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c1.8.7 3 2.4 3.5 5.2"/></g></symbol>
 <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 2.5l8 3v6.2c0 4.7-3.3 8.2-8 9.8-4.7-1.6-8-5.1-8-9.8V5.5z" fill="none" stroke="currentColor" stroke-width="1.7"/></symbol>
 <symbol id="i-ball" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 7.5V2.5M16 10.4l4.7-1.6M14.5 15.1l2.9 4M9.5 15.1l-2.9 4M8 10.4L3.3 8.8"/></g></symbol>
 <symbol id="i-cup" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M7 3h10v6a5 5 0 0 1-10 0z"/><path d="M7 5H3.5c0 3 1.5 4.5 3.7 4.8M17 5h3.5c0 3-1.5 4.5-3.7 4.8M12 14v4M8 21h8M9.5 18h5"/></g></symbol>
 <symbol id="i-card" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></g></symbol>
 <symbol id="i-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21.5s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.5"/></g></symbol>
 <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6l9 7 9-7"/></g></symbol>
 <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 3h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 5.1 5.1l1.4-2.3L19 13.5V17a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></symbol>
 <symbol id="i-hand" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 13.5l4-3.5h4l3 2.5h-4M9.5 12.5l6 .5 5-3.5M2.5 19.5l3-2h7l8-6"/></g></symbol>
</svg>`;

var HEADER = `<div class="topbar"><div class="wrap">
 <div><span>📍 <span class="ct-addr"></span></span><span class="tb-r">✉ <span class="ct-email"></span></span></div>
 <div class="tb-r"><b>Upisi u školu nogometa su otvoreni</b></div>
</div></div>

<header class="bar" id="bar"><div class="wrap">
 <a class="brand" href="index.html" aria-label="NK Osnovno, početna stranica">
  <svg aria-hidden="true"><use href="#crest"/></svg>
  <span><b>NK Osnovno</b><small>Nogometni klub · od 1950.</small></span>
 </a>
 <button class="burger" id="burger" aria-label="Izbornik" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
 <nav class="nav" id="nav" aria-label="Glavni izbornik">
  <a href="index.html">Početna</a><a href="o-klubu.html">O klubu</a><a href="skola-nogometa.html">Škola nogometa</a><a href="clanarina.html">Članarina</a><a href="sponzori.html">Sponzori</a><a href="kontakt.html">Kontakt</a>
  <a class="btn sm" href="skola-nogometa.html">Upiši dijete</a>
 </nav>
</div></header>`;

var FOOTER = `<footer>
 <div class="wrap">
  <div>
   <div class="f-brand"><svg aria-hidden="true"><use href="#crest"/></svg><b>NK Osnovno</b></div>
   <p style="max-width:36ch">Nogometni klub s tradicijom od 1950. Klub našeg mjesta, naše djece i naših navijača.</p>
  </div>
  <div>
   <h4>Stranice</h4>
   <ul><li><a href="o-klubu.html">O klubu</a></li><li><a href="skola-nogometa.html">Škola nogometa</a></li><li><a href="clanarina.html">Članarina</a></li><li><a href="sponzori.html">Sponzori</a></li><li><a href="kontakt.html">Kontakt</a></li></ul>
  </div>
  <div>
   <h4>Kontakt</h4>
   <ul><li class="ct-addr"></li><li class="ct-email"></li><li class="ct-phone"></li><li><a class="ct-fb" href="#" target="_blank" rel="noopener">Facebook stranica kluba</a></li></ul>
  </div>
 </div>
 <div class="f-bot"><div class="wrap"><span>© <span id="yr"></span> NK Osnovno. Sva prava pridržana.</span><span>Predložak · paket Osnovno</span></div></div>
</footer>`;

function put(name, html){
 var slot = document.querySelector('[data-include="' + name + '"]');
 if (slot) slot.outerHTML = html;
}
document.body.insertAdjacentHTML("afterbegin", SPRITE);
put("header", HEADER);
put("footer", FOOTER);
})();
