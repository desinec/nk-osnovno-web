/* Skripta samo za Kontakt: karta, upute za vožnju i kontakt obrazac */
(function(){
"use strict";
var $=NK.$,el=NK.el;

var q=encodeURIComponent(CLUB.contact.map||CLUB.contact.addr);
var dirUrl="https://www.google.com/maps/dir/?api=1&destination="+q;
$("map").src="https://www.google.com/maps?q="+q+"&output=embed";
$("dir").href=dirUrl;

/* adresa na kartici postaje poveznica na kartu, pa je cijela kartica klikabilna kao e-mail i telefon */
var ab=document.querySelector(".ci .ct-addr");
if(ab){var a=el("a",null,CLUB.contact.addr);a.href=dirUrl;a.target="_blank";a.rel="noopener";ab.textContent="";ab.appendChild(a)}

/* WhatsApp i Viber: broj iz CLUB.contact.mobile (ako ga nema, uzima se telefon); Instagram iz CLUB.contact.instagram */
var C=CLUB.contact,num=String(C.mobile||C.phone||"").replace(/[^\d+]/g,"").replace(/^00/,"+");
if(num){$("s-wa").href="https://wa.me/"+num.replace(/^\+/,"");$("s-vb").href="viber://chat?number="+encodeURIComponent(num)}
else{$("s-wa").hidden=true;$("s-vb").hidden=true}
$("s-ig").href=C.instagram||"#";

/* kartice se pojave jedna za drugom (kašnjenje postavlja site.js); nakon toga kašnjenje se makne da podizanje mišem bude odmah */
document.querySelectorAll(".ci,.soc-i").forEach(function(c){c.addEventListener("transitionend",function(e){if(e.propertyName==="opacity")c.style.transitionDelay=""})});

/* brze teme: klik upiše temu (ponovni klik je makne) */
var tema=$("c-tema"),tb=document.querySelectorAll("#c-topics button");
function syncTopics(){Array.prototype.forEach.call(tb,function(b){b.setAttribute("aria-pressed",String(tema.value.trim()===b.textContent))})}
Array.prototype.forEach.call(tb,function(b){b.onclick=function(){tema.value=tema.value.trim()===b.textContent?"":b.textContent;syncTopics()}});
tema.addEventListener("input",syncTopics);syncTopics();

/* brojač znakova u poruci */
var msg=$("c-poruka"),cnt=$("c-cnt"),max=msg.maxLength>0?msg.maxLength:1500;
function syncCount(){cnt.textContent=msg.value.length+" / "+max}
msg.addEventListener("input",syncCount);

/* slanje poruke preko servisa Web3Forms, ključ je CLUB.contact.formKey (posjetitelj ne otvara svoj e-mail) */
var form=$("cform"),done=$("c-done"),err=$("c-err"),send=$("c-send"),sendT=$("c-send-t"),busy=false;
var wait=$("c-wait"),waitT;
/* ako slanje potraje, nakon 6 s posjetitelju kažemo da pričeka */
function setBusy(b){busy=b;send.disabled=b;sendT.textContent=b?"Šaljem…":"Pošalji poruku";clearTimeout(waitT);wait.textContent="";
 if(b)waitT=setTimeout(function(){wait.textContent="Slanje još traje. Molimo ne zatvarajte stranicu."},6000)}
function showDone(){form.reset();syncTopics();syncCount();form.hidden=true;done.hidden=false;done.focus({preventScroll:true});
 done.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
/* sure=true: servis je odbio poruku ili nema interneta; inače je veza pukla pa je poruka možda ipak stigla */
function showErr(sure){err.textContent=(sure?"Poruka nažalost nije poslana. Pokušajte ponovno ili nam se javite na ":"Nismo dobili potvrdu slanja, ali poruka je možda ipak stigla. Ako vam se ne javimo, kontaktirajte nas na ")+C.email+(C.phone?" ili "+C.phone:"")+".";err.hidden=false}

form.onsubmit=function(e){e.preventDefault();if(busy)return;err.hidden=true;
 /* bez ključa, bez interneta ili ako je robot ispunio skriveno polje: ne šalje se */
 if(!C.formKey||navigator.onLine===false||$("c-web").value){showErr(true);return}
 var t=tema.value.trim(),k=$("c-kontakt").value.trim();
 var data={access_key:C.formKey,subject:"Poruka s web stranice"+(t?": "+t:""),
  "Ime i prezime":$("c-ime").value.trim(),"Kontakt":k,"Tema":t||"–","Poruka":msg.value.trim()};
 if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k))data.replyto=k; /* "Odgovori" u pošti ide ravno pošiljatelju */
 setBusy(true);
 fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(data)})
  .then(function(r){return r.json().then(function(j){if(r.ok&&String(j.success)==="true")return;
   var x=new Error(j.message||(j.body&&j.body.message)||"HTTP "+r.status);x.refused=r.status<500;throw x})})
  .then(showDone)
  .catch(function(x){console.error("Kontakt obrazac:",x);showErr(x.refused===true)})
  .then(function(){setBusy(false)})};
$("c-new").onclick=function(){done.hidden=true;form.hidden=false;$("c-ime").focus()};
})();
