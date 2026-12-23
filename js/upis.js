/* Skripta samo za stranicu Upis (upis.html): uređeni izbornici, koliko je prijava ispunjena, konfeti.
   Popunjavanje izbornika i slanje prijave radi js/skola-nogometa.js, ovo je samo izgled i animacije. */
(function(){
"use strict";
var $=NK.$,el=NK.el;
var form=$("signup");if(!form)return;
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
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
 /* obavezno polje: ako nije odabrano pri slanju, izbornik se zacrveni */
 sel.addEventListener("invalid",function(){wrap.classList.add("err")});sel.addEventListener("change",function(){wrap.classList.remove("err")});
 sync()}

var sg=$("s-god"),su=$("s-uzr");
fancy(sg,{icon:"i-cal",cols:3});fancy(su,{icon:"i-users",list:true});
/* kad se odabere godina, skola-nogometa.js sam postavi uzrast; ovdje se uzrast samo osvježi na ekranu */
sg.addEventListener("change",function(){su.dispatchEvent(new Event("change"));showHint()});
/* poruka o uzrastu se pojavi s animacijom */
var hint=$("s-uzr-hint");
function showHint(){hint.classList.remove("show");if(hint.textContent.trim()){void hint.offsetWidth;hint.classList.add("show")}}

/* koliko je prijave ispunjeno (obavezna polja) */
var req=["s-ime","s-god","s-rod","s-tel","s-ok"].map($),fillN=$("fill-n"),fillBar=$("fill-bar"),fillBox=$("fill"),steps=document.querySelectorAll(".steps-line li");
function progress(){var done=req.filter(function(f){return f.type==="checkbox"?f.checked:String(f.value).trim()!==""}).length,p=Math.round(done/req.length*100);
 fillN.textContent=p+" %";fillBar.style.width=p+"%";fillBox.classList.toggle("full",p===100)}
form.addEventListener("input",progress);form.addEventListener("change",progress);progress();

/* konfeti kad je prijava poslana (događaj šalje js/skola-nogometa.js) */
var conf=$("confetti"),cols=["#3a7fc1","#5b9bd8","#ff4f5e","#ff8a94","#ffd166"];
form.addEventListener("poslano",function(){if(steps[0])steps[0].classList.add("done");if(calm||!conf)return;conf.textContent="";
 for(var i=0;i<18;i++){var s=el("i");var a=(i/18)*Math.PI*2+Math.random()*.4,d=70+Math.random()*70;
  s.style.setProperty("--x",Math.round(Math.cos(a)*d)+"px");s.style.setProperty("--y",Math.round(Math.sin(a)*d-30)+"px");
  s.style.setProperty("--r",Math.round(Math.random()*540-270)+"deg");s.style.background=cols[i%cols.length];s.style.animationDelay=(Math.random()*.12).toFixed(2)+"s";conf.appendChild(s)}});
$("s-back").addEventListener("click",function(){if(steps[0])steps[0].classList.remove("done")});
})();