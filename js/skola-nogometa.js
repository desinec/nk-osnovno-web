/* Skripta samo za Školu nogometa: prijavnica i tablica članarina */
(function(){
"use strict";
var $=NK.$,el=NK.el,opt=NK.opt;

/* tablica mjesečnih članarina (iz js/club.js) */
var pl=$("price-list");
NK.feeList().forEach(function(x){var tr=el("tr");tr.appendChild(el("td",null,x.g));tr.appendChild(el("td","n",x.amt?NK.money(x.amt):"–"));pl.appendChild(tr)});

/* prijavnica */
var sg=$("s-god"),y0=new Date().getFullYear();opt(sg,"","Odaberite godinu");for(var y=y0-4;y>=y0-19;y--)opt(sg,String(y),String(y));
$("signup").onsubmit=function(e){e.preventDefault();
 var lines=["PRIJAVA ZA ŠKOLU NOGOMETA – "+CLUB.name.toUpperCase(),"","Ime i prezime djeteta: "+$("s-ime").value.trim(),"Godina rođenja: "+sg.value,
  "Roditelj / skrbnik: "+($("s-rod").value.trim()||"-"),"Kontakt: "+$("s-tel").value.trim()];
 var nap=$("s-nap").value.trim();if(nap)lines.push("Napomena: "+nap);
 var text=lines.join("\n");$("s-text").value=text;$("s-out").hidden=false;
 NK.mailLinks("Prijava za školu nogometa",text,"s-mail","s-gmail","s-hint")};
})();
