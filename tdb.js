/* ══════════════════════════════════════════════════════════════
   tdb.js — moteur de tableaux de bord
   Dix templates relevés sur des voitures réelles, aucune marque nommée.
   Dessine le tablier, les cadrans, la jauge, et place l'odomètre.
   ══════════════════════════════════════════════════════════════ */
"use strict";



const TEINTES = [
  ["Turquoise","#5AA39C"],["Bleu marine","#2C4A6B"],["Bleu ciel","#7FA6C4"],["Rouge rubis","#8C2730"],
  ["Vert bouteille","#3E5A46"],["Vert olive","#6B7048"],["Ivoire","#DED9CB"],["Gris perle","#9DA4A0"],
  ["Sable","#C9B98F"],["Bordeaux","#5C2B33"],["Noir","#24262A"],["Noyer","#6B4A2C"]
];

/* ═══════════════════════════════════════════════════════════════
   LES DIX TEMPLATES
   Chacun est relevé sur une voiture précise. Le nom reste générique.
   ═══════════════════════════════════════════════════════════════ */
const THEMES = [

/* ── 1 ── Volkswagen Coccinelle 1300, 1966
   Un seul grand cadran VDO décalé à gauche, cerclage chromé, fond noir.
   Tôle peinte nue, tablette de rangement, grille de haut-parleur au centre. */
{ id:"populaire", nom:"Populaire", ref:"Berline populaire allemande, 1966",
  vb:[0,0,420,290], matiere:"peint", chiffres:5,
  tablette:{y:236, h:16},
  grille:{x:236,y:88,w:150,h:78},
  cadrans:[{cx:132,cy:140,r:118,vmax:140,cerclage:"chrome",fond:"#0E0F11",chiffre:"#F4F0E6",
            aiguille:"#D8D3C6",unite:"km/h",voyants:[["#2E7D4F",-24],["#8E3226",0],["#2A4C8A",24]],vy:225}],
  jauge:{type:"arc",cx:132,cy:196,r:29,chiffre:"#F4F0E6"},
  odo:{x:84,y:88,w:96,h:30,tambour:"noir",chiffre:"#F4F0E6"} },

/* ── 2 ── Porsche 911 type F, 1968-1973
   Cinq cadrans ronds qui se chevauchent, compte-tours au centre et dominant.
   Les deux cadrans extrêmes sont coupés par le bord, comme derrière le volant.
   Casquette au-dessus, planche en similicuir noir grainé. */
{ id:"cinq-cadrans", nom:"Cinq cadrans", ref:"Sportive allemande à moteur arrière, 1969",
  vb:[0,0,460,262], matiere:"vinyle", chiffres:6, forceSombre:true,
  capot:{x:-10,y:6,w:480,h:46},
  cadrans:[
    {cx:8,  cy:140,r:78,vmax:120,cerclage:"noir",fond:"#0B0C0D",chiffre:"#EDE7D6",aiguille:"#E8E2D0",unite:"huile"},
    {cx:452,cy:140,r:78,vmax:12, cerclage:"noir",fond:"#0B0C0D",chiffre:"#EDE7D6",aiguille:"#E8E2D0",unite:"heures"},
    {cx:112,cy:140,r:88,vmax:260,cerclage:"noir",fond:"#0B0C0D",chiffre:"#EDE7D6",aiguille:"#E8E2D0",unite:"km/h"},
    {cx:348,cy:140,r:88,vmax:10, cerclage:"noir",fond:"#0B0C0D",chiffre:"#EDE7D6",aiguille:"#E8E2D0",unite:"bar"},
    {cx:230,cy:140,r:104,vmax:8, cerclage:"noir",fond:"#0B0C0D",chiffre:"#EDE7D6",aiguille:"#E8E2D0",
     unite:"t/min ×1000",zoneRouge:.78,voyants:[["#2E7D4F",-30],["#8E3226",0],["#2A4C8A",30]],vy:212}],
  jauge:{type:"arc",cx:8,cy:172,r:26,chiffre:"#EDE7D6"},
  odo:{x:64,y:170,w:96,h:26,tambour:"noir",chiffre:"#EDE7D6"} },

/* ── 3 ── Porsche 928, 1978-1995
   Bloc d'instruments carré solidaire de la colonne de direction.
   Trois cadrans, chiffres blancs, aiguilles orange, plastique noir des années 80.
   Bandeau de témoins sous les cadrans, tissu à damier en option. */
{ id:"bloc-80", nom:"Bloc années 80", ref:"Grand tourisme allemand, 1980",
  vb:[0,0,470,258], matiere:"damier", chiffres:6, forceSombre:true,
  capot:{x:36,y:14,w:398,h:40},
  nacelle:{type:"rect",x:44,y:34,w:382,h:196,r:22,fond:"#141618",bord:"#2E3235"},
  cadrans:[
    {cx:130,cy:126,r:74,vmax:280,cerclage:"noir",fond:"#0A0B0C",chiffre:"#F2F2EF",aiguille:"#E8791C",unite:"km/h"},
    {cx:394,cy:126,r:60,vmax:120,cerclage:"noir",fond:"#0A0B0C",chiffre:"#F2F2EF",aiguille:"#E8791C",unite:"°C"},
    {cx:262,cy:126,r:84,vmax:7, cerclage:"noir",fond:"#0A0B0C",chiffre:"#F2F2EF",aiguille:"#E8791C",
     unite:"t/min ×1000",zoneRouge:.8}],
  bandeau:{x:70,y:206,w:330,h:20,temoins:["#2E7D4F","#8E3226","#2A4C8A","#C8A02A","#8E3226","#2E7D4F"]},
  jauge:{type:"arc",cx:394,cy:158,r:24,chiffre:"#F2F2EF"},
  odo:{x:82,y:154,w:96,h:24,tambour:"noir",chiffre:"#F2F2EF"} },

/* ── 4 ── Citroën 2CV
   Un seul petit cadran rond posé à gauche sur une planche de tôle nue.
   Presque rien d'autre. Le vide fait le caractère. */
{ id:"minimale", nom:"Minimale", ref:"Populaire française, 1965",
  vb:[0,0,420,230], matiere:"peint", chiffres:5,
  tablette:{y:182, h:14},
  cadrans:[{cx:112,cy:104,r:82,vmax:110,cerclage:"noir",fond:"#E8E2D2",chiffre:"#26231E",
            aiguille:"#A8321F",unite:"km/h",voyants:[["#2E7D4F",-20],["#8E3226",20]],vy:160}],
  jauge:{type:"cadran",cx:300,cy:104,r:34,chiffre:"#26231E",fond:"#E8E2D2",cerclage:"noir"},
  odo:{x:78,y:126,w:70,h:22,tambour:"ivoire",chiffre:"#26231E"} },

/* ── 5 ── Citroën DS
   Compteur à ruban horizontal, plastique pâle, curseur orange.
   Rangée de témoins sous le ruban. */
{ id:"ruban", nom:"Ruban", ref:"Berline française avant-gardiste, 1967",
  vb:[0,0,430,220], matiere:"peint", chiffres:6,
  ruban:{x:34,y:44,w:362,h:54,vmax:180,fond:"#2C3330",chiffre:"#E6E1CF",curseur:"#E07A1F"},
  jauge:{type:"cadran",cx:352,cy:152,r:32,chiffre:"#E6E1CF",fond:"#2C3330",cerclage:"chrome"},
  voyants:[["#2E7D4F",58],["#8E3226",92],["#2A4C8A",126],["#C8A02A",160]], vy:152,
  odo:{x:180,y:126,w:110,h:28,tambour:"noir",chiffre:"#E6E1CF"} },

/* ── 6 ── Mini Mk1
   Un grand cadran unique au centre, dans une nacelle ovale chromée, fond crème. */
{ id:"nacelle", nom:"Nacelle centrale", ref:"Compacte anglaise, 1965",
  vb:[0,0,400,286], matiere:"peint", chiffres:5,
  nacelle:{type:"ovale",cx:200,cy:140,rx:172,ry:124,fond:"#1C1E20",bord:"chrome"},
  cadrans:[{cx:200,cy:140,r:112,vmax:120,cerclage:"chrome",fond:"#EDE6D4",chiffre:"#221F1B",
            aiguille:"#221F1B",unite:"mph",voyants:[["#2E7D4F",-24],["#8E3226",24]],vy:216}],
  jauge:{type:"arc",cx:200,cy:190,r:28,chiffre:"#221F1B"},
  odo:{x:152,y:92,w:96,h:28,tambour:"ivoire",chiffre:"#221F1B"} },

/* ── 7 ── Jaguar E-Type série 1
   Deux grands cadrans devant le conducteur, quatre petits cadrans auxiliaires
   au centre, rangée d'interrupteurs à bascule, panneau alu brossé. */
{ id:"auxiliaires", nom:"Cadrans auxiliaires", ref:"Roadster anglais, 1964",
  vb:[0,0,500,250], matiere:"alu", chiffres:6,
  cadrans:[
    {cx:106,cy:104,r:86,vmax:6,  cerclage:"chrome",fond:"#101112",chiffre:"#EDE8D9",aiguille:"#E4E0D2",unite:"t/min"},
    {cx:394,cy:104,r:86,vmax:240,cerclage:"chrome",fond:"#101112",chiffre:"#EDE8D9",aiguille:"#E4E0D2",unite:"mph"}],
  auxiliaires:{cx:250,cy:88,n:4,r:29,ecart:64,fond:"#101112",chiffre:"#EDE8D9",
               etiquettes:["EAU","HUILE","AMP","ESS"]},
  interrupteurs:{x:250,y:152,n:6,ecart:30},
  jauge:{type:"arc",cx:394,cy:140,r:26,chiffre:"#EDE8D9"},
  odo:{x:346,y:136,w:96,h:24,tambour:"noir",chiffre:"#EDE8D9"} },

/* ── 8 ── Alfa Romeo Giulia Sprint GT
   Deux grands cadrans dans des binocles, laque noire craquelée. */
{ id:"binocles", nom:"Binocles", ref:"Coupé italien, 1966",
  vb:[0,0,470,236], matiere:"craquele", chiffres:6, forceSombre:true,
  capot:{x:14,y:8,w:442,h:36},
  cadrans:[
    {cx:140,cy:122,r:100,vmax:8,  cerclage:"chrome",fond:"#0F1012",chiffre:"#EFE9D8",aiguille:"#D8D3C6",
     unite:"t/min",zoneRouge:.75,voyants:[["#2E7D4F",-26],["#8E3226",26]],vy:186},
    {cx:330,cy:122,r:100,vmax:200,cerclage:"chrome",fond:"#0F1012",chiffre:"#EFE9D8",aiguille:"#D8D3C6",unite:"km/h"}],
  jauge:{type:"arc",cx:140,cy:156,r:27,chiffre:"#EFE9D8"},
  odo:{x:276,y:152,w:108,h:26,tambour:"noir",chiffre:"#EFE9D8"} },

/* ── 9 ── Fiat 500 F
   Un seul instrument ovale, fond crème, aiguille rouge. */
{ id:"ovale", nom:"Ovale", ref:"Citadine italienne, 1966",
  vb:[0,0,400,224], matiere:"peint", chiffres:5,
  ovale:{cx:200,cy:100,rx:130,ry:66,fond:"#E4DCC6",chiffre:"#2A2620",aiguille:"#A8321F",vmax:110},
  jauge:{type:"arc",cx:200,cy:140,r:26,chiffre:"#2A2620"},
  voyants:[["#2E7D4F",160],["#8E3226",200],["#2A4C8A",240]], vy:190,
  odo:{x:158,y:112,w:84,h:24,tambour:"ivoire",chiffre:"#2A2620"} },

/* ── 10 ── Ford Mustang 1966
   Grappe de cinq cadrans sous un cerclage chromé unique. */
{ id:"grappe", nom:"Grappe", ref:"Coupé américain, 1966",
  vb:[0,0,520,222], matiere:"peint", chiffres:6, forceSombre:true,
  pods:{y:104,rp:46,rc:74,ecart:114,fond:"#0E0F11",chiffre:"#EFEADB",aiguille:"#C8503A",vmax:120,unite:"mph"},
  jauge:{type:"arc",cx:34,cy:104,r:30,chiffre:"#EFEADB"},
  odo:{x:206,y:142,w:104,h:26,tambour:"noir",chiffre:"#EFEADB"} }
];

