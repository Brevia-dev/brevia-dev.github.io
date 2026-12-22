"use strict";
const $ = i => document.getElementById(i), FORM = "https://formspree.io/f/xbgylrzg", CLE = "brevia-maquette-1", DEPOT = "https://brevia-photos.pages.dev";
const NOMS_PH = {h:"Grande photo",a:"À propos",g0:"Galerie 1",g1:"Galerie 2",g2:"Galerie 3"};
let d = null, imports = {}, formats = {}, emplacement = "h", largeur = 1200;

// ---------- maquette ----------
const adressePhoto = p => new URL(`photos/${p}.webp`, location.origin+location.pathname).href;
const src = k => imports[k] || adressePhoto(photoDe(d, k));

// Lien de la maquette : #m=<JSON en base64url>. Rien de ce qu'il contient n'est cru sur parole.
function encoder() {
  const o = {...d}; const b = new TextEncoder().encode(JSON.stringify(o)); let s = ""; b.forEach(x => s += String.fromCharCode(x));
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function garder() { try { localStorage.setItem(CLE, JSON.stringify({d, imports})); } catch { try { localStorage.setItem(CLE, JSON.stringify({d, imports:{}})); } catch {} } }

// ---------- aperçu ----------
const vue = $("vue"); let pret = false, minuterie = 0;
vue.srcdoc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style id="c"></style><style>[data-k],[data-p]{cursor:pointer}[data-k]:hover{outline:2px dashed #ff6a4d;outline-offset:3px}[data-p]:hover{outline:3px solid #ff6a4d;outline-offset:-3px}</style></head><body><script>
const envoi=x=>parent.postMessage(x,"*");
addEventListener("message",v=>{if(v.source!==parent||typeof v.data.corps!=="string")return;const y=scrollY;document.getElementById("c").textContent=v.data.css;document.body.innerHTML=v.data.corps;scrollTo({top:v.data.haut?0:y,behavior:"instant"});mesurer()});
const mesurer=()=>{const f={};for(const x of document.querySelectorAll("[data-p]"))if(x.clientHeight)f[x.dataset.p]=x.clientWidth/x.clientHeight;envoi({formats:f})};addEventListener("resize",mesurer);
addEventListener("click",v=>{v.preventDefault();const a=v.target.closest("a[href^='#']"),k=v.target.closest("[data-k]"),p=v.target.closest("[data-p]");if(k)envoi({champ:k.dataset.k});else if(p)envoi({photo:p.dataset.p});else if(a)document.querySelector(a.getAttribute("href"))?.scrollIntoView({behavior:"smooth"})});
envoi({pret:1})<\/script></body></html>`;
addEventListener("message", v => {
  if (v.source !== vue.contentWindow || !v.data) return;
  if (v.data.pret) { pret = true; dessiner(true); }
  else if (v.data.formats && typeof v.data.formats === "object") formats = v.data.formats;
  else if (typeof v.data.champ === "string") viser(v.data.champ);
  else if (typeof v.data.photo === "string") ouvrirPhotos(v.data.photo);
});
function dessiner(haut) { if (d && pret) vue.contentWindow.postMessage({...rendre(d, src), haut}, "*"); }
function change() { clearTimeout(minuterie); minuterie = setTimeout(() => { dessiner(); garder(); }, 120); }
function cadrer() {
  const c = $("cadre"), W = c.clientWidth, H = c.clientHeight; if (!W) return;
  const l = innerWidth <= 900 ? W : largeur, z = Math.min(1, W / l);
  vue.style.width = l+"px"; vue.style.height = H / z + "px"; vue.style.transform = `scale(${z})`; vue.style.left = Math.max(0, (W - l*z) / 2) + "px";
}
new ResizeObserver(cadrer).observe($("cadre"));
function viser(k) {
  const s = /^s([0-5])([txp])$/.exec(k), id = s ? `v-${s[1]}-${{t:0,x:1,p:2}[s[2]]}` : "f-"+k;
  onglet(s || ["sl","b","ap"].includes(k) ? "textes" : "infos"); mobile("modif"); const x = $(id); if (x) { x.focus(); x.scrollIntoView({block:"center"}); }
}

// ---------- choix du modèle ----------
const triMetiers = Object.entries(METIERS).sort((a,b) => (a[0]==="autre") - (b[0]==="autre") || a[1].l.localeCompare(b[1].l, "fr"));
$("filtre").innerHTML = '<option value="">Tous les métiers</option>' + triMetiers.map(([k,m]) => `<option value="${k}">${e(m.l)}</option>`).join("");
$("banque").innerHTML = triMetiers.map(([k,m]) => `<option value="${k}">${e(m.l)}</option>`).join("");
function grille() {
  const f = $("filtre").value;
  const L = f ? [...METIERS[f].tpl, ...Object.keys(STYLES).filter(t => !METIERS[f].tpl.includes(t))].map(t => [f,t]) : [0,1].flatMap(i => triMetiers.map(([k,m],j) => [k, m.tpl[(i+j)%3]]));
  $("compte").textContent = f ? `${L.length} modèles pour votre métier` : `${L.length} modèles présentés ici, ${triMetiers.length*Object.keys(STYLES).length} au total en choisissant votre métier`;
  $("grille").innerHTML = L.map(([m,t]) => `<button class="modele" type="button" data-m="${m}" data-t="${t}"><span class="v"><img loading="lazy" width="480" height="600" src="apercu/${m}-${t}.webp" alt=""></span><strong>${e(METIERS[m].l)}</strong><small>${STYLES[t][0]} : ${STYLES[t][1].toLowerCase()}</small></button>`).join("");
}
$("filtre").onchange = grille;
$("grille").onclick = v => { const b = v.target.closest(".modele"); if (b) choisir(b.dataset.m, b.dataset.t); };
function choisir(m, t) {
  // On garde ce que le visiteur a déjà écrit ; seuls les textes de départ suivent le nouveau métier.
  const n = depart(m, t);
  if (d) {
    const v = depart(d.m);
    for (const k of CHAMPS) if (d[k] !== v[k]) n[k] = d[k];
    if (JSON.stringify(d.s) !== JSON.stringify(v.s)) n.s = d.s;
    n.ph = d.m === m ? d.ph : {}; n.cad = d.m === m ? d.cad : Object.fromEntries(Object.entries(d.cad).filter(([k]) => imports[k])); n.gal = d.gal; if (d.k1 || d.k2) { n.c = d.c; n.k1 = d.k1; n.k2 = d.k2; }
  }
  d = n; ouvrir();
}
function ouvrir() { remplir(); document.body.dataset.vue = "editeur"; mobile("vue"); scrollTo(0,0); cadrer(); dessiner(true); garder(); }
$("retour").onclick = () => { $("filtre").value = d.m; grille(); document.body.dataset.vue = "choix"; scrollTo(0,0); };

// ---------- panneau ----------
function onglet(o) { document.querySelectorAll("[data-o]").forEach(b => { b.setAttribute("aria-selected", b.dataset.o === o); $("o-"+b.dataset.o).hidden = b.dataset.o !== o; }); }
document.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { onglet(b.dataset.o); document.querySelector(".panneau").scrollTop = 0; });
function mobile(m) { document.body.dataset.mob = m; document.querySelectorAll("[data-m][aria-pressed]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); }
document.querySelectorAll(".bascule button").forEach(b => b.onclick = () => mobile(b.dataset.m));
document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { largeur = +b.dataset.l; document.querySelectorAll("[data-l]").forEach(x => x.setAttribute("aria-pressed", x === b)); cadrer(); });
for (const k of CHAMPS) $("f-"+k).oninput = v => { d[k] = v.target.value; change(); };
$("f-gal").onchange = v => { d.gal = v.target.checked; emplacements(); change(); };
for (const k of ["k1","k2"]) $("f-"+k).oninput = v => { d[k] = v.target.value; couleurs(); change(); };
function remplir() { for (const k of CHAMPS) $("f-"+k).value = d[k]; $("f-gal").checked = d.gal; services(); emplacements(); couleurs(); }
function services() {
  $("services").innerHTML = d.s.map((x,i) => `<div class="service"><input id="v-${i}-0" data-i="${i}" data-j="0" maxlength="40" aria-label="Service ${i+1}, titre" value="${e(x[0])}"><input id="v-${i}-2" data-i="${i}" data-j="2" maxlength="16" aria-label="Service ${i+1}, prix" placeholder="Prix" value="${e(x[2])}"><textarea id="v-${i}-1" data-i="${i}" data-j="1" rows="2" maxlength="160" aria-label="Service ${i+1}, description">${e(x[1])}</textarea><button class="lien" type="button" data-sup="${i}">Retirer ce service</button></div>`).join("");
  $("ajoutService").hidden = d.s.length >= 6;
}
$("services").oninput = v => { const x = v.target.dataset; d.s[x.i][x.j] = v.target.value; change(); };
$("services").onclick = v => { const i = v.target.dataset.sup; if (i === undefined) return; d.s.splice(i,1);
  for (let j = +i; j < 6; j++) for (const o of [d.ph, d.cad, imports]) { if (o["s"+(j+1)]) o["s"+j] = o["s"+(j+1)]; else delete o["s"+j]; }
  services(); emplacements(); change(); };
$("ajoutService").onclick = () => { d.s.push(["Nouveau service","Décrivez-le en une phrase courte.",""]); services(); emplacements(); $(`v-${d.s.length-1}-0`).select(); change(); };
function utiles() { const n = d.t === "mosaique" || d.t === "ardoise" ? 3 : d.s.length; return ["h", ...Array.from({length:n},(_,i)=>"s"+i), "a", ...(d.gal ? ["g0","g1","g2"] : [])]; }
function emplacements() { $("emplacements").innerHTML = utiles().map(k => `<button type="button" data-ph="${k}"><img src="${e(src(k))}" alt=""${d.cad[k] ? ` style="${d.cad[k][2] ? `object-position:${d.cad[k][0]}% ${d.cad[k][1]}%` : "object-fit:contain"}"` : ""}>${e(NOMS_PH[k] || (d.s[+k[1]]?.[0]) || "Photo "+(+k[1]+1))}</button>`).join(""); }
$("emplacements").onclick = v => { const b = v.target.closest("[data-ph]"); if (b) ouvrirPhotos(b.dataset.ph); };
function couleurs() {
  $("styles").innerHTML = Object.entries(STYLES).map(([k,s]) => `<button type="button" data-t="${k}" aria-pressed="${k===d.t}"><b>${s[0]}</b>${s[1]}</button>`).join("");
  $("palettes").innerHTML = Object.entries(PALETTES).map(([k,p]) => `<button type="button" data-c="${k}" aria-pressed="${k===d.c && !d.k1 && !d.k2}"><i style="background:linear-gradient(90deg,${p[1]} 50%,${p[2]} 50%)"></i>${p[0]}</button>`).join("");
  $("f-k1").value = d.k1 || PALETTES[d.c][1]; $("f-k2").value = d.k2 || PALETTES[d.c][2];
}
$("styles").onclick = v => { const b = v.target.closest("[data-t]"); if (!b) return; d.t = b.dataset.t; couleurs(); emplacements(); dessiner(true); garder(); };
$("palettes").onclick = v => { const b = v.target.closest("[data-c]"); if (!b) return; d.c = b.dataset.c; d.k1 = d.k2 = ""; couleurs(); change(); };
let sur = 0; $("zero").onclick = () => { if (Date.now()-sur > 4000) { sur = Date.now(); $("zero").textContent = "Tout effacer ? Touchez encore pour confirmer"; setTimeout(() => $("zero").textContent = "Remettre les textes et photos de départ", 4000); return; } d = depart(d.m, d.t); imports = {}; remplir(); dessiner(true); garder(); };

// ---------- photos ----------
function ouvrirPhotos(k) { if (!/^(h|a|s[0-5]|g[0-2])$/.test(k)) return; emplacement = k; $("banque").value = d.m; banque(); $("infoImport").textContent = "Elle est ajustée automatiquement au format de l'emplacement."; $("import").value = ""; $("choixPhoto").showModal(); $("choixPhoto").scrollTop = 0; montrerCadre(); }

// ---------- cadrage ----------
// Le cadre a le format exact de l'emplacement dans l'aperçu. On ne retouche pas l'image : on retient le point visé et le
// zoom (d.cad), appliqués par rendre() dans l'aperçu, la maquette téléchargée et le site commandé.
const cad = () => d.cad[emplacement] || [50, 50, 1], borne = (x, a, b) => Math.min(b, Math.max(a, x));
function montrerCadre() {
  const r = borne(formats[emplacement] || 4/3, .4, 3.2), c = $("cadreur"), im = $("cadrePhoto"), a = src(emplacement);
  c.style.aspectRatio = r; c.style.width = `min(100%, ${(40*r).toFixed(1)}dvh)`;
  if (im.getAttribute("src") !== a) im.src = a;
  im.style.cssText = cadrage(d, emplacement); $("zoom").value = cad()[2] || 1; $("entiere").setAttribute("aria-pressed", cad()[2] === 0);
}
// Dépassement de la photo hors du cadre, en pixels, pour un zoom donné.
function marge(z) { const c = $("cadreur"), im = $("cadrePhoto"), W = c.clientWidth, H = c.clientHeight, s = Math.max(W/im.naturalWidth, H/im.naturalHeight) * (z || 1); return {W, H, x:im.naturalWidth*s - W, y:im.naturalHeight*s - H}; }
function cadrer2(x, y, z) { d.cad[emplacement] = [Math.round(borne(x,0,100)*10)/10, Math.round(borne(y,0,100)*10)/10, z && Math.round(borne(z,1,4)*100)/100]; montrerCadre(); clearTimeout(cadrer2.m); cadrer2.m = setTimeout(emplacements, 200); change(); }
function glisser(dx, dy) { const [x,y,z] = cad(); if (!z) return; const m = marge(z); cadrer2(m.x > 1 ? x - dx/m.x*100 : x, m.y > 1 ? y - dy/m.y*100 : y, z); }
function zoomer(z) { // le centre du cadre ne bouge pas
  const [x,y,z0] = cad(), a = marge(z0), b = marge(z = borne(z,1,4)), f = (p, m, n, T) => n > 1 ? ((p/100*m + T/2) * (n+T)/(m+T) - T/2) / n * 100 : 50;
  cadrer2(f(x, Math.max(0,a.x), b.x, a.W), f(y, Math.max(0,a.y), b.y, a.H), z);
}
$("zoom").oninput = v => { if ($("cadrePhoto").naturalWidth) zoomer(+v.target.value); };
$("entiere").onclick = () => cad()[2] === 0 ? cadrer2(50, 50, 1) : cadrer2(50, 50, 0);
const doigts = new Map(), ecart = () => { const [a,b] = [...doigts.values()]; return Math.hypot(a[0]-b[0], a[1]-b[1]); };
$("cadreur").onpointerdown = v => { doigts.set(v.pointerId, [v.clientX, v.clientY]); try { $("cadreur").setPointerCapture(v.pointerId); } catch {} };
$("cadreur").onpointermove = v => {
  const p = doigts.get(v.pointerId); if (!p || !$("cadrePhoto").naturalWidth) return;
  if (doigts.size === 2) { const e0 = ecart(); doigts.set(v.pointerId, [v.clientX, v.clientY]); if (e0 > 0) zoomer((cad()[2] || 1) * ecart() / e0); return; }
  doigts.set(v.pointerId, [v.clientX, v.clientY]); glisser(v.clientX - p[0], v.clientY - p[1]);
};
$("cadreur").onpointerup = $("cadreur").onpointercancel = v => doigts.delete(v.pointerId);
$("cadreur").onkeydown = v => { const f = {ArrowLeft:[20,0],ArrowRight:[-20,0],ArrowUp:[0,20],ArrowDown:[0,-20]}[v.key]; if (f) { v.preventDefault(); glisser(...f); } };
// Pose une photo du client : une photo verticale est visée un peu au-dessus du milieu, là où sont en général les visages.
function poser(k, p) { imports[k] = p.r; if (p.haute) d.cad[k] = [50, 35, 1]; else delete d.cad[k]; }

function banque() { const m = $("banque").value; $("photos").innerHTML = Array.from({length:METIERS[m].n},(_,i) => `<button type="button" data-n="${m}-${i+1}" aria-label="Photo ${i+1}"><img loading="lazy" src="photos/${m}-${i+1}.webp" alt=""></button>`).join(""); }
$("banque").onchange = banque;
$("photos").onclick = v => { const b = v.target.closest("[data-n]"); if (!b) return; delete imports[emplacement]; delete d.cad[emplacement]; d.ph[emplacement] = b.dataset.n; fini(); };
// Réduit la photo sur l'appareil (1400 px au plus, 165 Ko environ) ; le passage par le canevas retire aussi la position GPS.
async function reduire(f) {
  const u = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = u;
    // Safari refuse parfois decode() sur une grande photo qu'il sait pourtant afficher : on attend alors le chargement.
    try { await im.decode(); } catch { if (!im.complete) await new Promise((ok,ko) => { im.onload = ok; im.onerror = ko; }); }
    if (!im.naturalWidth) throw new Error("image illisible");
    let r = "";
    for (const [cote, q] of [[1400,.8],[1400,.65],[1200,.6],[1000,.55],[800,.5]]) {
      const z = Math.min(1, cote / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth*z)); c.height = Math.max(1, Math.round(im.naturalHeight*z));
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height); r = c.toDataURL("image/jpeg", q); c.width = c.height = 0;
      if (r.length < 220000) break;
    }
    if (!r.startsWith("data:image/jpeg")) throw new Error("image illisible");
    return {r, haute: im.naturalHeight > im.naturalWidth};
  } finally { URL.revokeObjectURL(u); }
}
$("import").onchange = async v => {
  const f = v.target.files[0], k = emplacement; if (!f) return; $("infoImport").textContent = "Préparation de la photo…";
  try { poser(k, await reduire(f)); emplacements(); change(); $("infoImport").textContent = "Photo ajoutée. Cadrez-la ci-dessus."; montrerCadre(); $("choixPhoto").scrollTop = 0; } catch { $("infoImport").textContent = "Cette image ne s'ouvre pas ici. Essayez une photo JPG ou PNG."; }
};
// Plusieurs photos d'un coup : elles remplissent les emplacements encore sans photo du client, la grande photo d'abord.
document.querySelectorAll("[data-importer]").forEach(b => b.onclick = () => { $("multi").value = ""; $("multi").click(); });
$("multi").onchange = async v => {
  const F = [...v.target.files].filter(f => !f.type || f.type.startsWith("image/")); if (!F.length) return;
  const B = document.querySelectorAll("[data-importer]"); B.forEach(b => { b.disabled = true; b.textContent = "Préparation…"; });
  const P = []; let rate = 0;
  for (const f of F.slice(0, 12)) try { P.push(await reduire(f)); } catch { rate++; }
  const libres = () => utiles().filter(k => !imports[k]);
  if (P.length > libres().length && !d.gal) { d.gal = true; $("f-gal").checked = true; }
  const L = libres(), n = Math.min(L.length, P.length); for (let i = 0; i < n; i++) poser(L[i], P[i]);
  B.forEach(b => { b.disabled = false; b.textContent = "Importer mes photos"; });
  if (n) { emplacements(); dessiner(L[0] === "h"); garder(); compter("importer"); }
  if (n === 1) { ouvrirPhotos(L[0]); $("infoImport").textContent = "Photo ajoutée. Cadrez-la ci-dessus."; return; }
  const trop = F.length - rate - n;
  dire([n ? `${n} photo${n>1?"s ajoutées":" ajoutée"}. Touchez une photo pour la cadrer ou la changer.` : "", rate ? `${rate} image${rate>1?"s ne s'ouvrent":" ne s'ouvre"} pas ici : essayez en JPG ou PNG.` : "", trop > 0 ? `${trop} photo${trop>1?"s n'ont":" n'a"} pas trouvé de place : touchez une photo pour la remplacer.` : ""].filter(Boolean).join(" "));
};
function fini() { $("choixPhoto").close(); emplacements(); change(); }
document.querySelectorAll("[data-ferme]").forEach(b => b.onclick = () => b.closest("dialog").close());

// ---------- télécharger ----------
const enData = async u => { if (u.startsWith("data:")) return u; const r = await fetch(u); if (!r.ok) throw new Error(r.status); const b = await r.blob(); return new Promise((ok,ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = ko; f.readAsDataURL(b); }); };
async function fichier() {
  const cles = new Set(); rendre(d, k => (cles.add(k), "")); const u = {}; await Promise.all([...cles].map(async k => u[k] = await enData(src(k))));
  const r = rendre(d, k => u[k]);
  return `<!DOCTYPE html>\n<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${e(d.nom)} · maquette</title><style>${r.css}</style></head><body>${r.corps}<p style="margin:0;padding:12px 24px;background:#fff;color:#14161a;font:14px/1.5 sans-serif;text-align:center">Maquette gratuite créée avec Brevia. Mise en ligne en 48 h : <a href="https://brevia-dev.pages.dev/#prix">brevia-dev.pages.dev</a></p></body></html>`;
}
function dire(t) { $("info").textContent = t; $("info").classList.add("on"); clearTimeout(dire.m); dire.m = setTimeout(() => $("info").classList.remove("on"), 3500); }
async function telecharger(v) {
  const b = v.currentTarget; b.disabled = true;
  try {
    const u = URL.createObjectURL(new Blob([await fichier()], {type:"text/html"})), a = document.createElement("a");
    a.href = u; a.download = "maquette-" + (d.nom.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "site") + ".html";
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); dire("Maquette téléchargée. Ouvrez le fichier avec votre navigateur."); compter("telecharger");
  } catch { dire("Le téléchargement n'a pas marché. Vérifiez votre connexion et réessayez."); } finally { b.disabled = false; }
}
["telecharger","telecharger2","telecharger3"].forEach(i => $(i).onclick = telecharger);
const compter = x => { try { window.goatcounter?.count?.({path:"creer-mon-site/"+x, title:x, event:true}); } catch {} };

// ---------- envoyer ----------
// Photos importées : chiffrées ici, puis déposées. Le dépôt ne reçoit jamais la clé, qui part avec la demande.
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function deposer(cles) {
  const cle = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey("raw", cle, "AES-GCM", false, ["encrypt"]);
  const c = await crypto.subtle.encrypt({name:"AES-GCM", iv}, k, new TextEncoder().encode(JSON.stringify(Object.fromEntries(cles.map(x => [x, imports[x]])))));
  const arret = new AbortController(), t = setTimeout(() => arret.abort(), 90000);
  try {
    const r = await fetch(DEPOT + "/depot", {method:"POST", headers:{"Content-Type":"application/octet-stream"}, body:new Blob([iv, c]), signal:arret.signal});
    const {id} = r.ok ? await r.json() : {}; if (!/^[\w-]{24}$/.test(id || "")) throw new Error(r.status);
    return `${DEPOT}/p/${id}#${b64(cle)}`;
  } finally { clearTimeout(t); }
}
const lien = () => location.origin + location.pathname + "#m=" + encoder();
const propre = s => String(s||"").replace(/\s+/g," ").trim();
$("ouvrirEnvoi").onclick = () => { $("formEnvoi").hidden = false; $("merci").hidden = true; $("erreur").textContent = ""; $("noteImport").hidden = !utiles().some(k => imports[k]); if (!$("e-mail").value) $("e-mail").value = d.mail; $("envoi").showModal(); };
$("copier").onclick = async () => { try { await navigator.clipboard.writeText(lien()); dire("Lien copié." + (Object.keys(imports).length ? " Vos photos importées n'y sont pas." : "")); } catch { dire("Copie impossible sur ce navigateur."); } };
$("formEnvoi").onsubmit = async v => {
  v.preventDefault(); const m = $("e-mail").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { $("erreur").textContent = "Indiquez une adresse email valide pour recevoir notre réponse."; $("e-mail").focus(); return; }
  const base = depart(d.m);
  if (d.nom === base.nom && d.ville === base.ville) { $("erreur").textContent = "Mettez d'abord le nom de votre commerce et votre ville dans l'onglet Infos."; return; }
  if ($("e-piege").value) return;
  const cles = utiles().filter(k => imports[k]), n = cles.length, b = $("envoyer"); let photos = ""; b.disabled = true; $("erreur").textContent = "";
  if (n) { b.textContent = "Envoi de vos photos…"; try { photos = await deposer(cles); } catch {} b.textContent = "Envoyer ma maquette"; }
  // Une seule ligne par information : HQ lit les champs Formspree ligne par ligne.
  const besoin = [`Site vitrine pour ${propre(d.nom)}, ${propre(d.metier)}, ${propre(d.ville)}`, `[MAQUETTE SITE] ${METIERS[d.m].l}, style ${STYLES[d.t][0]}`, `Adresse : ${propre(d.adresse === base.adresse ? "" : d.adresse) || "non indiquée"}, ${propre(d.ville)}`, `Téléphone : ${propre(d.tel === base.tel ? "" : d.tel) || "non indiqué"}`,
    `Photos importées par le client : ${!n ? "aucune" : photos ? `aucune à joindre, ${n} déjà reçue${n>1?"s":""}` : n+" (à recevoir en réponse à notre email)"}`, ...(photos ? [`Photos : ${photos}`] : []), `Message : ${propre($("e-msg").value) || "aucun"}`, `Maquette : ${lien()}`].join("\n");
  try {
    const r = await fetch(FORM, {method:"POST", headers:{"Accept":"application/json","Content-Type":"application/json"}, body:JSON.stringify({email:m, besoin, langue:"fr", _subject:"Brevia : nouvelle demande (maquette)"})});
    if (!r.ok) throw new Error(r.status);
    $("formEnvoi").hidden = true; $("merci").hidden = false; $("noteImport2").hidden = !n || !!photos; compter("envoyer");
  } catch { $("erreur").textContent = "L'envoi n'a pas marché. Réessayez, ou téléchargez votre maquette et envoyez-la à brevia.dev@gmail.com."; } finally { b.disabled = false; }
};

