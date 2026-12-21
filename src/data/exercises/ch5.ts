import type { CourseExercise } from '../../types/course';

export const exercisesCh5: CourseExercise[] = [
  {
    id: 'ex-ch5-01',
    chapterId: 'ch5',
    number: 1,
    title: 'Classification des 6 algorithmes : espace-objet, espace-image et combinés',
    category: 'Comparaison',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'Le Chapitre 5 distingue trois grandes catégories d’algorithmes d’élimination des parties cachées selon l’espace dans lequel ils opèrent : **espace-objet**, **espace-image** et **méthodes combinées**.',
    subQuestions: [
      'Expliquez la différence de principe, de précision et de sensibilité à la complexité entre une méthode espace-objet et une méthode espace-image.',
      'Classez précisément les 6 algorithmes du cours (Back-Face Detection, Z-Buffer, Tri de la profondeur, Arbre BSP, Subdivision de l’image / Warnock, Lancer de rayons) dans ces trois catégories et justifiez chaque classement.',
    ],
    hint: String.raw`Demandez-vous si l’algorithme compare des polygones/plans en 3D (indépendant de $W \times H$), s’il tranche pixel par pixel dans le plan image, ou s’il combine les deux niveaux.`,
    solution: [
      {
        heading: '1. Espace-objet vs Espace-image',
        text: String.raw`Les **méthodes espace-objet** travaillent directement sur la géométrie 3D continue des surfaces : leur précision est indépendante de la résolution écran, mais leur complexité dépend du nombre de polygones $n$ (souvent jusqu’à $O(n^2)$ pour les tests par paires). Les **méthodes espace-image** résolvent la visibilité après projection, **pixel par pixel** dans le plan image : leur coût dépend de la résolution $W \times H$ et de la surface projetée, avec une précision discrète limitée au pixel.`,
      },
      {
        heading: '2. Classement justifié des 6 algorithmes du Chapitre 5',
        text: String.raw`**Espace-objet :** (1) **Détection des faces arrière** (produit scalaire $\vec{V}\cdot\vec{N}$ sur chaque face 3D) et (2) **Arbre BSP** (partitionnement géométrique 3D par plans et découpage de polygones, suivi d’un parcours infixe). **Espace-image :** (3) **Z-Buffer** (comparaison de profondeur $z$ pixel par pixel dans un tampon $W \times H$) et (4) **Lancer de rayons (*Ray Casting*)** (un rayon émis par pixel de l’image, recherche de l’intersection la plus proche $t_{\min}$). **Combinées (hybrides) :** (5) **Tri de la profondeur / Peintre** (tri et tests de plans en espace-objet + peinture dans le frame-buffer en espace-image) et (6) **Subdivision de l’image / Warnock** (subdivision récursive de régions 2D en espace-image guidée par des tests de recouvrement et de profondeur en espace-objet).`,
      },
    ],
    keyTakeaway:
      'Retenez la symétrie exacte du Chapitre 5 : 2 méthodes espace-objet (Back-Face, BSP), 2 méthodes espace-image (Z-Buffer, Ray Casting) et 2 méthodes combinées (Depth-Sort, Warnock).',
    slideRef: 'Diapositive 3',
  },
  {
    id: 'ex-ch5-02',
    chapterId: 'ch5',
    number: 2,
    title: 'Calcul de Back-Face Culling sur un tétraèdre convexe',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère un tétraèdre convexe exprimé en coordonnées de projection (repère main droite où la caméra regarde selon $-Z$, soit $\vec{V} = (0, 0, -1)$). Les sommets de ses 4 faces sont donnés dans le **sens anti-horaire (CCW)** vu de l’extérieur :`,
    dataTable: {
      caption: 'Sommets ordonnés en sens anti-horaire (CCW) des 4 faces du tétraèdre',
      headers: ['Face', String.raw`$P_1$`, String.raw`$P_2$`, String.raw`$P_3$`],
      rows: [
        [String.raw`$F_1$`, String.raw`$(0, 0, 0)$`, String.raw`$(2, 0, 0)$`, String.raw`$(0, 2, 0)$`],
        [String.raw`$F_2$`, String.raw`$(0, 0, 0)$`, String.raw`$(0, 0, -2)$`, String.raw`$(2, 0, 0)$`],
        [String.raw`$F_3$`, String.raw`$(2, 0, 0)$`, String.raw`$(0, 0, -2)$`, String.raw`$(0, 2, 0)$`],
        [String.raw`$F_4$`, String.raw`$(0, 0, 0)$`, String.raw`$(0, 2, 0)$`, String.raw`$(0, 0, -2)$`],
      ],
    },
    subQuestions: [
      String.raw`Calculez le vecteur normal sortant $\vec{N}_i = (P_2 - P_1) \times (P_3 - P_1) = (A_i, B_i, C_i)$ pour chacune des 4 faces.`,
      String.raw`Appliquez le critère de détection des faces arrière ($\vec{V} \cdot \vec{N}_i \ge 0 \iff C_i \le 0$) et précisez pour chaque face si elle est **affichée**, **rejetée (face arrière)** ou **rejetée (vue par la tranche)**.`,
      'Le *back-face culling* suffit-il ici à produire une image exacte sans aucun autre algorithme de parties cachées ? Justifiez.',
    ],
    hint: String.raw`Avec $\vec{V} = (0, 0, -1)$, $\vec{V} \cdot \vec{N} = -C$ : une face est conservée si et seulement si $C > 0$, vue par la tranche si $C = 0$ et face arrière si $C < 0$.`,
    solution: [
      {
        heading: '1. Calcul des 4 vecteurs normaux sortants',
        text: String.raw`Pour chaque face, on calcule $\vec{u} = P_2 - P_1$, $\vec{v} = P_3 - P_1$ et $\vec{N} = \vec{u} \times \vec{v}$ :`,
        latex: String.raw`\begin{aligned}
\vec{N}_1 &= (2, 0, 0) \times (0, 2, 0) = (0, 0, +4) \\
\vec{N}_2 &= (0, 0, -2) \times (2, 0, 0) = (0, -4, 0) \\
\vec{N}_3 &= (-2, 0, -2) \times (-2, 2, 0) = (+4, +4, -4) \\
\vec{N}_4 &= (0, 2, 0) \times (0, 0, -2) = (-4, 0, 0)
\end{aligned}`,
      },
      {
        heading: '2. Test de visibilité par le signe de C',
        text: String.raw`On évalue $C_i$ (et $\vec{V} \cdot \vec{N}_i = -C_i$) pour les 4 faces : **Face $F_1$ :** $C_1 = +4 > 0$ ($\vec{V} \cdot \vec{N}_1 = -4 < 0$) $\implies$ **affichée (face avant)**. **Face $F_2$ :** $C_2 = 0 \le 0$ ($\vec{V} \cdot \vec{N}_2 = 0$) $\implies$ **rejetée (vue exactement par la tranche**, plan $y = 0$). **Face $F_3$ :** $C_3 = -4 \le 0$ ($\vec{V} \cdot \vec{N}_3 = +4 > 0$) $\implies$ **rejetée (face arrière)**. **Face $F_4$ :** $C_4 = 0 \le 0$ ($\vec{V} \cdot \vec{N}_4 = 0$) $\implies$ **rejetée (vue exactement par la tranche**, plan $x = 0$).`,
      },
      {
        heading: '3. Suffisance du back-face culling dans ce cas',
        text: '**Oui.** Un tétraèdre isolé est un **polyèdre convexe opaque** : chacune de ses faces est soit entièrement visible, soit entièrement cachée, et aucune face avant ne peut en masquer une autre. Dès qu’un second objet ou une concavité serait ajouté à la scène, un algorithme complet (Z-Buffer, BSP…) deviendrait indispensable.',
      },
    ],
    keyTakeaway: String.raw`Pensez au cas limite $C = 0$ : le critère en projection est bien $C \le 0$ (inégalité large) afin d’éliminer aussi les polygones vus exactement par la tranche.`,
    slideRef: 'Diapositives 4–6',
  },
  {
    id: 'ex-ch5-03',
    chapterId: 'ch5',
    number: 3,
    title: 'Trace pas à pas du Z-Buffer avec calcul incrémental scanline',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`Deux facettes triangulaires opaques $T_1$ (**Rouge**, plan $x + 2y + z - 10 = 0$) et $T_2$ (**Bleue**, plan $-x + y + 2z - 8 = 0$) se projettent toutes deux sur les pixels $x \in \{1, 2, 3, 4\}$ de la ligne de balayage horizontale $y = 1$.`,
    subQuestions: [
      String.raw`Calculez la profondeur initiale $z$ en $(x, y) = (1, 1)$ pour $T_1$ et $T_2$ à l’aide de $z = \frac{-Ax - By - D}{C}$, puis calculez les incréments horizontaux $\Delta z = -\frac{A}{C}$ pour remplir leurs profondeurs sur $x = 1, 2, 3, 4$.`,
      'Déroulez l’algorithme du Z-Buffer (Diapositive 8, test strict `z < z-buffer(x, y)`) en traitant d’abord ' + String.raw`$T_1$ puis $T_2$` + ', et donnez l’état final des tableaux `z-buffer(x, 1)` et `frame-buffer(x, 1)`.',
      String.raw`Refaites la trace en inversant l’ordre ($T_2$ puis $T_1$). Que constatez-vous sur $x = 1, 2, 4$, et quel phénomène géométrique révèle le pixel particulier $x = 3$ ?`,
    ],
    hint: String.raw`Identifiez soigneusement les signes de $(A, B, C, D)$ dans chaque plan avant de calculer $z(1, 1)$ et $-\frac{A}{C}$, puis avancez par simple addition d’un pixel au suivant.`,
    solution: [
      {
        heading: '1. Profondeurs initiales et calcul incrémental sur y = 1',
        text: String.raw`Pour $T_1$ ($A = 1, B = 2, C = 1, D = -10$) : $z_1(1, 1) = \dfrac{-1(1) - 2(1) - (-10)}{1} = 7$ et $\Delta z_1 = -\dfrac{1}{1} = -1$. On obtient par additions successives : **$z_1 = [7,\; 6,\; 5,\; 4]$** pour $x = 1, 2, 3, 4$. Pour $T_2$ ($A = -1, B = 1, C = 2, D = -8$) : $z_2(1, 1) = \dfrac{-(-1)(1) - 1(1) - (-8)}{2} = \dfrac{8}{2} = 4$ et $\Delta z_2 = -\dfrac{-1}{2} = +0{,}5$. On obtient : **$z_2 = [4,\; 4{,}5,\; 5,\; 5{,}5]$**.`,
        latex: String.raw`T_1 \text{ (Rouge)} : z_1(x, 1) = [7,\; 6,\; 5,\; 4], \qquad T_2 \text{ (Bleu)} : z_2(x, 1) = [4,\; 4{,}5,\; 5,\; 5{,}5]`,
      },
      {
        heading: '2. Trace du Z-Buffer dans l’ordre T₁ puis T₂',
        text: String.raw`Initialisation : ` + '`z-buffer = [+∞, +∞, +∞, +∞]`' + ', ' + '`frame-buffer = [Fond, Fond, Fond, Fond]`' + String.raw`. Après passage de $T_1$ : ` + '`z-buffer = [7, 6, 5, 4]`' + ', ' + '`frame-buffer = [R, R, R, R]`' + String.raw`. Passage de $T_2$ avec le test strict ` + '`z < z-buffer`' + String.raw` : en $x = 1$, $4 < 7$ (MAJ $\to$ **4, Bleu**) ; en $x = 2$, $4{,}5 < 6$ (MAJ $\to$ **4,5, Bleu**) ; en $x = 3$, $5 < 5$ est **faux** (inchangé $\to$ **5, Rouge**) ; en $x = 4$, $5{,}5 < 4$ est **faux** (inchangé $\to$ **4, Rouge**). Résultat final : ` + '`z-buffer = [4, 4.5, 5, 4]`' + ', ' + '`frame-buffer = [Bleu, Bleu, Rouge, Rouge]`' + '.',
      },
      {
        heading: '3. Trace dans l’ordre inverse T₂ puis T₁ et analyse du pixel x = 3',
        text: String.raw`Après $T_2$ : ` + '`z-buffer = [4, 4.5, 5, 5.5]`' + ', ' + '`frame-buffer = [B, B, B, B]`' + String.raw`. Passage de $T_1$ : en $x = 1$ ($7 < 4$, faux $\to$ **4, Bleu**) ; en $x = 2$ ($6 < 4{,}5$, faux $\to$ **4,5, Bleu**) ; en $x = 3$ ($5 < 5$, faux $\to$ **5, Bleu**) ; en $x = 4$ ($4 < 5{,}5$, vrai $\to$ **4, Rouge**). **Bilan remarquable :** (a) le Z-Buffer gère naturellement **l’intersection 3D des deux triangles** (qui passent l’un devant l’autre sans aucun découpage !) et produit un résultat **strictement indépendant de l’ordre** sur tous les pixels où $z_1 \neq z_2$ ($x = 1, 2, 4$) ; (b) en $x = 3$, les deux triangles se coupent exactement ($z_1 = z_2 = 5$), donc la couleur retenue dépend de l’ordre de soumission (le premier arrivé reste avec le test strict $<$) : c’est une illustration directe du risque de **Z-fighting** lorsque deux surfaces partagent la même profondeur.`,
      },
    ],
    keyTakeaway:
      'Le Z-Buffer résout sans effort deux triangles qui s’intersectent en 3D et reste invariant à l’ordre de dessin dès que les profondeurs sont distinctes.',
    slideRef: 'Diapositives 8–10',
  },
  {
    id: 'ex-ch5-04',
    chapterId: 'ch5',
    number: 4,
    title: 'Dimensionnement mémoire du Z-Buffer et problème du Z-fighting',
    category: 'Calcul & Démonstration',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'L’inconvénient principal du tampon de profondeur souligné sur la diapositive 11 est son **empreinte mémoire** proportionnelle à la résolution de l’écran. On suppose un *frame-buffer* couleur RGB codé sur **24 bits** (3 octets/pixel) et un *z-buffer* codé sur **32 bits** (4 octets/pixel).',
    subQuestions: [
      String.raw`Calculez la mémoire totale requise (en octets, en Mo et en Mio) pour une définition **Full HD** ($1920 \times 1080$), puis pour une définition **4K UHD** ($3840 \times 2160$).`,
      'Pourquoi ne réduit-on pas systématiquement le *z-buffer* à **16 bits** par pixel pour économiser de la mémoire ? Expliquez le phénomène de **Z-fighting** en lien avec la projection perspective.',
    ],
    hint: String.raw`Additionnez les octets par pixel ($3 + 4 = 7$ octets/pixel), multipliez par $W \times H$, et rappelez que $1\text{ Mo} = 10^6\text{ octets}$ tandis que $1\text{ Mio} = 2^{20} = 1\,048\,576\text{ octets}$.`,
    solution: [
      {
        heading: '1. Empreinte mémoire en Full HD et en 4K UHD',
        text: String.raw`Chaque pixel mobilise $3\text{ octets}$ (frame-buffer RGB 24 bits) $+ 4\text{ octets}$ (z-buffer 32 bits) $= 7\text{ octets/pixel}$. En **Full HD** ($1920 \times 1080 = 2\,073\,600$ pixels) et en **4K UHD** ($3840 \times 2160 = 8\,294\,400$ pixels, soit $4\times$ plus) :`,
        latex: String.raw`\begin{aligned}
\text{Full HD} &: 2\,073\,600 \times 7 = 14\,515\,200\text{ octets} \approx 14{,}52\text{ Mo} \;\; (13{,}84\text{ Mio}) \\
&\quad \text{dont } 6{,}22\text{ Mo (frame-buffer)} + 8{,}29\text{ Mo (z-buffer)} \\
\text{4K UHD} &: 8\,294\,400 \times 7 = 58\,060\,800\text{ octets} \approx 58{,}06\text{ Mo} \;\; (55{,}37\text{ Mio}) \\
&\quad \text{dont } 24{,}88\text{ Mo (frame-buffer)} + 33{,}18\text{ Mo (z-buffer)}
\end{aligned}`,
      },
      {
        heading: '2. Compromis 16 bits vs 24/32 bits et Z-fighting',
        text: String.raw`Un Z-buffer **16 bits** ne dispose que de $2^{16} = 65\,536$ valeurs distinctes de profondeur (contre $16{,}78\text{ millions}$ en 24 bits). Or, après projection perspective, la coordonnée de profondeur normalisée $z_{\text{ndc}}$ varie en $1/z$ : l’essentiel de la précision est concentré très près du plan *near*, laissant des intervalles très grossiers à moyenne et longue distance. Deux surfaces proches mais distinctes (ex. une affiche sur un mur ou une route sur un terrain) s’arrondissent alors à la **même valeur discrète** de $z$ selon les pixels, créant un scintillement disgracieux appelé **Z-fighting**. On privilégie donc 24 ou 32 bits (souvent en virgule flottante) malgré le coût mémoire.`,
      },
    ],
    keyTakeaway:
      'Le Z-buffer consomme autant voire plus de mémoire que le frame-buffer (ici 4 octets/pixel vs 3), mais une haute précision (24/32 bits) est indispensable pour prévenir le Z-fighting.',
    slideRef: 'Diapositive 11',
  },
  {
    id: 'ex-ch5-05',
    chapterId: 'ch5',
    number: 5,
    title: 'Évaluation des 4 tests du Tri de la profondeur (Newell-Newell-Sancha)',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`Dans l’algorithme de tri de la profondeur (Diapositives 13–18), deux surfaces $S_1$ et $S_2$ se chevauchent en profondeur $Z$ avec $z_{\max}(S_1) \ge z_{\max}(S_2)$. Pour chacune des 4 configurations suivantes, indiquez le résultat (**Réussi**, **Échoué** ou **Non évalué** car arrêté plus tôt) de chacun des 4 tests ainsi que la décision finale de l’algorithme :`,
    subQuestions: [
      String.raw`**Cas (a) :** Deux rectangles verticaux placés côte à côte en $X$ à la même profondeur ($x \in [0, 2]$ pour $S_1$ et $x \in [4, 6]$ pour $S_2$).`,
      String.raw`**Cas (b) :** Deux losanges inclinés situés à des profondeurs chevauchantes dont les rectangles englobants $XY$ se recoupent sur un petit coin, mais dont les projections exactes 2D ne se touchent pas.`,
      String.raw`**Cas (c) :** La configuration de la diapositive 16 : $S_1$ et $S_2$ se chevauchent en $X$, le plan prolongé de $S_2$ coupe $S_1$, mais tous les sommets de $S_2$ sont strictement devant le plan prolongé de $S_1$.`,
      String.raw`**Cas (d) :** La configuration de la diapositive 18 : $S_1$ est un long segment incliné dont l’extrémité droite a un $z_{\max}$ supérieur à $S_2$, mais qui passe en réalité **devant** un petit segment $S_2$ situé derrière sa partie gauche.`,
    ],
    hint: String.raw`Rappelez-vous que les tests sont exécutés séquentiellement dans l’ordre $1 \to 2 \to 3 \to 4$ et qu’on s’arrête **dès le premier test réussi**. Seul l’échec des 4 tests déclenche une permutation.`,
    solution: [
      {
        heading: 'Cas (a) — Rectangles côte à côte en X',
        text: String.raw`**Test 1 (boîtes englobantes $XY$) : RÉUSSI** car $x_{\max}(S_1) = 2 < 4 = x_{\min}(S_2)$. Les tests 2, 3 et 4 ne sont même pas évalués. **Décision :** on conserve l’ordre $(S_1, S_2)$ et on affiche $S_1$.`,
      },
      {
        heading: 'Cas (b) — Losanges disjoints à boîtes englobantes chevauchantes',
        text: String.raw`**Test 1 : ÉCHOUÉ** (les rectangles englobants AABB se recoupent). **Test 2 ($S_1$ derrière plan $S_2$) : ÉCHOUÉ** et **Test 3 ($S_2$ devant plan $S_1$) : ÉCHOUÉ** (supposons que leurs plans prolongés se croisent). **Test 4 (projections exactes $XY$) : RÉUSSI** (les deux losanges 2D sont disjoints). **Décision :** au moins un test réussit $\implies$ on conserve l’ordre $(S_1, S_2)$ sans échange.`,
      },
      {
        heading: 'Cas (c) — Configuration de la diapositive 16',
        text: String.raw`**Test 1 : ÉCHOUÉ** (chevauchement en $X$). **Test 2 : ÉCHOUÉ** (le plan prolongé de $S_2$ traverse $S_1$, donc $S_1$ n’est pas entièrement derrière le plan de $S_2$). **Test 3 ($S_2$ entièrement devant le plan de $S_1$) : RÉUSSI**. Le Test 4 n’est pas évalué. **Décision :** on conserve l’ordre $(S_1, S_2)$ et on affiche $S_1$.`,
      },
      {
        heading: 'Cas (d) — Configuration de la diapositive 18 (permutation)',
        text: String.raw`**Test 1 : ÉCHOUÉ** (chevauchement en $XY$). **Test 2 : ÉCHOUÉ** ($S_1$ est devant le plan de $S_2$, pas derrière !). **Test 3 : ÉCHOUÉ** ($S_2$ est derrière le plan de $S_1$, pas devant !). **Test 4 : ÉCHOUÉ** (les projections $XY$ se recouvrent). **Décision :** les 4 tests ayant tous échoué, on **interchange $S_1$ et $S_2$** dans la liste (en marquant $S_2$ pour éviter les boucles) puis on relance les tests sur $(S_2, S_1)$ : le Test 2 réussit alors immédiatement car $S_2$ est complètement derrière le plan de $S_1$, et $S_2$ est affichée en premier !`,
      },
    ],
    keyTakeaway: String.raw`L’ordre des 4 tests est optimisé par coût croissant (AABB → plan $S_2$ → plan $S_1$ → intersection exacte 2D), et un seul succès suffit à valider l’affichage de $S_1$.`,
    slideRef: 'Diapositives 13–18',
  },
  {
    id: 'ex-ch5-06',
    chapterId: 'ch5',
    number: 6,
    title: 'Occlusion cyclique à 4 facettes, boucle infinie et découpage',
    category: 'Question de cours',
    difficulty: 'difficile',
    estimatedMinutes: 12,
    prompt: String.raw`La diapositive 19 présente **4 bandes rectangulaires entrelacées en carré** ($R_{\text{gauche}}, R_{\text{haut}}, R_{\text{droit}}, R_{\text{bas}}$) telles que $R_{\text{gauche}}$ recouvre $R_{\text{haut}}$, $R_{\text{haut}}$ recouvre $R_{\text{droit}}$, $R_{\text{droit}}$ recouvre $R_{\text{bas}}$, et $R_{\text{bas}}$ recouvre $R_{\text{gauche}}$.`,
    subQuestions: [
      'Démontrez rigoureusement pourquoi l’algorithme de tri de la profondeur sans garde-fou entre dans une **boucle infinie** sur cette scène.',
      'Comment détecte-t-on algorithmiquement le blocage cyclique ?',
      String.raw`Montrez précisément comment **subdiviser une seule bande** (par ex. $R_{\text{gauche}}$ en deux morceaux $R_{\text{gauche},1}$ et $R_{\text{gauche},2}$) pour briser le cycle, puis écrivez un ordre d’affichage complet valide de l’arrière vers l’avant.`,
    ],
    hint: String.raw`Traduisez la relation « $A$ doit être peint avant $B$ » par un graphe orienté ($A \prec B$ signifie « $B$ recouvre $A$ ») : un cycle dans ce graphe interdit tout tri topologique tant qu’on ne coupe pas un nœud.`,
    solution: [
      {
        heading: '1. Preuve de l’impossibilité d’ordonner et de la boucle infinie',
        text: String.raw`Notons $A \prec B$ la contrainte « $A$ doit être peint avant $B$ » (car $B$ recouvre $A$). La scène impose simultanément : $R_{\text{haut}} \prec R_{\text{gauche}}$, $R_{\text{droit}} \prec R_{\text{haut}}$, $R_{\text{bas}} \prec R_{\text{droit}}$ et $R_{\text{gauche}} \prec R_{\text{bas}}$. Par transitivité, on obtient le cycle impossible :`,
        latex: String.raw`R_{\text{gauche}} \prec R_{\text{bas}} \prec R_{\text{droit}} \prec R_{\text{haut}} \prec R_{\text{gauche}}`,
      },
      {
        heading: '2. Mécanisme de la boucle infinie et détection',
        text: String.raw`Quelle que soit la bande placée en tête de liste, celle qui passe derrière elle lui fait échouer les 4 tests : l’algorithme les **interchange**, plaçant la suivante en tête, qui échoue à son tour contre la précédente du cycle, indéfiniment. Pour détecter ce cycle, on associe un **drapeau booléen** (marqueur) à chaque surface déplacée en tête de liste : si une surface déjà marquée doit à nouveau être déplacée, un cycle est avéré.`,
      },
      {
        heading: '3. Bris du cycle par découpage d’une seule bande',
        text: String.raw`Coupons la bande $R_{\text{gauche}}$ horizontalement en son milieu en deux demi-bandes : **$R_{\text{gauche,haut}}$** (qui recouvre $R_{\text{haut}}$ mais ne touche plus $R_{\text{bas}}$) et **$R_{\text{gauche,bas}}$** (recouverte par $R_{\text{bas}}$ mais ne touchant plus $R_{\text{haut}}$). Le cycle est désormais ouvert en une chaîne acyclique : $R_{\text{gauche,bas}} \prec R_{\text{bas}} \prec R_{\text{droit}} \prec R_{\text{haut}} \prec R_{\text{gauche,haut}}$. L’ordre d’affichage valide arrière $\to$ avant est donc :`,
        latex: String.raw`R_{\text{gauche,bas}} \;\longrightarrow\; R_{\text{bas}} \;\longrightarrow\; R_{\text{droit}} \;\longrightarrow\; R_{\text{haut}} \;\longrightarrow\; R_{\text{gauche,haut}}`,
      },
    ],
    keyTakeaway:
      'Tout cycle d’occlusion ou toute intersection 3D empêche le tri global de polygones entiers ; il faut soit **découper** au moins une facette (ou passer au **BSP** qui découpe à la construction), soit recourir au **Z-Buffer**.',
    slideRef: 'Diapositive 19',
  },
  {
    id: 'ex-ch5-07',
    chapterId: 'ch5',
    number: 7,
    title: 'Parcours infixe d’un arbre BSP selon plusieurs points de vue',
    category: 'Algorithme & Trace',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'On reprend exactement la scène 2D et l’arbre BSP de la diapositive 21 : racine `1` (fils gauche `3`, fils droit `2`), où le nœud `2` a pour fils gauche `5` et pour fils droit `4`.',
    codeSnippet: {
      language: 'pseudocode',
      code: `        1        // Fils gauche = côté gauche du plan 1 ; Fils droit = côté droit du plan 1
       / \\
      3   2      // Fils gauche = côté bas-droite du plan 2 ; Fils droit = côté haut-gauche du plan 2
         / \\
        5   4`,
    },
    subQuestions: [
      'Retracez pas à pas le parcours infixe lorsque l’observateur est en haut (côté droit de `1` et côté droit de `2`) et retrouvez l’ordre `3 → 1 → 5 → 2 → 4`.',
      'Sans modifier l’arbre BSP, déterminez l’ordre d’affichage exact si l’observateur se déplace : **(i)** en bas à droite derrière `5` (côté droit de `1`, côté **gauche** de `2`) ; **(ii)** tout à gauche derrière `3` (côté **gauche** de `1`, et du côté droit / haut-gauche du plan prolongé de `2`).',
      'Que se passerait-il lors de la **construction** de l’arbre si l’on ajoutait à la scène un segment `6` traversant le plan prolongé du segment racine `1` ?',
    ],
    hint: 'Appliquez mécaniquement la règle du parcours infixe : à chaque nœud, visitez d’abord le fils situé du côté **opposé** à la caméra, affichez le nœud, puis visitez le fils situé du **même** côté que la caméra.',
    solution: [
      {
        heading: '1. Observateur initial (côté droit de 1, côté droit de 2)',
        text: 'À la racine `1` (caméra à droite) : on parcourt `gauche(1) → 1 → droite(1)`, soit `3 → 1 → parcours(2)`. Au nœud `2` (caméra à droite) : on parcourt `gauche(2) → 2 → droite(2)`, soit `5 → 2 → 4`. En assemblant, on obtient exactement **`3 → 1 → 5 → 2 → 4`**.',
      },
      {
        heading: '2. Observateur (i) derrière le segment 5 (droit de 1, gauche de 2)',
        text: 'À la racine `1` (caméra à droite) : toujours `3 → 1 → parcours(2)`. Au nœud `2`, la caméra est désormais du côté **gauche** (`5`), donc le côté opposé est le fils **droit** (`4`) : on parcourt `4 → 2 → 5`. L’ordre d’affichage devient :',
        latex: String.raw`3 \;\longrightarrow\; 1 \;\longrightarrow\; 4 \;\longrightarrow\; 2 \;\longrightarrow\; 5`,
      },
      {
        heading: '3. Observateur (ii) derrière le segment 3 (gauche de 1, droit du plan prolongé de 2)',
        text: 'À la racine `1`, la caméra est désormais du côté **gauche** (`3`), donc le côté opposé est le sous-arbre **droit** (`2`) : on parcourt `parcours(2) → 1 → 3`. Au nœud `2`, la caméra est du côté **droit** (`4`) du plan prolongé de `2`, donc `parcours(2)` donne `5 → 2 → 4`. L’ordre complet est :',
        latex: String.raw`5 \;\longrightarrow\; 2 \;\longrightarrow\; 4 \;\longrightarrow\; 1 \;\longrightarrow\; 3`,
      },
      {
        heading: '4. Ajout d’un segment 6 sécant au plan racine 1',
        text:
          'Lors de la construction de l’arbre BSP, le segment `6` coupant le plan de partitionnement `1` est **subdivisé (découpé) au point d’intersection** en deux sous-segments `6a` (placé dans le sous-arbre gauche avec `3`) et `6b` (placé dans le sous-arbre droit avec `2, 4, 5`, puis lui-même classé ou redécoupé par le plan `2`). C’est précisément ce découpage préventif qui garantit l’absence totale de cycle mais augmente le nombre final de fragments ' +
          String.raw`$N \ge n$.`,
      },
    ],
    keyTakeaway: String.raw`Pour une scène statique, l’arbre BSP n’est **jamais reconstruit** quand la caméra bouge : seul le choix « gauche puis droite » ou « droite puis gauche » change dynamiquement à chaque nœud, en temps total $O(N)$.`,
    slideRef: 'Diapositives 20–21',
  },
  {
    id: 'ex-ch5-08',
    chapterId: 'ch5',
    number: 8,
    title: 'Déroulement de l’algorithme de subdivision de l’image (Warnock)',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère un écran carré $[0, 8] \times [0, 8]$ contenant deux polygones opaques parallèles au plan image : un **grand rectangle bleu** $B$ couvrant toute la moitié gauche $[0, 4] \times [0, 8]$ à profondeur $z = 5$, et un **petit carré rouge** $R$ couvrant $[2, 4] \times [2, 4]$ à profondeur $z = 2$ (plus proche de l’observateur).`,
    subQuestions: [
      String.raw`Appliquez les **3 tests de Warnock** (Diapositive 23) à la fenêtre initiale $[0, 8] \times [0, 8]$ et justifiez pourquoi elle est subdivisée en 4 quadrants $4 \times 4$.`,
      String.raw`Pour chacun des 4 quadrants $4 \times 4$ — bas-gauche $[0,4]\times[0,4]$, haut-gauche $[0,4]\times[4,8]$, haut-droite $[4,8]\times[4,8]$ et bas-droite $[4,8]\times[0,4]$ — indiquez quel test s’applique et si une nouvelle subdivision est nécessaire.`,
      String.raw`Continuez la récursion sur le seul quadrant subdivisé et expliquez pourquoi la subdivision s’arrête au niveau $2 \times 2$ sans jamais descendre jusqu’au pixel $1 \times 1$.`,
    ],
    hint: String.raw`Classez $B$ et $R$ (extérieur, contenu, intersectant, contenant) dans chaque quadrant, et n’oubliez pas le Test 3 : un polygone couvrant **toute** une région et strictement devant tous les autres arrête la subdivision !`,
    solution: [
      {
        heading: '1. Examen de la fenêtre racine [0, 8] × [0, 8]',
        text: String.raw`Deux polygones ($B$ et $R$) intersectent ou sont contenus dans la fenêtre, et aucun ne la recouvre intégralement : le Test 1 et le Test 2 échouent, et le Test 3 ne trouve aucun polygone couvrant devant tous les autres $\implies$ **subdivision en 4 quadrants $4 \times 4$**.`,
      },
      {
        heading: '2. Évaluation des 4 quadrants de taille 4 × 4',
        text: String.raw`**Quadrants droit $[4,8]\times[4,8]$ et $[4,8]\times[0,4]$ :** $B$ et $R$ sont tous deux **extérieurs** $\implies$ **Test 1** : pas d’affichage (couleur de fond, arrêt). **Quadrant haut-gauche $[0,4]\times[4,8]$ :** seul $B$ contient la région ($R$ est extérieur car $y \in [2,4]$) $\implies$ **Test 2** (un seul polygone) : on remplit en **Bleu** sans subdiviser ! **Quadrant bas-gauche $[0,4]\times[0,4]$ :** $B$ contient la région ($z = 5$) et $R$ est contenu dans son coin supérieur droit ($z = 2 < 5$). Comme le polygone couvrant ($B$) est **derrière** $R$ (et non devant !), le Test 3 ne permet pas de conclure $\implies$ **subdivision en 4 sous-quadrants $2 \times 2$**.`,
      },
      {
        heading: '3. Évaluation des 4 sous-quadrants 2 × 2 dans [0, 4] × [0, 4]',
        text: String.raw`Les trois sous-quadrants $[0,2]\times[0,2]$, $[2,4]\times[0,2]$ et $[0,2]\times[2,4]$ ne contiennent que $B$ (seul polygone $\implies$ **Test 2**, remplissage **Bleu**). Dans le sous-quadrant $[2,4]\times[2,4]$, $B$ ($z = 5$) et $R$ ($z = 2$) recouvrent tous deux intégralement la région, **mais $R$ contient entièrement ce sous-quadrant et est strictement devant $B$ ($2 < 5$)** $\implies$ **Test 3 réussi (pas de subdivision, Diapo 24 gauche)** : on remplit directement en **Rouge** ! La récursion s’arrête totalement au niveau $2 \times 2$.`,
      },
    ],
    keyTakeaway:
      'L’algorithme de Warnock exploite admirablement la cohérence de surface : dès qu’un polygone recouvre intégralement une région et domine tous les autres en profondeur, toute subdivision ultérieure est inutile.',
    slideRef: 'Diapositives 22–24',
  },
  {
    id: 'ex-ch5-09',
    chapterId: 'ch5',
    number: 9,
    title: 'Calcul d’intersections en Ray Casting et gestion de la transparence',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt: String.raw`Depuis un pixel $O(0, 0, 0)$ du plan image, un algorithme de **lancer de rayons (*Ray Casting*)** émet un rayon de direction unitaire $\vec{D} = (0, 0, -1)$, d’équation paramétrique $R(t) = (0, 0, -t)$ pour $t > 0$. La scène contient deux objets opaques : (1) un **triangle** contenu dans le plan $z = -5$ (et contenant le point $(0, 0, -5)$) ; (2) une **sphère** de centre $C(0, 0, -8)$ et de rayon $r = 4$.`,
    givenLatex: String.raw`R(t) = O + t\,\vec{D} = (0, 0, -t), \quad t > 0, \qquad \text{Sphère} : x^2 + y^2 + (z + 8)^2 = 4^2`,
    subQuestions: [
      String.raw`Calculez tous les paramètres d’intersection $t > 0$ du rayon avec le triangle puis avec la sphère, et déduisez quel objet est visible au pixel $O$ (avec $t_{\min}$ et le point d’impact 3D).`,
      'Comment un moteur de rendu gère-t-il une scène architecturale mêlant des **murs opaques** et des **vitres semi-transparentes** ? Comparez l’usage du **Z-Buffer seul**, de **l’arbre BSP** et de la **stratégie hybride moderne**.',
    ],
    hint: String.raw`Pour la sphère, substituez $(x, y, z) = (0, 0, -t)$ dans son équation implicite pour obtenir une équation du $2^{\text{nd}}$ degré en $t$, et conservez le plus petit $t > 0$ parmi tous les objets.`,
    solution: [
      {
        heading: '1. Calcul des intersections rayon-triangle et rayon-sphère',
        text: String.raw`**Intersection avec le plan du triangle ($z = -5$) :** on résout $-t = -5 \implies t_1 = 5 > 0$. Le point $(0, 0, -5)$ appartenant bien au triangle, c’est une intersection valide. **Intersection avec la sphère :** on substitue $x = 0, y = 0, z = -t$ dans $x^2 + y^2 + (z + 8)^2 = 16$ :`,
        latex: String.raw`(-t + 8)^2 = 16 \;\Longleftrightarrow\; t^2 - 16t + 48 = 0 \;\Longleftrightarrow\; (t - 4)(t - 12) = 0 \;\Longrightarrow\; t_2 = 4 \text{ et } t_3 = 12`,
      },
      {
        heading: '2. Sélection de la surface visible',
        text: String.raw`La surface visible correspond au plus petit paramètre strictement positif :`,
        latex: String.raw`t_{\min} = \min\{5,\; 4,\; 12\} = 4 \;\Longrightarrow\; \text{Point visible} = R(4) = (0, 0, -4) \in \text{Sphère}`,
      },
      {
        heading: '3. Remarque géométrique et pipeline avec objets semi-transparents',
        text: String.raw`Bien que le **centre** de la sphère ($z = -8$) soit derrière le triangle ($z = -5$), son rayon $r = 4$ fait saillir sa calotte avant jusqu’en $z = -4$ : **la sphère masque donc le triangle en ce pixel** (le triangle traverse d’ailleurs la sphère entre $z = -4$ et $z = -12$). **Gestion de la transparence :** (a) le **Z-Buffer seul** échoue sur les vitres semi-transparentes car le mélange alpha (*alpha blending*) n’est pas commutatif et exige un dessin de l’arrière vers l’avant (une vitre dessinée trop tôt bloquerait dans le Z-buffer les objets situés derrière elle) ; (b) un **arbre BSP** gère nativement la transparence pour une scène architecturale statique grâce à son parcours infixe arrière $\to$ avant ; (c) les **moteurs temps réel modernes** adoptent une approche **hybride** : 1) rendu de tous les **objets opaques** avec *Back-Face Culling + Z-Buffer* (dans un ordre quelconque), puis 2) **tri en profondeur** (peintre, arrière $\to$ avant) des seules surfaces **semi-transparentes** dessinées avec test Z activé en lecture seule (*depth write* désactivé).`,
      },
    ],
    keyTakeaway:
      'Le Ray Casting évalue directement les intersections analytiques (linéaires sur les plans, quadratiques sur les sphères/quadriques) ; en temps réel GPU, les surfaces opaques utilisent le Z-Buffer et les transparentes nécessitent un tri arrière → avant.',
    slideRef: 'Diapositives 11, 20 & 25',
  },
];