/* ═══════════════════════ MOTEUR ═══════════════════════ */
const A_MIN=-122, A_MAX=122;
const pol='font-family="Roboto Condensed,Arial Narrow,sans-serif"';
const pt=(cx,cy,a,r)=>{const t=(a-90)*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)];};
const ang=(v,vm)=>A_MIN+(v/vm)*(A_MAX-A_MIN);
const e1=n=>(+n).toFixed(1);
function teinter(hex,f){
  const n=parseInt(hex.slice(1),16), m=c=>Math.max(0,Math.min(255,Math.round(c+(f>0?(255-c)*f:c*f))));
  return "#"+[m(n>>16&255),m(n>>8&255),m(n&255)].map(c=>c.toString(16).padStart(2,"0")).join("");
}
/* mélange deux teintes : t=0 garde la première, t=1 donne la seconde */
function mixer(a,b,t){
  const A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16);
  const m=(s,d)=>Math.round(s+(d-s)*t);
  return "#"+[m(A>>16&255,B>>16&255),m(A>>8&255,B>>8&255),m(A&255,B&255)]
    .map(c=>c.toString(16).padStart(2,"0")).join("");
}
/* chaque matière reçoit la teinte différemment :
   la tôle peinte la prend entière, l'alu et le bois seulement en nuance,
   les planches sombres la gardent pour un liseré. */
