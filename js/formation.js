/* =========================================================
   LE "MOTEUR" DE LA PAGE FORMATION
   Il lit la liste des cours (cours.js) et les nouveautés
   trouvées par le robot (data/nouveautes.js), les affiche,
   et retient dans ton navigateur :
     - les cours que tu as cochés,
     - les nouveautés que tu as ajoutées ou écartées.
   Tu n'as normalement pas besoin de modifier ce fichier.
   ========================================================= */

// --- Petite mémoire du navigateur ---
function lire(cle) {
  try {
    return JSON.parse(localStorage.getItem(cle)) || [];
  } catch (e) {
    return [];
  }
}
function ecrire(cle, valeur) {
  localStorage.setItem(cle, JSON.stringify(valeur));
}
const COCHES = "cours-termines";         // les id des cours terminés
const AJOUTS = "cours-ajoutes";          // les nouveautés ajoutées à ta liste
const ECARTES = "nouveautes-ecartees";   // les liens des nouveautés écartées

// Protéger le texte affiché (évite les problèmes avec les caractères spéciaux)
function proteger(texte) {
  const div = document.createElement("div");
  div.textContent = texte || "";
  return div.innerHTML;
}

// Tes thèmes + une section "Mes ajouts" si tu as ajouté des nouveautés
function tousLesThemes() {
  const ajouts = lire(AJOUTS);
  if (ajouts.length === 0) return THEMES;
  return THEMES.concat([{
    titre: "Mes ajouts",
    icone: "🆕",
    description: "Les nouveautés que tu as choisi d'ajouter à ta liste.",
    cours: ajouts,
  }]);
}

// =========================================================
// LA LISTE DES COURS
// =========================================================
function afficherCours() {
  const coches = lire(COCHES);
  const conteneur = document.getElementById("liste-themes");
  conteneur.innerHTML = "";

  tousLesThemes().forEach(function (theme) {
    const section = document.createElement("section");
    section.className = "theme";

    const nbFaits = theme.cours.filter(function (c) { return coches.includes(c.id); }).length;

    let html =
      '<div class="theme-entete">' +
        '<h2>' + theme.icone + ' ' + proteger(theme.titre) + '</h2>' +
        '<span class="theme-compteur">' + nbFaits + ' / ' + theme.cours.length + '</span>' +
      '</div>' +
      '<p class="theme-description">' + proteger(theme.description) + '</p>' +
      '<ul class="liste-cours">';

    theme.cours.forEach(function (c) {
      const fait = coches.includes(c.id);
      const titre = c.lien
        ? '<a href="' + proteger(c.lien) + '" target="_blank" rel="noopener">' + proteger(c.titre) + ' ↗</a>'
        : proteger(c.titre);

      html +=
        '<li class="cours' + (fait ? ' fait' : '') + '">' +
          '<input type="checkbox" data-id="' + proteger(c.id) + '"' + (fait ? ' checked' : '') + '>' +
          '<div class="cours-texte">' +
            '<div class="cours-titre">' + titre + '</div>' +
            '<div class="cours-infos">' +
              '<span class="etiquette">' + proteger(c.type) + '</span>' +
              '<span class="etiquette">' + (c.langue === "FR" ? "🇫🇷 Français" : "🇬🇧 Anglais") + '</span>' +
              (c.duree ? '<span class="etiquette">⏱ ' + proteger(c.duree) + '</span>' : '') +
              (c.date ? '<span class="etiquette">📅 ' + proteger(c.date) + '</span>' : '') +
              '<span class="cours-source">' + proteger(c.source) + '</span>' +
            '</div>' +
            '<p class="cours-description">' + proteger(c.description) + '</p>' +
            (c.ajout ? '<button class="lien-discret" data-retirer="' + proteger(c.id) + '">Retirer de ma liste</button>' : '') +
          '</div>' +
        '</li>';
    });

    html += '</ul>';
    section.innerHTML = html;
    conteneur.appendChild(section);
  });

  mettreAJourProgression();
}

function mettreAJourProgression() {
  const coches = lire(COCHES);
  let total = 0;
  let faits = 0;
  tousLesThemes().forEach(function (theme) {
    theme.cours.forEach(function (c) {
      total++;
      if (coches.includes(c.id)) faits++;
    });
  });

  const pourcentage = total === 0 ? 0 : Math.round((faits / total) * 100);
  document.getElementById("progression-texte").textContent =
    faits + " sur " + total + " terminés (" + pourcentage + " %)";
  document.getElementById("progression-barre").style.width = pourcentage + "%";

  let message = "C'est parti, un premier cours t'attend ! 💪";
  if (pourcentage === 100) message = "Bravo, tout est terminé ! 🎉";
  else if (pourcentage >= 50) message = "Plus de la moitié, continue comme ça ! 🔥";
  else if (faits > 0) message = "Beau début, chaque cours compte ! ✨";
  document.getElementById("progression-message").textContent = message;
}

