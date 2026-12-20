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
msg.addEventListener("input",function(){cnt.textContent=msg.value.length+" / "+max});

$("cform").onsubmit=function(e){e.preventDefault();var t=tema.value.trim();
 NK.mailLinks("Poruka s web stranice"+(t?": "+t:""),msg.value.trim()+"\n\n"+$("c-ime").value.trim()+"\n"+$("c-kontakt").value.trim(),"c-mail","c-gmail","c-hint");
 var out=$("c-out");out.hidden=true;void out.offsetWidth;out.hidden=false;
 out.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
})();