function teinteMatiere(mat, coul, sombre){
  if(sombre) return teinter(coul,-.72);
  if(mat==="alu")  return mixer(coul,"#B6BAB8",.8);
  if(mat==="bois") return mixer(coul,"#6B4A2C",.6);
  return coul;
}

function tablier(th, coul){
  const [,,W,H]=th.vb, mat=th.matiere;
  let f='<rect width="'+W+'" height="'+H+'" fill="url(#mat)"/>';
  if(mat==="bois"){
    for(let i=0;i<18;i++){ const y=H*(i+.5)/18;
      f+='<path d="M0 '+e1(y)+' Q'+(W*.3)+' '+e1(y-5+Math.sin(i*1.7)*4)+' '+(W*.6)+' '+e1(y+3)+' T'+W+' '+e1(y-2)+
         '" stroke="rgba(48,26,10,.3)" stroke-width="'+(.7+(i%3)*.6)+'" fill="none"/>'; }
    f+='<rect width="'+W+'" height="'+H+'" fill="url(#vernis)"/>';
  }
  if(mat==="alu")      f+='<rect width="'+W+'" height="'+H+'" fill="url(#brosse)"/>';
  if(mat==="craquele") f+='<rect width="'+W+'" height="'+H+'" fill="url(#grain)"/>';
  if(mat==="vinyle")   f+='<rect width="'+W+'" height="'+H+'" fill="url(#cuir)"/>';
  if(mat==="damier")   f+='<rect width="'+W+'" height="'+H+'" fill="url(#carreaux)"/>';
  f+='<rect width="'+W+'" height="'+(H*.32)+'" fill="url(#refletHaut)"/>';
  f+='<rect y="'+(H-4)+'" width="'+W+'" height="4" fill="rgba(0,0,0,.3)"/>';
  return f;
}

