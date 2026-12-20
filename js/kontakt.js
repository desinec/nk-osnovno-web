/* Skripta samo za Kontakt: karta, upute za vožnju i kontakt obrazac */
(function(){
"use strict";
var $=NK.$;

var q=encodeURIComponent(CLUB.contact.map||CLUB.contact.addr);
$("map").src="https://www.google.com/maps?q="+q+"&output=embed";
$("dir").href="https://www.google.com/maps/dir/?api=1&destination="+q;

$("cform").onsubmit=function(e){e.preventDefault();var tema=$("c-tema").value.trim();
 NK.mailLinks("Poruka s web stranice"+(tema?": "+tema:""),$("c-poruka").value.trim()+"\n\n"+$("c-ime").value.trim()+"\n"+$("c-kontakt").value.trim(),"c-mail","c-gmail","c-hint");
 $("c-out").hidden=false};
})();
