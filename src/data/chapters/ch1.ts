import type { Chapter } from '../../types/course';

export const ch1: Chapter = {
  id: 'ch1',
  number: 1,
  slug: 'introduction',
  title: 'Introduction à la Synthèse d’Images',
  shortTitle: 'Introduction',
  subtitle:
    'Définition du domaine, distinction des disciplines de l’imagerie, anatomie d’une scène 3D, étapes du pipeline, modélisation, rendu et compromis qualité/interactivité.',
  sourcePdf: '1.Introduction SIM.pptx.pdf',
  slideCount: 30,
  estimatedMinutes: 35,
  keywords: [
    'Computer Graphics',
    'Image numérique',
    'Analyse d’images',
    'Traitement d’images',
    'Scène 3D',
    'View Plane',
    'Modélisation géométrique',
    'Modélisation radiométrique',
    'Rendu',
    'Échantillonnage',
    'Aliasing',
    'CAO / CFAO',
    'Réalité virtuelle',
  ],
  objectives: [
    'Définir précisément la synthèse d’images et la distinguer du traitement d’images et de l’analyse d’images (vision par ordinateur).',
    'Identifier les trois constituants indispensables d’une scène 3D (modèle 3D, source lumineuse, caméra et plan de vue) ainsi que les cinq niveaux de complexité.',
    'Expliquer la chaîne complète de production d’une image de synthèse en distinguant modélisation géométrique, modélisation radiométrique et algorithmes de rendu.',
    'Comparer les deux approches de modélisation (acquisition du réel vs création logicielle) et expliquer l’origine des trous et de l’aliasing.',
    'Énumérer les cinq piliers de la visualisation (rendu), les six grands domaines d’application et analyser le compromis fondamental entre style (réalisme/expressivité) et interactivité.',
  ],
  examChecklist: [
    'Savoir donner la définition exacte : « la génération d’images par le biais d’un ordinateur » (Computer Graphics).',
    'Ne jamais confondre les flux Entrée/Sortie : Synthèse (Modèle → Image), Analyse (Image → Description), Traitement (Image → Image) ; retenir que toute image de synthèse est numérique mais pas l’inverse.',
    'Connaître les 3 éléments minimaux d’une scène 3D (Modèle 3D, Lumière, Caméra + View Plane) et l’ordre exact des 5 niveaux de complexité.',
    'Distinguer modélisation géométrique (vue descriptive : forme, position, caméra) et modélisation radiométrique (vue habillée et colorée : matières, lumière), puis montrer qu’un même maillage peut produire deux rendus différents (sphère ombrée vs planète Terre).',
    'Maîtriser les deux artefacts de la numérisation 3D (passage continu → discret) : trous et aliassage (aliasing), ainsi que les logiciels cités (Maya, Blender, 3DSMax, Z-Brush, Meshlab).',
    'Restituer les 5 composantes du rendu (matériaux/textures, échantillonnage des couleurs, éclairement, visibilité, effets spéciaux) et les 6 domaines d’application.',
    'Argumenter le compromis entre style (photoréalisme vs rendu expressif) et interactivité (temps réel vs calcul hors-ligne).',
  ],
  lab: {
    labId: 'lab-ch1-scene-pipeline',
    title: 'Du Modèle 3D à l’Image 2D',
    subtitle:
      'Manipulez la caméra, la lumière, les étapes de modélisation/rendu et la résolution d’échantillonnage pour observer la naissance de l’image 2D et de l’aliasing.',
    slideRefs: 'Diapositives 5, 11–17 et 24',
    objectives: [
      'Observer le lien direct entre la scène 3D (modèle, lumière, caméra/View Plane) et l’image 2D projetée.',
      'Comparer sur un même maillage les rendus fil de fer, ombré simple et texturé (sphère vs Terre).',
      'Constater visuellement l’apparition de l’aliasing lorsque la fréquence d’échantillonnage spatial diminue.',
    ],
  },
  sections: [
    {
      id: 'ch1-definition-disciplines',
      title: 'Définition, motivation et disciplines de l’imagerie',
      slideRange: 'Diapositives 1–4',
      summary:
        'Situer la synthèse d’images dans le paysage de l’informatique visuelle et clarifier ses frontières avec le traitement et l’analyse d’images.',
      blocks: [
        {
          type: 'paragraph',
          text: 'La **synthèse d’images** (*Computer Graphics*) se définit précisément comme **la génération d’images par le biais d’un ordinateur**. Contrairement à la photographie ou à la vidéographie qui capturent une scène physique existante à l’aide d’un capteur optique, la synthèse d’images calcule algorithmiquement une image 2D à partir d’une description mathématique et informatique abstraite d’une scène (géométrie des objets, matériaux, sources lumineuses et caméra virtuelle).',
        },
        {
          type: 'paragraph',
          text: 'Sur le plan cognitif, la motivation majeure de cette discipline tient à l’efficacité exceptionnelle du système visuel humain : **l’image est un moyen privilégié de communication et une source d’informations extrêmement importante**. Dans de nombreux contextes scientifiques, médicaux ou industriels, l’image constitue même le seul moyen efficace de transmettre des idées complexes ou de rendre perceptibles des phénomènes invisibles, microscopiques (structure moléculaire), gigantesques (astrophysique), dangereux (simulations de vol ou nucléaires) ou encore inexistants (prototypes architecturaux et CAO).',
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Relation entre image de synthèse et image numérique',
          body: [
            'Une **image numérique** est une représentation discrète d’une image sous forme d’une matrice finie de pixels, quelle que soit son origine (appareil photo numérique, scanner médical, satellite ou ordinateur).',
            String.raw`Une **image de synthèse** est produite par calcul informatique. Par conséquent, **toute image de synthèse est une image numérique**, mais la réciproque est fausse : $\text{Image de synthèse} \subsetneq \text{Image numérique}$.`,
          ],
        },
        {
          type: 'paragraph',
          text: 'Dans l’écosystème de l’informatique visuelle (Master 2 IV), il est indispensable de distinguer la **synthèse d’images** de deux disciplines voisines et complémentaires : l’**analyse d’images** (reconnaissance de formes, vision par ordinateur) et le **traitement d’image**. Ces trois domaines se caractérisent rigoureusement par la nature de leurs données d’entrée et de sortie.',
        },
        {
          type: 'diagram',
          diagramId: 'ch1-disciplines-cycle',
          title: 'Cycle des trois disciplines de l’informatique visuelle',
          caption:
            'Articulation entre **Synthèse d’images** ($\\text{Modèle} \\to \\text{Image}$), **Analyse d’images** ($\\text{Image} \\to \\text{Description}$) et **Traitement d’images** ($\\text{Image} \\to \\text{Image}$).',
          slideRef: 'Diapositive 4',
        },
        {
          type: 'table',
          id: 'tab-ch1-disciplines',
          caption: 'Comparaison des trois grandes disciplines de l’imagerie informatique',
          stickyFirstCol: true,
          headers: ['Discipline', 'Entrée', 'Sortie', 'Objectif principal', 'Exemples typiques'],
          rows: [
            [
              '**Synthèse d’images** (*Computer Graphics*)',
              'Description / Modèle mathématique de la scène',
              'Image numérique 2D',
              'Calculer une représentation visuelle à partir d’un modèle virtuel',
              'Jeux vidéo 3D, films d’animation, simulateurs, CAO',
            ],
            [
              '**Analyse d’images** (*Computer Vision*)',
              'Image numérique 2D (ou séquence vidéo)',
              'Description symbolique / Interprétation',
              'Extraire du sens, mesurer ou identifier le contenu d’une image',
              'Reconnaissance de formes, détection de visages, segmentation médicale',
            ],
            [
              '**Traitement d’images** (*Image Processing*)',
              'Image numérique 2D',
              'Image numérique 2D transformée',
              'Améliorer, restaurer, filtrer ou compresser une image',
              'Débruitage, accentuation de contraste, détection de contours, compression JPEG',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Piège classique d’examen : ne pas inverser synthèse et analyse',
          body: [
            'En synthèse d’images, le problème est **direct** : on connaît la géométrie et les lumières, et l’on calcule l’image projetée. En analyse d’images (vision par ordinateur), le problème est **inverse** : à partir des pixels d’une image, on cherche à reconstruire ou reconnaître les formes de la scène.',
            'Attention également à la formulation Vrai/Faux : *« Toute image numérique est une image de synthèse »* est **FAUX** (une photographie numérique n’est pas une image de synthèse).',
          ],
        },
      ],
    },
    {
      id: 'ch1-anatomie-scene-complexite',
      title: 'Anatomie d’une scène 3D et niveaux de complexité',
      slideRange: 'Diapositives 5–10',
      summary:
        'Comprendre les constituants minimaux d’une scène virtuelle et la progression des cinq niveaux de complexité en infographie.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Pour produire une image 2D à partir d’un monde virtuel tridimensionnel, le paradigme fondamental de la synthèse d’images repose sur la définition d’une **scène 3D** composée au minimum de trois entités coopérant au sein du pipeline de rendu :',
        },
        {
          type: 'list',
          ordered: true,
          title: 'Les trois composants indispensables d’une scène 3D (Diapositive 5)',
          items: [
            '**Les objets ou modèles 3D (*3D Model*)** : définissent la géométrie dans l’espace (par exemple un cube représenté initialement en fil de fer ou *wireframe*) ainsi que leurs propriétés de surface.',
            '**La ou les sources lumineuses (*Light*)** : apportent l’énergie lumineuse qui éclaire les surfaces, crée des nuances d’ombrage différentes selon l’orientation des faces et génère des ombres portées.',
            '**La caméra virtuelle (*Camera*) et son plan de vue (*View Plane*)** : modélisent le point de vue de l’observateur par une pyramide de vision (*frustum*) orientée vers la scène. Le **plan de vue (*View Plane*)** est la fenêtre 2D quadrillée sur laquelle la scène 3D est projetée et discrétisée en pixels pour former l’**image 2D** finale.',
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch1-scene-to-image',
          title: 'Passage de la scène 3D à l’image 2D',
          caption:
            'La scène 3D réunit le **modèle 3D**, la **lumière** et la **caméra** dotée de son **View Plane**. Après projection, élimination des faces cachées et ombrage, on obtient une **image 2D** dont les faces présentent des niveaux de gris différenciés.',
          slideRef: 'Diapositive 5',
        },
        {
          type: 'paragraph',
          text: 'Toutes les applications infographiques ne mobilisent pas la même richesse géométrique, optique ou temporelle. Le cours classe les scènes selon **cinq niveaux de complexité croissants**, allant de la simple représentation graphique bidimensionnelle jusqu’à l’animation dynamique complète.',
        },
        {
          type: 'table',
          id: 'tab-ch1-niveaux-complexite',
          caption: 'Les cinq niveaux de complexité d’une scène en synthèse d’images (Diapositives 6–10)',
          stickyFirstCol: true,
          headers: ['Niveau', 'Catégorie', 'Caractéristiques principales', 'Illustrations du cours'],
          rows: [
            [
              '**Niveau 1**',
              'Graphes et diagrammes 2D',
              'Tracé de courbes mathématiques ou statistiques dans un repère cartésien 2D, axes gradués, légendes.',
              'Courbe polynomiale 2D, graphique économique multi-courbes (taux d’endettement 1994–2006), courbe d’évolution du nombre de chômeurs.',
            ],
            [
              '**Niveau 2**',
              'Dessin 2D',
              'Primitives géométriques 2D remplies (disques, carrés, triangles), contours, composition plane sans profondeur physique.',
              'Primitives colorées simples (disque rouge, carré bleu, triangle vert) ; paysage 2D dessiné sous logiciel raster (*Microsoft Paint*).',
            ],
            [
              '**Niveau 3**',
              'Dessin 3D',
              'Primitives et maillages volumiques dans l’espace $(x, y, z)$, projection perspective et ombrage simple.',
              'Primitives volumiques vertes (pavé, sphère, cylindre, prisme) ; pelleteuses 3D stylisées (version argile grise et version jaune cartoon avec ombre simple).',
            ],
            [
              '**Niveau 4**',
              'Dessin 3D avec rendu réaliste',
              'Haute densité géométrique, matériaux physiques complexes, reflets spéculaires et environnementaux, transparence, éclairage réaliste.',
              'Tête sculptée du *David* de Michel-Ange (projet *Digital Michelangelo*) ; Lamborghini Murciélago jaune avec peinture métallisée, reflet miroir au sol et pare-brise transparent.',
            ],
            [
              '**Niveau 5**',
              'Animation',
              'Introduction de la dimension temporelle $t$ : géométrie, caméra, matériaux et lumières évoluent au fil d’une séquence d’images.',
              'Séquences animées (cinéma d’animation, cinématiques, simulations dynamiques temps réel).',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Hiérarchie cumulative des cinq niveaux',
          body: [
            'Chaque niveau ajoute une couche de données et d’algorithmes au précédent : passage des courbes abstraites (1) aux régions planes remplies (2), puis à la troisième dimension spatiale et la visibilité (3), puis à la simulation optique avancée de la lumière et des matériaux (4), et enfin à l’évolution dans le temps $t$ (5).',
          ],
        },
      ],
    },
    {
      id: 'ch1-etapes-pipeline',
      title: 'Les étapes de la synthèse d’images',
      slideRange: 'Diapositives 11–14',
      summary:
        'Maîtriser le schéma synoptique Modélisation → Rendu et sa décomposition opérationnelle en trois volets complémentaires.',
      blocks: [
        {
          type: 'paragraph',
          text: 'D’un point de vue macroscopique (diapositive 11), la fabrication d’une image de synthèse suit une chaîne séquentielle à **deux grands processus** séparés par des représentations intermédiaires : la **modélisation** construit les *modèles géométriques*, puis le **rendu** transforme ces modèles en une *image 2D de la scène*.',
        },
        {
          type: 'formula',
          id: 'form-ch1-pipeline-macro',
          title: 'Chaîne macroscopique de la synthèse d’images',
          latex: String.raw`\boxed{\text{Modélisation}} \Longrightarrow \big(\text{modèles géométriques}\big) \Longrightarrow \boxed{\text{Rendu}} \Longrightarrow \big(\text{image 2D de la scène}\big)`,
          note: 'Les rectangles à angles droits désignent des processus algorithmiques et les blocs entre parenthèses représentent les structures de données ou résultats produits.',
        },
        {
          type: 'diagram',
          diagramId: 'ch1-pipeline-steps',
          title: 'Pipeline des étapes de la synthèse d’images',
          caption:
            'Articulation entre la chaîne macroscopique (diapo 11) et la décomposition opérationnelle en trois étapes (diapo 12) : **modélisation géométrique**, **modélisation radiométrique** et **algorithmes de rendu**.',
          slideRef: 'Diapositives 11–12',
        },
        {
          type: 'steps',
          title: 'Décomposition opérationnelle en trois étapes (Diapositive 12)',
          steps: [
            {
              label: '1. La modélisation géométrique — Vue descriptive de la scène',
              detail:
                'Définit la **forme** et la **position** de chaque objet dans l’espace 3D, ainsi que le **placement de la caméra**. Elle fournit le « squelette » spatial de la scène, sans encore préciser l’apparence optique des surfaces.',
            },
            {
              label: '2. La modélisation radiométrique — Vue habillée et colorée de la scène',
              detail:
                'Associe aux objets géométriques la **description des matières** (couleurs, textures, brillance, transparence) et les caractéristiques des **sources de lumière**. Elle habille le squelette géométrique pour décrire les interactions lumière–matière.',
            },
            {
              label: '3. Les algorithmes de rendu — Production de l’image 2D',
              detail:
                'Exploitent conjointement les descriptions géométrique et radiométrique pour calculer la couleur de chaque pixel de l’image 2D finale, via des approches telles que la **projection** (rastérisation) ou le **lancer de rayons (*ray tracing*)**.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Exemple fondamental du cours : un même modèle géométrique, deux rendus distincts (Diapos 13–14)',
          body: [
            '**Point de départ identique (Modèle)** : un maillage fil de fer (*wireframe*) d’une sphère discrétisée selon une grille de méridiens et de parallèles (quadrilatères convergeant vers les pôles).',
            '**Rendu 1 (ombrage simple — diapo 13)** : en appliquant un matériau uniforme bleu-violet brillant et une source lumineuse, le rendu produit une sphère lisse dotée d’un point de brillance spéculaire blanc (illumination locale de type Phong).',
            '**Rendu 2 (placage de texture — diapo 14)** : en conservant exactement le **même maillage sphérique** mais en modifiant la modélisation radiométrique par un **placage de texture (*texture mapping*)** représentant les continents, les océans et les nuages avec un éclairage directionnel jour/nuit, on obtient un rendu réaliste de la **planète Terre**.',
            '**Leçon clé** : l’apparence finale d’un objet 3D ne dépend pas uniquement de sa géométrie ; elle résulte du couplage entre géométrie, modélisation radiométrique et algorithme de rendu.',
          ],
        },
      ],
    },
    {
      id: 'ch1-modelisation-acquisition-creation',
      title: 'La modélisation : primitives, acquisition du réel et création',
      slideRange: 'Diapositives 15–16',
      summary:
        'Comprendre comment les objets 3D sont construits en mémoire, comparer la numérisation 3D et la création interactive, et analyser les artefacts d’échantillonnage.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Dans le cadre informatique, la **modélisation** consiste à **« créer dans la mémoire de la machine les structures de données définissant les objets constituant la scène avec des primitives »** (diapositive 15). Ces primitives peuvent former une géométrie très simple (un **cube** fil de fer à 8 sommets), une surface structurée régulière (une **sphère** en grille de quadrilatères) ou un maillage polygonal facetté complexe approchant une forme organique (tel le **dauphin** en ombrage plat illustré dans le cours).',
        },
        {
          type: 'paragraph',
          text: 'Pour obtenir un modèle 3D exploitable par ordinateur, il existe **deux grandes voies** fondamentalement différentes : l’**acquisition du réel (numérisation)** et la **création directe** par logiciel.',
        },
        {
          type: 'table',
          id: 'tab-ch1-acquisition-creation',
          caption: 'Comparaison entre acquisition du réel (numérisation) et création logicielle (Diapositive 16)',
          stickyFirstCol: true,
          headers: ['Critère', 'Acquisition du réel / Numérisation', 'Création (modélisation directe)'],
          rows: [
            [
              '**Principe**',
              'Mesurer un objet physique existant pour reconstruire sa géométrie numérique.',
              'Construire l’objet virtuel de toutes pièces par un artiste ou un ingénieur.',
            ],
            [
              '**Outils / Matériels cités**',
              'Caméras, appareils photographiques (photogrammétrie), scanners 3D (laser, lumière structurée…).',
              'Logiciels dédiés : **Maya**, **Blender**, **3DSMax**, **Z-Brush**, **Meshlab**…',
            ],
            [
              '**Avantages**',
              'Fidélité élevée aux objets réels et patrimoniaux (ex. statue du *David* de Michel-Ange).',
              'Liberté totale (objets imaginaires, prototypes CAO inexistants), maillage propre et maîtrisé.',
            ],
            [
              '**Problèmes majeurs**',
              '**Problème d’échantillonnage** (passage du continu au discret) engendrant des **trous** et de l’**aliassage (*aliasing*)**.',
              'Temps de travail manuel important pour reproduire des formes organiques très détaillées.',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'Lors de la numérisation d’un objet réel, le capteur mesure un monde physique **continu** en un nombre fini de points **discrets**. Ce passage du continu au discret soulève le **problème d’échantillonnage**, à l’origine de deux défauts majeurs :',
        },
        {
          type: 'list',
          ordered: false,
          items: [
            '**Les trous** : zones manquantes dans le nuage de points ou le maillage reconstruit, causées par des parties occultées (auto-occultations, creux profonds), des surfaces trop sombres ou spéculaires, ou des angles de vue non couverts par le scanner.',
            '**L’aliassage (*aliasing*)** : distorsion géométrique ou visuelle (effet d’escalier / crénelage, disparition ou déformation des fins détails) qui survient lorsque la densité d’échantillonnage est insuffisante par rapport aux variations rapides de la surface.',
          ],
        },
        {
          type: 'formula',
          id: 'form-ch1-nyquist',
          title: 'Critère de Nyquist-Shannon (prévention de l’aliasing)',
          latex: String.raw`f_e \ge 2 f_{\max}`,
          variables: [
            { symbol: 'f_e', meaning: 'Fréquence d’échantillonnage spatiale du capteur (ou résolution de la grille de pixels).' },
            { symbol: String.raw`f_{\max}`, meaning: 'Fréquence spatiale maximale présente dans le signal continu (fins détails géométriques ou arêtes franches).' },
          ],
          note: 'Lorsque $f_e < 2 f_{\\max}$, les hautes fréquences se replient en basses fréquences parasites : c’est le phénomène d’aliasing (crénelage), qui sera réexaminé au chapitre 3 lors de la rastérisation GPU.',
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Terminologie du cours : « aliassage » et logiciels à connaître',
          body: [
            'Le support du cours utilise le terme **« aliassage »** (équivalent francisé d’*aliasing* ou de crénelage). À l’examen, associez systématiquement l’**acquisition du réel** aux deux mots-clés : **passage continu $\\to$ discret**, générant **trous** et **aliassage (aliasing)**.',
            'Retenez également les cinq outils de modélisation/traitement de maillages cités explicitement dans le cours : **Maya**, **Blender**, **3DSMax**, **Z-Brush** et **Meshlab**.',
          ],
        },
      ],
    },
    {
      id: 'ch1-visualisation-rendu',
      title: 'La visualisation (Rendu) : les cinq composantes clés',
      slideRange: 'Diapositive 17',
      summary:
        'Découvrir les cinq problèmes algorithmiques et physiques qui constituent l’étape de rendu d’une scène 3D.',
      blocks: [
        {
          type: 'paragraph',
          text: 'L’étape de **visualisation (rendu)** consiste à synthétiser l’image 2D finale à partir des données de la scène. Le cours structure cette étape autour de **cinq composantes fondamentales**, qui correspondent aux grands chapitres algorithmiques de la synthèse d’images moderne :',
        },
        {
          type: 'steps',
          title: 'Les cinq piliers de la visualisation / du rendu (Diapositive 17)',
          steps: [
            {
              label: '1. Matériaux utilisés et texture',
              detail:
                'Définissent la manière dont chaque surface réfléchit, réfracte ou absorbe la lumière (métal, bois, verre, plastique mat) et enrichissent visuellement les faces par placage d’images 2D ou génération de textures procédurales.',
            },
            {
              label: '2. Échantillonnage des couleurs',
              detail:
                'Assure la discrétisation de l’image continue projetée en une matrice finie de pixels, la quantification chromatique (ex. RGB 24 bits) et l’atténuation du crénelage par anti-aliasing (sur-échantillonnage, vu au chapitre 3).',
            },
            {
              label: '3. Éclairement',
              detail:
                'Modélise l’interaction physique ou empirique entre les sources lumineuses et la matière : modèles d’illumination locale (ambiant, diffus de Lambert, spéculaire de Phong) et modèles d’illumination globale (lancer de rayons, radiosité, étudiés au chapitre 6).',
            },
            {
              label: '4. Visibilité',
              detail:
                'Détermine quelles surfaces sont effectivement visibles depuis la caméra et élimine les parties cachées (*Hidden Surface Removal*) à l’aide d’algorithmes dédiés tels que le Z-buffer, l’algorithme du peintre ou les arbres BSP (chapitre 5).',
            },
            {
              label: '5. Effets spéciaux',
              detail:
                'Regroupe les phénomènes optiques et atmosphériques qui renforcent l’immersion ou le réalisme : brouillard, systèmes de particules (feu, fumée, pluie), flou de mouvement (*motion blur*), profondeur de champ, transparence et caustiques.',
            },
          ],
        },
        {
          type: 'table',
          id: 'tab-ch1-rendu-module',
          caption: 'Correspondance entre les cinq composantes du rendu et la progression du cours M2 IV',
          headers: ['Composante du rendu (Ch. 1)', 'Problème scientifique posé', 'Chapitre dédié dans le cours'],
          rows: [
            ['**Matériaux et texture**', 'Comment caractériser l’aspect optique d’une surface ?', 'Ch. 4 (Modélisation) & Ch. 6 (Éclairement)'],
            ['**Échantillonnage des couleurs**', 'Comment convertir les primitives en pixels sans crénelage ?', 'Ch. 3 (Rastérisation & Sur-échantillonnage GPU)'],
            ['**Éclairement**', 'Quelle intensité lumineuse parvient à l’œil depuis chaque point ?', 'Ch. 6 (Modèle de Phong, Ray Tracing)'],
            ['**Visibilité**', 'Quel objet se trouve devant un autre pour un pixel donné ?', 'Ch. 5 (Back-Face, Z-buffer, Peintre, BSP)'],
            ['**Effets spéciaux**', 'Comment simuler brouillard, particules, reflets ou formes naturelles ?', 'Ch. 3 (Stencil/Geometry Shader) & Ch. 7 (Procédural)'],
          ],
        },
      ],
    },
    {
      id: 'ch1-domaines-applications',
      title: 'Les six grands domaines d’application',
      slideRange: 'Diapositives 18–23',
      summary:
        'Panorama des secteurs scientifiques, industriels et ludiques propulsés par la synthèse d’images.',
      blocks: [
        {
          type: 'paragraph',
          text: 'La synthèse d’images irrigue aujourd’hui presque tous les secteurs de l’ingénierie, des sciences et de la culture. Les diapositives 18 à 23 recensent **six grands domaines d’application**, chacun imposant des exigences spécifiques en termes de précision géométrique, de réalisme optique ou de réactivité temps réel.',
        },
        {
          type: 'table',
          id: 'tab-ch1-applications',
          caption: 'Synthèse des six domaines d’application de la synthèse d’images (Diapositives 18–23)',
          stickyFirstCol: true,
          headers: ['Domaine d’application', 'Illustrations présentées dans le cours', 'Exigence dominante'],
          rows: [
            [
              '**1. Interfaces utilisateur et graphiques**',
              'Icônes et compositions infographiques 3D, graphiques statistiques, cartographie routière numérique, environnements de bureau 3D composites.',
              'Lisibilité immédiate, ergonomie et réactivité.',
            ],
            [
              '**2. Imagerie médicale et visualisation scientifique**',
              'Modèle moléculaire 3D de protéine (rubans + sphères atomiques), rendu volumique scientifique en fausses couleurs, reconstruction 3D segmentée d’un cerveau (IRM/scanner).',
              'Exactitude scientifique et clarté analytique (souvent par fausses couleurs).',
            ],
            [
              '**3. CAO et CFAO** (*CAD / CAM*)',
              'Pièce mécanique filetée (*MECCANO FRANCE*), routage de circuits imprimés (PCB) en CAO électronique, maquette numérique d’assemblage industriel complexe.',
              'Précision métrique absolue et conformité à la fabrication.',
            ],
            [
              '**4. Jeux, vidéo et effets spéciaux**',
              'Personnages 3D temps réel (*Mario* et *Sonic*) ; effets spéciaux numériques (CGI) du film *Terminator 2* (T-1000 en métal liquide réfléchissant).',
              'Temps réel fluide (jeux) ou photoréalisme maximal hors-ligne (cinéma CGI).',
            ],
            [
              '**5. Simulation**',
              'Simulation 3D de terrain et d’aéroport avec relief texturé ; simulateur de vol vu du cockpit d’un avion de ligne survolant la baie de Sydney.',
              'Synchronisation temps réel stricte, crédibilité physique et stabilité de la cadence.',
            ],
            [
              '**6. Réalité virtuelle et augmentée**',
              'Système immersif **CAVE** (*Cave Automatic Virtual Environment*, projection sur murs et sol) ; interaction gestuelle (poignée de main) à l’échelle 1 avec un avatar virtuel.',
              'Immersion stéréoscopique, très faible latence et fréquence d’images élevée ($\\ge 90\\text{ Hz}$).',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Signification des sigles à retenir',
          body: [
            '**CAO** : Conception Assistée par Ordinateur (*CAD — Computer-Aided Design*).',
            '**CFAO** : Conception et Fabrication Assistées par Ordinateur (*CAD/CAM — Computer-Aided Design and Manufacturing*), où le modèle numérique pilote directement les machines-outils.',
            '**CAVE** : *Cave Automatic Virtual Environment*, salle cubique de réalité virtuelle à projection synchronisée sur plusieurs parois et au sol.',
          ],
        },
      ],
    },
    {
      id: 'ch1-qualite-plan-projets',
      title: 'Qualité recherchée, compromis fondamental et projets du cours',
      slideRange: 'Diapositives 24–30',
      summary:
        'Analyser l’arbitrage entre style visuel et interactivité, puis parcourir le plan général du module SIM et les projets réalisés à l’USTHB.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Concevoir un système de synthèse d’images impose toujours de répondre à deux grandes exigences potentiellement antagonistes (diapositive 24) : le **style** visuel visé et le degré d’**interactivité** requis.',
        },
        {
          type: 'list',
          ordered: false,
          title: 'Les deux axes de qualité et de contraintes (Diapositive 24)',
          items: [
            '**Le style (*réalisme* vs *rendu expressif*)** : le **photoréalisme** vise une indiscernabilité avec une photographie physique (cinéma, architecture, publicité), tandis que le **rendu expressif** ou non photoréaliste (*NPR — Non-Photorealistic Rendering*) privilégie la compréhension, l’esthétique artistique ou la lisibilité (dessin technique, cartoon, schémas anatomiques en fausses couleurs).',
            '**L’interactivité (*processus rapide*)** : une application interactive (jeu vidéo, simulateur de vol, réalité virtuelle) doit recalculer l’image en **temps réel**, c’est-à-dire en quelques millisecondes seulement, à l’opposé du **rendu hors-ligne (*offline*)** où plusieurs minutes ou heures de calcul par image sont acceptables.',
          ],
        },
        {
          type: 'formula',
          id: 'form-ch1-fps-budget',
          title: 'Budget temporel par image en rendu temps réel',
          latex: String.raw`\Delta t_{\text{frame}} = \frac{1000}{\text{FPS}} \quad (\text{en millisecondes})`,
          variables: [
            { symbol: String.raw`\Delta t_{\text{frame}}`, meaning: 'Temps maximal disponible pour calculer et afficher une image complète (en ms).' },
            { symbol: String.raw`\text{FPS}`, meaning: 'Cadence d’affichage en images par seconde (*Frames Per Second*, ex. $30$, $60$ ou $90\\text{ fps}$).' },
          ],
          note: 'Exemples : à $30\\text{ fps}$, on dispose de $33{,}3\\text{ ms}$ par image ; à $60\\text{ fps}$, seulement $16{,}67\\text{ ms}$ ; en réalité virtuelle à $90\\text{ fps}$, le budget chute à $11{,}11\\text{ ms}$ (pour éviter le cybermalaise).',
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Le compromis fondamental (Trade-off) de la synthèse d’images',
          body: [
            'Accroître le réalisme physique (millions de polygones, rebonds lumineux multiples, ombres douces, réfractions) augmente fortement la complexité algorithmique et le temps de calcul. À puissance matérielle donnée, il faut donc arbitrer entre **qualité visuelle** et **rapidité d’exécution (interactivité)**.',
            'En outre, **réalisme ne signifie pas toujours meilleure qualité d’usage** : en imagerie médicale ou en CAO, un rendu expressif (coupes colorées, arêtes surlignées) transmet souvent mieux l’information qu’un rendu photoréaliste.',
          ],
        },
        {
          type: 'list',
          ordered: true,
          title: 'Plan général du module Synthèse d’Images — USTHB M2 IV (Diapositive 25)',
          items: [
            '**Modélisation et transformations géométriques** (visualisation 3D, coordonnées homogènes, projections, représentations surfaciques et volumiques).',
            '**Algorithmes fondamentaux en synthèse d’images** : élimination des parties cachées, illumination (modèles locaux) et lancer de rayons (*Ray Tracing*).',
            '**Animation** (évolution temporelle des scènes et transformations dynamiques).',
            '**Technologies graphiques** (architecture GPU, pipeline programmable, buffers OpenGL et shaders GLSL).',
          ],
        },
        {
          type: 'table',
          id: 'tab-ch1-projets-usthb',
          caption: 'Exemples de projets réalisés par les étudiants M2 IV (Diapositives 26–30)',
          stickyFirstCol: true,
          headers: ['Diapo', 'Projet réalisé', 'Description visuelle', 'Concepts du cours mobilisés'],
          rows: [
            [
              'Diapo 26',
              '**Centrale mécanique & éolienne**',
              'Roue à aubes orange-rouge, axe mécanique, générateur cyan relié par câbles à une éolienne rayée et deux lampadaires blancs.',
              'Assemblage de primitives 3D, éclairage, animation mécanique synchronisée.',
            ],
            [
              'Diapo 27',
              '**Scène intérieure & théière de l’Utah**',
              'Pièce avec cible murale rouge/blanche, banquette orange, table basse à 5 sphères bleues et **théière de l’Utah (*Utah Teapot*)** rouge brillante.',
              'Modélisation d’intérieur, primitives GLUT, matériaux spéculaires, ombrage.',
            ],
            [
              'Diapo 28',
              '**Breakout 3D** (casse-briques)',
              'Rangées de briques cubiques en perspective, raquette, balle magenta, anneau bleu et affichage du score (`290`).',
              'Interactivité temps réel, projection perspective, collisions 3D, HUD/IHM.',
            ],
            [
              'Diapo 29',
              '**Vélo 3D rouge & dynamo**',
              'Cadre tubulaire, roues à rayons, pneus noirs spéculaires, pédalier/chaîne relié à une dynamo alimentant un lampadaire avec ombre portée.',
              'Modélisation hiérarchique complexe, transformations composées, ombres portées.',
            ],
            [
              'Diapo 30',
              '**Jeu de course 3D**',
              'Voiture magenta sur route texturée à motif hexagonal lumineux, montagnes coniques, sapins stylisés et véhicules obstacles.',
              'Placage de textures, caméra suiveuse, perspective et environnement dynamique.',
            ],
          ],
        },
      ],
    },
  ],
};
