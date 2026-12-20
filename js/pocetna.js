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
var arts = document.querySelectorAll(".split-art");
var ticking = false;
function onScroll(){
 var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
 if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
 if (hero && copy){
  var hh = hero.offsetHeight, p = clamp(y / hh, 0, 1);
  copy.style.transform = "translate3d(0," + (p * 120) + "px,0)";
  copy.style.opacity = String(1 - p * 1.1);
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
