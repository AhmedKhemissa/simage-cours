import type { CourseExercise } from '../../types/course';

export const exercisesCh1: CourseExercise[] = [
  {
    id: 'ex-ch1-01',
    chapterId: 'ch1',
    number: 1,
    title: 'Distinction des disciplines de l’imagerie et statut de l’image de synthèse',
    category: 'Comparaison',
    difficulty: 'facile',
    estimatedMinutes: 8,
    prompt:
      'En informatique visuelle, les notions d’**image numérique**, d’**image de synthèse**, de **synthèse d’images**, de **traitement d’images** et d’**analyse d’images** sont fréquemment confondues. Répondez de manière structurée aux questions suivantes :',
    subQuestions: [
      'Donnez la définition précise de la synthèse d’images (*Computer Graphics*) et précisez la relation d’inclusion entre *image de synthèse* et *image numérique*.',
      'Caractérisez les trois disciplines (synthèse, traitement, analyse d’images) par leur couple **(Entrée $\\to$ Sortie)** et illustrez chacune par un exemple concret.',
      'Classez chacune des tâches suivantes dans la bonne discipline : (1) débruitage d’une radiographie, (2) détection de piétons dans une caméra embarquée, (3) génération d’un rendu 3D d’une voiture à partir d’un fichier CAO.',
    ],
    hint:
      'Raisonnez systématiquement sur la nature de la donnée en entrée et de la donnée en sortie : manipule-t-on un *modèle*, une *image* ou une *description symbolique* ?',
    solution: [
      {
        heading: '1. Définition et relation d’inclusion',
        text: 'La **synthèse d’images** (*Computer Graphics*) est la **génération d’images par le biais d’un ordinateur** à partir d’une description mathématique d’une scène. Une **image numérique** est toute image représentée de façon discrète par une matrice de pixels (qu’elle provienne d’un appareil photo, d’un scanner médical ou d’un calcul). Par conséquent, toute image de synthèse est une image numérique, mais l’inverse est faux :',
        latex: String.raw`\text{Image de synthèse} \subsetneq \text{Image numérique}`,
      },
      {
        heading: '2. Caractérisation Entrée → Sortie des trois disciplines',
        text: 'Les trois disciplines forment un cycle fermé autour de l’image numérique :',
        latex: String.raw`\begin{aligned} \text{Synthèse d'images} &: \quad \text{Modèle / Description} \longrightarrow \text{Image} \\ \text{Analyse d'images (Vision)} &: \quad \text{Image} \longrightarrow \text{Description / Interprétation} \\ \text{Traitement d'images} &: \quad \text{Image} \longrightarrow \text{Image} \end{aligned}`,
      },
      {
        heading: '3. Classification des trois cas pratiques',
        text: '(1) **Débruitage d’une radiographie** : $\\text{Image} \\to \\text{Image}$ $\\Rightarrow$ **Traitement d’images**. (2) **Détection de piétons** : $\\text{Image} \\to \\text{Description}$ (reconnaissance de formes / boîtes englobantes) $\\Rightarrow$ **Analyse d’images**. (3) **Rendu 3D depuis un fichier CAO** : $\\text{Modèle} \\to \\text{Image}$ $\\Rightarrow$ **Synthèse d’images**.',
      },
    ],
    keyTakeaway:
      'Retenez le moyen mnémotechnique : Synthèse = problème direct (Modèle → Image), Analyse = problème inverse (Image → Modèle/Sens), Traitement = transformation interne (Image → Image).',
    slideRef: 'Diapositives 2 et 4',
  },
  {
    id: 'ex-ch1-02',
    chapterId: 'ch1',
    number: 2,
    title: 'Anatomie d’une scène 3D et rôle du View Plane',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 8,
    prompt:
      'La diapositive 5 présente le schéma fondamental reliant une scène 3D à son image 2D finale (exemple d’un cube fil de fer transformé en cube ombré).',
    subQuestions: [
      'Citez les **trois entités indispensables** composant la scène 3D et expliquez le rôle précis de chacune.',
      'Expliquez ce qu’est le **View Plane** (plan de vue) et pourquoi il est représenté quadrillé sur le schéma.',
      'Pourquoi le cube final de l’image 2D ne montre-t-il que 3 faces pleines de niveaux de gris différents, alors que le modèle 3D en fil de fer exhibait les 12 arêtes ?',
    ],
    hint:
      'Reliez l’apparition des faces pleines et des nuances de gris aux phénomènes de **visibilité** (élimination des parties cachées) et d’**éclairement** (orientation des faces par rapport à la source lumineuse).',
    solution: [
      {
        heading: '1. Les trois composants d’une scène 3D',
        text: 'Une scène 3D minimale s’écrit symboliquement comme un triplet réunissant : (1) le **Modèle 3D (*3D Model*)** qui définit la géométrie dans l’espace, (2) la **Source de lumière (*Light*)** qui fournit l’énergie lumineuse éclairant les surfaces, et (3) la **Caméra (*Camera*)** qui définit le point de vue et la pyramide de vision (*frustum*).',
        latex: String.raw`\mathcal{S}_{3D} = \big(\text{Modèle 3D},\; \text{Lumière},\; \text{Caméra + View Plane}\big) \xrightarrow{\;\text{Rendu}\;} I_{2D}`,
      },
      {
        heading: '2. Rôle et quadrillage du View Plane',
        text: 'Le **View Plane** (plan de vue / plan image) est la fenêtre 2D orthogonale à l’axe de visée de la caméra sur laquelle tous les points visibles de la scène 3D sont projetés. Son **quadrillage** matérialise la discrétisation spatiale de l’image continue en une grille finie de **pixels**.',
      },
      {
        heading: '3. Différence entre le modèle fil de fer et l’image 2D rendue',
        text: 'Deux mécanismes du rendu transforment le cube *wireframe* : d’une part, l’**élimination des parties cachées (visibilité)** supprime les faces et arêtes arrière occultées par les faces avant ; d’autre part, l’**éclairement** attribue une intensité lumineuse différente à chaque face visible selon l’angle qu’elle forme avec la lumière (face supérieure la plus claire, face avant-droite plus sombre).',
      },
    ],
    keyTakeaway:
      'Sans modèle, rien à voir ; sans lumière, tout est noir ; sans caméra ni View Plane, aucun point de vue sur lequel projeter l’image.',
    slideRef: 'Diapositive 5',
  },
  {
    id: 'ex-ch1-03',
    chapterId: 'ch1',
    number: 3,
    title: 'Les trois étapes de la synthèse d’images : séparation géométrie / radiométrie',
    category: 'Question de cours',
    difficulty: 'moyen',
    estimatedMinutes: 10,
    prompt:
      'Décrivez la chaîne complète de synthèse d’images en passant de la vue macroscopique (diapositive 11) à la décomposition détaillée en trois étapes (diapositive 12), puis appuyez-vous sur l’exemple comparatif de la sphère (diapositives 13 et 14).',
    subQuestions: [
      'Écrivez le schéma synoptique macroscopique (processus et résultats intermédiaires).',
      'Expliquez la différence précise entre **modélisation géométrique**, **modélisation radiométrique** et **algorithmes de rendu**.',
      'En vous appuyant sur les deux rendus de la sphère vus en cours (sphère bleu-violet brillante vs planète Terre), démontrez l’intérêt de dissocier géométrie et radiométrie.',
    ],
    hint:
      'Souvenez-vous des expressions exactes du cours : *« vue descriptive »* pour la géométrie et *« vue habillée et colorée »* pour la radiométrie.',
    solution: [
      {
        heading: '1. Chaîne macroscopique',
        text: 'Le pipeline global enchaîne deux grands processus (modélisation puis rendu) reliés par deux états de données :',
        latex: String.raw`\boxed{\text{Modélisation}} \Longrightarrow \big(\text{modèles géométriques}\big) \Longrightarrow \boxed{\text{Rendu}} \Longrightarrow \big(\text{image 2D de la scène}\big)`,
      },
      {
        heading: '2. Décomposition en trois volets',
        text: '(1) **Modélisation géométrique** : définit la forme, la position des objets et le placement de la caméra (*vue descriptive*). (2) **Modélisation radiométrique** : décrit les matières (couleurs, textures, brillance) et les sources de lumière (*vue habillée et colorée*). (3) **Algorithmes de rendu** : exploitent les deux descriptions (par *projection* ou *ray tracing*) pour calculer l’image 2D finale.',
      },
      {
        heading: '3. Enseignement des diapositives 13 et 14 (sphère vs Terre)',
        text: 'Les deux images utilisent **exactement le même maillage géométrique** (une grille sphérique de méridiens et parallèles). En modifiant uniquement la **modélisation radiométrique** — passant d’un matériau bleu-violet uniforme avec spécularité (diapo 13) à un **placage de texture** terrestre avec éclairage directionnel jour/nuit (diapo 14) — on obtient deux rendus radicalement différents sans reconstruire la géométrie. Cette séparation favorise la réutilisation des modèles et la modularité des moteurs 3D.',
      },
    ],
    keyTakeaway:
      'Un même modèle géométrique peut produire une infinité de rendus visuels en faisant varier sa modélisation radiométrique (matériaux, textures, lumières).',
    slideRef: 'Diapositives 11–14',
  },
  {
    id: 'ex-ch1-04',
    chapterId: 'ch1',
    number: 4,
    title: 'Acquisition du réel vs création logicielle : échantillonnage, trous et aliasing',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt:
      'Pour construire le modèle 3D d’une statue historique destinée à un musée virtuel, deux ingénieurs hésitent entre la **numérisation par scanner 3D** (acquisition du réel) et la **modélisation manuelle** sous logiciel 3D.',
    subQuestions: [
      'Définissez la modélisation au sens informatique (diapositive 15) et citez les cinq logiciels de création/traitement 3D mentionnés dans le cours.',
      'Comparez les avantages et les limites des deux approches (acquisition du réel vs création directe) dans le contexte d’une statue patrimoniale.',
      'Expliquez rigoureusement pourquoi la numérisation 3D (passage du continu au discret) engendre deux artefacts précis : les **trous** et l’**aliassage (*aliasing*)**, en illustrant chacun par un exemple concret.',
    ],
    hint:
      'Pour les trous, pensez aux zones cachées ou creuses inaccessibles au faisceau du scanner ; pour l’aliasing, reliez-le au théorème de Nyquist-Shannon ($f_e \\ge 2 f_{\\max}$).',
    solution: [
      {
        heading: '1. Définition de la modélisation et logiciels du cours',
        text: 'La modélisation consiste à **créer dans la mémoire de la machine les structures de données définissant les objets constituant la scène avec des primitives** (cube, sphère, maillage polygonal). Les outils cités à la diapositive 16 sont : **Maya**, **Blender**, **3DSMax**, **Z-Brush** et **Meshlab**.',
      },
      {
        heading: '2. Comparaison pour une statue patrimoniale',
        text: 'L’**acquisition du réel** (caméras, appareils photographiques en photogrammétrie, scanners 3D laser) capture fidèlement les micro-détails millimétriques d’une œuvre existante (ex. le *David* de Michel-Ange, diapo 9), ce qui serait extrêmement long et approximatif en création manuelle. En revanche, la **création logicielle** offre un maillage propre, léger et sans défauts de capture, indispensable pour des objets imaginaires ou des pièces CAO qui n’existent pas encore.',
      },
      {
        heading: '3. Origine des trous et de l’aliasing (continu → discret)',
        text: 'Le monde physique est **continu**, tandis que le scanner enregistre un nombre fini de mesures **discrètes**. Deux artefacts en découlent : (1) Les **trous** apparaissent dans les cavités profondes, sous les bras ou derrière des replis occultés que le rayon laser n’a jamais pu atteindre. (2) L’**aliassage (*aliasing*)** survient lorsque la résolution spatiale du scanner est trop faible devant les fines gravures de la statue ($f_e < 2 f_{\\max}$) : les micro-reliefs disparaissent ou se transforment en marches d’escalier et ondulations parasites.',
        latex: String.raw`\text{Condition sans aliasing (Nyquist-Shannon)} : \quad f_e \ge 2 f_{\max}`,
      },
    ],
    keyTakeaway:
      'En pratique, on combine souvent les deux approches : numérisation par scanner 3D, suivie d’un nettoyage et rebouchage des trous dans un logiciel comme Meshlab ou Z-Brush.',
    slideRef: 'Diapositives 9, 15 et 16',
  },
  {
    id: 'ex-ch1-05',
    chapterId: 'ch1',
    number: 5,
    title: 'Les cinq composantes de la visualisation (rendu)',
    category: 'Question de cours',
    difficulty: 'moyen',
    estimatedMinutes: 10,
    prompt:
      'La diapositive 17 identifie **cinq piliers fondamentaux** de l’étape de visualisation (rendu). Présentez de manière rigoureuse chacun de ces cinq éléments.',
    subQuestions: [
      'Expliquez le rôle exact de chacune des cinq composantes dans la production d’une image 2D.',
      'Associez à chaque composante au moins un phénomène physique ou un algorithme concret de synthèse d’images.',
      'Expliquez brièvement ce qui se produirait visuellement dans une scène 3D si la composante **Visibilité** était omise.',
    ],
    hint:
      'Les 5 composantes sont : Matériaux et texture, Échantillonnage des couleurs, Éclairement, Visibilité, Effets spéciaux.',
    solution: [
      {
        heading: '1 & 2. Rôles et exemples pour chacun des cinq piliers',
        text: '1. **Matériaux utilisés et texture** : décrivent la réponse optique des surfaces (mat, brillant, métallique, transparent) et plaquent des motifs 2D/procéduraux (*texture mapping* de la Terre, diapo 14). 2. **Échantillonnage des couleurs** : discrétise l’image continue projetée en pixels et corrige le crénelage (sur-échantillonnage SSAA, Ch. 3). 3. **Éclairement** : calcule la lumière reçue et réfléchie vers la caméra (modèle local de Phong, lancer de rayons global, Ch. 6). 4. **Visibilité** : détermine quelle surface est au premier plan pour chaque pixel (Z-buffer, algorithme du peintre, arbre BSP, Ch. 5). 5. **Effets spéciaux** : simule des phénomènes complexes non réduits à des surfaces opaques (brouillard, fumée, feu par particules, profondeur de champ, transparence, caustiques).',
      },
      {
        heading: '3. Conséquence de l’absence de gestion de la visibilité',
        text: 'Si la composante **Visibilité** est absente, les polygones s’affichent dans l’ordre arbitraire de leur stockage en mémoire : des objets situés à l’arrière-plan recouvrent des objets pourtant plus proches de la caméra, et les faces arrière d’un objet peuvent écraser ses faces avant, rendant la scène totalement incohérente sur le plan spatial.',
      },
    ],
    keyTakeaway:
      'Les cinq composantes de la diapositive 17 constituent la feuille de route conceptuelle de tout moteur de rendu 3D.',
    slideRef: 'Diapositive 17',
  },
  {
    id: 'ex-ch1-06',
    chapterId: 'ch1',
    number: 6,
    title: 'Hiérarchie des cinq niveaux de complexité d’une scène',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 10,
    prompt:
      'Les diapositives 6 à 10 introduisent une progression en **cinq niveaux de complexité** pour les scènes en synthèse d’images. Analysez cette hiérarchie en complétant mentalement le tableau ci-dessous.',
    dataTable: {
      caption: 'Progression des niveaux de complexité à analyser (Diapositives 6–10)',
      headers: ['Niveau', 'Intitulé du cours', 'Dimension dominante', 'Données ajoutées par rapport au niveau précédent'],
      rows: [
        ['1', 'Graphes et diagrammes 2D', '2D ($x, y$)', 'À compléter'],
        ['2', 'Dessin 2D', '2D ($x, y$)', 'À compléter'],
        ['3', 'Dessin 3D', '3D ($x, y, z$)', 'À compléter'],
        ['4', 'Dessin 3D avec rendu réaliste', '3D + Optique', 'À compléter'],
        ['5', 'Animation', '3D + Temps ($t$)', 'À compléter'],
      ],
    },
    subQuestions: [
      'Précisez, pour chaque passage d’un niveau au suivant, les nouvelles données et les nouveaux problèmes algorithmiques introduits.',
      'Donnez pour chacun des cinq niveaux un exemple concret issu du cours (ou d’une application industrielle).',
    ],
    hint:
      'Identifiez bien le saut qualitatif à chaque échelon : courbes $\\to$ surfaces remplies 2D $\\to$ profondeur $z$ et projection $\\to$ physique de la lumière et des matériaux $\\to$ temps $t$.',
    solution: [
      {
        heading: 'Niveau 1 → Niveau 2 (Graphes 2D → Dessin 2D)',
        text: 'Le **Niveau 1** (ex. courbe d’endettement 1994–2006, évolution du chômage) repose sur des séries de points reliés dans un repère cartésien 2D. Le **Niveau 2** (ex. disque/carré/triangle, paysage sous *Paint*) ajoute le remplissage de régions 2D, les contours, les palettes de couleurs et la superposition plane de couches.',
      },
      {
        heading: 'Niveau 2 → Niveau 3 (Dessin 2D → Dessin 3D)',
        text: 'Le **Niveau 3** (ex. primitives volumiques vertes, pelleteuses 3D stylisées) ajoute la troisième coordonnée spatiale $z$, la modélisation de volumes, la **caméra virtuelle**, la **projection perspective**, l’**élimination des parties cachées** et un ombrage simple.',
      },
      {
        heading: 'Niveau 3 → Niveau 4 (Dessin 3D → Dessin 3D avec rendu réaliste)',
        text: 'Le **Niveau 4** (ex. tête du *David* de Michel-Ange, Lamborghini Murciélago) introduit une géométrie très fine, des **textures**, des **matériaux physiques complexes** (peinture métallisée, verre transparent, sol miroir), des reflets environnementaux et un éclairage réaliste.',
      },
      {
        heading: 'Niveau 4 → Niveau 5 (Rendu réaliste → Animation)',
        text: 'Le **Niveau 5** ajoute la **dimension temporelle $t$** : positions, orientations, déformations de maillages, trajectoires de caméra et paramètres d’éclairage deviennent des fonctions du temps $f(t)$, nécessitant de calculer des dizaines d’images cohérentes par seconde (ou des milliers d’images pour un film).',
      },
    ],
    keyTakeaway:
      'Passer du niveau 1 au niveau 5 multiplie de plusieurs ordres de grandeur le volume de données en mémoire et la puissance de calcul requise.',
    slideRef: 'Diapositives 6–10',
  },
  {
    id: 'ex-ch1-07',
    chapterId: 'ch1',
    number: 7,
    title: 'Compromis Style vs Interactivité : calcul des budgets temporels',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt:
      'La diapositive 24 souligne que la qualité recherchée s’articule autour du **Style** (réalisme / rendu expressif) et de l’**Interactivité** (processus rapide). On compare trois productions graphiques : un **jeu vidéo sur console** ($60\\text{ fps}$), un **simulateur en réalité virtuelle** ($90\\text{ fps}$ en stéréoscopie, soit 2 vues par trame) et un **film d’animation CGI** ($24\\text{ images/s}$ calculé hors-ligne à raison de $45\\text{ minutes}$ par image sur une ferme de calcul).',
    givenLatex: String.raw`\Delta t_{\text{frame}} = \frac{1000}{\text{FPS}}\text{ (ms)}`,
    subQuestions: [
      'Calculez le budget temporel maximal par image $\\Delta t_{\\text{frame}}$ (en ms) pour le jeu vidéo ($60\\text{ fps}$) et pour le simulateur VR ($90\\text{ fps}$), ainsi que le budget moyen **par œil** en VR.',
      'Calculez le temps de calcul total (en heures et en jours) nécessaire pour rendre **1 minute** du film d’animation CGI sur une seule machine.',
      'Déduisez de ces ordres de grandeur pourquoi le réalisme physique complet (lancer de rayons multi-rebonds) et l’interactivité temps réel constituent un **compromis fondamental**.',
    ],
    hint:
      'Pour la VR stéréoscopique, une image complète comprend deux rendus (œil gauche + œil droit) dans la même fenêtre temporelle de $\\frac{1000}{90}\\text{ ms}$. Pour le film, calculez d’abord le nombre d’images dans $60\\text{ secondes}$ à $24\\text{ images/s}$.',
    solution: [
      {
        heading: '1. Budgets temps réel (Jeu 60 fps et VR 90 fps)',
        text: 'On applique la relation $\\Delta t_{\\text{frame}} = 1000 / \\text{FPS}$ :',
        latex: String.raw`\begin{aligned} \Delta t_{60\text{ fps}} &= \frac{1000}{60} \approx 16{,}67\text{ ms / image} \\ \Delta t_{90\text{ fps (VR)}} &= \frac{1000}{90} \approx 11{,}11\text{ ms / image complète} \\ \Delta t_{\text{par œil (VR)}} &= \frac{11{,}11}{2} \approx 5{,}56\text{ ms / vue} \end{aligned}`,
      },
      {
        heading: '2. Temps de calcul hors-ligne pour 1 minute de film CGI',
        text: 'Une minute de film à $24\\text{ images/s}$ contient $N = 60 \\times 24 = 1\\,440\\text{ images}$. À $45\\text{ minutes}$ ($0{,}75\\text{ h}$) par image :',
        latex: String.raw`T_{\text{total}} = 1\,440 \times 0{,}75\text{ h} = 1\,080\text{ heures} = \frac{1\,080}{24} = 45\text{ jours sur une seule machine}`,
      },
      {
        heading: '3. Analyse du compromis Style vs Interactivité',
        text: 'Le rapport entre le temps alloué à une image de cinéma ($45\\text{ min} = 2\\,700\\,000\\text{ ms}$) et celui alloué à une vue VR ($5{,}56\\text{ ms}$) dépasse un facteur **$485\\,000$** ! En temps réel, on privilégie donc des algorithmes rapides sur GPU (rastérisation, approximations locales, pré-calculs) quitte à sacrifier une part de photoréalisme ; hors-ligne, on privilégie la fidélité physique maximale (lancer de rayons, illumination globale) au prix de fermes de rendu massives.',
      },
    ],
    keyTakeaway:
      'En synthèse d’images temps réel, chaque milliseconde compte : $16{,}67\\text{ ms}$ à $60\\text{ Hz}$ et $11{,}11\\text{ ms}$ à $90\\text{ Hz}$ (VR).',
    slideRef: 'Diapositives 23 et 24',
  },
  {
    id: 'ex-ch1-08',
    chapterId: 'ch1',
    number: 8,
    title: 'Rendu photoréaliste vs rendu expressif selon le domaine d’application',
    category: 'Comparaison',
    difficulty: 'difficile',
    estimatedMinutes: 10,
    prompt:
      'On entend souvent dire que le seul objectif ultime de la synthèse d’images est le **photoréalisme parfait**. Discutez de manière critique cette affirmation en vous appuyant sur les six domaines d’application du cours (diapositives 18 à 24).',
    subQuestions: [
      'Définissez la différence entre **rendu photoréaliste** et **rendu expressif (non photoréaliste / NPR)**.',
      'Citez **trois applications du cours** où le rendu expressif est scientifiquement ou ergonomiquement **préférable** au photoréalisme, en justifiant chaque choix.',
      'Citez **deux applications du cours** où le photoréalisme reste au contraire primordial.',
    ],
    hint:
      'Revenez à la diapositive 3 (motivation cognitive : efficacité à communiquer des idées complexes) et examinez les illustrations des diapositives 18, 19, 20 et 21.',
    solution: [
      {
        heading: '1. Photoréalisme vs rendu expressif',
        text: 'Le **photoréalisme** cherche à simuler fidèlement les lois physiques de la lumière afin que l’image soit indiscernable d’une photographie réelle. Le **rendu expressif** (*Non-Photorealistic Rendering*, NPR) s’affranchit volontairement de la fidélité photographique pour accentuer la structure, hiérarchiser l’information ou adopter un style artistique/technique.',
      },
      {
        heading: '2. Trois domaines où le rendu expressif surpasse le photoréalisme',
        text: '1. **Imagerie médicale et visualisation scientifique (diapo 19)** : colorer artificiellement les structures cérébrales ou représenter une protéine en rubans/sphères rend immédiatement lisibles des phénomènes invisibles qu’un rendu réaliste des tissus masquerait. 2. **CAO électronique et mécanique (diapo 20)** : sur un routage PCB ou un plan technique, des couleurs codées nettes et des arêtes contrastées évitent toute ambiguïté (les reflets réalistes gêneraient la lecture). 3. **Interfaces utilisateur et cartographie (diapo 18)** : une carte routière ou un graphique statistique doit maximiser la clarté cognitive en éliminant tout détail visuel superflu.',
      },
      {
        heading: '3. Deux domaines où le photoréalisme est primordial',
        text: '1. **Effets spéciaux cinématographiques (diapo 21)** : pour intégrer de façon crédible un personnage numérique (comme le T-1000 en métal liquide de *Terminator 2*) dans une prise de vue réelle, le photoréalisme optique (reflets, ombres, grain) est indispensable. 2. **Architecture, design automobile et simulation de vol réaliste (diapos 9 et 22)** : la validation esthétique d’un véhicule (Lamborghini) ou l’entraînement réaliste d’un pilote exigent un rendu visuellement fidèle à la réalité.',
      },
    ],
    keyTakeaway:
      'La bonne qualité d’une image de synthèse se mesure à son **adéquation à l’usage** (efficacité cognitive ou crédibilité visuelle), et non au photoréalisme à tout prix.',
    slideRef: 'Diapositives 3, 9 et 18–24',
  },
  {
    id: 'ex-ch1-09',
    chapterId: 'ch1',
    number: 9,
    title: 'Étude de cas : décomposition complète du projet « Breakout 3D » ou d’un simulateur de vol',
    category: 'Algorithme & Trace',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'Les diapositives 22 et 28 présentent respectivement un **simulateur de vol** (cockpit d’avion de ligne survolant la baie de Sydney) et le projet étudiant M2 IV **« Breakout 3D »** (casse-briques en perspective avec score temps réel). Choisissez le projet **Breakout 3D** (ou le simulateur de vol) et concevez son architecture complète selon les concepts du chapitre 1.',
    subQuestions: [
      'Identifiez les éléments qui relèvent de la **modélisation géométrique** (primitives, repères, caméra).',
      'Identifiez les éléments qui relèvent de la **modélisation radiométrique** (matériaux, textures, sources lumineuses).',
      'Listez les **cinq composantes du rendu** et les contraintes d’**interactivité** à résoudre pour que l’application soit fluide et jouable.',
      'Situez l’application sur l’échelle des **5 niveaux de complexité** (diapos 6–10) en justifiant votre réponse.',
    ],
    hint:
      'Décomposez systématiquement l’application à l’aide des quatre grilles de lecture du chapitre : (1) 3 étapes de la diapo 12, (2) 5 composantes du rendu de la diapo 17, (3) style/interactivité de la diapo 24, (4) niveaux 1 à 5.',
    solution: [
      {
        heading: '1. Modélisation géométrique (exemple Breakout 3D)',
        text: 'Primitives 3D stockées en mémoire : parallélépipèdes (briques disposées en grille 3D, raquette, murs de l’arène), sphère (balle), tore/anneau décoratif ; positions et dimensions de chaque objet dans le repère de la scène ; placement et orientation de la **caméra perspective** (et son *View Plane*) offrant une vue dégagée sur la raquette et les rangées de briques.',
      },
      {
        heading: '2. Modélisation radiométrique',
        text: 'Définition des couleurs et propriétés de matériaux par rangée de briques (bleu, cyan, violet, magenta) et pour la balle (brillance spéculaire pour accentuer la perception de volume), éventuelles textures sur les parois, et placement d’une ou plusieurs **sources lumineuses** mettant en relief la profondeur de l’arène.',
      },
      {
        heading: '3. Problèmes de rendu et contrainte d’interactivité',
        text: 'Il faut gérer : (1) la **visibilité** (élimination des faces cachées des briques situées derrière la première rangée), (2) l’**éclairement** rapide en temps réel, (3) les **matériaux/textures**, (4) l’**échantillonnage des couleurs** (lissage des arêtes obliques des briques), (5) d’éventuels **effets spéciaux** (particules lors de la destruction d’une brique) et un affichage HUD (`score: 290`). L’**interactivité** impose au minimum $60\\text{ fps}$ ($\\le 16{,}67\\text{ ms/image}$) afin que les déplacements de la raquette et les rebonds/collisions 3D soient instantanément réactifs.',
      },
      {
        heading: '4. Niveau de complexité',
        text: 'Le jeu **Breakout 3D** (comme le simulateur de vol) relève du **Niveau 5 : Animation**, car les positions de la balle, de la raquette, la disparition des briques (et la caméra/l’avion en simulation) évoluent dynamiquement en fonction du temps $t$ et des entrées utilisateur.',
      },
    ],
    keyTakeaway:
      'Tout projet OpenGL/3D (comme ceux des diapositives 26–30) se structure proprement en séparant géométrie, radiométrie, boucle d’animation temps réel et rendu.',
    slideRef: 'Diapositives 10, 12, 17, 22, 24 et 28',
  },
];
