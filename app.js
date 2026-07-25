/* ══════════════════════════════════════════════════════════════
   app.js — interface
   ══════════════════════════════════════════════════════════════ */
"use strict";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const echap = s => { const d = document.createElement("div"); d.textContent = s === null || s === undefined ? "" : s; return d.innerHTML; };

let vue = "plein", ouverte = null, photos = {compteur:null, pompe:null},
    dateTouchee = false, dateSource = null, lot = [], lotMode = "compteur", lotDepart = 0;

/* ═══════════ messages ═══════════ */
let minuteur = null;
function dire(msg, erreur){
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("err", !!erreur);
  t.classList.add("on");
  clearTimeout(minuteur);
  minuteur = setTimeout(()=> t.classList.remove("on"), erreur ? 5400 : 3200);
}

/* ═══════════ tableau de bord ═══════════ */
function rendreTdb(){
  const v = D.vehiculeCourant();
  const zone = $("#tdb");
  if(!v){ zone.innerHTML = ""; return; }
  const th = TDB.parTemplate(v.template);
  zone.innerHTML = TDB.dessiner(th, v.teinte) + TDB.odoMarkup();
  TDB.placerOdo(th);
  const l = D.calculer(v);
  const dernier = l[l.length-1];
  requestAnimationFrame(()=>{
    TDB.police();
    TDB.poserNiveau(D.niveauEstime(v, l));
    TDB.odoValeur(0, v.chiffres);
    requestAnimationFrame(()=> TDB.odoValeur(dernier ? dernier.km : 0, v.chiffres));
  });
}
TDB.surNiveau = c => {
  const b = $("#niveau"); if(b) b.style.width = Math.round(c*100) + "%";
};

/* ═══════════ navigation ═══════════ */
const VUES = ["plein","carnet","chiffres","import","reglages","garage"];
function montrer(v){
  vue = v;
  VUES.forEach(x => { const e = $("#vue-"+x); if(e) e.hidden = x !== v; });
  $$(".tab").forEach(t => t.setAttribute("aria-selected", String(t.dataset.vue === v)));
  $("#tdb").hidden = (v === "reglages" || v === "import" || v === "garage");
  const titres = {plein:"Nouveau plein", carnet:"Carnet", chiffres:"Chiffres",
                  import:"Importer un carnet", reglages:"Réglages", garage:"Mon garage"};
  $("#sur").textContent = titres[v] || "";
  window.scrollTo({top:0});
}

/* ═══════════ onboarding ═══════════ */
function rendreOnboarding(){
  const g = $("#onbChoix");
  g.innerHTML = TDB.THEMES.map(t =>
    '<button class="choixT" data-t="'+t.id+'"><b>'+t.nom+"</b><span>"+echap(t.ref)+"</span></button>").join("");
  $("#onbTeintes").innerHTML = TDB.TEINTES.map(([n,c]) =>
    '<button class="pastilleC" data-c="'+c+'" style="background:'+c+'" title="'+n+'" aria-label="'+n+'"></button>').join("");
  majApercu();
}
let onbT = "populaire", onbC = TDB.TEINTES[0][1];
function majApercu(){
  $$("#onbChoix .choixT").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.t === onbT)));
  $$("#onbTeintes .pastilleC").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.c === onbC)));
  const th = TDB.parTemplate(onbT);
  $("#onbApercu").innerHTML = TDB.dessiner(th, onbC);
}
$("#onbChoix")?.addEventListener("click", e=>{
  const b = e.target.closest(".choixT"); if(!b) return;
  onbT = b.dataset.t; majApercu();
});
$("#onbTeintes")?.addEventListener("click", e=>{
  const b = e.target.closest(".pastilleC"); if(!b) return;
  onbC = b.dataset.c; majApercu();
});
$("#onbValider")?.addEventListener("click", async ()=>{
  const nom = $("#onbNom").value.trim();
  if(!nom){ dire("Donnez un nom à votre voiture.", true); $("#onbNom").focus(); return; }
  const v = {
    id: D.identifiant(), nom,
    template: onbT, teinte: onbC,
    carburant: $("#onbCarburant").value,
    reservoir: D.nb($("#onbReservoir").value) || 40,
    chiffres: parseInt($("#onbChiffres").value, 10),
    unite: $("#onbUnite").value,
    cree: D.aujourdhui()
  };
  await D.DB.poser("vehicules", v);
  D.etat.vehicules.push(v);
  D.etat.reglages.vidCourant = v.id;
  await D.sauverReglages();
  $("#onboarding").hidden = true;
  $("#appli").hidden = false;
  rendreTout();
  dire(nom + " est dans le garage.");
});

/* ═══════════ photos ═══════════ */
function brancherPhoto(idInput, idZone, quoi){
  const input = $("#"+idInput), zone = $("#"+idZone);
  input.addEventListener("change", async ()=>{
    const f = input.files && input.files[0];
    if(!f) return;
    try{
      const info = await L.dateDuFichier(f);
      const url = await L.comprimer(f, L.COTE_PHOTO);
      photos[quoi] = url;
      zone.classList.add("rempli");
      let img = zone.querySelector("img");
      if(!img){ img = document.createElement("img"); zone.insertBefore(img, zone.firstChild); }
      img.src = url; img.alt = "Photo du " + quoi;
      proposerDate(info, quoi);
    }catch(err){ dire(err.message, true); }
    input.value = "";
  });
}
function proposerDate(info, quoi){
  if(!info || dateTouchee) return;
  $("#iDate").value = info.date;
  dateSource = info.source;
  const ecart = Math.abs(new Date(info.date) - new Date(D.aujourdhui())) / 86400000;
  $("#noteDate").innerHTML = "<b>Date</b>" + D.fdate(info.date) + ", d'après la " + info.source +
    " (photo du " + quoi + ")." + (ecart > 2 ? " Cette photo n'est pas d'aujourd'hui." : "");
}

