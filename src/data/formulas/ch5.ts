import type { FormulaItem } from '../../types/course';

export const formulasCh5: FormulaItem[] = [
  {
    id: 'f-ch5-01',
    chapterId: 'ch5',
    category: 'Détection des faces arrière',
    title: 'Critère général de Back-Face Detection (espace-objet)',
    latex: String.raw`\vec{V} \cdot \vec{N} > 0 \;\Longrightarrow\; \text{face arrière (cachée, rejetée)}`,
    variables: [
      { symbol: String.raw`\vec{N} = (A, B, C)`, meaning: 'Vecteur normal sortant de la face polygonale.' },
      { symbol: String.raw`\vec{V}`, meaning: 'Vecteur de direction d’observation dirigé **de l’observateur vers la scène**.' },
    ],
    whenToUse: String.raw`Dans un repère quelconque pour éliminer les faces arrière d’un polyèdre. Suffit seule uniquement pour un **objet convexe isolé** ; sert de pré-filtre rapide ($O(n)$) sinon.`,
    slideRef: 'Diapositives 4 & 6',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-02',
    chapterId: 'ch5',
    category: 'Détection des faces arrière',
    title: 'Critère simplifié en coordonnées de projection',
    latex: String.raw`\vec{V} = (0, 0, V_z) \;\; (V_z < 0) \;\Longrightarrow\; \vec{V} \cdot \vec{N} = V_z \cdot C \ge 0 \;\Longleftrightarrow\; C \le 0`,
    variables: [
      { symbol: String.raw`C`, meaning: String.raw`Composante $z$ du vecteur normal sortant $\vec{N} = (A, B, C)$ en coordonnées de projection.` },
      { symbol: String.raw`V_z`, meaning: String.raw`Composante $z$ de la direction du regard (négative en repère main droite où $+Z$ pointe vers l’observateur).` },
    ],
    whenToUse: String.raw`Après transformation en coordonnées de projection (regard parallèle à $Z$) : un simple test $C \le 0$ identifie toute face arrière ou vue par la tranche ($C = 0$).`,
    slideRef: 'Diapositive 5',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-03',
    chapterId: 'ch5',
    category: 'Tampon de profondeur (Z-Buffer)',
    title: 'Condition de mise à jour du Z-Buffer et du Frame-Buffer',
    latex: String.raw`\text{Init : } \text{z-buffer}(x,y) = +\infty,\;\; \text{frame-buffer}(x,y) = I_{\text{Background}} \qquad \Big|\qquad z < \text{z-buffer}(x,y) \;\Longrightarrow\; \begin{cases} \text{z-buffer}(x,y) \leftarrow z \\ \text{frame-buffer}(x,y) \leftarrow I_S(x,y) \end{cases}`,
    variables: [
      { symbol: String.raw`z`, meaning: String.raw`Profondeur positive de la surface $S$ au pixel $(x, y)$ (plus $z$ est petit, plus la surface est proche).` },
      { symbol: String.raw`I_S(x,y)`, meaning: String.raw`Couleur ou intensité calculée pour la surface $S$ au pixel $(x, y)$.` },
    ],
    whenToUse: 'Cœur de l’algorithme Z-Buffer (indépendant de l’ordre de traitement des surfaces ; gère naturellement intersections et cycles sans découpage).',
    slideRef: 'Diapositives 7–8',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-04',
    chapterId: 'ch5',
    category: 'Tampon de profondeur (Z-Buffer)',
    title: 'Calcul analytique de la profondeur d’un pixel projeté',
    latex: String.raw`z(x, y) = \frac{-Ax - By - D}{C} \qquad (C \neq 0)`,
    variables: [
      { symbol: String.raw`A, B, C, D`, meaning: String.raw`Coefficients de l’équation du plan $Ax + By + Cz + D = 0$ de la surface.` },
      { symbol: String.raw`(x, y)`, meaning: 'Coordonnées écran du pixel courant (typiquement à l’intersection gauche de la ligne de balayage).' },
    ],
    whenToUse: String.raw`Pour initialiser la profondeur exacte $z$ au premier pixel d’une ligne de balayage (*scanline*) ou évaluer ponctuellement la profondeur d’une surface en $(x, y)$.`,
    slideRef: 'Diapositive 10',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-05',
    chapterId: 'ch5',
    category: 'Tampon de profondeur (Z-Buffer)',
    title: 'Calcul incrémental de profondeur en balayage de lignes (Scanline)',
    latex: String.raw`\Delta z = -\frac{A}{C}\,\Delta x - \frac{B}{C}\,\Delta y \qquad \Longrightarrow \qquad z(x + 1, y) = z(x, y) - \frac{A}{C}`,
    variables: [
      { symbol: String.raw`-\dfrac{A}{C}`, meaning: String.raw`Incrément constant en profondeur lors du passage au pixel voisin de droite ($\Delta x = 1,\; \Delta y = 0$).` },
      { symbol: String.raw`-\dfrac{B}{C}`, meaning: String.raw`Variation verticale de profondeur par unité de $\Delta y$ (le long d’une arête de pente $m$, $\Delta z = \frac{A/m + B}{C}$ pour $\Delta y = -1$).` },
    ],
    whenToUse: 'Indispensable en trace manuelle de Z-Buffer sur une ligne de balayage : évite de recalculer la division complète à chaque pixel (une seule addition par pixel).',
    slideRef: 'Diapositives 9–10',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-06',
    chapterId: 'ch5',
    category: 'Tri de la profondeur (Peintre)',
    title: 'Critères de séparation du Tri de la profondeur (Newell-Newell-Sancha)',
    latex: String.raw`\begin{aligned}
&\text{Test 1 (AABB } XY\text{)} &:&\;\; x_{\max}(S_1) < x_{\min}(S_2) \;\lor\; x_{\max}(S_2) < x_{\min}(S_1) \;\lor\; y_{\max}(S_1) < y_{\min}(S_2) \;\lor\; y_{\max}(S_2) < y_{\min}(S_1) \\
&\text{Test 2 (plan } S_2\text{)} &:&\;\; \forall P \in S_1,\;\; A_2 x_P + B_2 y_P + C_2 z_P + D_2 \le 0 \\
&\text{Test 3 (plan } S_1\text{)} &:&\;\; \forall Q \in S_2,\;\; A_1 x_Q + B_1 y_Q + C_1 z_Q + D_1 \ge 0
\end{aligned}`,
    variables: [
      { symbol: String.raw`S_1, S_2`, meaning: String.raw`Deux surfaces dont les intervalles en $Z$ se chevauchent, avec $z_{\max}(S_1) \ge z_{\max}(S_2)$.` },
      { symbol: String.raw`\text{Test 4}`, meaning: String.raw`Non-chevauchement exact des projections 2D dans le plan $XY$ (exécuté si Tests 1–3 échouent).` },
    ],
    whenToUse: String.raw`En cas de chevauchement en $Z$ : si $\ge 1$ test réussit $\to$ garder $(S_1, S_2)$ ; si les 4 échouent $\to$ interchanger $(S_2, S_1)$ et retester (découper ou utiliser un BSP si cycle).`,
    slideRef: 'Diapositives 13–19',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-07',
    chapterId: 'ch5',
    category: 'Arbre BSP',
    title: 'Parcours infixe d’un arbre BSP (arrière vers avant)',
    latex: String.raw`\text{Ordre}(\text{nœud}, O) = \begin{cases} \text{Parcours}(\text{fils\_int}, O) \;\to\; \text{Afficher}(\text{nœud}) \;\to\; \text{Parcours}(\text{fils\_ext}, O) & \text{si } O \in \text{côté extérieur} \\ \text{Parcours}(\text{fils\_ext}, O) \;\to\; \text{Afficher}(\text{nœud}) \;\to\; \text{Parcours}(\text{fils\_int}, O) & \text{si } O \in \text{côté intérieur} \end{cases}`,
    variables: [
      { symbol: String.raw`O`, meaning: 'Position de l’observateur testée par rapport au plan de partitionnement du nœud courant.' },
      { symbol: String.raw`O(N)`, meaning: String.raw`Complexité temporelle linéaire de l’affichage en fonction du nombre $N$ de nœuds de l’arbre BSP.` },
    ],
    whenToUse: String.raw`Pour tracer l’ordre d’affichage arrière $\to$ avant depuis n’importe quelle position de caméra sans jamais reconstruire ni retrier un arbre BSP statique (ex. ` + '`3 → 1 → 5 → 2 → 4`' + ').',
    slideRef: 'Diapositives 20–21',
    isExamEssential: true,
  },
  {
    id: 'f-ch5-08',
    chapterId: 'ch5',
    category: 'Lancer de rayons (Ray Casting)',
    title: 'Équation paramétrique du rayon et sélection de la surface visible',
    latex: String.raw`R(t) = O + t\,\vec{D} \quad (t > 0), \qquad t_{\min} = \min_{i} \{ t_i \mid t_i > 0 \text{ et } R(t_i) \in S_i \}`,
    variables: [
      { symbol: String.raw`O`, meaning: 'Origine du rayon (œil ou pixel sur le plan de visualisation).' },
      { symbol: String.raw`\vec{D}`, meaning: 'Vecteur direction unitaire du rayon pointant vers la scène 3D.' },
      { symbol: String.raw`t_{\min}`, meaning: 'Plus petit paramètre positif d’intersection, identifiant l’objet visible au pixel considéré.' },
    ],
    whenToUse: String.raw`Pour calculer les intersections rayon-plan (linéaire) et rayon-sphère (équation du $2^{\text{nd}}$ degré en $t$) et déterminer la surface visible en *Ray Casting*.`,
    slideRef: 'Diapositive 25',
    isExamEssential: true,
  },
];
