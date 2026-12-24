/* =========================================================
   ZAJEDNIČKI KOD za sve stranice: izbornik, kontakt podaci,
   sponzori, animacije i pomoćne funkcije (window.NK) koje
   koriste skripte pojedinih stranica.
   ========================================================= */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function each(sel,fn){Array.prototype.forEach.call(document.querySelectorAll(sel),fn)}
var MJN=["siječanj","veljača","ožujak","travanj","svibanj","lipanj","srpanj","kolovoz","rujan","listopad","studeni","prosinac"];
function money(n){return n.toFixed(2).replace(".",",")+" €"}
function clean(s,max){s=String(s||"").replace(/đ/g,"dj").replace(/Đ/g,"Dj").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^0-9A-Za-z ,.:\-+?'\/()]/g,"").replace(/\s+/g," ").trim();return s.slice(0,max)}
function ibanOk(s){s=String(s).replace(/\s+/g,"").toUpperCase();if(!/^HR\d{19}$/.test(s))return false;var t=s.slice(4)+s.slice(0,4),r=0;
 for(var i=0;i<t.length;i++){var c=t.charCodeAt(i);var v=c>=65?String(c-55):t[i];for(var j=0;j<v.length;j++)r=(r*10+Number(v[j]))%97}return r===1}
function opt(sel,val,txt){var o=el("option",null,txt);o.value=val;sel.appendChild(o)}
/* popis članarina iz CLUB.pay.fees: [{g:"naziv", amt:iznos}] */
function feeList(){return String(CLUB.pay.fees||"").split("\n").map(function(l){var p=l.split(";");var g=(p[0]||"").trim();var n=parseFloat(String(p[1]||"").replace(",","."));return g?{g:g,amt:isFinite(n)&&n>0?n:null}:null}).filter(Boolean)}
/* slanje obrazaca (Kontakt, Upis) na e-mail kluba preko Google skripte (CLUB.contact.formUrl), a dok nje nema preko servisa Web3Forms, ključ je CLUB.contact.formKey.
   o: what ("Poruka"/"Prijava"), subject, fields {naziv: vrijednost}, reply (e-mail pošiljatelja, nije obavezno),
   btn i label (gumb i njegov tekst), wait i err (mjesta za obavijesti), trap (skriveno polje za robote), done (poziva se kad je poslano) */
function sendForm(o){var C=CLUB.contact;if(o.btn.disabled)return;o.err.hidden=true;
 /* sure=true: servis je odbio slanje ili nema interneta; inače je veza pukla pa je možda ipak stiglo */
 function fail(sure){o.err.textContent=(sure?o.what+" nažalost nije poslana. Pokušajte ponovno ili nam se javite na ":"Nismo dobili potvrdu slanja, ali "+o.what.toLowerCase()+" je možda ipak stigla. Ako vam se ne javimo, kontaktirajte nas na ")+C.email+(C.phone?" ili "+C.phone:"")+".";o.err.hidden=false}
 if(!(C.formUrl||C.formKey)||navigator.onLine===false||o.trap.value){fail(true);return}
 var data=C.formUrl?{obrazac:o.what}:{access_key:C.formKey,subject:o.subject};Object.keys(o.fields).forEach(function(k){data[k]=o.fields[k]});
 if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.reply||"")&&!C.formUrl)data.replyto=o.reply; /* "Odgovori" u pošti ide ravno pošiljatelju */
 var txt=o.label.textContent,t=setTimeout(function(){o.wait.textContent="Slanje još traje. Molimo ne zatvarajte stranicu."},6000);
 o.btn.disabled=true;o.label.textContent="Šaljem…";
 fetch(C.formUrl||"https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":C.formUrl?"text/plain;charset=utf-8":"application/json",Accept:"application/json"},body:JSON.stringify(data)})
  .then(function(r){return r.json().then(function(j){if(r.ok&&String(j.success)==="true")return;
   var x=new Error(j.message||(j.body&&j.body.message)||"HTTP "+r.status);x.refused=r.status<500;throw x})})
  .then(function(){return true},function(x){console.error("Slanje obrasca:",x);fail(x.refused===true);return false})
  .then(function(ok){clearTimeout(t);o.wait.textContent="";o.btn.disabled=false;o.label.textContent=txt;if(ok)o.done()})}
