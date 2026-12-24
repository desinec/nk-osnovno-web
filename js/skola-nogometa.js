/* Skripta samo za Školu nogometa: stranice skola-nogometa.html i upis.html */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt;

/* ===== UZRASTI: ovdje se mijenjaju uzrasti, fotografije i opisi =====
   n = broj iz oznake uzrasta (U-9 -> 9). Godišta se računaju sama za tekuću sezonu.
   img = fotografija (ovdje Unsplash, besplatna licenca).
   older = koliko još starijih godišta smije igrati u uzrastu (U-19: i igrači od 19 godina). */
var AGES=[
 {id:"u7", n:7, name:"Prstići",       train:"2× tjedno · 45 min",
  img:"https://images.unsplash.com/photo-1526495959496-614af90aec86?w=800&q=70&auto=format&fit=crop",
  desc:"Prvi susret s loptom kroz igru i zabavu. Učimo trčati, skakati, loviti i voditi loptu."},
 {id:"u9", n:9, name:"Početnici",     train:"2× tjedno · 60 min",
  img:"https://images.unsplash.com/photo-1622659097972-68f1d8c1829f?w=800&q=70&auto=format&fit=crop",
  desc:"Osnovne tehnike: vođenje, dodavanje i udarac. Prve utakmice na malim golovima."},
 {id:"u11",n:11,name:"Limači",        train:"3× tjedno · 75 min",
  img:"https://images.unsplash.com/photo-1680024439029-d7d4b7f4cba1?w=800&q=70&auto=format&fit=crop",
  desc:"Igra u manjim momčadima, prvi turniri i liga. Učimo igrati zajedno i misliti na terenu."},
 {id:"u13",n:13,name:"Mlađi pioniri", train:"3× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1614982515550-9bfde7c1c677?w=800&q=70&auto=format&fit=crop",
  desc:"Prva prava liga i osnove taktike. Priprema za prelazak u natjecateljski nogomet."},
 {id:"u15",n:15,name:"Stariji pioniri",  train:"3× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1598880513655-d1c6d4b2dfbf?w=800&q=70&auto=format&fit=crop",
  desc:"Natjecanje u županijskoj ligi, igra na velikom terenu i rad na kondiciji i taktici."},
 {id:"u17",n:17,name:"Kadeti",        train:"4× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1752681304917-453df272eed7?w=800&q=70&auto=format&fit=crop",
  desc:"Ozbiljniji trenažni proces, pozicijska igra i priprema za juniorski nogomet."},
 {id:"u19",n:19,name:"Juniori",       train:"4× tjedno · 90 min", older:1,
  img:"https://images.unsplash.com/photo-1752681304960-bd4e018a04bb?w=800&q=70&auto=format&fit=crop",
  desc:"Posljednja stepenica prije seniora. Najbolji juniori treniraju i sa seniorskom momčadi."}];
/* ===== kraj podataka ===== */

/* sezona počinje 1. srpnja: u sezoni 2026./27. uzrast U-9 čine rođeni 2018. i 2019. */
var now=new Date(),S=now.getMonth()>=6?now.getFullYear():now.getFullYear()-1;
AGES.forEach(function(a){a.code="U-"+a.n;a.y1=S+1-a.n;a.y2=a.y1+1;a.years=[];for(var k=a.older||0;k>0;k--)a.years.push(a.y1-k);a.years.push(a.y1,a.y2)});
var YOUNGEST=AGES[0].y2+1,OLDEST=AGES[AGES.length-1].years[0];
function ageFor(y){y=Number(y);for(var i=0;i<AGES.length;i++)if(AGES[i].years.indexOf(y)>=0)return AGES[i];return null}
function yearsText(a){var y=a.years.map(function(x){return x+"."});return "Rođeni "+(y.length>1?y.slice(0,-1).join(", ")+" i "+y[y.length-1]:y[0])}
function fillYears(sel,first){opt(sel,"",first);for(var y=YOUNGEST;y>=OLDEST-6;y--)opt(sel,String(y),String(y))}