/* ═══════════ lecture des photos ═══════════ */
$("#btnLire")?.addEventListener("click", async ()=>{
  const v = D.vehiculeCourant();
  if(!photos.compteur && !photos.pompe){ dire("Chargez au moins une photo.", true); return; }
  const btn = $("#btnLire");
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span>Lecture en cours';
  try{
    const r = await L.lirePlein(v, photos);
    if(r.km != null)         $("#iKm").value = r.km;
    if(r.litres != null)     $("#iLitres").value = D.fmt(r.litres, 2);
    if(r.prix_litre != null) $("#iPrix").value = D.fmt(r.prix_litre, 3);
    if(r.total != null)      $("#iTotal").value = D.fmt(r.total, 2);

    let motDate = "";
    if(r.date && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && !dateTouchee){
      if(dateSource !== "prise de vue"){
        $("#iDate").value = r.date;
        $("#noteDate").innerHTML = "<b>Date</b>" + D.fdate(r.date) + ", lue sur le ticket.";
      }else if(r.date !== $("#iDate").value){
        motDate = " Le ticket indique le " + D.fdate(r.date) + ", la photo dit le " + D.fdate($("#iDate").value) + ".";
      }
    }
    completer();
    const doute = (r.doute && String(r.doute).trim()) || "";
    $("#zoneDoute").innerHTML = (doute || motDate)
      ? '<div class="flag"><b>Doute</b><span>' + echap(doute) + motDate + " Vérifiez avant d'enregistrer.</span></div>"
      : '<div class="flag"><b>Lu</b><span>Contrôlez les valeurs ci-dessous, puis enregistrez.</span></div>';
    dire("Valeurs reportées dans le relevé.");
  }catch(err){
    if(err.sansCle) montrer("reglages");
    dire(/Failed to fetch|NetworkError/i.test(err.message)
      ? "Pas de réseau, ou la clé n'autorise pas l'appel depuis le navigateur." : err.message, true);
  }finally{
    btn.disabled = false;
    btn.textContent = "Lire les photos";
  }
});

/* ═══════════ saisie ═══════════ */
function completer(){
  const L_ = D.nb($("#iLitres").value), P = D.nb($("#iPrix").value), T = D.nb($("#iTotal").value);
  if(L_ && P && !T) $("#iTotal").value = D.fmt(L_*P, 2);
  else if(L_ && T && !P) $("#iPrix").value = D.fmt(T/L_, 3);
  else if(P && T && !L_) $("#iLitres").value = D.fmt(T/P, 2);
  controler();
}
function controler(){
  const v = D.vehiculeCourant();
  const a = [];
  const km = D.nb($("#iKm").value), li = D.nb($("#iLitres").value),
        p = D.nb($("#iPrix").value), t = D.nb($("#iTotal").value);
  if(li && p && t && Math.abs(li*p - t) > .06)
    a.push(["rouge","Les comptes ne tombent pas juste", D.fmt(li,2)+" L × "+D.fmt(p,3)+" € font "+D.fmt(li*p,2)+" €, pas "+D.fmt(t,2)+" €."]);
  if(li && v && li > v.reservoir * 1.05)
    a.push(["","Volume inhabituel","Le réservoir fait environ "+v.reservoir+" litres."]);
  const l = D.calculer(v), dernier = l[l.length-1];
  if(km !== null && dernier){
    const d = D.distance(v, dernier.km, km);
    if(d === 0) a.push(["rouge","Même kilométrage","Ce relevé est identique au précédent."]);
    else if(d > 1200) a.push(["","Grande distance", D.fmt(d,0)+" km depuis le dernier plein. Vérifiez le kilométrage."]);
    else if(km < dernier.km) a.push(["","Passage à zéro","Le compteur est reparti de zéro. La distance est comptée : "+D.fmt(d,0)+" km."]);
  }
  if(km !== null && li && !p && !t)
    a.push(["","Prix non renseigné","Ce plein comptera pour la consommation, mais pas pour le budget."]);
  $("#zoneControle").innerHTML = a.map(x =>
    '<div class="flag '+x[0]+'"><b>'+x[1]+"</b><span>"+x[2]+"</span></div>").join("");
}
function viderFormulaire(){
  ["#iKm","#iLitres","#iPrix","#iTotal"].forEach(s => $(s).value = "");
  $("#iDate").value = D.aujourdhui();
  $("#iPlein").checked = true;
  photos = {compteur:null, pompe:null};
  ["shotCompteur","shotPompe"].forEach(id=>{
    const z = $("#"+id); z.classList.remove("rempli");
    const i = z.querySelector("img"); if(i) i.remove();
  });
  dateTouchee = false; dateSource = null;
  $("#noteDate").innerHTML = "<b>Date</b>aujourd'hui. Elle se cale toute seule sur la date de vos photos.";
  $("#zoneDoute").innerHTML = "";
  $("#zoneControle").innerHTML = "";
  const v = D.vehiculeCourant();
  if(v){
    const l = D.calculer(v), d = l[l.length-1];
    $("#odoHint").textContent = d ? "Dernier relevé le " + D.fdate(d.date) : "Premier plein : entrez le kilométrage affiché.";
  }
}