window.NK={$:$,el:el,each:each,MJN:MJN,money:money,clean:clean,ibanOk:ibanOk,opt:opt,feeList:feeList,sendForm:sendForm};

/* kontakt podaci (svugdje gdje postoje .ct-addr, .ct-email, .ct-phone, .ct-fb) */
function fillContact(){var C=CLUB.contact;
 each(".ct-addr",function(n){n.textContent=C.addr});
 each(".ct-email",function(n){n.textContent="";var a=el("a",null,C.email);a.href="mailto:"+C.email;a.style.textDecoration="none";n.appendChild(a)});
 each(".ct-phone",function(n){n.textContent="";if(!C.phone){n.textContent="bit će objavljeno";return}var a=el("a",null,C.phone);a.href="tel:"+C.phone.replace(/\s+/g,"");a.style.textDecoration="none";n.appendChild(a)});
 each(".ct-fb",function(a){a.href=C.facebook||"#"})}

/* sponzori (svugdje gdje postoji [data-sponsors]) */
function renderSponsors(){var L=CLUB.sponsors||[];
 each("[data-sponsors]",function(box){box.textContent="";var max=Number(box.getAttribute("data-sponsors"))||L.length;
  if(!L.length){box.appendChild(el("p","note","Popis sponzora bit će objavljen uskoro."));return}
  L.slice(0,max).forEach(function(s){var a=el("a","sp-logo");a.href=s.url||"#";if(s.url&&s.url!=="#"){a.target="_blank";a.rel="noopener"}a.setAttribute("aria-label",s.name);
   if(s.logo){var i=el("img");i.src=s.logo;i.alt=s.name;i.loading="lazy";a.appendChild(i)}
   else{a.appendChild(el("span","sp-ph","LOGO"));a.appendChild(el("span","sp-nm",s.name))}
   box.appendChild(a)})})}

/* izbornik: označi trenutnu stranicu, mobilni izbornik, sjena pri skrolanju */
function setupNav(){var bar=$("bar"),burger=$("burger");
 var here=(location.pathname.split("/").pop()||"index.html");
 each(".nav a:not(.btn)",function(a){if(a.getAttribute("href")===here)a.setAttribute("aria-current","page")});
 function setMenu(open){bar.classList.toggle("open",open);burger.setAttribute("aria-expanded",String(open))}
 burger.onclick=function(){setMenu(!bar.classList.contains("open"))};
 /* pločica iza poveznica: prati miš i tipkovnicu, pa se vrati na trenutnu stranicu */
 var nav=$("nav"),pill=el("span","nav-pill"),prog=el("i","bar-prog"),cur=nav.querySelector("[aria-current=page]");
 pill.setAttribute("aria-hidden","true");prog.setAttribute("aria-hidden","true");nav.insertBefore(pill,nav.firstChild);bar.appendChild(prog);
 function to(a){if(!a){pill.classList.remove("on");return}
  pill.classList.toggle("move",pill.classList.contains("on"));pill.style.width=a.offsetWidth+"px";pill.style.transform="translateX("+a.offsetLeft+"px)";pill.classList.add("on")}
 each(".nav a",function(a){var t=a.classList.contains("btn")?cur:a;a.addEventListener("pointerenter",function(){to(t)});a.addEventListener("focus",function(){to(t)})});
 nav.addEventListener("pointerleave",function(){to(cur)});nav.addEventListener("focusout",function(){to(cur)});
 to(cur);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){to(cur)});
 function onScroll(){bar.classList.toggle("sc",window.scrollY>10);var h=document.documentElement.scrollHeight-innerHeight;prog.style.transform="scaleX("+(h>0?Math.min(1,scrollY/h):0)+")"}
 window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",function(){to(cur);onScroll()});onScroll()}

/* animacija pri skrolanju */
function reveal(){var items=document.querySelectorAll(".rv");
 if(!("IntersectionObserver" in window)){each(".rv",function(n){n.classList.add("in")});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});
 Array.prototype.forEach.call(items,function(n,i){n.style.transitionDelay=(i%4)*80+"ms";io.observe(n)})}

$("yr").textContent=new Date().getFullYear();
setupNav();fillContact();renderSponsors();reveal();
})();