/* ——— décors caractéristiques ——— */
function capot(c){
  return '<path d="M'+c.x+' '+(c.y+c.h)+' Q'+(c.x+c.w/2)+' '+(c.y-c.h*.55)+' '+(c.x+c.w)+' '+(c.y+c.h)+
         ' L'+(c.x+c.w)+' '+(c.y+c.h+7)+' Q'+(c.x+c.w/2)+' '+(c.y-c.h*.2)+' '+c.x+' '+(c.y+c.h+7)+
         'Z" fill="#17191B"/>'+
         '<path d="M'+c.x+' '+(c.y+c.h)+' Q'+(c.x+c.w/2)+' '+(c.y-c.h*.55)+' '+(c.x+c.w)+' '+(c.y+c.h)+
         '" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="1.4"/>';
}
function nacelle(n){
  if(n.type==="ovale")
    return '<ellipse cx="'+n.cx+'" cy="'+n.cy+'" rx="'+(n.rx+7)+'" ry="'+(n.ry+7)+'" fill="none" stroke="url(#chrome)" stroke-width="9"/>'+
           '<ellipse cx="'+n.cx+'" cy="'+n.cy+'" rx="'+n.rx+'" ry="'+n.ry+'" fill="'+n.fond+'"/>';
  return '<rect x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" rx="'+n.r+'" fill="'+n.fond+
         '" stroke="'+n.bord+'" stroke-width="3"/>'+
         '<rect x="'+(n.x+4)+'" y="'+(n.y+4)+'" width="'+(n.w-8)+'" height="'+(n.h*.3)+'" rx="'+(n.r-4)+
         '" fill="url(#refletHaut)"/>';
}
function tablette(t, W){
  return '<rect y="'+t.y+'" width="'+W+'" height="'+t.h+'" fill="rgba(0,0,0,.24)"/>'+
         '<rect y="'+t.y+'" width="'+W+'" height="2" fill="rgba(255,255,255,.2)"/>';
}
function grille(g){
  let s='<rect x="'+g.x+'" y="'+g.y+'" width="'+g.w+'" height="'+g.h+'" rx="4" fill="rgba(0,0,0,.16)"/>';
  for(let i=0;i<Math.floor(g.h/7);i++)
    s+='<rect x="'+(g.x+6)+'" y="'+(g.y+6+i*7)+'" width="'+(g.w-12)+'" height="2.4" rx="1.2" fill="rgba(0,0,0,.26)"/>';
  return s;
}
function auxiliaires(a){
  let s="";
  for(let i=0;i<a.n;i++){
    const cx=a.cx+(i-(a.n-1)/2)*a.ecart;
    s+='<circle cx="'+e1(cx)+'" cy="'+a.cy+'" r="'+(a.r*1.1)+'" fill="none" stroke="url(#chrome)" stroke-width="'+(a.r*.16)+'"/>'+
       '<circle cx="'+e1(cx)+'" cy="'+a.cy+'" r="'+a.r+'" fill="'+a.fond+'"/>';
    for(let k=0;k<=6;k++){
      const [x1,y1]=pt(cx,a.cy,-100+k*33,a.r*.86), [x2,y2]=pt(cx,a.cy,-100+k*33,a.r*.66);
      s+='<line x1="'+e1(x1)+'" y1="'+e1(y1)+'" x2="'+e1(x2)+'" y2="'+e1(y2)+'" stroke="'+a.chiffre+'" stroke-width="1.2" opacity=".72"/>';
    }
    const [nx,ny]=pt(cx,a.cy,-40+i*12,a.r*.62);
    s+='<line x1="'+e1(cx)+'" y1="'+a.cy+'" x2="'+e1(nx)+'" y2="'+e1(ny)+'" stroke="'+a.chiffre+'" stroke-width="1.8" stroke-linecap="round"/>'+
       '<circle cx="'+e1(cx)+'" cy="'+a.cy+'" r="2.4" fill="'+a.chiffre+'"/>'+
       '<text x="'+e1(cx)+'" y="'+(a.cy+a.r+15)+'" text-anchor="middle" fill="'+a.chiffre+'" opacity=".62" '+pol+
       ' font-size="9" letter-spacing="1.4">'+a.etiquettes[i]+"</text>";
  }
  return s;
}
function interrupteurs(o){
  let s="";
  for(let i=0;i<o.n;i++){
    const x=o.x+(i-(o.n-1)/2)*o.ecart;
    s+='<rect x="'+e1(x-8)+'" y="'+o.y+'" width="16" height="26" rx="3" fill="#111315" stroke="#33383B" stroke-width="1"/>'+
       '<rect x="'+e1(x-4.5)+'" y="'+(o.y+4)+'" width="9" height="12" rx="2.2" fill="url(#chrome)"/>';
  }
  return s;
}
function bandeau(b){
  let s='<rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" rx="4" fill="#0C0D0E" stroke="#2A2E31" stroke-width="1.2"/>';
  b.temoins.forEach((c,i)=>{
    const x=b.x+(i+.5)*(b.w/b.temoins.length);
    s+='<rect x="'+e1(x-13)+'" y="'+(b.y+4)+'" width="26" height="12" rx="2.4" fill="'+c+'" opacity=".5"/>';
  });
  return s;
}