$("#btnEnregistrer")?.addEventListener("click", async ()=>{
  const v = D.vehiculeCourant();
  completer();
  const km = D.nb($("#iKm").value), li = D.nb($("#iLitres").value);
  let p = D.nb($("#iPrix").value), t = D.nb($("#iTotal").value);
  if(km === null){ dire("Il manque le kilométrage.", true); $("#iKm").focus(); return; }
  if(li === null || li <= 0){ dire("Il manque le nombre de litres.", true); $("#iLitres").focus(); return; }
  if(t === null && p !== null) t = li * p;
  if(p === null && t !== null) p = t / li;

  const avecPhoto = !!(photos.compteur || photos.pompe);
  const plein = {
    id: D.identifiant(), vid: v.id,
    date: $("#iDate").value || D.aujourdhui(),
    km: Math.round(km),
    litres: Math.round(li*100)/100,
    prixLitre: p === null ? null : Math.round(p*1000)/1000,
    total: t === null ? null : Math.round(t*100)/100,
    plein: $("#iPlein").checked,
    verifie: !avecPhoto,
    photos: avecPhoto ? {compteur:photos.compteur, pompe:photos.pompe} : null
  };
  await D.DB.poser("pleins", plein);
  D.etat.pleins.push(plein);
  D.etat.reglages.pleinsDepuisSauvegarde = (D.etat.reglages.pleinsDepuisSauvegarde || 0) + 1;
  await D.sauverReglages();

  dire(avecPhoto ? "Plein enregistré. Les photos attendent votre contrôle dans le carnet." : "Plein enregistré.");
  viderFormulaire();
  rendreTout();
  if(avecPhoto) montrer("carnet");
  verifierSauvegarde();
});

/* ═══════════ carnet ═══════════ */
function rendreCarnet(){
  const v = D.vehiculeCourant();
  const l = D.calculer(v).reverse();
  const z = $("#listeCarnet");
  if(!l.length){
    z.innerHTML = '<div class="vide"><h2>Carnet vide</h2><p>Le premier plein sert de point de départ. La consommation apparaîtra au deuxième.</p>' +
      '<button class="btn btn-ghost btn-sm" style="max-width:280px;margin:16px auto 0" onclick="montrer(\'import\')">Importer un ancien carnet</button></div>';
    return;
  }
  z.innerHTML = l.map(f=>{
    const ouvert = ouverte === f.id;
    const aPh = !!(f.photos && (f.photos.compteur || f.photos.pompe));
    const droite = f._conso !== null
      ? '<div class="f-c"><b>'+D.fmt(f._conso,1)+"</b><span>L / 100 km</span></div>"
      : '<div class="f-c"><b style="color:var(--doux)">'+(f.total !== null ? D.fmt(f.total,2) : D.fmt(f.litres,1))+
        '</b><span>'+(f.total !== null ? "euros" : "litres")+"</span></div>";
    let corps = "";
    if(ouvert){
      corps = '<div class="f-corps">' +
        det("Litres", D.fmt(f.litres,2)+" L") +
        (f.prixLitre !== null ? det("Prix au litre", D.fmt(f.prixLitre,3)+" €") : det("Prix au litre","non renseigné")) +
        (f.total !== null ? det("Total payé", D.fmt(f.total,2)+" €") : "") +
        (f._dist !== null ? det("Depuis le plein précédent", D.fmt(f._dist,0)+" "+v.unite) : "") +
        (f._coutKm !== null ? det("Coût au "+(v.unite === "km" ? "kilomètre" : "mile"), D.fmt(f._coutKm,3)+" €") : "") +
        (f._coutPartiel ? '<div class="flag"><b>Budget</b><span>Un plein de cette période n\'a pas de prix : le coût au kilomètre n\'est pas calculé ici.</span></div>' : "") +
        det("Plein complet", f.plein ? "oui" : "non") +
        (aPh ? '<div class="preuves">' +
          (f.photos.compteur ? '<img src="'+f.photos.compteur+'" alt="Photo du compteur">' : "") +
          (f.photos.pompe ? '<img src="'+f.photos.pompe+'" alt="Photo de la pompe">' : "") + "</div>" : "") +
        '<div class="f-actions">' +
          (aPh ? '<button class="btn btn-amber btn-sm" data-valider="'+f.id+'">Valeurs justes, supprimer les photos</button>' : "") +
          '<button class="btn btn-danger btn-sm" data-suppr="'+f.id+'">Supprimer ce plein</button>' +
        "</div></div>";
    }
    return '<article class="fiche">' +
      '<div class="f-tete" data-ouvrir="'+f.id+'" role="button" tabindex="0">' +
        '<div><span class="f-date">'+D.fdate(f.date)+"</span>" +
        (aPh ? '<span class="tag">à vérifier</span>' : "") +
        (!f.plein ? '<span class="tag gris">partiel</span>' : "") +
        (f.total === null ? '<span class="tag gris">sans prix</span>' : "") +
        '<div class="f-km">'+D.fmt(f.km,0)+" "+v.unite+"</div></div>" + droite +
      "</div>" + corps + "</article>";
  }).join("");
}
const det = (a,b) => '<div class="detail"><span>'+a+"</span><span>"+b+"</span></div>";

$("#listeCarnet")?.addEventListener("click", async e=>{
  const t = e.target.closest("[data-ouvrir],[data-valider],[data-suppr]");
  if(!t) return;
  if(t.dataset.ouvrir){ ouverte = ouverte === t.dataset.ouvrir ? null : t.dataset.ouvrir; rendreCarnet(); return; }
  const id = t.dataset.valider || t.dataset.suppr;
  const f = D.etat.pleins.find(x => x.id === id);
  if(!f) return;
  if(t.dataset.valider){
    f.photos = null; f.verifie = true;
    await D.DB.poser("pleins", f);
    rendreCarnet(); rendreReglages();
    dire("Photos supprimées. Le relevé est conservé.");
  }
  if(t.dataset.suppr){
    if(!confirm("Supprimer le plein du " + D.fdate(f.date) + " ?")) return;
    await D.DB.effacer("pleins", f.id);
    D.etat.pleins = D.etat.pleins.filter(x => x.id !== f.id);
    ouverte = null; rendreTout();
    dire("Plein supprimé.");
  }
});

