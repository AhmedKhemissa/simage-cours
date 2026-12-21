import type { FormulaItem } from '../../types/course';

export const formulasCh6: FormulaItem[] = [
  {
    id: 'f-ch6-01',
    chapterId: 'ch6',
    category: 'Modèle de Phong — Ambiant & Diffus',
    title: 'Réflexion de la lumière ambiante (arrière-plan)',
    latex: String.raw`I_{diff,amb} = k_d I_a \qquad \longrightarrow \qquad I_{amb} = k_a I_a`,
    variables: [
      { symbol: String.raw`I_a`, meaning: 'Intensité globale uniforme de la lumière ambiante.' },
      { symbol: String.raw`k_a`, meaning: String.raw`Coefficient de réflexion ambiante ($k_a \in [0, 1]$, initialement noté $k_d$ en diapo 8).` },
    ],
    whenToUse:
      String.raw`Pour évaluer l’éclairement minimal uniforme d’une surface (y compris dans les zones à l’ombre). Toujours indépendant de $N$, $L$, $V$ et jamais atténué par la distance.`,
    slideRef: 'Diapositives 6–9, 12',
    isExamEssential: false,
  },
  {
    id: 'f-ch6-02',
    chapterId: 'ch6',
    category: 'Modèle de Phong — Ambiant & Diffus',
    title: 'Réflexion diffuse Lambertienne (loi du cosinus)',
    latex: String.raw`I_{diff,l} = k_d I_l \cos\theta = k_d I_l \max(0,\, N \cdot L)`,
    variables: [
      { symbol: String.raw`k_d`, meaning: String.raw`Coefficient de réflectivité diffuse de la surface ($k_d \in [0, 1]$).` },
      { symbol: String.raw`I_l`, meaning: 'Intensité de la source lumineuse ponctuelle.' },
      { symbol: String.raw`N`, meaning: String.raw`Vecteur normal unitaire sortant ($\|N\| = 1$).` },
      { symbol: String.raw`L`, meaning: String.raw`Vecteur unitaire pointant **de la surface vers la source** ($\|L\| = 1$).` },
    ],
    whenToUse:
      String.raw`Pour calculer l’éclairement mat d’un réflecteur Lambertien. Indépendant de la direction d’observation $V$ ; penser à normaliser $N$ et $L$ et à tronquer à $0$ si $N \cdot L < 0$.`,
    slideRef: 'Diapositives 10–12',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-03',
    chapterId: 'ch6',
    category: 'Modèle de Phong — Spéculaire',
    title: 'Vecteur de réflexion spéculaire parfaite R',
    latex: String.raw`R = 2(N \cdot L)N - L`,
    variables: [
      { symbol: String.raw`N`, meaning: String.raw`Normale unitaire à la surface ($\|N\| = 1$).` },
      { symbol: String.raw`L`, meaning: String.raw`Vecteur unitaire dirigé du point de surface vers la source ($\|L\| = 1$).` },
      { symbol: String.raw`R`, meaning: String.raw`Vecteur unitaire symétrique de $L$ par rapport à $N$ ($\|R\| = 1$).` },
    ],
    whenToUse:
      String.raw`Indispensable avant de calculer $V \cdot R$ dans le modèle de Phong. Pour un rayon incident $u$ arrivant *vers* la surface (Ray Tracing ou GLSL ` + '`reflect(u, N)`' + String.raw`), utiliser $u' = u - 2(u \cdot N)N$.`,
    slideRef: 'Diapositive 13',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-04',
    chapterId: 'ch6',
    category: 'Modèle de Phong — Spéculaire',
    title: 'Réflexion spéculaire — Modèle empirique de Phong',
    latex: String.raw`I_{spec} = W(\theta)\, I_l \cos^n \Phi = W(\theta)\, I_l (V \cdot R)^n \;\approx\; k_s I_l \max(0,\, V \cdot R)^n`,
    variables: [
      { symbol: String.raw`W(\theta)`, meaning: String.raw`Coefficient spéculaire dépendant de l’incidence ($W(90^\circ) = 1$).` },
      { symbol: String.raw`k_s`, meaning: String.raw`Approximation constante pratique du coefficient spéculaire ($k_s \in [0, 1]$).` },
      { symbol: String.raw`V`, meaning: String.raw`Vecteur unitaire pointant du point de la surface vers l’observateur.` },
      { symbol: String.raw`\Phi`, meaning: String.raw`Angle entre $R$ et $V$ ($\cos\Phi = V \cdot R$).` },
      { symbol: String.raw`n`, meaning: String.raw`Exposant de brillance (*shininess*) : petit ($n \approx 1$) = terne/craie ; grand = brillant.` },
    ],
    whenToUse:
      String.raw`Pour calculer les taches brillantes dépendant de la caméra. Annuler impérativement $I_{spec}$ si $N \cdot L \le 0$ ou $V \cdot R < 0$.`,
    slideRef: 'Diapositives 14–17',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-05',
    chapterId: 'ch6',
    category: 'Modèle de Phong — Complet',
    title: 'Modèle complet de Phong (source unique)',
    latex: String.raw`I = k_a I_a + k_d I_l (N \cdot L) + k_s I_l (V \cdot R)^n`,
    variables: [
      { symbol: String.raw`k_a, k_d, k_s`, meaning: 'Coefficients ambiant, diffus et spéculaire du matériau.' },
      { symbol: String.raw`I_a, I_l`, meaning: 'Intensités de la lumière ambiante et de la source ponctuelle.' },
    ],
    whenToUse:
      'Pour tout calcul d’intensité monochrome avec une seule source lumineuse sans atténuation de distance.',
    slideRef: 'Diapositive 18',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-06',
    chapterId: 'ch6',
    category: 'Atténuation & Multi-sources',
    title: 'Fonction d’atténuation quadratique inverse f(d)',
    latex: String.raw`f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}`,
    variables: [
      { symbol: String.raw`d`, meaning: String.raw`Distance euclidienne entre la source et le point de la surface ($d = \|S - P\|$).` },
      { symbol: String.raw`a_0`, meaning: String.raw`Constante d’atténuation constante (évite la divergence en $d \to 0$).` },
      { symbol: String.raw`a_1`, meaning: 'Constante d’atténuation linéaire.' },
      { symbol: String.raw`a_2`, meaning: 'Constante d’atténuation quadratique.' },
    ],
    whenToUse:
      String.raw`Pour remplacer la loi brute $1/d^2$ (trop violente près de $0$ et trop plate au loin) dans un modèle d’éclairement local.`,
    slideRef: 'Diapositives 19–20',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-07',
    chapterId: 'ch6',
    category: 'Atténuation & Multi-sources',
    title: 'Modèle complet multi-sources avec atténuation',
    latex: String.raw`I = k_a I_a + \sum_{i=1}^{m} f(d_i)\, I_{l_i}\Big(k_d (N \cdot L_i) + k_s (V \cdot R_i)^{n_s}\Big)`,
    variables: [
      { symbol: String.raw`m`, meaning: String.raw`Nombre de sources lumineuses ponctuelles (noté $n$ dans le support).` },
      { symbol: String.raw`d_i`, meaning: String.raw`Distance du point éclairé à la $i$-ème source.` },
      { symbol: String.raw`n_s`, meaning: 'Exposant de brillance spéculaire de Phong de la surface.' },
    ],
    whenToUse:
      String.raw`Dès que la scène contient plusieurs lampes et/ou une atténuation de distance. Ne jamais mettre $k_a I_a$ à l’intérieur de la somme $\sum_i$.`,
    slideRef: 'Diapositives 18, 20',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-08',
    chapterId: 'ch6',
    category: 'Couleur RGB',
    title: 'Modèle d’éclairement complet en couleur RGB (par canal c ∈ {R, G, B})',
    latex: String.raw`I_c = k_a S_{dc} I_{ac} + \sum_{i=1}^{m} f(d_i)\, I_{lc_i}\Big(k_d S_{dc} (N \cdot L_i) + k_s S_{sc} (V \cdot R_i)^{n_s}\Big)`,
    variables: [
      { symbol: String.raw`S_{dc}`, meaning: String.raw`Composante $c \in \{R, G, B\}$ de la couleur diffuse (utilisée aussi pour l’ambiant).` },
      { symbol: String.raw`S_{sc}`, meaning: String.raw`Composante $c \in \{R, G, B\}$ de la couleur spéculaire ($S_s = (1,1,1)$ pour un plastique).` },
      { symbol: String.raw`I_{ac},\; I_{lc_i}`, meaning: String.raw`Intensité du canal $c$ de la lumière ambiante et de la source $i$.` },
    ],
    whenToUse:
      String.raw`Pour calculer le triplet $(I_R, I_G, I_B)$ dans un exercice d’éclairement couleur ou un fragment shader GLSL (diapositive 21 illustre le canal bleu $I_B$).`,
    slideRef: 'Diapositive 21',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-09',
    chapterId: 'ch6',
    category: 'Transparence & Réfraction',
    title: 'Loi de Snell-Descartes et angle critique',
    latex: String.raw`\sin(\theta_2) = \frac{n_1}{n_2}\,\sin(\theta_1), \qquad \theta_c = \arcsin\!\left(\frac{n_2}{n_1}\right)\;\; (\text{si } n_1 > n_2)`,
    variables: [
      { symbol: String.raw`n_1,\; n_2`, meaning: 'Indices de réfraction du milieu incident (1) et du milieu réfringent (2).' },
      { symbol: String.raw`\theta_1,\; \theta_2`, meaning: String.raw`Angles d’incidence (avec $N$) et de réfraction (avec $-N$).` },
      { symbol: String.raw`\theta_c`, meaning: 'Angle critique au-delà duquel survient la réflexion totale interne.' },
    ],
    whenToUse:
      String.raw`Pour déterminer la direction du rayon transmis $T$ à travers une interface transparente et détecter une éventuelle réflexion totale interne lorsque $n_1 > n_2$.`,
    slideRef: 'Diapositive 23',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-10',
    chapterId: 'ch6',
    category: 'Transparence & Réfraction',
    title: 'Combinaison réflexion / transmission par facteur d’opacité',
    latex: String.raw`I = (1 - k_t)\, I_{refl} + k_t\, I_{trans}`,
    variables: [
      { symbol: String.raw`k_t`, meaning: String.raw`Coefficient de transparence ($k_t \in [0, 1]$ ; $k_t = 0$ opaque, $k_t = 1$ transparent).` },
      { symbol: String.raw`1 - k_t`, meaning: 'Facteur d’opacité de la surface.' },
      { symbol: String.raw`I_{refl},\; I_{trans}`, meaning: 'Intensités réfléchie et transmise au point d’impact.' },
    ],
    whenToUse:
      'Pour mixer la couleur réfléchie et la couleur vue à travers une surface semi-transparente.',
    slideRef: 'Diapositive 24',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-11',
    chapterId: 'ch6',
    category: 'Tracé de rayon (Ray Tracing)',
    title: 'Équation paramétrique du rayon et intersection rayon–sphère',
    latex: String.raw`P(s) = P_0 + s\, u, \qquad |P_0 + s\, u - P_c|^2 - r^2 = 0`,
    variables: [
      { symbol: String.raw`P_0`, meaning: 'Position initiale (origine) du rayon.' },
      { symbol: String.raw`u`, meaning: String.raw`Vecteur direction unitaire du rayon ($\|u\| = 1$).` },
      { symbol: String.raw`s`, meaning: String.raw`Distance parcourue le long du rayon ($s > 0$ devant l’origine).` },
      { symbol: String.raw`P_c,\; r`, meaning: 'Centre et rayon de la sphère.' },
    ],
    whenToUse:
      'Point de départ de tout calcul analytique d’intersection rayon–sphère en Ray Tracing.',
    slideRef: 'Diapositives 32–33',
    isExamEssential: true,
  },
  {
    id: 'f-ch6-12',
    chapterId: 'ch6',
    category: 'Tracé de rayon (Ray Tracing)',
    title: 'Résolution réduite rayon–sphère et normale extérieure au point d’impact',
    latex: String.raw`s^2 + 2 b s + c = 0,\quad b = u \cdot (P_0 - P_c),\quad c = |P_0 - P_c|^2 - r^2,\quad s_{1,2} = -b \pm \sqrt{b^2 - c},\quad N = \frac{P - P_c}{r}`,
    variables: [
      { symbol: String.raw`\Delta' = b^2 - c`, meaning: String.raw`Discriminant réduit ($\Delta' < 0$ : $0$ impact ; $\Delta' = 0$ : tangent ; $\Delta' > 0$ : $2$ impacts).` },
      { symbol: String.raw`s^*`, meaning: String.raw`Plus petite racine strictement positive ($s^* > 0$) identifiant la surface visible.` },
      { symbol: String.raw`N`, meaning: String.raw`Normale unitaire extérieure en $P = P_0 + s^* u$.` },
    ],
    whenToUse:
      String.raw`Formule opérationnelle (pour $\|u\| = 1$) permettant de résoudre rapidement en examen le nombre d’intersections, le point visible le plus proche et la normale pour le calcul d’éclairement ou de rebond.`,
    slideRef: 'Diapositive 33',
    isExamEssential: true,
  },
];
