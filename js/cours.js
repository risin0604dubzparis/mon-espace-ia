/* =========================================================
   LA LISTE DE TES COURS
   C'est ici que tu peux ajouter, retirer ou modifier un cours.

   Pour AJOUTER un cours : copie un bloc { ... }, colle-le
   dans le bon thème, puis change le texte entre guillemets.
   ⚠️ Chaque "id" doit être unique (c'est lui qui retient ta coche).
   Les virgules entre les blocs sont importantes.
   ========================================================= */

const THEMES = [
  {
    titre: "Comprendre l'IA",
    icone: "🧭",
    description: "Les bases, sans jargon technique.",
    cours: [
      {
        id: "objectif-ia",
        titre: "Objectif IA : initiez-vous à l'intelligence artificielle",
        source: "OpenClassrooms & Institut Montaigne",
        type: "Cours",
        langue: "FR",
        duree: "6 h",
        lien: "https://openclassrooms.com/fr/courses/6417031-objectif-ia-initiez-vous-a-lintelligence-artificielle",
        description: "Le cours idéal pour commencer : ce qu'est l'IA, ce qu'elle sait faire et ses limites. Certificat à la fin."
      },
      {
        id: "ai-fluency",
        titre: "AI Fluency : Framework & Foundations",
        source: "Claude Academy (Anthropic)",
        type: "Cours",
        langue: "EN",
        duree: "~3 h",
        lien: "https://academy.claude.com/courses/ai-fluency-framework-foundations",
        description: "Le cours qu'Anthropic conseille en premier : comment travailler avec l'IA de façon efficace et responsable."
      },
      {
        id: "google-intro-ia-generative",
        titre: "Introduction to Generative AI",
        source: "Google",
        type: "Cours",
        langue: "EN",
        duree: "45 min",
        lien: "https://www.skills.google/course_templates/536",
        description: "Un cours court et non technique sur l'IA générative, pensé pour le marketing, la vente et les RH."
      }
    ]
  },
  {
    titre: "Enjeux business",
    icone: "💼",
    description: "Stratégie, économie, réglementation (AI Act).",
    cours: [
      {
        id: "genai-for-everyone",
        titre: "Generative AI for Everyone",
        source: "DeepLearning.AI (Andrew Ng) sur Coursera",
        type: "Cours",
        langue: "EN",
        duree: "~6 h",
        lien: "https://www.coursera.org/learn/generative-ai-for-everyone",
        description: "Ce que l'IA générative change pour les entreprises et les métiers. Sous-titres en français. Certificat payant, mais essai gratuit et aide financière possibles."
      },
      {
        id: "cnil-ai-act",
        titre: "Règlement européen sur l'IA (AI Act) : les questions-réponses",
        source: "CNIL",
        type: "Article",
        langue: "FR",
        duree: "20 min",
        date: "Mis à jour en août 2026",
        lien: "https://www.cnil.fr/fr/entree-en-vigueur-du-reglement-europeen-sur-lia-les-premieres-questions-reponses-de-la-cnil",
        description: "Les règles européennes sur l'IA expliquées simplement : ce qui est interdit, ce qui est encadré, et ce que ça change pour les entreprises."
      },
      {
        id: "anthropic-economic-index",
        titre: "Anthropic Economic Index",
        source: "Anthropic",
        type: "Rapport",
        langue: "EN",
        duree: "30 min",
        date: "Mis à jour régulièrement",
        lien: "https://www.anthropic.com/economic-index",
        description: "Une étude sur la façon dont l'IA est vraiment utilisée au travail, métier par métier. Très utile pour comprendre l'impact sur l'emploi."
      }
    ]
  },
  {
    titre: "Lancer son business",
    icone: "🚀",
    description: "Claude et Gemini pour construire ton projet.",
    cours: [
      {
        id: "claude-101",
        titre: "Claude 101",
        source: "Claude Academy (Anthropic)",
        type: "Cours",
        langue: "EN",
        duree: "~2 h",
        lien: "https://academy.claude.com/courses/claude-101",
        description: "Prendre Claude en main pour le travail de tous les jours : les fonctions principales et les bonnes pratiques."
      },
      {
        id: "claude-cowork",
        titre: "Introduction to Claude Cowork",
        source: "Claude Academy (Anthropic)",
        type: "Cours",
        langue: "EN",
        duree: "~1 h 30",
        lien: "https://academy.claude.com/courses/introduction-to-claude-cowork",
        description: "Confier à Claude de vraies tâches. Le cours présente aussi ses extensions : Claude pour Chrome, Claude pour Microsoft 365, les Skills et les Plugins."
      },
      {
        id: "ai-fluency-small-business",
        titre: "AI Fluency for Small Businesses",
        source: "Claude Academy (Anthropic)",
        type: "Cours",
        langue: "EN",
        duree: "~2 h",
        lien: "https://academy.claude.com/courses/ai-fluency-for-small-businesses",
        description: "La méthode AI Fluency appliquée aux tâches de tous les jours d'une petite entreprise : quoi confier à l'IA, comment le demander, comment vérifier."
      },
      {
        id: "claude-plugin-small-business",
        titre: "Installer le plugin Claude for Small Business",
        source: "Claude Academy (Anthropic)",
        type: "Tutoriel",
        langue: "EN",
        duree: "~20 min",
        lien: "https://academy.claude.com/tutorials/how-to-install-the-claude-for-small-business-plugin",
        description: "Installer le plugin dédié aux petites entreprises, l'adapter à ton activité et réaliser une première tâche avec."
      },
      {
        id: "claude-for-chrome",
        titre: "Claude pour Chrome",
        source: "Claude Academy (Anthropic)",
        type: "Tutoriel",
        langue: "EN",
        duree: "~15 min",
        lien: "https://academy.claude.com/tutorials/simplify-your-browsing-experience-with-claude-for-chrome",
        description: "L'extension qui permet à Claude de travailler avec toi dans ton navigateur : recherches, comparaisons, formulaires."
      },
      {
        id: "google-ai-small-business",
        titre: "Make AI Work for You (IA pour les petites entreprises)",
        source: "Grow with Google",
        type: "Vidéo",
        langue: "EN",
        duree: "~1 h",
        lien: "https://grow.google/ai-for-small-businesses",
        description: "Utiliser Gemini pour trouver des idées, écrire et gagner du temps quand on lance sa petite entreprise."
      },
      {
        id: "exercice-business-plan",
        titre: "Exercice : bâtir ton projet avec Claude",
        source: "Exercice pratique",
        type: "Exercice",
        langue: "FR",
        duree: "1 h",
        lien: "",
        description: "Demande à Claude de t'interviewer sur ton idée de business, puis de rédiger une fiche projet : cible, offre, prix, concurrents. Ensuite, demande-lui de critiquer cette fiche sans complaisance."
      }
    ]
  },
  {
    titre: "Réseaux sociaux",
    icone: "📱",
    description: "Créer et planifier ton contenu avec l'IA.",
    cours: [
      {
        id: "hubspot-ai-marketing",
        titre: "AI for Marketing",
        source: "HubSpot Academy",
        type: "Cours",
        langue: "EN",
        duree: "2 h 50",
        lien: "https://academy.hubspot.com/courses/AI-for-Marketers",
        description: "Utiliser l'IA pour créer du contenu et personnaliser ses messages, en restant éthique. Donné par une spécialiste des réseaux sociaux."
      },
      {
        id: "hubspot-social-media",
        titre: "Social Media Marketing",
        source: "HubSpot Academy",
        type: "Cours",
        langue: "EN",
        duree: "~4 h",
        lien: "https://academy.hubspot.com/courses/social-media",
        description: "Les bases de la stratégie sur les réseaux sociaux (sans IA). Utile pour savoir quoi demander à Claude ou à Gemini."
      },
      {
        id: "claude-for-marketing",
        titre: "Getting started with Claude for marketing",
        source: "Claude Academy (Anthropic)",
        type: "Tutoriel",
        langue: "EN",
        duree: "~20 min",
        lien: "https://academy.claude.com/tutorials/getting-started-with-claude-for-marketing",
        description: "Ce que Claude peut faire pour le marketing, comment lui apprendre ton image de marque et réaliser une première tâche."
      },
      {
        id: "exercice-calendrier-editorial",
        titre: "Exercice : un mois de posts avec Claude",
        source: "Exercice pratique",
        type: "Exercice",
        langue: "FR",
        duree: "1 h",
        lien: "",
        description: "Donne à Claude ton sujet, ta cible et ton ton, puis demande-lui un calendrier de 12 posts sur 4 semaines (LinkedIn ou Instagram), avec une accroche pour chacun."
      },
      {
        id: "exercice-gemini-visuels",
        titre: "Exercice : créer des visuels avec Gemini",
        source: "Exercice pratique",
        type: "Exercice",
        langue: "FR",
        duree: "45 min",
        lien: "",
        description: "Reprends 3 posts de ton calendrier et demande à Gemini de générer une image pour chacun. Compare les résultats et note les formulations qui marchent le mieux."
      }
    ]
  },
  {
    titre: "L'IA dans l'art et la culture",
    icone: "🎨",
    description: "Musique, danse, K-pop et monde du DJ.",
    cours: [
      {
        id: "ai-fluency-creative-work",
        titre: "AI Fluency for Creative Work",
        source: "Claude Academy (Anthropic)",
        type: "Cours",
        langue: "EN",
        duree: "~2 h",
        lien: "https://academy.claude.com/courses/ai-fluency-for-creative-work",
        description: "Pour les créatifs : décider quand et comment utiliser l'IA dans sa pratique artistique, tout en protégeant ce qui rend son travail unique."
      },
      {
        id: "kpop-ai-new-normal",
        titre: "AI is no longer optional in K-pop",
        source: "The Korea Herald",
        type: "Article",
        langue: "EN",
        duree: "10 min",
        date: "Décembre 2025",
        lien: "https://www.koreaherald.com/article/10646918",
        description: "Comment les grandes agences de K-pop (HYBE, JYP…) se servent de l'IA : idoles virtuelles, clonage de voix, production."
      },
      {
        id: "kpop-ai-stars",
        titre: "After virtual idols, could fully AI-generated stars be K-pop's next frontier?",
        source: "The Kathmandu Post",
        type: "Article",
        langue: "EN",
        duree: "10 min",
        date: "Novembre 2026",
        lien: "https://kathmandupost.com/art-culture/2026/11/27/after-virtual-idols-could-fully-ai-generated-stars-be-k-pop-s-next-frontier",
        description: "Novembre 2026 : après PLAVE et les idoles virtuelles, voici des groupes de K-pop entièrement créés par l'IA."
      },
      {
        id: "kpop-dazed",
        titre: "Will AI conquer K-pop?",
        source: "Dazed",
        type: "Article",
        langue: "EN",
        duree: "10 min",
        date: "Avril 2026",
        lien: "https://www.dazeddigital.com/music/article/70013/1/k-pop-has-a-generative-ai-problem-glxe-suno",
        description: "Le côté critique : chansons créées avec Suno, réaction des fans et nouvelle loi coréenne sur l'IA."
      },
      {
        id: "cnm-etude-ia-musique",
        titre: "Étude sur l'IA dans la filière musicale",
        source: "Centre national de la musique (CNM)",
        type: "Rapport",
        langue: "FR",
        duree: "1 h",
        date: "Juin 2025",
        lien: "https://cnm.fr/actus/etude-sur-lia-dans-la-filiere-musicale/",
        description: "L'étude de référence en France : une cinquantaine d'usages de l'IA, de la création au marketing, avec les opportunités, les risques et l'impact sur les métiers de la musique."
      },
      {
        id: "billboard-logiciels-musique",
        titre: "IA : les logiciels musicaux historiques sont-ils condamnés à disparaître ?",
        source: "Billboard France",
        type: "Article",
        langue: "FR",
        duree: "10 min",
        date: "Janvier 2026",
        lien: "https://fr.billboard.com/les-logiciels-historiques-de-creation-musicale-sont-ils-condamnes-a-disparaitre/",
        description: "Avec des milliers de chansons créées par l'IA chaque jour sur les plateformes, quel avenir pour Ableton, FL Studio ou Logic, les outils des producteurs et des DJ ?"
      },
      {
        id: "hypebot-jobs-edm",
        titre: "Tracking the jobs that AI is replacing in electronic dance music",
        source: "Hypebot",
        type: "Article",
        langue: "EN",
        duree: "10 min",
        date: "Mars 2026",
        lien: "https://www.hypebot.com/tracking-the-jobs-that-ai-is-replacing-in-electronic-dance-music/",
        description: "Le côté business : quels métiers de la musique électronique l'IA transforme ou remplace, de la production à l'éclairage des scènes."
      },
      {
        id: "virtualdj-2026",
        titre: "VirtualDJ 2026 : construction de sets et paroles par l'IA",
        source: "Digital DJ Tips",
        type: "Article",
        langue: "EN",
        duree: "5 min",
        date: "Décembre 2025",
        lien: "https://www.digitaldjtips.com/virtualdj-2026/",
        description: "Un exemple concret : les nouvelles fonctions d'IA d'un logiciel de DJ très utilisé."
      },
      {
        id: "dj-ai-workflows",
        titre: "The State of AI Workflows for DJs in 2026",
        source: "DJ.Studio",
        type: "Article",
        langue: "EN",
        duree: "15 min",
        date: "Avril 2026",
        lien: "https://dj.studio/blog/ai-workflows-djs-preparation-performance",
        description: "L'IA dans le quotidien des DJ : séparation des pistes (voix, batterie…), préparation des sets, logiciels. À lire avec recul : l'article est écrit par un éditeur de logiciel."
      },
      {
        id: "danse-wayne-mcgregor",
        titre: "From dance archive to creative catalyst with Google AI",
        source: "Google",
        type: "Article",
        langue: "EN",
        duree: "10 min",
        date: "Octobre 2025",
        lien: "https://blog.google/company-news/outreach-and-initiatives/arts-culture/from-dance-archive-to-creative-catalyst-with-google-ai/",
        description: "Le chorégraphe Wayne McGregor et une IA qui invente de nouveaux mouvements à partir de ses archives."
      },
      {
        id: "dance-mogul-2026",
        titre: "AI & Technology in Dance : 2026 Guide for Dancers",
        source: "Dance Mogul",
        type: "Article",
        langue: "EN",
        duree: "15 min",
        date: "Juin 2026",
        lien: "https://www.dancemogul.com/ai-technology-in-dance-2026-guide-for-dancers/",
        description: "Le point en 2026 sur les outils d'IA pour les danseurs : idées de mouvements, capture 3D, musique, et ce qu'ils ne savent toujours pas faire."
      },
    ]
  }
];