/* ═══════════ chiffres ═══════════ */
function rendreChiffres(){
  const v = D.vehiculeCourant();
  const l = D.calculer(v), b = D.bilan(l);
  const z = $("#zoneChiffres");
  if(l.length < 2){
    z.innerHTML = '<div class="vide"><h2>Pas encore de chiffres</h2><p>Il faut deux pleins complets pour calculer une consommation.</p></div>';
    return;
  }
  const u = v.unite;
  const consos = b.consos.map(c => c.v);
  const mois = Object.keys(b.parMois).sort().slice(-8).map(m=>{
    const [a,mm] = m.split("-");
    return {l:["J","F","M","A","M","J","J","A","S","O","N","D"][+mm-1]+"\u2009"+a.slice(2), v:b.parMois[m]};
  });
  z.innerHTML =
    '<div class="grille">' +
      tuile("Consommation moyenne", b.consoMoy === null ? "—" : D.fmt(b.consoMoy,1), "L / 100 "+u, true) +
      tuile("Coût au "+(u === "km" ? "kilomètre" : "mile"), b.coutKm === null ? "—" : D.fmt(b.coutKm,3), "€") +
      tuile("Prix moyen du litre", b.prixMoy === null ? "—" : D.fmt(b.prixMoy,3), "€") +
      tuile("Meilleur plein", consos.length ? D.fmt(Math.min(...consos),1) : "—", "L/100") +
      tuile("Plus gourmand", consos.length ? D.fmt(Math.max(...consos),1) : "—", "L/100") +
      tuile("Distance suivie", D.fmt(b.distTotale,0), u) +
      tuile("Entre deux pleins", b.distMoy === null ? "—" : D.fmt(b.distMoy,0), u) +
      tuile("Carburant acheté", D.fmt(b.litres,0), "L") +
      tuile("Dépense totale", D.fmt(b.euros,2), "€") +
    "</div>" +
    (b.prixManquants ? '<div class="flag" style="margin-bottom:14px"><b>Budget partiel</b><span>' +
      b.prixManquants + " plein" + (b.prixManquants>1?"s n'ont":" n'a") + " pas de prix. La consommation les compte, le budget non.</span></div>" : "") +
    (b.consos.length > 1 ? bloc("Consommation, plein après plein", courbe(b.consos, {c:"#E0A33C", dec:1, pas:1})) : "") +
    (b.prix.length > 1 ? bloc("Prix du litre au fil du temps", courbe(b.prix, {c:"#7FA9A2", dec:3, pas:.1})) : "") +
    (mois.length > 1 ? bloc("Dépense par mois, en euros", barres(mois)) : "");
}
const tuile = (l,v,u,large) => '<div class="jg'+(large?" large":"")+'"><span class="jg-l">'+l+
  '</span><div class="jg-v">'+v+"<em>"+u+"</em></div></div>";
const bloc = (t,c) => '<div class="jg" style="margin-bottom:11px"><span class="jg-l">'+t+"</span>"+c+"</div>";

function courbe(pts, o){
  if(pts.length < 2) return "";
  const W=320,H=120,mg={h:8,b:20,g:36};
  const vals = pts.map(p=>p.v);
  let min = Math.min(...vals), max = Math.max(...vals);
  if(max-min < (o.pas||1)){ const c=(max+min)/2; min=c-(o.pas||1)/2; max=c+(o.pas||1)/2; }
  const m=(max-min)*.14; min-=m; max+=m;
  const X=i=>mg.g+i*(W-mg.g-mg.h)/(pts.length-1), Y=v=>mg.h+(1-(v-min)/(max-min))*(H-mg.h-mg.b);
  let g="";
  for(let k=0;k<3;k++){
    const val=min+(max-min)*k/2, y=Y(val);
    g+='<line x1="'+mg.g+'" y1="'+y+'" x2="'+(W-mg.h)+'" y2="'+y+'" stroke="rgba(232,225,208,.16)"/>'+
       '<text x="'+(mg.g-6)+'" y="'+(y+3.5)+'" text-anchor="end" font-size="9" fill="#8A9698">'+D.fmt(val,o.dec)+"</text>";
  }
  const d = pts.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(p.v).toFixed(1)).join(" ");
  const aire = d+" L"+X(pts.length-1).toFixed(1)+" "+(H-mg.b)+" L"+mg.g+" "+(H-mg.b)+" Z";
  return '<svg class="graphe" viewBox="0 0 '+W+" "+H+'" preserveAspectRatio="none" style="height:120px">'+g+
    '<path d="'+aire+'" fill="'+o.c+'" opacity=".12"/>'+
    '<path d="'+d+'" fill="none" stroke="'+o.c+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'+
    pts.map((p,i)=>'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(p.v).toFixed(1)+'" r="2.6" fill="'+o.c+'"/>').join("")+
    '<text x="'+mg.g+'" y="'+(H-6)+'" font-size="9" fill="#8A9698">'+D.fdate(pts[0].date).slice(0,-5)+"</text>"+
    '<text x="'+(W-mg.h)+'" y="'+(H-6)+'" text-anchor="end" font-size="9" fill="#8A9698">'+D.fdate(pts[pts.length-1].date).slice(0,-5)+"</text></svg>";
}
function barres(items){
  if(!items.length) return "";
  const W=320,H=120,mg={h:8,b:22,g:36};
  const max = Math.max(...items.map(i=>i.v))*1.12 || 1;
  const bw = (W-mg.g-mg.h)/items.length, Y = v => mg.h+(1-v/max)*(H-mg.h-mg.b);
  let g="";
  for(let k=0;k<3;k++){
    const v=max*k/2, y=Y(v);
    g+='<line x1="'+mg.g+'" y1="'+y+'" x2="'+(W-mg.h)+'" y2="'+y+'" stroke="rgba(232,225,208,.16)"/>'+
       '<text x="'+(mg.g-6)+'" y="'+(y+3.5)+'" text-anchor="end" font-size="9" fill="#8A9698">'+D.fmt(v,0)+"</text>";
  }
  return '<svg class="graphe" viewBox="0 0 '+W+" "+H+'" preserveAspectRatio="none" style="height:120px">'+g+
    items.map((it,i)=>{
      const x=mg.g+i*bw+bw*.18, w=bw*.64, y=Y(it.v);
      return '<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(H-mg.b-y).toFixed(1)+'" fill="#E0A33C" rx="1.5"/>'+
        '<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-7)+'" text-anchor="middle" font-size="8.5" fill="#8A9698">'+it.l+"</text>";
    }).join("")+"</svg>";
}

