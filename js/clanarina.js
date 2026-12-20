/* Skripta samo za Članarinu: podaci za uplatu i barkod (HUB3, PDF417) */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt,money=NK.money,clean=NK.clean,CFG=CLUB.pay;

function opisText(){var ime=$("p-ime").value.trim(),mv=$("p-mj").value,gv=$("p-god").value;return clean(("Clanarina "+(ime||"igrac")+" "+((mv&&gv)?mv+"/"+gv:"")).trim(),35)}
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

function init(){
 var fees=NK.feeList(),now=new Date();
 var gs=$("p-grp");opt(gs,"","Odaberite uzrast");fees.forEach(function(f,i){opt(gs,String(i),f.g+" – "+(f.amt?money(f.amt):"iznos nije upisan"))});
 /* godine: tekuća i dvije sljedeće (same se pomiču svakog 1. siječnja); u siječnju i prošla, za zakašnjeli prosinac */
 var ms=$("p-mj"),ys=$("p-god");opt(ms,"","Mjesec");NK.MJN.forEach(function(n,i){opt(ms,String(i+1).padStart(2,"0"),n.charAt(0).toUpperCase()+n.slice(1))});
 var y0=now.getFullYear();opt(ys,"","Godina");for(var y=(now.getMonth()===0?y0-1:y0);y<=y0+2;y++)opt(ys,String(y),String(y));
 /* unaprijed odabran tekući mjesec i godina */
 ms.value=String(now.getMonth()+1).padStart(2,"0");ys.value=String(y0);
 ["p-grp","p-ime","p-mj","p-god","p-plat"].forEach(function(id){$(id).addEventListener("input",render);$(id).addEventListener("change",render)});
 fancy(gs,{icon:"i-users",list:true});fancy(ms,{icon:"i-cal",cols:3});fancy(ys,{icon:"i-cal",cols:3});

 /* kartice s cijenama: klik odabere uzrast u obrascu i spusti do uplate */
 var pr=$("prices");
 fees.forEach(function(f,i){
  var c=el("button","price");c.type="button";c.dataset.i=String(i);c.style.setProperty("--d",(i*0.1)+"s");
  c.appendChild(el("span","price-tag",["Škola nogometa","Natjecateljski uzrasti","Stariji uzrasti"][i]||"Članarina"));
  c.appendChild(el("h3",null,f.g));
  var a=el("p","price-amt");a.appendChild(el("b",null,f.amt?money(f.amt).replace(/\s*€$/,""):"–"));a.appendChild(el("span",null,"€ / mjesečno"));c.appendChild(a);
  var ul=el("ul","price-list");["Treninzi i utakmice cijele sezone","Osiguranje i registracija","Popust 50 % za drugo dijete"].forEach(function(x){ul.appendChild(el("li",null,x))});c.appendChild(ul);
  c.appendChild(el("span","btn price-go",""));c.lastChild.appendChild(el("span","arrow","Plati članarinu"));
  c.onclick=function(){gs.value=String(i);gs.dispatchEvent(new Event("change",{bubbles:true}));
   var t=$("uplata").getBoundingClientRect().top+scrollY-90;scrollTo({top:t,behavior:calm?"auto":"smooth"})};
  pr.appendChild(c)});
 /* kartice se pojavljuju jedna za drugom kad dođu na ekran (stvaraju se nakon site.js, pa imaju svoj promatrač) */
 if(!calm&&"IntersectionObserver" in window){pr.classList.add("anim");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){pr.classList.add("in");io.disconnect()}})},{threshold:.2});io.observe(pr)}

 /* kopiraj sve podatke odjednom */
 $("copy-all").onclick=function(){var b=this,txt=payRows().map(function(r){return r[0]+": "+r[1]}).join("\n");
  copyText(txt,function(){copied(b.firstChild,"Kopiraj sve podatke",b)})};
 /* spremi barkod kao sliku */
 $("bc-save").onclick=function(){var c=$("bc");if(c.hidden)return;var a=document.createElement("a");
  a.download="clanarina-"+clean(opisText(),35).replace(/[^A-Za-z0-9]+/g,"-").toLowerCase()+".png";a.href=c.toDataURL("image/png");document.body.appendChild(a);a.click();a.remove()};

 /* odbrojavanje do roka (15. u mjesecu) */
 var d=new Date(now.getFullYear(),now.getMonth(),15);if(now.getDate()>15)d=new Date(now.getFullYear(),now.getMonth()+1,15);
 var days=Math.round((d-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5),due=$("due");
 var lbl=NK.MJN[d.getMonth()];
 due.appendChild(el("small",null,"Sljedeći rok · "+lbl));
 var bd=el("b");bd.appendChild(el("span","due-n",days===0?"danas":String(days)));if(days>0)bd.appendChild(document.createTextNode(days%10===1&&days%100!==11?" dan":" dana"));due.appendChild(bd);
 due.appendChild(el("span","due-date",d.getDate()+". "+(d.getMonth()+1)+". "+d.getFullYear()+"."));
 var bar=el("span","due-bar");var fill=el("i");fill.style.setProperty("--p",Math.max(4,Math.min(100,100-days/31*100))+"%");bar.appendChild(fill);due.appendChild(bar)}

