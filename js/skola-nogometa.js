/* Skripta samo za Školu nogometa: stranice skola-nogometa.html i upis.html */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt;

/* ===== UZRASTI: ovdje se mijenjaju uzrasti, fotografije i opisi =====
   n = broj iz oznake uzrasta (U-9 -> 9). Godišta se računaju sama za tekuću sezonu.
   img = fotografija (ovdje Unsplash, besplatna licenca), color = boja oznake.
   older = koliko još starijih godišta smije igrati u uzrastu (U-19: i igrači od 19 godina). */
var AGES=[
 {id:"u7", n:7, name:"Prstići",       color:"#e8553f", train:"2× tjedno · 45 min",
  img:"https://images.unsplash.com/photo-1526495959496-614af90aec86?w=800&q=70&auto=format&fit=crop",
  desc:"Prvi susret s loptom kroz igru i zabavu. Učimo trčati, skakati, loviti i voditi loptu."},
 {id:"u9", n:9, name:"Početnici",     color:"#f0a02e", train:"2× tjedno · 60 min",
  img:"https://images.unsplash.com/photo-1622659097972-68f1d8c1829f?w=800&q=70&auto=format&fit=crop",
  desc:"Osnovne tehnike: vođenje, dodavanje i udarac. Prve utakmice na malim golovima."},
 {id:"u11",n:11,name:"Limači",        color:"#2a9d63", train:"3× tjedno · 75 min",
  img:"https://images.unsplash.com/photo-1680024439029-d7d4b7f4cba1?w=800&q=70&auto=format&fit=crop",
  desc:"Igra u manjim momčadima, prvi turniri i liga. Učimo igrati zajedno i misliti na terenu."},
 {id:"u13",n:13,name:"Mlađi pioniri", color:"#3a78d6", train:"3× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1614982515550-9bfde7c1c677?w=800&q=70&auto=format&fit=crop",
  desc:"Prva prava liga i osnove taktike. Priprema za prelazak u natjecateljski nogomet."},
 {id:"u15",n:15,name:"Stariji pioniri",color:"#7b4fd1", train:"3× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1598880513655-d1c6d4b2dfbf?w=800&q=70&auto=format&fit=crop",
  desc:"Natjecanje u županijskoj ligi, igra na velikom terenu i rad na kondiciji i taktici."},
 {id:"u17",n:17,name:"Kadeti",        color:"#d6406f", train:"4× tjedno · 90 min",
  img:"https://images.unsplash.com/photo-1752681304917-453df272eed7?w=800&q=70&auto=format&fit=crop",
  desc:"Ozbiljniji trenažni proces, pozicijska igra i priprema za juniorski nogomet."},
 {id:"u19",n:19,name:"Juniori",       color:"#0f8f9a", train:"4× tjedno · 90 min", older:1,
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

 AGES.forEach(function(a){
  var c=el("article","age");/* bez .rv: site.js animacije pokreće prije nego što se kartice stvore */c.id="uzrast-"+a.id;c.style.setProperty("--c",a.color);
  var ph=el("div","age-img");var im=el("img");im.src=a.img;im.alt="Djeca na treningu, uzrast "+a.name;im.loading="lazy";ph.appendChild(im);
  ph.appendChild(el("span","age-code",a.code));c.appendChild(ph);
  var b=el("div","age-body");
  b.appendChild(el("h3",null,a.name));
  b.appendChild(el("p","age-years",yearsText(a)));
  b.appendChild(el("p","age-desc",a.desc));
  var m=el("p","age-meta");m.appendChild(el("span",null,a.train));b.appendChild(m);
  var go=el("a","btn sm age-go");go.href="upis.html?uzrast="+a.id;go.appendChild(el("span","arrow","Upiši u ovaj uzrast"));b.appendChild(go);
  c.appendChild(b);grid.appendChild(c)});

 /* "Koji je uzrast za moje dijete?" */
 /* obojeni padajući izbornik: godine grupirane po uzrastima, odabir vodi do kartice uzrasta */
 var dd=$("dd"),db=$("dd-btn"),dl=$("dd-list"),dv=$("dd-val"),fo=$("f-out"),opts=[],row=0,active=-1;
 function addOpt(parent,val,txt,c,wide){var o=el("div","dd-opt"+(wide?" wide":""),txt);o.id="dd-o-"+val;o.setAttribute("role","option");o.setAttribute("aria-selected","false");
  o.dataset.v=val;if(c)o.style.setProperty("--c",c);o.onclick=function(){choose(val)};parent.appendChild(o);opts.push(o)}
 function addRow(c){var r=el("div","dd-row");r.style.setProperty("--i",row++);if(c)r.style.setProperty("--c",c);dl.appendChild(r);return r}
 addOpt(addRow("#8a97a8"),"mlade",YOUNGEST+". ili kasnije","#8a97a8",true);
 dl.appendChild(el("div","dd-sep"));
 AGES.forEach(function(a){var r=addRow(a.color);r.setAttribute("role","group");
  var tg=el("span","dd-tag");tg.appendChild(el("b",null,a.code));tg.appendChild(document.createTextNode(a.name));r.appendChild(tg);
  r.setAttribute("aria-label",a.code+" "+a.name);var ys=el("div","dd-yrs");r.appendChild(ys);
  a.years.slice().reverse().forEach(function(y){addOpt(ys,String(y),String(y),a.color)})});
 dl.appendChild(el("div","dd-sep"));
 addOpt(addRow("#8a97a8"),"starije",(OLDEST-1)+". ili ranije","#8a97a8",true);

 function setActive(i){opts.forEach(function(o){o.classList.remove("act")});active=i;
  if(i<0){dl.removeAttribute("aria-activedescendant");return}
  var o=opts[i];o.classList.add("act");dl.setAttribute("aria-activedescendant",o.id);o.scrollIntoView({block:"nearest"})}
 function open(kb){if(!dl.hidden)return;row=0;NK.each(".dd-row",function(r){r.style.animation="none";void r.offsetWidth;r.style.animation=""});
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

 function choose(v){
  close(true);
  opts.forEach(function(o){o.setAttribute("aria-selected",String(o.dataset.v===v))});
  NK.each(".age.hit",function(n){n.classList.remove("hit")});fo.textContent="";dv.textContent="";
  if(v==="mlade"||v==="starije"){dd.style.setProperty("--c","#8a97a8");dd.classList.add("picked");
   dv.textContent=v==="mlade"?YOUNGEST+". ili kasnije":(OLDEST-1)+". ili ranije";
   fo.appendChild(document.createTextNode(v==="mlade"?"Školu nogometa krećemo s djecom od 5 godina. ":"To je već seniorski uzrast. "));
   var l=el("a",null,"Javite nam se");l.href="kontakt.html";fo.appendChild(l);
   fo.appendChild(document.createTextNode(v==="mlade"?" i reći ćemo vam kada dijete može doći.":" i dogovorit ćemo probni trening sa seniorima."));return}
  var a=ageFor(v);if(!a)return;
  dd.style.setProperty("--c",a.color);dd.classList.add("picked");
  dv.textContent=v+". ";dv.appendChild(el("small",null,a.name+" ("+a.code+")"));
  var card=$("uzrast-"+a.id);card.classList.add("hit","shown");
  /* spusti stranicu tako da je kartica na sredini ekrana (ispod izbornika na vrhu) */
  requestAnimationFrame(function(){var r=card.getBoundingClientRect(),top=r.top+scrollY-Math.max(90,(innerHeight-r.height)/2);
   scrollTo({top:Math.max(0,top),behavior:calm?"auto":"smooth"})});
  if(!calm){card.classList.remove("pulse");setTimeout(function(){void card.offsetWidth;card.classList.add("pulse")},450)}}
 NK.each(".age",function(c){c.addEventListener("animationend",function(){c.classList.remove("pulse")})});
 var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

 /* kartice uzrasta se pojavljuju jedna za drugom dok se spuštaš */
 if(!calm&&"IntersectionObserver" in window){
  grid.classList.add("anim");
  var ao=new IntersectionObserver(function(es){var k=0;
   es.forEach(function(e){if(!e.isIntersecting)return;e.target.style.setProperty("--dl",(k++*0.12)+"s");e.target.classList.add("shown");ao.unobserve(e.target)})},{threshold:.15,rootMargin:"0px 0px -40px 0px"});
  NK.each(".age",function(c){ao.observe(c)})}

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
 /* u izborniku istakni Školu nogometa */
 NK.each('.nav a[href="skola-nogometa.html"]',function(a){a.setAttribute("aria-current","page")});

 var sg=$("s-god"),su=$("s-uzr"),hint=$("s-uzr-hint");
 fillYears(sg,"Odaberite godinu");
 opt(su,"","Odaberite uzrast");AGES.forEach(function(a){opt(su,a.id,a.name+" ("+a.code+") – "+a.years.join("./")+".")});opt(su,"ne-znam","Nisam siguran/na");
 var pre=(location.search.match(/[?&]uzrast=([\w-]+)/)||[])[1];
 if(pre&&AGES.some(function(a){return a.id===pre}))su.value=pre;
 sg.onchange=function(){var a=ageFor(sg.value);hint.textContent="";
  if(a){su.value=a.id;hint.textContent="Prema godini rođenja, dijete ide u uzrast "+a.name+" ("+a.code+")."}
  else if(sg.value){su.value="ne-znam";hint.textContent="Za ovu godinu rođenja trener će vam predložiti najbolju skupinu."}};

 var steps=document.querySelectorAll(".steps-line li");
 form.onsubmit=function(e){e.preventDefault();
  var a=AGES.filter(function(x){return x.id===su.value})[0];
  var lines=["PRIJAVA ZA ŠKOLU NOGOMETA – "+CLUB.name.toUpperCase(),"",
   "Ime i prezime djeteta: "+$("s-ime").value.trim(),"Godina rođenja: "+sg.value,
   "Uzrast: "+(a?a.name+" ("+a.code+")":"nije odabran"),"",
   "Roditelj / skrbnik: "+$("s-rod").value.trim(),"Telefon: "+$("s-tel").value.trim()];
  var em=$("s-mail-in").value.trim();if(em)lines.push("E-mail: "+em);
  var nap=$("s-nap").value.trim();if(nap)lines.push("","Napomena: "+nap);
  lines.push("","Roditelj je dao privolu za obradu podataka u svrhu upisa.");
  var text=lines.join("\n");$("s-text").value=text;
  NK.mailLinks("Prijava za školu nogometa – "+$("s-ime").value.trim(),text,"s-mail","s-gmail","s-hint");
  $("s-form").hidden=true;$("s-out").hidden=false;if(steps[1])steps[1].classList.add("on");
  $("s-out").scrollIntoView({behavior:"smooth",block:"center"})};
 $("s-back").onclick=function(){$("s-out").hidden=true;$("s-form").hidden=false;if(steps[1])steps[1].classList.remove("on")};
}
})();