// ---------- ouverture ----------
// #m=…  maquette partagée ou préremplie ; ?metier=plombier&ville=Tours[&style=direct] depuis les pages du site.
function demarrer() {
  const h = /^#m=([\w-]+)$/.exec(location.hash), q = new URLSearchParams(location.search), m = q.get("metier"), vi = (q.get("ville")||"").slice(0,60);
  const recu = h && decoder(h[1]);
  if (recu) { d = recu; imports = {}; history.replaceState(null, "", location.pathname); ouvrir(); return; }
  if (h) dire("Ce lien de maquette est incomplet. Choisissez un modèle pour commencer.");
  if (!m && !h) try { const o = JSON.parse(localStorage.getItem(CLE)); if (o?.d) { d = verifier(o.d); for (const [k,x] of Object.entries(o.imports||{})) if (/^(h|a|s[0-5]|g[0-2])$/.test(k) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x)) imports[k] = x; } } catch {}
  if (m && Object.hasOwn(METIERS, m)) { $("filtre").value = m; d = depart(m); if (vi) d.ville = vi; if (q.get("activite")) d.metier = q.get("activite").slice(0,60); if (Object.hasOwn(STYLES, q.get("style")||"")) { d.t = q.get("style"); ouvrir(); return; } }
  else if (d) { ouvrir(); return; }
  grille();
}
addEventListener("hashchange", () => { if (location.hash.startsWith("#m=")) demarrer(); });
demarrer();
