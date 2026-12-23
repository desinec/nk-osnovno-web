/* =========================================================
   PRIJAVNICA – Google Apps Script
   Prima prijavu sa stranice Upis i šalje je na e-mail Google
   računa na kojem je skripta postavljena. Ništa ne sprema.

   Ova datoteka je samo kopija: skripta radi na script.google.com.
   Nakon promjene ondje: Implementiraj > Upravljanje implementacijama
   > olovka > Nova verzija (link ostaje isti).
   ========================================================= */

/* polja koja se šalju u mailu; sve ostalo se odbacuje */
var POLJA = ["Ime i prezime djeteta", "Godina rođenja", "Uzrast", "Roditelj / skrbnik",
             "Telefon", "E-mail roditelja", "Napomena", "Privola"];
var OBAVEZNA = ["Ime i prezime djeteta", "Godina rođenja", "Roditelj / skrbnik", "Telefon", "Privola"];

function doPost(e) {
  try {
    var ulaz = JSON.parse(e.postData.contents), p = {};
    POLJA.forEach(function (k) { p[k] = String(ulaz[k] == null ? "" : ulaz[k]).trim().slice(0, 2000); });
    var fali = OBAVEZNA.filter(function (k) { return !p[k]; });
    if (fali.length) return odgovor({ success: false, message: "Nedostaje: " + fali.join(", ") });

    var mail = {
      to: Session.getEffectiveUser().getEmail(),
      name: "NK Osnovno – prijavnica",
      subject: "Prijava za školu nogometa: " + p["Ime i prezime djeteta"].replace(/\s+/g, " ").slice(0, 100),
      body: POLJA.map(function (k) { return k + ": " + (p[k] || "–"); }).join("\n")
    };
    /* "Odgovori" u pošti ide ravno roditelju */
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(p["E-mail roditelja"])) mail.replyTo = p["E-mail roditelja"];
    MailApp.sendEmail(mail);
    return odgovor({ success: true });
  } catch (x) {
    console.error(x);
    return odgovor({ success: false, message: "Greška pri slanju" });
  }
}

/* kad se link otvori u pregledniku: samo provjera da skripta radi */
function doGet() {
  return ContentService.createTextOutput("Prijavnica radi.");
}

function odgovor(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