/* tablica mjesečnih članarina (iz js/club.js) */
var pl=$("price-list");
if(pl)NK.feeList().forEach(function(x){var tr=el("tr");tr.appendChild(el("td",null,x.g));tr.appendChild(el("td","n",x.amt?NK.money(x.amt):"–"));pl.appendChild(tr)});

/* ===================== STRANICA ŠKOLA NOGOMETA ===================== */
var grid=$("ages");
if(grid){
 var amts=NK.feeList().map(function(f){return f.amt}).filter(Boolean);
 if(amts.length)$("fee-from").textContent="od "+NK.money(Math.min.apply(null,amts));
 $("season").textContent="Godišta vrijede za sezonu "+S+"./"+String(S+1).slice(2)+".";

 /* popis uzrasta: lopta na crti se dokotrlja do odabranog, a desno se pretope fotografija i opis */
 var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 var pics=$("age-pics"),info=$("age-info"),view=$("age-view"),tabs=[],cur=-1,narrow=matchMedia("(max-width:900px)");
 var ball=el("span","age-ball");ball.setAttribute("aria-hidden","true");ball.innerHTML='<svg viewBox="0 0 24 24"><use href="#i-ball"/></svg>';grid.appendChild(ball);
 AGES.forEach(function(a,i){
  var t=el("button","age-tab");t.type="button";t.id="uzrast-"+a.id;t.setAttribute("role","tab");t.setAttribute("aria-controls","age-view");t.setAttribute("aria-label",a.code+", "+a.name+", "+yearsText(a));
  t.appendChild(el("b",null,a.code));t.appendChild(el("span",null,a.name));t.appendChild(el("small",null,a.years.join("./")+"."));
  t.onclick=function(){show(i)};grid.appendChild(t);tabs.push(t);
  var im=el("img");im.alt="";im.dataset.src=a.img;im.decoding="async";pics.appendChild(im)});
 function load(i){var im=pics.children[i];if(im&&im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}}
 function show(i,year){var a=AGES[i];if(i!==cur){
   load(i);tabs.forEach(function(t,k){t.setAttribute("aria-selected",String(k===i));t.tabIndex=k===i?0:-1;pics.children[k].classList.toggle("on",k===i)});
   grid.style.setProperty("--k",i);view.setAttribute("aria-labelledby",tabs[i].id);
   $("a-code").textContent=a.code;$("a-name").textContent=a.name;$("a-desc").textContent=a.desc;$("a-years").textContent=yearsText(a);$("a-train").textContent=a.train;
   if(cur>=0&&!calm){info.classList.remove("swap");void info.offsetWidth;info.classList.add("swap")}cur=i}
  $("a-go").href="upis.html?uzrast="+a.id+(year?"&god="+year:"");
  if(!year&&dd.classList.contains("picked")&&ageFor(dv.dataset.v)!==a)unpick()}
 grid.addEventListener("keydown",function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key],n=AGES.length,i=e.key==="Home"?0:e.key==="End"?n-1:d?(cur+d+n)%n:-1;
  if(i<0)return;e.preventDefault();show(i);tabs[i].focus()});
 /* mobitel: uzrast se mijenja i povlačenjem prsta preko fotografije */
 var tx=0,ty=0;view.addEventListener("touchstart",function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
 view.addEventListener("touchend",function(e){var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.6)return;
  var i=cur+(dx<0?1:-1);if(i>=0&&i<AGES.length)show(i)},{passive:true});

 /* "Koji je uzrast za moje dijete?" */
 /* obojeni padajući izbornik: godine grupirane po uzrastima, odabir vodi do kartice uzrasta */
 var dd=$("dd"),db=$("dd-btn"),dl=$("dd-list"),dv=$("dd-val"),fo=$("f-out"),opts=[],active=-1;
 function addOpt(parent,val,txt){var o=el("div","dd-opt",txt);o.id="dd-o-"+val;o.setAttribute("role","option");o.setAttribute("aria-selected","false");
  o.dataset.v=val;o.onclick=function(){choose(val)};parent.appendChild(o);opts.push(o)}
 /* samo godine (od najmlađih), složene u mrežu */
 var grid2=el("div","dd-grid");dl.appendChild(grid2);
 AGES.forEach(function(a){a.years.slice().reverse().forEach(function(y){addOpt(grid2,String(y),String(y))})});
 function setActive(i){opts.forEach(function(o){o.classList.remove("act")});active=i;
  if(i<0){dl.removeAttribute("aria-activedescendant");return}
  var o=opts[i];o.classList.add("act");dl.setAttribute("aria-activedescendant",o.id);o.scrollIntoView({block:"nearest"})}
 function open(kb){if(!dl.hidden)return;
  dl.hidden=false;dd.classList.add("open");db.setAttribute("aria-expanded","true");
  var sel=opts.findIndex(function(o){return o.getAttribute("aria-selected")==="true"});dl.focus({preventScroll:true});setActive(sel>=0?sel:kb?0:-1)}
 function close(focusBtn){if(dl.hidden)return;dl.hidden=true;dd.classList.remove("open");db.setAttribute("aria-expanded","false");setActive(-1);if(focusBtn)db.focus({preventScroll:true})}
 db.onclick=function(){dl.hidden?open():close()};
 db.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();open(true)}});
 dl.addEventListener("keydown",function(e){var k=e.key,n=opts.length;
  if(k==="ArrowDown"||k==="ArrowRight"){e.preventDefault();setActive(active<0?0:(active+1)%n)}
  else if(k==="ArrowUp"||k==="ArrowLeft"){e.preventDefault();setActive((active-1+n)%n)}
  else if(k==="Home"){e.preventDefault();setActive(0)}else if(k==="End"){e.preventDefault();setActive(n-1)}
  else if(k==="Enter"||k===" "){e.preventDefault();if(active>=0)choose(opts[active].dataset.v)}
  else if(k==="Escape"){e.preventDefault();close(true)}else if(k==="Tab")close()});
 document.addEventListener("click",function(e){if(!dd.contains(e.target))close()});

 function unpick(){dd.classList.remove("picked");dv.textContent="Odaberite godinu";delete dv.dataset.v;fo.textContent="";opts.forEach(function(o){o.setAttribute("aria-selected","false")})}
 function choose(v){
  close(true);var a=ageFor(v);if(!a)return;
  opts.forEach(function(o){o.setAttribute("aria-selected",String(o.dataset.v===v))});
  dd.classList.add("picked");dv.dataset.v=v;dv.textContent=v+".";fo.textContent="Dijete ide u uzrast "+a.name+" ("+a.code+").";
  show(AGES.indexOf(a),v);
  if(narrow.matches)setTimeout(function(){var y=grid.getBoundingClientRect().top+scrollY-($("bar").offsetHeight+70);scrollTo({top:y,behavior:calm?"auto":"smooth"})},120)}
 /* poveznica oblika skola-nogometa.html#uzrast-u9 otvara taj uzrast */
 var start=AGES.map(function(a){return "#uzrast-"+a.id}).indexOf(location.hash);show(start>=0?start:0);
 /* ostale fotografije se učitaju kad se približimo sekciji, da je zamjena trenutna */
 if("IntersectionObserver" in window){var po=new IntersectionObserver(function(es){if(es[0].isIntersecting){AGES.forEach(function(a,i){load(i)});po.disconnect()}},{rootMargin:"400px"});po.observe(grid)}

 /* brojke broje od nule kad dođu na ekran */
 var nums=document.querySelectorAll(".stat b[data-count]");
 function count(n){var to=+n.dataset.count,from=+(n.dataset.from||0),suf=n.dataset.suffix||"",t0=null,dur=1600;
  function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);n.textContent=Math.round(from+(to-from)*e)+suf;if(p<1)requestAnimationFrame(step)}
  n.textContent=from+suf;requestAnimationFrame(step)}
 if(!calm&&"IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target)}})},{threshold:.6});
  nums.forEach(function(n){io.observe(n)})}

 /* gumb za upis pri dnu ekrana (mobitel): vidi se kad su gumbi u naslovu prošli, a skriva se kod donjeg poziva na upis */
 var fl=$("sn-float"),acts=document.querySelector(".sn-hero .acts"),cta=document.querySelector(".cta");
 if(fl&&acts&&cta){var onS=function(){var show=acts.getBoundingClientRect().bottom<0&&cta.getBoundingClientRect().top>innerHeight;
   fl.classList.toggle("show",show);fl.setAttribute("aria-hidden",String(!show));fl.tabIndex=show?0:-1};
  addEventListener("scroll",onS,{passive:true});addEventListener("resize",onS);onS()}}

