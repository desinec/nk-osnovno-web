/* Skripta samo za stranicu O klubu: godine kluba, riječi izjave na zidu i pojavljivanje u oba smjera (hodnik je u js/o-klubu-hodnik.js).
   Tko u sustavu ima isključene animacije, vidi mirnu stranicu bez klase "live". */
(function(){
"use strict";
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* godine kluba računaju se same (od 1950.) */
var NOW=new Date().getFullYear(),years=String(NOW-1950);
$$('.num[data-n="years"]').forEach(function(n){n.dataset.n=years;n.textContent=years});
$$("[data-years]").forEach(function(n){n.textContent=years});

/* izjava: svaka riječ u svoj <span>; zadnja ("ljudi") je crvena */
var q=document.getElementById("quote"),n=0;
if(q){var t=q.textContent.split(" ");q.textContent="";t.forEach(function(w,i){var s=document.createElement("span");s.textContent=w;s.style.setProperty("--w",n++);if(i===t.length-1)s.className="hot";q.appendChild(s);if(i<t.length-1)q.appendChild(document.createTextNode(" "))})}

var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(calm||!("IntersectionObserver" in window)||innerHeight<540)return;
document.body.classList.add("live");

/* --- pojavljivanje i zatvaranje u oba smjera --- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){var n=e.target;
 if(e.isIntersecting&&e.intersectionRatio>=.12){if(n.classList.contains("in"))return;n.classList.add("in")}
 else if(!e.isIntersecting){n.classList.toggle("from-top",e.boundingClientRect.top<0);n.classList.remove("in")}
})},{threshold:[0,.12],rootMargin:"-6% 0px -6% 0px"});
$$("[data-a]").forEach(function(n){io.observe(n)});

})();
