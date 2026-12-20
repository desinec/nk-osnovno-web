/* Skripta samo za Članarinu: podaci za uplatu i barkod (HUB3, PDF417) */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt,money=NK.money,clean=NK.clean,CFG=CLUB.pay;

function opisText(){var ime=$("p-ime").value.trim(),mv=$("p-mj").value,gv=$("p-god").value;return clean(("Clanarina "+(ime||"igrac")+" "+((mv&&gv)?mv+"/"+gv:"")).trim(),35)}

function init(){
 var gs=$("p-grp");opt(gs,"","Odaberite uzrast");NK.feeList().forEach(function(f,i){opt(gs,String(i),f.g+" – "+(f.amt?money(f.amt):"iznos nije upisan"))});
 var ms=$("p-mj"),ys=$("p-god");opt(ms,"","Mjesec");NK.MJN.forEach(function(n,i){opt(ms,String(i+1).padStart(2,"0"),n.charAt(0).toUpperCase()+n.slice(1))});
 var y0=new Date().getFullYear();opt(ys,"","Godina");for(var y=y0;y<=y0+2;y++)opt(ys,String(y),String(y));
 ["p-grp","p-ime","p-mj","p-god","p-plat"].forEach(function(id){$(id).addEventListener("input",render);$(id).addEventListener("change",render)})}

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
