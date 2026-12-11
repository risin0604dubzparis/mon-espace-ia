/* =========================================================
   LE "MOTEUR" DE LA PAGE ACTUS
   Il lit les articles récupérés par le robot (data/actus.js) et affiche :
     - l'encart "En bref" (le résumé de la journée),
     - l'encart "Mes favoris",
     - la liste des articles, avec filtres et recherche.
   ========================================================= */

const ARTICLES_PAR_PAGE = 30;
const UNE_JOURNEE = 24 * 3600 * 1000;

// Les grands sujets suivis dans l'encart "En bref".
// 👉 Tu peux en ajouter : un nom, puis les mots qui le reconnaissent.
const SUJETS = [
  { nom: "Claude / Anthropic", mots: /\b(claude|anthropic)\b/i },
  { nom: "OpenAI / ChatGPT",   mots: /\b(openai|chatgpt|gpt-?\d|sora)\b/i },
  { nom: "Google / Gemini",    mots: /\b(gemini|google|deepmind)\b/i },
  { nom: "Mistral",            mots: /\bmistral\b/i },
  { nom: "Meta",               mots: /\b(meta|llama)\b/i },
  { nom: "Microsoft",          mots: /\b(microsoft|copilot)\b/i },
  { nom: "Nvidia",             mots: /\bnvidia\b/i },
  { nom: "Agents IA",          mots: /\b(agents?|agentique|agentic)\b/i },
  { nom: "Argent & levées de fonds", mots: /\b(lève|levée|lever|raises?|raised|funding|valuation|valorisation|IPO|bourse|milliards?|billion)\b/i },
  { nom: "Emploi & travail",   mots: /\b(emplois?|jobs?|travail|salariés|workers?|workforce|licenciements?|layoffs?|recrut\w*|hiring)\b/i },
  { nom: "Réglementation",     mots: /\b(AI Act|régulation|réglementation|regulat\w*|loi|law|CNIL|Commission européenne|Bruxelles)\b/i },
  { nom: "Musique & culture",  mots: /\b(musique|music|k-?pop|artistes?|artists?|cinéma|film|DJ|chanson|song)\b/i },
  { nom: "Réseaux sociaux",    mots: /\b(instagram|tiktok|linkedin|youtube|réseaux sociaux|social media|influenceu\w*)\b/i },
];

const donnees = window.ACTUS || { articles: [] };
const articles = donnees.articles;

// Ce que tu as choisi dans les filtres
const choix = { zone: "Toutes", source: "Toutes", sujet: "", recherche: "", nbAffiches: ARTICLES_PAR_PAGE };

// Les articles publiés depuis ta dernière visite auront un badge "Nouveau"
const derniereVisite = localStorage.getItem("actus-derniere-visite");
localStorage.setItem("actus-derniere-visite", new Date().toISOString());

// --- Outils ---
function proteger(texte) {
  const div = document.createElement("div");
  div.textContent = texte || "";
  return div.innerHTML;
}

