/* =========================================================
   PODACI KLUBA: ovdje se mijenja sadržaj za drugi klub
   (naziv, kontakt, sponzori, podaci za uplatu i članarine).
   Vrijedi za sve stranice. Svi podaci su primjeri.
   ========================================================= */
var CLUB={
 name:"NK Osnovno",
 contact:{addr:"Ulica sportaša 1, 10000 Zagreb",email:"info@nkosnovno.hr",phone:"+385 1 234 5678",facebook:"#",
  map:"Zagreb, Hrvatska" /* pojam za kartu: adresa ili naziv igrališta */,
  formKey:"a8193372-2185-4764-a18d-85cfd5898d7d" /* Access Key s web3forms.com: određuje na koji e-mail stižu poruke s kontakt obrasca (smije biti javan); dok je prazno, obrazac ne šalje */,
  formUrl:"https://script.google.com/macros/s/AKfycbzlzfGwlTCdyJt3DgXaX8Ra4qAs-hVORkcjcbkO-HS4ll3W32IDgoolQxXLO2SYi7jpOA/exec" /* link Google skripte za obrasce Kontakt i Upis (apps-script/obrasci.gs), završava na /exec; dok je prazno, koristi se Web3Forms (formKey) */},
 /* Sponzori: {name, logo (poveznica na sliku, nije obavezno), url}. Primjeri, zamijenite pravim sponzorima. */
 sponsors:[{name:"Sponzor 1",logo:"",url:"#"},{name:"Sponzor 2",logo:"",url:"#"},{name:"Sponzor 3",logo:"",url:"#"},
  {name:"Sponzor 4",logo:"",url:"#"},{name:"Sponzor 5",logo:"",url:"#"},{name:"Sponzor 6",logo:"",url:"#"}],
 /* Uplata članarine. IBAN je primjer. Uzrasti: "naziv; iznos" po retku */
 pay:{name:"NK Osnovno",addr:"Ulica sportasa 1",city:"10000 Zagreb",iban:"HR1210010051863000160",model:"HR99",ref:"",
  fees:"Početnici (U-7 do U-11); 25\nPioniri i kadeti (U-13 do U-17); 30\nJuniori i seniori; 35"}
};