/* ——— jauge à essence ——— */
function jauge(j){
  const {cx,cy,r,chiffre}=j, jA=v=>-62+v*124;
  const jp=(a,rr)=>{const t=(a-90)*Math.PI/180;return [cx+rr*Math.cos(t),cy+rr*Math.sin(t)];};
  let g="";
  if(j.type==="cadran"){
    const an=j.cerclage==="chrome"?'stroke="url(#chrome)"':'stroke="#17191B"';
    g+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*1.12)+'" fill="rgba(0,0,0,.2)"/>'+
       '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*1.06)+'" fill="none" '+an+' stroke-width="'+(r*.13)+'"/>'+
       '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+j.fond+'"/>';
  }
  const R=j.type==="cadran"?r*.68:r;
  const [ax,ay]=jp(jA(0),R),[bx,by]=jp(jA(1),R),[rx,ry]=jp(jA(.14),R);
  g+='<path d="M'+e1(ax)+" "+e1(ay)+" A"+R+" "+R+" 0 0 1 "+e1(bx)+" "+e1(by)+'" fill="none" stroke="'+chiffre+'" stroke-width="1.6" opacity=".72"/>'+
     '<path d="M'+e1(ax)+" "+e1(ay)+" A"+R+" "+R+" 0 0 1 "+e1(rx)+" "+e1(ry)+'" fill="none" stroke="#B8452E" stroke-width="3.2"/>';
  [0,.5,1].forEach(v=>{const [x1,y1]=jp(jA(v),R),[x2,y2]=jp(jA(v),R-r*.21);
    g+='<line x1="'+e1(x1)+'" y1="'+e1(y1)+'" x2="'+e1(x2)+'" y2="'+e1(y2)+'" stroke="'+chiffre+'" stroke-width="1.7" opacity=".82"/>';});
  const [ex,ey]=jp(jA(0),R+r*.36),[fx,fy]=jp(jA(1),R+r*.36), ts=Math.max(9,r*.34);
  g+='<text x="'+e1(ex)+'" y="'+e1(ey+ts*.35)+'" text-anchor="middle" fill="'+chiffre+'" opacity=".82" '+pol+' font-size="'+e1(ts)+'" font-weight="700">E</text>'+
     '<text x="'+e1(fx)+'" y="'+e1(fy+ts*.35)+'" text-anchor="middle" fill="'+chiffre+'" opacity=".82" '+pol+' font-size="'+e1(ts)+'" font-weight="700">F</text>'+
     '<line class="jaug" data-cx="'+cx+'" data-cy="'+cy+'" x1="'+cx+'" y1="'+cy+'" x2="'+cx+'" y2="'+e1(cy-R+r*.24)+
     '" stroke="#C8503A" stroke-width="'+Math.max(2,r*.075)+'" stroke-linecap="round"/>'+
     '<circle cx="'+cx+'" cy="'+cy+'" r="'+Math.max(2.6,r*.11)+'" fill="#C8503A"/>';
  return g;
}

