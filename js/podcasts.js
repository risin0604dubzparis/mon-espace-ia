/* =========================================================
   LE "MOTEUR" DE LA PAGE PODCASTS
   Il lit les épisodes récupérés par le robot (data/podcasts.js),
   les affiche, et gère le lecteur audio.
   Ton navigateur retient :
     - les épisodes que tu as écoutés,
     - où tu t'es arrêtée dans chaque épisode (pour reprendre plus tard).
   ========================================================= */

const donnees = window.PODCASTS || { podcasts: [], episodes: [] };
const choix = { zone: "Toutes", categorie: "Toutes", podcast: "", masquerEcoutes: false, tri: "⭐ Les plus populaires" };

// --- Petite mémoire du navigateur ---
function lire(cle, defaut) {
  try {
    return JSON.parse(localStorage.getItem(cle)) || defaut;
  } catch (e) {
    return defaut;
  }
}
function ecrire(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}
const ECOUTES = "podcasts-ecoutes";     // liste des épisodes écoutés (adresse audio)
const POSITIONS = "podcasts-positions"; // où tu t'es arrêtée : { adresse: secondes }

function proteger(texte) {
  const div = document.createElement("div");
  div.textContent = texte || "";
  return div.innerHTML;
}

function dateLisible(iso) {
  const date = new Date(iso);
  const jours = Math.floor((Date.now() - date) / 86400000);
  if (jours < 1) return "aujourd'hui";
  if (jours < 2) return "hier";
  if (jours < 7) return "il y a " + jours + " jours";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

// =========================================================
// LES POCHETTES DES PODCASTS
// =========================================================
function afficherPodcasts() {
  document.getElementById("grille-podcasts").innerHTML = donnees.podcasts.map(function (p) {
    return '<button class="pochette' + (choix.podcast === p.nom ? ' active' : '') + '" data-podcast="' + proteger(p.nom) + '" title="' + proteger(p.description) + '">' +
      (p.image ? '<img src="' + proteger(p.image) + '" alt="" loading="lazy">' : '<div class="pochette-vide">🎧</div>') +
      '<span class="pochette-nom">' + proteger(p.nom) + '</span>' +
      '<span class="pochette-infos">' + (p.zone === "France" ? "🇫🇷" : "🌍") + ' ' + proteger(p.categorie) + '</span>' +
    '</button>';
  }).join("");
}

// =========================================================
// LES FILTRES
// =========================================================
function creerBoutons(conteneurId, valeurs, cle) {
  document.getElementById(conteneurId).innerHTML = valeurs.map(function (v) {
    return '<button class="pastille' + (choix[cle] === v ? " active" : "") + '" data-cle="' + cle + '" data-valeur="' + proteger(v) + '">' + proteger(v) + '</button>';
  }).join("");
}

function afficherFiltres() {
  creerBoutons("filtres-zone", ["Toutes", "France", "International"], "zone");
  const categories = [...new Set(donnees.podcasts.map(function (p) { return p.categorie; }))].sort();
  creerBoutons("filtres-categorie", ["Toutes"].concat(categories), "categorie");
  creerBoutons("filtres-tri", ["⭐ Les plus populaires", "🕒 Les plus récents"], "tri");
}

// Tri "les plus populaires" : on prend le dernier épisode de chaque podcast,
// du plus populaire au moins populaire, puis le 2e épisode de chacun, etc.
// (Les plateformes ne publient pas le nombre d'écoutes par épisode :
//  on se base donc sur la popularité du podcast, mesurée par ses avis.)
function trierParPopularite(liste) {
  const parPodcast = {};
  liste.forEach(function (e) { (parPodcast[e.podcast] = parPodcast[e.podcast] || []).push(e); });
  const groupes = Object.values(parPodcast)
    .map(function (g) { return g.sort(function (a, b) { return new Date(b.date) - new Date(a.date); }); })
    .sort(function (a, b) { return (b[0].avis || 0) - (a[0].avis || 0); });
  const resultat = [];
  for (let tour = 0; resultat.length < liste.length; tour++) {
    groupes.forEach(function (g) { if (g[tour]) resultat.push(g[tour]); });
  }
  return resultat;
}

// =========================================================
// LES ÉPISODES
// =========================================================
function afficherEpisodes() {
  const ecoutes = lire(ECOUTES, []);
  const positions = lire(POSITIONS, {});

  let liste = donnees.episodes.filter(function (e) {
    if (choix.podcast && e.podcast !== choix.podcast) return false;
    if (choix.zone !== "Toutes" && e.zone !== choix.zone) return false;
    if (choix.categorie !== "Toutes" && e.categorie !== choix.categorie) return false;
    if (choix.masquerEcoutes && ecoutes.includes(e.audio)) return false;
    return true;
  });
  if (choix.tri === "⭐ Les plus populaires") liste = trierParPopularite(liste);

  const conteneur = document.getElementById("liste-episodes");
  if (donnees.episodes.length === 0) {
    conteneur.innerHTML = '<div class="bientot">Aucun épisode pour l\'instant. Lance la mise à jour des actus.</div>';
  } else if (liste.length === 0) {
    conteneur.innerHTML = '<div class="bientot">Aucun épisode ne correspond à tes filtres.</div>';
  } else {
    conteneur.innerHTML = liste.map(function (e) {
      const ecoute = ecoutes.includes(e.audio);
      const enCours = positions[e.audio] > 30 && !ecoute;
      return (
        '<article class="episode carte' + (ecoute ? ' ecoute' : '') + '">' +
          (e.image ? '<img class="episode-image" src="' + proteger(e.image) + '" alt="" loading="lazy">' : '') +
          '<div class="episode-texte">' +
            '<div class="article-infos">' +
              '<span class="article-source">' + proteger(e.podcast) + '</span>' +
              '<span>' + (e.zone === "France" ? "🇫🇷" : "🌍") + '</span>' +
              '<span>' + dateLisible(e.date) + '</span>' +
              (e.duree ? '<span>⏱ ' + proteger(e.duree) + '</span>' : '') +
              (enCours ? '<span class="badge-encours">En cours</span>' : '') +
            '</div>' +
            '<h2 class="article-titre">' + proteger(e.titre) + '</h2>' +
            (e.resume ? '<p class="article-resume">' + proteger(e.resume) + '</p>' : '') +
            '<div class="episode-boutons">' +
              '<button class="bouton bouton-petit" data-ecouter="' + proteger(e.audio) + '">▶ ' + (enCours ? 'Reprendre' : 'Écouter') + '</button>' +
              '<button class="bouton bouton-petit bouton-gris" data-marquer="' + proteger(e.audio) + '">' + (ecoute ? '↺ Marquer non écouté' : '✓ Déjà écouté') + '</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join("");
  }

  let texte = liste.length + " épisode" + (liste.length > 1 ? "s" : "");
  if (choix.podcast) texte += " de « " + choix.podcast + " »";
  document.getElementById("compteur").innerHTML = proteger(texte) +
    (choix.podcast ? ' · <button class="lien-discret" id="tous-podcasts">voir tous les podcasts</button>' : '');
}

// =========================================================
// LE LECTEUR AUDIO
// =========================================================
const audio = document.getElementById("audio");
let episodeEnCours = null;
let derniereSauvegarde = 0;

function ecouter(adresse) {
  const e = donnees.episodes.find(function (x) { return x.audio === adresse; });
  if (!e) return;
  episodeEnCours = e;
  document.getElementById("lecteur").hidden = false;
  document.getElementById("lecteur-image").src = e.image || "";
  document.getElementById("lecteur-podcast").textContent = e.podcast;
  document.getElementById("lecteur-titre").textContent = e.titre;
  audio.src = e.audio;
  const position = lire(POSITIONS, {})[e.audio];
  audio.addEventListener("loadedmetadata", function reprendre() {
    if (position) audio.currentTime = position;
    audio.removeEventListener("loadedmetadata", reprendre);
  });
  audio.play();
}

// On retient où tu en es (toutes les 5 secondes)
audio.addEventListener("timeupdate", function () {
  if (!episodeEnCours || Date.now() - derniereSauvegarde < 5000) return;
  derniereSauvegarde = Date.now();
  const positions = lire(POSITIONS, {});
  positions[episodeEnCours.audio] = Math.floor(audio.currentTime);
  ecrire(POSITIONS, positions);
});

// À la fin d'un épisode, il est marqué comme écouté
audio.addEventListener("ended", function () {
  if (!episodeEnCours) return;
  const ecoutes = lire(ECOUTES, []);
  if (!ecoutes.includes(episodeEnCours.audio)) ecoutes.push(episodeEnCours.audio);
  ecrire(ECOUTES, ecoutes);
  afficherEpisodes();
});

document.getElementById("lecteur-fermer").addEventListener("click", function () {
  audio.pause();
  document.getElementById("lecteur").hidden = true;
  afficherEpisodes();
});

// =========================================================
// LES CLICS
// =========================================================
document.addEventListener("click", function (ev) {
  const t = ev.target.closest("button");
  if (!t) return;

  if (t.dataset.ecouter) {
    ecouter(t.dataset.ecouter);
  } else if (t.dataset.marquer) {
    let ecoutes = lire(ECOUTES, []);
    if (ecoutes.includes(t.dataset.marquer)) {
      ecoutes = ecoutes.filter(function (x) { return x !== t.dataset.marquer; });
    } else {
      ecoutes.push(t.dataset.marquer);
    }
    ecrire(ECOUTES, ecoutes);
    afficherEpisodes();
  } else if (t.dataset.podcast) {
    choix.podcast = choix.podcast === t.dataset.podcast ? "" : t.dataset.podcast;
    afficherPodcasts();
    afficherEpisodes();
    document.getElementById("compteur").scrollIntoView({ behavior: "smooth" });
  } else if (t.id === "tous-podcasts") {
    choix.podcast = "";
    afficherPodcasts();
    afficherEpisodes();
  } else if (t.dataset.cle) {
    choix[t.dataset.cle] = t.dataset.valeur;
    afficherFiltres();
    afficherEpisodes();
  }
});

document.getElementById("masquer-ecoutes").addEventListener("change", function (ev) {
  choix.masquerEcoutes = ev.target.checked;
  afficherEpisodes();
});

if (donnees.miseAJour) {
  document.getElementById("date-mise-a-jour").textContent =
    "Dernière mise à jour : " + new Date(donnees.miseAJour).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }) + ".";
}

afficherPodcasts();
afficherFiltres();
afficherEpisodes();