/* ista "Kopirano ✓" animacija za sve gumbe za kopiranje (t: element s tekstom, b: gumb) */
function copied(t,txt,b){b=b||t;clearTimeout(b._t);b.classList.remove("done");void b.offsetWidth;b.classList.add("done");t.textContent="Kopirano ✓";
 b._t=setTimeout(function(){b.classList.remove("done");t.textContent=txt},1800)}
function copyText(txt,ok){try{navigator.clipboard.writeText(txt).then(ok)}catch(e){}}
/* ===== uređeni padajući izbornik =====
   Pravi <select> ostaje (skriven) i sve vrijednosti idu kroz njega; ovo je samo njegov izgled.
   list: opcije jedna ispod druge (tekst lijevo, iznos desno); cols: opcije u mreži. */
var ddOpen=null;
function fancy(sel,o){
 var wrap=el("div","fs"),btn=el("button","fs-btn"),val=el("span","fs-val"),panel=el("div","fs-list"),items=[],act=-1;
 btn.type="button";btn.id=sel.id+"-btn";btn.setAttribute("aria-haspopup","listbox");btn.setAttribute("aria-expanded","false");
 var ic=el("span","fs-ic");ic.setAttribute("aria-hidden","true");ic.innerHTML='<svg><use href="#'+o.icon+'"/></svg>';
 btn.appendChild(ic);btn.appendChild(val);var ch=el("span","fs-chev");ch.setAttribute("aria-hidden","true");btn.appendChild(ch);
 panel.id=sel.id+"-list";panel.setAttribute("role","listbox");panel.tabIndex=-1;panel.hidden=true;btn.setAttribute("aria-controls",panel.id);
 var grid=el("div",o.cols?"fs-grid":"fs-rows");if(o.cols)grid.style.setProperty("--cols",o.cols);panel.appendChild(grid);
 Array.prototype.forEach.call(sel.options,function(op){if(op.value==="")return;
  var it=el("div","fs-opt");it.id=panel.id+"-"+items.length;it.setAttribute("role","option");it.style.setProperty("--i",items.length);it.dataset.v=op.value;
  var parts=o.list?op.text.split(" – "):[op.text];it.appendChild(el("span",null,parts[0]));if(parts[1])it.appendChild(el("b",null,parts[1]));
  it.onclick=function(){pick(op.value)};grid.appendChild(it);items.push(it)});
 sel.classList.add("fs-native");sel.tabIndex=-1;sel.setAttribute("aria-hidden","true");
 sel.parentNode.insertBefore(wrap,sel.nextSibling);wrap.appendChild(btn);wrap.appendChild(panel);
 var lab=sel.closest("label");if(lab){lab.htmlFor=btn.id;var lt=lab.firstChild&&lab.firstChild.nodeType===3?lab.firstChild.textContent.trim():"";if(lt){var lid=sel.id+"-lab";var ls=el("span",null,lt);ls.id=lid;lab.replaceChild(ls,lab.firstChild);btn.setAttribute("aria-labelledby",lid+" "+sel.id+"-val");panel.setAttribute("aria-labelledby",lid)}}
 val.id=sel.id+"-val";
 function sync(){var op=sel.options[sel.selectedIndex];var on=sel.value!=="";val.textContent=op?op.text.split(" – ")[0]:"";wrap.classList.toggle("set",on);
  items.forEach(function(it){it.setAttribute("aria-selected",String(it.dataset.v===sel.value))})}
 function setAct(i){items.forEach(function(it){it.classList.remove("act")});act=i;if(i<0){panel.removeAttribute("aria-activedescendant");return}
  items[i].classList.add("act");panel.setAttribute("aria-activedescendant",items[i].id);items[i].scrollIntoView({block:"nearest"})}
 function open(kb){if(ddOpen&&ddOpen!==close)ddOpen();items.forEach(function(it){it.style.animation="none";void it.offsetWidth;it.style.animation=""});
  panel.hidden=false;wrap.classList.add("open");btn.setAttribute("aria-expanded","true");ddOpen=close;panel.focus({preventScroll:true});
  var s=items.findIndex(function(it){return it.dataset.v===sel.value});setAct(s>=0?s:kb?0:-1)}
 function close(f){if(panel.hidden)return;panel.hidden=true;wrap.classList.remove("open");btn.setAttribute("aria-expanded","false");setAct(-1);if(ddOpen===close)ddOpen=null;if(f)btn.focus({preventScroll:true})}
 function pick(v){sel.value=v;sel.dispatchEvent(new Event("change",{bubbles:true}));sync();close(true);
  wrap.classList.remove("bump");void wrap.offsetWidth;wrap.classList.add("bump")}
 btn.onclick=function(){panel.hidden?open():close()};
 btn.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();open(true)}});
 panel.addEventListener("keydown",function(e){var k=e.key,n=items.length,step=o.cols&&(k==="ArrowDown"||k==="ArrowUp")?o.cols:1;
  if(k==="ArrowDown"||k==="ArrowRight"){e.preventDefault();setAct(act<0?0:Math.min(n-1,act+step))}
  else if(k==="ArrowUp"||k==="ArrowLeft"){e.preventDefault();setAct(act<0?0:Math.max(0,act-step))}
  else if(k==="Home"){e.preventDefault();setAct(0)}else if(k==="End"){e.preventDefault();setAct(n-1)}
  else if(k==="Enter"||k===" "){e.preventDefault();if(act>=0)pick(items[act].dataset.v)}
  else if(k==="Escape"){e.preventDefault();close(true)}else if(k==="Tab")close()});
 document.addEventListener("click",function(e){if(!wrap.contains(e.target))close()});
 /* izbornik je unutar <label>: klik na popis ne smije "kliknuti" i gumb (inače bi se opet otvorio) */
 panel.addEventListener("click",function(e){e.preventDefault()});
 wrap.addEventListener("animationend",function(e){if(e.target===wrap)wrap.classList.remove("bump")});
 /* kad se vrijednost promijeni izvana (npr. klik na karticu cijene), izbornik se uskladi */
 sel.addEventListener("change",function(){sync();wrap.classList.remove("bump");void wrap.offsetWidth;wrap.classList.add("bump")});
 sync()}