// =========================================================
// LES NOUVEAUTÉS (trouvées par le robot sur Claude Academy)
// =========================================================
let nouveautesDepliees = false;
const NOUVEAUTES_VISIBLES = 5;

function nouveautesAProposer() {
  const veille = window.NOUVEAUTES;
  if (!veille) return [];
  const dejaDansLaListe = new Set();
  tousLesThemes().forEach(function (t) { t.cours.forEach(function (c) { if (c.lien) dejaDansLaListe.add(c.lien.replace(/\/$/, "")); }); });
  const ecartes = lire(ECARTES);
  return veille.elements.filter(function (e) {
    return !dejaDansLaListe.has(e.lien.replace(/\/$/, "")) && !ecartes.includes(e.lien);
  });
}

function afficherNouveautes() {
  const zone = document.getElementById("nouveautes");
  const liste = nouveautesAProposer();
  if (liste.length === 0) {
    zone.innerHTML = "";
    return;
  }
  const premiereVeille = window.NOUVEAUTES.premiereVeille;
  const visibles = nouveautesDepliees ? liste : liste.slice(0, NOUVEAUTES_VISIBLES);

  let html =
    '<div class="theme-entete">' +
      '<h2>🔔 Nouveautés à découvrir</h2>' +
      '<span class="theme-compteur">' + liste.length + '</span>' +
    '</div>' +
    '<p class="theme-description">Des cours et tutoriels de Claude Academy repérés par le robot. ' +
    'Ajoute ceux qui t\'intéressent à ta liste, écarte les autres.</p>' +
    '<ul class="liste-nouveautes">';

  visibles.forEach(function (e) {
    const vraimentNouveau = e.decouvert > premiereVeille;
    html +=
      '<li class="nouveaute">' +
        '<div class="cours-texte">' +
          '<div class="cours-titre">' +
            (vraimentNouveau ? '<span class="badge-nouveau">Nouveau</span> ' : '') +
            '<a href="' + proteger(e.lien) + '" target="_blank" rel="noopener">' + proteger(e.titre) + ' ↗</a>' +
          '</div>' +
          '<div class="cours-infos"><span class="etiquette">' + proteger(e.type) + '</span><span class="etiquette">🇬🇧 Anglais</span></div>' +
          (e.description ? '<p class="cours-description">' + proteger(e.description) + '</p>' : '') +
        '</div>' +
        '<div class="nouveaute-boutons">' +
          '<button class="bouton bouton-petit" data-ajouter="' + proteger(e.lien) + '">➕ Ajouter</button>' +
          '<button class="bouton bouton-petit bouton-gris" data-ecarter="' + proteger(e.lien) + '">✕ Pas pour moi</button>' +
        '</div>' +
      '</li>';
  });
  html += '</ul>';

  if (liste.length > NOUVEAUTES_VISIBLES) {
    html += '<button class="lien-discret" id="deplier-nouveautes">' +
      (nouveautesDepliees ? 'Réduire la liste' : 'Voir les ' + (liste.length - NOUVEAUTES_VISIBLES) + ' autres') +
      '</button>';
  }
  zone.innerHTML = html;
}

function toutAfficher() {
  afficherNouveautes();
  afficherCours();
}

// =========================================================
// LES CLICS
// =========================================================

// Cocher / décocher un cours
document.addEventListener("change", function (e) {
  const id = e.target.dataset.id;
  if (!id) return;
  let coches = lire(COCHES);
  if (e.target.checked) {
    if (!coches.includes(id)) coches.push(id);
  } else {
    coches = coches.filter(function (x) { return x !== id; });
  }
  ecrire(COCHES, coches);
  afficherCours();
});

document.addEventListener("click", function (e) {
  const cible = e.target;

  // Ajouter une nouveauté à ma liste
  if (cible.dataset.ajouter) {
    const element = window.NOUVEAUTES.elements.find(function (x) { return x.lien === cible.dataset.ajouter; });
    if (!element) return;
    const ajouts = lire(AJOUTS);
    ajouts.push({
      id: "ajout-" + element.lien.split("/").pop(),
      titre: element.titre,
      source: "Claude Academy (Anthropic)",
      type: element.type,
      langue: "EN",
      lien: element.lien,
      description: element.description,
      ajout: true,
    });
    ecrire(AJOUTS, ajouts);
    toutAfficher();
  }

  // Écarter une nouveauté
  if (cible.dataset.ecarter) {
    const ecartes = lire(ECARTES);
    ecartes.push(cible.dataset.ecarter);
    ecrire(ECARTES, ecartes);
    toutAfficher();
  }

  // Retirer un cours de "Mes ajouts"
  if (cible.dataset.retirer) {
    ecrire(AJOUTS, lire(AJOUTS).filter(function (c) { return c.id !== cible.dataset.retirer; }));
    toutAfficher();
  }

  // Déplier / replier les nouveautés
  if (cible.id === "deplier-nouveautes") {
    nouveautesDepliees = !nouveautesDepliees;
    afficherNouveautes();
  }
});

// Au chargement de la page
toutAfficher();
