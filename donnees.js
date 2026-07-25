/* ══════════════════════════════════════════════════════════════
   donnees.js — stockage et calculs
   Tout vit sur le téléphone. Rien n'est envoyé nulle part,
   sauf les photos au moment de la lecture, si la clé est fournie.
   ══════════════════════════════════════════════════════════════ */
"use strict";

/* ─────────── IndexedDB ─────────── */
const BASE = "carnet-pleins", VERSION = 1;
let db = null;

function ouvrir(){
  return new Promise((res, rej)=>{
    const r = indexedDB.open(BASE, VERSION);
    r.onupgradeneeded = e=>{
      const d = e.target.result;
      if(!d.objectStoreNames.contains("vehicules")) d.createObjectStore("vehicules", {keyPath:"id"});
      if(!d.objectStoreNames.contains("pleins")){
        const s = d.createObjectStore("pleins", {keyPath:"id"});
        s.createIndex("vid", "vid", {unique:false});
      }
      if(!d.objectStoreNames.contains("reglages")) d.createObjectStore("reglages", {keyPath:"cle"});
    };
    r.onsuccess = ()=>{ db = r.result; res(db); };
    r.onerror  = ()=> rej(r.error);
  });
}
function tx(magasin, mode){ return db.transaction(magasin, mode).objectStore(magasin); }
function prom(req){ return new Promise((res, rej)=>{ req.onsuccess = ()=> res(req.result); req.onerror = ()=> rej(req.error); }); }

const DB = {
  tout: m => prom(tx(m, "readonly").getAll()),
  lire: (m, k) => prom(tx(m, "readonly").get(k)),
  poser: (m, v) => prom(tx(m, "readwrite").put(v)),
  poserTous: (m, arr) => {
    const s = tx(m, "readwrite");
    arr.forEach(v => s.put(v));
    return new Promise((res, rej)=>{ s.transaction.oncomplete = res; s.transaction.onerror = ()=> rej(s.transaction.error); });
  },
  effacer: (m, k) => prom(tx(m, "readwrite").delete(k)),
  vider: m => prom(tx(m, "readwrite").clear())
};

