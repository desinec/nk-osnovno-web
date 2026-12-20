/* Skripta samo za Članarinu: podaci za uplatu i barkod (HUB3, PDF417) */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt,money=NK.money,clean=NK.clean,CFG=CLUB.pay;

function opisText(){var ime=$("p-ime").value.trim(),mv=$("p-mj").value,gv=$("p-god").value;return clean(("Clanarina "+(ime||"igrac")+" "+((mv&&gv)?mv+"/"+gv:"")).trim(),35)}

function init(){
 var gs=$("p-grp");opt(gs,"","Odaberite uzrast");NK.feeList().forEach(function(f,i){opt(gs,String(i),f.g+" – "+(f.amt?money(f.amt):"iznos nije upisan"))});
 var ms=$("p-mj"),ys=$("p-god");opt(ms,"","Mjesec");NK.MJN.forEach(function(n,i){opt(ms,String(i+1).padStart(2,"0"),n.charAt(0).toUpperCase()+n.slice(1))});
 var y0=new Date().getFullYear();opt(ys,"","Godina");for(var y=y0;y<=y0+2;y++)opt(ys,String(y),String(y));
 ["p-grp","p-ime","p-mj","p-god","p-plat"].forEach(function(id){$(id).addEventListener("input",render);$(id).addEventListener("change",render)});
 fancy(gs,{icon:"i-users",list:true});fancy(ms,{icon:"i-cal",cols:3});fancy(ys,{icon:"i-cal",cols:3})}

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
 sync()}

function render(){
 var gs=$("p-grp"),f=gs.value===""?null:NK.feeList()[Number(gs.value)];
 var p=$("pay");p.textContent="";
 var rows=[["Primatelj",CFG.name],["IBAN",CFG.iban],["Model i poziv na broj",(CFG.model||"HR99")+" "+(CFG.ref||"")],["Opis plaćanja",opisText()]];
 if(f&&f.amt)rows.splice(1,0,["Iznos",money(f.amt)]);
 rows.forEach(function(r){var d=el("div","p");var s=el("span");s.appendChild(el("small",null,r[0]));s.appendChild(document.createTextNode(r[1]));d.appendChild(s);
  var b=el("button","copy","Kopiraj");b.type="button";b.onclick=function(){try{navigator.clipboard.writeText(r[1]).then(function(){b.textContent="Kopirano";setTimeout(function(){b.textContent="Kopiraj"},1500)})}catch(e){}};d.appendChild(b);p.appendChild(d)});
 drawBarcode(f)}

function drawBarcode(f){var c=$("bc"),m=$("bc-msg");c.hidden=true;m.className="note";m.textContent="";
 if(!NK.ibanOk(CFG.iban)){m.textContent="Barkod trenutno nije dostupan. Uplatite prema podacima lijevo.";return}
 if(!f){m.textContent="Odaberite uzrast za prikaz barkoda.";return}
 if(!f.amt){m.textContent="Za ovaj uzrast iznos nije upisan.";return}
 if(!window.bwipjs){m.className="err";m.textContent="Barkod se ne može prikazati. Uplatite ručno prema podacima.";return}
 var model=/^HR\d\d$/.test(String(CFG.model||"").toUpperCase())?CFG.model.toUpperCase():"HR99";
 var payload=["HRVHUB30","EUR",String(Math.round(f.amt*100)).padStart(15,"0"),clean($("p-plat").value,30),"","",clean(CFG.name,25),clean(CFG.addr,25),clean(CFG.city,27),
  String(CFG.iban).replace(/\s+/g,"").toUpperCase(),model,clean(CFG.ref,22),"OTHR",opisText()].join("\n")+"\n";
 try{bwipjs.toCanvas(c,{bcid:"pdf417",text:payload,eclevel:4,columns:9,rowmult:3,scale:3,padding:4,backgroundcolor:"FFFFFF"});c.hidden=false;m.className="ok";m.textContent=money(f.amt)+" · "+opisText()}
 catch(e){m.className="err";m.textContent="Barkod se ne može prikazati. Uplatite ručno prema podacima."}}

init();render();
})();