/* ——— cadran rond ——— */
function rond(c){
  const {cx,cy,r,vmax,fond,chiffre,aiguille,cerclage}=c;
  let g="", rg=r*.955, rn=r*.72;
  if(c.zoneRouge){
    const [x1,y1]=pt(cx,cy,ang(vmax*c.zoneRouge,vmax),rg-r*.055), [x2,y2]=pt(cx,cy,ang(vmax,vmax),rg-r*.055);
    g+='<path d="M'+e1(x1)+" "+e1(y1)+" A"+(rg-r*.055)+" "+(rg-r*.055)+" 0 0 1 "+e1(x2)+" "+e1(y2)+
       '" fill="none" stroke="#C0231B" stroke-width="'+(r*.075)+'"/>';
  }
  for(let i=0;i<=28;i++){
    const v=vmax*i/28, maj=i%4===0, moy=i%2===0, a=ang(v,vmax);
    const [x1,y1]=pt(cx,cy,a,rg), [x2,y2]=pt(cx,cy,a,maj?rg-r*.12:moy?rg-r*.085:rg-r*.05);
    g+='<line x1="'+e1(x1)+'" y1="'+e1(y1)+'" x2="'+e1(x2)+'" y2="'+e1(y2)+'" stroke="'+chiffre+
       '" stroke-width="'+(maj?r*.02:moy?r*.013:r*.008).toFixed(2)+'" opacity="'+(maj?.95:moy?.78:.5)+'" stroke-linecap="round"/>';
  }
  for(let i=1;i<=7;i++){
    const v=vmax*i/7, etq=vmax<=12?Math.round(v):Math.round(v/10)*10;
    const [x,y]=pt(cx,cy,ang(v,vmax),rn);
    g+='<text x="'+e1(x)+'" y="'+e1(y+r*.05)+'" text-anchor="middle" fill="'+chiffre+'" '+pol+
       ' font-size="'+(r*.145).toFixed(1)+'" font-weight="700">'+etq+"</text>";
  }
  if(c.unite)
    g+='<text x="'+cx+'" y="'+e1(cy+r*.24)+'" text-anchor="middle" fill="'+chiffre+'" opacity=".58" '+pol+
       ' font-size="'+Math.max(7,r*.085).toFixed(1)+'" letter-spacing="1.5">'+c.unite+"</text>";
  (c.voyants||[]).forEach(([col,dx])=>{
    const x=cx+dx*(r/118), y=c.vy||(cy+r*.66), rr=Math.max(4,r*.056);
    g+='<circle cx="'+e1(x)+'" cy="'+e1(y)+'" r="'+e1(rr)+'" fill="#0A0B0C" stroke="#41454A" stroke-width="1.2"/>'+
       '<circle cx="'+e1(x)+'" cy="'+e1(y)+'" r="'+e1(rr*.7)+'" fill="'+col+'" opacity=".58"/>';
  });
  const [nx,ny]=pt(cx,cy,A_MIN,r*.86), [tx,ty]=pt(cx,cy,A_MIN+180,r*.13);
  g+='<line x1="'+e1(tx)+'" y1="'+e1(ty)+'" x2="'+e1(nx)+'" y2="'+e1(ny)+'" stroke="'+aiguille+
     '" stroke-width="'+(r*.026).toFixed(1)+'" stroke-linecap="round"/>'+
     '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.065).toFixed(1)+'" fill="url(#moyeu)" stroke="#0A0B0C" stroke-width="1"/>';
  const an=cerclage==="chrome"?'stroke="url(#chrome)"':'stroke="#1B1E20"';
  return '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*1.13)+'" fill="rgba(0,0,0,.28)"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*1.06)+'" fill="none" '+an+' stroke-width="'+(r*.11).toFixed(1)+'"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*1.01)+'" fill="none" stroke="#08090A" stroke-width="2"/>'+
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fond+'"/>'+
    '<g clip-path="url(#cl'+Math.round(cx)+'_'+Math.round(cy)+')">'+g+
      '<path d="M'+(cx-r)+' '+cy+' A'+r+' '+r+' 0 0 1 '+(cx+r*.46)+' '+(cy-r*.86)+
        ' Q'+(cx-r*.22)+' '+(cy-r*.42)+' '+(cx-r*.47)+' '+(cy+r*.44)+
        ' A'+r+' '+r+' 0 0 1 '+(cx-r)+' '+cy+'Z" fill="url(#verre)"/></g>';
}

