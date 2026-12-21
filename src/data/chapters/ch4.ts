import type { Chapter } from '../../types/course';

export const ch4: Chapter = {
  id: 'ch4',
  number: 4,
  slug: 'modelisation-3d',
  title: 'La modélisation 3D',
  shortTitle: 'Modélisation 3D',
  subtitle:
    'Représentations surfaciques (polygones, quadriques, splines) et volumiques (CSG, quadtree, octree, BSP) des objets solides en synthèse d’images.',
  sourcePdf: 'Chapitre 4 — La modélisation 3D.pdf',
  slideCount: 19,
  estimatedMinutes: 45,
  keywords: [
    'Modélisation surfacique (B-Rep)',
    'Modélisation volumique',
    'Énumération spatiale',
    'Surfaces polygonales',
    'Tables de polygones',
    'Cohérence topologique',
    'Équation du plan',
    'Vecteur normal',
    'Sens anti-horaire (CCW)',
    'Test intérieur/extérieur',
    'Maillage triangulaire et quadrilatéral',
    'Surfaces quadriques',
    'Splines (Bézier, B-splines, NURBS)',
    'Arbres CSG',
    'Quadtree',
    'Octree',
    'Arbre BSP',
  ],
  objectives: [
    'Distinguer les deux grandes familles de représentation des objets solides 3D : la modélisation par le bord (surfacique / B-Rep) et l’énumération spatiale (volumique).',
    'Construire et vérifier les 3 tables géométriques d’un objet polygonal (sommets, arêtes, surfaces) à l’aide des 4 règles de cohérence topologique.',
    String.raw`Calculer le vecteur normal sortant $\vec{N} = (P_2 - P_1) \times (P_3 - P_1)$ en sens anti-horaire, déterminer l’équation cartésienne du plan $Ax + By + Cz + D = 0$ et classer un point comme intérieur ou extérieur.`,
    'Comparer les maillages triangulaires et quadrilatéraux, les surfaces quadriques du second degré et les courbes/surfaces splines (Bézier, B-splines, NURBS).',
    'Concevoir et évaluer un arbre CSG (union, intersection, différence) en tenant compte de la non-commutativité de la différence.',
    'Construire un Quadtree (2D) et un Octree (3D) selon le critère d’homogénéité, et expliquer comment un arbre BSP réduit la profondeur grâce aux plans de coupe arbitraires.',
  ],
  lab: {
    labId: 'lab-ch4-mesh-quadtree',
    title: 'Tables de polygones, Normale CCW & Quadtree 2D',
    subtitle:
      'Manipulez un maillage et ses 3 tables géométriques en direct, observez l’inversion de la normale lors d’un changement d’orientation CCW/CW et construisez un Quadtree par homogénéité.',
    slideRefs: 'Diapositives 5–9, 15, 17',
    objectives: [
      'Observer la synchronisation en temps réel entre la géométrie 3D et les tables des sommets, des arêtes et des surfaces.',
      'Déclencher et corriger les 4 tests de cohérence topologique en modifiant la connectivité du maillage.',
      'Visualiser le produit vectoriel et le test intérieur/extérieur en déplaçant un point sonde par rapport à un plan orienté.',
      'Construire un Quadtree 2D pixel par pixel et mesurer la compression spatiale obtenue sur les zones homogènes.',
    ],
  },
  sections: [
    {
      id: 'ch4-familles-representation',
      title: 'Représentation des objets solides : surfacique vs volumique',
      slideRange: 'Diapositives 1–2',
      summary:
        'Il n’existe pas une représentation universelle unique des solides 3D : chaque méthode capture des propriétés géométriques ou internes spécifiques selon l’application visée.',
      blocks: [
        {
          type: 'paragraph',
          text: 'En synthèse d’images 3D, décrire numériquement un objet solide requiert de choisir une structure de données adaptée aux caractéristiques que l’on souhaite exploiter pour produire une scène aussi réaliste et efficace à traiter que possible : rapidité d’affichage sur GPU, finesse des courbures, opérations de perçage ou visualisation de coupes internes.',
        },
        {
          type: 'list',
          title: 'Les deux grandes familles de modélisation 3D',
          items: [
            '**La modélisation par le bord (B-Rep, *Boundary Representation*) ou modélisation surfacique :** décrit l’objet uniquement par son enveloppe extérieure (sa peau ou frontière), sans modéliser son intérieur. Elle regroupe les **surfaces polygonales**, les **surfaces quadriques** et les **courbes/surfaces splines** (Bézier, B-splines, NURBS). Dans le cours, elle est illustrée par une **sphère rouge parfaitement lisse et brillante** présentant des reflets spéculaires nets.',
            '**L’énumération spatiale ou modélisation volumique (*Spatial Enumeration / Volumetric Modeling*) :** décrit l’objet par la région d’espace (le volume complet, intérieur compris) qu’il occupe. Elle regroupe les **arbres CSG**, les **quadtrees** (2D), les **octrees** (3D) et les **arbres BSP**. Dans le cours, elle est illustrée par une **sphère discrétisée en voxels** (petits cubes élémentaires empilés) qui fait apparaître un crénelage spatial en escalier mais renseigne tout l’intérieur du solide.',
          ],
        },
        {
          type: 'table',
          id: 'ch4-table-surfacique-volumique',
          caption: 'Comparaison structurée entre modélisation surfacique (B-Rep) et modélisation volumique',
          headers: ['Critère', 'Modélisation par le bord (Surfacique / B-Rep)', 'Énumération spatiale (Volumique)'],
          rows: [
            ['**Élément décrit**', 'Uniquement la **frontière** (enveloppe 2D plongée en 3D).', 'Le **volume complet**, y compris la matière interne.'],
            ['**Représentation visuelle type**', 'Sphère lisse et brillante (facettes, quadriques ou patches splines).', 'Sphère discrétisée en **voxels** (grille 3D ou arbre hiérarchique).'],
            ['**Coût mémoire**', 'Économique pour des surfaces complexes (proportionnel à la surface).', String.raw`Potentiellement élevé (croissance cubique en $N^3$ sans compression hiérarchique).`],
            ['**Rendu temps réel (GPU)**', 'Optimal : pipeline graphique matériel conçu pour rasteriser des surfaces.', 'Nécessite une conversion en surface ou du lancer de rayons volumique.'],
            ['**Coupes internes & physique**', 'Difficile : un objet coupé apparaît creux si l’intérieur n’est pas décrit.', 'Natif : accès direct aux densités internes, sections et calculs de masse/volume.'],
            ['**Méthodes du chapitre**', 'Surfaces polygonales, surfaces quadriques, courbes & surfaces splines.', 'Arbres CSG, Quadtrees (2D), Octrees (3D), Arbres BSP.'],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Principe de choix d’une représentation',
          body: [
            'La **modélisation surfacique (B-Rep)** s’impose dès que l’on privilégie le rendu visuel interactif et l’aspect extérieur (jeux vidéo, réalité virtuelle, design de carrosseries). La **modélisation volumique** devient indispensable dès que la structure interne ou la validité solide prime (imagerie médicale IRM/scanner, géologie, CAO mécanique par opérations booléennes).',
          ],
        },
      ],
    },
    {
      id: 'ch4-surfaces-polygonales-tables',
      title: 'Surfaces polygonales, tables de polygones et cohérence topologique',
      slideRange: 'Diapositives 3–6',
      summary:
        'Les surfaces polygonales constituent la représentation surfacique la plus répandue en infographie grâce à la linéarité de leurs équations et à une organisation indexée en trois tables géométriques.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Une **surface polygonale** approxime la frontière d’un objet 3D par un ensemble de facettes planes (polygones). Son avantage décisif est la **rapidité du rendu**, car toutes les surfaces et leurs arêtes sont décrites par des **équations linéaires** (plans de polygones et segments de droites), très simples à projeter, découper et rasteriser.',
        },
        {
          type: 'paragraph',
          text: 'L’illustration du **dauphin** dans le cours montre cependant la limite naturelle de cette approximation : un maillage grossier produit un aspect « facetté » (bordures visibles entre polygones), même lorsque l’on concentre des polygones plus petits sur les zones de forte courbure (museau, nageoires, queue) et de plus grands sur le flanc.',
        },
        {
          type: 'list',
          ordered: true,
          title: 'Deux leviers pour obtenir un rendu polygonal plus réaliste',
          items: [
            '**Diviser la surface en polygones plus petits** (subdivision / raffinement du maillage) afin de mieux épouser la courbure réelle de l’objet.',
            '**Utiliser des méthodes d’interpolation** (comme les ombrages de Gouraud ou de Phong, étudiés au Chapitre 6) pour éliminer ou atténuer les discontinuités visuelles aux bordures entre polygones adjacents.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Pour stocker efficacement un objet polygonal sans dupliquer les coordonnées de ses sommets, on sépare les informations en **deux catégories de tables** (Diapositive 4) :',
        },
        {
          type: 'list',
          items: [
            String.raw`**Les tables de données géométriques :** contiennent les coordonnées $(x, y, z)$ des sommets et toutes les relations définissant la topologie et l’orientation spatiale des polygones (sommets, arêtes, surfaces, normales et équations de plans).`,
            '**Les tables attributs :** définissent les propriétés d’apparence et de matériau de l’objet (texture, caractéristiques de surface, transparence, réflexivité, couleur).',
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Plus précisément, les **données géométriques** s’organisent en **3 tables indexées** (Diapositive 5) : une **table des sommets**, une **table des arêtes** et une **table des surfaces (polygones)**. Dans l’exemple de référence du cours, deux polygones adjacents — le quadrilatère $P_1$ (sommets $S_1, S_2, S_3, S_4$) et le triangle $P_2$ (sommets $S_1, S_4, S_5$) — partagent l’arête commune $A_4$.`,
        },
        {
          type: 'diagram',
          diagramId: 'ch4-polygon-tables',
          title: 'Structure indexée des 3 tables géométriques (exemple P1 / P2)',
          caption: String.raw`Deux polygones adjacents $P_1$ (quadrilatère $A_1, A_2, A_3, A_4$) et $P_2$ (triangle $A_4, A_5, A_6$) partageant l’arête $A_4$ et les sommets $S_1, S_4$, reliés par indirection entre la table des sommets, la table des arêtes et la table des surfaces.`,
          slideRef: 'Diapositive 5',
        },
        {
          type: 'table',
          id: 'ch4-table-polygones-d5',
          caption: String.raw`Transcription exacte des 3 tables géométriques pour les polygones $P_1$ et $P_2$ (Diapositive 5)`,
          headers: ['Table des sommets', 'Table des arêtes', 'Table des surfaces (polygones)'],
          rows: [
            [String.raw`$S_1 : x_1, y_1, z_1$`, String.raw`$A_1 : S_1, S_2$`, String.raw`$P_1 : A_1, A_2, A_3, A_4$`],
            [String.raw`$S_2 : x_2, y_2, z_2$`, String.raw`$A_2 : S_2, S_3$`, String.raw`$P_2 : A_4, A_5, A_6$`],
            [String.raw`$S_3 : x_3, y_3, z_3$`, String.raw`$A_3 : S_3, S_4$`, '—'],
            [String.raw`$S_4 : x_4, y_4, z_4$`, String.raw`$A_4 : S_4, S_1$`, '—'],
            [String.raw`$S_5 : x_5, y_5, z_5$`, String.raw`$A_5 : S_4, S_5$`, '—'],
            ['—', String.raw`$A_6 : S_5, S_1$`, '—'],
          ],
          stickyFirstCol: false,
        },
        {
          type: 'list',
          title: 'Avantages de l’organisation indirecte en 3 tables',
          items: [
            String.raw`**Élimination de la redondance :** les coordonnées d’un sommet partagé (comme $S_1$ ou $S_4$) ne sont stockées qu’une seule fois en mémoire.`,
            '**Cohérence lors des déformations :** modifier les coordonnées d’un sommet met instantanément à jour toutes les arêtes et faces incidentes sans jamais ouvrir de fissure dans la surface.',
            String.raw`**Préservation de la topologie :** on retrouve immédiatement l’adjacence entre faces partageant une même arête (ici $A_4$ relie $P_1$ et $P_2$). En pratique, on peut aussi ajouter des pointeurs inverses (arête $\to$ polygones adjacents) pour accélérer les parcours de voisinage.`,
          ],
        },
        {
          type: 'steps',
          title: 'Les 4 vérifications de cohérence topologique (système interactif — Diapositive 6)',
          steps: [
            {
              label: '1. Chaque sommet appartient au moins à deux arêtes',
              detail: String.raw`Un sommet isolé ou « pendant » (de degré $0$ ou $1$) ne peut pas former le coin d’un polygone valide. Sur l’exemple : $S_2 \in \{A_1, A_2\}$ (degré $2$), $S_1 \in \{A_1, A_4, A_6\}$ (degré $3 \ge 2$).`,
            },
            {
              label: '2. Chaque arête appartient au moins à un polygone',
              detail: String.raw`Élimine les arêtes libres ne bordant aucune face. Sur l’exemple : $A_1 \in \{P_1\}$ ($\ge 1$) et $A_4 \in \{P_1, P_2\}$ ($2 \ge 1$). Pour un solide fermé sans bord (*variété fermée*), chaque arête appartient exactement à **2 polygones**.`,
            },
            {
              label: '3. Chaque polygone est fermé',
              detail: String.raw`La suite ordonnée des arêtes d’un polygone doit former un cycle fermé revenant au sommet de départ. Sur l’exemple : $P_1$ parcourt $S_1 \to S_2 \to S_3 \to S_4 \to S_1$ et $P_2$ parcourt $S_1 \to S_4 \to S_5 \to S_1$ (en parcourant $A_4$ en sens inverse).`,
            },
            {
              label: '4. Chaque polygone a au moins une arête partagée',
              detail: String.raw`Garantit qu’aucun polygone n’est isolé du reste d’un objet connexe. Sur l’exemple : $P_1$ et $P_2$ partagent bien l’arête $A_4$.`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Piège classique sur les 4 règles de cohérence',
          body: [
            String.raw`Attention aux seuils exacts : chaque sommet appartient au moins à **deux** arêtes (et non trois — un coin comme $S_2, S_3$ ou $S_5$ n’a que 2 arêtes), et chaque arête appartient au moins à **un** polygone (car une surface ouverte possède des arêtes de bord appartenant à 1 seul polygone).`,
          ],
        },
      ],
    },
    {
      id: 'ch4-normale-interieur-exterieur',
      title: 'Orientation d’une surface : équation du plan, normale et test intérieur/extérieur',
      slideRange: 'Diapositives 7–9',
      summary:
        'L’orientation spatiale de chaque facette polygonale est déterminée par son vecteur normal sortant, calculé par produit vectoriel dans le sens anti-horaire, ce qui permet de distinguer rigoureusement l’intérieur et l’extérieur du solide.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Chaque polygone plan d’un objet 3D s’inscrit dans un plan d’équation cartésienne $Ax + By + Cz + D = 0$. Son orientation spatiale est portée par le **vecteur normal** $\vec{N} = (A, B, C)$, perpendiculaire à la surface. Par convention, on oriente systématiquement $\vec{N}$ **vers l’extérieur** du solide.`,
        },
        {
          type: 'diagram',
          diagramId: 'ch4-normal-ccw',
          title: 'Convention anti-horaire (CCW), normale sortante et demi-espaces',
          caption: String.raw`Trois points non alignés $P_1, P_2, P_3$ parcourus dans le sens contraire des aiguilles d’une montre (vu de l’extérieur) engendrent une normale sortante $\vec{N} = (P_2 - P_1) \times (P_3 - P_1)$ qui sépare l’espace en demi-espace extérieur ($> 0$) et demi-espace intérieur ($< 0$).`,
          slideRef: 'Diapositives 7–9',
        },
        {
          type: 'formula',
          id: 'ch4-eq-plan-normale',
          title: 'Équation du plan et calcul du vecteur normal sortant (sens anti-horaire / CCW)',
          latex: String.raw`Ax + By + Cz + D = 0 \qquad \text{avec} \qquad \vec{N} = (A, B, C) = (P_2 - P_1) \times (P_3 - P_1)`,
          variables: [
            { symbol: String.raw`P_1, P_2, P_3`, meaning: 'Trois sommets **non alignés** du polygone choisis dans **l’ordre contraire des aiguilles d’une montre (CCW)** en observant la surface **de l’extérieur vers l’intérieur**.' },
            { symbol: String.raw`\vec{N} = (A, B, C)`, meaning: 'Vecteur normal perpendiculaire au plan et pointant vers l’extérieur (règle de la main droite).' },
            { symbol: String.raw`D`, meaning: String.raw`Constante du plan calculée pour n’importe quel point $P$ du plan par $\vec{N} \cdot P = -D$, soit $D = -(Ax_1 + By_1 + Cz_1)$.` },
          ],
          note: String.raw`En posant $\vec{u} = P_2 - P_1 = (u_x, u_y, u_z)$ et $\vec{v} = P_3 - P_1 = (v_x, v_y, v_z)$, le produit vectoriel s’écrit $\vec{N} = (u_y v_z - u_z v_y,\; u_z v_x - u_x v_z,\; u_x v_y - u_y v_x)$.`,
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Précision typographique de la diapositive 8',
          body: [
            String.raw`Sur la diapositive 8, le symbole $\times$ est visuellement omis dans l’expression écrite $N = (P_2 - P_1)(P_3 - P_1)$, mais le texte précise explicitement qu’il s’agit du **produit vectoriel**. Veillez également à ce que $P_1, P_2, P_3$ ne soient **jamais alignés** (colinéaires), sans quoi $\vec{N} = \vec{0}$ et le plan est indéfini.`,
            String.raw`Retenez bien le signe de $D$ : puisque $Ax + By + Cz + D = 0$ équivaut à $\vec{N} \cdot P + D = 0$, on a $\vec{N} \cdot P = -D$ (et non $+D$).`,
          ],
        },
        {
          type: 'formula',
          id: 'ch4-test-interieur-exterieur',
          title: 'Test de position d’un point M(x, y, z) par rapport à une surface orientée',
          latex: String.raw`f(x, y, z) = Ax + By + Cz + D \;\begin{cases} > 0 & \Longrightarrow \text{le point } (x, y, z) \text{ est à l'extérieur de la surface} \\ = 0 & \Longrightarrow \text{le point } (x, y, z) \text{ appartient au plan de la surface} \\ < 0 & \Longrightarrow \text{le point } (x, y, z) \text{ est à l'intérieur de la surface} \end{cases}`,
          variables: [
            { symbol: String.raw`(x, y, z)`, meaning: 'Coordonnées cartésiennes du point testé dans le même repère que l’équation du plan.' },
            { symbol: String.raw`f(x,y,z)`, meaning: String.raw`Fonction implicite orientée du plan : proportionnelle à la distance signée au plan le long de $\vec{N}$.` },
          ],
          note: String.raw`Sur le cube de la diapositive 9, la face droite grisée de normale sortante $\vec{N} = (1, 0, 0)$ classe le point $P_1$ (devant la face) à l’extérieur ($> 0$) et le point $P_2$ (dans le cube) à l’intérieur ($< 0$).`,
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Application numérique guidée — Plan, normale et test de points',
          body: [
            String.raw`Soit une face triangulaire de sommets $P_1(0, 0, 2)$, $P_2(2, 0, 2)$ et $P_3(0, 3, 2)$ ordonnés dans le sens anti-horaire vu de l’extérieur. On forme $\vec{u} = P_2 - P_1 = (2, 0, 0)$ et $\vec{v} = P_3 - P_1 = (0, 3, 0)$.`,
            String.raw`Le produit vectoriel donne $\vec{N} = \vec{u} \times \vec{v} = (0, 0, 6)$, donc $(A, B, C) = (0, 0, 6)$. Avec $P_1(0, 0, 2)$, on obtient $D = -\vec{N} \cdot P_1 = -(0 + 0 + 12) = -12$, d’où le plan $6z - 12 = 0$ (ou en simplifiant par $6 > 0$ sans changer l’orientation : $z - 2 = 0$).`,
            String.raw`Pour $M_1(1, 1, 5)$ : $6(5) - 12 = +18 > 0 \implies M_1$ est à **l’extérieur**. Pour $M_2(1, 1, 0)$ : $6(0) - 12 = -12 < 0 \implies M_2$ est à **l’intérieur**.`,
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Généralisation aux polyèdres convexes et lien avec le Chapitre 5',
          body: [
            String.raw`Pour un **polyèdre convexe fermé** dont toutes les normales pointent vers l’extérieur, un point $M(x, y, z)$ appartient strictement à l’intérieur du solide si et seulement si $A_i x + B_i y + C_i z + D_i < 0$ pour **toutes** les faces $i$.`,
            'Ce test de demi-espace est directement réutilisé au Chapitre 5 pour la **détection des faces arrière (*back-face culling*)**, les **tests de séparation du tri de la profondeur** et le partitionnement des **arbres BSP**.',
          ],
        },
      ],
    },
    {
      id: 'ch4-maillages-quadriques',
      title: 'Maillages de polygones et surfaces quadriques',
      slideRange: 'Diapositives 10–11',
      summary:
        'Les surfaces polygonales s’organisent en maillages triangulaires ou quadrilatéraux, tandis que les surfaces quadriques offrent une représentation analytique exacte du second degré pour les primitives courbes usuelles.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Dans un maillage de polygones (Diapositive 10), la surface de l’objet 3D est décrite par un réseau de facettes connectées par leurs sommets et leurs arêtes. Deux types de facettes dominent la pratique : les **triangles** et les **quadrilatères (quads)**.',
        },
        {
          type: 'table',
          id: 'ch4-table-tri-vs-quad',
          caption: 'Comparaison entre maillage triangulaire et maillage quadrilatéral',
          headers: ['Propriété', 'Maillage triangulaire (3 sommets / face)', 'Maillage quadrilatéral (4 sommets / face)'],
          rows: [
            ['**Planarité**', '**Toujours planaire** : 3 points non alignés définissent un unique plan.', '**Non garantie** : en 3D, un 4e sommet peut sortir du plan des 3 premiers.'],
            ['**Convexité**', '**Toujours convexe** : aucun cas dégénéré de remplissage.', 'Peut devenir concave ou croisé lors d’une déformation.'],
            ['**Support matériel GPU**', 'Primitive native directe des cartes graphiques modernes.', 'Doit être triangulé (en 2 triangles) avant la rasterisation matérielle.'],
            ['**Usage privilégié**', 'Rendu temps réel, acquisition par scanner 3D, maillage adaptatif.', 'Modélisation artistique/organique, boucles d’arêtes, subdivision Catmull-Clark.'],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour modéliser exactement certaines formes courbes sans passer par une approximation facettée, on utilise les **surfaces quadriques** (Diapositive 11). Elles sont décrites par des **équations algébriques du $2^{\text{nd}}$ degré** en $(x, y, z)$ et incluent notamment les **sphères**, les **ellipsoïdes**, les **paraboloïdes** et les **hyperboloïdes** (ces trois derniers étant illustrés en fil de fer dans le support). Elles servent très souvent de **primitives de base** pour assembler des objets plus complexes, en particulier dans les **arbres CSG** ou le **lancer de rayons**.`,
        },
        {
          type: 'formula',
          id: 'ch4-eq-quadrique',
          title: 'Équation implicite générale d’une surface quadrique 3D',
          latex: String.raw`Ax^2 + By^2 + Cz^2 + 2Dxy + 2Exz + 2Fyz + 2Gx + 2Hy + 2Iz + J = 0 \;\Longleftrightarrow\; P^T Q P = 0`,
          variables: [
            { symbol: String.raw`A, \dots, J`, meaning: 'Dix coefficients réels définissant la forme, l’orientation et la position de la quadrique.' },
            { symbol: String.raw`P`, meaning: String.raw`Point en coordonnées homogènes $P = (x, y, z, 1)^T$.` },
            { symbol: String.raw`Q`, meaning: String.raw`Matrice symétrique $4 \times 4$ associée à la forme quadratique.` },
          ],
          note: String.raw`Une surface quadrique est compacte (10 réels au plus) et l’intersection avec un rayon $R(t) = O + t\vec{D}$ se ramène à une simple équation du second degré en $t$.`,
        },
        {
          type: 'table',
          id: 'ch4-table-quadriques-canoniques',
          caption: 'Principales surfaces quadriques canoniques citées et illustrées au cours',
          headers: ['Surface quadrique', 'Équation canonique', 'Caractéristiques visuelles'],
          rows: [
            ['**Sphère**', String.raw`$x^2 + y^2 + z^2 = r^2$`, String.raw`Surface fermée isotrope de rayon $r$ (méridiens et parallèles).`],
            ['**Ellipsoïde**', String.raw`$\dfrac{x^2}{r_x^2} + \dfrac{y^2}{r_y^2} + \dfrac{z^2}{r_z^2} = 1$`, String.raw`Généralisation de la sphère à 3 demi-axes $(r_x, r_y, r_z)$.`],
            ['**Paraboloïde elliptique**', String.raw`$z = \dfrac{x^2}{a^2} + \dfrac{y^2}{b^2}$`, 'Surface ouverte en forme de bol ou de parabole de révolution.'],
            ['**Hyperboloïde à une nappe**', String.raw`$\dfrac{x^2}{a^2} + \dfrac{y^2}{b^2} - \dfrac{z^2}{c^2} = 1$`, 'Surface réglée en forme de sablier évasé aux deux extrémités.'],
          ],
          stickyFirstCol: true,
        },
      ],
    },
    {
      id: 'ch4-splines',
      title: 'Courbes et surfaces splines (Bézier, B-splines, NURBS)',
      slideRange: 'Diapositives 12–14',
      summary:
        'Les splines modélisent des courbes et des surfaces parfaitement lisses par des polynômes par morceaux raccordés avec continuité, pilotés intuitivement par des points de contrôle.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Historiquement, une **spline** (cerce ou latte souple) était une **bande flexible** utilisée par les dessinateurs navals et aéronautiques pour tracer une courbe régulière passant le long de points prédisposés. En modélisation mathématique (Diapositive 12), une **courbe spline** est une **courbe composée**, formée de **sections polynomiales (polynômes par morceaux)** raccordées avec une **continuité aux extrémités de chaque morceau** : continuité de position ($C^0$), de tangente ($C^1$ / $G^1$) et éventuellement de courbure ($C^2$ / $G^2$).`,
        },
        {
          type: 'paragraph',
          text: 'Plutôt que d’ajuster directement des coefficients polynomiaux abstraits, le concepteur manipule un **polygone de contrôle** formé de **points de contrôle**. Sur la courbe cubique en « S » illustrée à la diapositive 12 (4 points de contrôle), la courbe démarre exactement au premier point tangentiellement au premier segment, s’incurve doucement sous l’attraction des deux points intermédiaires (sans passer par eux), et aboutit exactement au dernier point tangentiellement au dernier segment.',
        },
        {
          type: 'paragraph',
          text: String.raw`Par extension (Diapositive 13), une **surface spline** est décrite en utilisant **deux courbes splines** selon deux paramètres indépendants $u$ et $v$ (construction par **produit tensoriel**). L’exemple phare du cours est la **surface de Bézier** bicubique, pilotée par une grille de $4 \times 4 = 16$ points de contrôle : elle passe par les 4 coins du réseau de contrôle, reste contenue dans son enveloppe convexe et se couvre d’un maillage de courbes isoparamétriques ($u = \text{cte}$ et $v = \text{cte}$).`,
        },
        {
          type: 'formula',
          id: 'ch4-eq-surface-bezier',
          title: 'Surface de Bézier paramétrique par produit tensoriel',
          latex: String.raw`P(u, v) = \sum_{i=0}^{m} \sum_{j=0}^{n} B_{i,m}(u)\, B_{j,n}(v)\, P_{i,j}, \qquad B_{i,m}(u) = \binom{m}{i} u^i (1 - u)^{m-i}, \qquad (u, v) \in [0, 1]^2`,
          variables: [
            { symbol: String.raw`P_{i,j}`, meaning: String.raw`Grille de $(m+1) \times (n+1)$ points de contrôle 3D (pour une surface bicubique : $m = n = 3$, soit $4 \times 4 = 16$ points).` },
            { symbol: String.raw`B_{i,m}(u)`, meaning: String.raw`Polynômes de Bernstein de degré $m$ formant une partition de l’unité ($\sum_i B_{i,m}(u) = 1$, $B_{i,m}(u) \ge 0$).` },
            { symbol: String.raw`(u, v)`, meaning: String.raw`Paramètres de surface variant dans le carré unité $[0, 1]^2$.` },
          ],
          note: String.raw`La propriété de partition positive de l’unité garantit que tout point $P(u, v)$ appartient à l’enveloppe convexe des points de contrôle $P_{i,j}$.`,
        },
        {
          type: 'table',
          id: 'ch4-table-splines-spec',
          caption: 'Les 3 grandes spécifications de splines mentionnées au cours (Diapositive 14)',
          headers: ['Spécification', 'Signification', 'Propriétés distinctives'],
          rows: [
            ['**Courbes / Surfaces de Bézier**', 'Polynômes de Bernstein', 'Très intuitives, passent par les points extrêmes ; **contrôle global** (déplacer un point modifie toute la courbe) et degré lié au nombre de points.'],
            ['**B-splines**', '*Basis Splines*', 'Degré indépendant du nombre de points de contrôle ; **contrôle local** (déplacer un point n’affecte qu’une portion limitée de la courbe) et continuité élevée aux raccords.'],
            ['**NURBS**', '*Non Uniform Rational Basis Splines*', 'Standard industriel CAO : vecteur de nœuds **non uniforme** et poids **rationnels** permettant de représenter **exactement** à la fois les formes libres et les coniques/quadriques (cercles, sphères, cylindres).'],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'list',
          title: 'Applications majeures des splines (Diapositive 14)',
          items: [
            '**Logiciels de dessin et CAO / DAO :** conception de courbes et surfaces gauches complexes dans le **design automobile** (carrosseries aérodynamiques) et **aéronautique** (fuselages, voilures, coques).',
            '**Animation 3D :** définition mathématique fluide de la **trajectoire des objets** ou **de la caméra** dans l’espace-temps, garantissant des vitesses et accélérations continues sans à-coups.',
          ],
        },
      ],
    },
    {
      id: 'ch4-csg',
      title: 'Modélisation volumique par arbres CSG (Constructive Solid Geometry)',
      slideRange: 'Diapositive 15',
      summary:
        'La géométrie de solide constructive (CSG) assemble un solide complexe comme un arbre binaire combinant des primitives volumiques élémentaires par opérations booléennes.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Avec les **arbres CSG** (*Constructive Solid Geometry*, Diapositive 15), on entre dans la famille de la **modélisation volumique**. La technique utilise une **structure de données de type arbre binaire** où :',
        },
        {
          type: 'list',
          items: [
            '**Les feuilles** stockent des **primitives solides élémentaires** (cube, sphère, cylindre, cône, tore, prisme…), éventuellement munies de transformations géométriques (translation, rotation, mise à l’échelle) sur les arcs ou nœuds.',
            String.raw`**Les nœuds internes** stockent des **opérations ensemblistes (booléennes) régularisées** : **union** ($\cup$), **intersection** ($\cap$) et **différence** ($\setminus$).`,
          ],
        },
        {
          type: 'formula',
          id: 'ch4-eq-csg-exemple',
          title: 'Expression ensembliste de l’objet CSG de la diapositive 15',
          latex: String.raw`\text{Objet} = (\text{Cube} \cap \text{Sphère}) \setminus \Big(\text{Cylindre}_X \cup \big(\text{Cylindre}_Y \cup \text{Cylindre}_Z\big)\Big)`,
          variables: [
            { symbol: String.raw`\cup`, meaning: 'Union : ensemble des points appartenant à au moins l’un des deux solides (fusion).' },
            { symbol: String.raw`\cap`, meaning: 'Intersection : ensemble des points communs aux deux solides (volume partagé).' },
            { symbol: String.raw`\setminus`, meaning: 'Différence (soustraction) : points du fils gauche qui n’appartiennent pas au fils droit (perçage, évidement).' },
          ],
          note: 'L’objet final présente les faces planes rouges du cube, les coins sphériques bleus issus de l’intersection avec la sphère, et trois tunnels cylindriques orthogonaux verts creusés par la différence.',
        },
        {
          type: 'steps',
          title: 'Évaluation ascendante (feuilles vers racine) de l’arbre CSG du cours',
          steps: [
            {
              label: 'Sous-arbre gauche : Cube ∩ Sphère',
              detail: 'L’intersection d’un cube rouge et d’une sphère bleue centrée de rayon intermédiaire conserve le cœur commun : un cube dont les 8 sommets et les arêtes sont arrondis en calottes sphériques bleues.',
            },
            {
              label: 'Sous-arbre droit : Union des 3 cylindres orthogonaux',
              detail: String.raw`On forme d’abord $\text{Cylindre}_Y \cup \text{Cylindre}_Z$, puis on l’unit avec $\text{Cylindre}_X$ pour obtenir une croix 3D verte composée de trois cylindres perpendiculaires.`,
            },
            {
              label: 'Nœud racine : Différence (Sous-arbre gauche \ Sous-arbre droit)',
              detail: 'On soustrait la croix de cylindres verts au cube arrondi, ce qui perce trois tunnels orthogonaux traversant l’objet de part en part et laisse les parois internes vertes.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Attention : la différence CSG n’est PAS commutative !',
          body: [
            String.raw`Alors que l’union ($A \cup B = B \cup A$) et l’intersection ($A \cap B = B \cap A$) sont commutatives, la **différence ne l’est jamais** en général : $A \setminus B \neq B \setminus A$.`,
            'Dans un arbre CSG, **l’ordre fils gauche / fils droit d’un nœud « Différence » est critique** : inverser les deux sous-arbres sur l’exemple du cours produirait les embouts de cylindres dépassant du cube au lieu d’un cube percé !',
          ],
          latex: String.raw`A \setminus B \neq B \setminus A`,
        },
      ],
    },
    {
      id: 'ch4-quadtree-octree-bsp',
      title: 'Partitionnement spatial hiérarchique : Quadtree, Octree et BSP',
      slideRange: 'Diapositives 16–19',
      summary:
        'Les structures arborescentes de subdivision spatiale compressent les grands volumes homogènes (Quadtree en 2D, Octree en 3D) ou exploitent des plans de coupe libres pour réduire la profondeur de l’arbre (BSP).',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Lorsque l’on représente un volume par une grille uniforme de voxels (comme la sphère en voxels de la diapositive 2 ou le chien en voxels de la diapositive 16), la mémoire explose en $O(N^3)$. Les **structures d’arbres hiérarchiques** répondent à ce problème : **chaque nœud correspond à une région de l’espace**, qui n’est raffinée que là où le contenu n’est pas uniforme. Les applications nécessitant d’**afficher l’objet 3D par sections internes**, telles que **l’imagerie médicale** (coupes IRM ou scanner cérébral, Diapositive 16), utilisent typiquement la représentation en **octree**.`,
        },
        {
          type: 'paragraph',
          text: '**En 2D : le *Quadtree* (Diapositive 17).** On part de l’image entière (un carré racine) et on applique récursivement la règle d’homogénéité suivante : **si tous les pixels d’un quadrant ne sont pas homogènes** (c’est-à-dire n’ont pas tous la même valeur/couleur), alors **le quadrant est subdivisé en 4 quadrants égaux**, numérotés dans le sens horaire dans le support (`1` haut-gauche, `2` haut-droite, `3` bas-droite, `4` bas-gauche), jusqu’à obtenir des quadrants homogènes (feuilles) ou atteindre la taille d’un pixel.',
        },
        {
          type: 'diagram',
          diagramId: 'ch4-csg-quadtree',
          title: 'Arbre CSG (Diapo 15) et décomposition hiérarchique Quadtree (Diapo 17)',
          caption: String.raw`Deux représentations volumiques arborescentes : à gauche, l’arbre binaire CSG $(\text{Cube} \cap \text{Sphère}) \setminus (\bigcup \text{Cylindres})$ ; à droite, la subdivision 2D en 4 quadrants (numérotation horaire ` + '`1, 2, 3, 4`' + String.raw`) menant au pixel gris par le chemin ` + '`3 → 1 → 4 → 2`' + '.',
          slideRef: 'Diapositives 15 & 17',
        },
        {
          type: 'steps',
          title: 'Trace exacte du Quadtree de la diapositive 17 (grille 16 × 16)',
          steps: [
            {
              label: 'Niveau 0 (Racine — 16 × 16) : [1 | 2 | 3 → | 4]',
              detail: 'Les quadrants `1` (haut-gauche), `2` (haut-droite) et `4` (bas-gauche) sont entièrement blancs (homogènes ' + String.raw`$\to$` + ' feuilles). Seul le quadrant `3` (bas-droite) contient le pixel gris : il est non homogène et pointe vers un sous-nœud de niveau 1.',
            },
            {
              label: 'Niveau 1 (Sous-quadrant 8 × 8) : [1 → | 2 | 3 | 4]',
              detail: 'Dans ce quadrant `3`, les sous-quadrants `2, 3, 4` sont blancs homogènes. Seul son sous-quadrant `1` (haut-gauche) est non homogène et subdivisé au niveau 2.',
            },
            {
              label: 'Niveau 2 (Sous-quadrant 4 × 4) : [1 | 2 | 3 | 4 →]',
              detail: 'Seul le sous-quadrant `4` (bas-gauche) est non homogène et subdivisé au niveau 3 en 4 pixels individuels.',
            },
            {
              label: 'Niveau 3 (Feuille 2 × 2) : [1 | 2 (gris) | 3 | 4]',
              detail: 'Les 4 pixels sont désormais individuels (donc homogènes) : `1, 3, 4` sont blancs et `2` (haut-droite) est gris. Le chemin d’accès complet est **`3 → 1 → 4 → 2`**, pour seulement **4 nœuds (16 entrées)** au lieu de ' + String.raw`$16 \times 16 = 256$` + ' pixels bruts !',
            },
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`**En 3D : l’*Octree* (Diapositive 18).** C’est la généralisation tridimensionnelle exacte du quadtree : **si tous les voxels d’un volume cubique ne sont pas homogènes**, le volume est subdivisé par 3 plans orthogonaux médians en **8 octants** (couche avant ` + '`1, 2, 3, 4`' + String.raw` et couche arrière ` + '`5, 6, 7, 8`' + String.raw`), et ainsi de suite récursivement jusqu’à obtenir des octants homogènes. Chaque nœud interne est un tableau de **8 éléments** ` + '`[1 | 2 | 3 | 4 | 5 | 6 | 7 | 8]`' + '.',
        },
        {
          type: 'formula',
          id: 'ch4-eq-octree-complexite',
          title: 'Complexité spatiale : grille de voxels brute vs Octree hiérarchique',
          latex: String.raw`N_{\text{grille}} = (2^k)^3 = 2^{3k} = 8^k \text{ voxels}, \qquad \text{profondeur maximale de l'octree} = k = \log_2(N)`,
          variables: [
            { symbol: String.raw`N = 2^k`, meaning: String.raw`Résolution linéaire du cube englobant le long de chaque axe (ex. $N = 256 = 2^8 \implies k = 8$).` },
            { symbol: String.raw`8^k`, meaning: 'Nombre total de voxels dans une énumération spatiale dense non compressée (explosion cubique).' },
            { symbol: String.raw`k`, meaning: String.raw`Nombre maximal de subdivisions (hauteur de l’octree), avec un facteur de branchement de $8$ par nœud interne.` },
          ],
          note: String.raw`Les grandes régions vides ou pleines homogènes s’arrêtent très haut dans l’arbre : le nombre réel de nœuds d’un octree pour un solide lisse varie plutôt comme la surface $O(N^2)$ au lieu du volume $O(N^3)$.`,
        },
        {
          type: 'paragraph',
          text: '**Les arbres BSP (*Binary Space Partitioning*, Diapositive 19).** Le principe de partitionnement hiérarchique reste similaire à l’octree, mais avec **deux différences majeures** :',
        },
        {
          type: 'list',
          items: [
            '**Division binaire :** à chaque étape, l’espace est divisé en **deux parties** (deux demi-espaces) au lieu de **huit**.',
            String.raw`**Liberté totale du plan de coupe :** le plan de division peut être placé à **n’importe quelle position** et selon **n’importe quelle orientation** (il n’est contraint ni à passer par le centre du cube, ni à être aligné sur les axes $x, y, z$, contrairement à l’octree).`,
            '**Réduction de la profondeur :** cette flexibilité permet d’adapter le partitionnement spatial à la géométrie réelle de la scène afin de **réduire la profondeur de l’arbre** et d’obtenir un arbre plus équilibré. Nous verrons au Chapitre 5 que l’arbre BSP permet en outre un tri de visibilité exact en temps linéaire !',
          ],
        },
        {
          type: 'table',
          id: 'ch4-table-synthese-modeles',
          caption: 'Tableau comparatif récapitulatif des 6 grandes méthodes de modélisation 3D du Chapitre 4',
          headers: ['Méthode', 'Famille', 'Représentation de base', 'Avantages principaux', 'Limites / Domaines clés'],
          rows: [
            ['**Surfaces polygonales**', 'Surfacique (B-Rep)', 'Sommets, arêtes, faces planes (équations linéaires)', 'Rendu très rapide (GPU), structure en 3 tables indexées', 'Approximation facettée (subdivision + interpolation requises) ; jeux vidéo, temps réel.'],
            ['**Surfaces quadriques**', 'Surfacique (implicite)', String.raw`Équations algébriques du $2^{\text{nd}}$ degré ($P^T Q P = 0$)`, 'Exacte et compacte (sphère, ellipsoïde, paraboloïde, hyperboloïde)', 'Formes simples uniquement ; primitives de base pour CSG et lancer de rayons.'],
            ['**Courbes & Surfaces splines**', 'Surfacique (paramétrique)', 'Polynômes par morceaux continus (Bézier, B-splines, NURBS)', 'Surfaces lisses, contrôle intuitif par points de contrôle, exactitude coniques (NURBS)', 'Tessellation souvent requise pour le GPU ; CAO auto/aéro, trajectoires d’animation.'],
            ['**Arbres CSG**', 'Volumique', String.raw`Arbre binaire : primitives (feuilles) + $\cup, \cap, \setminus$ (nœuds)`, 'Solides toujours valides, compact, très intuitif en conception mécanique', 'Différence non commutative ; rendu direct lent (ray-casting ou conversion B-Rep).'],
            ['**Quadtree / Octree**', 'Volumique (énumération)', 'Arbre 4-aire (2D) ou 8-aire (3D) selon l’homogénéité', 'Compression massive des zones homogènes, accès aux coupes internes', 'Plans fixes au centre alignés sur les axes, approximation cubique ; **imagerie médicale**.'],
            ['**Arbres BSP**', 'Volumique / Partitionnement', 'Arbre binaire avec plans de division arbitraires', String.raw`Plans libres réduisant la profondeur de l’arbre ; tri en profondeur $O(N)$`, 'Construction coûteuse si scène dynamique ; découpage des faces traversant un plan.'],
          ],
          stickyFirstCol: true,
        },
      ],
    },
  ],
  examChecklist: [
    'Savoir opposer **modélisation par le bord (surfacique / B-Rep)** et **énumération spatiale (volumique)** et classer chacune des 6 méthodes du chapitre.',
    'Expliquer pourquoi les **surfaces polygonales** se rendent vite (**équations linéaires**) et citer les **2 leviers** de réalisme (polygones plus petits + interpolation).',
    'Distinguer **tables géométriques** (3 tables : sommets, arêtes, surfaces) et **tables attributs** (texture, transparence, réflexivité), et savoir construire les 3 tables à partir d’un maillage.',
    String.raw`Connaître par cœur les **4 vérifications de cohérence topologique** : chaque sommet $\ge 2$ arêtes, chaque arête $\ge 1$ polygone, chaque polygone est fermé, chaque polygone a $\ge 1$ arête partagée.`,
    String.raw`Maîtriser le calcul de $\vec{N} = (P_2 - P_1) \times (P_3 - P_1)$ (3 points **non alignés** en sens **anti-horaire / CCW** vu de l’extérieur), $D = -\vec{N} \cdot P_1$, et le test $Ax + By + Cz + D > 0$ (extérieur) vs $< 0$ (intérieur).`,
    String.raw`Différencier **maillages triangulaires** (toujours planaires et convexes) et **quadrilatéraux**, ainsi que les **quadriques** (équations du $2^{\text{nd}}$ degré, primitives de base).`,
    'Définir une **courbe spline** (polynômes par morceaux continus) et une **surface spline** (deux courbes splines), développer l’acronyme **NURBS** (*Non Uniform Rational Basis Splines*) et citer les applications (CAO auto/aéro, trajectoires en animation).',
    String.raw`Savoir lire et construire un **arbre CSG** (primitives aux feuilles, $\cup, \cap, \setminus$ aux nœuds) en respectant la **non-commutativité de la différence** ($A \setminus B \neq B \setminus A$).`,
    'Maîtriser le critère d’**homogénéité** du **Quadtree** (4 quadrants, exemple `3 → 1 → 4 → 2`) et de l’**Octree** (8 octants, application phare : **imagerie médicale** par sections internes).',
    'Expliquer les avantages de l’**arbre BSP** sur l’octree : division en **2** au lieu de **8** et **plan de division à position/orientation libre** pour **réduire la profondeur de l’arbre**.',
  ],
};
