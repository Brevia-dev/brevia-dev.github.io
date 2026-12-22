// Analyse gratuite d'un site (Cloudflare Pages Function, sans HQ, sans IA, sans rien enregistrer).
// Mêmes règles que SiteAudit.java dans HQ. L'adresse vient d'un inconnu : http(s), ports 80/443, noms publics
// seulement, vérifiés à chaque redirection ; on ne renvoie jamais le contenu de la page, seulement les constats.
const MAX = 1_500_000;
const PAS_UN_SITE = /(facebook|instagram|fb\.me|tiktok|linkedin|twitter|(^|\.)x\.com|youtube|google\.|goo\.gl|g\.page|maps\.app|pagesjaunes|tripadvisor|planity|treatwell|doctolib|ubereats|deliveroo|just-eat|wa\.me|whatsapp)/i;

export function adresse(brut) {
  let s = String(brut || "").trim(); if (!s || s.length > 300) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
  let u; try { u = new URL(s); } catch { return null; }
  return permise(u) ? u : null;
}
export function permise(u) {
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  return (u.protocol === "https:" || u.protocol === "http:") && !u.port && !u.username && !u.password
    && /^([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/.test(h) && !/(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|onion|arpa|nip\.io|sslip\.io|localtest\.me)$/.test(h);
}
async function lire(u) {
  const t0 = Date.now();
  for (let i = 0; i < 5; i++) {
    const r = await fetch(u.href, {redirect: "manual", signal: AbortSignal.timeout(10000), headers: {"User-Agent": "Mozilla/5.0 (compatible; BreviaSiteCheck/1.0)", "Accept-Language": "fr-FR,fr;q=0.9", "Accept": "text/html"}});
    if (r.status >= 300 && r.status < 400) {
      const l = r.headers.get("location"); if (!l) return null;
      try { u = new URL(l, u); } catch { return null; }
      if (u.port === "80" || u.port === "443") u.port = ""; if (!permise(u)) return null; continue;
    }
    if (r.status === 401 || r.status === 403 || r.status === 429 || r.status === 503) return {bloque: true};
    if (r.status !== 200 || !r.body) return null;
    const lecteur = r.body.getReader(), morceaux = []; let n = 0;
    while (n < MAX) { const {done, value} = await lecteur.read(); if (done) break; morceaux.push(value); n += value.length; }
    lecteur.cancel().catch(() => {});
    const b = new Uint8Array(n); let p = 0; for (const m of morceaux) { b.set(m, p); p += m.length; }
    return {url: u.href, html: new TextDecoder().decode(b), secondes: (Date.now() - t0) / 1000};
  }
  return null;
}
// Page remplie par JavaScript (React, Vue, constructeurs IA) ou presque sans texte : on ne donne aucun avis, comme SiteAudit.java.
const visible = h => h.replace(/<(script|style|noscript|template)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export function jugeable(html) {
  const h = html.toLowerCase(), n = visible(h.replace(/<head[\s>][\s\S]*?<\/head>/g, " ")).length;
  const coquille = /id=["']?(root|app|__next|__nuxt|svelte)["'\s>]|type=["']?module/.test(h);
  return n >= (coquille ? 300 : 200);
}
export function constats(url, html, secondes, annee) {
  const h = html.toLowerCase(), texte = h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const bien = [], important = [], details = [], lisible = texte.length >= 200;
  /name=["']?viewport/.test(h) ? bien.push("Il s'adapte aux téléphones.") : important.push("Il ne s'adapte pas aux téléphones, alors que beaucoup de clients vous cherchent depuis leur mobile.");
  url.startsWith("https://") ? bien.push("Il est sécurisé (https).") : important.push("Il n'est pas sécurisé (pas de https) : les navigateurs l'affichent « Non sécurisé », ce qui inquiète les visiteurs.");
  if (/href=["']?tel:/.test(h)) bien.push("On peut vous appeler en un clic."); else if (lisible) important.push("Il n'y a pas de bouton pour vous appeler en un clic depuis un téléphone.");
  if (/horaires|lundi|mardi|ouvert du|lun\.?\s*[-–]|opening hours/.test(texte)) bien.push("Vos horaires sont indiqués."); else if (lisible) important.push("Vos horaires d'ouverture ne sont pas visibles sur la page d'accueil.");
  if (/google\.[a-z.]+\/maps|maps\.google|maps\.app\.goo|openstreetmap|maps\.apple|itin[ée]raire/.test(h)) bien.push("On trouve facilement comment venir."); else if (lisible) important.push("Il n'y a ni plan ni bouton « Itinéraire » pour venir chez vous.");
  if (secondes > 4) important.push(`Il a mis environ ${Math.round(secondes)} secondes à répondre : au-delà de 3 secondes, beaucoup de visiteurs repartent.`);
  let an = 0; for (const m of h.matchAll(/(?:©|&copy;|copyright)\s*(?:\d{4}\s*[-–]\s*)?(20\d{2})/g)) an = Math.max(an, +m[1]);
  if (an && an <= annee - 3) important.push(`La date en bas de page est restée à ${an} : le site paraît abandonné.`);
  const titre = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || "").trim();
  if (titre.length < 10) details.push("Le titre de la page, celui que Google affiche, est vide ou trop court.");
  if (!/<meta[^>]+name=["']?description/.test(h)) details.push("Il manque la petite description que Google affiche sous votre nom.");
  if (lisible && !/avis|t[ée]moignage|trustpilot|[★⭐]|\d[.,]\d\s*\/\s*5/.test(texte)) details.push("Aucun avis client n'est mis en avant.");
  if (!h.includes("application/ld+json")) details.push("Google ne reçoit pas vos infos pratiques (adresse, horaires, téléphone) dans le format qu'il lit directement.");
  if (/<form|mailto:/.test(h)) bien.push("On peut vous écrire directement.");
  return {bien, important, details, lisible};
}
const json = (o, status = 200) => new Response(JSON.stringify(o), {status, headers: {"content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex"}});
export async function onRequestPost({request}) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({erreur: "Demande refusée."}, 403);
  let o; try { const t = await request.text(); if (t.length > 1000) throw 0; o = JSON.parse(t); } catch { return json({erreur: "Demande illisible."}, 400); }
  const u = adresse(o?.site);
  if (!u) return json({erreur: "Cette adresse ne ressemble pas à un site. Exemple : www.votre-commerce.fr"}, 400);
  if (PAS_UN_SITE.test(u.hostname)) return json({pasUnSite: true});
  if (u.hostname === new URL(request.url).hostname) return json({erreur: "C'est notre propre site ! Indiquez celui de votre commerce."}, 400);
  let p = null; try { p = await lire(u); if (!p && u.protocol === "https:") { u.protocol = "http:"; p = await lire(u); } } catch { try { if (u.protocol === "https:") { u.protocol = "http:"; p = await lire(u); } } catch {} }
  if (p?.bloque) return json({bloque: true, hote: u.hostname});
  if (!p) return json({injoignable: true, hote: u.hostname});
  if (!jugeable(p.html)) return json({illisible: true, hote: new URL(p.url).hostname});
  return json({hote: new URL(p.url).hostname, ...constats(p.url, p.html, p.secondes, new Date().getFullYear())});
}