function dateLisible(iso) {
  const date = new Date(iso);
  const heures = (Date.now() - date) / 3600000;
  if (heures < 1) return "il y a moins d'une heure";
  if (heures < 24) return "il y a " + Math.floor(heures) + " h";
  if (heures < 48) return "hier";
  if (heures < 24 * 7) return "il y a " + Math.floor(heures / 24) + " jours";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function texteDe(a) {
  return a.titre + " " + (a.resume || "");
}

// =========================================================
// ⭐ LES FAVORIS (gardés dans ton navigateur)
// =========================================================
function lireFavoris() {
  try {
    return JSON.parse(localStorage.getItem("actus-favoris")) || [];
  } catch (e) {
    return [];
  }
}
function estFavori(lien) {
  return lireFavoris().some(function (f) { return f.lien === lien; });
}
function basculerFavori(lien) {
  let favoris = lireFavoris();
  if (favoris.some(function (f) { return f.lien === lien; })) {
    favoris = favoris.filter(function (f) { return f.lien !== lien; });
  } else {
    const article = articles.find(function (a) { return a.lien === lien; });
    if (article) favoris.unshift(article); // on garde une copie : il restera même s'il sort du fil
  }
  localStorage.setItem("actus-favoris", JSON.stringify(favoris));
}

function afficherFavoris() {
  const favoris = lireFavoris();
  const zone = document.getElementById("favoris");

  if (favoris.length === 0) {
    zone.innerHTML = '<p class="favoris-vide">⭐ Astuce : clique sur l\'étoile ☆ d\'un article pour le garder dans tes favoris.</p>';
    return;
  }

  zone.innerHTML =
    '<div class="carte">' +
      '<div class="theme-entete"><h2>⭐ Mes favoris</h2><span class="theme-compteur">' + favoris.length + '</span></div>' +
      '<ul class="liste-compacte">' +
        favoris.map(function (a) {
          return '<li>' +
            '<a href="' + proteger(a.lien) + '" target="_blank" rel="noopener">' + proteger(a.titre) + '</a>' +
            '<span class="compacte-infos">' + proteger(a.source) + ' · ' + dateLisible(a.date) + '</span>' +
            '<button class="retirer-favori" data-favori="' + proteger(a.lien) + '" title="Retirer des favoris">✕</button>' +
          '</li>';
        }).join("") +
      '</ul>' +
    '</div>';
}

// =========================================================
// ⚡ EN BREF : la journée en un coup d'œil
// =========================================================
function afficherEnBref() {
  const zone = document.getElementById("en-bref");
  if (articles.length === 0) {
    zone.style.display = "none";
    return;
  }

  // On prend les 24 heures avant la dernière visite du robot
  const reference = donnees.miseAJour ? new Date(donnees.miseAJour) : new Date();
  const duJour = articles.filter(function (a) { return reference - new Date(a.date) < UNE_JOURNEE; });
  const nbFrance = duJour.filter(function (a) { return a.zone === "France"; }).length;

  // Les sujets dont on parle le plus
  const sujets = SUJETS
    .map(function (s) { return { nom: s.nom, nb: duJour.filter(function (a) { return s.mots.test(texteDe(a)); }).length }; })
    .filter(function (s) { return s.nb > 0; })
    .sort(function (a, b) { return b.nb - a.nb; })
    .slice(0, 7);

  // Les titres à retenir : le plus récent de chaque source
  const parSource = {};
  duJour.forEach(function (a) { if (!parSource[a.source]) parSource[a.source] = a; });
  const titres = Object.values(parSource)
    .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })
    .slice(0, 6);

  const jour = reference.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  let html =
    '<div class="theme-entete"><h2>⚡ En bref</h2><span class="en-bref-jour">' + jour + '</span></div>' +
    '<p class="en-bref-chiffres"><strong>' + duJour.length + ' articles</strong> en 24 h · ' +
      '🇫🇷 ' + nbFrance + ' en France · 🌍 ' + (duJour.length - nbFrance) + ' à l\'international</p>';

  if (sujets.length > 0) {
    html += '<p class="en-bref-label">On parle surtout de :</p><div class="filtres-ligne">' +
      sujets.map(function (s) {
        return '<button class="pastille pastille-sujet' + (choix.sujet === s.nom ? ' active' : '') + '" data-sujet="' + proteger(s.nom) + '">' +
          proteger(s.nom) + ' <span class="nb">' + s.nb + '</span></button>';
      }).join("") +
      '</div>';
  }

  if (titres.length > 0) {
    html += '<p class="en-bref-label">Les titres à retenir :</p><ul class="liste-compacte">' +
      titres.map(function (a) {
        return '<li><span class="compacte-source">' + proteger(a.source) + '</span>' +
          '<a href="' + proteger(a.lien) + '" target="_blank" rel="noopener">' + proteger(a.titre) + '</a></li>';
      }).join("") +
      '</ul>';
  }

  zone.innerHTML = html;
}

// =========================================================
// LA LISTE DES ARTICLES
// =========================================================
function creerBoutons(conteneurId, valeurs, cle) {
  document.getElementById(conteneurId).innerHTML = valeurs.map(function (v) {
    return '<button class="pastille' + (choix[cle] === v ? " active" : "") + '" data-cle="' + cle + '" data-valeur="' + proteger(v) + '">' + proteger(v) + '</button>';
  }).join("");
}

function afficherFiltres() {
  creerBoutons("filtres-zone", ["Toutes", "France", "International"], "zone");
  const sources = [...new Set(articles
    .filter(function (a) { return choix.zone === "Toutes" || a.zone === choix.zone; })
    .map(function (a) { return a.source; }))].sort();
  creerBoutons("filtres-source", ["Toutes"].concat(sources), "source");
}

