import type { CourseExercise } from '../../types/course';

export const exercisesCh2: CourseExercise[] = [
  // ===========================================================================
  // EXERCICE 1 : PIPELINE COMPLET & COORDONNÉES HOMOGÈNES
  // ===========================================================================
  {
    id: 'ex-ch2-01',
    chapterId: 'ch2',
    number: 1,
    title: 'Architecture du pipeline de visualisation et rôle des coordonnées homogènes',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 15,
    prompt: String.raw`Un sommet $A_0 = [x, y, z]^T$ d'un objet 3D traverse le système de visualisation complet avant d'être affiché sur un écran physique. Décrivez précisément son cheminement mathématique et géométrique.`,
    subQuestions: [
      String.raw`Nommez dans l'ordre les **quatre blocs** du pipeline de visualisation et les **espaces de coordonnées** produits en sortie de chaque étape.`,
      String.raw`Écrivez la relation matricielle globale reliant $A_0$ à $A_3$ en précisant le rôle de chacune des matrices $M$, $V$ et $P$ ainsi que le sens de lecture du produit.`,
      String.raw`Expliquez pourquoi l'on passe aux **coordonnées homogènes** $(X, Y, Z, w)$ et précisez la différence entre un point ($w \neq 0$) et un vecteur direction ($w = 0$).`,
      String.raw`Justifiez l'intérêt de convertir le volume de visualisation en **cube normalisé** $[-1, 1]^3$ avant la transformation *viewport*.`,
    ],
    hint: String.raw`Appuyez-vous sur les diapositives 3–4 (chaîne $A_3 = P V M A_0$), 11 (uniformisation de $P + T$, $R P$ et $S P$) et 54–58 (simplification du *clipping* 3D et indépendance vis-à-vis de la résolution de l'écran).`,
    solution: [
      {
        heading: '1. Les quatre étapes et espaces de coordonnées',
        text: String.raw`Le pipeline transforme séquentiellement un sommet local $A_0$ selon quatre blocs : **(1) Transformation de modélisation** $\to$ *coordonnées dans le monde réel* ($A_1$) ; **(2) Transformation de visualisation** $\to$ *coordonnées de visualisation* ou repère caméra ($A_2$) ; **(3) Transformation de projection** $\to$ *coordonnées de projection* puis cube normalisé ($A_3$) ; **(4) Transformations liées au poste de travail** $\to$ *coordonnées d'affichage* (pixels dans le *viewport*).`,
      },
      {
        heading: '2. Formulation matricielle globale (Chaînage MVP)',
        text: String.raw`En représentant les points en vecteurs colonnes, chaque transformation pré-multiplie le vecteur précédent (lecture de **droite à gauche**) : $M$ place l'objet dans la scène monde, $V$ change de repère vers la caméra, et $P$ projette la géométrie sur le plan / volume de visualisation.`,
        latex: String.raw`A_1 = M A_0, \quad A_2 = V A_1, \quad A_3 = P A_2 \quad \Longrightarrow \quad A_3 = P \cdot V \cdot M \cdot A_0`,
      },
      {
        heading: '3. Motivation des coordonnées homogènes',
        text: String.raw`En coordonnées cartésiennes 3D, la translation est une addition ($P + T$) alors que la rotation ($R P$) et l'échelle ($S P$) sont des produits matriciels. En ajoutant une $4^{\text{e}}$ composante $w$, toute transformation affine (ainsi que la division perspective) s'écrit comme un produit par une matrice $4 \times 4$. Pour $w \neq 0$, le point cartésien associé est $(x, y, z) = (X/w, Y/w, Z/w)$ (habituellement initialisé avec $w = 1$). Pour $w = 0$, on représente un **vecteur direction** (ou point à l'infini) : la $4^{\text{e}}$ colonne de translation d'une matrice $T$ est alors multipliée par $0$ et reste sans effet.`,
      },
      {
        heading: '4. Intérêt de la normalisation vers [-1, 1]³',
        text: String.raw`La conversion du volume de vue en parallélépipède puis sa normalisation vers le cube canonique $[-1, 1]^3$ offrent deux avantages majeurs : (a) **l'indépendance vis-à-vis du périphérique d'affichage**, le cœur du pipeline géométrique ne dépendant pas de la taille ni de la résolution de l'écran ; (b) la **simplification extrême du *clipping* 3D**, dont les 6 plans deviennent les 6 inégalités élémentaires $-1 \le x, y, z \le 1$.`,
      },
    ],
    keyTakeaway: String.raw`Retenez l'ordre exact **Modélisation $\to$ Visualisation $\to$ Projection $\to$ Poste de travail** et la lecture **droite $\to$ gauche** de $A_3 = P V M A_0$.`,
    slideRef: 'Diapositives 3–4, 11, 56–58',
  },

  // ===========================================================================
  // EXERCICE 2 : NON-COMMUTATIVITÉ ROTATION / TRANSLATION (EXEMPLE 1)
  // ===========================================================================
  {
    id: 'ex-ch2-02',
    chapterId: 'ch2',
    number: 2,
    title: 'Non-commutativité Rotation / Translation (Extension de l’Exemple 1)',
    category: 'Calcul & Démonstration',
    difficulty: 'facile',
    estimatedMinutes: 15,
    prompt: String.raw`Soit un carré 2D de côté $2$ dont les sommets sont $O(0, 0)$, $A(2, 0)$, $B(2, 2)$ et $C(0, 2)$. On considère la rotation anti-horaire $R(90^\circ)$ autour de l'origine et la translation horizontale $T(3, 0)$.`,
    subQuestions: [
      String.raw`Écrivez les matrices homogènes $3 \times 3$ élémentaires $R(90^\circ)$ et $T(3, 0)$, puis calculez explicitement les deux matrices composées $M_1 = T(3, 0) \cdot R(90^\circ)$ (rotation puis translation) et $M_2 = R(90^\circ) \cdot T(3, 0)$ (translation puis rotation).`,
      String.raw`Calculez les coordonnées finales des 4 sommets du carré dans chacun des deux ordres.`,
      String.raw`Comparez les orientations et les positions des centres des deux carrés obtenus, puis concluez sur la commutativité.`,
    ],
    givenLatex: String.raw`O(0, 0), \quad A(2, 0), \quad B(2, 2), \quad C(0, 2), \qquad \theta = 90^\circ, \quad t_x = 3, \quad t_y = 0`,
    hint: String.raw`Utilisez $\cos 90^\circ = 0$ et $\sin 90^\circ = 1$. Pour calculer rapidement les images des 4 sommets, vous pouvez regrouper leurs vecteurs colonnes homogènes dans une matrice $3 \times 4$ et la pré-multiplier par $M_1$, puis par $M_2$.`,
    solution: [
      {
        heading: '1. Matrices élémentaires et produits M₁ et M₂',
        text: String.raw`Avec $\cos 90^\circ = 0$ et $\sin 90^\circ = 1$, les matrices $3 \times 3$ élémentaires et leurs deux produits sont :`,
        latex: String.raw`R(90^\circ) = \begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}, \quad T(3, 0) = \begin{bmatrix} 1 & 0 & 3 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix} \implies M_1 = T \cdot R = \begin{bmatrix} 0 & -1 & 3 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix}, \quad M_2 = R \cdot T = \begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 3 \\ 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '2. Images des 4 sommets par M₁ = T · R (Rotation puis Translation)',
        text: String.raw`On applique $M_1$ à la matrice des 4 sommets (colonnes $O, A, B, C$) :`,
        latex: String.raw`\begin{bmatrix} 0 & -1 & 3 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 0 & 2 & 2 & 0 \\ 0 & 0 & 2 & 2 \\ 1 & 1 & 1 & 1 \end{bmatrix} = \begin{bmatrix} 3 & 3 & 1 & 1 \\ 0 & 2 & 2 & 0 \\ 1 & 1 & 1 & 1 \end{bmatrix}`,
      },
      {
        heading: '3. Images des 4 sommets par M₂ = R · T (Translation puis Rotation)',
        text: String.raw`Les sommets dans l'ordre 1 sont donc $O_1(3, 0)$, $A_1(3, 2)$, $B_1(1, 2)$, $C_1(1, 0)$ (centre $G_1 = (2, 1)$). Dans l'ordre 2, on obtient :`,
        latex: String.raw`\begin{bmatrix} 0 & -1 & 0 \\ 1 & 0 & 3 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 0 & 2 & 2 & 0 \\ 0 & 0 & 2 & 2 \\ 1 & 1 & 1 & 1 \end{bmatrix} = \begin{bmatrix} 0 & 0 & -2 & -2 \\ 3 & 5 & 5 & 3 \\ 1 & 1 & 1 & 1 \end{bmatrix}`,
      },
      {
        heading: '4. Interprétation géométrique et conclusion',
        text: String.raw`Les sommets dans l'ordre 2 sont $O_2(0, 3)$, $A_2(0, 5)$, $B_2(-2, 5)$, $C_2(-2, 3)$ (centre $G_2 = (-1, 4)$). Les deux carrés finaux ont **exactement la même orientation** (tous deux tournés de $90^\circ$, même bloc supérieur gauche $2 \times 2$), mais occupent des **positions très différentes** ($G_1(2, 1) \neq G_2(-1, 4)$) : dans le second cas, la translation a déplacé le sommet $O$ en $(3, 0)$, puis la rotation autour de l'origine l'a fait pivoter jusqu'en $(0, 3)$. La multiplication matricielle est donc **non commutative** ($T \cdot R \neq R \cdot T$).`,
      },
    ],
    keyTakeaway: String.raw`Pour éviter toute erreur d'ordre, rappelez-vous toujours que la matrice la plus **à droite** est celle qui s'applique en **premier** au vecteur colonne.`,
    slideRef: 'Diapositives 7, 16–17',
  },

  // ===========================================================================
  // EXERCICE 3 : ROTATION 3D & ÉCHELLE AUTOUR D'UN POINT FIXE (EXEMPLE 2)
  // ===========================================================================
  {
    id: 'ex-ch2-03',
    chapterId: 'ch2',
    number: 3,
    title: 'Mise à l’échelle et rotation 3D autour d’un point fixe (Extension de l’Exemple 2)',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 20,
    prompt: String.raw`On souhaite appliquer à un objet 3D une mise à l'échelle non uniforme de facteurs $(s_x = 2,\; s_y = 0{,}5,\; s_z = 1)$, suivie d'une rotation de $\theta = 90^\circ$ autour d'un axe parallèle à l'axe $Z$, de manière à laisser le sommet $P_f(4, 2, 0)$ strictement **fixe**.`,
    subQuestions: [
      String.raw`Écrivez la matrice globale $M$ ($4 \times 4$) sous la forme d'un produit ordonné de quatre matrices élémentaires.`,
      String.raw`Calculez explicitement la matrice $4 \times 4$ résultante $M$.`,
      String.raw`Vérifiez algébriquement que $M \cdot P_f = P_f$, puis calculez les coordonnées finales du point $Q(5, 4, 3)$.`,
    ],
    givenLatex: String.raw`P_f = (4, 2, 0), \qquad S(2,\; 0{,}5,\; 1), \qquad R_z(90^\circ), \qquad Q = (5, 4, 3)`,
    hint: String.raw`Ramenez d'abord $P_f$ à l'origine par $T(-4, -2, 0)$, appliquez $S$ puis $R_z(90^\circ)$ (dans cet ordre, donc $R_z$ à gauche de $S$), et terminez par $T(4, 2, 0)$ le plus à gauche.`,
    solution: [
      {
        heading: '1. Décomposition en produit de matrices élémentaires',
        text: String.raw`En vecteurs colonnes (droite $\to$ gauche), on amène le point fixe à l'origine, on applique l'échelle, puis la rotation autour de $Z$, et on ramène l'objet en $P_f$ :`,
        latex: String.raw`M = T(4, 2, 0) \cdot R_z(90^\circ) \cdot S(2,\; 0{,}5,\; 1) \cdot T(-4, -2, 0)`,
      },
      {
        heading: '2. Calcul explicite étape par étape de la matrice 4 × 4',
        text: String.raw`Calculons de droite à gauche (avec $\cos 90^\circ = 0$ et $\sin 90^\circ = 1$) :`,
        latex: String.raw`S \cdot T(-4, -2, 0) = \begin{bmatrix} 2 & 0 & 0 & 0 \\ 0 & 0{,}5 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & 0 & -4 \\ 0 & 1 & 0 & -2 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 2 & 0 & 0 & -8 \\ 0 & 0{,}5 & 0 & -1 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '3. Pré-multiplication par Rz(90°) puis par T(4, 2, 0)',
        text: String.raw`Poursuivons le produit jusqu'à la matrice finale $M$ :`,
        latex: String.raw`R_z(90^\circ) \cdot S \cdot T(-4, -2, 0) = \begin{bmatrix} 0 & -1 & 0 & 0 \\ 1 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 2 & 0 & 0 & -8 \\ 0 & 0{,}5 & 0 & -1 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 0 & -0{,}5 & 0 & 1 \\ 2 & 0 & 0 & -8 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '4. Matrice composée finale M',
        text: String.raw`En pré-multipliant enfin par $T(4, 2, 0)$, on ajoute $(4, 2, 0)$ à la $4^{\text{e}}$ colonne :`,
        latex: String.raw`M = \begin{bmatrix} 1 & 0 & 0 & 4 \\ 0 & 1 & 0 & 2 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 0 & -0{,}5 & 0 & 1 \\ 2 & 0 & 0 & -8 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 0 & -0{,}5 & 0 & 5 \\ 2 & 0 & 0 & -6 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '5. Vérification sur Pf(4, 2, 0) et calcul de l’image de Q(5, 4, 3)',
        text: String.raw`Pour le pivot $P_f$ et pour le point $Q$, on trouve respectivement :`,
        latex: String.raw`M \begin{bmatrix} 4 \\ 2 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} -0{,}5(2) + 5 \\ 2(4) - 6 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 4 \\ 2 \\ 0 \\ 1 \end{bmatrix} = P_f, \qquad M \begin{bmatrix} 5 \\ 4 \\ 3 \\ 1 \end{bmatrix} = \begin{bmatrix} -0{,}5(4) + 5 \\ 2(5) - 6 \\ 3 \\ 1 \end{bmatrix} = \begin{bmatrix} 3 \\ 4 \\ 3 \\ 1 \end{bmatrix}`,
      },
    ],
    keyTakeaway: String.raw`On peut toujours contrôler mentalement le résultat sur $Q$ : $(5, 4, 3) \xrightarrow{-P_f} (1, 2, 3) \xrightarrow{S} (2, 1, 3) \xrightarrow{R_z(90^\circ)} (-1, 2, 3) \xrightarrow{+P_f} (3, 4, 3)$. La cohérence des deux méthodes garantit zéro erreur de calcul !`,
    slideRef: 'Diapositives 8–10, 14, 18',
  },

  // ===========================================================================
  // EXERCICE 4 : CONSTRUCTION DE LA MATRICE DE VISUALISATION (CAMÉRA)
  // ===========================================================================
  {
    id: 'ex-ch2-04',
    chapterId: 'ch2',
    number: 4,
    title: 'Construction complète du repère caméra (u, v, n) et de la matrice de vue V',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 25,
    prompt: String.raw`Dans le repère du monde réel (main droite), une caméra est positionnée en $P_0 = (0, 2, 5)$ et vise le point de référence $P = (0, 2, 0)$ avec un vecteur *view-up* incliné $\vec{V}_{\text{up}} = (1, 1, 0)$.`,
    subQuestions: [
      String.raw`Calculez le vecteur normal $\vec{N} = P_0 - P$ puis le vecteur unitaire $\vec{n}$ (axe $Z'$ du repère caméra).`,
      String.raw`Calculez $\vec{u} = \frac{\vec{V}_{\text{up}} \times \vec{n}}{\|\vec{V}_{\text{up}} \times \vec{n}\|}$ (axe $X'$) et $\vec{v} = \vec{n} \times \vec{u}$ (axe $Y'$). Vérifiez que $\vec{v}$ coïncide bien avec la projection orthogonale normalisée de $\vec{V}_{\text{up}}$ sur le plan perpendiculaire à $\vec{n}$.`,
      String.raw`Construisez la matrice de visualisation $V = R \cdot T$ ($4 \times 4$) sous forme factorisée puis développée.`,
      String.raw`Calculez les coordonnées de visualisation des points $P_0(0, 2, 5)$, $P(0, 2, 0)$ et $Q(2, 4, 1)$, puis interprétez le résultat.`,
    ],
    givenLatex: String.raw`P_0 = (0, 2, 5), \qquad P = (0, 2, 0), \qquad \vec{V}_{\text{up}} = (1, 1, 0), \qquad Q = (2, 4, 1)`,
    hint: String.raw`N'oubliez pas que dans $V = R \cdot T$, les vecteurs unitaires $\vec{u}, \vec{v}, \vec{n}$ sont placés en **lignes** dans $R$ et que $T$ correspond à $T(-x_0, -y_0, -z_0)$.`,
    solution: [
      {
        heading: '1. Vecteur normal N et axe Z’ (n)',
        text: String.raw`Le vecteur normal pointe du point de référence $P$ vers l'origine de la caméra $P_0$ (diapositive 26) :`,
        latex: String.raw`\vec{N} = P_0 - P = (0, 2, 5) - (0, 2, 0) = (0, 0, 5) \implies \|\vec{N}\| = 5 \implies \vec{n} = (0, 0, 1)`,
      },
      {
        heading: '2. Axes X’ (u) et Y’ (v) de la base orthonormée directe',
        text: String.raw`On calcule le produit vectoriel $\vec{V}_{\text{up}} \times \vec{n}$, on le normalise pour obtenir $\vec{u}$, puis on déduit $\vec{v} = \vec{n} \times \vec{u}$ :`,
        latex: String.raw`\vec{V}_{\text{up}} \times \vec{n} = \begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix} \times \begin{bmatrix} 0 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 1 \\ -1 \\ 0 \end{bmatrix} \implies \vec{u} = \frac{\sqrt{2}}{2} \begin{bmatrix} 1 \\ -1 \\ 0 \end{bmatrix}, \qquad \vec{v} = \vec{n} \times \vec{u} = \frac{\sqrt{2}}{2} \begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix}`,
      },
      {
        heading: '3. Vérification de la projection de view-up et de l’orthonormalité',
        text: String.raw`Comme $\vec{V}_{\text{up}} \cdot \vec{n} = 0$, $\vec{V}_{\text{up}}$ appartient déjà au plan perpendiculaire à $\vec{n}$ ; sa projection orthogonale normalisée vaut $\vec{V}_{\text{up}} / \|\vec{V}_{\text{up}}\| = \frac{\sqrt{2}}{2}(1, 1, 0) = \vec{v}$. Géométriquement, la caméra regarde droit vers $-z$, mais son axe vertical est penché de $45^\circ$ (roulis de $-45^\circ$). De plus $\vec{u} \cdot \vec{v} = 0$ et $\vec{u} \times \vec{v} = \vec{n}$ : la base est orthonormée directe.`,
      },
      {
        heading: '4. Matrice de visualisation V = R · T',
        text: String.raw`On place $\vec{u}, \vec{v}, \vec{n}$ en lignes dans $R$ et $T(-0, -2, -5)$ à droite. Les produits scalaires valent $\vec{u}\cdot P_0 = -\sqrt{2}$, $\vec{v}\cdot P_0 = +\sqrt{2}$ et $\vec{n}\cdot P_0 = 5$ :`,
        latex: String.raw`V = \begin{bmatrix} \frac{\sqrt{2}}{2} & -\frac{\sqrt{2}}{2} & 0 & 0 \\ \frac{\sqrt{2}}{2} & \frac{\sqrt{2}}{2} & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & -2 \\ 0 & 0 & 1 & -5 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} \frac{\sqrt{2}}{2} & -\frac{\sqrt{2}}{2} & 0 & \sqrt{2} \\ \frac{\sqrt{2}}{2} & \frac{\sqrt{2}}{2} & 0 & -\sqrt{2} \\ 0 & 0 & 1 & -5 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '5. Coordonnées de visualisation de P₀, P et Q',
        text: String.raw`En multipliant $V$ par chaque point homogène :`,
        latex: String.raw`V P_0 = \begin{bmatrix} 0 \\ 0 \\ 0 \\ 1 \end{bmatrix}, \qquad V P = \begin{bmatrix} -\sqrt{2} + \sqrt{2} \\ \sqrt{2} - \sqrt{2} \\ -5 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ -5 \\ 1 \end{bmatrix}, \qquad V Q = \begin{bmatrix} \sqrt{2} - 2\sqrt{2} + \sqrt{2} \\ \sqrt{2} + 2\sqrt{2} - \sqrt{2} \\ 1 - 5 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 2\sqrt{2} \\ -4 \\ 1 \end{bmatrix}`,
      },
    ],
    keyTakeaway: String.raw`Vérification systématique : la caméra $P_0$ tombe toujours en $(0, 0, 0)$ et le point visé $P$ tombe sur l'axe optique négatif en $(0, 0, -\|P_0 - P\|) = (0, 0, -5)$. Ici, $Q$ apparaît exactement centré horizontalement ($x' = 0$), en hauteur ($y' = 2\sqrt{2} \approx 2{,}83$) et $4$ unités devant la caméra ($z' = -4$).`,
    slideRef: 'Diapositives 24–29',
  },

  // ===========================================================================
  // EXERCICE 5 : PROJECTIONS PARALLÈLES OBLIQUES (CAVALIÈRE VS CABINET)
  // ===========================================================================
  {
    id: 'ex-ch2-05',
    chapterId: 'ch2',
    number: 5,
    title: 'Projections parallèles obliques : Cavalière vs Cabinet et lien avec le shear 3D',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère le cube unité $[0, 1]^3$ dans le repère de visualisation, projeté sur le plan de visualisation $z = 0$ par une projection parallèle oblique d'angle d'orientation $\theta = 30^\circ$.`,
    subQuestions: [
      String.raw`Écrivez la matrice $4 \times 4$ de projection oblique $M_{\text{oblique}}$ dans les deux cas classiques : **(a)** projection **cavalière** ($\alpha = 45^\circ$) et **(b)** projection **cabinet** ($\tan\alpha = 2$).`,
      String.raw`Calculez les coordonnées projetées $(x_p, y_p)$ des 8 sommets du cube unité dans chacun des deux cas.`,
      String.raw`Démontrez matriciellement que $M_{\text{oblique}}$ est exactement la composition d'un **cisaillement 3D** ($M_{\text{shear}, Z}$) et d'une **projection orthogonale** ($M_{\text{ortho}}$).`,
    ],
    givenLatex: String.raw`\theta = 30^\circ \implies \cos 30^\circ = \frac{\sqrt{3}}{2} \approx 0{,}866, \quad \sin 30^\circ = \frac{1}{2} = 0{,}5`,
    hint: String.raw`Calculez d'abord $L_1 = 1/\tan\alpha$ dans chaque cas. Remarquez que les 4 sommets de la face avant ($z = 0$) sont invariants et que les 4 sommets de la face arrière ($z = 1$) subissent tous le même décalage $(L_1\cos\theta,\; L_1\sin\theta)$.`,
    solution: [
      {
        heading: '1. Matrices M_oblique pour Cavalière et Cabinet',
        text: String.raw`En projection cavalière, $\alpha = 45^\circ \implies L_1 = 1/\tan 45^\circ = 1$. En projection cabinet, $\tan\alpha = 2 \implies L_1 = 1/2$. On obtient :`,
        latex: String.raw`M_{\text{cavalière}} = \begin{bmatrix} 1 & 0 & \frac{\sqrt{3}}{2} & 0 \\ 0 & 1 & \frac{1}{2} & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \qquad M_{\text{cabinet}} = \begin{bmatrix} 1 & 0 & \frac{\sqrt{3}}{4} & 0 \\ 0 & 1 & \frac{1}{4} & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '2. Coordonnées projetées des 8 sommets du cube',
        text: String.raw`Les 4 sommets situés dans le plan $z = 0$ — $(0,0,0), (1,0,0), (1,1,0), (0,1,0)$ — se projettent sur eux-mêmes : $(0,0), (1,0), (1,1), (0,1)$ dans les deux cas. Les 4 sommets de la face $z = 1$ sont translatés du vecteur $(\Delta x, \Delta y) = (L_1\cos 30^\circ,\; L_1\sin 30^\circ)$ :`,
        latex: String.raw`\begin{aligned}
\text{Cavalière } (\Delta = (0{,}866;\; 0{,}5)) &: (0{,}866;\; 0{,}5),\; (1{,}866;\; 0{,}5),\; (1{,}866;\; 1{,}5),\; (0{,}866;\; 1{,}5) \\
\text{Cabinet } (\Delta = (0{,}433;\; 0{,}25)) &: (0{,}433;\; 0{,}25),\; (1{,}433;\; 0{,}25),\; (1{,}433;\; 1{,}25),\; (0{,}433;\; 1{,}25)
\end{aligned}`,
      },
      {
        heading: '3. Factorisation en cisaillement 3D + projection orthogonale',
        text: String.raw`En posant $a = L_1\cos\theta$ et $b = L_1\sin\theta$, le produit de la matrice de projection orthogonale (diapo 38) par le cisaillement 3D selon $Z$ (diapo 21) redonne exactement $M_{\text{oblique}}$ :`,
        latex: String.raw`M_{\text{ortho}} \cdot M_{\text{shear}, Z} = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & a & 0 \\ 0 & 1 & b & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} 1 & 0 & a & 0 \\ 0 & 1 & b & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} = M_{\text{oblique}}`,
      },
    ],
    keyTakeaway: String.raw`La longueur projetée d'une arête unité perpendiculaire au plan de visualisation vaut $\sqrt{\Delta x^2 + \Delta y^2} = L_1$ : exactement $1$ en **cavalière** et $0{,}5$ en **cabinet** (visuellement plus équilibré).`,
    slideRef: 'Diapositives 21, 38–40',
  },

  // ===========================================================================
  // EXERCICE 6 : PROJECTION PERSPECTIVE OBLIQUE (M_SHEAR & M_TRANSLATE)
  // ===========================================================================
  {
    id: 'ex-ch2-06',
    chapterId: 'ch2',
    number: 6,
    title: 'Redressement d’un frustum perspectif oblique par Mshear et Mtranslate',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 20,
    prompt: String.raw`Dans le repère de visualisation, la fenêtre de projection située sur le plan $z_p = 0$ est délimitée par $xw_{\min} = -2$, $xw_{\max} = 6$, $yw_{\min} = 0$ et $yw_{\max} = 4$. Le point de référence de projection (centre de projection) se trouve en $PRP = (4, 6, 8)$.`,
    subQuestions: [
      String.raw`Calculez le centre de la fenêtre $(xw_{\text{centre}}, yw_{\text{centre}})$ ainsi que les facteurs de glissement $a$ et $b$ (diapositive 43).`,
      String.raw`Écrivez les matrices exactes $M_{\text{shear}}$ et $M_{\text{translate}}$ ($4 \times 4$) et expliquez pourquoi leur coefficient $(3, 3)$ doit impérativement valoir $1$ (contrairement au $0$ imprimé sur les diapositives 43–44).`,
      String.raw`Calculez le produit $M_{\text{align}} = M_{\text{translate}} \cdot M_{\text{shear}}$, puis vérifiez par le calcul matriciel qu'il envoie le centre de la fenêtre sur $(0, 0, 0)$ et le $PRP$ sur $(0, 0, 8)$ (l'axe central du *frustum* coïncide alors avec l'axe $Z$).`,
    ],
    givenLatex: String.raw`xw \in [-2, 6], \quad yw \in [0, 4], \quad z_p = 0, \qquad PRP = (4, 6, 8)`,
    hint: String.raw`Utilisez les formules de la diapositive 43 : $a = \frac{-x_{prp} + xw_{\text{centre}}}{z_{prp}}$ et $b = \frac{-y_{prp} + yw_{\text{centre}}}{z_{prp}}$. Appliquez ensuite $M_{\text{shear}}$ d'abord (à droite), puis $M_{\text{translate}}$ (à gauche).`,
    solution: [
      {
        heading: '1. Centre de la fenêtre et paramètres de glissement a et b',
        text: String.raw`Le centre de la fenêtre et les coefficients de cisaillement valent :`,
        latex: String.raw`xw_c = \frac{-2 + 6}{2} = 2, \quad yw_c = \frac{0 + 4}{2} = 2 \implies a = \frac{-4 + 2}{8} = -0{,}25, \quad b = \frac{-6 + 2}{8} = -0{,}5`,
      },
      {
        heading: '2. Matrices exactes M_shear et M_translate (avec (3, 3) = 1)',
        text: String.raw`Dans la chaîne complète $M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$, la coordonnée $z$ **doit être conservée** jusqu'à $M_{\text{scale}}$ : si $(3, 3)$ valait $0$, tous les points — y compris le $PRP$ — verraient leur cote écrasée à $z' = 0$, détruisant le raccourcissement perspectif en $1/(z_{prp} - z)$. Les matrices exactes sont donc :`,
        latex: String.raw`M_{\text{shear}} = \begin{bmatrix} 1 & 0 & -0{,}25 & 0 \\ 0 & 1 & -0{,}5 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \qquad M_{\text{translate}} = \begin{bmatrix} 1 & 0 & 0 & -2 \\ 0 & 1 & 0 & -2 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '3. Produit composé M_align = M_translate · M_shear',
        text: String.raw`En multipliant de droite à gauche (le glissement agit avant la translation) :`,
        latex: String.raw`M_{\text{align}} = M_{\text{translate}} \cdot M_{\text{shear}} = \begin{bmatrix} 1 & 0 & -0{,}25 & -2 \\ 0 & 1 & -0{,}5 & -2 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '4. Vérification algébrique sur le centre de fenêtre et le PRP',
        text: String.raw`Appliquons $M_{\text{align}}$ au centre $C(2, 2, 0)$ et au point de référence $PRP(4, 6, 8)$ :`,
        latex: String.raw`M_{\text{align}} \begin{bmatrix} 2 \\ 2 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 2 - 0 - 2 \\ 2 - 0 - 2 \\ 0 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 0 \\ 1 \end{bmatrix}, \qquad M_{\text{align}} \begin{bmatrix} 4 \\ 6 \\ 8 \\ 1 \end{bmatrix} = \begin{bmatrix} 4 - 0{,}25(8) - 2 \\ 6 - 0{,}5(8) - 2 \\ 8 \\ 1 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 8 \\ 1 \end{bmatrix}`,
      },
    ],
    keyTakeaway: String.raw`Après $M_{\text{translate}} \cdot M_{\text{shear}}$, la fenêtre est centrée sur $(0, 0, 0)$ (soit $[-4, 4] \times [-2, 2]$) et le $PRP$ est aligné sur l'axe $Z$ en $(0, 0, 8)$ : le *frustum* est parfaitement symétrique et prêt pour $M_{\text{scale}}$.`,
    slideRef: 'Diapositives 41–44, 48',
  },

  // ===========================================================================
  // EXERCICE 7 : DÉMONSTRATION PERSPECTIVE ALIGNÉE & POINT DE FUITE
  // ===========================================================================
  {
    id: 'ex-ch2-07',
    chapterId: 'ch2',
    number: 7,
    title: 'Démonstration des équations de projection perspective et point de fuite',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 20,
    prompt: String.raw`Dans une configuration perspective alignée sur l'axe $Z$, le plan de visualisation est situé en $z = z_p$ et le point de référence de projection en $PRP = (0, 0, z_{prp})$.`,
    subQuestions: [
      String.raw`À partir de l'équation paramétrique du rayon reliant $P(x, y, z)$ (pour $u = 0$) à $PRP(0, 0, z_{prp})$ (pour $u = 1$), redémontrez intégralement les expressions de $x_p$ et $y_p$ sur le plan $z = z_p$.`,
      String.raw`Pour le cas numérique $z_p = 0$ et $z_{prp} = 5$, donnez une matrice homogène $4 \times 4$ $M_{\text{persp}}$ qui, suivie de la division homogène par $w'$, produit exactement $(x_p, y_p, 0)$.`,
      String.raw`Considérez deux droites parallèles à l'axe $Z$ dans l'espace 3D : $D_1 : (-2, 1, t)$ et $D_2 : (4, 1, t)$ pour $t \le 0$. Calculez leurs projections $(x_p(t), y_p(t))$ pour $t = -5$, puis leurs limites quand $t \to -\infty$, et interprétez géométriquement le résultat.`,
    ],
    givenLatex: String.raw`P(x, y, z) \longrightarrow PRP(0, 0, z_{prp}), \qquad \text{Plan de vue : } z = z_p`,
    hint: String.raw`Imposez $z'(u) = z_p$ pour isoler $u$, simplifiez $1 - u$ au même dénominateur, puis placez le dénominateur normalisé dans la $4^{\text{e}}$ ligne de la matrice homogène.`,
    solution: [
      {
        heading: '1. Démonstration paramétrique des équations perspectives',
        text: String.raw`Un point courant $(x', y', z')$ du rayon reliant $P(x, y, z)$ à $(0, 0, z_{prp})$ s'écrit pour $u \in [0, 1]$ : $x' = x(1 - u)$, $y' = y(1 - u)$, $z' = z - (z - z_{prp})u$. À l'intersection avec le plan $z' = z_p$ :`,
        latex: String.raw`z - (z - z_{prp})u = z_p \implies u = \frac{z_p - z}{z_{prp} - z} \implies 1 - u = \frac{(z_{prp} - z) - (z_p - z)}{z_{prp} - z} = \frac{z_{prp} - z_p}{z_{prp} - z}`,
      },
      {
        heading: '2. Coordonnées projetées xp et yp',
        text: String.raw`En remplaçant $(1 - u)$ dans $x'$ et $y'$, on retrouve exactement les équations de la diapositive 47 :`,
        latex: String.raw`x_p = x \left(\frac{z_{prp} - z_p}{z_{prp} - z}\right), \qquad y_p = y \left(\frac{z_{prp} - z_p}{z_{prp} - z}\right)`,
      },
      {
        heading: '3. Matrice homogène 4 × 4 pour zp = 0 et zprp = 5',
        text: String.raw`On souhaite obtenir $x_p = \frac{x}{(5 - z)/5} = \frac{x}{1 - z/5}$ et $y_p = \frac{y}{1 - z/5}$. On place donc $w' = 1 - z/5$ via la $4^{\text{e}}$ ligne :`,
        latex: String.raw`M_{\text{persp}} = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & -\frac{1}{5} & 1 \end{bmatrix} \implies M_{\text{persp}} \begin{bmatrix} x \\ y \\ z \\ 1 \end{bmatrix} = \begin{bmatrix} x \\ y \\ 0 \\ 1 - \frac{z}{5} \end{bmatrix} \xrightarrow{\div w'} \begin{bmatrix} x \frac{5}{5 - z} \\ y \frac{5}{5 - z} \\ 0 \end{bmatrix}`,
      },
      {
        heading: '4. Étude des droites parallèles D₁ et D₂ : apparition du point de fuite',
        text: String.raw`Pour $z = t = -5$, le facteur vaut $\frac{5}{5 - (-5)} = 0{,}5$, donc $D_1(-5) \mapsto (-1;\; 0{,}5)$ et $D_2(-5) \mapsto (2;\; 0{,}5)$. Lorsque $t \to -\infty$, $\frac{5}{5 - t} \to 0$ pour les deux droites :`,
        latex: String.raw`\lim_{t \to -\infty} \left(x \frac{5}{5 - t},\; y \frac{5}{5 - t}\right) = (0, 0) \quad \text{pour } D_1 \text{ et } D_2`,
      },
    ],
    keyTakeaway: String.raw`En projection perspective, des droites 3D parallèles qui ne sont pas parallèles au plan de visualisation convergent toutes vers un **point de fuite** unique (ici l'origine $(0, 0)$ pour toute droite parallèle à l'axe $Z$).`,
    slideRef: 'Diapositives 45–47',
  },

  // ===========================================================================
  // EXERCICE 8 : CLIPPING 3D PAR DEMI-ESPACES & INTERSECTIONS
  // ===========================================================================
  {
    id: 'ex-ch2-08',
    chapterId: 'ch2',
    number: 8,
    title: 'Clipping 3D par demi-espaces et calcul d’intersections dans [-1, 1]³',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 20,
    prompt: String.raw`On considère le volume de visualisation normalisé $[-1, 1]^3$ délimité par les 6 plans : $x - 1 = 0$, $-x - 1 = 0$, $y - 1 = 0$, $-y - 1 = 0$, $z - 1 = 0$, $-z - 1 = 0$. On rappelle la convention du cours : $f(x, y, z) = Ax + By + Cz + D < 0$ à l'intérieur et $> 0$ à l'extérieur.`,
    subQuestions: [
      String.raw`Vérifiez pour chacun des 6 plans que la normale $(A, B, C)$ pointe bien vers l'extérieur du cube $[-1, 1]^3$ (testez par exemple l'origine $(0, 0, 0)$).`,
      String.raw`Classez chacun des trois segments $S_1 = [A, B]$, $S_2 = [C, D]$ et $S_3 = [E, F]$ du tableau ci-dessous selon les trois cas du cours : **acceptation triviale**, **rejet trivial** ou **découpage requis**.`,
      String.raw`Pour le segment nécessitant un découpage, calculez exactement le paramètre $t$ et le point d'intersection $I$, puis donnez le segment clippé final.`,
    ],
    dataTable: {
      caption: String.raw`Segments 3D à tester contre le volume normalisé $[-1, 1]^3$.`,
      headers: ['Segment', 'Extrémité 1', 'Extrémité 2'],
      rows: [
        ['$S_1$', String.raw`$A(0{,}2,\; -0{,}5,\; 0{,}1)$`, String.raw`$B(-0{,}8,\; 0{,}4,\; -0{,}9)$`],
        ['$S_2$', String.raw`$C(1{,}5,\; 0,\; 0)$`, String.raw`$D(2{,}0,\; 3{,}0,\; -0{,}5)$`],
        ['$S_3$', String.raw`$E(0,\; 0,\; 0)$`, String.raw`$F(2,\; 1,\; 0)$`],
      ],
    },
    hint: String.raw`Pour le rejet trivial, vérifiez si **les deux extrémités** donnent $f > 0$ pour un **même** plan. Pour l'intersection de $S_3$, résolvez $f(P(t)) = 0$ sur le plan franchi.`,
    solution: [
      {
        heading: '1. Vérification des normales sortantes',
        text: String.raw`Les normales respectives sont $(+1, 0, 0)$ sur $x = 1$, $(-1, 0, 0)$ sur $x = -1$, $(0, +1, 0)$ sur $y = 1$, $(0, -1, 0)$ sur $y = -1$, $(0, 0, +1)$ sur $z = 1$ et $(0, 0, -1)$ sur $z = -1$ : toutes pointent vers l'extérieur du cube. De plus, au centre $(0, 0, 0)$, toutes les fonctions valent $f(0, 0, 0) = -1 < 0$ (strictement à l'intérieur).`,
      },
      {
        heading: '2. Classification des trois segments',
        text: String.raw`• **Segment $S_1 = [A, B]$** : toutes les coordonnées de $A(0{,}2, -0{,}5, 0{,}1)$ et $B(-0{,}8, 0{,}4, -0{,}9)$ vérifient strictement $-1 < x, y, z < 1$, donc $f < 0$ pour les 6 plans $\implies$ **Acceptation triviale** (conservé intégralement).
• **Segment $S_2 = [C, D]$** : pour le plan droit $f_{\text{droit}}(x, y, z) = x - 1$, on a $f_{\text{droit}}(C) = 1{,}5 - 1 = +0{,}5 > 0$ et $f_{\text{droit}}(D) = 2{,}0 - 1 = +1{,}0 > 0$. Les deux extrémités étant à l'extérieur d'un **même plan**, on conclut au **Rejet trivial** (éliminé sans calculer aucune intersection).
• **Segment $S_3 = [E, F]$** : $E(0, 0, 0)$ est strictement intérieur ($f = -1 < 0$ pour les 6 plans), tandis que $F(2, 1, 0)$ vérifie $f_{\text{droit}}(F) = 2 - 1 = +1 > 0$ (et $f \le 0$ pour les 5 autres plans : $y - 1 = 0$, les autres strictement négatifs) $\implies$ **Découpage requis** contre le plan $x - 1 = 0$.`,
      },
      {
        heading: '3. Calcul analytique de l’intersection pour S₃',
        text: String.raw`Le segment paramétrique est $P(t) = E + t(F - E) = (2t,\; t,\; 0)$ pour $t \in [0, 1]$. Avec le plan $x - 1 = 0$ ($A = 1, B = 0, C = 0, D = -1$) :`,
        latex: String.raw`t = -\frac{1(0) - 1}{1(2 - 0)} = \frac{1}{2} = 0{,}5 \implies I = (2 \times 0{,}5,\; 0{,}5,\; 0) = (1,\; 0{,}5,\; 0)`,
      },
      {
        heading: '4. Segment clippé final',
        text: String.raw`On vérifie que $I(1,\; 0{,}5,\; 0)$ satisfait bien $-1 \le y, z \le 1$ (aucun autre plan n'est franchi). Le segment conservé après *clipping* 3D est donc **$[E(0, 0, 0),\; I(1,\; 0{,}5,\; 0)]$**.`,
      },
    ],
    keyTakeaway: String.raw`Travailler dans le cube normalisé $[-1, 1]^3$ réduit l'équation générale $Ax + By + Cz + D = 0$ à de simples comparaisons avec $\pm 1$, ce qui rend le *clipping* 3D matériel extrêmement rapide.`,
    slideRef: 'Diapositives 51–56',
  },

  // ===========================================================================
  // EXERCICE 9 : NORMALISATION -> VIEWPORT & COMPARAISON DES PROJECTIONS
  // ===========================================================================
  {
    id: 'ex-ch2-09',
    chapterId: 'ch2',
    number: 9,
    title: 'Chaîne Normalisation → Viewport et synthèse comparative des projections',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 20,
    prompt: String.raw`Après projection orthogonale, le volume de vue parallélépipédique est $[x_{\min}, x_{\max}] = [-4, 12]$, $[y_{\min}, y_{\max}] = [-2, 6]$ et $[z_{\min}, z_{\max}] = [-10, -2]$. On souhaite l'afficher sur un écran $1920 \times 1080$ dans le *viewport* défini par $x_v \in [100, 900]$ et $y_v \in [50, 450]$.`,
    subQuestions: [
      String.raw`Construisez la matrice $4 \times 4$ de normalisation $M_{\text{norm}}$ envoyant ce parallélépipède dans le cube canonique $[-1, 1]^3$.`,
      String.raw`Construisez la matrice $3 \times 3$ (2D homogène) de transformation *viewport* $M_{\text{vp}}$ envoyant $[-1, 1]^2$ vers $[100, 900] \times [50, 450]$ (changement d'échelle puis translation).`,
      String.raw`Calculez les coordonnées normalisées puis les coordonnées écran finales des points $P_1(4, 2, -6)$ et $P_2(0, 4, -2)$, puis vérifiez si le **rapport d'aspect** est préservé.`,
      String.raw`Résumez les différences clés entre projection **orthogonale**, **oblique** et **perspective** quant aux transformations requises pour obtenir le parallélépipède droit avant cette normalisation.`,
    ],
    givenLatex: String.raw`\text{Volume : } [-4, 12] \times [-2, 6] \times [-10, -2] \;\longrightarrow\; [-1, 1]^3 \;\longrightarrow\; \text{Viewport } [100, 900] \times [50, 450]`,
    hint: String.raw`Calculez le centre et les dimensions $(L_x, L_y, L_z)$ du parallélépipède pour $M_{\text{norm}} = S(2/L_x, 2/L_y, 2/L_z) \cdot T(-c_x, -c_y, -c_z)$, puis comparez $L_x / L_y$ avec $W_v / H_v$.`,
    solution: [
      {
        heading: '1. Matrice de normalisation M_norm vers [-1, 1]³',
        text: String.raw`Le parallélépipède a pour dimensions $L_x = 12 - (-4) = 16$, $L_y = 6 - (-2) = 8$, $L_z = -2 - (-10) = 8$, et pour centre $(c_x, c_y, c_z) = (4, 2, -6)$. On translate d'abord le centre à l'origine puis on applique l'échelle $(2/16,\; 2/8,\; 2/8) = (1/8,\; 1/4,\; 1/4)$ :`,
        latex: String.raw`M_{\text{norm}} = S\!\left(\frac{1}{8}, \frac{1}{4}, \frac{1}{4}\right) \cdot T(-4, -2, 6) = \begin{bmatrix} \frac{1}{8} & 0 & 0 & -\frac{1}{2} \\ 0 & \frac{1}{4} & 0 & -\frac{1}{2} \\ 0 & 0 & \frac{1}{4} & \frac{3}{2} \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '2. Matrice 3 × 3 de transformation Viewport',
        text: String.raw`Le *viewport* a pour largeur $W_v = 900 - 100 = 800$, pour hauteur $H_v = 450 - 50 = 400$ et pour centre $(100 + 400,\; 50 + 200) = (500, 250)$. On applique le changement d'échelle $S(400, 200)$ suivi de la translation $T(500, 250)$ :`,
        latex: String.raw`M_{\text{vp}} = T(500, 250) \cdot S(400, 200) = \begin{bmatrix} 400 & 0 & 500 \\ 0 & 200 & 250 \\ 0 & 0 & 1 \end{bmatrix}`,
      },
      {
        heading: '3. Coordonnées finales de P₁ et P₂ et vérification du rapport d’aspect',
        text: String.raw`• **Pour $P_1(4, 2, -6)$** (le centre du volume) : en espace normalisé $M_{\text{norm}} P_1 = (0, 0, 0)$, puis dans le *viewport* $M_{\text{vp}} [0, 0, 1]^T = (500, 250)$ pixels (le centre exact du *viewport*).
• **Pour $P_2(0, 4, -2)$** : en espace normalisé $x_n = 0 - 0{,}5 = -0{,}5$, $y_n = 1 - 0{,}5 = +0{,}5$, $z_n = -0{,}5 + 1{,}5 = +1$, soit $(-0{,}5,\; 0{,}5,\; 1)$ ; dans le *viewport*, $x_s = 400(-0{,}5) + 500 = 300$ et $y_s = 200(0{,}5) + 250 = 350$, soit $(300, 350)$ pixels.
• **Rapport d'aspect** : fenêtre $= L_x / L_y = 16 / 8 = 2$ ; *viewport* $= W_v / H_v = 800 / 400 = 2$. Les deux rapports étant égaux, **aucune distorsion géométrique** n'apparaît !`,
      },
      {
        heading: '4. Synthèse : préparation du volume avant normalisation (Diapositive 55)',
        text: String.raw`Avant de pouvoir appliquer $M_{\text{norm}}$ : (1) en **projection orthogonale**, le volume est déjà un parallélépipède droit (aucune transformation préalable, rayons $\perp$ au plan, vraies grandeurs conservées) ; (2) en **projection oblique**, le volume incliné requiert un **glissement** (*shear* 3D, rayons parallèles inclinés) ; (3) en **projection perspective**, la pyramide tronquée (*frustum*, rayons convergents vers le $PRP$, réalisme visuel avec points de fuite) exige la combinaison complète **glissement + translation + changement d'échelle perspectif** ($M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$).`,
      },
    ],
    keyTakeaway: String.raw`Pour garantir une image sans étirement, il faut toujours maintenir l'égalité $\frac{xw_{\max} - xw_{\min}}{yw_{\max} - yw_{\min}} = \frac{x_{v,\max} - x_{v,\min}}{y_{v,\max} - y_{v,\min}}$.`,
    slideRef: 'Diapositives 32–48, 55–58',
  },
];
