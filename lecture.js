/* ══════════════════════════════════════════════════════════════
   lecture.js — photos, appels au modèle, import d'anciens relevés
   ══════════════════════════════════════════════════════════════ */
"use strict";

const MODELE_POMPE  = "claude-haiku-4-5-20251001";   // chiffres imprimés, tâche facile
const MODELE_CARNET = "claude-sonnet-5";             // écriture manuscrite, une seule fois par client
const COTE_PHOTO    = 1100;                          // pixels : au-delà on paye sans rien gagner

/* ─────────── réduction d'image ─────────── */
function comprimer(file, cote){
  return new Promise((res, rej)=>{
    const fr = new FileReader();
    fr.onerror = ()=> rej(new Error("Photo illisible."));
    fr.onload = ()=>{
      const img = new Image();
      img.onerror = ()=> rej(new Error("Photo illisible."));
      img.onload = ()=>{
        let {width:w, height:h} = img;
        const r = Math.min(1, cote / Math.max(w, h));
        w = Math.round(w*r); h = Math.round(h*r);
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        res(c.toDataURL("image/jpeg", .74));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

/* ─────────── date de prise de vue, lue dans le fichier ─────────── */
function dateDuFichier(file){
  return new Promise(res=>{
    const fr = new FileReader();
    fr.onerror = ()=> res(null);
    fr.onload = ()=>{
      let iso = null;
      try{ iso = exifDate(new DataView(fr.result)); }catch(e){}
      if(iso) return res({date:iso, source:"prise de vue"});
      if(file.lastModified){
        const d = new Date(file.lastModified), p = n => String(n).padStart(2,"0");
        return res({date: d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate()), source:"fichier photo"});
      }
      res(null);
    };
    fr.readAsArrayBuffer(file.slice(0, 262144));
  });
}
function exifDate(v){
  if(v.byteLength < 12 || v.getUint16(0) !== 0xFFD8) return null;
  let o = 2;
  while(o + 4 < v.byteLength){
    if(v.getUint8(o) !== 0xFF) return null;
    const marq = v.getUint8(o+1);
    if(marq === 0xD8 || (marq >= 0xD0 && marq <= 0xD9)){ o += 2; continue; }
    const taille = v.getUint16(o+2);
    if(marq === 0xE1 && o+10 < v.byteLength && v.getUint32(o+4) === 0x45786966) return lireTiff(v, o+10);
    if(marq === 0xDA) return null;
    o += 2 + taille;
  }
  return null;
}
function lireTiff(v, base){
  if(base + 8 > v.byteLength) return null;
  const gros = v.getUint16(base) === 0x4D4D;
  const u16 = p => v.getUint16(p, !gros), u32 = p => v.getUint32(p, !gros);
  if(u16(base+2) !== 0x002A) return null;
  let prise = null, fichier = null;
  (function parcourir(p, prof){
    if(p + 2 > v.byteLength || prof > 2) return;
    const n = u16(p);
    for(let i = 0; i < n; i++){
      const e = p + 2 + i*12;
      if(e + 12 > v.byteLength) return;
      const tag = u16(e), type = u16(e+2), cnt = u32(e+4);
      if(tag === 0x8769) parcourir(base + u32(e+8), prof+1);
      if(type === 2 && cnt >= 19 && (tag === 0x9003 || tag === 0x0132)){
        const off = cnt > 4 ? base + u32(e+8) : e + 8;
        if(off + 19 > v.byteLength) continue;
        let s = "";
        for(let k = 0; k < 19; k++) s += String.fromCharCode(v.getUint8(off+k));
        const m = s.match(/^(\d{4})[:-](\d{2})[:-](\d{2})/);
        if(m){ const iso = m[1]+"-"+m[2]+"-"+m[3]; if(tag === 0x9003) prise = iso; else fichier = iso; }
      }
    }
  })(base + u32(base+4), 0);
  return prise || fichier;
}

/* ─────────── appel au modèle ─────────── */
async function appeler(modele, contenu, maxTokens){
  const cle = D.etat.reglages.cle;
  if(!cle){ const e = new Error("Clé API manquante. Ajoutez-la dans Réglages."); e.sansCle = true; throw e; }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST",
    headers:{
      "content-type":"application/json",
      "x-api-key":cle,
      "anthropic-version":"2023-06-01",
      "anthropic-dangerous-direct-browser-access":"true"
    },
    body: JSON.stringify({model:modele, max_tokens:maxTokens, messages:[{role:"user", content:contenu}]})
  });
  if(!r.ok){
    const t = await r.text();
    throw new Error(r.status === 401 ? "Clé API refusée. Vérifiez-la dans Réglages."
                  : r.status === 429 ? "Trop de demandes d'un coup. Réessayez dans un instant."
                  : r.status === 529 ? "Le service est surchargé. Réessayez dans un instant."
                  : "Le service a répondu " + r.status + ". " + t.slice(0,120));
  }
  const data = await r.json();
  return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("");
}
function extraireJson(txt){
  const brut = txt.replace(/```json|```/g, "").trim();
  const a = brut.indexOf("{"), b = brut.lastIndexOf("}");
  const c = brut.indexOf("["), d = brut.lastIndexOf("]");
  const debutObjet = a >= 0 && (c < 0 || a < c);
  const s = debutObjet ? brut.slice(a, b+1) : brut.slice(c, d+1);
  if(!s) throw new Error("Réponse illisible.");
  return JSON.parse(s);
}

/* ─────────── lecture d'un plein (compteur + pompe) ─────────── */
function consignePlein(v){
  return "Tu lis des photos prises à une station-service.\n" +
    "La photo « compteur » montre le compteur kilométrique d'une voiture ancienne : " +
    (v.chiffres === 5 ? "compteur mécanique à cinq chiffres" : "compteur à six chiffres") +
    ". Lis le kilométrage total affiché. S'il y a un compteur journalier, ignore-le.\n" +
    "La photo « pompe » montre l'afficheur d'une pompe à carburant, ou le ticket : volume en litres, " +
    "prix total, prix au litre, et parfois une date.\n" +
    "Réponds UNIQUEMENT par un objet JSON, sans texte autour et sans balises de code :\n" +
    '{"km":nombre|null,"litres":nombre|null,"prix_litre":nombre|null,"total":nombre|null,"date":"AAAA-MM-JJ"|null,"doute":"phrase courte ou chaîne vide"}\n' +
    "Ne renseigne « date » que si une date est réellement écrite sur une photo. Sinon null.\n" +
    "Utilise le point comme séparateur décimal. Mets null pour toute valeur absente ou illisible. " +
    "Dans « doute », signale en une phrase courte tout chiffre dont tu n'es pas certain.";
}
async function lirePlein(v, photos){
  const c = [];
  if(photos.compteur){
    c.push({type:"text", text:"Photo « compteur » :"});
    c.push({type:"image", source:{type:"base64", media_type:"image/jpeg", data:photos.compteur.split(",")[1]}});
  }
  if(photos.pompe){
    c.push({type:"text", text:"Photo « pompe » :"});
    c.push({type:"image", source:{type:"base64", media_type:"image/jpeg", data:photos.pompe.split(",")[1]}});
  }
  c.push({type:"text", text: consignePlein(v)});
  return extraireJson(await appeler(MODELE_POMPE, c, 400));
}

/* ─────────── lecture d'une page de carnet manuscrit ─────────── */
const CONSIGNE_CARNET =
  "Cette photo montre une page d'un carnet de pleins d'essence, tenu à la main.\n" +
  "Relève chaque ligne. Les colonnes habituelles sont : date, kilométrage au compteur, " +
  "litres, prix au litre, prix total. Toutes ne sont pas toujours présentes.\n" +
  "Réponds UNIQUEMENT par un tableau JSON, sans texte autour et sans balises de code :\n" +
  '[{"date":"AAAA-MM-JJ"|null,"km":nombre|null,"litres":nombre|null,"prix_litre":nombre|null,' +
  '"total":nombre|null,"confiance":0.0 à 1.0,"brut":"la ligne telle qu\'écrite"}]\n' +
  "Le point sert de séparateur décimal. Mets null pour toute valeur absente.\n" +
  "« confiance » descend nettement en dessous de 0.8 dès qu'un chiffre est douteux ou raturé. " +
  "N'invente jamais un chiffre : dans le doute, mets null et baisse la confiance. " +
  "Recopie dans « brut » ce que tu vois, y compris ce que tu ne parviens pas à lire.";

async function lirePageCarnet(dataUrl){
  const c = [
    {type:"image", source:{type:"base64", media_type:"image/jpeg", data:dataUrl.split(",")[1]}},
    {type:"text", text: CONSIGNE_CARNET}
  ];
  const t = await appeler(MODELE_CARNET, c, 4000);
  const arr = extraireJson(t);
  return Array.isArray(arr) ? arr : [];
}

/* ─────────── analyse locale d'un texte libre ─────────── */
const MOIS = {janv:1,jan:1,"février":2,fevrier:2,fev:2,"févr":2,mars:3,avril:4,avr:4,mai:5,juin:6,
  juil:7,juillet:7,"août":8,aout:8,sept:9,septembre:9,oct:10,octobre:10,nov:11,novembre:11,
  "déc":12,dec:12,"décembre":12,decembre:12};
const anCourt = a => a < 100 ? (a > 70 ? 1900+a : 2000+a) : a;
const isoDate = (a,m,j) => a + "-" + String(m).padStart(2,"0") + "-" + String(j).padStart(2,"0");

function normDate(s){
  let m;
  if((m = s.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/))) return isoDate(+m[1], +m[2], +m[3]);
  if((m = s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))) return isoDate(anCourt(+m[3]), +m[2], +m[1]);
  if((m = s.match(/(\d{1,2})\s*([a-zà-ú]{3,10})\.?\s*(\d{2,4})/i))){
    const mo = MOIS[m[2].toLowerCase().replace(/\.$/, "")];
    if(mo) return isoDate(anCourt(+m[3]), mo, +m[1]);
  }
  return null;
}
function analyserTexte(txt){
  const out = [];
  txt.split(/\r?\n/).forEach(brut=>{
    const l = brut.trim();
    if(!l) return;
    const date = normDate(l);
    let reste = l;
    [/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/, /(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/,
     /(\d{1,2})\s*[a-zà-ú]{3,10}\.?\s*(\d{2,4})/i].forEach(r => reste = reste.replace(r, " "));

    let km = null, litres = null, prix = null, total = null, m;
    if((m = reste.match(/([\d\s.,]+)\s*km/i)))              km = D.nb(m[1].replace(/\s/g, ""));
    if((m = reste.match(/([\d.,]+)\s*(?:l\b|litres?)/i)))    litres = D.nb(m[1]);
    if((m = reste.match(/([\d.,]+)\s*(?:€|eur)\s*\/\s*l/i))) prix = D.nb(m[1]);
    else if((m = reste.match(/([\d.,]+)\s*(?:€|eur)/i))){
      const v = D.nb(m[1]);
      if(v !== null){ if(v < 5) prix = v; else total = v; }
    }
    if(km === null || litres === null){
      const nus = (reste.match(/\d+(?:[.,]\d+)?/g) || []).map(D.nb).filter(v => v !== null);
      nus.forEach(v=>{
        if(km === null && v >= 1000 && Number.isInteger(v)) km = v;
        else if(litres === null && v >= 3 && v <= 90 && v !== km) litres = v;
        else if(total === null && prix === null && v > 5 && v < 400 && v !== km && v !== litres) total = v;
      });
    }
    if(km === null && litres === null && total === null) return;    // ligne de commentaire
    if(prix === null && litres && total) prix = total / litres;
    if(total === null && litres && prix) total = litres * prix;
    out.push({date, km, litres, prix, total, confiance: date && km && litres ? .9 : .5, brut:l, garder:true});
  });
  return out;
}

/* ─────────── analyse d'un fichier tableur ─────────── */
function analyserCsv(txt){
  const lignes = txt.split(/\r?\n/).filter(l => l.trim());
  if(!lignes.length) return [];
  const sep = (lignes[0].match(/;/g) || []).length >= (lignes[0].match(/,/g) || []).length ? ";" : ",";
  const decoupe = l => l.split(sep).map(c => c.trim().replace(/^"|"$/g, ""));
  const entete = decoupe(lignes[0]).map(c => c.toLowerCase());
  const trouve = mots => entete.findIndex(c => mots.some(m => c.includes(m)));
  const iDate = trouve(["date","jour"]);
  const iKm   = trouve(["km","compteur","kilom","odo","mile"]);
  const iL    = trouve(["litre","volume","quantit","gallon"]);
  const iP    = trouve(["prix au","prix/","€/l","prix_litre","unitaire"]);
  const iT    = trouve(["total","montant","cout","coût","somme","prix"]);
  const debut = (iDate >= 0 || iKm >= 0) ? 1 : 0;
  const out = [];
  for(let i = debut; i < lignes.length; i++){
    const c = decoupe(lignes[i]);
    const brut = lignes[i];
    const date = iDate >= 0 ? normDate(c[iDate] || "") : normDate(brut);
    const km = iKm >= 0 ? D.nb(c[iKm]) : null;
    const litres = iL >= 0 ? D.nb(c[iL]) : null;
    let prix = iP >= 0 ? D.nb(c[iP]) : null;
    let total = iT >= 0 && iT !== iP ? D.nb(c[iT]) : null;
    if(km === null && litres === null && total === null) continue;
    if(prix === null && litres && total) prix = total / litres;
    if(total === null && litres && prix) total = litres * prix;
    out.push({date, km, litres, prix, total, confiance:.95, brut, garder:true});
  }
  return out;
}

/* ─────────── contrôles de cohérence sur un lot importé ─────────── */
/* mode : "compteur" si les kilométrages sont des relevés au compteur,
          "distance" s'il s'agit de la distance depuis le plein précédent. */
function controlerLot(lignes, v, mode, kmDepart){
  const vus = {};
  lignes.forEach(l => l.alertes = []);

  /* conversion des distances en relevés de compteur */
  if(mode === "distance"){
    let cumul = kmDepart || 0;
    lignes.filter(l => l.garder).slice()
      .sort((a,b)=> (a.date || "") < (b.date || "") ? -1 : 1)
      .forEach(l=>{ if(l.km !== null){ cumul += l.km; l.kmCompteur = cumul; } });
  } else {
    lignes.forEach(l => l.kmCompteur = l.km);
  }

  lignes.forEach(l=>{
    if(!l.date) l.alertes.push(["ko","Date","Aucune date reconnue sur cette ligne."]);
    if(l.km === null) l.alertes.push(["ko","Compteur", mode === "distance" ? "Distance introuvable." : "Kilométrage introuvable."]);
    if(l.litres === null) l.alertes.push(["ko","Litres","Volume introuvable."]);
    if(l.litres && v && l.litres > v.reservoir * 1.05)
      l.alertes.push(["att","Volume", D.fmt(l.litres,1) + " L dans un réservoir de " + v.reservoir + " L."]);
    if(l.litres && l.litres < 4)
      l.alertes.push(["att","Volume", D.fmt(l.litres,1) + " L seulement. Chiffre probablement mal lu."]);
    if(l.prix && (l.prix < .3 || l.prix > 4))
      l.alertes.push(["att","Prix", D.fmt(l.prix,3) + " € le litre, hors des valeurs plausibles."]);
    if(l.litres && l.prix && l.total && Math.abs(l.litres*l.prix - l.total) > .08)
      l.alertes.push(["att","Calcul", D.fmt(l.litres,1) + " × " + D.fmt(l.prix,3) + " ne fait pas " + D.fmt(l.total,2) + " €."]);
    if(l.date){
      if(vus[l.date]) l.alertes.push(["att","Doublon","Une autre ligne porte déjà la date du " + D.fdate(l.date) + "."]);
      vus[l.date] = true;
    }
    if(l.confiance < .78) l.alertes.push(["att","Lecture","Un chiffre est incertain sur l'original. À vérifier."]);
  });

  const tri = lignes.filter(l => l.garder && l.kmCompteur !== null && l.kmCompteur !== undefined)
    .slice().sort((a,b)=> (a.date || "") < (b.date || "") ? -1 : 1);
  for(let i = 1; i < tri.length; i++){
    const a = tri[i-1], b = tri[i];
    const d = b.kmCompteur - a.kmCompteur;
    if(d < 0) b.alertes.push(["ko","Compteur en recul", D.fmt(b.kmCompteur,0) + " km après " + D.fmt(a.kmCompteur,0) + " km. Un chiffre a sauté."]);
    else if(d === 0) b.alertes.push(["ko","Aucune distance","Même kilométrage que la ligne précédente."]);
    else if(d > 1500) b.alertes.push(["att","Grand écart", D.fmt(d,0) + " km entre deux pleins. Un relevé manque peut-être."]);
    else if(b.litres){
      b.conso = b.litres / d * 100;
      if(b.conso < 3 || b.conso > 25)
        b.alertes.push(["att","Consommation", D.fmt(b.conso,1) + " L/100 km. Invraisemblable, vérifiez les deux lignes."]);
    }
  }
  return lignes;
}

/* aller-retour minimal pour vérifier qu'une clé fonctionne */
async function tester(){
  await appeler(MODELE_POMPE, [{type:"text", text:"ok"}], 1);
  return true;
}

window.L = {
  COTE_PHOTO, MODELE_POMPE, MODELE_CARNET, tester,
  comprimer, dateDuFichier, lirePlein, lirePageCarnet,
  analyserTexte, analyserCsv, controlerLot, normDate
};
