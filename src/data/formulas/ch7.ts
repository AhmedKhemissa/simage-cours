import type { FormulaItem } from '../../types/course';

export const formulasCh7: FormulaItem[] = [
  {
    id: 'f-ch7-01',
    chapterId: 'ch7',
    category: 'Génération fractale',
    title: 'Relation de récurrence d’un objet fractal',
    latex: String.raw`P_{k+1} = F(P_k) = F^{(k+1)}(P_0), \qquad k \ge 0`,
    variables: [
      {
        symbol: String.raw`P_0`,
        meaning: String.raw`Point initial ou ensemble initial de primitives (lignes, courbes, surfaces ou objets solides).`,
      },
      {
        symbol: String.raw`F`,
        meaning: String.raw`Fonction de transformation (déterministe ou aléatoire) appliquée itérativement.`,
      },
      {
        symbol: String.raw`P_k`,
        meaning: String.raw`Approximation de l’objet fractal au niveau de détail $k$ (borné par le nombre d’itérations et la résolution d’écran).`,
      },
    ],
    whenToUse: String.raw`Formule générale définissant toute génération fractale itérative ; à citer dans les questions de cours sur l’opposition **équations euclidiennes vs procédure fractale**.`,
    slideRef: 'Diapositives 4–5',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-02',
    chapterId: 'ch7',
    category: 'Fractales auto-similaires',
    title: 'Flocon de Koch : segments, longueur, périmètre et aire',
    latex: String.raw`N_k = 3 \cdot 4^k, \qquad \ell_k = L_0 \left(\frac{1}{3}\right)^k, \qquad \mathcal{P}_k = 3 L_0 \left(\frac{4}{3}\right)^k \xrightarrow[k\to\infty]{} +\infty, \qquad \mathcal{A}_\infty = \frac{8}{5}\,\mathcal{A}_0`,
    variables: [
      {
        symbol: String.raw`L_0,\; \mathcal{A}_0`,
        meaning: String.raw`Longueur d’un côté et aire du triangle équilatéral initiateur (à $k = 0$).`,
      },
      {
        symbol: String.raw`N_k,\; \ell_k`,
        meaning: String.raw`Nombre total de segments et longueur d’un segment élémentaire à l’itération $k$.`,
      },
      {
        symbol: String.raw`\mathcal{P}_k`,
        meaning: String.raw`Périmètre total à l’itération $k$ (diverge vers $+\infty$ alors que l’aire reste finie).`,
      },
    ],
    whenToUse: String.raw`Pour calculer le nombre de segments ou le périmètre à une itération $k$, et pour déterminer le seuil d’arrêt sous-pixel ($\ell_{k,\text{écran}} = L_{0,\text{px}} / 3^k < 1$).`,
    slideRef: 'Diapositives 5 & 7',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-03',
    chapterId: 'ch7',
    category: 'Dimension fractale',
    title: 'Dimension fractale auto-similaire (facteur d’échelle uniforme)',
    latex: String.raw`N S^D = 1 \iff D = \frac{\ln N}{\ln\!\left(\dfrac{1}{S}\right)} = -\frac{\ln N}{\ln S}`,
    variables: [
      {
        symbol: String.raw`N`,
        meaning: String.raw`Nombre de sous-copies auto-similaires obtenues à chaque subdivision (aussi noté $n$).`,
      },
      {
        symbol: String.raw`S`,
        meaning: String.raw`Facteur d’échelle uniforme ($0 < S < 1$, aussi noté $s$).`,
      },
      {
        symbol: String.raw`D`,
        meaning: String.raw`Dimension fractale (mesure de l’irrégularité et de la variation du détail).`,
      },
    ],
    whenToUse: String.raw`Formule **incontournable à l’examen** pour calculer $D$ dès que toutes les sous-parties d’une fractale auto-similaire ont le même facteur d’échelle $S$.`,
    slideRef: 'Diapositives 18–19',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-04',
    chapterId: 'ch7',
    category: 'Dimension fractale',
    title: 'Dimension fractale à facteurs d’échelle différents (équation de Moran)',
    latex: String.raw`\sum_{k=1}^{n} S_k^D = 1`,
    variables: [
      {
        symbol: String.raw`n`,
        meaning: String.raw`Nombre total de sous-parties auto-similaires dans le générateur.`,
      },
      {
        symbol: String.raw`S_k`,
        meaning: String.raw`Facteur d’échelle propre à la $k$-ième sous-partie ($0 < S_k < 1$).`,
      },
      {
        symbol: String.raw`D`,
        meaning: String.raw`Unique solution réelle strictement positive de l’équation.`,
      },
    ],
    whenToUse: String.raw`À appliquer lorsque les sous-copies ont des facteurs $S_k$ distincts. Résolution algébrique par changement de variable (ex. $X = (1/2)^D$ si $S_k \in \{1/2, 1/4\}$) ou numérique (dichotomie / Newton).`,
    slideRef: 'Diapositive 19',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-05',
    chapterId: 'ch7',
    category: 'Dimension fractale',
    title: 'Dimensions fractales de référence du Chapitre 7',
    latex: String.raw`\begin{aligned}
D_{\text{Koch}} &= \frac{\ln 4}{\ln 3} \approx 1{,}2619, &
D_{\text{Tri. Sierp.}} &= \frac{\ln 3}{\ln 2} \approx 1{,}5850, &
D_{\text{Tapis Sierp.}} &= \frac{\ln 8}{\ln 3} \approx 1{,}8928, \\
D_{\text{Tétra. Sierp.}} &= \frac{\ln 4}{\ln 2} = 2{,}0000, &
D_{\text{Koch 3D}} &= \frac{\ln 6}{\ln 2} \approx 2{,}5850, &
D_{\text{Menger}} &= \frac{\ln 20}{\ln 3} \approx 2{,}7268
\end{aligned}`,
    variables: [
      {
        symbol: String.raw`D_{\text{Tétra. Sierp.}}`,
        meaning: String.raw`Tétraèdre de Sierpiński ($N = 4,\; S = 1/2$) : **ne pas confondre** avec $D_{\text{Koch 3D}}$.`,
      },
      {
        symbol: String.raw`D_{\text{Koch 3D}}`,
        meaning: String.raw`Surface fractale tétraédrique de la diapositive 21 ($N = 6,\; S = 1/2$).`,
      },
    ],
    whenToUse: String.raw`Mémo rapide pour vérifier instantanément vos calculs numériques en QCM et éviter le piège classique Tétraèdre de Sierpiński ($2$) vs Koch 3D ($2{,}585$).`,
    slideRef: 'Diapositives 10–13 & 20–21',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-06',
    chapterId: 'ch7',
    category: 'Fractales auto-affines',
    title: 'Loi d’échelle auto-affine et dimension du mouvement brownien (fBm)',
    latex: String.raw`\operatorname{Var}\!\big(B(t + \Delta t) - B(t)\big) \propto |\Delta t|^{2H}, \qquad D_{1\mathrm{D}} = 2 - H, \qquad D_{2\mathrm{D}} = 3 - H`,
    variables: [
      {
        symbol: String.raw`H`,
        meaning: String.raw`Paramètre de Hurst ($0 < H < 1$, avec $H = \frac{1}{2}$ pour le mouvement brownien standard).`,
      },
      {
        symbol: String.raw`D_{1\mathrm{D}},\; D_{2\mathrm{D}}`,
        meaning: String.raw`Dimension d’un profil de crête 1D ($1{,}5$ si $H=1/2$) et d’une surface de terrain 2D ($2{,}5$ si $H=1/2$).`,
      },
    ],
    whenToUse: String.raw`Pour justifier l’anisotropie des fractales auto-affines (terrains, nuages, eau) et relier la rugosité d’un relief au paramètre $H$.`,
    slideRef: 'Diapositives 22–23',
    isExamEssential: false,
  },
  {
    id: 'f-ch7-07',
    chapterId: 'ch7',
    category: 'Fractales self-squaring',
    title: 'Itération complexe et décomposition réelle (Julia & Mandelbrot)',
    latex: String.raw`z_{k+1} = z_k^2 + c \iff \begin{cases} x_{k+1} = x_k^2 - y_k^2 + c_x \\ y_{k+1} = 2 x_k y_k + c_y \end{cases}`,
    variables: [
      {
        symbol: String.raw`z_k = x_k + i y_k`,
        meaning: String.raw`Itéré complexe à l’étape $k$ (variable $z_0$ pour Julia, $z_0 = 0$ fixé pour Mandelbrot).`,
      },
      {
        symbol: String.raw`c = c_x + i c_y`,
        meaning: String.raw`Paramètre complexe (constante fixée pour Julia, variable du plan pour Mandelbrot).`,
      },
    ],
    whenToUse: String.raw`Indispensable pour calculer les premiers itérés $(x_1, y_1), (x_2, y_2), \dots$ à la main à l’examen et pour coder la boucle *escape-time*.`,
    slideRef: 'Diapositives 24–26',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-08',
    chapterId: 'ch7',
    category: 'Fractales self-squaring',
    title: 'Ensemble de Mandelbrot, critère d’échappement et connexité de Julia',
    latex: String.raw`\mathcal{M} = \left\{ c \in \mathbb{C} \;\middle|\; z_0 = 0,\; (z_k) \text{ bornée} \right\}, \qquad |z_k|^2 = x_k^2 + y_k^2 > 4 \implies \text{divergence}, \qquad c \in \mathcal{M} \iff J_c \text{ connexe}`,
    variables: [
      {
        symbol: String.raw`\mathcal{M}`,
        meaning: String.raw`Ensemble de Mandelbrot dans le plan des paramètres $c$ (contenu dans $|c| \le 2$, coupe l’axe réel sur $[-2,\; 0{,}25]$).`,
      },
      {
        symbol: String.raw`J_c`,
        meaning: String.raw`Ensemble de Julia associé au paramètre $c$ (connexe si $c \in \mathcal{M}$, poussière discontinue sinon).`,
      },
    ],
    whenToUse: String.raw`Pour arrêter la boucle *escape-time* sans racine carrée ($x_k^2 + y_k^2 > 4$) et prédire immédiatement la topologie d’un ensemble de Julia à partir de la position de $c$ par rapport à $\mathcal{M}$.`,
    slideRef: 'Diapositives 25–29',
    isExamEssential: true,
  },
  {
    id: 'f-ch7-09',
    chapterId: 'ch7',
    category: 'Systèmes de particules',
    title: 'Intégration cinématique d’une particule au pas Δt',
    latex: String.raw`\vec{a}_i(t) = \frac{\vec{F}_i(t)}{m_i}, \qquad \vec{v}_i(t + \Delta t) = \vec{v}_i(t) + \vec{a}_i(t)\,\Delta t + \vec{\eta}_i, \qquad \vec{p}_i(t + \Delta t) = \vec{p}_i(t) + \vec{v}_i(t + \Delta t)\,\Delta t`,
    variables: [
      {
        symbol: String.raw`\vec{F}_i / m_i`,
        meaning: String.raw`Accélération due aux forces appliquées (gravité $\vec{g}$, vent, traînée aérodynamique).`,
      },
      {
        symbol: String.raw`\vec{\eta}_i`,
        meaning: String.raw`Terme aléatoire optionnel simulant turbulences, dispersion ou éclaboussement.`,
      },
      {
        symbol: String.raw`\vec{p}_i,\; \vec{v}_i`,
        meaning: String.raw`Position et vitesse de la $i$-ième particule (le segment $[\vec{p}_i(t), \vec{p}_i(t+\Delta t)]$ est coloré pour matérialiser son chemin).`,
      },
    ],
    whenToUse: String.raw`Pour écrire la boucle de simulation temporelle d’un système de particules (fontaine, fumée, explosion, feu d’artifice) et gérer le cycle de vie et la coloration des trajectoires.`,
    slideRef: 'Diapositives 33–34',
    isExamEssential: false,
  },
];
