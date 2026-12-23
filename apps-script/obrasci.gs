/* =========================================================
   OBRASCI – Google Apps Script
   Prima prijave (stranica Upis) i poruke (stranica Kontakt) i
   šalje ih na e-mail Google računa na kojem je skripta
   postavljena. Ništa ne sprema.

   Ova datoteka je samo kopija: skripta radi na script.google.com.
   Nakon promjene ondje: Implementiraj > Upravljanje implementacijama
   > olovka > Nova verzija (link ostaje isti).
   ========================================================= */

/* polja = što se šalje u mailu (sve ostalo se odbacuje), obavezna = bez čega se ne šalje,
   odgovor = polje s e-mailom na koji ide "Odgovori" */
var OBRASCI = {
  "Prijava": {
    polja: ["Ime i prezime djeteta", "Godina rođenja", "Uzrast", "Roditelj / skrbnik",
            "Telefon", "E-mail roditelja", "Napomena", "Privola"],
    obavezna: ["Ime i prezime djeteta", "Godina rođenja", "Roditelj / skrbnik", "Telefon", "Privola"],
    odgovor: "E-mail roditelja",
    naslov: function (p) { return "Prijava za školu nogometa: " + p["Ime i prezime djeteta"]; }
  },
  "Poruka": {
    polja: ["Ime i prezime", "Kontakt", "Tema", "Poruka"],
    obavezna: ["Ime i prezime", "Kontakt", "Poruka"],
    odgovor: "Kontakt",
    naslov: function (p) { return "Poruka s web stranice: " + (p["Tema"].length > 1 ? p["Tema"] : p["Ime i prezime"]); }
  }
};

function doPost(e) {
  try {
    var ulaz = JSON.parse(e.postData.contents), vrsta = String(ulaz.obrazac), p = {};
    if (!Object.prototype.hasOwnProperty.call(OBRASCI, vrsta)) return odgovor({ success: false, message: "Nepoznat obrazac" });
    var o = OBRASCI[vrsta];
    o.polja.forEach(function (k) { p[k] = String(ulaz[k] == null ? "" : ulaz[k]).trim().slice(0, 2000); });
    var fali = o.obavezna.filter(function (k) { return !p[k]; });
    if (fali.length) return odgovor({ success: false, message: "Nedostaje: " + fali.join(", ") });

    var mail = {
      to: Session.getEffectiveUser().getEmail(),
      name: "NK Osnovno – web stranica",
      subject: o.naslov(p).replace(/\s+/g, " ").slice(0, 150),
      body: o.polja.map(function (k) { return k + ": " + (p[k] || "–"); }).join("\n")
    };
    /* "Odgovori" u pošti ide ravno pošiljatelju */
    if (/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(p[o.odgovor])) mail.replyTo = p[o.odgovor];
    MailApp.sendEmail(mail);
    return odgovor({ success: true });
  } catch (x) {
    console.error(x);
    return odgovor({ success: false, message: "Greška pri slanju" });
  }
}

/* kad se link otvori u pregledniku: samo provjera da skripta radi */
function doGet() {
  return ContentService.createTextOutput("Obrasci rade.");
}

function odgovor(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
