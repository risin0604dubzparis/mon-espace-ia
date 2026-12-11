/* =========================================================
   LE ROBOT DU SITE
   Ce programme va chercher :
     1) les derniers articles IA de chaque source  -> data/actus.js
     2) les derniers épisodes de podcasts            -> data/podcasts.js
     3) les nouveaux cours de Claude Academy        -> data/nouveautes.js
   Il tourne tout seul sur GitHub plusieurs fois par jour.
   Pour le lancer à la main : node scripts/actualiser.mjs

   👉 Pour AJOUTER ou RETIRER une source, modifie la liste SOURCES
      juste en dessous.
   ========================================================= */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";

// ---------------------------------------------------------
// 1. LES SOURCES D'ACTUALITÉ
//    zone : "France" ou "International"
//    filtreIA : true = on ne garde que les articles qui parlent d'IA
//               (utile pour les sites qui parlent aussi d'autre chose)
// ---------------------------------------------------------
const SOURCES = [
  { nom: "Anthropic",         zone: "International", type: "anthropic", url: "https://www.anthropic.com/news" },
  { nom: "OpenAI",            zone: "International", url: "https://openai.com/news/rss.xml" },
  { nom: "Google DeepMind",   zone: "International", url: "https://deepmind.google/blog/rss.xml" },
  { nom: "Google (IA & Gemini)", zone: "International", url: "https://blog.google/technology/ai/rss/" },
  { nom: "The Verge",         zone: "International", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
  { nom: "TechCrunch",        zone: "International", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { nom: "Journal du Net",    zone: "France", url: "https://www.journaldunet.com/intelligence-artificielle/rss/" },
  { nom: "ActuIA",            zone: "France", url: "https://www.actuia.com/feed/" },
  { nom: "Le Monde Informatique", zone: "France", url: "https://www.lemondeinformatique.fr/flux-rss/thematique/intelligence-artificielle/rss.xml" },
  { nom: "BFM Tech",          zone: "France", url: "https://www.bfmtv.com/rss/tech/intelligence-artificielle/" },
  { nom: "Maddyness",         zone: "France", url: "https://www.maddyness.com/feed/", filtreIA: true },
  { nom: "FrenchWeb",         zone: "France", url: "https://www.frenchweb.fr/feed", filtreIA: true },
  { nom: "Siècle Digital",    zone: "France", url: "https://siecledigital.fr/feed/", filtreIA: true },
];

const ARTICLES_PAR_SOURCE = 12;          // nombre max d'articles gardés par source
const DATE_MINIMUM = new Date("2025-01-01"); // on ignore tout ce qui est plus ancien

// ---------------------------------------------------------
// 1 bis. LES PODCASTS
//    categorie : le thème affiché sur la page Podcasts
//    filtreIA : true = on ne garde que les épisodes qui parlent d'IA
// ---------------------------------------------------------
const PODCASTS = [
  // avis : nombre d'avis sur Apple Podcasts (relevé en décembre 2026).
  // Le robot classe les podcasts du plus populaire au moins populaire grâce à ce chiffre.
  // --- Entrepreneuriat ---
  { nom: "How I Built This",          zone: "International", categorie: "Entrepreneuriat", avis: 29748, url: "https://feeds.megaphone.fm/VMP2035168248" },
  { nom: "Masters of Scale",          zone: "International", categorie: "Entrepreneuriat", avis: 3959,  url: "https://rss.art19.com/masters-of-scale" },
  { nom: "Génération Do It Yourself", zone: "France",        categorie: "Entrepreneuriat", avis: 297,   url: "https://feeds.audiomeans.fr/feed/b4a5ee3a-9230-4f9f-988d-2ae156a2d5a9.xml" },
  // --- Tech & business ---
  { nom: "Pivot",                     zone: "International", categorie: "Tech & business", avis: 9145,  url: "https://feeds.megaphone.fm/pivot" },
  { nom: "Acquired",                  zone: "International", categorie: "Tech & business", avis: 5697,  url: "https://feeds.transistor.fm/acquired" },
  { nom: "Decoder",                   zone: "International", categorie: "Tech & business", avis: 3175,  url: "https://feeds.megaphone.fm/recodedecode" },
  { nom: "Big Technology Podcast",    zone: "International", categorie: "Tech & business", avis: 638,   url: "https://feeds.megaphone.fm/LI3617121267" },
  { nom: "Silicon Carne",             zone: "France",        categorie: "Tech & business", avis: 505,   url: "https://feed.ausha.co/vVW80F6lQwAm" },
  { nom: "La Story (Les Echos)",      zone: "France",        categorie: "Tech & business", avis: 372,   url: "https://feeds.acast.com/public/shows/07b210dd-7af5-5b41-b04d-e4eb2a19e708" },
  { nom: "Le RDV Tech",               zone: "France",        categorie: "Tech & business", avis: 171,   url: "https://feeds.acast.com/public/shows/le-rdv-tech" },
  // --- Tech & société ---
  { nom: "Hard Fork",                 zone: "International", categorie: "Tech & société",  avis: 5598,  url: "https://feeds.simplecast.com/6HKOhNgS" },
  { nom: "Sismique",                  zone: "France",        categorie: "Tech & société",  avis: 933,   url: "https://feeds.acast.com/public/shows/9851446c-d9b9-47a2-99a9-26d0a4968cc3" },
  // --- IA & business ---
  { nom: "The AI Daily Brief",        zone: "International", categorie: "IA & business",   avis: 929,   url: "https://anchor.fm/s/f7cac464/podcast/rss" },
  { nom: "Exponential View",          zone: "International", categorie: "IA & business",   avis: 608,   url: "https://feeds.simplecast.com/e_GRxR9a" },
  { nom: "Google DeepMind: The Podcast", zone: "International", categorie: "IA & business", avis: 197,  url: "https://feeds.simplecast.com/JT6pbPkg" },
  { nom: "Comptoir IA",               zone: "France",        categorie: "IA & business",   avis: 130,   url: "https://feeds.acast.com/public/shows/64d7fb0db4d0da0010a2f09d" },
  // --- Travail & emploi ---
  { nom: "IA encore du taf ?!",       zone: "France",        categorie: "Travail & emploi", avis: 13,   url: "https://feeds.acast.com/public/shows/687be06d0de40e9a7ca282f0" },
  // --- Musique & IA (seulement les épisodes qui parlent d'IA) ---
  { nom: "Music Business Worldwide",  zone: "International", categorie: "Musique & IA",    avis: 28,    url: "https://media.rss.com/music-business-worldwide/feed.xml", filtreIA: true },
  { nom: "Music Ally Focus",          zone: "International", categorie: "Musique & IA",    avis: 2,     url: "https://anchor.fm/s/1d01f35c/podcast/rss", filtreIA: true },
];

const EPISODES_PAR_PODCAST = 5;   // nombre max d'épisodes gardés par podcast

// Mots qui indiquent qu'un article parle d'IA (pour les sources généralistes)
const MOTS_IA = /\b(IA|AI|intelligence artificielle|artificial intelligence|LLM|ChatGPT|Claude|Gemini|Anthropic|OpenAI|Mistral|DeepMind|agent|agents|IA générative|genAI|machine learning|Copilot|Perplexity)\b/i;

// ---------------------------------------------------------
// 2. LA VEILLE DES COURS (Claude Academy)
//    On ne garde que les cours dont l'adresse contient un de ces mots.
// ---------------------------------------------------------
const MOTS_FORMATION = /(business|marketing|small|creative|social|chrome|content|brand|fluency|getting-started|cowork|claude-101|skills|plugin|projects|artifacts|connectors|design|presentation|powerpoint|word|excel|sales|trust|discernment|delegat)/i;
const MOTS_EXCLUS = /(code|api|sdk|mcp|bedrock|vertex|enterprise|admin|financial|finance|legal|life-sciences|clinical|fhir|bioinformatics|rna|nextflow|allotrope|evals|subagent|developer|k-12|pk-12|educator|teacher|higher-education|nonprofit|security|scientist|sdlc|tag|stream|tokens|embeddings|harness|remote|daloopa|egnyte|databricks|aiera|chronograph|spend|rollout|accounting|headcount|hr|prior-auth|scvi|instrument|student|teaching|builder|education|troubleshooting|configuration|multi-file|design-system|prototype)/i;

// =========================================================
// À partir d'ici, c'est la "mécanique". Pas besoin d'y toucher.
// =========================================================

const NAVIGATEUR = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

async function telecharger(url) {
  const reponse = await fetch(url, {
    headers: { "User-Agent": NAVIGATEUR, "Accept": "application/rss+xml, application/xml, text/xml, text/html, */*" },
    signal: AbortSignal.timeout(30000),
  });
  if (!reponse.ok) throw new Error("code " + reponse.status);
  return await reponse.text();
}

const ENTITES = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", rsquo: "’", lsquo: "‘",
  rdquo: "”", ldquo: "“", laquo: "«", raquo: "»", ndash: "–", mdash: "—", euro: "€", deg: "°",
  eacute: "é", egrave: "è", ecirc: "ê", euml: "ë", agrave: "à", acirc: "â", auml: "ä", ccedil: "ç",
  icirc: "î", iuml: "ï", ocirc: "ô", ouml: "ö", ugrave: "ù", ucirc: "û", uuml: "ü", oelig: "œ",
  Eacute: "É", Egrave: "È", Ecirc: "Ê", Agrave: "À", Ccedil: "Ç", Ocirc: "Ô", OElig: "Œ",
};

function decoder(texte) {
  return texte
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, nom) => (nom in ENTITES ? ENTITES[nom] : m));
}