function articlesFiltres() {
  const mot = choix.recherche.toLowerCase().trim();
  const sujet = SUJETS.find(function (s) { return s.nom === choix.sujet; });
  return articles.filter(function (a) {
    if (choix.zone !== "Toutes" && a.zone !== choix.zone) return false;
    if (choix.source !== "Toutes" && a.source !== choix.source) return false;
    if (sujet && !sujet.mots.test(texteDe(a))) return false;
    if (mot && !(texteDe(a) + " " + a.source).toLowerCase().includes(mot)) return false;
    return true;
  });
}

function afficherArticles() {
  const liste = articlesFiltres();
  const conteneur = document.getElementById("liste-articles");

  if (articles.length === 0) {
    conteneur.innerHTML = '<div class="bientot">Aucun article pour l\'instant. Le robot n\'a pas encore tourné.</div>';
  } else if (liste.length === 0) {
    conteneur.innerHTML = '<div class="bientot">Aucun article ne correspond à ta recherche.</div>';
  } else {
    conteneur.innerHTML = liste.slice(0, choix.nbAffiches).map(function (a) {
      const nouveau = derniereVisite && a.date > derniereVisite;
      const favori = estFavori(a.lien);
      return (
        '<article class="article carte">' +
          '<button class="etoile' + (favori ? ' active' : '') + '" data-favori="' + proteger(a.lien) + '" title="' +
            (favori ? 'Retirer des favoris' : 'Ajouter aux favoris') + '">' + (favori ? '★' : '☆') + '</button>' +
          '<div class="article-infos">' +
            (nouveau ? '<span class="badge-nouveau">Nouveau</span>' : '') +
            '<span class="article-source">' + proteger(a.source) + '</span>' +
            '<span>' + (a.zone === "France" ? "🇫🇷" : "🌍") + '</span>' +
            '<span class="article-date">' + dateLisible(a.date) + '</span>' +
          '</div>' +
          '<h2 class="article-titre"><a href="' + proteger(a.lien) + '" target="_blank" rel="noopener">' + proteger(a.titre) + '</a></h2>' +
          (a.resume ? '<p class="article-resume">' + proteger(a.resume) + '</p>' : '') +
        '</article>'
      );
    }).join("");
  }

  let texte = liste.length + " article" + (liste.length > 1 ? "s" : "");
  if (choix.sujet) texte += " sur « " + choix.sujet + " »";
  document.getElementById("compteur").innerHTML = proteger(texte) +
    (choix.sujet ? ' · <button class="lien-discret" id="effacer-sujet">voir tout</button>' : '');
  document.getElementById("voir-plus").style.display = liste.length > choix.nbAffiches ? "inline-block" : "none";
}

function toutAfficher() {
  afficherEnBref();
  afficherFavoris();
  afficherFiltres();
  afficherArticles();
}

// =========================================================
// LES CLICS
// =========================================================
document.addEventListener("click", function (e) {
  // Étoile ou ✕ des favoris
  const etoile = e.target.closest("[data-favori]");
  if (etoile) {
    basculerFavori(etoile.dataset.favori);
    afficherFavoris();
    afficherArticles();
    return;
  }

  // Un sujet de l'encart "En bref"
  const sujet = e.target.closest("[data-sujet]");
  if (sujet) {
    choix.sujet = choix.sujet === sujet.dataset.sujet ? "" : sujet.dataset.sujet;
    choix.nbAffiches = ARTICLES_PAR_PAGE;
    afficherEnBref();
    afficherArticles();
    document.getElementById("compteur").scrollIntoView({ behavior: "smooth" });
    return;
  }

  // "voir tout" (enlever le filtre de sujet)
  if (e.target.id === "effacer-sujet") {
    choix.sujet = "";
    afficherEnBref();
    afficherArticles();
    return;
  }

  // Filtres zone / source
  const bouton = e.target.closest(".pastille[data-cle]");
  if (bouton) {
    choix[bouton.dataset.cle] = bouton.dataset.valeur;
    if (bouton.dataset.cle === "zone") choix.source = "Toutes";
    choix.nbAffiches = ARTICLES_PAR_PAGE;
    afficherFiltres();
    afficherArticles();
  }
});

document.getElementById("recherche").addEventListener("input", function (e) {
  choix.recherche = e.target.value;
  choix.nbAffiches = ARTICLES_PAR_PAGE;
  afficherArticles();
});

document.getElementById("voir-plus").addEventListener("click", function () {
  choix.nbAffiches += ARTICLES_PAR_PAGE;
  afficherArticles();
});

if (donnees.miseAJour) {
  document.getElementById("date-mise-a-jour").textContent =
    "Dernière mise à jour : " + new Date(donnees.miseAJour).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }) + ".";
}

toutAfficher();
