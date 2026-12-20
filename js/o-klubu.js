/* Skripta samo za stranicu O klubu: brojke koje se broje i vremenska crta */
(function(){
"use strict";
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var hasIO="IntersectionObserver" in window;
function onView(node,fn,th){if(!node)return;if(!hasIO||calm){fn();return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn();io.disconnect()}})},{threshold:th||.3});io.observe(node)}

/* godine kluba računaju se same (od 1950.) */
var years=new Date().getFullYear()-1950;
document.querySelectorAll('.num[data-n="years"]').forEach(function(n){n.dataset.n=String(years);n.textContent=String(years)});

/* brojke se odbroje kad dođu na ekran; godina 1987 kreće od 1950 da ne broji od nule */
function count(n){var to=Number(n.dataset.n),from=to>1900?1950:0,t0=null,dur=1400;
 if(calm){n.textContent=String(to);return}
 function step(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);n.textContent=String(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(step)}
 n.textContent=String(from);requestAnimationFrame(step)}
onView(document.querySelector(".stats"),function(){document.querySelectorAll(".stats .num").forEach(count)},.4);

/* vremenska crta: crta se iscrta, a kartice i točke se redom pojave */
var tl=document.getElementById("tl");
if(tl){var items=tl.querySelectorAll(".tl");tl.style.setProperty("--n",items.length);
 items.forEach(function(it,i){it.style.setProperty("--d",(i*(2/Math.max(1,items.length-1))).toFixed(2)+"s")});
 /* nakon pojavljivanja kašnjenje se makne da podizanje mišem bude odmah */
 items.forEach(function(it){it.addEventListener("transitionend",function(e){if(e.propertyName==="opacity")it.style.setProperty("--d","0s")})});
 onView(tl,function(){tl.classList.add("go")},.25)}
})();