/* garder les données à l'abri du nettoyage automatique du navigateur */
async function demanderPersistance(){
  try{
    if(navigator.storage && navigator.storage.persist){
      if(await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  }catch(e){}
  return false;
}
async function placeOccupee(){
  try{
    const e = await navigator.storage.estimate();
    return {utilise:e.usage || 0, dispo:e.quota || 0};
  }catch(err){ return {utilise:0, dispo:0}; }
}

/* ─────────── état ─────────── */
const etat = {
  vehicules: [],
  pleins: [],
  reglages: {cle:"", vidCourant:null, derniereSauvegarde:null, pleinsDepuisSauvegarde:0}
};

async function chargerTout(){
  await ouvrir();
  etat.vehicules = await DB.tout("vehicules");
  etat.pleins    = await DB.tout("pleins");
  const r = await DB.lire("reglages", "app");
  if(r) Object.assign(etat.reglages, r.valeur);
  if(!etat.reglages.vidCourant && etat.vehicules.length) etat.reglages.vidCourant = etat.vehicules[0].id;
}
function sauverReglages(){ return DB.poser("reglages", {cle:"app", valeur:etat.reglages}); }

const identifiant = ()=> Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const vehiculeCourant = ()=> etat.vehicules.find(v => v.id === etat.reglages.vidCourant) || etat.vehicules[0] || null;
const pleinsDe = vid => etat.pleins.filter(p => p.vid === vid);

/* ─────────── nombres et dates ─────────── */
function nb(v){
  if(v === null || v === undefined) return null;
  const s = String(v).replace(/\s/g, "").replace(/[€LlKkMmIi]/g, "").replace(",", ".");
  if(s === "") return null;
  const n = parseFloat(s);
  return isFinite(n) ? n : null;
}
function fmt(n, d){
  if(n === null || n === undefined || !isFinite(n)) return "—";
  return n.toLocaleString("fr-FR", {minimumFractionDigits:d, maximumFractionDigits:d});
}
const MOISCOURT = ["janv","févr","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"];
function fdate(iso){
  if(!iso) return "sans date";
  const [a,m,j] = iso.split("-");
  return parseInt(j,10) + " " + MOISCOURT[parseInt(m,10)-1] + " " + a;
}
function aujourdhui(){
  const d = new Date(), p = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate());
}

/* ─────────── calculs ─────────── */
/* Le prix est facultatif. Tout ce qui en dépend est calculé
   uniquement sur les pleins qui en ont un, et signalé comme tel. */
function seuil(v){ return Math.pow(10, v.chiffres); }

function distance(v, kmAvant, kmApres){
  let d = kmApres - kmAvant;
  if(d < 0) d += seuil(v);          // le compteur est repassé à zéro
  return d;
}

function calculer(v){
  if(!v) return [];
  const l = pleinsDe(v.id).slice().sort((a,b)=> a.date === b.date ? a.km - b.km : (a.date < b.date ? -1 : 1));
  let dernierComplet = -1;
  l.forEach((f,i)=>{
    f._dist = i > 0 ? distance(v, l[i-1].km, f.km) : null;
    f._conso = null; f._distSeg = null; f._coutKm = null; f._coutPartiel = false;
    if(f.plein){
      if(dernierComplet >= 0){
        let dist = 0, litres = 0, euros = 0, tousPrix = true;
        for(let j = dernierComplet + 1; j <= i; j++){
          dist += l[j]._dist || 0;
          litres += l[j].litres || 0;
          if(l[j].total === null || l[j].total === undefined) tousPrix = false;
          else euros += l[j].total;
        }
        if(dist > 0){
          f._distSeg = dist;
          f._conso = litres / dist * 100;
          if(tousPrix) f._coutKm = euros / dist;
          else f._coutPartiel = true;
        }
      }
      dernierComplet = i;
    }
  });
  return l;
}

function bilan(l){
  const b = {nb:l.length, litres:0, euros:0, avecPrix:0, distTotale:0, litresSeg:0, eurosSeg:0,
             distSeg:0, distSegPrix:0, consos:[], prix:[], distances:[], parMois:{}};
  l.forEach(f=>{
    b.litres += f.litres || 0;
    if(f.total !== null && f.total !== undefined){ b.euros += f.total; b.avecPrix++; }
    if(f._dist !== null){ b.distTotale += f._dist; b.distances.push(f._dist); }
    if(f._conso !== null){
      b.consos.push({date:f.date, v:f._conso});
      b.litresSeg += f._conso * f._distSeg / 100;
      b.distSeg += f._distSeg;
      if(f._coutKm !== null){ b.eurosSeg += f._coutKm * f._distSeg; b.distSegPrix += f._distSeg; }
    }
    if(f.prixLitre) b.prix.push({date:f.date, v:f.prixLitre});
    if(f.total !== null && f.total !== undefined){
      const m = f.date.slice(0,7);
      b.parMois[m] = (b.parMois[m] || 0) + f.total;
    }
  });
  b.consoMoy = b.distSeg > 0 ? b.litresSeg / b.distSeg * 100 : null;
  b.coutKm   = b.distSegPrix > 0 ? b.eurosSeg / b.distSegPrix : null;
  b.prixMoy  = b.avecPrix > 0 ? b.euros / l.filter(f=>f.total!==null&&f.total!==undefined).reduce((s,f)=>s+f.litres,0) : null;
  b.distMoy  = b.distances.length ? b.distTotale / b.distances.length : null;
  b.prixManquants = l.length - b.avecPrix;
  return b;
}

/* niveau de carburant estimé, pour l'aiguille de la jauge */
function niveauEstime(v, l){
  if(!v || !l.length) return .5;
  const dernier = l[l.length-1];
  const plein = dernier.plein ? 1 : .6;
  return Math.max(.06, Math.min(1, plein));
}

window.D = {
  ouvrir, DB, demanderPersistance, placeOccupee,
  etat, chargerTout, sauverReglages, identifiant, vehiculeCourant, pleinsDe,
  nb, fmt, fdate, aujourdhui, MOISCOURT,
  seuil, distance, calculer, bilan, niveauEstime
};
