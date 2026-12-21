import type { CourseExercise } from '../../types/course';

export const exercisesCh4: CourseExercise[] = [
  {
    id: 'ex-ch4-01',
    chapterId: 'ch4',
    number: 1,
    title: 'Comparaison : modélisation surfacique (B-Rep) vs modélisation volumique',
    category: 'Comparaison',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'La modélisation 3D repose sur deux grandes familles de représentation des objets solides : la **modélisation par le bord (surfacique / B-Rep)** et **l’énumération spatiale (volumique)**.',
    subQuestions: [
      'Expliquez la différence fondamentale entre ces deux familles en illustrant votre propos par les deux sphères de la diapositive 2.',
      'Classez dans la bonne famille chacune des méthodes suivantes : surfaces polygonales, arbres CSG, surfaces quadriques, octrees, splines NURBS et arbres BSP.',
      'Citez deux applications concrètes où l’une des deux familles s’impose nettement sur l’autre et justifiez chaque choix.',
    ],
    hint: 'Demandez-vous si l’application a besoin de connaître uniquement la « peau » extérieure de l’objet (rendu visuel rapide) ou également la composition de son intérieur (coupes, matière, densité).',
    solution: [
      {
        heading: '1. Différence conceptuelle fondamentale',
        text: 'La **modélisation par le bord (B-Rep / surfacique)** décrit uniquement l’enveloppe frontière de l’objet (sa surface extérieure), sans stocker d’information sur l’intérieur ; elle permet un rendu lisse et économique en mémoire (sphère rouge lisse et brillante). À l’inverse, **l’énumération spatiale (volumique)** décrit tout le volume 3D occupé par le solide, intérieur compris, par exemple sous forme de cellules élémentaires (**voxels**), ce qui introduit un effet d’escalier (crénelage spatial) à basse résolution mais renseigne l’intégralité de la matière interne.',
      },
      {
        heading: '2. Classement des 6 méthodes du chapitre',
        text: '**Modélisation surfacique (par le bord) :** surfaces polygonales, surfaces quadriques et courbes/surfaces splines (Bézier, B-splines, NURBS). **Modélisation volumique (énumération spatiale) :** arbres CSG, quadtrees / octrees et arbres BSP.',
      },
      {
        heading: '3. Applications concrètes justifiées',
        text: '**Jeu vidéo 3D temps réel :** la modélisation **surfacique polygonale** s’impose car le matériel graphique (GPU) rasterise nativement des triangles (équations linéaires), seul l’aspect extérieur compte et le coût mémoire reste proportionnel à la surface. **Imagerie médicale (IRM / scanner cérébral) :** la modélisation **volumique par octree** s’impose car le médecin doit visualiser des **sections internes** de tissus hétérogènes (os, cerveau, cavités), ce qu’une simple peau surfacique creuse ne contient pas.',
      },
    ],
    keyTakeaway:
      'Retenez la correspondance directe : Surfacique (B-Rep) = enveloppe extérieure + rendu GPU rapide ; Volumique = intérieur inclus + coupes internes et opérations solides.',
    slideRef: 'Diapositives 2 & 16',
  },
  {
    id: 'ex-ch4-02',
    chapterId: 'ch4',
    number: 2,
    title: 'Construction des 3 tables de polygones et vérification topologique',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère une pyramide fermée à base carrée composée de 5 sommets : la base $S_1(0,0,0)$, $S_2(2,0,0)$, $S_3(2,0,2)$, $S_4(0,0,2)$ et le sommet (apex) $S_5(1,3,1)$.`,
    subQuestions: [
      'Construisez les **3 tables géométriques** du cours : la table des sommets, la table des arêtes et la table des surfaces (polygones).',
      'Vérifiez systématiquement les **4 règles de cohérence topologique** (Diapositive 6) sur vos tables.',
      String.raw`On introduit volontairement deux anomalies indépendantes dans un éditeur interactif : (i) on ajoute une arête libre $A_9 : S_5, S_6$ reliée à un nouveau sommet $S_6(1, 5, 1)$ sans la rattacher à aucune face ; (ii) on supprime l’arête $A_4$ de la définition de la base $P_1$. Quelle(s) règle(s) de cohérence détectent chaque erreur ?`,
    ],
    hint: String.raw`Une pyramide à base carrée possède $5$ sommets, $8$ arêtes (4 de base + 4 latérales) et $5$ faces (1 carré + 4 triangles). Vérifiez la relation d’Euler $S - A + F = 2$.`,
    solution: [
      {
        heading: '1. Les 3 tables géométriques complètes',
        text: String.raw`**Table des sommets (5 entrées) :** $S_1(0,0,0)$, $S_2(2,0,0)$, $S_3(2,0,2)$, $S_4(0,0,2)$, $S_5(1,3,1)$. **Table des arêtes (8 entrées) :** $A_1: S_1, S_2$ ; $A_2: S_2, S_3$ ; $A_3: S_3, S_4$ ; $A_4: S_4, S_1$ ; $A_5: S_1, S_5$ ; $A_6: S_2, S_5$ ; $A_7: S_3, S_5$ ; $A_8: S_4, S_5$. **Table des surfaces (5 entrées) :** $P_1\text{ (base)}: A_1, A_2, A_3, A_4$ ; $P_2: A_1, A_6, A_5$ ; $P_3: A_2, A_7, A_6$ ; $P_4: A_3, A_8, A_7$ ; $P_5: A_4, A_5, A_8$.`,
      },
      {
        heading: '2. Vérification des 4 critères de cohérence topologique',
        text: String.raw`**Règle 1 (chaque sommet $\ge 2$ arêtes) :** $S_1 \in \{A_1, A_4, A_5\}$ (3), $S_2 \in \{A_1, A_2, A_6\}$ (3), $S_3 \in \{A_2, A_3, A_7\}$ (3), $S_4 \in \{A_3, A_4, A_8\}$ (3), $S_5 \in \{A_5, A_6, A_7, A_8\}$ (4) $\to$ **Validé**. **Règle 2 (chaque arête $\ge 1$ polygone) :** chaque arête apparaît dans exactement **2** faces (ex. $A_1 \in \{P_1, P_2\}$, $A_5 \in \{P_2, P_5\}$) $\to$ **Validé** (solide fermé sans bord). **Règle 3 (chaque polygone est fermé) :** $P_1 : S_1 \to S_2 \to S_3 \to S_4 \to S_1$ et chaque triangle $P_2 \dots P_5$ boucle sur son sommet initial $\to$ **Validé**. **Règle 4 (chaque polygone a $\ge 1$ arête partagée) :** $P_1$ partage ses 4 arêtes et chaque triangle partage ses 3 arêtes $\to$ **Validé**.`,
      },
      {
        heading: '3. Détection des deux anomalies simulées',
        text: String.raw`**Anomalie (i) ($A_9 : S_5, S_6$ libre) :** détectée par la **Règle 1** (le sommet pendant $S_6$ n’appartient qu’à $1 < 2$ arête) **et** par la **Règle 2** (l’arête $A_9$ n’appartient à aucun polygone : $0 < 1$). **Anomalie (ii) (suppression de $A_4$ dans $P_1$) :** $P_1 : A_1, A_2, A_3$ relie $S_1 \to S_2 \to S_3 \to S_4$ sans revenir à $S_1$, ce qui est détecté immédiatement par la **Règle 3** (le polygone $P_1$ n’est plus fermé).`,
      },
    ],
    keyTakeaway:
      'L’indirection Sommets ← Arêtes ← Surfaces supprime la duplication des coordonnées et permet de détecter automatiquement les erreurs de saisie dans un modeleur 3D interactif.',
    slideRef: 'Diapositives 5–6',
  },
  {
    id: 'ex-ch4-03',
    chapterId: 'ch4',
    number: 3,
    title: 'Équation de plan, normale sortante CCW et test intérieur/extérieur',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`Soit une face triangulaire d’un solide convexe dont les sommets, parcourus dans le **sens contraire des aiguilles d’une montre (CCW)** vu de l’extérieur, ont pour coordonnées :`,
    givenLatex: String.raw`P_1 = (1, 0, 2), \qquad P_2 = (4, 0, 2), \qquad P_3 = (1, 3, 5)`,
    subQuestions: [
      String.raw`Calculez le vecteur normal sortant $\vec{N} = (A, B, C) = (P_2 - P_1) \times (P_3 - P_1)$ et déduisez l’équation cartésienne complète du plan $Ax + By + Cz + D = 0$.`,
      String.raw`Déterminez la position (intérieur, extérieur ou sur le plan) des trois points suivants : $M_1(2, 2, 1)$, $M_2(0, 0, 6)$ et $M_3(2, 1, 3)$.`,
      String.raw`Que se passe-t-il si l’utilisateur inverse deux sommets et saisit la face dans l’ordre $P_1, P_3, P_2$ ? Quelle conséquence cela entraîne-t-il sur le test intérieur/extérieur et sur le back-face culling ?`,
    ],
    hint: String.raw`Formez d’abord $\vec{u} = P_2 - P_1$ et $\vec{v} = P_3 - P_1$, calculez $\vec{u} \times \vec{v}$, puis utilisez $D = -\vec{N} \cdot P_1$. Attention : ne divisez jamais l’équation du plan par un nombre **négatif**, sinon vous inversez l’orientation !`,
    solution: [
      {
        heading: '1. Calcul de la normale sortante et de l’équation du plan',
        text: String.raw`Calculons les deux vecteurs d’arête issus de $P_1$ : $\vec{u} = P_2 - P_1 = (3, 0, 0)$ et $\vec{v} = P_3 - P_1 = (0, 3, 3)$. Le produit vectoriel donne :`,
        latex: String.raw`\vec{N} = \vec{u} \times \vec{v} = \begin{pmatrix} 0\cdot 3 - 0\cdot 3 \\ 0\cdot 0 - 3\cdot 3 \\ 3\cdot 3 - 0\cdot 0 \end{pmatrix} = (0, -9, 9)`,
      },
      {
        heading: '2. Détermination de la constante D',
        text: String.raw`En utilisant $\vec{N} \cdot P_1 = -D$ avec $P_1(1, 0, 2)$ :`,
        latex: String.raw`D = -(0 \cdot 1 + (-9) \cdot 0 + 9 \cdot 2) = -18 \;\Longrightarrow\; -9y + 9z - 18 = 0`,
      },
      {
        heading: '3. Test de position des points M₁, M₂ et M₃',
        text: String.raw`On peut diviser par $+9 > 0$ (ce qui conserve strictement les signes) pour simplifier $f(x, y, z) = -y + z - 2$, ou évaluer directement $F(x, y, z) = -9y + 9z - 18$ :`,
        latex: String.raw`\begin{aligned}
F(M_1) &= -9(2) + 9(1) - 18 = -27 < 0 &\Longrightarrow&\; M_1 \text{ est à l'intérieur} \\
F(M_2) &= -9(0) + 9(6) - 18 = +36 > 0 &\Longrightarrow&\; M_2 \text{ est à l'extérieur} \\
F(M_3) &= -9(1) + 9(3) - 18 = 0 &\Longrightarrow&\; M_3 \text{ appartient au plan}
\end{aligned}`,
      },
      {
        heading: '4. Conséquence d’une saisie horaire (P₁, P₃, P₂)',
        text: String.raw`Le produit vectoriel étant antisymétrique, $\vec{N}' = (P_3 - P_1) \times (P_2 - P_1) = \vec{v} \times \vec{u} = -\vec{N} = (0, 9, -9)$ et $D' = +18$. La normale pointe alors **vers l’intérieur** du solide : tous les signes du test s’inversent (les points intérieurs donnent $> 0$ et les points extérieurs donnent $< 0$). Au Chapitre 5, le *back-face culling* rejetterait à tort la face avant visible (créant un « trou » dans le maillage) et afficherait la face lorsqu’elle est de dos !`,
      },
    ],
    keyTakeaway: String.raw`Vérifiez toujours que vos 3 sommets vérifient l’équation finale $Ax + By + Cz + D = 0$ (contrôle rapide d’erreur de signe sur $D$) et ne divisez jamais une équation de plan orienté par un scalaire négatif.`,
    slideRef: 'Diapositives 7–9',
  },
  {
    id: 'ex-ch4-04',
    chapterId: 'ch4',
    number: 4,
    title: 'Conception d’arbres CSG et non-commutativité de la différence',
    category: 'Question de cours',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`En géométrie de solide constructive (**CSG**), un objet complexe est représenté par un arbre binaire dont les feuilles sont des primitives solides et les nœuds internes des opérations booléennes ($\cup, \cap, \setminus$).`,
    subQuestions: [
      'Écrivez l’expression ensembliste et décrivez la structure d’arbre CSG permettant de modéliser un **écrou hexagonal percé** en son centre d’un trou cylindrique circulaire.',
      'Concevez de même l’arbre CSG d’un **dé à jouer aux coins arrondis** portant une **cavité hémisphérique** (point « 1 ») creusée au centre de sa face supérieure.',
      String.raw`Reprenez l’objet exact de la diapositive 15 : $(\text{Cube} \cap \text{Sphère}) \setminus (\text{Cyl}_X \cup \text{Cyl}_Y \cup \text{Cyl}_Z)$. Si l’on échange les deux fils (gauche et droit) du nœud racine « Différence », obtient-on le même objet ? Décrivez précisément la géométrie obtenue.`,
    ],
    hint: String.raw`Pour creuser un trou ou une cavité, utilisez la différence ($\setminus$) en plaçant toujours le solide plein dans le fils gauche et le volume à retirer dans le fils droit.`,
    solution: [
      {
        heading: '1. Arbre CSG d’un écrou hexagonal percé',
        text: String.raw`On utilise deux primitives aux feuilles : un **prisme hexagonal** $H$ (corps plein de l’écrou) et un **cylindre circulaire** $C$ coaxial de diamètre inférieur à celui de $H$ et de hauteur supérieure ou égale. Un unique nœud racine **Différence ($\setminus$)** relie le fils gauche $H$ au fils droit $C$ :`,
        latex: String.raw`\text{Écrou} = \text{PrismeHexagonal} \setminus \text{CylindreCentral}`,
      },
      {
        heading: '2. Arbre CSG d’un dé aux coins arrondis avec cavité supérieure',
        text: String.raw`Pour arrondir les coins d’un cube de côté $a$, on prend son **intersection** avec une sphère $S_{\text{ext}}$ centrée à l’origine de rayon $R$ tel que $\frac{a}{2} < R < \frac{a\sqrt{3}}{2}$. Pour creuser la cavité hémisphérique sur la face supérieure ($y = +a/2$), on **soustrait** une petite sphère $S_{\text{creux}}$ translatée au centre de cette face $(0, +a/2, 0)$ :`,
        latex: String.raw`\text{Dé} = (\text{Cube} \cap S_{\text{ext}}) \setminus T_{(0,\, a/2,\, 0)}(S_{\text{creux}})`,
      },
      {
        heading: '3. Inversion des fils du nœud Différence (Diapositive 15)',
        text: String.raw`**Non**, on obtient un objet totalement différent car la différence n’est **pas commutative** ($A \setminus B \neq B \setminus A$). Posons $A = \text{Cube} \cap \text{Sphère}$ (cube arrondi) et $B = \text{Cyl}_X \cup \text{Cyl}_Y \cup \text{Cyl}_Z$ (croix de 3 cylindres). Alors que $A \setminus B$ donne le cube arrondi **percé** de trois tunnels, l’expression inversée $B \setminus A$ retire la partie des cylindres située à l’intérieur du cube arrondi : il ne reste que les **6 embouts cylindriques disjoints** dépassant à l’extérieur du cube arrondi (ou l’ensemble vide $\emptyset$ si les cylindres étaient entièrement contenus dans $A$) !`,
      },
    ],
    keyTakeaway:
      'Dans tout arbre CSG, l’union et l’intersection sont commutatives, mais un nœud de différence impose toujours le solide conservé à gauche et le solide soustrait à droite.',
    slideRef: 'Diapositive 15',
  },
  {
    id: 'ex-ch4-05',
    chapterId: 'ch4',
    number: 5,
    title: 'Construction d’un Quadtree 2D et taux de compression',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère une image binaire (noir/blanc) de résolution $8 \times 8$ (lignes $0 \dots 7$ de haut en bas, colonnes $0 \dots 7$ de gauche à droite). Toute l’image est blanche sauf : (1) un **carré noir $4 \times 4$** occupant exactement le coin supérieur droit (lignes $0 \dots 3$, colonnes $4 \dots 7$) ; (2) un **unique pixel noir** en bas à gauche à la position $(\text{ligne } 7, \text{colonne } 0)$. On adopte la numérotation horaire du cours : ` + '`1` = haut-gauche, `2` = haut-droite, `3` = bas-droite, `4` = bas-gauche.',
    subQuestions: [
      'Décrivez les subdivisions successives en quadrants et construisez tous les nœuds `[1 | 2 | 3 | 4]` de l’arbre Quadtree complet.',
      String.raw`Donnez le chemin d’accès racine → feuille pour le carré noir $4 \times 4$ puis pour le pixel noir $(7, 0)$.`,
      String.raw`Calculez le nombre total d’entrées stockées dans le Quadtree et comparez-le aux $8 \times 8 = 64$ pixels de la matrice brute.`,
    ],
    hint: String.raw`Un quadrant entièrement noir est **homogène** au même titre qu’un quadrant entièrement blanc : il devient immédiatement une feuille sans être subdivisé !`,
    solution: [
      {
        heading: '1. Construction niveau par niveau du Quadtree',
        text: String.raw`**Niveau 0 (racine $8 \times 8$) :** le quadrant ` + '`1`' + String.raw` (lignes $0..3$, col $0..3$) est entièrement **blanc** (feuille) ; le quadrant ` + '`2`' + String.raw` (lignes $0..3$, col $4..7$) est entièrement **noir** (homogène $\to$ feuille immédiate !) ; le quadrant ` + '`3`' + String.raw` (lignes $4..7$, col $4..7$) est entièrement **blanc** (feuille) ; seul le quadrant ` + '`4`' + String.raw` (lignes $4..7$, col $0..3$) contient à la fois du blanc et le pixel noir $(7, 0)$ : il est **non homogène** et pointe vers le nœud $N_1$.`,
        code: {
          language: 'pseudocode',
          content: `Niveau 0 (Racine 8x8) : [ 1: Blanc | 2: Noir  | 3: Blanc | 4: -> N1 ]
Niveau 1 (N1 — 4x4)   : [ 1: Blanc | 2: Blanc | 3: Blanc | 4: -> N2 ]
Niveau 2 (N2 — 2x2)   : [ 1: Blanc | 2: Blanc | 3: Blanc | 4: Noir  ]`,
        },
      },
      {
        heading: '2. Vérification des sous-quadrants et chemins d’accès',
        text: String.raw`Dans $N_1$ (lignes $4..7$, col $0..3$), le pixel $(7, 0)$ appartient au coin bas-gauche (lignes $6..7$, col $0..1$), c’est-à-dire le sous-quadrant ` + '`4`' + String.raw`. Dans $N_2$ (bloc $2 \times 2$ : ` + '`1`=(6,0), `2`=(6,1), `3`=(7,1), `4`=(7,0)' + String.raw`), seul ` + '`4`' + String.raw` est noir. Les chemins sont donc : **` + '`2`' + String.raw`** pour le carré noir $4 \times 4$ (profondeur 1) et **` + '`4 → 4 → 4`' + String.raw`** pour le pixel noir $(7, 0)$ (profondeur 3, égale à $\log_2 8$).`,
      },
      {
        heading: '3. Gain de compression spatiale',
        text: String.raw`L’arbre complet ne comporte que **3 nœuds** de 4 entrées chacun, soit **12 entrées** au total contre $8 \times 8 = 64$ pixels pour la grille brute. Cela représente une réduction de $\dfrac{64 - 12}{64} = 81{,}25\,\%$ (facteur de compression $64 / 12 \approx 5{,}33 : 1$).`,
      },
    ],
    keyTakeaway:
      'Le critère d’arrêt du Quadtree (et de l’Octree) est l’homogénéité : une grande région entièrement pleine (noire) s’arrête aussi vite qu’une grande région vide (blanche).',
    slideRef: 'Diapositive 17',
  },
  {
    id: 'ex-ch4-06',
    chapterId: 'ch4',
    number: 6,
    title: 'Coût mémoire d’un Octree vs grille de voxels (imagerie IRM)',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt: String.raw`Un scanner IRM cérébral produit un volume cubique de résolution $256 \times 256 \times 256$ voxels, chaque voxel stockant une intensité de tissu sur **1 octet** (256 niveaux de gris).`,
    subQuestions: [
      'Calculez la taille mémoire brute (en octets et en Mio) de la grille de voxels dense non compressée.',
      String.raw`Quelle est la profondeur maximale $h_{\max}$ de l’octree correspondant à cette résolution ?`,
      'Expliquez pourquoi un octree compresse fortement un solide homogène à surface lisse, puis analysez le **cas pathologique d’un damier 3D** où chaque voxel diffère de ses 6 voisins directs : combien de nœuds internes l’octree doit-il alors créer ?',
    ],
    hint: String.raw`Exprimez $256$ comme une puissance de $2$ ($256 = 2^8$), rappelez-vous que $1\text{ Mio} = 2^{20}\text{ octets}$, et utilisez la somme géométrique $\sum_{i=0}^{k-1} 8^i = \frac{8^k - 1}{7}$ pour le pire cas.`,
    solution: [
      {
        heading: '1. Taille mémoire de la grille 3D brute',
        text: String.raw`Le nombre total de voxels est $256^3 = (2^8)^3 = 2^{24}$. À raison de $1$ octet par voxel :`,
        latex: String.raw`\text{Taille}_{\text{grille}} = 2^{24}\text{ octets} = 16\,777\,216\text{ octets} = \frac{2^{24}}{2^{20}}\text{ Mio} = 16\text{ Mio} \;\;(\approx 16{,}78\text{ Mo})`,
      },
      {
        heading: '2. Profondeur maximale de l’octree',
        text: String.raw`À chaque niveau de subdivision, l’arête du cube est divisée par $2$. Pour passer de $256$ à $1$ voxel élémentaire, il faut au maximum :`,
        latex: String.raw`h_{\max} = \log_2(256) = 8 \text{ niveaux de subdivision}`,
      },
      {
        heading: '3. Comportement favorable vs cas pathologique du damier 3D',
        text: String.raw`**Cas favorable (solide plein à surface lisse) :** seuls les octants traversés par la **frontière** (surface 2D de l’objet) sont hétérogènes et subdivisés jusqu’au niveau 8 ; les grands volumes d’air extérieurs et les régions internes homogènes s’arrêtent haut dans l’arbre. Le nombre de nœuds croît alors en $O(N^2)$ (proportionnel à la surface) au lieu de $O(N^3)$ (volume). **Cas pathologique (damier 3D alterné) :** aucun sous-cube de taille $\ge 2 \times 2 \times 2$ n’est homogène ! L’octree devient un arbre 8-aire complet contenant toutes les feuilles ($8^8 = 16\,777\,216$) **plus** tous les nœuds internes :`,
        latex: String.raw`N_{\text{internes}} = \sum_{i=0}^{7} 8^i = \frac{8^8 - 1}{8 - 1} = \frac{16\,777\,215}{7} = 2\,396\,745 \text{ nœuds internes}`,
      },
      {
        heading: '4. Conclusion sur le surcoût dans le pire cas',
        text: String.raw`Chaque nœud interne stockant 8 pointeurs (par exemple $8 \times 4 = 32$ octets), les seuls nœuds internes consomment déjà $\approx 76{,}7\text{ Mo}$ en plus des données feuilles : dans le cas pathologique sans cohérence spatiale, l’octree est **nettement plus gourmand** que la grille brute de $16\text{ Mio}$.`,
      },
    ],
    keyTakeaway:
      'Un octree exploite la **cohérence spatiale** (grandes zones homogènes) : redoutable pour l’imagerie médicale et les volumes solides, il devient contre-productif sur un bruit ou un damier sans homogénéité locale.',
    slideRef: 'Diapositives 16 & 18',
  },
  {
    id: 'ex-ch4-07',
    chapterId: 'ch4',
    number: 7,
    title: 'Courbes et surfaces splines : Bézier, B-splines et NURBS',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'Les splines occupent une place centrale en modélisation surfacique paramétrique, tant dans l’industrie que dans l’animation 3D.',
    subQuestions: [
      'Définissez précisément une **courbe spline** (origine du terme et formulation mathématique) puis une **surface spline**.',
      'Citez les **3 grandes spécifications de splines** présentées au cours, développez l’acronyme **NURBS** et précisez l’avantage clé des B-splines et des NURBS par rapport aux courbes de Bézier simples.',
      'Expliquez pourquoi le design automobile, l’aéronautique et l’animation 3D préfèrent les splines aux maillages polygonaux bruts lors de la phase de conception.',
    ],
    hint: 'Pensez aux notions de polynômes par morceaux, de continuité aux raccords, de produit tensoriel, de contrôle local vs global et de représentation exacte des cercles/coniques.',
    solution: [
      {
        heading: '1. Définitions d’une courbe spline et d’une surface spline',
        text: String.raw`À l’origine, une **spline** est une bande flexible utilisée en dessin naval/aéronautique pour tracer une courbe régulière le long de points prédisposés. Mathématiquement, une **courbe spline** est une **courbe composée** formée de **sections polynomiales (polynômes par morceaux)** raccordées avec une **continuité aux extrémités** de chaque morceau (position $C^0$, tangente $C^1$, courbure $C^2$). Une **surface spline** est décrite en combinant **deux courbes splines** selon deux paramètres $(u, v)$ (produit tensoriel, comme la surface de Bézier bicubique à $4 \times 4$ points de contrôle).`,
      },
      {
        heading: '2. Les 3 spécifications : Bézier, B-splines et NURBS',
        text: '**1) Courbes de Bézier :** intuitives mais à **contrôle global** (déplacer un point modifie toute la courbe) et incapables de représenter exactement un cercle. **2) B-splines (*Basis Splines*) :** offrent un **contrôle local** (un point n’influence qu’un segment limité) et découplent le degré du nombre de points de contrôle. **3) NURBS (*Non Uniform Rational Basis Splines*) :** ajoutent des poids rationnels et des nœuds non uniformes, permettant de modéliser **exactement** aussi bien les surfaces libres que les coniques et quadriques (cercles, cylindres, sphères).',
      },
      {
        heading: '3. Pourquoi les industries CAO et l’animation les privilégient',
        text: 'Contrairement à un maillage polygonal qui présente une facettisation et exige des milliers de sommets pour approcher une carrosserie ou un fuselage, une surface spline offre une **courbure mathématiquement lisse et exacte à toute échelle de zoom**, manipulable avec très peu de points de contrôle. En **animation**, les splines génèrent des **trajectoires d’objets et de caméra** parfaitement continues en position et en vitesse.',
      },
    ],
    keyTakeaway:
      'Sachez toujours développer l’acronyme **NURBS** (*Non Uniform Rational Basis Splines*) et citer les deux champs d’application du cours : **CAO (automobile, aéronautique)** et **trajectoires en animation**.',
    slideRef: 'Diapositives 12–14',
  },
  {
    id: 'ex-ch4-08',
    chapterId: 'ch4',
    number: 8,
    title: 'Comparaison architecturale : Octree vs Arbre BSP',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt:
      'Les **Octrees** (Diapositive 18) et les **arbres BSP** (*Binary Space Partitioning*, Diapositive 19) sont deux structures arborescentes hiérarchiques de partitionnement spatial.',
    subQuestions: [
      'Comparez leur facteur de branchement (nombre de sous-espaces créés à chaque nœud) et les contraintes géométriques pesant sur leurs plans de division.',
      'Expliquez concrètement pourquoi l’arbre BSP permet de **réduire la profondeur de l’arbre** par rapport à un octree.',
      'Citez un avantage propre à l’octree et un avantage propre au BSP (en anticipant le lien avec le Chapitre 5).',
    ],
    hint: String.raw`Comparez des plans de coupe figés au milieu des cubes et parallèles aux axes $(x, y, z)$ à un plan de coupe unique dont la position et l’orientation sont totalement libres.`,
    solution: [
      {
        heading: '1. Facteur de branchement et contraintes sur les plans de coupe',
        text: String.raw`Dans un **Octree**, chaque nœud non homogène divise l’espace en **8 octants** (facteur de branchement 8) à l’aide de **3 plans orthogonaux figés** passant obligatoirement par le **centre** du cube et alignés sur les axes $(x, y, z)$. Dans un **arbre BSP**, chaque nœud divise l’espace en **2 demi-espaces** (arbre binaire) à l’aide d’**un seul plan de division** qui peut être placé à **n’importe quelle position** et selon **n’importe quelle orientation**.`,
      },
      {
        heading: '2. Pourquoi le BSP réduit la profondeur de l’arbre',
        text: 'Dans un octree, si un petit objet ou une paroi oblique se situe près d’une frontière fixe ou dans un coin, l’octree est contraint d’enchaîner de nombreuses subdivisions régulières par 2 pour l’isoler. À l’inverse, un arbre BSP peut **aligner son plan de coupe directement sur les faces de la scène** ou le positionner exactement entre deux groupes d’objets afin de séparer l’espace de manière équilibrée, ce qui **réduit la profondeur de l’arbre** et évite les découpages inutiles.',
      },
      {
        heading: '3. Domaines d’excellence respectifs',
        text: String.raw`**Avantage de l’Octree :** adressage spatial régulier très simple, idéal pour les données volumiques voxelisées et l’affichage par **sections internes en imagerie médicale**. **Avantage du BSP :** adapté aux scènes polygonales arbitraires (murs obliques, architecture), il permet en outre au Chapitre 5 de trier exactement les surfaces de l’arrière vers l’avant en temps linéaire $O(N)$ pour n’importe quel point de vue par un simple parcours infixe.`,
      },
    ],
    keyTakeaway:
      'Retenez les trois différences clés de la diapositive 19 : BSP = division en **2** (vs 8), plan de coupe à **position/orientation libre** (vs centre aligné aux axes), objectif = **réduire la profondeur de l’arbre**.',
    slideRef: 'Diapositives 18–19',
  },
  {
    id: 'ex-ch4-09',
    chapterId: 'ch4',
    number: 9,
    title: 'Étude de cas de synthèse : choisir la bonne représentation 3D',
    category: 'Comparaison',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'Un laboratoire d’informatique visuelle conçoit simultanément trois modules logiciels distincts : **(1) un moteur de jeu vidéo temps réel à 60 images/seconde** ; **(2) un outil de CAO mécanique pour usiner des pièces percées et chanfreinées (engrenages, blocs moteurs)** ; **(3) un visualiseur diagnostique de coupes de scanner cérébral**. Pour chaque module, recommandez la ou les représentations du Chapitre 4 les plus adaptées et argumentez en précisant aussi les représentations à éviter.',
    subQuestions: [
      'Module (1) : Jeu vidéo temps réel 60 FPS.',
      'Module (2) : CAO mécanique (pièces usinées et carrosseries lisses).',
      'Module (3) : Visualiseur médical de coupes cérébrales.',
    ],
    hint: 'Croisez les critères du tableau de synthèse : rapidité GPU (équations linéaires), opérations booléennes solides et précision mathématique, accès aux coupes internes volumiques.',
    solution: [
      {
        heading: '1. Module (1) — Jeu vidéo temps réel : maillages polygonaux triangulaires (+ BSP optionnel)',
        text: '**Choix recommandé :** **surfaces polygonales en maillage triangulaire** (stockées en tables indexées sommets/arêtes/faces + tables attributs/textures). **Justification :** toutes les surfaces sont décrites par des **équations linéaires** et les triangles sont garantis planaires, convexes et nativement accélérés par les GPU ; le réalisme est obtenu par subdivision adaptée et interpolation d’ombrage. Pour l’architecture statique d’un niveau, on peut y adjoindre un **arbre BSP** pour le partitionnement spatial. **À éviter :** une grille de voxels brute ou un rendu CSG direct, beaucoup trop coûteux en mémoire ou en calcul par image.',
      },
      {
        heading: '2. Module (2) — CAO mécanique : arbres CSG (+ quadriques) et surfaces splines NURBS',
        text: String.raw`**Choix recommandé :** **arbres CSG** s’appuyant sur des primitives analytiques (**surfaces quadriques** : cylindres, sphères, cônes) pour les opérations d’usinage (perçages par différence $\setminus$, congés et assemblages par $\cup, \cap$), complétés par des **surfaces splines NURBS** pour les capots ou surfaces gauches lisses (design auto/aéro). **Justification :** le CSG garantit des solides toujours valides et compacts ; les NURBS assurent une précision exacte à toute échelle. **À éviter :** les maillages polygonaux bruts en phase de conception (approximation facettée qui perd la précision dimensionnelle des alésages).`,
      },
      {
        heading: '3. Module (3) — Visualiseur médical : Octree (modélisation volumique)',
        text: '**Choix recommandé :** **Octree** (énumération spatiale hiérarchique 3D). **Justification :** le diagnostic médical exige d’**afficher l’objet 3D par sections internes** et d’accéder aux densités tissulaires en tout point interne, ce que la modélisation surfacique (B-Rep) ne représente pas. L’octree compresse les grandes zones homogènes (air extérieur, liquide céphalo-rachidien) tout en préservant la résolution fine aux interfaces anatomiques.',
      },
    ],
    keyTakeaway:
      'En synthèse d’images professionnelle, les représentations sont souvent hybrides : on conçoit en CSG / NURBS (CAO), on analyse l’intérieur en Octree (médical) et on convertit en maillage triangulaire pour le rendu GPU temps réel.',
    slideRef: 'Diapositives 2–19',
  },
];
