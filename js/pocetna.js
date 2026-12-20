/* =========================================================
   SKRIPTA SAMO ZA POČETNU (index.html): premium animacije,
   paralaksa, brojači, beskonačna traka sponzora, 3D kartice
   i "magnetski" CTA gumb. Učitava se nakon js/site.js.
   ========================================================= */
(function(){
"use strict";
var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

/* --- sponzori: pretvori red u beskonačnu traku --- */
each(".sp-strip .sp-row", function(row){
 var logos = row.querySelectorAll(".sp-logo");
 if (!logos.length || reduce) return;
 var track = document.createElement("div");
 track.className = "sp-track";
 Array.prototype.forEach.call(logos, function(l){ track.appendChild(l); });
 Array.prototype.forEach.call(logos, function(l){
  var c = l.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; track.appendChild(c);
 });
 row.appendChild(track);
 row.classList.add("marquee");
});

/* --- brojači (1950, 150+, 70+ ...) kad uđu u ekran --- */
function parseCount(el){
 if (!el.dataset.final) el.dataset.final = el.textContent.trim();
 var m = el.dataset.final.match(/^(\d+)(.*)$/);
 if (!m) return null;
 var end = parseInt(m[1], 10);
 return { end: end, suf: m[2], start: end > 1000 ? end - 60 : 0 };
}
function countUp(el){
 var c = parseCount(el); if (!c) return;
 var token = el._count = {}, dur = 1600, t0 = null;
 function step(t){
  if (el._count !== token) return; /* prekinuto */
  if (!t0) t0 = t;
  var p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
  el.textContent = Math.round(c.start + (c.end - c.start) * e) + c.suf;
  if (p < 1) requestAnimationFrame(step);
 }
 el.textContent = c.start + c.suf;
 requestAnimationFrame(step);
}
function countReset(el){ var c = parseCount(el); if (!c) return; el._count = null; el.textContent = c.start + c.suf; }

/* --- promatrač u OBA smjera:
       - element ulazi s one strane s koje dolazi (dolje -> odozdo, gore -> odozgo)
       - kad se približi rubu ekrana i izađe, animacija se "zatvara" i odmiče
       Ekran je za ovo malo "skraćen" (rootMargin) da se zatvaranje vidi. --- */
if ("IntersectionObserver" in window && !reduce){
 var io = new IntersectionObserver(function(es){
  es.forEach(function(e){
   var n = e.target, isCount = n.matches(".stat b, .mini-stats b");
   var tgt = n.matches(".split") ? n.querySelector(".split-art") : n;
   var above = e.boundingClientRect.top < (e.rootBounds ? e.rootBounds.top : 0);
   if (e.isIntersecting && e.intersectionRatio >= .12){
    if (isCount){ if (!n._shown){ n._shown = true; countUp(n); } }
    else if (tgt) tgt.classList.add("in");
   } else if (!e.isIntersecting){
    if (isCount){ n._shown = false; countReset(n); }
    else if (tgt){
     /* zapamti s koje strane je otišao, da se s te strane i vrati */
     tgt.classList.toggle("from-top", above);
     tgt.classList.remove("in");
    }
   }
  });
 }, { threshold: [0, .12], rootMargin: "-6% 0px -6% 0px" });
 /* .split (roditelj) jer je sama slika na početku skroz odrezana */
 each(".stat b, .mini-stats b, .split, .rv", function(n){ io.observe(n); });
} else {
 each(".split-art", function(n){ n.classList.add("in"); });
}


/* --- ČESTITKA: kartica se otvori, pa se "Postanite dio naše priče" ispiše rukom (pero prati slova) --- */
(function story(){
 var sec = document.querySelector(".story"); if (!sec) return;
 var bg = sec.querySelector(".story-bg"), R = Math.random;
 if (!reduce && bg){
  var html = "";
  for (var i = 0; i < 28; i++){
   var dur = 9 + R() * 9;
   html += '<span class="flake" style="--x:' + (R() * 100).toFixed(1) + '%;--sz:' + (2 + R() * 3.5).toFixed(1) + 'px;--o:' + (.35 + R() * .5).toFixed(2) +
    ';--dur:' + dur.toFixed(1) + 's;--delay:-' + (R() * dur).toFixed(1) + 's;--drift:' + ((R() - .5) * 80).toFixed(0) + 'px"></span>';
  }
  for (var k = 0; k < 12; k++){
   html += '<span class="spark' + (k % 3 ? "" : " red") + '" style="--x:' + (R() * 96).toFixed(1) + '%;--y:' + (R() * 90).toFixed(1) + '%;--sz:' + (8 + R() * 10).toFixed(0) +
    'px;--dur:' + (2.5 + R() * 3).toFixed(1) + 's;--delay:-' + (R() * 4).toFixed(1) + 's">✦</span>';
  }
  bg.insertAdjacentHTML("beforeend", html);
 }
 var svg = sec.querySelector(".script"), t1 = sec.querySelector(".l1"), t2 = sec.querySelector(".l2");
 var r1 = sec.querySelector(".w1"), r2 = sec.querySelector(".w2"), pen = sec.querySelector(".pen");
 if (!svg || !t1 || !t2) return;
 var b1, b2, total = 0, raf = 0, timer = 0, VBW = 900;
 function measure(){
  b1 = t1.getBBox(); b2 = t2.getBBox(); total = b1.width + b2.width;
  [[r1, b1], [r2, b2]].forEach(function(a){ a[0].setAttribute("x", a[1].x - 20); a[0].setAttribute("y", a[1].y - 30); a[0].setAttribute("height", a[1].height + 60); });
 }
 function set(p){
  if (!total) return;
  var d = p * total, w1 = Math.min(d, b1.width), w2 = Math.max(0, d - b1.width);
  r1.setAttribute("width", d > 0 ? w1 + 20 : 0); r2.setAttribute("width", w2 > 0 ? w2 + 20 : 0);
  var on1 = d <= b1.width, bb = on1 ? b1 : b2, x = on1 ? b1.x + w1 : b2.x + w2;
  var y = bb.y + bb.height * (.5 + .22 * Math.sin(d * .21)) ;
  var sc = svg.getBoundingClientRect().width / VBW, ps = pen.offsetWidth;
  pen.style.transform = "translate3d(" + (x * sc - ps * .05) + "px," + (y * sc - ps * .95) + "px,0)";
 }
 function play(){
  cancelAnimationFrame(raf); var t0 = 0, DUR = 3600;
  sec.classList.remove("written"); sec.classList.add("writing");
  function step(t){
   if (!t0) t0 = t;
   var p = Math.min(1, (t - t0) / DUR), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
   set(.15 * p + .85 * e);
   if (p < 1) raf = requestAnimationFrame(step); else { sec.classList.remove("writing"); sec.classList.add("written"); }
  }
  raf = requestAnimationFrame(step);
 }
 function reset(){ cancelAnimationFrame(raf); clearTimeout(timer); sec.classList.remove("writing", "written", "in"); set(0); }
 var fontReady = (document.fonts && document.fonts.load) ? document.fonts.load('104px "Great Vibes"') : Promise.resolve();
 fontReady.then(function(){
  measure();
  if (reduce || !("IntersectionObserver" in window)){ sec.classList.add("in", "written"); set(1); return; }
  set(0);
  new IntersectionObserver(function(es){
   es.forEach(function(e){
    if (e.isIntersecting){ if (!sec.classList.contains("in")){ sec.classList.add("in"); timer = setTimeout(play, 1000); } }
    else reset();
   });
  }, { threshold: .3 }).observe(sec);
 });
 window.addEventListener("resize", function(){ if (sec.classList.contains("written")) set(1); });
})();

if (reduce) return;

/* --- ulaz: lopta se kotrlja po terenu do grba, grb iskoči i počne kucati --- */
(function intro(){
 var heroEl = document.querySelector(".hero"), crestEl = document.querySelector(".hero-crest");
 var ball = document.querySelector(".intro-ball"), inner = ball && ball.querySelector(".intro-ball-in");
 if (!heroEl || !crestEl || !ball || !ball.animate) return;
 heroEl.classList.add("intro");
 function done(){ heroEl.classList.remove("intro"); heroEl.classList.add("crest-in"); }
 requestAnimationFrame(function(){
  var h = heroEl.getBoundingClientRect(), c = crestEl.getBoundingClientRect(), s = ball.offsetWidth;
  if (!c.width){ done(); return; }
  var ex = c.left - h.left + c.width / 2 - s / 2, ey = c.top - h.top + c.height / 2 - s / 2;
  var sx = -s - 40, turns = (ex - sx) / (Math.PI * s) * 360;
  var end = "translate3d(" + ex + "px," + ey + "px,0)";
  var timing = { duration: 1800, delay: 300, easing: "cubic-bezier(.25,.75,.3,1)", fill: "both" };
  ball.classList.add("rolling");
  var roll = ball.animate([
   { transform: "translate3d(" + sx + "px," + ey + "px,0)", opacity: 1 },
   { transform: end, opacity: 1 }
  ], timing);
  inner.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(" + turns + "deg)" }], timing);
  roll.onfinish = function(){
   ball.classList.remove("rolling");
   done();
   ball.animate([
    { transform: end + " scale(1)", opacity: 1 },
    { transform: end + " scale(2.2)", opacity: 0 }
   ], { duration: 550, easing: "ease-out", fill: "forwards" });
  };
 });
})();

/* --- skrolanje: traka napretka, paralaksa naslovnice i slika --- */
var bar = document.querySelector(".scroll-progress span");
var hero = document.querySelector(".hero"), copy = document.querySelector(".hero-copy");
var heroLines = hero && hero.querySelector(".lines");
var arts = document.querySelectorAll(".split-art");
var ticking = false;
function onScroll(){
 var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
 if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
 if (hero && copy){
  var hh = hero.offsetHeight, p = clamp(y / hh, 0, 1);
  copy.style.transform = "translate3d(0," + (p * 120) + "px,0)";
  copy.style.opacity = String(1 - p * 1.1);
  /* teren se "polegne" u 3D kao da kamera leti iznad stadiona */
  if (heroLines){ heroLines.style.setProperty("--tilt", (p * 55).toFixed(2) + "deg"); heroLines.style.setProperty("--tilt-s", (1 + p * .25).toFixed(3)); }
 }
 Array.prototype.forEach.call(arts, function(a){
  var r = a.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  var mid = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
  a.style.setProperty("--py", (mid * -60).toFixed(1) + "px");
 });
 ticking = false;
}
window.addEventListener("scroll", function(){ if (!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

/* --- PUT LOPTE: dok skrolaš, lopta dribla kroz cijelu stranicu
       (ispod brojki -> slika O klubu -> slika Škole -> kartice -> CTA gumb)
       i za sobom crta liniju dodavanja. Na kraju: GOL! --- */
(function journey(){
 var main = document.querySelector("main"), cta = document.querySelector(".cta");
 if (!main || !cta) return;
 var NS = "http://www.w3.org/2000/svg";
 var wrap = document.createElement("div"); wrap.className = "journey"; wrap.setAttribute("aria-hidden", "true");
 var svg = document.createElementNS(NS, "svg");
 var track = document.createElementNS(NS, "path"); track.setAttribute("class", "j-track");
 var drawn = document.createElementNS(NS, "path"); drawn.setAttribute("class", "j-drawn");
 svg.appendChild(track); svg.appendChild(drawn); wrap.appendChild(svg);
 var ball = document.createElement("span"); ball.className = "j-ball";
 ball.innerHTML = '<span class="j-ball-in"><svg viewBox="0 0 24 24"><use href="#i-ball"/></svg></span>';
 var inner = ball.firstChild;
 wrap.appendChild(ball); main.appendChild(wrap);
 var word = document.createElement("span"); word.className = "goal-word"; word.setAttribute("aria-hidden", "true"); word.textContent = "GOL!";
 cta.appendChild(word);

 var L = 0, samples = [], size = 34, ready = false, goal = false;
 function pt(el, fx, fy, m){ var r = el.getBoundingClientRect(); return { x: r.left - m.left + r.width * fx, y: r.top - m.top + r.height * fy }; }
 function build(){
  var m = main.getBoundingClientRect(), W = m.width, narrow = W < 860;
  var stats = document.querySelector(".story") || document.querySelector(".stats"), arts = document.querySelectorAll(".split-art");
  var cards = document.querySelector(".cards"), btn = document.querySelector(".cta .btn-cta-ball");
  if (!stats || arts.length < 2 || !cards || !btn) return false;
  size = narrow ? 26 : 34; ball.style.width = ball.style.height = size + "px";
  var edge = W - 20, P = [];
  var s = pt(stats, .5, 1, m); P.push({ x: narrow ? edge : s.x, y: s.y + 30 });
  var a1 = pt(arts[0], .5, .5, m), a2 = pt(arts[1], .5, .5, m);
  P.push(narrow ? { x: edge, y: a1.y } : a1);
  P.push(narrow ? { x: edge, y: a2.y } : a2);
  var c = pt(cards, .5, 0, m); P.push({ x: narrow ? edge : c.x, y: c.y - 24 });
  var b = pt(btn, .5, .5, m); P.push(b);
  var d = "M" + P[0].x + " " + P[0].y;
  for (var i = 1; i < P.length; i++){ var a = P[i-1], e = P[i], my = (a.y + e.y) / 2; d += " C" + a.x + " " + my + " " + e.x + " " + my + " " + e.x + " " + e.y; }
  var H = main.offsetHeight;
  wrap.style.height = H + "px"; svg.setAttribute("width", W); svg.setAttribute("height", H);
  track.setAttribute("d", d); drawn.setAttribute("d", d);
  L = track.getTotalLength(); drawn.style.strokeDasharray = L + " " + L;
  samples = [];
  for (var k = 0; k <= 500; k++){ var l = L * k / 500, q = track.getPointAtLength(l); samples.push({ l: l, x: q.x, y: q.y }); }
  return true;
 }
 function update(){
  if (!ready) return;
  var m = main.getBoundingClientRect(), target = innerHeight * .6 - m.top;
  var n = samples.length - 1, A, B, f = 0;
  if (target <= samples[0].y){ A = B = samples[0]; }
  else if (target >= samples[n].y){ A = B = samples[n]; }
  else {
   var lo = 0, hi = n;
   while (hi - lo > 1){ var mid = (lo + hi) >> 1; if (samples[mid].y < target) lo = mid; else hi = mid; }
   A = samples[lo]; B = samples[hi]; f = (target - A.y) / ((B.y - A.y) || 1);
  }
  var l = A.l + (B.l - A.l) * f, x = A.x + (B.x - A.x) * f, y = A.y + (B.y - A.y) * f, t = L ? l / L : 0;
  ball.style.transform = "translate3d(" + (x - size / 2) + "px," + (y - size / 2) + "px,0) scale(" + (t > .97 ? 1 - (t - .97) * 20 : 1) + ")";
  inner.style.transform = "rotate(" + (l / (Math.PI * size) * 360).toFixed(1) + "deg)";
  drawn.style.strokeDashoffset = String(L - l);
  ball.classList.toggle("on", t > .002 && t < .995);
  var g = t >= .99;
  if (g !== goal){
   goal = g;
   if (g){ var br = cta.getBoundingClientRect(), bb = document.querySelector(".cta .btn-cta").getBoundingClientRect();
    cta.style.setProperty("--gx", ((bb.left + bb.width / 2 - br.left) / br.width * 100).toFixed(1) + "%");
    cta.style.setProperty("--gy", (br.width < 700 ? bb.bottom - br.top + 34 : Math.max(10, bb.top - br.top - 110)).toFixed(0) + "px");
    cta.classList.remove("goal"); void cta.offsetWidth; cta.classList.add("goal"); celebrate(); }
   else cta.classList.remove("goal");
  }
 }

 /* --- SLAVLJE: navijači ustanu i skaču, konfeti iz topova i oko natpisa GOL! --- */
 var NSs = "http://www.w3.org/2000/svg";
 var crowd = document.createElementNS(NSs, "svg"); crowd.setAttribute("class", "crowd"); crowd.setAttribute("aria-hidden", "true");
 crowd.setAttribute("viewBox", "0 0 1200 110"); crowd.setAttribute("preserveAspectRatio", "xMidYMax slice");
 (function makeFans(){
  var html = "";
  function fan(x, y, s, cls, scarf){
   var d = (Math.random() * .5).toFixed(2), arms = Math.random() < .7;
   html += '<g class="fan ' + cls + '" style="animation-delay:' + d + 's;transform-origin:' + x + 'px ' + (y + 60 * s) + 'px">' +
    '<circle cx="' + x + '" cy="' + (y + 10 * s) + '" r="' + (9 * s) + '"/>' +
    '<rect x="' + (x - 13 * s) + '" y="' + (y + 21 * s) + '" width="' + (26 * s) + '" height="' + (60 * s) + '" rx="' + (11 * s) + '"/>' +
    (arms ? '<path d="M' + (x - 10 * s) + ' ' + (y + 26 * s) + ' L' + (x - 22 * s) + ' ' + (y - 6 * s) + ' M' + (x + 10 * s) + ' ' + (y + 26 * s) + ' L' + (x + 22 * s) + ' ' + (y - 6 * s) + '" stroke-width="' + (7 * s) + '" stroke-linecap="round"/>' : '') +
    (scarf && arms ? '<rect class="scarf" x="' + (x - 24 * s) + '" y="' + (y - 12 * s) + '" width="' + (48 * s) + '" height="' + (7 * s) + '" rx="' + (2 * s) + '"/>' : '') +
    '</g>';
  }
  for (var x = 10; x < 1200; x += 34 + Math.random() * 10) fan(x, 22 + Math.random() * 6, .8, "back", false);
  for (var x2 = 25; x2 < 1200; x2 += 44 + Math.random() * 16) fan(x2, 38 + Math.random() * 8, 1, "front", Math.random() < .35);
  crowd.innerHTML = html;
 })();
 cta.insertBefore(crowd, cta.firstChild.nextSibling);

 var cv = document.createElement("canvas"); cv.className = "confetti"; cv.setAttribute("aria-hidden", "true");
 cta.appendChild(cv);
 var ctx = cv.getContext("2d"), parts = [], raf = 0;
 var COLORS = ["#ff4f5e", "#ffffff", "#ff8a94", "#79b2e8", "#ffd1d5", "#3a7fc1"];
 function burst(x, y, n, vxMin, vxMax, vyMin, vyMax){
  for (var i = 0; i < n; i++) parts.push({
   x: x, y: y, vx: vxMin + Math.random() * (vxMax - vxMin), vy: vyMin + Math.random() * (vyMax - vyMin),
   w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, r: Math.random() * 6.28, vr: (Math.random() - .5) * .35,
   c: COLORS[(Math.random() * COLORS.length) | 0], round: Math.random() < .25, t: 0, life: 152 + Math.random() * 60, ph: Math.random() * 6.28
  });
 }
 function frame(){
  var w = cv.width, h = cv.height, dpr = cv._dpr;
  ctx.clearRect(0, 0, w, h);
  for (var i = parts.length - 1; i >= 0; i--){
   var p = parts[i]; p.t++;
   p.vy += .12; p.vx *= .98; p.vy *= .975; p.x += p.vx + Math.sin(p.t * .1 + p.ph) * .6; p.y += p.vy; p.r += p.vr;
   var a = p.t > p.life - 40 ? Math.max(0, (p.life - p.t) / 40) : 1;
   if (p.t >= p.life || p.y > h / dpr + 30){ parts.splice(i, 1); continue; }
   ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x * dpr, p.y * dpr); ctx.rotate(p.r); ctx.fillStyle = p.c;
   if (p.round){ ctx.beginPath(); ctx.arc(0, 0, p.w * .45 * dpr, 0, 6.28); ctx.fill(); }
   else ctx.fillRect(-p.w / 2 * dpr, -p.h / 2 * dpr * Math.abs(Math.cos(p.t * .12 + p.ph)), p.w * dpr, p.h * dpr * Math.abs(Math.cos(p.t * .12 + p.ph)) + 1);
   ctx.restore();
  }
  raf = parts.length ? requestAnimationFrame(frame) : 0;
 }
 function celebrate(){
  var r = cta.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv._dpr = dpr; cv.width = r.width * dpr; cv.height = r.height * dpr;
  var gx = parseFloat(cta.style.getPropertyValue("--gx")) / 100 * r.width || r.width * .7;
  var small = r.width < 700, k = small ? .6 : 1;
  burst(gx, r.height * .3, 75 * k | 0, -7, 7, -11, -3);          /* oko natpisa GOL! */
  burst(0, r.height, 50 * k | 0, 3, 10, -17, -9);               /* top lijevo */
  burst(r.width, r.height, 50 * k | 0, -10, -3, -17, -9);       /* top desno */
  if (!raf) raf = requestAnimationFrame(frame);
 }
 function rebuild(){ ready = build(); update(); }
 var tick = false;
 window.addEventListener("scroll", function(){ if (!tick){ tick = true; requestAnimationFrame(function(){ tick = false; update(); }); } }, { passive: true });
 window.addEventListener("resize", rebuild);
 window.addEventListener("load", rebuild);
 if ("ResizeObserver" in window) new ResizeObserver(rebuild).observe(main);
 if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
 rebuild();
})();

if (!fine) return; /* ostalo samo za miš */

/* --- grb prati miš (3D nagib) --- */
var crest = document.querySelector("[data-tilt]");
if (hero && crest){
 hero.addEventListener("mousemove", function(e){
  var r = hero.getBoundingClientRect();
  var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  crest.style.setProperty("--ry", (x * 22).toFixed(2) + "deg");
  crest.style.setProperty("--rx", (y * -18).toFixed(2) + "deg");
  crest.style.transform = "translate3d(" + (x * 18) + "px," + (y * 14) + "px,0)";
 });
 hero.addEventListener("mouseleave", function(){
  crest.style.setProperty("--ry", "0deg"); crest.style.setProperty("--rx", "0deg"); crest.style.transform = "";
 });
}

/* --- kartice: 3D nagib + reflektor --- */
each(".cards a.card", function(c){
 c.addEventListener("mousemove", function(e){
  var r = c.getBoundingClientRect();
  var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.transitionDelay = "0ms";
  c.style.setProperty("--mx", (x * 100) + "%");
  c.style.setProperty("--my", (y * 100) + "%");
  c.style.setProperty("--ry", ((x - .5) * 10).toFixed(2) + "deg");
  c.style.setProperty("--rx", ((.5 - y) * 10).toFixed(2) + "deg");
 });
 c.addEventListener("mouseleave", function(){ c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
});

/* --- magnetski CTA gumb --- */
each("[data-magnetic]", function(b){
 b.addEventListener("mousemove", function(e){
  var r = b.getBoundingClientRect();
  var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
  b.style.transform = "translate3d(" + (x * .08) + "px," + (y * .12) + "px,0)";
 });
 b.addEventListener("mouseleave", function(){ b.style.transform = ""; });
});
})();
