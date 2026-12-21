import type { Chapter } from '../../types/course';

export const ch7: Chapter = {
  id: 'ch7',
  number: 7,
  slug: 'modelisation-procedurale',
  title: 'La modélisation procédurale',
  shortTitle: 'Modélisation procédurale',
  subtitle:
    'De la géométrie fractale (auto-similaire, auto-affine et self-squaring) à la grammaire de formes et aux systèmes de particules pour synthétiser objets naturels, édifices et phénomènes fluides.',
  sourcePdf: '7. La modélisation procédurale.pdf',
  slideCount: 34,
  estimatedMinutes: 55,
  keywords: [
    'modélisation procédurale',
    'géométrie fractale',
    'autosimilarité',
    'initiateur',
    'générateur',
    'flocon de Koch',
    'triangle de Sierpiński',
    'tapis de Sierpiński',
    'éponge de Menger',
    'tétraèdre de Sierpiński',
    'dimension fractale',
    'fractale auto-similaire',
    'fractale statistique',
    'fractale auto-affine',
    'mouvement brownien',
    'marche aléatoire',
    'self-squaring',
    'ensemble de Julia',
    'ensemble de Mandelbrot',
    'escape-time',
    'grammaire de formes',
    'shape grammar',
    'système de particules',
  ],
  objectives: [
    String.raw`Opposer la **géométrie euclidienne** (équations analytiques pour surfaces régulières) à la **géométrie fractale** (procédure itérative $P_{k+1} = F(P_k)$ pour les objets naturels) et identifier les limites pratiques d’affichage (nombre d’itérations et résolution de l’écran).`,
    String.raw`Construire et analyser les **fractales auto-similaires déterministes** (initiateur et générateur : Flocon de Koch, feuillage/fougère, Triangle et Tapis de Sierpiński, Éponge de Menger, Tétraèdre de Sierpiński et surface fractale tétraédrique / Koch 3D) ainsi que leur extension **statistique**.`,
    String.raw`Calculer la **dimension fractale $D$** par analogie euclidienne dans le cas uniforme ($N S^D = 1 \iff D = \frac{\ln N}{\ln(1/S)}$) et dans le cas à facteurs d’échelle différents ($\sum_{k=1}^{n} S_k^D = 1$), en évitant la confusion classique entre Tétraèdre de Sierpiński ($D = 2$) et surface tétraédrique de Koch 3D ($D \approx 2{,}585$).`,
    String.raw`Distinguer les **fractales auto-affines** (facteurs d’échelle anisotropes, mouvement brownien et marche aléatoire pour terrains, nuages et eaux) des fractales auto-similaires.`,
    String.raw`Maîtriser les **fractales *self-squaring*** dans $\mathbb{C}$ ($F(z) = z^2 + c$), calculer leurs itérés réels $(x_{k+1}, y_{k+1})$, implémenter l’algorithme *escape-time* ($|z| > 2$) et relier l’**ensemble de Mandelbrot** aux **ensembles de Julia** (connexe vs poussière disjointe).`,
    String.raw`Appliquer une **grammaire de formes** (*Shape Grammar*) avec marqueur de repère et règles de subdivision/texture pour la modélisation architecturale, et concevoir un **système de particules** pour simuler les phénomènes fluides et dynamiques.`,
  ],
  examChecklist: [
    String.raw`**Euclidien vs Fractal (Diapo 2)** : formes régulières / surfaces homogènes $\longrightarrow$ **équations** ; objets naturels irréguliers $\longrightarrow$ **procédure** itérative $P_{k+1} = F(P_k)$.`,
    String.raw`**Propriétés et limites pratiques (Diapos 3–5)** : un objet fractal possède un **détail infini à chaque point** et une **autosimilarité entre ses parties** ; en synthèse d’images, le détail rendu dépend du **nombre d’itérations** et de la **résolution de l’écran**.`,
    String.raw`**Trois types de fractales (Diapos 6–29)** : (1) **Auto-similaires** (déterministes ou statistiques, facteur $s$ isotrope) ; (2) **Auto-affines** (facteurs d’échelle différents selon les axes, mouvement brownien / marche aléatoire pour terrains, nuages, eau) ; (3) ***Self-squaring*** ($F(z) = z^2 + c$ dans $\mathbb{C}$).`,
    String.raw`**Calcul de la dimension fractale $D$ (Diapos 17–21)** : plus l’objet est irrégulier, plus $D$ est grande. Cas uniforme : $D = \frac{\ln N}{\ln(1/S)}$ ; cas hétérogène : $\sum_{k=1}^{n} S_k^D = 1$. Savoir distinguer **Tétraèdre de Sierpiński** ($N=4, S=1/2 \implies D = 2$) et **surface tétraédrique / Koch 3D** ($N=6, S=1/2 \implies D = \frac{\ln 6}{\ln 2} \approx 2{,}5850$).`,
    String.raw`**Julia vs Mandelbrot (Diapos 24–29)** : trois comportements d’orbite (diverger à l’infini, converger vers un attracteur, rester sur la frontière). **Julia** : $c$ constant, $z_0$ variable. **Mandelbrot** : $c$ variable, $z_0 = 0$. Lien clé : $c \in \mathcal{M} \iff$ l’ensemble de Julia associé est **connexe** (ex. $c = (-1{,}3, 0)$ et $(0{,}3, 0{,}5)$ connexes vs $c = (0{,}4, 0)$ poussière discontinue).`,
    String.raw`**Grammaire de formes (Diapos 30–32)** : règles géométriques (avec marqueur « + » d’orientation) appliquées à un objet initial pour ajouter des **niveaux de détail**, mais aussi des **surfaces de couleur ou de texture** ; un même jeu de règles engendre des formes finales distinctes selon l’ordre d’application (construction d’édifices).`,
    String.raw`**Systèmes de particules (Diapos 33–34)** : objets fluides et évolutifs dans le temps (fumée, feu, feux d’artifice, chutes d’eau ; écoulement, gonflement, éclaboussement), particules de formes simples (sphère, ellipsoïde, cube), mouvement **aléatoire** ou **contrôlé par une force**, et **coloration du chemin** de chaque particule.`,
  ],
  lab: {
    labId: 'lab-ch7-fractals-mandelbrot',
    title: 'Fractales auto-similaires, dimension fractale & Mandelbrot ↔ Julia',
    subtitle:
      'Manipulez un initiateur et un générateur (Koch, Sierpiński, variante statistique), observez la limite de résolution pixel et explorez en temps réel la correspondance Mandelbrot ↔ Julia avec tracé d’orbites.',
    slideRefs: 'Diapositives 3–29',
    objectives: [
      'Visualiser la croissance exponentielle des primitives et la limite de résolution d’écran sur le flocon de Koch et le triangle de Sierpiński.',
      'Comparer le rendu déterministe et le rendu statistique en perturbant aléatoirement le générateur et les déplacements.',
      'Calculer dynamiquement la dimension fractale D et vérifier le passage de la connexité à la poussière discontinue entre Mandelbrot et Julia.',
      'Tracer pas à pas une orbite complexe de F(z) = z² + c par rapport au cercle d’échappement |z| = 2.',
    ],
  },
  sections: [
    /* =========================================================================
       SECTION 1 : Limites euclidiennes, modélisation procédurale & objet fractal
       ========================================================================= */
    {
      id: 'ch7-euclidien-vs-fractal',
      title: 'Limites de la géométrie euclidienne et principe de l’objet fractal',
      slideRange: 'Diapositives 1–5',
      summary: String.raw`Pourquoi les équations analytiques classiques échouent devant la rugosité des formes naturelles, et comment une procédure itérative $P_{k+1} = F(P_k)$ permet de synthétiser un niveau de détail arbitraire.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Dans les chapitres précédents, les scènes 3D étaient décrites par des **modèles explicites** issus de la géométrie euclidienne : polygones, polyèdres, sphères, cylindres ou surfaces paramétriques lisses. Cette approche repose sur des **équations** analytiques et convient parfaitement aux objets manufacturés présentant des surfaces homogènes et des formes régulières (architecture simple, mobilier, pièces mécaniques).`,
        },
        {
          type: 'paragraph',
          text: String.raw`En revanche, la nature résiste à cette description lisse : montagnes escarpées, côtes découpées, nuages, feuillages, éclairs, roches, fumées ou chutes d’eau exhibent une irrégularité présente à toutes les échelles d’observation. La **modélisation procédurale** change de paradigme : au lieu de stocker explicitement des millions de sommets ou de chercher une équation globale, on décrit un **algorithme** (une **procédure**) capable d’engendrer automatiquement la géométrie et ses niveaux de détail successifs.`,
        },
        {
          type: 'table',
          id: 'ch7-table-euclidien-fractal',
          caption: 'Opposition fondamentale entre géométrie euclidienne et géométrie fractale en synthèse d’images (Diapositive 2)',
          headers: ['Critère', 'Géométrie euclidienne', 'Géométrie fractale (procédurale)'],
          rows: [
            [
              '**Mode de description**',
              '**Équations** analytiques explicites ou maillages statiques',
              '**Procédure** algorithmique itérative ou récursive',
            ],
            [
              '**Types de formes**',
              'Surfaces homogènes, régulières, localement lisses (dérivables)',
              'Objets naturels rugueux, irréguliers, fragmentés à toute échelle',
            ],
            [
              '**Dimension**',
              String.raw`Entière ($1$ courbe, $2$ surface, $3$ volume)`,
              String.raw`Généralement **non entière** (dimension fractale $D \in \mathbb{R}_+$)`,
            ],
            [
              '**Exemples typiques**',
              'Sphères, cubes, cylindres, surfaces de Bézier, objets industriels',
              'Montagnes, nuages, côtes, arbres, fougères, cristaux, flammes',
            ],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'list',
          title: 'Les deux propriétés fondamentales d’un objet fractal (Diapositive 3)',
          items: [
            String.raw`**Un détail infini à chaque point** : contrairement à une courbe euclidienne qui apparaît localement droite lorsqu’on l’agrandit, un objet fractal révèle indéfiniment de nouveaux replis et aspérités à mesure que l’on zoome (la courbe de Koch n’admet de tangente en aucun point).`,
            String.raw`**Une autosimilarité entre ses parties** : toute sous-partie de l’objet reproduit la structure globale de l’objet complet après changement d’échelle, soit de manière **exacte** (fractales déterministes), soit dans un sens **statistique** (mêmes caractéristiques de rugosité à toute échelle).`,
          ],
        },
        {
          type: 'formula',
          id: 'ch7-formule-recurrence',
          title: 'Génération itérative d’un objet fractal (Diapositive 4)',
          latex: String.raw`P_1 = F(P_0), \quad P_2 = F(P_1), \quad P_3 = F(P_2), \quad \dots \quad \Longrightarrow \quad P_{k+1} = F(P_k) = F^{(k+1)}(P_0)`,
          variables: [
            {
              symbol: String.raw`P_0`,
              meaning: String.raw`Point initial ou **ensemble initial de primitives** (lignes, courbes, surfaces ou objets solides).`,
            },
            {
              symbol: String.raw`F`,
              meaning: String.raw`Fonction de transformation (géométrique, affine, complexe ou stochastique) appliquée de manière répétitive.`,
            },
            {
              symbol: String.raw`P_k`,
              meaning: String.raw`État géométrique de l’objet à l’itération $k \ge 0$ ; chaque itération de $F$ génère un nouveau niveau de détail.`,
            },
          ],
          note: String.raw`La procédure de génération peut être **déterministe** (un même point de départ produit toujours exactement le même objet) ou **aléatoire** (stochastique, introduisant des variations naturelles à chaque exécution).`,
        },
        {
          type: 'paragraph',
          text: String.raw`En synthèse d’images, la transformation $F$ ne se limite pas à un point isolé $P_0$ : elle peut s’appliquer à tout un ensemble initial de primitives — des **lignes**, des **courbes**, des **surfaces** ou des **objets solides** (Diapositive 5). Cependant, un ordinateur ne peut exécuter une infinité d’itérations : le passage du concept mathématique idéal au rendu effectif impose un critère d’arrêt pragmatique.`,
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Limites pratiques du détail affiché en synthèse d’images (Diapositive 5)',
          body: [
            String.raw`La quantité réelle de détail visible dans l’image finale dépend conjointement de deux facteurs : le **nombre d’itérations** $k$ exécutées et la **résolution de l’écran**.`,
            String.raw`En pratique, il est inutile (et coûteux en mémoire comme en temps de calcul) de continuer à subdiviser une primitive dès que sa taille projetée dans l’espace image devient **inférieure à un pixel** ($\ell_k < 1\text{ px}$). Cette règle fonde l’adaptation automatique du niveau de détail (LOD procédural) selon la distance à la caméra.`,
          ],
        },
      ],
    },

    /* =========================================================================
       SECTION 2 : Fractales auto-similaires déterministes (2D et 3D)
       ========================================================================= */
    {
      id: 'ch7-fractales-autosimilaires-deterministes',
      title: 'Type 1 : Fractales auto-similaires déterministes (2D et 3D)',
      slideRange: 'Diapositives 6–13',
      summary: String.raw`Construction par couple initiateur / générateur et facteur d’échelle $s$ : du flocon de Koch et des frondes végétales aux structures 2D et 3D (Sierpiński, Menger et surface tétraédrique de Koch 3D).`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La première grande famille présentée dans le cours est celle des **fractales auto-similaires** (Diapositive 6). À partir d’une forme initiale appelée **initiateur**, on construit les sous-parties de l’objet en remplaçant systématiquement chaque primitive par un motif élémentaire appelé **générateur**, réduit selon un **facteur d’échelle $s \in ]0, 1[$**. Ce facteur peut être identique pour toutes les sous-parties (cas uniforme) ou différent d’une sous-partie à l’autre ; la construction peut quant à elle être **déterministe** ou soumise à une **variation aléatoire**.`,
        },
        {
          type: 'steps',
          title: 'Construction pas à pas du Flocon de Koch (Diapositive 7)',
          steps: [
            {
              label: 'Initiateur (Itération 0)',
              detail: String.raw`On part d’un **triangle équilatéral** composé de $N_0 = 3$ segments égaux de longueur $L_0$ (périmètre initial $\mathcal{P}_0 = 3 L_0$, aire initiale $\mathcal{A}_0$).`,
            },
            {
              label: 'Générateur élémentaire',
              detail: String.raw`Un segment de droite est découpé en $3$ tiers égaux ; le tiers central est retiré et remplacé par les deux autres côtés d’un triangle équilatéral pointant vers l’extérieur (changements de cap successifs $+60^\circ$, $-120^\circ$, $+60^\circ$). Chaque segment est ainsi remplacé par **$N = 4$ segments** de facteur d’échelle **$s = \frac{1}{3}$**.`,
            },
            {
              label: 'Itération 1 — Étoile à 6 branches',
              detail: String.raw`Appliqué aux $3$ côtés de l’initiateur, le générateur produit $N_1 = 3 \times 4 = 12$ segments de longueur $L_0 / 3$. Le périmètre est multiplié par $\frac{4}{3}$.`,
            },
            {
              label: String.raw`Itérations 2, 3 et limite $k \to +\infty$`,
              detail: String.raw`On compte $N_2 = 3 \times 4^2 = 48$ segments à l’itération 2, puis $N_3 = 3 \times 4^3 = 192$ segments à l’itération 3, faisant apparaître la silhouette crénelée du flocon de neige. À la limite, un contour de **longueur infinie** enferme une **aire finie** !`,
              latex: String.raw`N_k = 3 \cdot 4^k, \qquad \ell_k = L_0 \left(\frac{1}{3}\right)^k, \qquad \mathcal{P}_k = 3 L_0 \left(\frac{4}{3}\right)^k \xrightarrow[k\to\infty]{} +\infty, \qquad \mathcal{A}_\infty = \frac{8}{5}\,\mathcal{A}_0`,
            },
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch7-koch-construction',
          title: 'Initiateur, générateur et itérations successives du flocon de Koch',
          caption: String.raw`Chaque segment de l’initiateur triangulaire est remplacé récursivement par le générateur à $N = 4$ segments réduits d’un facteur $s = \frac{1}{3}$. Le nombre de segments croît exponentiellement ($3, 12, 48, 192, \dots$) tandis que la longueur élémentaire décroît en $(1/3)^k$.`,
          slideRef: 'Diapositives 7 & 20',
        },
        {
          type: 'paragraph',
          text: String.raw`Ce même mécanisme initiateur/générateur s’adapte directement à la **modélisation végétale** (Diapositives 8 et 9). Pour construire une **feuille ou fronde de fougère** (Diapositive 8), on choisit pour initiateur un simple segment incliné et pour générateur un axe principal portant de part et d’autre des sous-branches dirigées de longueurs progressivement décroissantes vers le sommet. À l’itération 1 apparaît la tige munie de ses branches latérales ; à l’itération 2, chaque branche latérale reçoit à son tour une copie réduite et orientée du générateur ; à l’itération 3, on obtient un feuillage dense où chaque foliole reproduit exactement la fronde globale.`,
        },
        {
          type: 'paragraph',
          text: String.raw`La diapositive 9 montre la richesse de cette approche déterministe pour les **arbres et plantes** : un arbre fractal symétrique par bifurcations à angles et rapports de réduction constants, un conifère vert à rameaux imbriqués le long d’un tronc vertical, et même une fougère courbée asymétrique très réaliste (type fougère de Barnsley) prouvant qu’un jeu déterministe de transformations contractantes bien choisi permet déjà d’approcher finement l’aspect d’une plante naturelle.`,
        },
        {
          type: 'list',
          title: 'Fractales auto-similaires déterministes classiques en 2D et 3D (Diapositives 10–13)',
          items: [
            String.raw`**Triangle de Sierpiński (Diapos 10–11, 2D)** : initiateur = triangle équilatéral plein. À chaque étape, on relie les milieux des $3$ côtés et on retire le triangle central inversé, conservant **$N = 3$ sous-triangles** de facteur **$s = \frac{1}{2}$** ($1, 3, 9, 27, 81$ triangles de l’étape 0 à l’étape 4). L’aire restante vaut $\left(\frac{3}{4}\right)^k \mathcal{A}_0 \xrightarrow[k\to\infty]{} 0$.`,
            String.raw`**Tapis de Sierpiński (Diapo 11, 2D)** : initiateur = carré plein subdivisé en une grille $3 \times 3 = 9$ sous-carrés ($s = \frac{1}{3}$) ; on retire le carré central et on conserve **$N = 8$ sous-carrés**. Son aire vaut $\left(\frac{8}{9}\right)^k \mathcal{A}_0 \to 0$.`,
            String.raw`**Éponge de Menger (Diapo 12, 3D)** : généralisation tridimensionnelle du tapis. Un cube est découpé en $3 \times 3 \times 3 = 27$ sous-cubes ($s = \frac{1}{3}$) ; on retire le cube central et les $6$ cubes situés au centre des faces ($7$ cubes retirés), ne gardant que **$N = 20$ sous-cubes**. Propriété spectaculaire : son volume $\left(\frac{20}{27}\right)^k V_0$ tend vers **$0$** tandis que son aire de surface tend vers **$+\infty$** !`,
            String.raw`**Tétraèdre de Sierpiński (Diapo 12, 3D)** : généralisation 3D du triangle de Sierpiński. Un tétraèdre régulier est remplacé par **$N = 4$ sous-tétraèdres** placés aux $4$ sommets avec un facteur **$s = \frac{1}{2}$** (l’octaèdre central est évidé).`,
            String.raw`**Surface fractale tétraédrique / Flocon de Koch 3D (Diapo 13, 3D)** : initiateur = tétraèdre. Sur chaque face triangulaire, on relie les milieux des côtés ($4$ sous-triangles de côté $s = \frac{1}{2}$), puis on remplace le triangle central par les **$3$ faces latérales** d’un petit tétraèdre extrudé vers l’extérieur. Chaque face triangulaire devient donc **$N = 3 + 3 = 6$ faces triangulaires** d’échelle **$s = \frac{1}{2}$**. L’itération 1 forme un solide étoilé (*stella octangula*), puis les itérations 2 et 3 hérissent récursivement chaque facette de pointes tétraédriques.`,
          ],
        },
        {
          type: 'table',
          id: 'ch7-table-fractales-det',
          caption: 'Synthèse géométrique des fractales auto-similaires déterministes du cours (Diapositives 7–13)',
          headers: ['Objet fractal', 'Espace', 'Initiateur', String.raw`Copie(s) $N$`, String.raw`Échelle $s$`, 'Évolution de la mesure'],
          rows: [
            ['**Flocon de Koch**', '2D (courbe)', 'Triangle équilatéral', String.raw`$4$ / segment`, String.raw`$1/3$`, String.raw`Périmètre $\to +\infty$, aire $\to \frac{8}{5}\mathcal{A}_0$`],
            ['**Triangle de Sierpiński**', '2D (surface)', 'Triangle plein', String.raw`$3$`, String.raw`$1/2$`, String.raw`Aire $(3/4)^k\mathcal{A}_0 \to 0$`],
            ['**Tapis de Sierpiński**', '2D (surface)', 'Carré plein', String.raw`$8$`, String.raw`$1/3$`, String.raw`Aire $(8/9)^k\mathcal{A}_0 \to 0$`],
            ['**Tétraèdre de Sierpiński**', '3D (volume)', 'Tétraèdre régulier', String.raw`$4$`, String.raw`$1/2$`, String.raw`Volume $(4/8)^k V_0 = (1/2)^k V_0 \to 0$`],
            ['**Surface tétraédrique (Koch 3D)**', '3D (surface)', 'Tétraèdre', String.raw`$6$ / face`, String.raw`$1/2$`, String.raw`Aire $(6/4)^k\mathcal{A}_0 = (3/2)^k\mathcal{A}_0 \to +\infty$`],
            ['**Éponge de Menger**', '3D (volume)', 'Cube plein', String.raw`$20$`, String.raw`$1/3$`, String.raw`Volume $(20/27)^k V_0 \to 0$, aire $\to +\infty$`],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    /* =========================================================================
       SECTION 3 : Fractales auto-similaires statistiques
       ========================================================================= */
    {
      id: 'ch7-fractales-autosimilaires-statistiques',
      title: 'Fractales auto-similaires statistiques : introduire la variabilité naturelle',
      slideRange: 'Diapositives 14–16',
      summary: String.raw`Comment l’injection contrôlée de paramètres aléatoires brise la symétrie artificielle des fractales déterministes pour générer dendrites, fougères organiques et forêts complètes.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Aussi élégantes soient-elles, les fractales auto-similaires **déterministes** produisent des formes excessivement régulières et symétriques : si l’on peuple une scène avec un arbre déterministe, tous les spécimens et toutes leurs branches apparaissent comme des clones identiques. Dans la nature, deux rameaux ou deux tronçons de littoral ne sont jamais géométriquement superposables, mais ils partagent les **mêmes propriétés statistiques** (distribution des longueurs, des angles, de la rugosité et même dimension fractale moyenne). C’est le principe de la **fractale auto-similaire statistique**.`,
        },
        {
          type: 'list',
          title: 'Les étapes où l’aspect aléatoire peut être introduit (Diapositive 14)',
          items: [
            String.raw`**Dans le choix du générateur** : à chaque subdivision, on tire au sort un motif parmi une famille de générateurs (ou l’on inverse aléatoirement son orientation vers l’intérieur ou vers l’extérieur).`,
            String.raw`**Dans le choix des coordonnées de déplacement** : le point intermédiaire inséré sur une arête est déplacé selon une direction et une amplitude tirées aléatoirement (loi uniforme ou gaussienne).`,
            String.raw`**Dans le facteur d’échelle** : le rapport de réduction $s$ varie stochastiquement autour d’une valeur moyenne d’une branche ou d’une itération à l’autre.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Sur l’exemple illustré en diapositive 14, on part toujours d’un triangle équilatéral (initiateur), mais chaque segment est subdivisé à l’itération 1 puis à l’itération 2 en déplaçant aléatoirement les sommets intermédiaires vers l’intérieur ou l’extérieur. La symétrie stricte du flocon de Koch disparaît immédiatement au profit d’une silhouette brisée et asymétrique évoquant une île, un littoral ou une coupe de roche.`,
        },
        {
          type: 'list',
          title: 'Applications naturelles illustrées dans le cours (Diapositives 15–16)',
          items: [
            String.raw`**Structures dendritiques radiales (Diapo 15, gauche)** : ramifications multidirectionnelles soumises à des perturbations angulaires et d’échelle, reproduisant la croissance de cristaux de givre, de coraux ou d’agrégats minéraux.`,
            String.raw`**Fougères et végétation organique (Diapo 15, droite)** : l’ajout de faibles variations aléatoires sur la courbure, l’orientation et la taille des folioles transforme le modèle symétrique rigide en frondes visuellement indifférenciables de plantes réelles.`,
            String.raw`**Forêt de fractales (Diapo 16)** : une seule procédure stochastique paramétrée par une graine aléatoire différente pour chaque individu suffit à engendrer une forêt entière (troncs, ramures, feuillages, fougères et herbes au sol) où chaque végétal est unique, sans aucun effet de clonage.`,
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Déterministe vs Statistique : un compromis contrôle / réalisme',
          body: [
            String.raw`La **fractale auto-similaire déterministe** garantit une reproductibilité parfaite et un calcul analytique direct de la dimension fractale, mais trahit son origine mathématique par sa répétitivité.`,
            String.raw`La **fractale auto-similaire statistique** conserve la compacité procédurale (quelques règles et paramètres) tout en brisant la régularité visuelle, au prix d’une dimension fractale qui devient une propriété statistique moyenne.`,
          ],
        },
      ],
    },

    /* =========================================================================
       SECTION 4 : La dimension fractale
       ========================================================================= */
    {
      id: 'ch7-dimension-fractale',
      title: 'La dimension fractale : quantifier la rugosité et la variation du détail',
      slideRange: 'Diapositives 17–21',
      summary: String.raw`Extension de la dimension euclidienne entière à une valeur réelle $D$ : analogie de subdivision, formules $N S^D = 1$ et $\sum S_k^D = 1$, calculs de référence et piège classique Koch 3D vs Sierpiński 3D.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Comment mesurer objectivement le degré de fragmentation ou de rugosité d’un objet fractal ? La **dimension fractale $D$** répond à cette question : **plus un objet fractal paraît irrégulier, plus sa dimension fractale est grande** — elle quantifie précisément la **variation du détail** à travers les échelles (Diapositive 17). Elle prolonge la dimension topologique entière ($1$ pour une courbe lisse, $2$ pour une surface plane, $3$ pour un solide) vers des nombres réels non entiers : une courbe fractale plane vérifie typiquement $1 < D < 2$ (plus $D$ s’approche de $2$, plus la courbe se replie et tend à remplir le plan), tandis qu’une surface fractale dans l’espace vérifie $2 < D < 3$ (plus $D$ est proche de $3$, plus le relief est escarpé).`,
        },
        {
          type: 'paragraph',
          text: String.raw`En modélisation procédurale, le lien entre algorithme et dimension fractale fonctionne dans les deux sens (Diapositive 17) : certaines procédures prennent une **valeur cible $D$ en entrée** afin de synthétiser un objet possédant exactement la rugosité désirée (cas de nombreux générateurs de terrains), tandis que pour d’autres procédures, on **détermine $D$ a posteriori** à partir des propriétés géométriques de l’objet construit. Il convient toutefois de retenir que, dans le cas général d’objets complexes ou naturels, la dimension fractale reste **difficile à calculer** analytiquement.`,
        },
        {
          type: 'steps',
          title: 'Analogie avec la subdivision d’objets euclidiens (Diapositive 18)',
          steps: [
            {
              label: 'Segment de droite (Dim = 1)',
              detail: String.raw`En divisant chaque côté par $2$ (facteur d’échelle $s = \frac{1}{2}$), on obtient **$n = 2$** sous-segments identiques : $2 = (1/s)^1$, soit $2 \cdot \left(\frac{1}{2}\right)^1 = 1$.`,
            },
            {
              label: 'Carré (Dim = 2)',
              detail: String.raw`Avec le même facteur d’échelle $s = \frac{1}{2}$ le long de chaque axe, deux médianes découpent le carré en **$n = 4$** sous-carrés identiques : $4 = (1/s)^2$, soit $4 \cdot \left(\frac{1}{2}\right)^2 = 1$.`,
            },
            {
              label: 'Cube (Dim = 3)',
              detail: String.raw`Trois plans médians découpent le cube en **$n = 8$** sous-cubes d’échelle $s = \frac{1}{2}$ : $8 = (1/s)^3$, soit $8 \cdot \left(\frac{1}{2}\right)^3 = 1$.`,
            },
            {
              label: 'Loi d’échelle générale',
              detail: String.raw`Dans les trois cas euclidiens, le nombre de sous-copies $n$, le facteur d’échelle $s$ et la dimension $\mathrm{Dim}$ satisfont exactement $n \cdot s^{\mathrm{Dim}} = 1$. On généralise cette relation par analogie aux fractales auto-similaires.`,
              latex: String.raw`n = \left(\frac{1}{s}\right)^{\mathrm{Dim}} \iff n \cdot s^{\mathrm{Dim}} = 1`,
            },
          ],
        },
        {
          type: 'formula',
          id: 'ch7-formule-dim-uniforme',
          title: 'Dimension fractale auto-similaire — facteur d’échelle uniforme (Diapositive 19)',
          latex: String.raw`N S^D = 1 \iff D = \frac{\ln N}{\ln\!\left(\dfrac{1}{S}\right)} = -\frac{\ln N}{\ln S}`,
          variables: [
            {
              symbol: String.raw`N`,
              meaning: String.raw`Nombre de sous-parties auto-similaires produites à chaque étape (également noté $n$ dans le support).`,
            },
            {
              symbol: String.raw`S`,
              meaning: String.raw`Facteur d’échelle uniforme ($0 < S < 1$, également noté $s$), donc $1/S > 1$ et $\ln(1/S) > 0$.`,
            },
            {
              symbol: String.raw`D`,
              meaning: String.raw`Dimension fractale (dite de similitude). Le rapport est indépendant de la base du logarithme ($\ln$, $\log_{10}$ ou $\log_2$).`,
            },
          ],
          note: String.raw`**Démonstration rapide** : en prenant le logarithme de $N S^D = 1$, on obtient $\ln N + D \ln S = 0 \implies D = -\frac{\ln N}{\ln S} = \frac{\ln N}{\ln(1/S)}$.`,
        },
        {
          type: 'formula',
          id: 'ch7-formule-dim-heterogene',
          title: 'Dimension fractale à facteurs d’échelle différents — équation de Moran (Diapositive 19)',
          latex: String.raw`\sum_{k=1}^{n} S_k^D = 1`,
          variables: [
            {
              symbol: String.raw`n`,
              meaning: String.raw`Nombre total de sous-parties auto-similaires constituant le générateur.`,
            },
            {
              symbol: String.raw`S_k`,
              meaning: String.raw`Facteur d’échelle propre à la $k$-ième sous-partie ($0 < S_k < 1$ pour tout $k \in \{1, \dots, n\}$).`,
            },
          ],
          note: String.raw`Lorsque tous les $S_k$ sont égaux à $S$, la somme se réduit immédiatement à $n S^D = 1$. En général, $f(D) = \sum_{k=1}^n S_k^D$ est continue et strictement décroissante sur $]0, +\infty[$ (avec $f(0) = n > 1$ et $\lim_{D\to+\infty} f(D) = 0$) : il existe donc une **unique solution $D > 0$**, que l’on trouve numériquement (dichotomie, Newton-Raphson) ou algébriquement par changement de variable lorsque les $S_k$ sont des puissances d’une même base.`,
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Les deux calculs guidés du cours (Diapositives 20 et 21)',
          body: [
            String.raw`**Exemple 1 — Courbe / Flocon de Koch (Diapo 20)** : un segment initiateur est remplacé par $n = 4$ segments de longueur $s = \frac{1}{3}$. On obtient directement $D = \frac{\ln 4}{\ln 3} \approx 1{,}2619$ : la courbe est plus « épaisse » qu’une ligne ($1$) sans remplir une surface ($2$).`,
            String.raw`**Exemple 2 — Surface fractale tétraédrique / Koch 3D (Diapo 21)** : sur chaque face triangulaire du tétraèdre initiateur, la découpe par les milieux ($s = \frac{1}{2}$) et le remplacement du triangle central par les $3$ faces latérales d’un petit tétraèdre saillant donnent $n = 3\text{ (coins)} + 3\text{ (faces extrudées)} = 6$ sous-triangles. D’où $D = \frac{\ln 6}{\ln 2} \approx 2{,}5850$, bien compris entre $2$ et $3$.`,
          ],
          latex: String.raw`D_{\text{Koch}} = \frac{\ln 4}{\ln 3} \approx 1{,}2619 \qquad\text{et}\qquad D_{\text{Koch 3D}} = \frac{\ln 6}{\ln 2} = 1 + \frac{\ln 3}{\ln 2} \approx 2{,}5850`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Piège classique d’examen : Tétraèdre de Sierpiński vs Surface tétraédrique (Koch 3D)',
          body: [
            String.raw`Les deux constructions partent d’un tétraèdre et utilisent le **même facteur d’échelle $s = \frac{1}{2}$**, mais leur nombre de sous-parties $N$ diffère radicalement :`,
            String.raw`• **Tétraèdre de Sierpiński (Diapo 12)** : on évide l’octaèdre central et l’on conserve **$N = 4$ sous-tétraèdres** aux sommets $\implies D = \frac{\ln 4}{\ln 2} = 2{,}0000$ (dimension entière égale à $2$, malgré sa nature fractale 3D !).`,
            String.raw`• **Surface fractale tétraédrique / Koch 3D (Diapos 13 & 21)** : chaque face triangulaire est remplacée par **$N = 6$ sous-triangles** $\implies D = \frac{\ln 6}{\ln 2} \approx 2{,}5850 > 2$.`,
            String.raw`Autre erreur fréquente : inverser le numérateur et le dénominateur en écrivant $\frac{\ln(1/S)}{\ln N}$ au lieu de $\frac{\ln N}{\ln(1/S)}$ (pour Koch, cela donnerait $0{,}79 < 1$, ce qui est impossible pour une courbe connexe !).`,
          ],
        },
        {
          type: 'table',
          id: 'ch7-table-dimensions',
          caption: 'Tableau de référence des dimensions fractales des objets du Chapitre 7',
          headers: ['Objet fractal', 'Diapo(s)', String.raw`Copies $N$`, String.raw`Échelle $S$`, 'Formule exacte', 'Valeur approchée'],
          rows: [
            ['**Courbe / Flocon de Koch**', '7, 20', String.raw`$4$`, String.raw`$1/3$`, String.raw`$\dfrac{\ln 4}{\ln 3}$`, String.raw`$\approx 1{,}2619$`],
            ['**Triangle de Sierpiński**', '10, 11', String.raw`$3$`, String.raw`$1/2$`, String.raw`$\dfrac{\ln 3}{\ln 2}$`, String.raw`$\approx 1{,}5850$`],
            ['**Tapis de Sierpiński**', '11', String.raw`$8$`, String.raw`$1/3$`, String.raw`$\dfrac{\ln 8}{\ln 3}$`, String.raw`$\approx 1{,}8928$`],
            ['**Tétraèdre de Sierpiński**', '12', String.raw`$4$`, String.raw`$1/2$`, String.raw`$\dfrac{\ln 4}{\ln 2}$`, String.raw`$= 2{,}0000$`],
            ['**Surface tétraédrique (Koch 3D)**', '13, 21', String.raw`$6$`, String.raw`$1/2$`, String.raw`$\dfrac{\ln 6}{\ln 2}$`, String.raw`$\approx 2{,}5850$`],
            ['**Éponge de Menger**', '12', String.raw`$20$`, String.raw`$1/3$`, String.raw`$\dfrac{\ln 20}{\ln 3}$`, String.raw`$\approx 2{,}7268$`],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    /* =========================================================================
       SECTION 5 : Type 2 — Fractales auto-affines, mouvement brownien & terrains
       ========================================================================= */
    {
      id: 'ch7-fractales-autoaffines',
      title: 'Type 2 : Fractales auto-affines, mouvement brownien et génération de terrains',
      slideRange: 'Diapositives 22–23',
      summary: String.raw`Facteurs d’échelle anisotropes selon les axes, modélisation réaliste des reliefs, nuages et étendues d’eau à l’aide du mouvement brownien et de la marche aléatoire.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La deuxième grande famille du cours rassemble les **fractales auto-affines** (Diapositive 22). Contrairement aux fractales auto-similaires — dont le changement d’échelle est **isotrope** (une homothétie appliquant le même facteur $s$ selon toutes les directions de l’espace) —, une fractale auto-affine fait intervenir **différents facteurs d’échelle selon les axes de coordonnées** ($s_x, s_y, s_z$ distincts, transformation affine anisotrope) et admet des **variations aléatoires**.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Cette anisotropie est physiquement indispensable pour modéliser les **terrains montagneux**, les **nuages** et les **étendues d’eau** (Diapositive 22) : sur un relief terrestre $z = h(x, y)$, les coordonnées horizontales $(x, y)$ et l’altitude $z$ ne jouent pas des rôles symétriques et ne se dilatent pas avec le même rapport lorsqu’on change d’échelle d’observation. Les deux illustrations de la diapositive 22 mettent en regard le rendu final réaliste d’une chaîne montagneuse brumeuse et le maillage 3D triangulé rugueux sous-jacent qui porte ce relief.`,
        },
        {
          type: 'list',
          title: 'Outils mathématiques de construction (Diapositive 23)',
          items: [
            String.raw`**Marche aléatoire / mouvement brownien 2D** : une trajectoire plane $(x_k, y_k)$ évolue par déplacements aléatoires successifs indépendants ; la courbe obtenue dans le plan forme des amas irréguliers et auto-similaires en moyenne.`,
            String.raw`**Mouvement brownien 1D** : le graphe $h(t)$ d’un processus brownien unidimensionnel présente un profil fortement dentelé, statistiquement identique à la ligne de crête d’une chaîne de montagnes.`,
            String.raw`**Extension 2D pour les terrains** : en généralisant ce processus à une fonction de hauteur $z = h(x, y)$ sur une grille régulière ou triangulée, on synthétise directement des surfaces montagneuses, des fonds marins, des vagues ou des champs de densité nuageuse.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch7-formule-fbm',
          title: 'Loi d’échelle auto-affine du mouvement brownien (et fBm)',
          latex: String.raw`\operatorname{Var}\!\big(B(t + \Delta t) - B(t)\big) \propto |\Delta t|^{2H}, \qquad D_{1\mathrm{D}} = 2 - H, \qquad D_{2\mathrm{D}} = 3 - H`,
          variables: [
            {
              symbol: String.raw`B(t)`,
              meaning: String.raw`Altitude ou déplacement aléatoire à la position $t$ (pour le mouvement brownien standard, $H = \frac{1}{2}$ et la variance croît linéairement avec $|\Delta t|$).`,
            },
            {
              symbol: String.raw`H`,
              meaning: String.raw`Paramètre de Hurst ($0 < H < 1$) contrôlant la régularité : quand on multiplie l’abscisse par $r$, l’amplitude verticale est statistiquement multipliée par $r^H \neq r$, d’où le caractère **auto-affine**.`,
            },
            {
              symbol: String.raw`D_{1\mathrm{D}},\; D_{2\mathrm{D}}`,
              meaning: String.raw`Dimension fractale d’un profil 1D ($D = 1{,}5$ pour le brownien standard) et d’une surface de terrain 2D ($D = 2{,}5$ pour $H = \frac{1}{2}$). Plus $H$ est petit, plus $D$ est grande et plus le terrain paraît escarpé.`,
            },
          ],
          note: String.raw`On retrouve ici le lien direct avec la diapositive 17 : certaines procédures de génération de terrains prennent directement la dimension fractale cible $D$ (ou $H = 3 - D$) comme paramètre d’entrée pour ajuster la rugosité du relief.`,
        },
        {
          type: 'table',
          id: 'ch7-table-compare-types12',
          caption: 'Comparaison entre fractales auto-similaires (déterministes / statistiques) et fractales auto-affines',
          headers: ['Famille', 'Facteurs d’échelle', 'Aléatoire', 'Exemples & Applications'],
          rows: [
            [
              '**Auto-similaire déterministe**',
              String.raw`Isotrope (même $s$ selon tous les axes)`,
              'Non (reproduction exacte)',
              'Flocon de Koch, Sierpiński, Éponge de Menger, arbres/fougères réguliers',
            ],
            [
              '**Auto-similaire statistique**',
              'Isotrope en moyenne (variations aléatoires possibles)',
              'Oui (générateur, déplacements, échelle)',
              'Côtes, dendrites/givre, fougères organiques, forêts de fractales',
            ],
            [
              '**Auto-affine**',
              String.raw`**Différents selon les axes** (anisotrope, $r$ horizontal vs $r^H$ vertical)`,
              'Oui (mouvement brownien, marche aléatoire)',
              'Terrains montagneux, nuages, étendues d’eau',
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    /* =========================================================================
       SECTION 6 : Type 3 — Fractales self-squaring (Julia & Mandelbrot)
       ========================================================================= */
    {
      id: 'ch7-fractales-self-squaring',
      title: 'Type 3 : Fractales self-squaring — Ensembles de Julia et de Mandelbrot',
      slideRange: 'Diapositives 24–29',
      summary: String.raw`Dynamique itérative dans le plan complexe $F(z) = z^2 + c$, décomposition réelle, critère d’échappement $|z| > 2$, dualité Julia / Mandelbrot, coloration par temps d’échappement et zooms profonds.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La troisième famille du cours regroupe les **fractales *self-squaring*** (littéralement « auto-élévation au carré », Diapositive 24). Contrairement aux fractales géométriques qui subdivisent des segments ou des polygones dans l’espace euclidien, ces fractales opèrent dans le **plan complexe $\mathbb{C}$** en itérant une transformation quadratique élémentaire sur un nombre complexe $z = x + i y$ :`,
        },
        {
          type: 'formula',
          id: 'ch7-formule-self-squaring',
          title: 'Transformation self-squaring et décomposition en coordonnées réelles (Diapositive 24)',
          latex: String.raw`F(z) = z^2 + c \quad \Longleftrightarrow \quad \begin{cases} x_{k+1} = x_k^2 - y_k^2 + c_x \\ y_{k+1} = 2 x_k y_k + c_y \end{cases}`,
          variables: [
            {
              symbol: String.raw`z_k = x_k + i y_k`,
              meaning: String.raw`Position complexe à l’itération $k$ (avec $i^2 = -1$).`,
            },
            {
              symbol: String.raw`c = c_x + i c_y`,
              meaning: String.raw`Paramètre complexe : **constante fixée** pour un ensemble de Julia, **variable du plan** pour l’ensemble de Mandelbrot.`,
            },
            {
              symbol: String.raw`|z_k|^2 = x_k^2 + y_k^2`,
              meaning: String.raw`Module au carré utilisé pour tester numériquement la divergence sans calculer de racine carrée.`,
            },
          ],
          note: String.raw`Le développement algébrique $(x_k + i y_k)^2 = (x_k^2 - y_k^2) + i(2 x_k y_k)$ fournit immédiatement les deux équations réelles indispensables pour les calculs à la main à l’examen et pour l’implémentation sur CPU/GPU.`,
        },
        {
          type: 'list',
          title: 'Les trois comportements possibles d’une orbite (Diapositive 24)',
          items: [
            String.raw`**Diverger à l’infini** : $|z_k| \xrightarrow[k\to\infty]{} +\infty$. Un théorème classique garantit que dès que $|z_k| > \max(2, |c|)$ — et simplement **$|z_k| > 2$** (soit $x_k^2 + y_k^2 > 4$) pour l’ensemble de Mandelbrot — la suite diverge irréversiblement vers l’infini.`,
            String.raw`**Converger vers un point appelé l’attracteur** : les itérés se rapprochent d’un point fixe attractif (ou oscillent vers un cycle périodique attractif fini, comme le cycle $0 \leftrightarrow -1$ pour $c = -1$).`,
            String.raw`**Rester sur la frontière de l’objet** : les itérés demeurent bornés sans jamais se stabiliser vers un attracteur intérieur, décrivant une trajectoire chaotique le long du bord fractal.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`À partir de cette unique équation $z_{k+1} = z_k^2 + c$, deux objets célèbres émergent selon le rôle attribué à $c$ et à $z_0$ :`,
        },
        {
          type: 'list',
          title: 'Ensemble de Julia (Diapositive 25) vs Ensemble de Mandelbrot (Diapositive 26)',
          items: [
            String.raw`**Ensemble de Julia (pour $c$ fixé)** : on fixe une **constante** $c \in \mathbb{C}$ et l’on parcourt toutes les positions initiales $z_0 \in \mathbb{C}$ du plan. Les points $z_0$ dont la suite **ne diverge pas** forment l’ensemble de Julia (plus rigoureusement l’*ensemble de Julia rempli* $K_c$, dont la frontière est $J_c = \partial K_c$). La diapositive 25 présente trois cas emblématiques :
              1) $c = (-1{,}3,\; 0)$ : forme allongée horizontalement, symétrique par rapport aux deux axes, possédant un intérieur noir **connexe** ;
              2) $c = (0{,}4,\; 0)$ : silhouette bilobée verticale **sans intérieur noir connexe** — l’ensemble se pulvérise en une « poussière » totalement discontinue (poussière de Fatou/Cantor) ;
              3) $c = (0{,}3,\; 0{,}5)$ : motif en « S » torsadé à symétrie centrale uniquement (car $c_y \neq 0$), avec un intérieur noir **connexe**.`,
            String.raw`**Ensemble de Mandelbrot $\mathcal{M}$ (Diapositive 26)** : **$c$ n’est plus une constante mais la variable** parcourant le plan complexe, tandis que l’on fixe le point initial à **$z_0 = 0$**. Un point $c$ appartient à $\mathcal{M}$ si et seulement si la suite $z_0 = 0,\; z_{k+1} = z_k^2 + c$ reste bornée. Visuellement, $\mathcal{M}$ se compose d’une **cardioïde principale** (à droite, interceptant l’axe réel en $c = 1/4 = 0{,}25$), tangente à gauche au **disque principal** centré en $c = -1$ (de rayon $1/4$), entourés d’une infinité de petits **bulbes** et prolongés à gauche par une fine **antenne** réelle jusqu’à $c = -2$.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch7-formule-mandelbrot',
          title: 'Définition formelle de l’ensemble de Mandelbrot et critère d’échappement',
          latex: String.raw`\mathcal{M} = \left\{ c \in \mathbb{C} \;\middle|\; z_0 = 0,\; z_{k+1} = z_k^2 + c \text{ reste bornée} \right\}, \qquad |z_k|^2 = x_k^2 + y_k^2 > 4 \implies c \notin \mathcal{M}`,
          variables: [
            {
              symbol: String.raw`\mathcal{M}`,
              meaning: String.raw`Ensemble de Mandelbrot dans le plan complexe des paramètres $c$ (entièrement contenu dans le disque $|c| \le 2$).`,
            },
            {
              symbol: String.raw`z_0 = 0`,
              meaning: String.raw`Point critique unique de $F(z) = z^2 + c$ (où $F'(z) = 2z = 0$), dont le comportement décide de la connexité de l’ensemble de Julia associé.`,
            },
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch7-mandelbrot-julia-map',
          title: 'Carte de correspondance entre l’ensemble de Mandelbrot et les ensembles de Julia',
          caption: String.raw`L’ensemble de Mandelbrot agit comme un catalogue topologique des ensembles de Julia : tout $c \in \mathcal{M}$ (intérieur ou frontière) engendre un ensemble de Julia **connexe** (cercle pour $c=0$, formes en « 8 », lapins, dendrites sur les filaments, segment pour $c=-2$), tandis que tout $c \notin \mathcal{M}$ (comme $c = (0{,}4, 0)$) le brise en une **poussière totalement discontinue**.`,
          slideRef: 'Diapositive 27',
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Théorème fondamental de correspondance (Fatou-Julia, Diapositive 27)',
          body: [
            String.raw`Un ensemble de Julia quadratique ne connaît que deux topologies possibles : soit il est **connexe** (d’un seul tenant), soit il est **totalement discontinu** (poussière de points isolés).`,
            String.raw`L’ensemble de Mandelbrot $\mathcal{M}$ est précisément l’ensemble des paramètres $c \in \mathbb{C}$ pour lesquels l’ensemble de Julia associé est **connexe** : $c \in \mathcal{M} \iff J_c \text{ connexe}$. Cela explique immédiatement les exemples de la diapositive 25 : $c = (-1{,}3, 0) \in \mathcal{M}$ et $c = (0{,}3, 0{,}5) \in \mathcal{M}$ sont connexes, tandis que $c = (0{,}4, 0) \notin \mathcal{M}$ (puisque $0{,}4 > 0{,}25$, au-delà de la pointe droite de la cardioïde) est totalement discontinu.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Pour produire les rendus spectaculaires en couleur des diapositives 28 et 29, on utilise l’algorithme du **temps d’échappement** (*escape-time*). Pour chaque pixel converti en coordonnée complexe $w$, on itère la récurrence jusqu’à ce que $|z_k|^2 > 4$ ou que l’on atteigne un plafond $k_{\max}$. Si $k = k_{\max}$, le pixel est présumé appartenir à l’ensemble (colorié en noir, ou selon un dégradé interne reflétant la vitesse de convergence vers l’attracteur comme dans la cardioïde de la diapo 28). Sinon, l’entier $k$ mesure la **vitesse de divergence** et indexe une palette de couleurs dessinant des couronnes concentriques de plus en plus fines à l’approche de la frontière. Les zooms successifs de la diapositive 29 (vue globale $\to$ vallée des hippocampes $\to$ doubles spirales $\to$ **mini-Mandelbrot**) révèlent l’infinie richesse et la quasi-autosimilarité de cette frontière.`,
        },
        {
          type: 'code',
          language: 'pseudocode',
          title: 'Algorithme Escape-Time unifié pour Mandelbrot et Julia (Diapositives 25–29)',
          caption: 'Test d’échappement sans racine carrée (x² + y² <= 4) et coloration par vitesse de divergence k.',
          highlightLines: [4, 5, 6, 7, 8, 9, 13, 14, 15],
          code: `Algorithme Rendu_SelfSquaring(largeur, hauteur, max_iter, mode, c_fixe):
  Pour chaque pixel (px, py) de l'image :
    w ← ConvertirPixelEnComplexe(px, py)        // w = (wx, wy)
    Si mode == JULIA alors :
      (x, y) ← (w.x, w.y)                       // z_0 varie selon le pixel
      (cx, cy) ← (c_fixe.x, c_fixe.y)           // c reste constant
    Sinon (mode == MANDELBROT) :
      (x, y) ← (0, 0)                           // z_0 = 0 fixé
      (cx, cy) ← (w.x, w.y)                     // c varie selon le pixel
    Fin Si

    k ← 0
    Tant que (x*x + y*y <= 4.0) et (k < max_iter) faire :
      x_suiv ← x*x - y*y + cx                   // Partie réelle de z^2 + c
      y_suiv ← 2.0 * x * y + cy                 // Partie imaginaire de z^2 + c
      x ← x_suiv ; y ← y_suiv
      k ← k + 1
    Fin Tant que

    Si k == max_iter alors :
      Image[px, py] ← NOIR                      // Orbite bornée (dans l'ensemble)
    Sinon :
      Image[px, py] ← PaletteCouleur(k)         // Couronnes de vitesse de divergence
    Fin Si
  Fin Pour`,
        },
        {
          type: 'table',
          id: 'ch7-table-julia-mandelbrot',
          caption: 'Tableau comparatif entre ensemble de Julia et ensemble de Mandelbrot',
          headers: ['Critère', 'Ensemble de Julia', String.raw`Ensemble de Mandelbrot $\mathcal{M}$`],
          rows: [
            [String.raw`**Paramètre $c$**`, '**Constante fixée** pour toute l’image', '**Variable** parcourant le plan complexe'],
            [String.raw`**Point de départ $z_0$**`, '**Variable** parcourant le plan complexe', String.raw`**Fixé** à $z_0 = 0 + 0i$`],
            ['**Nombre d’ensembles**', String.raw`Une infinité (un ensemble par valeur de $c$)`, 'Un **unique** ensemble de référence'],
            ['**Topologie**', String.raw`Connexe si $c \in \mathcal{M}$, totalement discontinu si $c \notin \mathcal{M}$`, 'Connexe (carte d’indexation de tous les ensembles de Julia)'],
            ['**Seuil d’échappement**', String.raw`$|z_k| > \max(2, |c|)$`, String.raw`$|z_k| > 2 \iff x_k^2 + y_k^2 > 4$`],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    /* =========================================================================
       SECTION 7 : La grammaire de formes (Shape Grammar)
       ========================================================================= */
    {
      id: 'ch7-grammaire-de-formes',
      title: 'La grammaire de formes (Shape Grammar)',
      slideRange: 'Diapositives 30–32',
      summary: String.raw`Règles de production directement géométriques avec marqueur d’orientation, sous-formes émergentes, dérivations multiples, subdivision polygonale récursive et construction d’édifices.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Si la géométrie fractale excelle pour les formes organiques et irrégulières, la modélisation procédurale d’objets structurés — en particulier l’**architecture** — fait appel à la **grammaire de formes** (*Shape Grammar*, Diapositives 30 à 32). Elle se définit comme un **ensemble de règles appliquées à un objet initial afin d’ajouter des niveaux de détail** (Diapositive 30). Point essentiel explicitement mentionné par le cours : ces règles de transformation ne se cantonnent pas à la seule géométrie, elles peuvent également être appliquées pour **ajouter des surfaces de couleur ou de texture**.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Une grammaire de formes opère directement dans l’espace géométrique (2D ou 3D) plutôt que sur de simples chaînes de caractères. Chaque règle est de la forme $\text{Sous-forme gauche} \longrightarrow \text{Sous-forme droite}$ : dès que la configuration gauche est reconnue dans la figure courante (à une similitude ou transformation autorisée près), elle peut être remplacée par la configuration droite. Ce mécanisme autorise la détection de **sous-formes émergentes** — des figures géométriques qui n’existaient pas dans l’objet initial mais apparaissent par combinaison d’étapes précédentes.`,
        },
        {
          type: 'steps',
          title: 'Analyse du système à deux règles et dérivations divergentes (Diapositive 30)',
          steps: [
            {
              label: 'Rôle du marqueur géométrique `+`',
              detail: String.raw`Les deux règles de la diapositive 30 comportent un marqueur cyan « + » servant de repère d’ancrage : il supprime toute ambiguïté de position et d’orientation (symétries d’un carré ou d’un « L ») lors de l’application d’une règle.`,
            },
            {
              label: 'Règle 1 (transformation du carré)',
              detail: String.raw`Un **carré** portant le marqueur « + » dans son coin inférieur gauche est déplacé / remplacé par un carré positionné en **diagonale haut-droite** par rapport au marqueur « + ».`,
            },
            {
              label: 'Règle 2 (transformation de la forme en « L »)',
              detail: String.raw`Une **forme en « L »** (assemblage de 3 petits carrés, marqueur « + » au coin inférieur gauche) est transformée en une forme en « L » telle que le marqueur « + » se retrouve dans son **coin rentrant intérieur**.`,
            },
            {
              label: 'Deux dérivations distinctes depuis le même objet initial',
              detail: String.raw`À partir d’un même objet initial constitué de deux « L » opposés reliés par un sommet, la **dérivation supérieure** ($2 \to 1 \to 2 \to 2 \to 1$) produit une croix symétrique enrichie de carrés emboîtés, tandis que la **dérivation inférieure** ($2 \to 1 \to 2 \to 1 \to 1$) aboutit à une composition éclatée en trois morceaux (un carré isolé, un groupe diagonal et un escalier).`,
            },
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch7-shape-grammar',
          title: 'Grammaire de formes : règles avec marqueur « + » et dérivations divergentes',
          caption: String.raw`À partir d’un même objet initial et de deux règles élémentaires (carré et forme en « L » repérés par le marqueur « + »), le choix de la règle appliquée et de la sous-forme reconnue (y compris émergente) conduit à des structures géométriques finales radicalement différentes.`,
          slideRef: 'Diapositive 30',
        },
        {
          type: 'paragraph',
          text: String.raw`La diapositive 31 illustre la puissance de la **subdivision polygonale récursive** par grammaire de formes. Une unique règle élémentaire découpe un **trapèze** par une droite oblique en un **trapèze plus petit** et un **triangle**. Appliquée récursivement à une forme initiale en **motif de moulin** (un grand carré découpé en $4$ trapèzes disposés en rotation autour d’un carré central incliné), cette simple règle engendre un pavage complexe et harmonieux de trapèzes et triangles imbriqués (rappelant les treillis géométriques traditionnels), tandis que le cœur central est raffiné en motif circulaire.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Enfin, la diapositive 32 présente l’application phare en synthèse d’images : la **construction d’édifices** (modélisation procédurale architecturale). En partant d’un volume englobant simple posé sur un socle, des règles hiérarchiques de découpe, d’extrusion, de retrait et d’instanciation raffinent progressivement l’enveloppe en blocs parallélépipédiques imbriqués, niveaux d’étages, baies vitrées cloisonnées, balcons, porte-à-faux et toitures en treillis, avant que des règles d’apparence n’habillent les faces de couleurs et de textures.`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Deux pièges fréquents sur la grammaire de formes',
          body: [
            String.raw`1. **Non-déterminisme fécond** : contrairement à une fractale déterministe unique, une grammaire de formes ne produit pas une seule figure figée ; le même objet initial et le même jeu de règles génèrent toute une **famille de variantes** selon la séquence de règles choisie.`,
            String.raw`2. **Géométrie + Apparence** : ne répondez jamais qu’une grammaire de formes ne modifie que la géométrie — la diapositive 30 souligne explicitement que les règles peuvent aussi ajouter des **surfaces de couleur ou de texture**.`,
          ],
        },
      ],
    },

    /* =========================================================================
       SECTION 8 : Les systèmes de particules
       ========================================================================= */
    {
      id: 'ch7-systemes-de-particules',
      title: 'Les systèmes de particules : phénomènes fluides et évolutifs',
      slideRange: 'Diapositives 33–34',
      summary: String.raw`Modélisation d’objets flous et dynamiques (fumée, feu, feux d’artifice, chutes d’eau, explosions) par un grand nombre de primitives élémentaires animées par des forces ou le hasard, avec coloration de trajectoire.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Certains phénomènes naturels ne possèdent ni frontière rigide bien définie ni surface polygonale stable : c’est le cas de la **fumée**, du **feu**, des **explosions**, des **feux d’artifice**, des **étincelles** ou des **chutes d’eau**. Pour ces objets à **aspect fluide** qui **changent continûment avec le temps** (phénomènes d’**écoulement**, de **gonflement** ou d’**éclaboussement**), la modélisation surfacique classique échoue. On recourt alors aux **systèmes de particules** (Diapositives 33 et 34).`,
        },
        {
          type: 'list',
          title: 'Propriétés fondamentales d’un système de particules (Diapositive 33)',
          items: [
            String.raw`**Représentation par nuage élémentaire** : l’objet global est modélisé comme une collection dynamique de centaines ou de milliers de primitives simples : **sphère**, **ellipsoïde**, **cube**, etc.`,
            String.raw`**Attributs individuels et cycle de vie** : chaque particule naît au niveau d’un émetteur avec des propriétés propres — **position** $\vec{p}$, **vitesse** $\vec{v}$, **forme / taille**, **couleur**, **transparence** ($\alpha$) et **durée de vie** $T_{\max}$ — qui évoluent au fil du temps jusqu’à sa disparition.`,
            String.raw`**Dynamique du mouvement** : le déplacement de chaque particule peut être **aléatoire** (dispersion turbulente de fumée ou d’étincelles) ou **contrôlé par une force** physique (gravité $\vec{g}$, vent, poussée d’Archimède, résistance de l’air via $\vec{a} = \vec{F}/m$).`,
            String.raw`**Coloration du chemin** : le **chemin** (trajectoire / traînée entre positions successives) de chaque particule est coloré, produisant les filets lumineux caractéristiques des feux d’artifice, gerbes d’étincelles ou jets d’eau en mouvement.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch7-formule-particules',
          title: 'Mise à jour cinématique d’une particule au pas de temps Δt',
          latex: String.raw`\vec{a}_i(t) = \frac{\vec{F}_i(t)}{m_i}, \qquad \vec{v}_i(t + \Delta t) = \vec{v}_i(t) + \vec{a}_i(t)\,\Delta t + \vec{\eta}_i, \qquad \vec{p}_i(t + \Delta t) = \vec{p}_i(t) + \vec{v}_i(t + \Delta t)\,\Delta t`,
          variables: [
            {
              symbol: String.raw`\vec{p}_i,\; \vec{v}_i,\; \vec{a}_i`,
              meaning: String.raw`Position, vitesse et accélération de la $i$-ième particule à l’instant $t$.`,
            },
            {
              symbol: String.raw`\vec{F}_i / m_i`,
              meaning: String.raw`Résultante des forces externes (gravité, vent, traînée) divisée par la masse $m_i$ de la particule.`,
            },
            {
              symbol: String.raw`\vec{\eta}_i`,
              meaning: String.raw`Perturbation stochastique éventuelle modélisant le mouvement aléatoire ou la turbulence.`,
            },
          ],
          note: String.raw`À chaque pas $\Delta t$, l’âge de la particule augmente ($\text{âge}_i \leftarrow \text{âge}_i + \Delta t$), sa couleur et son opacité $\alpha_i$ sont interpolées en fonction du ratio $\text{âge}_i / T_{\max}$, et la particule est supprimée dès que $\text{âge}_i \ge T_{\max}$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Les deux rendus de la diapositive 34 illustrent parfaitement cette polyvalence : à gauche, une **explosion / boule de feu incandescente** dont le cœur jaune brillant se dégrade en orange puis en rouge sombre en périphérie (la couleur traduisant le refroidissement avec l’âge) tout en projetant des étincelles blanches lumineuses dans toutes les directions ; à droite, une **fontaine / gerbe de particules** sur un relief sombre où des centaines de particules suivent des trajectoires paraboliques gouvernées par la gravité, avec des **chemins colorés** (violet/magenta au sommet, jaune-blanc intense dans le panache, puis traînées violettes au sol lors des éclaboussements).`,
        },
        {
          type: 'code',
          language: 'pseudocode',
          title: 'Boucle temporelle générique d’un système de particules (Diapositives 33–34)',
          caption: 'Cycle complet : émission, intégration des forces / bruit aléatoire, gestion de la durée de vie et rendu avec coloration du chemin.',
          highlightLines: [3, 6, 7, 10, 11, 13],
          code: `Algorithme MiseAJour_SystemeParticules(P, dt, emetteur, F_ext):
  // 1. Émission de nouvelles particules (taux d'émission * dt)
  GenererNouvellesParticules(P, emetteur, dt)

  // 2. Mise à jour dynamique et cycle de vie
  Pour chaque particule p dans P :
    p.age ← p.age + dt
    Si p.age >= p.duree_vie alors :
      Supprimer(P, p)
    Sinon :
      p.pos_prec ← p.pos                        // Mémorisée pour colorer le chemin
      a ← F_ext(p) / p.masse                    // Gravité, vent, traînée...
      p.vit ← p.vit + a * dt + BruitAleatoire()
      p.pos ← p.pos + p.vit * dt
      u ← p.age / p.duree_vie                   // Avancement normalisé dans [0, 1]
      p.couleur ← InterpolerCouleur(u)          // Ex. jaune -> orange -> rouge
      p.alpha   ← InterpolerTransparence(u)     // Fondu progressif vers 0
    Fin Si
  Fin Pour

  // 3. Rendu graphique
  Pour chaque particule p dans P :
    DessinerCheminColore(p.pos_prec, p.pos, p.couleur, p.alpha)
    DessinerPrimitive(p.forme, p.pos, p.taille, p.couleur, p.alpha)
  Fin Pour`,
        },
        {
          type: 'table',
          id: 'ch7-table-synthese-chapitre',
          caption: 'Bilan comparatif des trois grandes approches de modélisation procédurale du Chapitre 7',
          headers: ['Approche', 'Principe clé', 'Objets cibles privilégiés', 'Avantages & Limites'],
          rows: [
            [
              '**Géométrie fractale** (auto-similaire, auto-affine, *self-squaring*)',
              String.raw`Transformation itérative $P_{k+1} = F(P_k)$, initiateur/générateur, mouvement brownien ou $z^2+c$`,
              'Végétation, forêts, côtes, montagnes, nuages, eaux, motifs complexes',
              'Détail multi-échelle compact ; borné en rendu par le nombre d’itérations et la résolution d’écran',
            ],
            [
              '**Grammaire de formes** (*Shape Grammar*)',
              'Règles de production géométriques (marqueur `+`), sous-formes émergentes, couleurs/textures',
              'Construction d’édifices, façades, villes, motifs architecturaux et pavages',
              'Grande diversité de variantes depuis un même jeu de règles ; conception rigoureuse des règles nécessaire',
            ],
            [
              '**Systèmes de particules**',
              'Nuage de primitives simples (sphère, ellipsoïde, cube), forces / aléatoire, coloration du chemin',
              'Fumée, feu, explosions, feux d’artifice, chutes d’eau, étincelles, éclaboussements',
              'Idéal pour les phénomènes flous et dynamiques ; coût élevé à grand nombre de particules, gestion délicate de la transparence et des collisions rigides',
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },
  ],
};