/* ═══════════ import ═══════════ */
function rendreImport(){
  $("#lotSortie").innerHTML = "";
  lot = [];
}
$$(".src").forEach(b => b.addEventListener("click", ()=>{
  const s = b.dataset.s;
  $$(".src").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
  $$(".panneauSrc").forEach(p => p.hidden = p.dataset.s !== s);
  $("#lotSortie").innerHTML = ""; lot = [];
}));

$("#btnAnalyserTexte")?.addEventListener("click", ()=>{
  const t = $("#txtNotes").value;
  if(!t.trim()){ dire("Collez d'abord vos notes.", true); return; }
  lot = L.analyserTexte(t);
  if(!lot.length){ dire("Aucun relevé reconnu dans ce texte.", true); return; }
  rendreLot();
});
$("#fCsv")?.addEventListener("change", e=>{
  const f = e.target.files && e.target.files[0]; if(!f) return;
  const fr = new FileReader();
  fr.onload = ()=>{
    lot = L.analyserCsv(fr.result);
    if(!lot.length){ dire("Aucune ligne exploitable dans ce fichier.", true); return; }
    rendreLot();
  };
  fr.readAsText(f, "utf-8");
  e.target.value = "";
});
$("#fPages")?.addEventListener("change", async e=>{
  const fichiers = [...(e.target.files || [])];
  e.target.value = "";
  if(!fichiers.length) return;
  const btn = $("#etatPages");
  lot = [];
  for(let i = 0; i < fichiers.length; i++){
    btn.innerHTML = '<span class="spin"></span>Lecture de la page ' + (i+1) + " sur " + fichiers.length;
    try{
      const url = await L.comprimer(fichiers[i], 1500);   // le manuscrit demande plus de finesse
      const arr = await L.lirePageCarnet(url);
      arr.forEach(r => lot.push({
        date: r.date || null, km: r.km ?? null, litres: r.litres ?? null,
        prix: r.prix_litre ?? null, total: r.total ?? null,
        confiance: typeof r.confiance === "number" ? r.confiance : .8,
        brut: r.brut || "", garder: true
      }));
    }catch(err){
      btn.textContent = "";
      if(err.sansCle) montrer("reglages");
      dire(err.message, true);
      return;
    }
  }
  btn.textContent = "";
  if(!lot.length){ dire("Aucune ligne lue sur ces pages.", true); return; }
  rendreLot();
});

$$('input[name="lotMode"]').forEach(r => r.addEventListener("change", ()=>{
  lotMode = document.querySelector('input[name="lotMode"]:checked').value;
  $("#lotDepart").hidden = lotMode !== "distance";
  if(lot.length) rendreLot();
}));
$("#lotKmDepart")?.addEventListener("change", ()=>{
  lotDepart = D.nb($("#lotKmDepart").value) || 0;
  if(lot.length) rendreLot();
});