/* ===================== STRANICA UPIS ===================== */
var form=$("signup");
if(form){
 var sg=$("s-god"),su=$("s-uzr"),hint=$("s-uzr-hint");
 fillYears(sg,"Odaberite godinu");
 opt(su,"","Odaberite uzrast");AGES.forEach(function(a){opt(su,a.id,a.name+" ("+a.code+") – "+a.years.join("./")+".")});opt(su,"ne-znam","Nisam siguran/na");
 var pre=(location.search.match(/[?&]uzrast=([\w-]+)/)||[])[1];
 sg.onchange=function(){var a=ageFor(sg.value);hint.textContent="";
  if(a){su.value=a.id;hint.textContent="Prema godini rođenja, dijete ide u uzrast "+a.name+" ("+a.code+")."}
  else if(sg.value){su.value="ne-znam";hint.textContent="Za ovu godinu rođenja trener će vam predložiti najbolju skupinu."}};

 if(pre&&AGES.some(function(a){return a.id===pre}))su.value=pre;
 /* godina rođenja odabrana na stranici Škola nogometa */
 var god=(location.search.match(/[?&]god=(\d{4})/)||[])[1];if(god&&ageFor(god)){sg.value=god;sg.onchange()}

 var steps=document.querySelectorAll(".path li");
 /* prijava je poslana: isprazni obrazac i prikaži potvrdu (js/upis.js sluša događaj "poslano") */
 function showDone(){var out=$("s-out");form.reset();sg.dispatchEvent(new Event("change",{bubbles:true}));
  $("s-form").hidden=true;out.hidden=false;if(steps[1])steps[1].classList.add("on");form.dispatchEvent(new Event("poslano"));
  out.focus({preventScroll:true});out.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"})}
 form.onsubmit=function(e){e.preventDefault();
  var a=AGES.filter(function(x){return x.id===su.value})[0],ime=$("s-ime").value.trim(),em=$("s-mail-in").value.trim();
  NK.sendForm({what:"Prijava",subject:"Prijava za školu nogometa: "+ime,reply:em,
   fields:{"Ime i prezime djeteta":ime,"Godina rođenja":sg.value,"Uzrast":a?a.name+" ("+a.code+")":"nije odabran",
    "Roditelj / skrbnik":$("s-rod").value.trim(),"Telefon":$("s-tel").value.trim(),"E-mail roditelja":em||"–","Napomena":$("s-nap").value.trim()||"–",
    "Privola":"Roditelj je dao privolu za obradu podataka u svrhu upisa."},
   btn:$("s-send"),label:$("s-send-t"),wait:$("s-wait"),err:$("s-err"),trap:$("s-web"),done:showDone})};
 $("s-back").onclick=function(){$("s-out").hidden=true;$("s-form").hidden=false;if(steps[1])steps[1].classList.remove("on");$("s-ime").focus()};
}
})();
