import type { QuizQuestion } from '../../types/course';

export const quizzesCh1: QuizQuestion[] = [
  {
    id: 'q-ch1-01',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Quelle est la définition exacte de la **synthèse d’images** (*Computer Graphics*) donnée dans le cours ?',
    options: [
      'La capture d’une scène physique réelle à l’aide d’un capteur optique numérique.',
      'La génération d’images par le biais d’un ordinateur.',
      'L’amélioration automatique du contraste et la réduction du bruit d’une photographie.',
      'La reconnaissance automatique d’objets dans une séquence vidéo.',
    ],
    correctIndex: 1,
    explanation:
      'Selon la diapositive 2, la synthèse d’images (*Computer Graphics*) est définie comme **la génération d’images par le biais d’un ordinateur** à partir d’une description mathématique et informatique d’une scène.',
    slideRef: 'Diapositive 2',
    tags: ['définition', 'computer graphics'],
  },
  {
    id: 'q-ch1-02',
    chapterId: 'ch1',
    type: 'true-false',
    difficulty: 'facile',
    prompt:
      'Vrai ou Faux : **Toute image numérique est nécessairement une image de synthèse.**',
    options: ['Vrai', 'Faux'],
    correctIndex: 1,
    explanation:
      String.raw`**Faux !** Une photographie prise par un smartphone ou une IRM médicale est une **image numérique** (matrice discrète de pixels), mais ce n’est pas une image de synthèse. En revanche, la réciproque est vraie : toute image de synthèse est une image numérique ($\text{Image de synthèse} \subsetneq \text{Image numérique}$).`,
    slideRef: 'Diapositive 4',
    tags: ['image numérique', 'image de synthèse', 'piège'],
  },
  {
    id: 'q-ch1-03',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      String.raw`À quelle discipline de l’informatique visuelle correspond la transformation $\text{Image} \longrightarrow \text{Description / Interprétation}$ (incluant la reconnaissance de formes) ?`,
    options: [
      'La synthèse d’images',
      'Le traitement d’images',
      'L’analyse d’images (vision par ordinateur)',
      'La modélisation radiométrique',
    ],
    correctIndex: 2,
    explanation:
      String.raw`L’**analyse d’images** (ou *Computer Vision*) prend une image en entrée pour en extraire une description symbolique ou sémantique (reconnaissance de formes, segmentation, détection d’objets). C’est le problème inverse de la synthèse d’images ($\text{Modèle} \to \text{Image}$).`,
    slideRef: 'Diapositive 4',
    tags: ['analyse d’images', 'reconnaissance de formes'],
  },
  {
    id: 'q-ch1-04',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Un algorithme reçoit une photographie bruitée en entrée et produit en sortie une version débruitée et plus nette de cette même image. De quel domaine relève principalement cette opération ?',
    options: [
      'Le traitement d’images ($\\text{Image} \\to \\text{Image}$)',
      'La synthèse d’images ($\\text{Modèle} \\to \\text{Image}$)',
      'L’analyse d’images ($\\text{Image} \\to \\text{Description}$)',
      'La modélisation géométrique',
    ],
    correctIndex: 0,
    explanation:
      String.raw`Le **traitement d’images** (*Image Processing*) opère une transformation $\text{Image} \longrightarrow \text{Image}$ : débruitage, filtrage, amélioration de contraste, compression ou détection de contours.`,
    slideRef: 'Diapositive 4',
    tags: ['traitement d’images', 'disciplines'],
  },
  {
    id: 'q-ch1-05',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Sur le schéma fondamental de la scène 3D (diapositive 5), quels sont les **trois éléments constitutifs minimaux** permettant de calculer une image 2D ?',
    options: [
      'Un maillage 3D, un scanner laser et une imprimante',
      'Un modèle 3D (*3D Model*), une source lumineuse (*Light*) et une caméra (*Camera* + *View Plane*)',
      'Une texture 2D, un algorithme de compression et un écran LCD',
      'Un logiciel de DAO, une base de données d’images et un classifieur',
    ],
    correctIndex: 1,
    explanation:
      'Une scène 3D minimale réunit trois entités : la géométrie (**3D Model**), l’éclairage (**Light**) et le capteur virtuel (**Camera** muni de son **View Plane**). L’absence de l’un de ces trois éléments empêche de former une image 2D ombrée.',
    slideRef: 'Diapositive 5',
    tags: ['scène 3D', 'caméra', 'lumière'],
  },
  {
    id: 'q-ch1-06',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Dans le schéma de la scène 3D, quel rôle joue précisément le **View Plane** (plan de vue) associé à la caméra ?',
    options: [
      'C’est le plan horizontal sur lequel reposent les objets pour recevoir les ombres portées.',
      'C’est le plan 2D quadrillé sur lequel la scène 3D est projetée et discrétisée en pixels pour former l’image 2D.',
      'C’est la surface d’émission de la source lumineuse virtuelle.',
      'C’est le fichier contenant la liste des sommets du maillage fil de fer.',
    ],
    correctIndex: 1,
    explanation:
      'Le **View Plane** (plan de vue ou plan image) constitue la base rectangulaire quadrillée de la pyramide de vision (*frustum*) de la caméra : les rayons de projection y forment l’image 2D discrète.',
    slideRef: 'Diapositive 5',
    tags: ['view plane', 'caméra', 'projection'],
  },
  {
    id: 'q-ch1-07',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Quel classement respecte l’**ordre croissant exact** des cinq niveaux de complexité d’une scène présentés dans le cours ?',
    options: [
      'Dessin 2D → Graphes 2D → Dessin 3D → Animation → Dessin 3D avec rendu réaliste',
      'Graphes et diagrammes 2D → Dessin 2D → Dessin 3D → Dessin 3D avec rendu réaliste → Animation',
      'Graphes et diagrammes 2D → Dessin 3D → Dessin 2D → Dessin 3D avec rendu réaliste → Animation',
      'Modélisation géométrique → Modélisation radiométrique → Dessin 3D → Rendu réaliste → Animation',
    ],
    correctIndex: 1,
    explanation:
      'Les diapositives 6 à 10 construisent progressivement les 5 niveaux : (1) **Graphes et diagrammes 2D**, (2) **Dessin 2D**, (3) **Dessin 3D**, (4) **Dessin 3D avec rendu réaliste**, (5) **Animation** (qui ajoute la dimension temporelle $t$).',
    slideRef: 'Diapositives 6–10',
    tags: ['niveaux de complexité', 'animation'],
  },
  {
    id: 'q-ch1-08',
    chapterId: 'ch1',
    type: 'true-false',
    difficulty: 'facile',
    prompt:
      'Vrai ou Faux : Dans la chaîne synoptique globale de la synthèse d’images, l’étape de **rendu** précède l’étape de **modélisation**.',
    options: ['Vrai', 'Faux'],
    correctIndex: 1,
    explanation:
      String.raw`**Faux.** On doit d’abord construire la représentation interne de la scène avant de pouvoir en calculer une image : $\text{Modélisation} \Longrightarrow (\text{modèles géométriques}) \Longrightarrow \text{Rendu} \Longrightarrow (\text{image 2D de la scène})$.`,
    slideRef: 'Diapositive 11',
    tags: ['étapes', 'pipeline'],
  },
  {
    id: 'q-ch1-09',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Dans la décomposition en trois étapes de la synthèse d’images (diapositive 12), quelle étape fournit **« une vue descriptive de la scène »** (forme et position des objets, placement de la caméra) ?',
    options: [
      'La modélisation géométrique',
      'La modélisation radiométrique',
      'Les algorithmes de rendu',
      'L’échantillonnage des couleurs',
    ],
    correctIndex: 0,
    explanation:
      'La **modélisation géométrique** décrit la forme et la position des objets ainsi que le placement de la caméra ; elle donne une *vue descriptive* (le squelette spatial) de la scène.',
    slideRef: 'Diapositive 12',
    tags: ['modélisation géométrique', 'étapes'],
  },
  {
    id: 'q-ch1-10',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Quelle étape de la synthèse d’images donne **« une vue habillée et colorée de la scène »** en décrivant les matières et la lumière ?',
    options: [
      'La modélisation géométrique',
      'La numérisation laser',
      'La modélisation radiométrique',
      'L’élimination des parties cachées',
    ],
    correctIndex: 2,
    explanation:
      'La **modélisation radiométrique** spécifie les propriétés optiques des matières (couleurs, textures, brillance, transparence) ainsi que les sources lumineuses, fournissant une vue habillée et colorée de la scène.',
    slideRef: 'Diapositive 12',
    tags: ['modélisation radiométrique', 'matières', 'lumière'],
  },
  {
    id: 'q-ch1-11',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Parmi les couples d’algorithmes ci-dessous, lequel cite exactement les deux exemples d’**algorithmes de rendu** mentionnés à la diapositive 12 ?',
    options: [
      'Compression JPEG et filtrage médian',
      'Projection et *ray tracing* (lancer de rayons)',
      'Segmentation K-means et reconnaissance de formes',
      'Tri rapide et arbres rouge-noir',
    ],
    correctIndex: 1,
    explanation:
      'La diapositive 12 précise : *« Les algorithmes de rendu (projection, ray tracing, …) donnent l’image 2D de la scène. »*',
    slideRef: 'Diapositive 12',
    tags: ['rendu', 'projection', 'ray tracing'],
  },
  {
    id: 'q-ch1-12',
    chapterId: 'ch1',
    type: 'true-false',
    difficulty: 'moyen',
    prompt:
      'Vrai ou Faux : Une sphère bleu-violet lisse avec reflet spéculaire et un rendu réaliste de la planète Terre peuvent être générés à partir d’**exactement le même modèle géométrique**.',
    options: ['Vrai', 'Faux'],
    correctIndex: 0,
    explanation:
      '**Vrai !** C’est précisément l’enseignement des diapositives 13 et 14 : un même maillage sphérique fil de fer peut donner deux rendus radicalement différents selon la modélisation radiométrique (matériau uniforme vs placage de texture Terre et éclairage directionnel).',
    slideRef: 'Diapositives 13–14',
    tags: ['texture mapping', 'modèle vs rendu'],
  },
  {
    id: 'q-ch1-13',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Comment le cours définit-il concrètement la **modélisation** du point de vue informatique (diapositive 15) ?',
    options: [
      'Appliquer un filtre anti-crénelage sur le tampon d’image final.',
      'Créer dans la mémoire de la machine les structures de données définissant les objets constituant la scène avec des primitives.',
      'Calculer les intersections entre les rayons lumineux et la caméra.',
      'Projeter les coordonnées d’un fichier vidéo sur un mur CAVE.',
    ],
    correctIndex: 1,
    explanation:
      'Diapositive 15 : la modélisation consiste à *« créer dans la mémoire de la machine les structures de données définissant les objets constituant la scène avec des primitives »* (cube, sphère, maillage polygonal d’un dauphin…).',
    slideRef: 'Diapositive 15',
    tags: ['modélisation', 'primitives'],
  },
  {
    id: 'q-ch1-14',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Lors de l’**acquisition du réel / numérisation** (caméras, appareils photographiques, scanners), quel problème fondamental survient lors du passage du continu au discret, et quels **deux artefacts** provoque-t-il ?',
    options: [
      'Le problème d’illumination globale, provoquant sur-exposition et ombres dures.',
      'Le problème d’échantillonnage, provoquant des **trous** et de l’**aliassage (*aliasing*)**.',
      'Le problème de visibilité, provoquant une inversion des normales et des faces arrière.',
      'Le problème de latence réseau, provoquant une baisse du nombre de FPS.',
    ],
    correctIndex: 1,
    explanation:
      'La numérisation d’un objet continu en un ensemble discret de points soulève le **problème d’échantillonnage** (diapositive 16), qui engendre deux défauts majeurs : des **trous** (zones occultées ou non scannées) et de l’**aliassage (*aliasing*)** (crénelage / perte ou repliement des fins détails).',
    slideRef: 'Diapositive 16',
    tags: ['numérisation', 'échantillonnage', 'trous', 'aliasing'],
  },
  {
    id: 'q-ch1-15',
    chapterId: 'ch1',
    type: 'calculation',
    difficulty: 'difficile',
    prompt:
      'On numérise une surface sculptée présentant de fins motifs périodiques de fréquence spatiale maximale $f_{\\max} = 2{,}5\\text{ cycles/mm}$. D’après le critère de Nyquist-Shannon ($f_e \\ge 2 f_{\\max}$), quelle fréquence d’échantillonnage minimale $f_e$ le scanner doit-il atteindre pour éviter l’aliasing ?',
    options: [
      '$1{,}25\\text{ échantillons/mm}$',
      '$2{,}5\\text{ échantillons/mm}$',
      '$5{,}0\\text{ échantillons/mm}$',
      '$10{,}0\\text{ échantillons/mm}$',
    ],
    correctIndex: 2,
    explanation:
      String.raw`Pour éviter le repliement spectral (aliasing) lors du passage du continu au discret, le théorème de Nyquist-Shannon impose $f_e \ge 2 f_{\max}$. Ici : $f_e \ge 2 \times 2{,}5 = 5{,}0\text{ échantillons/mm}$ (soit un pas de mesure d’au plus $0{,}2\text{ mm}$).`,
    slideRef: 'Diapositive 16',
    tags: ['nyquist', 'échantillonnage', 'calcul'],
  },
  {
    id: 'q-ch1-16',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Parmi les logiciels suivants, lequel **n’appartient pas** à la liste d’outils de création/modélisation 3D citée à la diapositive 16 ?',
    options: ['Maya', 'Blender', 'Z-Brush', 'PostgreSQL'],
    correctIndex: 3,
    explanation:
      'La diapositive 16 cite explicitement **Maya**, **Blender**, **3DSMax**, **Z-Brush** et **Meshlab** comme outils de création et de traitement de modèles 3D. PostgreSQL est un système de gestion de bases de données relationnelles.',
    slideRef: 'Diapositive 16',
    tags: ['logiciels 3D', 'création'],
  },
  {
    id: 'q-ch1-17',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'La diapositive 17 recense **cinq composantes fondamentales de la visualisation (rendu)**. Laquelle de ces propositions est un **intrus** qui ne figure PAS dans cette liste ?',
    options: [
      'Matériaux utilisés et texture',
      'Échantillonnage des couleurs',
      'Visibilité et éclairement',
      'Reconnaissance de formes et numérisation laser',
    ],
    correctIndex: 3,
    explanation:
      'Les 5 piliers de la visualisation (rendu) sont : (1) **Matériaux utilisés et texture**, (2) **Échantillonnage des couleurs**, (3) **Éclairement**, (4) **Visibilité**, (5) **Effets spéciaux**. La reconnaissance de formes relève de l’analyse d’images, et la numérisation laser de la modélisation par acquisition.',
    slideRef: 'Diapositive 17',
    tags: ['visualisation', 'rendu', '5 composantes'],
  },
  {
    id: 'q-ch1-18',
    chapterId: 'ch1',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Dans les domaines d’application de la synthèse d’images, à quoi correspond un système immersif **CAVE** (*Cave Automatic Virtual Environment*) ?',
    options: [
      'Une méthode de conception de circuits imprimés en CAO électronique.',
      'Une salle de réalité virtuelle dont les murs et le sol reçoivent la projection synchronisée d’un environnement 3D entourant l’utilisateur.',
      'Un format de fichier compressé pour l’imagerie médicale IRM.',
      'Un algorithme de rendu hors-ligne utilisé dans *Terminator 2*.',
    ],
    correctIndex: 1,
    explanation:
      'Illustré à la diapositive 23 (**Réalité virtuelle et augmentée**), un système **CAVE** projette des images 3D synchronisées sur les parois et le sol d’une salle afin d’immerger l’utilisateur debout à l’échelle 1.',
    slideRef: 'Diapositive 23',
    tags: ['réalité virtuelle', 'CAVE', 'applications'],
  },
  {
    id: 'q-ch1-19',
    chapterId: 'ch1',
    type: 'calculation',
    difficulty: 'moyen',
    prompt:
      'Pour assurer une bonne **interactivité** sans inconfort visuel, une application de réalité virtuelle impose une cadence de $90\\text{ images par seconde}$ ($90\\text{ fps}$). Quel est le temps maximal $\\Delta t_{\\text{frame}}$ disponible pour calculer une image complète ?',
    options: [
      'Environ $11{,}11\\text{ ms}$',
      'Environ $16{,}67\\text{ ms}$',
      'Environ $33{,}33\\text{ ms}$',
      'Environ $90{,}00\\text{ ms}$',
    ],
    correctIndex: 0,
    explanation:
      String.raw`Le budget temporel par image vaut $\Delta t_{\text{frame}} = \frac{1000}{\text{FPS}}$. Pour $\text{FPS} = 90$ : $\Delta t_{\text{frame}} = \frac{1000}{90} \approx 11{,}11\text{ ms}$ (contre $16{,}67\text{ ms}$ à $60\text{ fps}$ et $33{,}33\text{ ms}$ à $30\text{ fps}$). Cette contrainte drastique illustre le compromis réalisme / interactivité.`,
    slideRef: 'Diapositives 23–24',
    tags: ['interactivité', 'temps réel', 'FPS', 'calcul'],
  },
  {
    id: 'q-ch1-20',
    chapterId: 'ch1',
    type: 'true-false',
    difficulty: 'difficile',
    prompt:
      'Vrai ou Faux : En synthèse d’images, le **rendu photoréaliste** constitue toujours la qualité optimale recherchée, quelle que soit l’application (imagerie médicale, CAO, schémas techniques ou jeux vidéo).',
    options: ['Vrai', 'Faux'],
    correctIndex: 1,
    explanation:
      '**Faux !** La diapositive 24 distingue explicitement deux styles : le **réalisme** et le **rendu expressif** (non photoréaliste). Dans de nombreux domaines (segmentation anatomique en fausses couleurs en imagerie médicale, routage PCB en CAO, cartes routières ou jeux stylisés), le rendu expressif offre une bien meilleure lisibilité cognitive qu’un rendu photoréaliste.',
    slideRef: 'Diapositives 18–20 et 24',
    tags: ['style', 'rendu expressif', 'réalisme'],
  },
];