function rendreLot(){
  const v = D.vehiculeCourant();
  L.controlerLot(lot, v, lotMode, lotDepart);
  const gardees = lot.filter(l => l.garder);
  const ko = gardees.filter(l => l.alertes.some(a => a[0] === "ko")).length;
  const att = gardees.filter(l => !l.alertes.some(a => a[0] === "ko") && l.alertes.length).length;
  const ok = gardees.length - ko - att;
  $("#lotSortie").innerHTML =
    '<div class="resume">' +
      '<span class="past ok"><b>'+ok+"</b> prêtes</span>" +
      (att ? '<span class="past att"><b>'+att+"</b> à vérifier</span>" : "") +
      (ko ? '<span class="past ko"><b>'+ko+"</b> bloquantes</span>" : "") +
      '<span class="past"><b>'+(lot.length-gardees.length)+"</b> écartées</span>" +
    "</div>" +
    lot.map((l,i)=>ficheLot(l,i,v)).join("") +
    '<button class="btn btn-amber" id="btnImporter"'+(ko?" disabled":"")+">"+
      (ko ? "Corrigez les "+ko+" ligne"+(ko>1?"s":"")+" bloquante"+(ko>1?"s":"")
          : "Ajouter "+(ok+att)+" plein"+((ok+att)>1?"s":"")+" au carnet")+"</button>" +
    '<p class="petit">Rien n\'est enregistré tant que vous n\'avez pas appuyé.</p>';
}
function ficheLot(l,i,v){
  const grave = l.alertes.some(a => a[0] === "ko");
  const cls = !l.garder ? "off" : grave ? "ko" : l.alertes.length ? "att" : "";
  const ouvert = ouverte === "lot"+i;
  let corps = "";
  if(ouvert){
    corps = '<div class="f-corps">' +
      (l.brut ? '<div class="brut">lu : '+echap(l.brut)+"</div>" : "") +
      '<div class="champs">' +
        chLot(i,"date","Date", l.date || "") +
        chLot(i,"km", lotMode === "distance" ? "Distance" : "Compteur", l.km ?? "") +
        chLot(i,"litres","Litres", l.litres ?? "") +
        chLot(i,"prix","Prix au litre", l.prix ? D.fmt(l.prix,3) : "") +
      "</div>" +
      l.alertes.map(a => '<div class="flag '+(a[0]==="ko"?"rouge":"")+'"><b>'+a[1]+"</b><span>"+a[2]+"</span></div>").join("") +
      '<div class="f-actions"><button class="btn btn-ghost btn-sm" data-garder="'+i+'">'+
        (l.garder ? "Écarter cette ligne" : "Réintégrer")+"</button></div></div>";
  }
  return '<article class="fiche '+cls+'">' +
    '<div class="f-tete" data-ouvrir="lot'+i+'" role="button" tabindex="0">' +
      '<span class="f-num">'+(i+1)+"</span>" +
      '<div><span class="f-date">'+D.fdate(l.date)+'</span><div class="f-km">'+
        D.fmt(l.kmCompteur ?? l.km,0)+" "+(v?v.unite:"km")+"</div></div>" +
      '<div class="f-c"><b>'+(l.conso ? D.fmt(l.conso,1) : D.fmt(l.litres,1))+"</b><span>"+
        (l.conso ? "L/100" : "litres")+"</span></div>" +
    "</div>" + corps + "</article>";
}
const chLot = (i,cle,lbl,val) => '<div class="ch"><label>'+lbl+'</label><input type="text" data-i="'+i+
  '" data-cle="'+cle+'" value="'+echap(String(val))+'"></div>';

$("#lotSortie")?.addEventListener("click", async e=>{
  const o = e.target.closest("[data-ouvrir]");
  if(o){ const k = o.dataset.ouvrir; ouverte = ouverte === k ? null : k; rendreLot(); return; }
  const g = e.target.closest("[data-garder]");
  if(g){ lot[+g.dataset.garder].garder = !lot[+g.dataset.garder].garder; rendreLot(); return; }
  if(e.target.id === "btnImporter") await importerLot();
});
$("#lotSortie")?.addEventListener("change", e=>{
  const el = e.target.closest("input[data-i]"); if(!el) return;
  const l = lot[+el.dataset.i], cle = el.dataset.cle, v = el.value.trim();
  if(cle === "date") l.date = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : L.normDate(v);
  else l[cle] = v === "" ? null : D.nb(v);
  if(l.litres && l.prix) l.total = l.litres * l.prix;
  l.confiance = 1;
  rendreLot();
});

async function importerLot(){
  const v = D.vehiculeCourant();
  const nouveaux = lot.filter(l => l.garder).map(l => ({
    id: D.identifiant(), vid: v.id, date: l.date,
    km: Math.round(l.kmCompteur ?? l.km),
    litres: Math.round(l.litres*100)/100,
    prixLitre: l.prix ? Math.round(l.prix*1000)/1000 : null,
    total: l.total ? Math.round(l.total*100)/100 : null,
    plein: true, verifie: true, photos: null, importe: true
  }));
  await D.DB.poserTous("pleins", nouveaux);
  D.etat.pleins.push(...nouveaux);
  lot = []; ouverte = null;
  rendreTout();
  montrer("carnet");
  dire(nouveaux.length + " plein" + (nouveaux.length>1?"s ajoutés":" ajouté") + " au carnet.");
}

/* ═══════════ garage ═══════════ */
function rendreGarage(){
  const z = $("#listeGarage");
  z.innerHTML = D.etat.vehicules.map(v=>{
    const n = D.pleinsDe(v.id).length;
    const courant = v.id === D.etat.reglages.vidCourant;
    return '<article class="fiche'+(courant?" actif":"")+'">' +
      '<div class="f-tete" data-choisir="'+v.id+'" role="button" tabindex="0">' +
        '<div><span class="f-date">'+echap(TDB.parTemplate(v.template).nom)+" · "+echap(v.carburant)+"</span>" +
        '<div class="f-km">'+echap(v.nom)+"</div></div>" +
        '<div class="f-c"><b>'+n+"</b><span>pleins</span></div></div>" +
      (courant ? "" : "") + "</article>";
  }).join("") +
  '<button class="btn btn-ghost" id="btnAjouterVehicule" style="margin-top:6px">Ajouter une voiture</button>';
}
$("#listeGarage")?.addEventListener("click", async e=>{
  const c = e.target.closest("[data-choisir]");
  if(c){
    D.etat.reglages.vidCourant = c.dataset.choisir;
    await D.sauverReglages();
    rendreTout(); montrer("plein");
    dire(D.vehiculeCourant().nom + " est au volant.");
    return;
  }
  if(e.target.id === "btnAjouterVehicule"){
    $("#onbNom").value = "";
    $("#onboarding").hidden = false;
    $("#appli").hidden = true;
    majApercu();
  }
});

