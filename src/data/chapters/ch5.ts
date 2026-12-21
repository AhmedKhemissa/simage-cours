import type { Chapter } from '../../types/course';

export const ch5: Chapter = {
  id: 'ch5',
  number: 5,
  slug: 'parties-cachees',
  title: 'Élimination des parties cachées',
  shortTitle: 'Parties cachées',
  subtitle:
    'Algorithmes de détection des surfaces visibles en espace-objet, espace-image et hybrides : Back-Face Detection, Z-Buffer, Tri de la profondeur, Arbre BSP, Warnock et Lancer de rayons.',
  sourcePdf: 'Chapitre 5 — Élimination des parties cachées.pdf',
  slideCount: 25,
  estimatedMinutes: 55,
  keywords: [
    'Parties cachées',
    'Surfaces visibles',
    'Espace-objet',
    'Espace-image',
    'Méthodes combinées',
    'Back-Face Detection',
    'Z-Buffer',
    'Depth-Buffer',
    'Balayage de lignes (Scanline)',
    'Calcul incrémental',
    'Tri de la profondeur',
    'Technique du peintre',
    'Newell-Newell-Sancha',
    'Occlusion cyclique',
    'Arbre BSP',
    'Parcours infixe',
    'Subdivision d’image (Warnock)',
    'Lancer de rayons (Ray Casting)',
  ],
  objectives: [
    'Classer les 6 algorithmes d’élimination des parties cachées selon leur espace d’opération : espace-objet, espace-image ou combiné.',
    String.raw`Appliquer le critère de détection des faces arrière ($\vec{V} \cdot \vec{N} > 0$, simplifié en $C \le 0$ en coordonnées de projection) et expliquer pourquoi il ne suffit que pour un unique objet convexe.`,
    String.raw`Écrire le pseudo-code exact du Z-Buffer et calculer la profondeur par balayage de lignes avec $z = \frac{-Ax - By - D}{C}$ et $\Delta z = -\frac{A}{C}\Delta x - \frac{B}{C}\Delta y$.`,
    'Évaluer les 4 tests du Tri de la profondeur (technique du peintre), décider d’une permutation et expliquer l’origine ainsi que la résolution du risque de boucle infinie (occlusion cyclique).',
    'Construire un arbre BSP et dérouler son parcours infixe (arrière vers avant) pour obtenir l’ordre d’affichage depuis n’importe quel point de vue.',
    'Appliquer les 3 tests récursifs de l’algorithme de subdivision de l’image (Warnock) et déterminer la surface visible par lancer de rayons (Ray Casting).',
  ],
  lab: {
    labId: 'lab-ch5-zbuffer-bsp',
    title: 'Z-Buffer Scanline, Back-Face Culling & Arbre BSP',
    subtitle:
      'Suivez pixel par pixel l’évolution du z-buffer et du frame-buffer avec le calcul incrémental, vérifiez l’invariance à l’ordre des surfaces et déplacez la caméra autour d’un arbre BSP 2D.',
    slideRefs: 'Diapositives 4–11, 20–21',
    objectives: [
      'Observer le filtrage des faces arrière selon le signe de la composante C de la normale.',
      'Comparer en direct le frame-buffer et le z-buffer lors du balayage de lignes de surfaces qui se chevauchent ou s’intersectent.',
      'Vérifier expérimentalement que l’ordre de soumission des surfaces ne modifie pas le résultat final du Z-Buffer.',
      'Déplacer librement l’observateur sur la scène BSP de la diapositive 21 et suivre l’ordre d’affichage produit par le parcours infixe.',
    ],
  },
  sections: [
    {
      id: 'ch5-problematique-classification',
      title: 'Problématique générale et classification des algorithmes',
      slideRange: 'Diapositives 1–3',
      summary:
        'Déterminer quelles parties d’une scène 3D sont visibles depuis un point de vue donné constitue le problème central de visibilité ; les algorithmes se classent en trois grandes catégories.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Lorsqu’une scène tridimensionnelle est projetée sur le plan image, des objets proches masquent tout ou partie d’objets plus éloignés, et les faces arrière d’un solide opaque sont cachées par ses propres faces avant. **L’élimination des parties cachées** (*Hidden Surface Removal* / *Visible Surface Detection*, Diapositive 2) consiste à identifier exactement quelles surfaces — ou portions de surfaces — sont **visibles depuis un point de vue donné**.',
        },
        {
          type: 'paragraph',
          text: 'Aucune méthode unique n’est universellement optimale : le choix de l’algorithme dépend étroitement de la **nature de la scène** (statique vs dynamique, densité et complexité géométrique) et de la **nature des objets** (convexes vs concaves, maillages polygonaux, surfaces quadriques, CSG, matériaux opaques vs semi-transparents).',
        },
        {
          type: 'list',
          title: 'Les trois grandes familles d’algorithmes de visibilité (Diapositive 3)',
          items: [
            String.raw`**Méthodes espace-objet (*Object-space*) :** opèrent **directement sur la géométrie 3D** des objets avant toute discrétisation en pixels. Leur précision est indépendante de la résolution écran, mais leur coût croît avec le nombre de polygones $n$ (jusqu’à $O(n^2)$ pour les comparaisons par paires). Exemples du cours : **Détection des faces arrière** et **Arbre BSP**.`,
            String.raw`**Méthodes espace-image (*Image-space*) :** opèrent **sur la projection 2D pixel par pixel** dans le plan image. La visibilité est tranchée à la résolution $W \times H$ de l’écran, ce qui rend le coût moins sensible aux interactions complexes entre polygones. Exemples du cours : **Tampon de profondeur (Z-Buffer)** et **Lancer de rayons (Ray Casting)**.`,
            '**Méthodes combinées (hybrides espace-objet & espace-image) :** associent des tests géométriques 3D (espace-objet) à un traitement ou une subdivision dans le plan projeté (espace-image). Exemples du cours : **Tri de la profondeur (technique du peintre)** et **Subdivision de l’image (Warnock)**.',
          ],
        },
        {
          type: 'table',
          id: 'ch5-table-taxonomie',
          caption: 'Classification des 6 algorithmes du Chapitre 5 selon leur espace d’opération',
          headers: ['Famille', 'Algorithmes du cours', 'Unité de décision', 'Sensibilité principale'],
          rows: [
            ['**Espace-objet**', 'Détection des faces arrière (*Back-Face*) ; Arbre **BSP**', 'Polygones / plans dans l’espace 3D', String.raw`Nombre de polygones $n$ (indépendant de la résolution écran).`],
            ['**Espace-image**', 'Tampon de profondeur (**Z-Buffer**) ; **Lancer de rayons** (*Ray Casting*)', String.raw`Pixel $(x, y)$ dans le plan image`, String.raw`Résolution de l’image $W \times H$ et surface projetée.`],
            ['**Combinée (hybride)**', '**Tri de la profondeur** (*Peintre*) ; **Subdivision de l’image** (*Warnock*)', 'Polygones triés / régions 2D + tests 3D', 'Complexité de recouvrement, cycles et densité locale.'],
          ],
          stickyFirstCol: true,
        },
      ],
    },
    {
      id: 'ch5-backface-detection',
      title: 'Détection des faces arrière (Back-Face Detection / Culling)',
      slideRange: 'Diapositives 4–6',
      summary:
        'Méthode espace-objet simple et ultra-rapide qui rejette les faces orientées à l’opposé de l’observateur par un simple produit scalaire, voire un test de signe sur une seule composante en projection.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La **détection des faces arrière** (*back-face detection* ou *back-face culling*, Diapositive 4) est une méthode **espace-objet** simple et rapide qui rejette avant tout affichage les faces d’un polyèdre tournant le dos à l’observateur. Elle réutilise directement le **vecteur normal sortant** $\vec{N} = (A, B, C)$ calculé au Chapitre 4 (par produit vectoriel de sommets ordonnés en sens anti-horaire vu de l’extérieur).`,
        },
        {
          type: 'formula',
          id: 'ch5-eq-backface-general',
          title: 'Critère général de détection des faces arrière (espace-objet)',
          latex: String.raw`\vec{V} \cdot \vec{N} > 0 \;\Longrightarrow\; \text{le polygone est une face arrière (cachée, rejetée)}`,
          variables: [
            { symbol: String.raw`\vec{N} = (A, B, C)`, meaning: 'Vecteur normal sortant perpendiculaire à la surface du polygone.' },
            { symbol: String.raw`\vec{V}`, meaning: 'Vecteur de **direction de l’observation**, dirigé **de l’observateur vers la scène**.' },
            { symbol: String.raw`\theta`, meaning: String.raw`Angle entre $\vec{V}$ et $\vec{N}$ : $\vec{V} \cdot \vec{N} = \|\vec{V}\|\,\|\vec{N}\|\cos\theta > 0 \iff \theta < 90^\circ$ (la normale s’éloigne de l’observateur).` },
          ],
          note: String.raw`Si $\vec{V} \cdot \vec{N} < 0$, l’angle entre le regard et la normale est obtus ($> 90^\circ$) : la normale pointe vers l’observateur et la face est une **face avant** potentiellement visible.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Lorsque les coordonnées ont été transformées en **coordonnées de projection** (Diapositive 5), la direction du regard devient parallèle à l’axe $Z$ : $\vec{V} = (0, 0, V_z)$. Le produit scalaire se réduit alors à un seul produit $\vec{V} \cdot \vec{N} = V_z \cdot C$. Dans le repère de visualisation main droite du cours où $+V_z$ pointe vers l’observateur, le regard s’enfonce selon $-V_z$, donc $V_z < 0$ (par exemple $\vec{V} = (0, 0, -1)$). Le test se simplifie spectaculairement :`,
        },
        {
          type: 'formula',
          id: 'ch5-eq-backface-proj',
          title: 'Critère simplifié en coordonnées de projection (direction du regard parallèle à Z)',
          latex: String.raw`\vec{V} = (0, 0, V_z) \;\; (V_z < 0) \;\Longrightarrow\; \vec{V} \cdot \vec{N} = V_z \cdot C \ge 0 \;\Longleftrightarrow\; C \le 0 \quad (\text{face arrière})`,
          variables: [
            { symbol: String.raw`C`, meaning: String.raw`Troisième composante ($z$) du vecteur normal sortant $\vec{N} = (A, B, C)$ en coordonnées de projection.` },
            { symbol: String.raw`C = 0`, meaning: String.raw`Cas limite d’un polygone vu exactement par la tranche (son plan contient la ligne de vue ; aire projetée nulle $\to$ rejeté).` },
          ],
          note: String.raw`Aucun produit scalaire complet n’est requis : un seul test de signe sur $C$ par polygone suffit, soit une complexité temporelle strictement linéaire en $O(n)$ et spatiale en $O(1)$.`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Vigilance critique : convention du vecteur de vue V',
          body: [
            String.raw`Dans ce Chapitre 5 (Diapositives 4–5), le vecteur $\vec{V}$ est défini **de l’observateur vers la scène** (ce qui donne $\vec{V} \cdot \vec{N} > 0 \implies$ face arrière et $V_z < 0 \implies C \le 0$).`,
            String.raw`Ne confondez pas cette convention avec celle de l’**éclairage de Phong** (Chapitre 6), où le vecteur $\vec{V}$ est orienté **de la surface vers l’observateur** (ce qui inverse le signe du produit scalaire !).`,
          ],
        },
        {
          type: 'paragraph',
          text: '**Domaine d’application et limites (Diapositive 6).** Cette méthode ne résout **à elle seule** le problème des parties cachées que sur un **unique objet convexe opaque**, où chaque facette est **complètement visible ou complètement cachée**. Elle **échoue seule** dans trois cas courants :',
        },
        {
          type: 'list',
          items: [
            '**Objets concaves :** une face avant peut occulter partiellement ou totalement une autre face avant du même objet (ex. un solide en forme de « U » ou un tore).',
            '**Scènes multi-objets :** une face avant d’un objet proche peut cacher une face avant d’un objet plus lointain.',
            '**Surfaces ouvertes ou objets transparents :** une feuille plane est visible des deux côtés, et un objet transparent laisse apparaître ses propres faces arrière.',
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Rôle réel en synthèse d’images : le pré-filtrage',
          body: [
            String.raw`Bien qu’insuffisante seule pour une scène générale, la détection des faces arrière élimine en moyenne **environ 50 % des polygones** d’un solide fermé pour un coût quasi nul ($O(n)$). Elle est donc systématiquement activée comme **étape de pré-filtrage** en amont d’un algorithme complet tel que le Z-Buffer ou le tri en profondeur.`,
          ],
        },
      ],
    },
    {
      id: 'ch5-zbuffer',
      title: 'Le tampon de profondeur (Depth-Buffer / Z-Buffer)',
      slideRange: 'Diapositives 7–11',
      summary:
        'Algorithme espace-image incontournable des GPU modernes : il conserve la profondeur minimale et la couleur de la surface la plus proche pour chaque pixel, sans aucun tri préalable.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La méthode du **tampon de profondeur** (*depth-buffer* ou **z-buffer**, Diapositive 7) opère dans **l’espace-image** et traite chaque surface **point par point** (pixel par pixel après projection). Elle associe à chaque pixel $(x, y)$ de l’écran **deux valeurs stockées dans deux tampons** de dimensions $W \times H$ :`,
        },
        {
          type: 'list',
          items: [
            String.raw`Sa **profondeur** minimale courante dans le **z-buffer** (tampon de profondeur).`,
            String.raw`Sa **couleur / intensité** correspondante dans le **frame-buffer** (tampon d’image ou tampon chromatique).`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Sur la figure de la diapositive 7, la ligne de projection issue du pixel $(x, y)$ traverse successivement trois surfaces $S_1$ (la plus proche du plan de visualisation), $S_2$ (intermédiaire) et $S_3$ (la plus éloignée). À l’issue du parcours de toutes les surfaces — **quel que soit l’ordre dans lequel elles sont traitées** — le ` + '`z-buffer(x, y)`' + String.raw` contient la profondeur de $S_1$ et le ` + '`frame-buffer(x, y)`' + String.raw` contient sa couleur.`,
        },
        {
          type: 'diagram',
          diagramId: 'ch5-backface-zbuffer',
          title: 'Détection des faces arrière (Diapos 4–5) et principe du Z-Buffer (Diapos 7–8)',
          caption: String.raw`À gauche : comparaison de la normale sortante $\vec{N}$ avec la direction du regard $\vec{V}$ (rejet si $\vec{V}\cdot\vec{N} > 0$, soit $C \le 0$). À droite : un rayon issu du pixel $(x, y)$ traverse $S_1, S_2, S_3$ ; le Z-Buffer ne conserve que la surface $S_1$ de plus petite profondeur $z$.`,
          slideRef: 'Diapositives 4–8',
        },
        {
          type: 'code',
          language: 'pseudocode',
          title: 'Algorithme exact du Z-Buffer (Diapositive 8)',
          code: `Pour chaque point (x, y) de l'image
    z-buffer(x, y) = infini
    frame-buffer(x, y) = I_Background
fin pour

Pour chaque surface S
    pour chaque point (x, y)
        calculer la profondeur z
        si (z < z-buffer(x, y)) alors
            z-buffer(x, y) = z, frame-buffer(x, y) = I_S(x, y)
    fin pour
fin pour`,
          caption: String.raw`Convention de profondeur positive depuis le plan de visualisation ($z$ petit = plus proche). Initialisation à $+\infty$ (en pratique $z_{\max}$, ex. $1{,}0$) et mise à jour stricte dès que $z < \text{z-buffer}(x, y)$. Complexité temporelle : $O(W\cdot H + \sum_S \text{Aire\_projetée}(S))$ ; complexité spatiale : $O(W\cdot H)$.`,
          highlightLines: [2, 3, 9, 10],
        },
        {
          type: 'paragraph',
          text: String.raw`**Accélération par balayage de lignes (*Scanline*, Diapositives 9–10).** Évaluer directement l’équation du plan pour chaque pixel serait redondant. On parcourt donc chaque polygone **ligne horizontale par ligne horizontale** ($y = \text{cte}$) : on détermine d’abord **l’intersection des lignes de balayage avec les bords (arêtes)** du polygone, puis on calcule **la profondeur de chaque pixel à partir du pixel adjacent** en exploitant la linéarité du plan (cohérence spatiale).`,
        },
        {
          type: 'formula',
          id: 'ch5-eq-z-plan',
          title: 'Calcul analytique de la profondeur z d’un point projeté (x, y)',
          latex: String.raw`Ax + By + Cz + D = 0 \quad (C \neq 0) \;\Longrightarrow\; z = \frac{-Ax - By - D}{C}`,
          variables: [
            { symbol: String.raw`A, B, C, D`, meaning: 'Coefficients de l’équation du plan portant la face polygonale.' },
            { symbol: String.raw`(x, y)`, meaning: 'Coordonnées du pixel projeté dans le plan image.' },
            { symbol: String.raw`z`, meaning: String.raw`Profondeur calculée de la surface au droit du pixel $(x, y)$.` },
          ],
          note: String.raw`Notez que si $C = 0$, la surface est perpendiculaire au plan de projection (vue par la tranche) et a déjà été éliminée par le back-face culling ($C \le 0$).`,
        },
        {
          type: 'formula',
          id: 'ch5-eq-delta-z',
          title: 'Formule incrémentale de profondeur en balayage de lignes (Diapositive 10)',
          latex: String.raw`\Delta z = -\frac{A}{C}\,\Delta x - \frac{B}{C}\,\Delta y`,
          variables: [
            { symbol: String.raw`-\dfrac{A}{C}`, meaning: String.raw`Pas constant en profondeur d’un pixel à son voisin de droite ($\Delta x = 1, \Delta y = 0$) : $z(x + 1, y) = z(x, y) - \dfrac{A}{C}$.` },
            { symbol: String.raw`\Delta y = -1`, meaning: String.raw`Le long d’une arête de pente $m = \dfrac{\Delta y}{\Delta x}$ ($\Delta x = -\dfrac{1}{m}$), le pas d’une ligne à la suivante vaut également une constante : $z_{\text{suiv}} = z_{\text{cour}} + \dfrac{A/m + B}{C}$.` },
          ],
          note: 'Le gain de calcul est majeur : une fois la profondeur initiale calculée au bord gauche de la ligne, chaque pixel suivant ne coûte **qu’une seule addition** !',
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Calcul incrémental sur une ligne de balayage',
          body: [
            String.raw`Pour un polygone porté par le plan $2x + 4y + 2z - 10 = 0$ ($A = 2, B = 4, C = 2, D = -10$), la profondeur au pixel $(1, 1)$ vaut $z(1, 1) = \dfrac{-2(1) - 4(1) - (-10)}{2} = \dfrac{4}{2} = 2$.`,
            String.raw`L’incrément horizontal vaut $-\dfrac{A}{C} = -\dfrac{2}{2} = -1$. Sans recalculer la fraction complète, on obtient immédiatement $z(2, 1) = 2 - 1 = 1$ puis $z(3, 1) = 1 - 1 = 0$.`,
          ],
        },
        {
          type: 'list',
          title: 'Avantages et inconvénients du Z-Buffer (Diapositive 11)',
          items: [
            String.raw`**Avantage — Simplicité et généralité :** méthode très simple pour les surfaces polygonales (et extensible à toute surface où $z(x, y)$ est calculable) ; **aucun tri** n’est nécessaire ; gère naturellement les **intersections de polygones** et les **cycles d’occlusion** sans aucun découpage.`,
            String.raw`**Avantage — Élimination immédiate des points cachés :** tout fragment dont $z \ge \text{z-buffer}(x, y)$ est immédiatement rejeté sans modifier le frame-buffer (et s’accélère encore avec le *back-face culling* ou un test *early-Z* matériel).`,
            String.raw`**Inconvénient principal (Diapo 11) — Consommation mémoire :** exige de stocker un tableau complet de profondeurs de taille $W \times H$ (typiquement 24 ou 32 bits par pixel) en plus du frame-buffer.`,
            '**Autres limites pratiques :** précision numérique finie provoquant du **Z-fighting** (scintillement lorsque deux surfaces sont presque confondues), **transparence** non gérée directement (car le mélange alpha exige un rendu ordonné de l’arrière vers l’avant), et crénelage (*aliasing*) lié à la résolution discrète.',
          ],
        },
      ],
    },
    {
      id: 'ch5-tri-profondeur',
      title: 'Tri de la profondeur (Depth-Sort / Technique du peintre)',
      slideRange: 'Diapositives 12–19',
      summary:
        'Méthode hybride qui trie les surfaces de la plus éloignée à la plus proche pour les peindre successivement, mais doit recourir à 4 tests de séparation et à un découpage en cas d’occlusion cyclique.',
      blocks: [
        {
          type: 'paragraph',
          text: 'L’algorithme de **tri de la profondeur** (*depth-sort*, formalisé par Newell, Newell et Sancha et connu sous le nom de **technique du peintre**, Diapositive 12) est une méthode **combinée** qui opère à la fois dans **l’espace-objet** et dans **l’espace-image** :',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            String.raw`**Étape 1 (espace-objet) :** toutes les surfaces sont **triées selon l’ordre décroissant de leur profondeur** (de la plus éloignée à la plus proche de l’observateur, classiquement selon leur profondeur maximale $z_{\max}$).`,
            '**Étape 2 (espace-image) :** les surfaces sont **affichées dans cet ordre en commençant par la plus éloignée**. Comme un peintre sur sa toile, les surfaces plus proches recouvrent les plus éloignées dans le frame-buffer, **sans aucun besoin de Z-buffer**.',
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`**Gestion des chevauchements en $Z$ (Diapositive 13).** Soit $S_1$ la surface en tête de liste (la plus grande profondeur $z_{\max}$) et $S_2$ une surface qui la suit dans la liste triée. Si leurs intervalles de profondeur $[z_{\min}, z_{\max}]$ sont **disjoints** ($z_{\min}(S_1) > z_{\max}(S_2)$), il n’y a **aucun chevauchement en profondeur** : $S_1$ est strictement derrière $S_2$ et peut être **affichée immédiatement**. En revanche, s’il existe un **chevauchement en profondeur $Z$** entre $S_1$ et $S_2$, le tri par $z_{\max}$ seul ne suffit plus à garantir que $S_1$ ne masque pas $S_2$ : on exécute alors une séquence de **4 tests**, rangés par **coût de calcul croissant** (Diapositives 14–17).`,
        },
        {
          type: 'steps',
          title: 'Les 4 tests de séparation pour le couple (S₁, S₂) en chevauchement Z',
          steps: [
            {
              label: 'Test 1 — Les rectangles englobants dans le plan XY ne se chevauchent pas (Diapo 14)',
              detail: String.raw`On compare les boîtes englobantes alignées sur les axes (AABB 2D) des projections de $S_1$ et $S_2$. Si leurs projections sont séparées en $x$ ou en $y$, elles ne peuvent s’occulter en aucun pixel $\implies$ l’ordre $(S_1, S_2)$ est valide.`,
              latex: String.raw`x_{\max}(S_1) < x_{\min}(S_2) \;\lor\; x_{\max}(S_2) < x_{\min}(S_1) \;\lor\; y_{\max}(S_1) < y_{\min}(S_2) \;\lor\; y_{\max}(S_2) < y_{\min}(S_1)`,
            },
            {
              label: 'Test 2 — La surface S₁ est complètement derrière le plan de S₂ (Diapo 15)',
              detail: String.raw`On évalue l’équation du plan de $S_2$ pour **tous les sommets** $(x, y, z)$ de $S_1$ (test demi-espace du Chapitre 4). Si tous les sommets de $S_1$ sont du côté opposé à l’observateur par rapport au plan de $S_2$, alors $S_1$ est intégralement derrière $S_2$ $\implies$ afficher $S_1$ avant $S_2$ est sûr.`,
              latex: String.raw`\forall P(x,y,z) \in S_1,\quad A_2 x + B_2 y + C_2 z + D_2 \le 0 \quad (\text{normale de } S_2 \text{ vers l'observateur})`,
            },
            {
              label: 'Test 3 — La surface S₂ est complètement devant le plan de S₁ (Diapo 16)',
              detail: String.raw`Symétrique du Test 2 (utile lorsque le plan prolongé de $S_2$ coupe $S_1$, faisant échouer le Test 2, mais que $S_2$ reste entièrement devant le plan prolongé de $S_1$). On évalue l’équation du plan de $S_1$ pour tous les sommets de $S_2$ : si tous sont du côté de l’observateur, $(S_1, S_2)$ est valide.`,
              latex: String.raw`\forall Q(x,y,z) \in S_2,\quad A_1 x + B_1 y + C_1 z + D_1 \ge 0 \quad (\text{normale de } S_1 \text{ vers l'observateur})`,
            },
            {
              label: 'Test 4 — Les projections exactes des surfaces sur le plan XY ne se chevauchent pas (Diapo 17)',
              detail: 'Même si les rectangles englobants (Test 1) se chevauchent dans un coin, deux polygones inclinés (ex. deux losanges) peuvent avoir des projections exactes disjointes. Ce test d’intersection exacte de polygones 2D étant le plus coûteux, il n’est exécuté qu’en dernier recours.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Règle de décision et permutation (Diapositive 18)',
          body: [
            String.raw`**Si au moins un des 4 tests réussit** (les tests sont évalués dans l’ordre $1 \to 2 \to 3 \to 4$ et l’on s’arrête dès le premier succès) : **on ne change pas l’ordre**, la surface $S_1$ peut être affichée avant $S_2$.`,
            String.raw`**Si tous les 4 tests échouent** (par exemple sur la diapositive 18 où un long segment $S_1$ ayant un $z_{\max}$ supérieur passe en réalité devant un segment $S_2$ plus court) : **on interchange $S_1$ et $S_2$** dans la liste de tri (plaçant $S_2$ devant $S_1$) et **on répète les tests** sur la liste réordonnée.`,
          ],
        },
        {
          type: 'paragraph',
          text: '**Risque de boucle infinie et blocage cyclique (Diapositive 19).** L’échange systématique en cas d’échec des 4 tests comporte un **danger majeur** : l’algorithme risque de **boucler à l’infini** dans deux configurations géométriques où aucun ordre global valide n’existe pour les polygones entiers :',
        },
        {
          type: 'list',
          items: [
            String.raw`**Occlusion cyclique :** 3 surfaces ou plus se recouvrent mutuellement en cycle ($A$ cache $B$, $B$ cache $C$, $C$ cache $A$). La diapositive 19 illustre un **blocage cyclique à 4 bandes rectangulaires entrelacées en carré** où la bande gauche passe sur la bande haute, la haute sur la droite, la droite sur la basse et la basse sur la gauche.`,
            String.raw`**Polygones qui s’intersectent mutuellement** dans l’espace 3D : une partie de $S_1$ est devant $S_2$ et une autre partie est derrière $S_2$.`,
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch5-depth-sort-cycle',
          title: 'Tests du Tri de la profondeur et blocage cyclique à 4 facettes',
          caption: 'Illustration des configurations clés de Newell-Newell-Sancha : séparation par plans (Tests 2 et 3), permutation après échec des 4 tests, et cycle d’occlusion à 4 bandes entrelacées provoquant une boucle infinie sans découpage.',
          slideRef: 'Diapositives 14–19',
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Deux solutions au risque de boucle infinie (Diapositive 19)',
          body: [
            'En pratique, on marque toute surface déjà déplacée afin de détecter un cycle, puis on applique l’une des **deux solutions** présentées dans le cours :',
            '1. **Subdiviser (découper) les facettes** selon le plan de l’autre facette afin de briser le cycle ou l’intersection.',
            '2. **Utiliser les arbres BSP (*Binary Space Partitioning*)** pour obtenir directement un tri sans cycle.',
            String.raw`**Bilan :** complexité $O(n \log n)$ au mieux, $O(n^2)$ au pire (plus découpages) ; ne requiert **aucun Z-buffer** et gère **naturellement la transparence** (mélange arrière $\to$ avant), mais impose de refaire le tri dès que la caméra se déplace.`,
          ],
        },
      ],
    },
    {
      id: 'ch5-bsp-tree',
      title: 'L’arbre BSP (Binary Space Partitioning)',
      slideRange: 'Diapositives 20–21',
      summary:
        'Un arbre BSP pré-calcule une partition binaire de la scène en coupant les faces sécantes, puis restitue par un simple parcours infixe l’ordre exact du peintre en temps linéaire pour n’importe quel point de vue.',
      blocks: [
        {
          type: 'paragraph',
          text: 'L’**arbre BSP** (*Binary Space Partitioning*, Diapositive 20) reprend la **technique du peintre** (affichage de l’arrière vers l’avant), mais supprime le coût de retri à chaque déplacement de caméra pour les scènes statiques ainsi que tout risque de boucle infinie. C’est une méthode **espace-objet** fondée sur deux phases distinctes :',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            '**Construction récursive de l’arbre (pré-calcul) :** on choisit le plan d’une surface comme **plan de partitionnement** (racine). Ce plan coupe l’espace en deux demi-espaces : le côté **intérieur** (demi-espace arrière / négatif) et le côté **extérieur** (demi-espace avant / positif). Chaque autre surface est classée dans le sous-arbre correspondant ; **si une surface traverse le plan de partitionnement, elle est subdivisée en deux fragments** placés chacun dans son demi-espace. On répète récursivement dans chaque sous-arbre. Ce découpage élimine définitivement tout cycle d’occlusion et toute intersection !',
            '**Affichage pour un point de vue quelconque (parcours infixe) :** on effectue un **parcours infixe** (*in-order traversal*) guidé par la position de l’observateur par rapport au plan du nœud courant : on affiche d’abord **le sous-arbre du côté opposé à l’observateur** (le plus éloigné), puis **la surface du nœud courant**, et enfin **le sous-arbre du même côté que l’observateur** (le plus proche).',
          ],
        },
        {
          type: 'code',
          language: 'pseudocode',
          title: 'Parcours infixe d’affichage d’un arbre BSP (Diapositive 20)',
          code: `AfficherBSP(noeud, PositionObservateur):
    si noeud == NULL alors retourner

    si PositionObservateur est du côté EXTÉRIEUR (avant) du plan(noeud) alors
        AfficherBSP(noeud.fils_interieur, PositionObservateur)   // 1. Arrière d'abord
        Afficher(noeud.surface)                                   // 2. Nœud courant
        AfficherBSP(noeud.fils_exterieur, PositionObservateur)   // 3. Avant ensuite
    sinon
        AfficherBSP(noeud.fils_exterieur, PositionObservateur)   // 1. Arrière d'abord
        Afficher(noeud.surface)                                   // 2. Nœud courant
        AfficherBSP(noeud.fils_interieur, PositionObservateur)   // 3. Avant ensuite
    fin si`,
          caption: String.raw`À chaque nœud, on teste simplement le signe de l’équation du plan de ` + '`noeud`' + String.raw` au point ` + '`PositionObservateur`' + String.raw`. Le parcours visite chaque nœud exactement une fois, soit une complexité de rendu en **$O(N)$** linéaire en le nombre de nœuds !`,
          highlightLines: [4, 5, 6, 7],
        },
        {
          type: 'paragraph',
          text: 'La **diapositive 21** illustre la construction et le parcours sur une scène 2D (vue de dessus) composée de **5 segments `1, 2, 3, 4, 5`** observés depuis le haut (flèche verticale dirigée vers le bas). Le plan du segment **`1`** (racine) place **`3`** dans son fils gauche et **`2, 4, 5`** dans son fils droit (du côté de l’observateur). Dans ce demi-espace droit, le plan du segment **`2`** sépare **`5`** (fils gauche, côté bas-droite éloigné de l’observateur) et **`4`** (fils droit, côté haut-gauche proche de l’observateur).',
        },
        {
          type: 'diagram',
          diagramId: 'ch5-bsp-tree',
          title: 'Scène 2D à 5 segments et arbre BSP correspondant (Diapositive 21)',
          caption: 'Partitionnement par le plan 1 (séparant 3 à gauche et {2, 4, 5} à droite) puis par le plan 2 (séparant 5 à gauche et 4 à droite), produisant l’ordre d’affichage arrière → avant : 3 → 1 → 5 → 2 → 4.',
          slideRef: 'Diapositive 21',
        },
        {
          type: 'steps',
          title: 'Trace pas à pas du parcours infixe sur l’exemple de la diapositive 21',
          steps: [
            {
              label: '1. Examen de la racine 1',
              detail: 'L’observateur (en haut) se trouve du côté **droit** du plan `1` (côté de `2, 4, 5`). On applique donc l’ordre infixe : **Fils gauche (`3`) ' + String.raw`$\to$` + ' Racine (`1`) ' + String.raw`$\to$` + ' Fils droit (`2`)**.',
            },
            {
              label: '2. Descente dans le sous-arbre gauche (feuille 3)',
              detail: 'Le nœud `3` est une feuille sans enfants : on **affiche `3`** en premier (le plus éloigné).',
            },
            {
              label: '3. Affichage de la racine 1',
              detail: 'Après avoir peint tout son côté opposé à la caméra, on **affiche `1`**.',
            },
            {
              label: '4. Descente dans le sous-arbre droit (nœud 2)',
              detail: 'Au nœud `2`, l’observateur (en haut) se trouve du côté **droit** du plan `2` (côté de `4`, haut-gauche). On parcourt donc **Fils gauche (`5`) ' + String.raw`$\to$` + ' Nœud (`2`) ' + String.raw`$\to$` + ' Fils droit (`4`)** : on **affiche `5`**, puis on **affiche `2`**, et enfin on **affiche `4`** (le plus proche).',
              latex: String.raw`\text{Ordre final d'affichage (arrière } \longrightarrow \text{ avant)} \;:\quad 3 \;\longrightarrow\; 1 \;\longrightarrow\; 5 \;\longrightarrow\; 2 \;\longrightarrow\; 4`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Atout majeur et limite de l’arbre BSP',
          body: [
            String.raw`**Indépendance du point de vue :** pour une scène **statique** (comme les niveaux intérieurs des moteurs *Doom* et *Quake*), l’arbre BSP n’est construit **qu’une seule fois**. Quel que soit le déplacement de la caméra, le parcours infixe fournit l’ordre exact arrière $\to$ avant en **$O(N)$** (et gère donc parfaitement la transparence !).`,
            String.raw`**Limites :** la construction est coûteuse si la scène est **dynamique** (objets mobiles obligeant à reconstruire ou mettre à jour l’arbre), et les découpages de faces traversant les plans de partition augmentent le nombre total de polygones $N$ par rapport au nombre initial $n$.`,
          ],
        },
      ],
    },
    {
      id: 'ch5-subdivision-warnock',
      title: 'La subdivision de l’image (Algorithme de Warnock)',
      slideRange: 'Diapositives 22–24',
      summary:
        'Algorithme récursif « diviser pour régner » exploitant la cohérence surfacique de l’image : une région est dessinée immédiatement si la visibilité y est triviale, sinon subdivisée en 4 quadrants.',
      blocks: [
        {
          type: 'paragraph',
          text: 'La **subdivision de l’image** (*Area Subdivision* ou **algorithme de Warnock**, Diapositive 22) est une méthode **combinée** qui opère **essentiellement dans l’espace-image** tout en s’appuyant sur des **opérations géométriques de l’espace-objet**. Elle suit une approche **diviser pour régner** analogue à un **Quadtree** construit dynamiquement sur la fenêtre d’affichage :',
        },
        {
          type: 'list',
          items: [
            'On examine la région rectangulaire courante du plan image (initialement l’écran entier).',
            'Si la visibilité dans cette région ne pose **aucun problème ambigu** (situation simple), on réalise **directement l’affichage** de la région.',
            'Sinon, on **subdivise la région en 4 sous-régions égales** (4 quadrants) et on réitère récursivement le processus sur chacune d’elles, concentrant ainsi le calcul uniquement dans les zones géométriquement complexes.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Pour formuler les tests de décision, Warnock classe chaque polygone projeté selon **4 positions relatives** par rapport à la région courante : **extérieur (disjoint)**, **contenu (intérieur)**, **intersectant** (coupe un bord sans tout couvrir) ou **entourant / contenant** (recouvre intégralement toute la région).',
        },
        {
          type: 'steps',
          title: 'Les 3 tests effectués à chaque itération sur une région (Diapositive 23)',
          steps: [
            {
              label: 'Test 1 — Tous les polygones sont à l’extérieur de la région',
              detail: String.raw`Aucun polygone ne recouvre la région $\implies$ **pas d’affichage** d’objet (la région est simplement remplie avec la couleur de fond ` + '`I_Background`' + ').',
            },
            {
              label: 'Test 2 — Un et un seul polygone concerne la région',
              detail: String.raw`Si **un unique polygone** intersecte la région, est contenu dans la région, ou contient la région, il n’existe aucune occlusion possible $\implies$ **la partie du polygone correspondante est affichée** (le reste recevant la couleur de fond).`,
            },
            {
              label: 'Test 3 — Plus d’un polygone concerne la région',
              detail: 'Si plusieurs polygones intersectent, sont contenus dans ou contiennent la région : **si l’un de ces polygones est strictement devant tous les autres** (et recouvre/contient intégralement la région), **celui-ci est affiché sans subdiviser** ; **autrement, une subdivision en 4 sous-régions est effectuée**.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Décision « pas de subdivision » vs « subdivision » (Diapositive 24) et arrêt au pixel',
          body: [
            String.raw`La diapositive 24 compare deux coupes dans le plan $(X, Z)$ délimitées par les deux bords verticaux de la région :`,
            String.raw`**Cas gauche (« pas de subdivision ») :** un polygone couvre entièrement la largeur de la région et se trouve strictement devant (plus petit $Z$) un second polygone plus court situé derrière lui $\implies$ le premier polygone masque totalement le second dans la région, on l’affiche directement.`,
            String.raw`**Cas droit (« subdivision ») :** deux polygones se rencontrent ou s’intersectent à l’intérieur de la région (aucun unique polygone couvrant n’est strictement devant tous les autres) $\implies$ la région doit être **subdivisée en 4**.`,
            String.raw`**Condition d’arrêt ultime :** si la récursion atteint la taille d’un **unique pixel** sans avoir résolu l’ambiguïté, on évalue simplement la profondeur $z$ de chaque polygone au centre du pixel et on affiche le plus proche.`,
          ],
        },
      ],
    },
    {
      id: 'ch5-lancer-rayons-synthese',
      title: 'Le lancer de rayons (Ray Casting) et tableau comparatif général',
      slideRange: 'Diapositive 25',
      summary:
        'Le lancer de rayons projette une ligne de vue depuis chaque pixel vers la scène 3D pour retenir l’intersection la plus proche, ouvrant la voie au ray tracing réaliste étudié au Chapitre 6.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Le **lancer de rayons** (*Ray Casting*, Diapositive 25) est une méthode **espace-image** qui inverse le trajet physique de la lumière : pour chaque pixel du plan de visualisation, on considère la **ligne de vue (rayon)** qui part de l’œil / du pixel et s’enfonce dans la scène 3D. On calcule **toutes les intersections** entre ce rayon et les objets de la scène ; la **surface visible** en ce pixel est celle dont **l’intersection est la plus proche du pixel**.',
        },
        {
          type: 'paragraph',
          text: String.raw`Sur le schéma de la diapositive 25, un rayon rouge part d’un pixel du plan image, traverse d’abord une **pyramide** (première intersection, la plus proche $\implies$ **surface visible**), puis un **cube** situé derrière la pyramide (seconde intersection, plus éloignée $\implies$ **partie cachée**).`,
        },
        {
          type: 'formula',
          id: 'ch5-eq-ray-casting',
          title: 'Formulation paramétrique du lancer de rayons (Ray Casting)',
          latex: String.raw`R(t) = O + t\,\vec{D} \quad (t > 0), \qquad t_{\min} = \min_{i} \big\{\, t_i \;\big|\; t_i > 0 \text{ et } R(t_i) \in S_i \,\big\}`,
          variables: [
            { symbol: String.raw`O`, meaning: 'Origine du rayon (position de l’œil ou du pixel sur le plan de visualisation).' },
            { symbol: String.raw`\vec{D}`, meaning: 'Vecteur direction unitaire du rayon, dirigé du pixel vers la scène.' },
            { symbol: String.raw`t_i > 0`, meaning: String.raw`Paramètre positif correspondant à l’intersection avec la surface $S_i$ (équation linéaire pour un plan/polygone, équation du $2^{\text{nd}}$ degré pour une sphère/quadrique).` },
            { symbol: String.raw`t_{\min}`, meaning: 'Plus petite distance positive : désigne la surface visible en ce pixel.' },
          ],
          note: String.raw`Si aucun objet n’est intersecté pour $t > 0$, le pixel reçoit la couleur de fond. Le *Ray Casting* ne lance que des rayons primaires (visibilité) ; en relançant récursivement des rayons d’ombre, réfléchis et réfractés, on obtient le **Ray Tracing** complet (Chapitre 6).`,
        },
        {
          type: 'list',
          title: 'Avantages et limites du lancer de rayons',
          items: [
            '**Universalité géométrique :** traite directement et exactement tous types de représentations du Chapitre 4 — **polygones**, **surfaces quadriques** (sphères, ellipsoïdes), **arbres CSG** et **splines** — sans nécessiter de triangulation préalable.',
            '**Extension naturelle au réalisme physique :** sert de socle direct au *ray tracing* (ombres portées nettes, réflexions miroirs, réfractions transparentes).',
            String.raw`**Coût de calcul naïf élevé :** tester chaque rayon contre chaque objet coûte $O(W \cdot H \cdot n)$ ; en pratique, on l’accélère drastiquement à l’aide des structures de partitionnement spatial du Chapitre 4 (**octrees**, **arbres BSP**, hiérarchies englobantes BVH).`,
          ],
        },
        {
          type: 'table',
          id: 'ch5-table-comparatif-6',
          caption: 'Tableau comparatif synthétique des 6 algorithmes d’élimination des parties cachées du Chapitre 5',
          headers: ['Algorithme', 'Espace', 'Principe clé', 'Complexité / Coût', 'Avantages', 'Inconvénients / Limites'],
          rows: [
            [
              '**Détection des faces arrière** (*Back-Face*)',
              'Espace-objet',
              String.raw`$\vec{V} \cdot \vec{N} > 0$ (ou $C \le 0$ en projection)`,
              String.raw`Temps $O(n)$, Mémoire $O(1)$`,
              'Ultra-rapide, très simple, rejette ~50 % des polygones',
              'Suffit uniquement pour un **objet convexe isolé** ; pré-filtre sinon.',
            ],
            [
              '**Tampon de profondeur** (*Z-Buffer*)',
              'Espace-image',
              String.raw`Stocke $z_{\min}$ et couleur par pixel ; incrémental $\Delta z$`,
              String.raw`Temps $O(WH + \sum \text{Aires})$, Mémoire $O(WH)$`,
              'Simple, **aucun tri**, gère cycles & intersections, matériel GPU',
              String.raw`**Mémoire élevée** ($W \times H$), *z-fighting*, transparence délicate.`,
            ],
            [
              '**Tri de la profondeur** (*Peintre*)',
              'Combiné (objet + image)',
              String.raw`Tri décroissant en $Z$, peinture loin $\to$ proche + 4 tests + échange`,
              String.raw`Temps $O(n \log n)$ à $O(n^2)$`,
              'Pas de Z-buffer, gère naturellement la **transparence**',
              String.raw`**Risque de boucle infinie** (cycles/intersections $\to$ découpage), retri si caméra bouge.`,
            ],
            [
              '**Arbre BSP**',
              'Espace-objet (rendu peintre)',
              'Partition binaire par plans + découpage + **parcours infixe**',
              String.raw`Construction coûteuse ; Rendu **$O(N)$**`,
              '**Indépendant du point de vue** (scène statique), sans cycles, gère transparence',
              'Coûteux si scène dynamique ; découpages augmentent le nombre de faces.',
            ],
            [
              '**Subdivision d’image** (*Warnock*)',
              'Combiné (image + tests objet)',
              'Subdivision récursive en 4 quadrants (3 tests par région)',
              'Adaptative (rapide si scène simple, coûteuse si très dense)',
              'Exploite la cohérence surfacique, précis, sans Z-buffer complet',
              'Coût élevé sur scènes très denses (subdivision jusqu’au pixel).',
            ],
            [
              '**Lancer de rayons** (*Ray Casting*)',
              'Espace-image (+ intersections 3D)',
              String.raw`Rayon $O + t\vec{D}$ du pixel vers la scène, sélection de $t_{\min}$`,
              String.raw`Naïf $O(WH \cdot n)$ (accéléré par octree/BSP)`,
              'Gère polygones, quadriques, CSG ; base du *ray tracing*',
              'Coût CPU/GPU élevé sans structure d’accélération spatiale.',
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },
  ],
  examChecklist: [
    'Classer sans erreur les 6 algorithmes : **espace-objet** (Back-Face, BSP), **espace-image** (Z-Buffer, Lancer de rayons) et **combinés** (Tri de la profondeur, Subdivision de l’image).',
    String.raw`Appliquer le **Back-Face Culling** : $\vec{V} \cdot \vec{N} > 0$ ($\vec{V}$ œil $\to$ scène), simplifié en **$C \le 0$** en coordonnées de projection ($V_z < 0$), et rappeler qu’il ne suffit seul que pour un **objet convexe isolé**.`,
    'Savoir écrire le **pseudo-code exact du Z-Buffer** : init `z-buffer = infini`, `frame-buffer = I_Background`, test `si (z < z-buffer(x, y))` et mise à jour des deux tampons.',
    String.raw`Maîtriser les formules du **Z-Buffer scanline** : $z = \frac{-Ax - By - D}{C}$ et $\Delta z = -\frac{A}{C}\Delta x - \frac{B}{C}\Delta y$ (pour le pixel suivant sur la même ligne : $z(x+1, y) = z(x, y) - \frac{A}{C}$).`,
    'Expliquer les avantages du Z-Buffer (simple, **indépendant de l’ordre**, gère cycles/intersections) et son inconvénient majeur du cours (**consommation mémoire**) ainsi que le *z-fighting* et la transparence.',
    String.raw`Citer dans l’ordre les **4 tests du Tri de la profondeur** (boîtes $XY$, $S_1$ derrière plan $S_2$, $S_2$ devant plan $S_1$, projections $XY$ exactes) et la règle : $\ge 1$ succès $\to$ garder l’ordre ; 4 échecs $\to$ **interchanger** et retester.`,
    'Expliquer le **risque de boucle infinie** du tri de la profondeur (blocage cyclique à 4 facettes / intersections) et citer les **2 solutions** (subdiviser les facettes, utiliser un arbre BSP).',
    String.raw`Savoir construire un **arbre BSP**, découper un polygone traversant un plan et dérouler le **parcours infixe** (côté éloigné $\to$ nœud $\to$ côté proche, ex. ` + '`3 → 1 → 5 → 2 → 4`' + String.raw`) pour tout point de vue en $O(N)$.`,
    String.raw`Connaître les **3 tests de Warnock** (tous extérieurs $\to$ fond ; 1 seul polygone $\to$ afficher ; plusieurs $\to$ si un seul couvre la région et est devant tous les autres, afficher sans subdiviser, sinon subdiviser en 4).`,
    String.raw`Formuler le **Lancer de rayons** ($R(t) = O + t\vec{D},\; t > 0$), trouver l’intersection la plus proche ($t_{\min}$) et citer son intérêt (quadriques, CSG, base du *ray tracing*) et son besoin d’accélération spatiale.`,
  ],
};