function payRows(){var gs=$("p-grp"),f=gs.value===""?null:NK.feeList()[Number(gs.value)];
 var rows=[["Primatelj",CFG.name],["IBAN",CFG.iban],["Model i poziv na broj",(CFG.model||"HR99")+" "+(CFG.ref||"")],["Opis plaćanja",opisText()]];
 if(f&&f.amt)rows.splice(1,0,["Iznos",money(f.amt)]);return rows}

function render(){
 var gs=$("p-grp"),f=gs.value===""?null:NK.feeList()[Number(gs.value)];
 var p=$("pay");p.textContent="";
 payRows().forEach(function(r){var d=el("div","p");var s=el("span");s.appendChild(el("small",null,r[0]));s.appendChild(document.createTextNode(r[1]));d.appendChild(s);
  var b=el("button","copy","Kopiraj");b.type="button";b.onclick=function(){copyText(r[1],function(){copied(b,"Kopiraj")})};d.appendChild(b);p.appendChild(d)});
 /* odabrana kartica cijene */
 NK.each(".price",function(c){c.classList.toggle("on",c.dataset.i===gs.value)});
 $("bc-amt").textContent=f&&f.amt?money(f.amt):"– €";
 var ok=drawBarcode(f);
 /* koraci: 1 uzrast, 2 ime + mjesec + godina, 3 barkod spreman */
 var s1=!!f,s2=!!($("p-ime").value.trim()&&$("p-mj").value&&$("p-god").value),s3=ok&&s1&&s2;
 var done=[s1,s2,s3],cur=done.indexOf(false);
 NK.each("#steps li",function(li,i){li.classList.toggle("done",done[i]);li.classList.toggle("on",i===cur)});
 $("bc-card").classList.toggle("ready",ok)}

function drawBarcode(f){var c=$("bc"),m=$("bc-msg"),sv=$("bc-save"),em=$("bc-empty");c.hidden=true;em.hidden=false;sv.disabled=true;m.className="bc-msg";m.textContent="";
 if(!NK.ibanOk(CFG.iban)){m.textContent="Barkod trenutno nije dostupan. Uplatite prema podacima.";return false}
 if(!f){m.textContent="Odaberite uzrast za prikaz barkoda.";return false}
 if(!f.amt){m.textContent="Za ovaj uzrast iznos nije upisan.";return false}
 if(!window.bwipjs){m.className="bc-msg err";m.textContent="Barkod se ne može prikazati. Uplatite ručno prema podacima.";return false}
 var model=/^HR\d\d$/.test(String(CFG.model||"").toUpperCase())?CFG.model.toUpperCase():"HR99";
 var payload=["HRVHUB30","EUR",String(Math.round(f.amt*100)).padStart(15,"0"),clean($("p-plat").value,30),"","",clean(CFG.name,25),clean(CFG.addr,25),clean(CFG.city,27),
  String(CFG.iban).replace(/\s+/g,"").toUpperCase(),model,clean(CFG.ref,22),"OTHR",opisText()].join("\n")+"\n";
 try{bwipjs.toCanvas(c,{bcid:"pdf417",text:payload,eclevel:4,columns:9,rowmult:3,scale:3,padding:4,backgroundcolor:"FFFFFF"});c.hidden=false;em.hidden=true;sv.disabled=false;m.className="bc-msg ok";m.textContent=opisText();return true}
 catch(e){m.className="bc-msg err";m.textContent="Barkod se ne može prikazati. Uplatite ručno prema podacima.";return false}}
init();render();
})();