/* ═══════════ réglages, sauvegarde ═══════════ */
async function rendreReglages(){
  $("#iCle").value = D.etat.reglages.cle || "";
  $("#statVehicules").textContent = D.etat.vehicules.length;
  $("#statPleins").textContent = D.etat.pleins.length;
  $("#statPhotos").textContent = D.etat.pleins.filter(p => p.photos && (p.photos.compteur || p.photos.pompe)).length;
  const p = await D.placeOccupee();
  $("#statPlace").textContent = p.utilise > 1048576 ? D.fmt(p.utilise/1048576,1)+" Mo" : D.fmt(p.utilise/1024,0)+" ko";
  const ds = D.etat.reglages.derniereSauvegarde;
  $("#statSauvegarde").textContent = ds ? D.fdate(ds) : "jamais";
  const c = D.etat.reglages.cle;
  if($("#etatCle") && !$("#etatCle").textContent)
    etatCle(c ? "Clé en place, terminant par " + fin4(c) + "." : "Aucune clé. Saisie manuelle des valeurs.",
            c ? "attente" : "");
}
/* ── la clé : coller, afficher, vérifier ── */
function nettoyerCle(s){
  /* une clé collée traîne souvent des espaces, des retours à la ligne,
     ou des guillemets si elle vient d'une note */
  return (s || "").replace(/[\s"'`]/g, "");
}
function formeCle(c){
  if(!c) return {ok:false, msg:""};
  if(!c.startsWith("sk-ant-")) return {ok:false, msg:"Une clé Anthropic commence par sk-ant-. Vérifiez ce qui a été collé."};
  if(c.length < 40) return {ok:false, msg:"Cette clé semble tronquée : " + c.length + " caractères seulement."};
  return {ok:true, msg:""};
}
function etatCle(txt, cls){
  const e = $("#etatCle");
  e.textContent = txt;
  e.className = "etat-cle" + (cls ? " " + cls : "");
}
function fin4(c){ return "•••• " + c.slice(-4); }

$("#btnOeil")?.addEventListener("click", ()=>{
  const i = $("#iCle"), b = $("#btnOeil");
  const cache = i.type === "password";
  i.type = cache ? "text" : "password";
  b.setAttribute("aria-pressed", String(cache));
  b.setAttribute("aria-label", cache ? "Masquer la clé" : "Afficher la clé");
});

$("#btnColler")?.addEventListener("click", async ()=>{
  try{
    const t = nettoyerCle(await navigator.clipboard.readText());
    if(!t){ etatCle("Le presse-papier est vide.", "ko"); return; }
    $("#iCle").value = t;
    const f = formeCle(t);
    etatCle(f.ok ? "Collée, " + t.length + " caractères. Enregistrez, puis testez." : f.msg, f.ok ? "attente" : "ko");
  }catch(err){
    etatCle("Le navigateur refuse l'accès au presse-papier. Appui long dans le champ, puis Coller.", "ko");
  }
});

$("#btnCle")?.addEventListener("click", async ()=>{
  const c = nettoyerCle($("#iCle").value);
  $("#iCle").value = c;
  if(!c){
    D.etat.reglages.cle = "";
    await D.sauverReglages();
    etatCle("Clé retirée. L'application marche toujours, en saisie manuelle.", "attente");
    return;
  }
  const f = formeCle(c);
  if(!f.ok){ etatCle(f.msg, "ko"); dire(f.msg, true); return; }
  D.etat.reglages.cle = c;
  await D.sauverReglages();
  etatCle("Clé enregistrée, terminant par " + fin4(c) + ". Testez-la pour être sûr.", "attente");
  dire("Clé enregistrée.");
});

$("#btnTester")?.addEventListener("click", async ()=>{
  const c = nettoyerCle($("#iCle").value);
  if(!c){ etatCle("Collez d'abord une clé.", "ko"); return; }
  const b = $("#btnTester");
  b.disabled = true;
  b.innerHTML = '<span class="spin"></span>Essai';
  const memoire = D.etat.reglages.cle;
  D.etat.reglages.cle = c;
  try{
    /* un aller-retour minuscule : quelques tokens, coût négligeable */
    await L.tester();
    D.etat.reglages.cle = c;
    await D.sauverReglages();
    etatCle("La clé fonctionne. Terminant par " + fin4(c) + ".", "ok");
    dire("La clé fonctionne. La lecture des photos est disponible.");
  }catch(err){
    D.etat.reglages.cle = memoire;
    const m = /Failed to fetch|NetworkError/i.test(err.message)
      ? "Pas de réseau, ou la clé n'autorise pas l'appel depuis un navigateur."
      : err.message;
    etatCle(m, "ko");
    dire(m, true);
  }finally{
    b.disabled = false;
    b.textContent = "Tester la clé";
  }
});

function telecharger(contenu, nom, type){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([contenu], {type:type+";charset=utf-8"}));
  a.download = nom; a.click();
  setTimeout(()=> URL.revokeObjectURL(a.href), 4000);
}
async function sauvegarder(){
  const copie = {
    version: 1, date: D.aujourdhui(),
    vehicules: D.etat.vehicules,
    pleins: D.etat.pleins.map(p => Object.assign({}, p, {photos:null}))
  };
  telecharger(JSON.stringify(copie, null, 1), "carnet-" + D.aujourdhui() + ".json", "application/json");
  D.etat.reglages.derniereSauvegarde = D.aujourdhui();
  D.etat.reglages.pleinsDepuisSauvegarde = 0;
  await D.sauverReglages();
  rendreReglages();
  $("#rappel").hidden = true;
  dire("Sauvegarde téléchargée. Rangez-la ailleurs que sur le téléphone.");
}
$("#btnSauver")?.addEventListener("click", sauvegarder);
$("#rappelBtn")?.addEventListener("click", sauvegarder);
$("#rappelNon")?.addEventListener("click", ()=>{ $("#rappel").hidden = true; });

function verifierSauvegarde(){
  const r = D.etat.reglages;
  const vieux = r.derniereSauvegarde
    ? (new Date(D.aujourdhui()) - new Date(r.derniereSauvegarde)) / 86400000 > 90
    : D.etat.pleins.length >= 5;
  if(vieux || (r.pleinsDepuisSauvegarde || 0) >= 10){
    $("#rappelTxt").textContent = r.derniereSauvegarde
      ? "Votre dernière sauvegarde date du " + D.fdate(r.derniereSauvegarde) + "."
      : "Votre carnet n'a jamais été sauvegardé.";
    $("#rappel").hidden = false;
  }
}

$("#btnCsv")?.addEventListener("click", ()=>{
  const v = D.vehiculeCourant();
  const l = D.calculer(v);
  const t = [["date","compteur","distance","litres","prix_litre","total","plein_complet","conso_l_100"].join(";")];
  l.forEach(f => t.push([
    f.date, f.km, f._dist === null ? "" : f._dist,
    String(f.litres).replace(".",","),
    f.prixLitre === null ? "" : String(f.prixLitre).replace(".",","),
    f.total === null ? "" : String(f.total).replace(".",","),
    f.plein ? "oui" : "non",
    f._conso === null ? "" : f._conso.toFixed(2).replace(".",",")
  ].join(";")));
  telecharger("\uFEFF" + t.join("\n"), "pleins-" + v.nom.replace(/\W+/g,"-").toLowerCase() + ".csv", "text/csv");
  dire("Fichier CSV téléchargé.");
});
$("#btnRestaurer")?.addEventListener("click", ()=> $("#fRestaurer").click());
$("#fRestaurer")?.addEventListener("change", e=>{
  const f = e.target.files && e.target.files[0]; if(!f) return;
  const fr = new FileReader();
  fr.onload = async ()=>{
    try{
      const d = JSON.parse(fr.result);
      if(!Array.isArray(d.pleins)) throw new Error();
      const connusV = new Set(D.etat.vehicules.map(x => x.id));
      const nouveauxV = (d.vehicules || []).filter(x => !connusV.has(x.id));
      const connusP = new Set(D.etat.pleins.map(x => x.id));
      const nouveauxP = d.pleins.filter(x => x.id && !connusP.has(x.id));
      if(nouveauxV.length) await D.DB.poserTous("vehicules", nouveauxV);
      if(nouveauxP.length) await D.DB.poserTous("pleins", nouveauxP);
      D.etat.vehicules.push(...nouveauxV);
      D.etat.pleins.push(...nouveauxP);
      if(!D.etat.reglages.vidCourant && D.etat.vehicules.length){
        D.etat.reglages.vidCourant = D.etat.vehicules[0].id;
        await D.sauverReglages();
      }
      rendreTout();
      dire(nouveauxP.length + " plein" + (nouveauxP.length>1?"s restaurés":" restauré") + ".");
    }catch(err){ dire("Ce fichier n'est pas une sauvegarde du carnet.", true); }
  };
  fr.readAsText(f);
  e.target.value = "";
});
$("#btnVider")?.addEventListener("click", async ()=>{
  if(!confirm("Effacer tout le carnet, voitures comprises ? Cette action est définitive.")) return;
  await D.DB.vider("pleins"); await D.DB.vider("vehicules");
  D.etat.pleins = []; D.etat.vehicules = [];
  D.etat.reglages.vidCourant = null;
  await D.sauverReglages();
  location.reload();
});

/* ═══════════ assemblage ═══════════ */
function rendreTout(){
  const v = D.vehiculeCourant();
  if(!v) return;
  $("#nomVehicule").textContent = v.nom;
  rendreTdb(); rendreCarnet(); rendreChiffres(); rendreGarage(); rendreReglages();
  viderFormulaire();
}
window.montrer = montrer;

$$(".tab").forEach(t => t.addEventListener("click", ()=> montrer(t.dataset.vue)));
$("#btnGarage")?.addEventListener("click", ()=> montrer(vue === "garage" ? "plein" : "garage"));
$("#iDate")?.addEventListener("change", ()=>{
  dateTouchee = true;
  $("#noteDate").innerHTML = "<b>Date</b>saisie à la main.";
});
["#iLitres","#iPrix","#iTotal"].forEach(s=>{
  $(s)?.addEventListener("blur", completer);
  $(s)?.addEventListener("input", controler);
});
$("#iKm")?.addEventListener("input", ()=>{
  const v = D.vehiculeCourant();
  if(v) TDB.odoValeur(D.nb($("#iKm").value) || 0, v.chiffres);
  controler();
});
brancherPhoto("fCompteurG","shotCompteur","compteur");
brancherPhoto("fPompeG","shotPompe","pompe");
brancherPhoto("fCompteurA","shotCompteur","compteur");
brancherPhoto("fPompeA","shotPompe","pompe");
window.addEventListener("resize", ()=> TDB.police());

(async function demarrer(){
  try{
    await D.chargerTout();
  }catch(e){
    document.body.innerHTML = '<p style="padding:40px;text-align:center;color:#EBE4D3">' +
      "Ce navigateur ne permet pas d'enregistrer le carnet. Essayez Chrome, hors navigation privée.</p>";
    return;
  }
  D.demanderPersistance();
  rendreOnboarding();
  if(!D.etat.vehicules.length){
    $("#onboarding").hidden = false;
    $("#appli").hidden = true;
  }else{
    $("#onboarding").hidden = true;
    $("#appli").hidden = false;
    rendreTout();
    montrer("plein");
    verifierSauvegarde();
  }
  if("serviceWorker" in navigator && location.protocol === "https:")
    navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