function ruban(o){
  const {x,y,w,h,vmax,fond,chiffre,curseur}=o, n=vmax/10;
  let g='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="'+fond+'" stroke="url(#chrome)" stroke-width="3"/>';
  for(let i=0;i<=n;i++){
    const px=x+14+i*(w-28)/n, maj=i%2===0;
    g+='<line x1="'+e1(px)+'" y1="'+(y+7)+'" x2="'+e1(px)+'" y2="'+(y+(maj?22:16))+'" stroke="'+chiffre+
       '" stroke-width="'+(maj?1.9:1.1)+'" opacity="'+(maj?.9:.55)+'"/>';
    if(i%4===0) g+='<text x="'+e1(px)+'" y="'+(y+39)+'" text-anchor="middle" fill="'+chiffre+'" '+pol+' font-size="13" font-weight="700">'+(i*10)+"</text>";
  }
  g+='<polygon points="'+(x+8)+','+(y+2)+' '+(x+20)+','+(y+2)+' '+(x+14)+','+(y+17)+'" fill="'+curseur+'"/>'+
     '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+(h*.4)+'" rx="5" fill="url(#verre)"/>';
  return g;
}
function ovale(o){
  const {cx,cy,rx,ry,vmax,fond,chiffre,aiguille}=o;
  let g="";
  for(let i=0;i<=22;i++){
    const v=vmax*i/22, maj=i%2===0, a=(ang(v,vmax)-90)*Math.PI/180;
    g+='<line x1="'+e1(cx+rx*.86*Math.cos(a))+'" y1="'+e1(cy+ry*.86*Math.sin(a))+'" x2="'+e1(cx+rx*.72*Math.cos(a))+
       '" y2="'+e1(cy+ry*.72*Math.sin(a))+'" stroke="'+chiffre+'" stroke-width="'+(maj?2.2:1.2)+'" opacity="'+(maj?.9:.55)+'"/>';
    if(i%4===0) g+='<text x="'+e1(cx+rx*.58*Math.cos(a))+'" y="'+e1(cy+ry*.58*Math.sin(a)+5)+
       '" text-anchor="middle" fill="'+chiffre+'" '+pol+' font-size="15" font-weight="700">'+Math.round(v/10)*10+"</text>";
  }
  const a0=(A_MIN-90)*Math.PI/180;
  g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+e1(cx+rx*.78*Math.cos(a0))+'" y2="'+e1(cy+ry*.78*Math.sin(a0))+
     '" stroke="'+aiguille+'" stroke-width="3" stroke-linecap="round"/><circle cx="'+cx+'" cy="'+cy+'" r="6" fill="url(#moyeu)"/>';
  return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+(rx+9)+'" ry="'+(ry+9)+'" fill="none" stroke="url(#chrome)" stroke-width="9"/>'+
    '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fond+'"/>'+g+
    '<ellipse cx="'+cx+'" cy="'+(cy-ry*.42)+'" rx="'+(rx*.86)+'" ry="'+(ry*.4)+'" fill="url(#verre)"/>';
}
function pods(o,vb){
  const cx=vb[2]/2, {y,rp,rc,ecart,fond,chiffre,aiguille,vmax,unite}=o;
  let g='<rect x="'+(cx-ecart*2-rp-16)+'" y="'+(y-rc-18)+'" width="'+(ecart*4+rp*2+32)+'" height="'+(rc*2+36)+
        '" rx="'+(rc+18)+'" fill="none" stroke="url(#chrome)" stroke-width="7"/>';
  [[-2,rp],[-1,rp],[0,rc],[1,rp],[2,rp]].forEach(([k,r],i)=>{
    g+=rond({cx:cx+k*ecart,cy:y,r:r,vmax:k===0?vmax:(i%2?8:120),fond:fond,chiffre:chiffre,
             aiguille:k===0?aiguille:"#D8D3C6",cerclage:"noir",unite:k===0?unite:null,voyants:[]});
  });
  return g;
}

/* ——— assemblage ——— */
function dessiner(th, coul){
  const vb=th.vb, [,,W,H]=vb;
  let clips="";
  const clip=(cx,cy,r)=>'<clipPath id="cl'+Math.round(cx)+'_'+Math.round(cy)+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/></clipPath>';
  (th.cadrans||[]).forEach(c=>clips+=clip(c.cx,c.cy,c.r));
  if(th.pods){const cx=W/2,o=th.pods;[[-2,o.rp],[-1,o.rp],[0,o.rc],[1,o.rp],[2,o.rp]].forEach(([k,r])=>clips+=clip(cx+k*o.ecart,o.y,r));}

  /* la teinte s'applique selon la matière de la planche */
  const base = teinteMatiere(th.matiere, coul, th.forceSombre);
  let corps = tablier(th, base);

  if(th.tablette) corps+=tablette(th.tablette, W);
  if(th.grille)   corps+=grille(th.grille);
  if(th.capot)    corps+=capot(th.capot);
  if(th.nacelle)  corps+=nacelle(th.nacelle);
  if(th.forceSombre)
    corps+='<rect y="'+(H-9)+'" width="'+W+'" height="5" fill="'+coul+'" opacity=".85"/>';

  (th.cadrans||[]).forEach(c=>corps+=rond(c));
  if(th.ruban) corps+=ruban(th.ruban);
  if(th.ovale) corps+=ovale(th.ovale);
  if(th.pods)  corps+=pods(th.pods, vb);
  if(th.auxiliaires)   corps+=auxiliaires(th.auxiliaires);
  if(th.interrupteurs) corps+=interrupteurs(th.interrupteurs);
  if(th.bandeau)       corps+=bandeau(th.bandeau);
  (th.voyants||[]).forEach(([col,x])=>{
    corps+='<circle cx="'+x+'" cy="'+th.vy+'" r="8" fill="#0A0B0C" stroke="#41454A" stroke-width="1.3"/>'+
           '<circle cx="'+x+'" cy="'+th.vy+'" r="5.5" fill="'+col+'" opacity=".58"/>';
  });
  if(th.jauge) corps+=jauge(th.jauge);
  if(th.capot) corps+='<rect x="'+th.capot.x+'" y="'+(th.capot.y+th.capot.h)+'" width="'+th.capot.w+'" height="34" fill="url(#ombreCapot)"/>';

  const o=th.odo;
  corps+='<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" rx="3" fill="'+
         (o.tambour==="noir"?"#08090A":"#EFE9D8")+'" stroke="url(#chrome)" stroke-width="2.2"/>';

  const haut=teinter(base,.22), bas=teinter(base,-.28);
  return '<svg viewBox="'+vb.join(" ")+'" role="img" aria-label="Tableau de bord, style '+th.nom+'">'+
    "<defs>"+
      '<linearGradient id="mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+haut+'"/><stop offset=".46" stop-color="'+base+'"/><stop offset="1" stop-color="'+bas+'"/></linearGradient>'+
      '<linearGradient id="refletHaut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="ombreCapot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="chrome" x1="0" y1="0" x2="0.35" y2="1">'+
        '<stop offset="0" stop-color="#FAFCFB"/><stop offset=".14" stop-color="#8E9698"/><stop offset=".3" stop-color="#EDF1F0"/>'+
        '<stop offset=".48" stop-color="#5F6669"/><stop offset=".64" stop-color="#D2D9D8"/><stop offset=".82" stop-color="#727A7C"/><stop offset="1" stop-color="#E4E9E8"/></linearGradient>'+
      '<linearGradient id="moyeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6EAE9"/><stop offset="1" stop-color="#7E8688"/></linearGradient>'+
      '<linearGradient id="verre" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity=".022"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
      '<linearGradient id="vernis" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>'+
      '<pattern id="brosse" width="3" height="3" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="3" stroke="#fff" stroke-opacity=".16"/></pattern>'+
      '<pattern id="grain" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#fff" fill-opacity=".05"/><circle cx="3" cy="3" r=".6" fill="#000" fill-opacity=".16"/></pattern>'+
      '<pattern id="cuir" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.1" fill="#fff" fill-opacity=".045"/><circle cx="4.5" cy="4.5" r="1" fill="#000" fill-opacity=".2"/></pattern>'+
      '<pattern id="carreaux" width="16" height="16" patternUnits="userSpaceOnUse">'+
        '<rect width="8" height="8" fill="#fff" fill-opacity=".05"/><rect x="8" y="8" width="8" height="8" fill="#fff" fill-opacity=".05"/>'+
        '<rect x="8" width="8" height="8" fill="#000" fill-opacity=".18"/><rect y="8" width="8" height="8" fill="#000" fill-opacity=".18"/></pattern>'+
      clips+
    "</defs>"+corps+"</svg>";
}

/* ═══════════════════════ ODOMÈTRE ═══════════════════════ */
function odoMarkup(){
  let d=""; for(let i=0;i<6;i++){let s="";for(let c=0;c<10;c++)s+="<b>"+c+"</b>";
    d+='<span class="odo-d"><span class="odo-s">'+s+"</span></span>";}
  return '<div class="odo" id="odo" role="img" aria-label="Odomètre">'+d+"</div>";
}
function placerOdo(th){
  const [,,W,H]=th.vb, o=th.odo, n=th.chiffres, el=document.getElementById("odo"), pad=.06;
  const hD=o.h*(1-pad*2), wD=o.w*(1-pad*2), larg=Math.min(wD/n*.94, hD*.62);
  el.style.left=(o.x/W*100)+"%"; el.style.top=(o.y/H*100)+"%";
  el.style.width=(o.w/W*100)+"%"; el.style.height=(o.h/H*100)+"%";
  el.style.gap=(larg*.06/o.w*100)+"%"; el.style.padding=(o.h*pad/H*100)+"% 0";
  el.querySelectorAll(".odo-d").forEach((d,i)=>{
    d.hidden=i>=n; d.style.width=(larg/o.w*100)+"%";
    d.style.background = o.tambour==="noir"
      ? "linear-gradient(#2A2C2F,#141618 42%,#0A0B0C 55%,#232527)"
      : "linear-gradient(#FFFCF2,#F0E9D6 44%,#DFD6BC 56%,#F7F1E0)";
    d.style.boxShadow="inset 0 0 0 1px rgba(0,0,0,.5)";
    d.querySelectorAll("b").forEach(b=>{b.style.color=o.chiffre;b.style.height="10%";});
    d.querySelector(".odo-s").style.height="1000%";
  });
  police();
}
function police(){
  const el=document.getElementById("odo"); if(!el) return;
  const h=el.getBoundingClientRect().height;
  el.querySelectorAll("b").forEach(b=>b.style.fontSize=(h*.78).toFixed(1)+"px");
}
function odoValeur(val,n){
  const ch=String(Math.max(0,Math.round(val))%Math.pow(10,n)).padStart(n,"0").split("");
  [...document.querySelectorAll("#odo .odo-d")].filter(d=>!d.hidden).forEach((d,i)=>{
    const s=d.querySelector(".odo-s");
    s.style.transitionDelay=((n-1-i)*55)+"ms";
    s.style.transform="translateY(-"+(parseInt(ch[i],10)*10)+"%)";
  });
}

/* ═══════════════════════ JAUGE ANIMÉE ═══════════════════════ */
const doux=matchMedia("(prefers-reduced-motion: reduce)").matches;
let niveau=.5, anim=null;
function poserAiguille(v){
  const c=Math.max(0,Math.min(1,v)), a=-62+c*124;
  document.querySelectorAll(".jaug").forEach(j=>j.setAttribute("transform","rotate("+a.toFixed(2)+" "+j.dataset.cx+" "+j.dataset.cy+")"));
  if(typeof TDB.surNiveau === "function") TDB.surNiveau(c);
}
function animerJauge(vers,duree){
  const de=niveau; niveau=Math.max(0,Math.min(1,vers));
  if(doux){poserAiguille(niveau);return;}
  cancelAnimationFrame(anim);
  const t0=performance.now(), cible=niveau;
  (function pas(t){
    const p=Math.min(1,(t-t0)/duree);
    const e=1-Math.exp(-5.4*p)*Math.cos(7.6*p);
    poserAiguille(de+(cible-de)*e);
    if(p<1) anim=requestAnimationFrame(pas); else poserAiguille(cible);
  })(performance.now());
}


/* ——— ce que le reste de l'application utilise ——— */
window.TDB = {
  THEMES, TEINTES,
  surNiveau: null,
  niveauCourant: () => niveau,
  poserNiveau: v => { niveau = Math.max(0, Math.min(1, v)); poserAiguille(niveau); },
  dessiner, odoMarkup, placerOdo, police, odoValeur,
  poserAiguille, animerJauge,
  parTemplate: id => THEMES.find(t => t.id === id) || THEMES[0]
};