function nettoyer(texte) {
  if (!texte) return "";
  let t = texte.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  t = decoder(t);                         // une 1re fois (le HTML est parfois encodé)
  t = t.replace(/<[^>]+>/g, " ");         // enlever les balises HTML
  t = decoder(t);
  return t.replace(/\s+/g, " ").trim();
}

function resumeCourt(texte, max = 220) {
  const t = nettoyer(texte);
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

function champ(bloc, ...noms) {
  for (const nom of noms) {
    const m = bloc.match(new RegExp("<" + nom + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + nom + ">", "i"));
    if (m && m[1].trim()) return m[1];
  }
  return "";
}

// Lire un flux RSS ou Atom
function lireFlux(xml) {
  const blocs = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocs.map((bloc) => {
    let lien = nettoyer(champ(bloc, "link"));
    if (!lien) {
      const atom = bloc.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/i) || bloc.match(/<link[^>]*href=["']([^"']+)/i);
      if (atom) lien = decoder(atom[1]);
    }
    if (!lien) lien = nettoyer(champ(bloc, "guid", "id"));
    return {
      titre: nettoyer(champ(bloc, "title")),
      lien,
      date: new Date(nettoyer(champ(bloc, "pubDate", "published", "updated", "dc:date"))),
      resume: resumeCourt(champ(bloc, "description", "summary", "content:encoded", "content")),
    };
  });
}

// Lire la page d'actualités d'Anthropic (qui n'a pas de flux RSS)
function lireAnthropic(html) {
  const articles = [];
  const vus = new Set();
  const regexDate = /<time[^>]*>([^<]+)<\/time>/g;
  let m;
  while ((m = regexDate.exec(html))) {
    const suite = html.slice(m.index, m.index + 4000);
    const t = suite.match(/<a[^>]*href="(\/[^"]+)"[^>]*>\s*<h\d[^>]*>([\s\S]*?)<\/h\d>(?:\s*<p[^>]*>([\s\S]*?)<\/p>)?/);
    if (!t || vus.has(t[1])) continue;
    vus.add(t[1]);
    articles.push({
      titre: nettoyer(t[2]),
      lien: "https://www.anthropic.com" + t[1],
      date: new Date(nettoyer(m[1]) + " 12:00 UTC"), // midi UTC : évite un décalage d'un jour
      resume: resumeCourt(t[3] || ""),
    });
  }
  return articles;
}

async function recupererActus() {
  const tous = [];
  const bilan = [];
  for (const source of SOURCES) {
    try {
      const contenu = await telecharger(source.url);
      let articles = source.type === "anthropic" ? lireAnthropic(contenu) : lireFlux(contenu);
      articles = articles.filter((a) => a.titre && a.lien && !isNaN(a.date) && a.date >= DATE_MINIMUM && a.date <= new Date(Date.now() + 86400000));
      if (source.filtreIA) articles = articles.filter((a) => MOTS_IA.test(a.titre + " " + a.resume));
      articles.sort((a, b) => b.date - a.date);
      articles = articles.slice(0, ARTICLES_PAR_SOURCE);
      articles.forEach((a) => tous.push({ ...a, date: a.date.toISOString(), source: source.nom, zone: source.zone }));
      bilan.push("✅ " + source.nom + " : " + articles.length + " articles");
    } catch (erreur) {
      bilan.push("⚠️  " + source.nom + " : échec (" + erreur.message + ")");
    }
  }
  tous.sort((a, b) => new Date(b.date) - new Date(a.date));
  return { tous, bilan };
}

// ---------------------------------------------------------
// Podcasts
// ---------------------------------------------------------
function dureeLisible(brut) {
  const t = nettoyer(brut);
  if (!t) return "";
  let secondes;
  if (t.includes(":")) {
    secondes = t.split(":").map(Number).reduce((total, n) => total * 60 + n, 0);
  } else {
    secondes = Number(t);
  }
  if (!secondes || isNaN(secondes)) return "";
  const minutes = Math.round(secondes / 60);
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + " h " + String(minutes % 60).padStart(2, "0");
}

function lirePodcast(xml) {
  const avantEpisodes = xml.split(/<item[\s>]/i)[0];
  const image =
    (avantEpisodes.match(/<itunes:image[^>]*href=["']([^"']+)/i) || [])[1] ||
    nettoyer((avantEpisodes.match(/<image>[\s\S]*?<url>([\s\S]*?)<\/url>/i) || [])[1] || "");
  const description = resumeCourt(champ(avantEpisodes, "itunes:summary", "description"), 200);
  const lienSite = nettoyer(champ(avantEpisodes, "link"));

  const blocs = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  const episodes = blocs.map((bloc) => ({
    titre: nettoyer(champ(bloc, "title")),
    lien: nettoyer(champ(bloc, "link")),
    audio: decoder((bloc.match(/<enclosure[^>]*url=["']([^"']+)/i) || [])[1] || ""),
    date: new Date(nettoyer(champ(bloc, "pubDate"))),
    duree: dureeLisible(champ(bloc, "itunes:duration")),
    resume: resumeCourt(champ(bloc, "itunes:summary", "description", "content:encoded"), 260),
  }));
  return { image: decoder(image), description, lienSite, episodes };
}

async function recupererPodcasts() {
  const podcasts = [];
  const episodes = [];
  const bilan = [];
  const parPopularite = [...PODCASTS].sort((a, b) => (b.avis || 0) - (a.avis || 0));
  for (const p of parPopularite) {
    try {
      const infos = lirePodcast(await telecharger(p.url));
      let liste = infos.episodes.filter((e) => e.titre && e.audio && !isNaN(e.date) && e.date >= DATE_MINIMUM);
      if (p.filtreIA) liste = liste.filter((e) => MOTS_IA.test(e.titre + " " + e.resume));
      liste.sort((a, b) => b.date - a.date);
      liste = liste.slice(0, EPISODES_PAR_PODCAST);
      podcasts.push({ nom: p.nom, zone: p.zone, categorie: p.categorie, avis: p.avis || 0, image: infos.image, description: infos.description, lien: infos.lienSite });
      liste.forEach((e) => episodes.push({ ...e, date: e.date.toISOString(), podcast: p.nom, zone: p.zone, categorie: p.categorie, avis: p.avis || 0, image: infos.image }));
      bilan.push("🎧 " + p.nom + " : " + liste.length + " épisodes");
    } catch (erreur) {
      bilan.push("⚠️  " + p.nom + " : échec (" + erreur.message + ")");
    }
  }
  episodes.sort((a, b) => new Date(b.date) - new Date(a.date));
  return { podcasts, episodes, bilan };
}

// ---------------------------------------------------------
// Veille des cours Claude Academy
// ---------------------------------------------------------
function lireAncienFichier(chemin, variable) {
  if (!existsSync(chemin)) return null;
  try {
    const texte = readFileSync(chemin, "utf8");
    return JSON.parse(texte.replace("window." + variable + " = ", "").replace(/;\s*$/, ""));
  } catch (e) {
    return null;
  }
}

async function recupererNouveautes() {
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const ancien = lireAncienFichier("data/nouveautes.js", "NOUVEAUTES");
  const dejaConnus = new Map((ancien?.elements || []).map((e) => [e.lien, e]));

  const plan = await telecharger("https://academy.claude.com/sitemap.xml");
  const liens = [...plan.matchAll(/<loc>(https:\/\/academy\.claude\.com\/(courses|tutorials)\/([a-z0-9-]+))<\/loc>/g)]
    .filter((m) => MOTS_FORMATION.test(m[3]) && !MOTS_EXCLUS.test(m[3]));

  const elements = [];
  for (const [, lien, genre] of liens) {
    if (dejaConnus.has(lien)) {
      elements.push(dejaConnus.get(lien));
      continue;
    }
    let titre = "", description = "";
    try {
      const page = await telecharger(lien);
      titre = nettoyer((page.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s*[|·–-]\s*Claude Academy\s*$/i, "");
      description = nettoyer((page.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || "");
    } catch (e) { /* on garde l'adresse seule */ }
    elements.push({
      titre: titre || lien.split("/").pop().replace(/-/g, " "),
      description,
      lien,
      type: genre === "courses" ? "Cours" : "Tutoriel",
      decouvert: aujourdhui,
    });
  }
  elements.sort((a, b) => b.decouvert.localeCompare(a.decouvert) || a.titre.localeCompare(b.titre));
  return { premiereVeille: ancien?.premiereVeille || aujourdhui, elements };
}

// ---------------------------------------------------------
// Programme principal
// ---------------------------------------------------------
mkdirSync("data", { recursive: true });
const maintenant = new Date().toISOString();

const { tous, bilan } = await recupererActus();
console.log(bilan.join("\n"));
if (tous.length > 0) {
  writeFileSync("data/actus.js", "window.ACTUS = " + JSON.stringify({ miseAJour: maintenant, articles: tous }, null, 1) + ";\n");
  console.log("→ " + tous.length + " articles enregistrés dans data/actus.js");
}

const podcasts = await recupererPodcasts();
console.log(podcasts.bilan.join("\n"));
if (podcasts.episodes.length > 0) {
  writeFileSync("data/podcasts.js", "window.PODCASTS = " + JSON.stringify({ miseAJour: maintenant, podcasts: podcasts.podcasts, episodes: podcasts.episodes }, null, 1) + ";\n");
  console.log("→ " + podcasts.episodes.length + " épisodes enregistrés dans data/podcasts.js");
}

try {
  const nouveautes = await recupererNouveautes();
  writeFileSync("data/nouveautes.js", "window.NOUVEAUTES = " + JSON.stringify({ miseAJour: maintenant, ...nouveautes }, null, 1) + ";\n");
  console.log("→ " + nouveautes.elements.length + " ressources Claude Academy dans data/nouveautes.js");
} catch (erreur) {
  console.log("⚠️  Veille Claude Academy : échec (" + erreur.message + ")");
}
