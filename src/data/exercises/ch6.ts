import type { CourseExercise } from '../../types/course';

export const exercisesCh6: CourseExercise[] = [
  // ===========================================================================
  // EXERCICE 1 : Question de cours — Évolution du modèle local de Phong
  // ===========================================================================
  {
    id: 'ex-ch6-01',
    chapterId: 'ch6',
    number: 1,
    title: 'Évolution du modèle local de Phong : de la lumière ambiante au reflet spéculaire',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 12,
    slideRef: 'Diapositives 2–17',
    prompt:
      'En synthèse d’images 3D, la modélisation de l’éclairement local se construit par ajouts successifs de trois composantes. Répondez de manière structurée aux questions suivantes en vous appuyant sur l’exemple progressif de la théière de l’Utah présenté en cours.',
    subQuestions: [
      'Rappelez les deux éléments fondamentaux du photoréalisme ainsi que les trois phénomènes physiques que subit la lumière incidente lorsqu’elle frappe une surface.',
      String.raw`Expliquez le rôle physique, la formule mathématique et l’effet visuel progressif sur la théière des composantes **ambiante**, **diffuse (Lambertienne)** et **spéculaire (Phong)**.`,
      String.raw`Précisez pour chacune des trois composantes sa dépendance (ou son indépendance) vis-à-vis des vecteurs unitaires $N$, $L$, $R$ et $V$, ainsi que le passage de $W(\theta)$ à $k_s$.`,
    ],
    hint: String.raw`Appuyez-vous sur la progression visuelle des diapositives 6, 9, 12 et 17 (silhouette plate $\to$ modelé 3D mat $\to$ tache brillante) et vérifiez quels produits scalaires apparaissent dans chaque terme ($N \cdot L$ vs $V \cdot R$).`,
    solution: [
      {
        heading: 'a) Piliers du photoréalisme et devenir énergétique de la lumière',
        text: String.raw`Le photoréalisme repose sur deux piliers complémentaires : **(1) une représentation géométrique précise de l’objet** et **(2) une bonne description de l’effet de la lumière** (transparence, texture, réflexion et ombrage). La lumière incidente (somme des contributions de toutes les sources émettrices primaires et surfaces réflectrices secondaires) qui atteint une surface se partage en trois parties : une partie **réfléchie** dans le milieu d’origine, une partie **absorbée** par la surface, et éventuellement une partie **transmise (réfractée)** si le matériau est transparent.`,
      },
      {
        heading: 'b) Les trois composantes et leur effet progressif sur la théière',
        text: String.raw`1. **Lumière ambiante ($I_{amb} = k_a I_a$)** : éclairement uniforme d’arrière-plan simulant grossièrement les multiples rebonds indirects de la scène. Seule, elle colore la théière en un vert vif **totalement plat** (aucune perception du relief, effet *carton découpé*).
2. **Réflexion diffuse Lambertienne ($I_{diff,l} = k_d I_l (N \cdot L)$)** : modélise une surface mate idéale qui disperse la lumière de façon isotrope dans toutes les directions avec une intensité proportionnelle à $\cos\theta = N \cdot L$. Ajoutée à l’ambiante, elle fait apparaître le **volume 3D et les dégradés mats** sur la théière, tandis que $k_a I_a$ évite que les zones opposées à la source ne soient totalement noires.
3. **Réflexion spéculaire de Phong ($I_{spec} = k_s I_l (V \cdot R)^n$)** : modèle empirique concentrant la brillance dans un cône autour de la réflexion idéale $R$, d’autant plus étroit que l’exposant $n$ (*shininess*) est grand. Elle fait apparaître la **tache lumineuse brillante** sur le flanc arrondi et le bouton du couvercle de la théière.`,
        latex: String.raw`I = \underbrace{k_a I_a}_{\text{Ambiante}} + \underbrace{k_d I_l (N \cdot L)}_{\text{Diffuse (Lambert)}} + \underbrace{k_s I_l (V \cdot R)^n}_{\text{Spéculaire (Phong)}}`,
      },
      {
        heading: 'c) Dépendances vectorielles et simplification W(θ) ≈ k_s',
        text: String.raw`• **Ambiante** : indépendante de $N$, $L$, $R$ et $V$ (aucune caractéristique spatiale ni directionnelle).
• **Diffuse** : dépend de $N$ et $L$ (via $N \cdot L = \cos\theta$), mais **indépendante de $V$** (propriété du réflecteur Lambertien).
• **Spéculaire** : dépend de $N$ et $L$ (qui déterminent $R = 2(N \cdot L)N - L$) **et de $V$** (via $V \cdot R = \cos\Phi$).
Enfin, le coefficient physique $W(\theta)$ modélise la dépendance de la réflexion spéculaire à l’angle d’incidence ($W(90^\circ) = 1$ en incidence rasante, puis décroît avec $\theta$). En synthèse d’images locale, on le remplace généralement par une constante matériau $k_s \in [0, 1]$ pour alléger les calculs.`,
      },
    ],
    keyTakeaway:
      'En examen, ne confondez jamais la dépendance au point de vue V : la composante diffuse Lambertienne en est totalement indépendante, seule la composante spéculaire de Phong bouge quand la caméra se déplace.',
  },

  // ===========================================================================
  // EXERCICE 2 : Calcul & Démonstration — Vecteur R et rôle de l'exposant n
  // ===========================================================================
  {
    id: 'ex-ch6-02',
    chapterId: 'ch6',
    number: 2,
    title: 'Démonstration du vecteur réfléchi R et impact de l’exposant spéculaire n',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    slideRef: 'Diapositives 12–17',
    prompt:
      String.raw`On considère un point de surface éclairé par une source ponctuelle sans lumière ambiante ($I_a = 0$). On souhaite démontrer l’expression du vecteur réfléchi $R$, puis quantifier l’effet conjugué de la direction d’observation $V$ et de l’exposant de Phong $n$.`,
    givenLatex: String.raw`N = (0, 1, 0), \quad L = \left(\frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2},\; 0\right), \quad k_d = 0{,}6, \quad k_s = 0{,}5, \quad I_l = 1`,
    subQuestions: [
      String.raw`Démontrer géométriquement que pour deux vecteurs unitaires $N$ et $L$ (avec $L$ orienté de la surface vers la source), le vecteur de réflexion spéculaire parfaite vaut $R = 2(N \cdot L)N - L$. Vérifier algébriquement que $\|R\| = 1$ et $R \cdot N = L \cdot N$.`,
      String.raw`Calculer le vecteur $R$ ainsi que l’intensité diffuse $I_{diff,l}$ pour les données fournies.`,
      String.raw`Calculer l’intensité totale $I = I_{diff,l} + I_{spec}$ pour deux observateurs : $V_1 = R$ ($\Phi = 0^\circ$) et $V_2 = (0, 1, 0)$ ($\Phi = 45^\circ$), en comparant deux matériaux : de la **craie** ($n = 1$) et un **plastique brillant** ($n = 32$). Interpréter les résultats.`,
    ],
    hint: String.raw`Décomposez $L = L_{\parallel} + L_{\perp}$ par projection orthogonale sur la droite portée par $N$, puis inversez uniquement la composante tangentielle $L_{\perp}$. Notez que $\left(\frac{\sqrt{2}}{2}\right)^{32} = \left(\frac{1}{2}\right)^{16} = \frac{1}{65\,536}$.`,
    solution: [
      {
        heading: 'a) Démonstration de R = 2(N · L)N − L et vérifications',
        text: String.raw`Projetons le vecteur unitaire $L$ sur la normale unitaire $N$ : sa composante normale vaut $L_{\parallel} = (N \cdot L)N$ et sa composante tangentielle (dans le plan tangent à la surface) vaut $L_{\perp} = L - L_{\parallel}$. Par symétrie par rapport à la normale $N$, le rayon réfléchi idéal $R$ conserve la même composante normale mais inverse sa composante tangentielle :`,
        latex: String.raw`R = L_{\parallel} - L_{\perp} = L_{\parallel} - (L - L_{\parallel}) = 2 L_{\parallel} - L = 2(N \cdot L)N - L`,
      },
      {
        heading: 'Vérification de la norme et de l’égalité des angles',
        text: String.raw`Comme $\|N\|^2 = N \cdot N = 1$ et $\|L\|^2 = L \cdot L = 1$, on vérifie immédiatement l’égalité des angles d’incidence et de réflexion, ainsi que la norme unitaire de $R$ :`,
        latex: String.raw`\begin{aligned}
R \cdot N &= 2(N \cdot L)(N \cdot N) - (L \cdot N) = 2(N \cdot L) - (N \cdot L) = N \cdot L = \cos\theta \\[4pt]
\|R\|^2 &= R \cdot R = 4(N \cdot L)^2 \|N\|^2 - 4(N \cdot L)^2 + \|L\|^2 = \|L\|^2 = 1 \implies \|R\| = 1
\end{aligned}`,
      },
      {
        heading: 'b) Calcul numérique de R et de la composante diffuse',
        text: String.raw`On vérifie d’abord que $\|N\| = 1$ et $\|L\| = \sqrt{\frac{1}{2} + \frac{1}{2}} = 1$. Le produit scalaire vaut $N \cdot L = \frac{\sqrt{2}}{2} \approx 0{,}7071$ (angle d’incidence $\theta = 45^\circ$). D’où :`,
        latex: String.raw`\begin{aligned}
R &= 2\left(\frac{\sqrt{2}}{2}\right)(0, 1, 0) - \left(\frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2},\; 0\right) = \left(-\frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2},\; 0\right) \\[4pt]
I_{diff,l} &= k_d I_l (N \cdot L) = 0{,}6 \times 1 \times \frac{\sqrt{2}}{2} = 0{,}3\sqrt{2} \approx 0{,}4243
\end{aligned}`,
      },
      {
        heading: 'c) Évaluation pour V₁ = R et V₂ = (0, 1, 0) avec n = 1 et n = 32',
        text: String.raw`La composante diffuse $I_{diff,l} \approx 0{,}4243$ reste **strictement identique** quel que soit l’observateur $V$.
• **Observateur $V_1 = R$ ($\Phi = 0^\circ$, donc $V_1 \cdot R = 1$)** : comme $1^n = 1$ pour tout $n$, la composante spéculaire est maximale ($I_{spec} = 0{,}5 \times 1 \times 1 = 0{,}5000$) aussi bien pour $n = 1$ que pour $n = 32$, donnant $I = 0{,}4243 + 0{,}5000 = 0{,}9243$.
• **Observateur $V_2 = (0, 1, 0)$ ($\Phi = 45^\circ$, donc $V_2 \cdot R = \frac{\sqrt{2}}{2}$)** :
  – Pour la **craie ($n = 1$)** : $I_{spec} = 0{,}5 \times \frac{\sqrt{2}}{2} \approx 0{,}3536$, d’où $I \approx 0{,}4243 + 0{,}3536 = 0{,}7778$.
  – Pour le **plastique brillant ($n = 32$)** : $\left(\frac{\sqrt{2}}{2}\right)^{32} = \left(\frac{1}{2}\right)^{16} = \frac{1}{65\,536} \approx 1{,}53 \times 10^{-5}$, donc $I_{spec} \approx 7{,}63 \times 10^{-6} \approx 0$, et $I \approx 0{,}4243$.`,
        latex: String.raw`\begin{array}{lcc}
\text{Configuration} & \text{Craie }(n = 1) & \text{Plastique brillant }(n = 32) \\\hline
V_1 = R \;(\Phi = 0^\circ) & I = 0{,}9243 & I = 0{,}9243 \\
V_2 = (0,1,0) \;(\Phi = 45^\circ) & I = 0{,}7778 & I \approx 0{,}4243
\end{array}`,
      },
      {
        heading: 'Interprétation physique',
        text: String.raw`L’exposant $n$ ne modifie pas le pic d’intensité au centre exact du reflet ($\Phi = 0^\circ$), mais contrôle la **largeur du cône spéculaire** : à $45^\circ$ de $R$, la craie ($n = 1$) renvoie encore $71\%$ de son intensité spéculaire maximale (reflet très large et diffus), tandis que le plastique poli ($n = 32$) a déjà perdu $99{,}998\%$ de son reflet (tache lumineuse minuscule et très nette).`,
      },
    ],
    keyTakeaway:
      'Retenez la relation R = 2(N · L)N − L par cœur et vérifiez toujours que R reste unitaire et symétrique de L par rapport à N.',
  },

  // ===========================================================================
  // EXERCICE 3 : Calcul complet Phong RGB + atténuation quadratique
  // ===========================================================================
  {
    id: 'ex-ch6-03',
    chapterId: 'ch6',
    number: 3,
    title: 'Calcul numérique complet du modèle de Phong RGB avec atténuation quadratique',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 20,
    slideRef: 'Diapositives 18–21',
    prompt:
      String.raw`On évalue la couleur RGB réfléchie en un point $P$ d’une surface verte brillante éclairée par une source lumineuse blanche ponctuelle $S$ et une lumière ambiante globale $I_a$.`,
    givenLatex: String.raw`\begin{aligned}
P &= (0, 0, 0), \quad N = (0, 1, 0), \quad O_{\text{cam}} = (0, 2, 2), \quad S = (0, 2, -2) \\
I_l &= (1, 1, 1), \quad I_a = (0{,}2,\; 0{,}2,\; 0{,}2), \quad k_a = 0{,}5, \quad k_d = 0{,}7, \quad k_s = 0{,}4, \quad n_s = 4 \\
S_d &= (0{,}2,\; 0{,}8,\; 0{,}3), \quad S_s = (1, 1, 1), \quad a_0 = 1, \quad a_1 = 0{,}2, \quad a_2 = 0{,}1
\end{aligned}`,
    subQuestions: [
      String.raw`Calculer la distance $d = \|S - P\|$, les vecteurs normalisés $L$ et $V$, ainsi que le facteur d’atténuation quadratique $f(d)$ (le comparer avec la loi brute $1/d^2$).`,
      String.raw`Calculer le vecteur de réflexion idéale $R$, les produits scalaires $N \cdot L$ et $V \cdot R$, et conclure sur la position de l’observateur par rapport au reflet spéculaire.`,
      String.raw`Appliquer la formule couleur du cours ($I_c$, $c \in \{R, G, B\}$) pour calculer le triplet final $(I_R, I_G, I_B)$ à $10^{-4}$ près et interpréter visuellement la couleur obtenue.`,
    ],
    hint: String.raw`Veillez à normaliser $L = \frac{S - P}{\|S - P\|}$ et $V = \frac{O_{\text{cam}} - P}{\|O_{\text{cam}} - P\|}$. N’oubliez pas que la composante ambiante $k_a S_{dc} I_{ac}$ n’est **pas** multipliée par $f(d)$ et utilise la couleur diffuse $S_d$.`,
    solution: [
      {
        heading: 'a) Distance d, vecteurs unitaires L, V et facteur d’atténuation f(d)',
        text: String.raw`On forme les vecteurs de $P$ vers la source $S$ et de $P$ vers la caméra $O_{\text{cam}}$, puis on les normalise :`,
        latex: String.raw`\begin{aligned}
S - P &= (0, 2, -2) \implies d = \sqrt{0^2 + 2^2 + (-2)^2} = \sqrt{8} = 2\sqrt{2} \approx 2{,}8284 \\
L &= \frac{S - P}{d} = \left(0,\; \frac{\sqrt{2}}{2},\; -\frac{\sqrt{2}}{2}\right) \\
O_{\text{cam}} - P &= (0, 2, 2) \implies \|O_{\text{cam}} - P\| = 2\sqrt{2} \implies V = \left(0,\; \frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2}\right)
\end{aligned}`,
      },
      {
        heading: 'Calcul de f(d) et comparaison avec 1/d²',
        text: String.raw`Comme $d^2 = 8$, la fonction d’atténuation quadratique inverse donne :`,
        latex: String.raw`f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2} = \frac{1}{1 + 0{,}2(2\sqrt{2}) + 0{,}1(8)} = \frac{1}{1{,}8 + 0{,}5657} = \frac{1}{2{,}3657} \approx 0{,}4227`,
      },
      {
        heading: 'b) Calcul de R, N · L et V · R',
        text: String.raw`On compare $f(d) \approx 0{,}4227$ à $1/d^2 = 1/8 = 0{,}1250$ : la loi $1/d^2$ atténuerait ici la lumière plus de $3{,}3$ fois plus brutalement. Calculons maintenant $N \cdot L$, $R$ et $V \cdot R$ :`,
        latex: String.raw`\begin{aligned}
N \cdot L &= (0, 1, 0) \cdot \left(0,\; \frac{\sqrt{2}}{2},\; -\frac{\sqrt{2}}{2}\right) = \frac{\sqrt{2}}{2} \approx 0{,}7071 > 0 \\
R &= 2(N \cdot L)N - L = \sqrt{2}(0, 1, 0) - \left(0,\; \frac{\sqrt{2}}{2},\; -\frac{\sqrt{2}}{2}\right) = \left(0,\; \frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2}\right) = V \\
V \cdot R &= 1 \implies (V \cdot R)^{n_s} = 1^4 = 1
\end{aligned}`,
      },
      {
        heading: 'c) Évaluation des trois canaux RGB (I_R, I_G, I_B)',
        text: String.raw`L’observateur est exactement aligné sur la direction de réflexion spéculaire parfaite ($\Phi = 0^\circ$). Appliquons la formule de la diapositive 21 canal par canal :
$$I_c = k_a S_{dc} I_{ac} + f(d)\, I_{lc}\Big(k_d S_{dc}(N \cdot L) + k_s S_{sc}(V \cdot R)^{n_s}\Big)$$
On factorise les grandeurs communes : $k_a I_{ac} = 0{,}5 \times 0{,}2 = 0{,}10$, $f(d) k_d (N \cdot L) = 0{,}4227 \times 0{,}7 \times 0{,}7071 \approx 0{,}2092$, et le terme spéculaire (identique sur R, G, B car $S_s = I_l = (1, 1, 1)$) vaut $f(d) k_s \times 1 = 0{,}4227 \times 0{,}4 \approx 0{,}1691$.`,
        latex: String.raw`\begin{aligned}
I_R &= 0{,}10(0{,}2) + 0{,}2092(0{,}2) + 0{,}1691(1) = 0{,}0200 + 0{,}0418 + 0{,}1691 \approx 0{,}2309 \\
I_G &= 0{,}10(0{,}8) + 0{,}2092(0{,}8) + 0{,}1691(1) = 0{,}0800 + 0{,}1674 + 0{,}1691 \approx 0{,}4165 \\
I_B &= 0{,}10(0{,}3) + 0{,}2092(0{,}3) + 0{,}1691(1) = 0{,}0300 + 0{,}0628 + 0{,}1691 \approx 0{,}2619
\end{aligned}`,
      },
      {
        heading: 'Interprétation colorimétrique',
        text: String.raw`Le triplet final est $I \approx (0{,}231;\; 0{,}417;\; 0{,}262)$. La composante verte domine toujours grâce à $S_{dG} = 0{,}8$, mais l’ajout uniforme du terme spéculaire blanc $+0{,}1691$ sur les trois canaux **désature et éclaircit** la teinte locale vers un vert pastel très lumineux, caractéristique d’un reflet brillant sur un plastique vert.`,
      },
    ],
    keyTakeaway:
      'En RGB, vérifiez toujours deux points : (1) la lumière ambiante utilise S_d (et non S_s) et échappe à f(d) ; (2) le reflet spéculaire d’un plastique (S_s = (1, 1, 1)) ajoute une même quantité blanche sur R, G et B.',
  },

  // ===========================================================================
  // EXERCICE 4 : Comparaison — Loi en 1/d² vs Atténuation quadratique f(d)
  // ===========================================================================
  {
    id: 'ex-ch6-04',
    chapterId: 'ch6',
    number: 4,
    title: 'Analyse critique de l’atténuation 1/d² et paramétrage de f(d)',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    slideRef: 'Diapositives 19–20',
    prompt:
      String.raw`L’atténuation physique en carré inverse $1/d^2$ est rarement utilisée telle quelle dans un modèle d’éclairement local. On étudie son remplacement par $f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}$ avec les constantes $a_0 = 1$, $a_1 = 0{,}2$ et $a_2 = 0{,}05$.`,
    subQuestions: [
      String.raw`Expliquez les deux défauts majeurs de la loi $1/d^2$ en synthèse d’images locale (pour $d$ petit et pour $d$ grand) et le rôle spécifique de chacune des constantes $a_0, a_1, a_2$.`,
      String.raw`Calculez et comparez dans un tableau les valeurs de $1/d^2$ et $f(d)$ pour $d \in \{0{,}1;\; 1;\; 2;\; 5;\; 10\}$.`,
      String.raw`Déterminez la distance $d_{1/2}$ à laquelle le facteur d’atténuation $f(d)$ divise exactement l’intensité lumineuse par $2$ ($f(d_{1/2}) = 0{,}5$).`,
    ],
    hint: String.raw`Pour la question c), résolvez $a_0 + a_1 d + a_2 d^2 = 2$, c’est-à-dire $0{,}05 d^2 + 0{,}2 d - 1 = 0$, en ne retenant que la racine positive $d > 0$.`,
    solution: [
      {
        heading: 'a) Limites de 1/d² et rôle des constantes a₀, a₁, a₂',
        text: String.raw`• **Défauts de $1/d^2$** : (1) quand $d$ est petit ($d \to 0$), la variation est **trop grande** et diverge vers $+\infty$, ce qui sature violemment toute surface proche de la source ; (2) quand $d$ est grand, la chute préalable est si rapide que la variation devient **trop petite** et écrase les contrastes dans le lointain.
• **Rôle des paramètres de $f(d) = (a_0 + a_1 d + a_2 d^2)^{-1}$** :
  – $a_0$ (**constante d’atténuation**) : borne supérieurement $f(d) \le 1/a_0$ et élimine la singularité en $d = 0$ (pour $a_0 = 1$, $f(0) = 1$).
  – $a_1$ (**constante linéaire**) : assure une décroissance douce et progressive aux distances intermédiaires.
  – $a_2$ (**constante quadratique**) : domine aux grandes distances pour restituer une décroissance réaliste en $1/d^2$.`,
      },
      {
        heading: 'b) Comparaison numérique pour d ∈ {0,1 ; 1 ; 2 ; 5 ; 10}',
        text: String.raw`On évalue $1/d^2$ et $f(d) = \frac{1}{1 + 0{,}2 d + 0{,}05 d^2}$ :
• $d = 0{,}1$ : $1/d^2 = 100$ (explosion !), tandis que $f(0{,}1) = \frac{1}{1 + 0{,}02 + 0{,}0005} \approx 0{,}9799$.
• $d = 1$ : $1/d^2 = 1{,}0000$, $f(1) = \frac{1}{1{,}25} = 0{,}8000$.
• $d = 2$ : $1/d^2 = 0{,}2500$, $f(2) = \frac{1}{1 + 0{,}4 + 0{,}2} = \frac{1}{1{,}6} = 0{,}6250$.
• $d = 5$ : $1/d^2 = 0{,}0400$, $f(5) = \frac{1}{1 + 1 + 1{,}25} = \frac{1}{3{,}25} \approx 0{,}3077$.
• $d = 10$ : $1/d^2 = 0{,}0100$, $f(10) = \frac{1}{1 + 2 + 5} = \frac{1}{8} = 0{,}1250$.`,
        latex: String.raw`\begin{array}{cccccc}
d & 0{,}1 & 1 & 2 & 5 & 10 \\\hline
1/d^2 & 100{,}00 & 1{,}0000 & 0{,}2500 & 0{,}0400 & 0{,}0100 \\
f(d) & 0{,}9799 & 0{,}8000 & 0{,}6250 & 0{,}3077 & 0{,}1250
\end{array}`,
      },
      {
        heading: 'c) Calcul de la distance de demi-intensité d_{1/2}',
        text: String.raw`On cherche $d > 0$ tel que $f(d) = 0{,}5$, soit $1 + 0{,}2 d + 0{,}05 d^2 = 2$. En multipliant par $20$, on obtient une équation quadratique simple :`,
        latex: String.raw`\begin{aligned}
0{,}05 d^2 + 0{,}2 d - 1 = 0 &\iff d^2 + 4 d - 20 = 0 \\
\Delta' = 2^2 - (-20) = 24 &\implies d_{1/2} = -2 + \sqrt{24} = -2 + 2\sqrt{6} \approx 2{,}899
\end{aligned}`,
      },
    ],
    keyTakeaway:
      'Le terme constant a₀ ≥ 1 dans f(d) = 1 / (a₀ + a₁d + a₂d²) est la garantie mathématique contre la division par zéro et la surexposition lorsque d → 0.',
  },

  // ===========================================================================
  // EXERCICE 5 : Calcul — Loi de Snell-Descartes, angle critique et opacité
  // ===========================================================================
  {
    id: 'ex-ch6-05',
    chapterId: 'ch6',
    number: 5,
    title: 'Loi de Snell-Descartes, angle critique et combinaison de transparence',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    slideRef: 'Diapositives 22–24',
    prompt:
      String.raw`Un rayon lumineux se propageant dans l’air ($n_1 = 1{,}0$) frappe une vitre en verre à faces planes et parallèles ($n_2 = 1{,}5$) sous un angle d’incidence $\theta_1 = 45^\circ$.`,
    subQuestions: [
      String.raw`Rappelez l’origine physique de la déviation d’un rayon réfracté, puis calculez l’angle de réfraction $\theta_2$ à l’entrée dans le verre.`,
      String.raw`Démontrez par la loi de Snell-Descartes que le rayon ressort par la face opposée (passage du verre vers l’air) parallèlement au rayon incident ($\theta_3 = 45^\circ$).`,
      String.raw`Calculez l’angle critique $\theta_c$ à partir duquel un rayon interne voyageant du verre ($n_1 = 1{,}5$) vers l’air ($n_2 = 1{,}0$) subit une **réflexion totale interne**. Que se passe-t-il si un rayon interne arrive sous $\theta = 50^\circ$ ?`,
      String.raw`À la face d’entrée, la surface possède un coefficient de transparence $k_t = 0{,}7$, une intensité réfléchie $I_{refl} = (0{,}8,\; 0{,}8,\; 0{,}8)$ et une intensité transmise $I_{trans} = (0{,}2,\; 0{,}5,\; 0{,}9)$. Calculez le facteur d’opacité et l’intensité combinée $I$.`,
    ],
    hint: String.raw`Utilisez $\sin(\theta_2) = \frac{n_1}{n_2}\sin(\theta_1)$ en vérifiant bien le milieu de départ ($n_1$) et le milieu d’arrivée ($n_2$) à chaque interface. Pour l’angle critique, imposez $\sin(\theta_{\text{sortie}}) = 1$.`,
    solution: [
      {
        heading: 'a) Origine physique et angle de réfraction θ₂ (air → verre)',
        text: String.raw`La déviation de la lumière à travers une interface transparente provient du **changement de vitesse de propagation de la lumière** selon le milieu ($v = c / n$). En appliquant la loi de Snell-Descartes de l’air ($n_1 = 1{,}0$) vers le verre ($n_2 = 1{,}5$) avec $\sin(45^\circ) = \frac{\sqrt{2}}{2} \approx 0{,}7071$ :`,
        latex: String.raw`\sin(\theta_2) = \frac{n_1}{n_2}\sin(\theta_1) = \frac{1{,}0}{1{,}5} \times \frac{\sqrt{2}}{2} = \frac{\sqrt{2}}{3} \approx 0{,}4714 \implies \theta_2 = \arcsin(0{,}4714) \approx 28{,}13^\circ`,
      },
      {
        heading: 'b) Parallélisme du rayon sortant (verre → air)',
        text: String.raw`Les deux faces de la lame étant parallèles, leurs normales sont parallèles : l’angle d’incidence sur la seconde face (dans le verre) est donc égal à $\theta_2$ (angles alternes-internes). À la sortie du verre ($n_2$) vers l’air ($n_1$), la loi de Snell-Descartes donne :`,
        latex: String.raw`\sin(\theta_3) = \frac{n_2}{n_1}\sin(\theta_2) = \frac{n_2}{n_1} \cdot \left(\frac{n_1}{n_2}\sin(\theta_1)\right) = \sin(\theta_1) \implies \theta_3 = \theta_1 = 45^\circ`,
      },
      {
        heading: 'c) Angle critique θ_c et cas θ = 50°',
        text: String.raw`Lors du passage d’un milieu plus réfringent ($n_{\text{verre}} = 1{,}5$) vers un milieu moins réfringent ($n_{\text{air}} = 1{,}0$), la réfraction cesse d’exister dès que $\frac{n_{\text{verre}}}{n_{\text{air}}}\sin\theta_c = 1$ :`,
        latex: String.raw`\sin(\theta_c) = \frac{n_{\text{air}}}{n_{\text{verre}}} = \frac{1{,}0}{1{,}5} = \frac{2}{3} \approx 0{,}6667 \implies \theta_c = \arcsin\!\left(\frac{2}{3}\right) \approx 41{,}81^\circ`,
      },
      {
        heading: 'Conclusion pour θ = 50° et combinaison de transparence (d)',
        text: String.raw`Puisque $50^\circ > \theta_c \approx 41{,}81^\circ$, on trouve $\frac{1{,}5}{1{,}0}\sin(50^\circ) \approx 1{,}149 > 1$ : il n’existe **aucun rayon réfracté** et toute la lumière est réfléchie à l’intérieur du verre (**réflexion totale interne**).
Enfin, pour $k_t = 0{,}7$, le **facteur d’opacité** vaut $1 - k_t = 0{,}3$. Par combinaison linéaire canal par canal :`,
        latex: String.raw`\begin{aligned}
I &= (1 - k_t)\, I_{refl} + k_t\, I_{trans} = 0{,}3\,(0{,}8,\; 0{,}8,\; 0{,}8) + 0{,}7\,(0{,}2,\; 0{,}5,\; 0{,}9) \\
  &= (0{,}24 + 0{,}14,\;\; 0{,}24 + 0{,}35,\;\; 0{,}24 + 0{,}63) = (0{,}38,\; 0{,}59,\; 0{,}87)
\end{aligned}`,
      },
    ],
    keyTakeaway:
      'Vérifiez toujours si le rapport (n₁/n₂) sin(θ₁) dépasse 1 lorsque n₁ > n₂ : dans un programme de Ray Tracing, oublier ce test fait planter arcsin() ou sqrt() au lieu de déclencher une réflexion totale interne.',
  },

  // ===========================================================================
  // EXERCICE 6 : Algorithme & Trace — Arbre binaire de Ray Tracing bottom-up
  // ===========================================================================
  {
    id: 'ex-ch6-06',
    chapterId: 'ch6',
    number: 6,
    title: 'Construction et évaluation bottom-up de l’arbre binaire de tracé de rayon',
    category: 'Algorithme & Trace',
    difficulty: 'difficile',
    estimatedMinutes: 20,
    slideRef: 'Diapositives 26–31',
    prompt:
      String.raw`On reprend la configuration canonique des quatre surfaces **S1, S2, S3, S4** de la diapositive 30 pour un pixel donné. Le rayon primaire issu du point de vue touche **S1** (transparente), qui génère $R_1 \to \text{S3}$ et $T_1 \to \text{S2}$. **S2** (opaque) renvoie $R_2$ hors de la scène ; **S3** (transparente) génère $R_3 \to \text{S4}$ et $T_3$ hors de la scène ; **S4** (opaque) renvoie $R_4$ hors de la scène. L’intensité d’arrière-plan vaut $I_{\text{bg}} = 0{,}10$.`,
    dataTable: {
      caption: 'Paramètres locaux, optiques et facteurs d’atténuation de distance sur les arêtes de l’arbre',
      headers: [
        'Surface',
        'Nature',
        'Rayon d’ombre',
        String.raw`$I_{\text{loc}}$`,
        String.raw`Réflexion ($k_r$, $w_R$)`,
        String.raw`Transmission ($k_t$, $w_T$)`,
      ],
      rows: [
        ['**S1** (racine)', 'Transparente & réfléchissante', 'Dégagé (éclairée)', String.raw`$0{,}25$`, String.raw`$k_r = 0{,}50,\; w(R_1) = 0{,}80$`, String.raw`$k_t = 0{,}40,\; w(T_1) = 0{,}75$`],
        ['**S2**', 'Opaque & réfléchissante', 'Occulté (**dans l’ombre**)', String.raw`$0{,}15$`, String.raw`$k_r = 0{,}50,\; w(R_2) = 0{,}80$`, '— (opaque)'],
        ['**S3**', 'Transparente & réfléchissante', 'Dégagé (éclairée)', String.raw`$0{,}30$`, String.raw`$k_r = 0{,}40,\; w(R_3) = 0{,}75$`, String.raw`$k_t = 0{,}50,\; w(T_3) = 0{,}80$`],
        ['**S4**', 'Opaque & réfléchissante', 'Dégagé (éclairée)', String.raw`$0{,}50$`, String.raw`$k_r = 0{,}40,\; w(R_4) = 0{,}80$`, '— (opaque)'],
      ],
    },
    subQuestions: [
      String.raw`Justifiez la structure de l’arbre binaire correspondant (convention : fils gauche = réfléchi $R$, fils droit = transmis $T$) et expliquez pourquoi les branches $R_2$, $T_3$ et $R_4$ s’arrêtent tandis que S2 et S4 n’ont pas de fils droit.`,
      String.raw`Expliquez pourquoi $I_{\text{loc}}(\text{S2}) = 0{,}15$ est nettement plus faible que $I_{\text{loc}}(\text{S4}) = 0{,}50$ en détaillant le mécanisme du **rayon d’ombre** (*Shadow Ray*).`,
      String.raw`En utilisant la règle d’accumulation $I(\text{nœud}) = I_{\text{loc}} + k_r\, w_R\, I(\text{fils}_R) + k_t\, w_T\, I(\text{fils}_T)$ (où un rayon quittant la scène renvoie $I_{\text{bg}} = 0{,}10$), exécutez l’évaluation **ascendante (*bottom-up*)** pas à pas pour déterminer l’intensité finale du pixel.`,
    ],
    hint: String.raw`Commencez impérativement par les nœuds les plus profonds qui n’ont aucun fils surface (**S4** et **S2**), puis remontez vers **S3**, et terminez à la racine **S1**.`,
    solution: [
      {
        heading: 'a) Topologie de l’arbre binaire et conditions d’arrêt',
        text: String.raw`La racine de l’arbre est **S1** (surface visible la plus proche sur le rayon primaire). Son fils gauche ($R_1$) est **S3** et son fils droit ($T_1$) est **S2**. Le fils gauche de **S3** ($R_3$) est **S4**.
• **Absence de branche droite pour S2 et S4** : ce sont des surfaces **opaques** ($k_t = 0$), qui ne génèrent aucun rayon réfracté ($T_2$ et $T_4$ n’existent pas).
• **Arrêt de $R_2$, $T_3$ et $R_4$** : ces trois rayons quittent la scène sans rencontrer aucune autre surface ; ils retournent donc directement la couleur d’arrière-plan $I_{\text{bg}} = 0{,}10$ (condition d’arrêt par absence d’intersection).`,
        code: {
          language: 'pseudocode',
          content: `            [ S1 ]
           /      \\
        (R1)      (T1)
        /            \\
    [ S3 ]          [ S2 ]
    /    \\          /
 (R3)    (T3)    (R2)
  /        \\      /
[ S4 ]    (bg)  (bg)
 /
(R4)
 /
(bg)`,
        },
      },
      {
        heading: 'b) Rôle du rayon d’ombre sur S2 et S4',
        text: String.raw`Depuis le point d’impact sur chaque surface, on lance un **rayon d’ombre** vers la source lumineuse. Pour **S4**, le segment jusqu’à la source est libre : $I_{\text{loc}}(\text{S4}) = 0{,}50$ inclut l’ambiante **plus** les contributions diffuse et spéculaire directes de Phong. Pour **S2**, un obstacle coupe le rayon d’ombre entre S2 et la source : **S2 est dans l’ombre**, ses termes diffus et spéculaire directs sont annulés, et seule la lumière ambiante ($I_{\text{loc}}(\text{S2}) = 0{,}15$) subsiste.`,
      },
      {
        heading: 'c) Évaluation ascendante (bottom-up) : feuilles S4 et S2',
        text: String.raw`On évalue d’abord les nœuds dont tous les fils sont connus (les feuilles de surfaces **S4** et **S2**) :`,
        latex: String.raw`\begin{aligned}
I(\text{S4}) &= I_{\text{loc}}(\text{S4}) + k_{r4}\, w(R_4)\, I_{\text{bg}} = 0{,}50 + 0{,}40 \times 0{,}80 \times 0{,}10 = 0{,}50 + 0{,}032 = 0{,}5320 \\[4pt]
I(\text{S2}) &= I_{\text{loc}}(\text{S2}) + k_{r2}\, w(R_2)\, I_{\text{bg}} = 0{,}15 + 0{,}50 \times 0{,}80 \times 0{,}10 = 0{,}15 + 0{,}040 = 0{,}1900
\end{aligned}`,
      },
      {
        heading: 'Remontée au nœud interne S3 puis à la racine S1',
        text: String.raw`Connaissant $I(\text{S4}) = 0{,}5320$, on évalue **S3** (transparente et réfléchissante), puis enfin la racine **S1** :`,
        latex: String.raw`\begin{aligned}
I(\text{S3}) &= I_{\text{loc}}(\text{S3}) + k_{r3}\, w(R_3)\, I(\text{S4}) + k_{t3}\, w(T_3)\, I_{\text{bg}} \\
             &= 0{,}30 + 0{,}40 \times 0{,}75 \times 0{,}5320 + 0{,}50 \times 0{,}80 \times 0{,}10 \\
             &= 0{,}30 + 0{,}1596 + 0{,}0400 = 0{,}4996 \\[6pt]
I(\text{S1}) &= I_{\text{loc}}(\text{S1}) + k_{r1}\, w(R_1)\, I(\text{S3}) + k_{t1}\, w(T_1)\, I(\text{S2}) \\
             &= 0{,}25 + 0{,}50 \times 0{,}80 \times 0{,}4996 + 0{,}40 \times 0{,}75 \times 0{,}1900 \\
             &= 0{,}25 + 0{,}19984 + 0{,}05700 = 0{,}50684
\end{aligned}`,
      },
      {
        heading: 'Conclusion sur le pixel final',
        text: String.raw`L’intensité finale affectée au pixel vaut **$I_{\text{pixel}} = I(\text{S1}) \approx 0{,}5068$**. On constate que la surface **S4**, bien que située à deux rebonds de l’observateur, contribue encore à hauteur de $0{,}50 \times 0{,}80 \times 0{,}40 \times 0{,}75 \times 0{,}532 \approx 0{,}064$ au pixel final, illustrant l’atténuation cumulative qui justifie de tronquer l’arbre à une profondeur maximale.`,
      },
    ],
    keyTakeaway:
      'Un arbre de Ray Tracing se construit top-down (de la racine vers les feuilles lors des appels récursifs) mais son intensité s’évalue toujours bottom-up (des feuilles vers la racine lors du retour de récursion).',
  },

  // ===========================================================================
  // EXERCICE 7 : Calcul — Intersection rayon–sphère complète & rebond réfléchi
  // ===========================================================================
  {
    id: 'ex-ch6-07',
    chapterId: 'ch6',
    number: 7,
    title: 'Intersection rayon–sphère (3 régimes) et mise à jour du rayon réfléchi',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 20,
    slideRef: 'Diapositives 32–33',
    prompt:
      String.raw`On considère une sphère $\mathcal{S}$ de centre $P_c = (3, 0, 5)$ et de rayon $r = 5$. Depuis l’origine $P_0 = (0, 0, 0)$, on lance trois rayons de directions unitaires respectives $u_1, u_2, u_3$.`,
    givenLatex: String.raw`P_c = (3, 0, 5), \quad r = 5, \quad P_0 = (0, 0, 0), \qquad u_1 = (0, 1, 0), \quad u_2 = (1, 0, 0), \quad u_3 = (0, 0, 1)`,
    subQuestions: [
      String.raw`Écrivez la forme générale de l’équation du second degré $s^2 + 2 b s + c = 0$ issue de $|P_0 + s u - P_c|^2 - r^2 = 0$ et calculez le terme constant $c$ (commun aux trois rayons).`,
      String.raw`Pour chacun des trois rayons $u_1$, $u_2$ et $u_3$, calculez $b$, le discriminant réduit $\Delta' = b^2 - c$, le nombre d’intersections, la distance $s^*$ du point visible le plus proche, ses coordonnées $P$ et la normale unitaire extérieure $N = \frac{P - P_c}{r}$.`,
      String.raw`Pour le rayon $u_3$, calculez la nouvelle origine $P'_0$ et la direction unitaire $u'$ du **rayon secondaire réfléchi spéculairement** ($u' = u_3 - 2(u_3 \cdot N)N$). Expliquez pourquoi on applique en pratique un léger décalage $P'_0 = P + \varepsilon N$.`,
    ],
    hint: String.raw`Posez $V_c = P_0 - P_c = (-3, 0, -5)$. Pour la réflexion d’un rayon incident $u_3$ (qui arrive **vers** la surface, contrairement au vecteur $L$ de Phong), utilisez $u' = u_3 - 2(u_3 \cdot N)N$ et vérifiez que $\|u'\| = 1$.`,
    solution: [
      {
        heading: 'a) Mise en équation du second degré et constante c',
        text: String.raw`Posons $V_c = P_0 - P_c = (-3, 0, -5)$. Comme les trois vecteurs directeurs sont unitaires ($u \cdot u = 1$), l’équation $|P_0 + s u - P_c|^2 - r^2 = 0$ se développe en $s^2 + 2 b s + c = 0$ avec $b = u \cdot V_c$ et :`,
        latex: String.raw`c = |V_c|^2 - r^2 = \big((-3)^2 + 0^2 + (-5)^2\big) - 5^2 = (9 + 25) - 25 = 9`,
      },
      {
        heading: 'b) Résolution pour u₁ = (0, 1, 0) et u₂ = (1, 0, 0)',
        text: String.raw`• **Rayon 1 ($u_1 = (0, 1, 0)$)** : $b_1 = u_1 \cdot (-3, 0, -5) = 0$. Le discriminant réduit vaut $\Delta'_1 = 0^2 - 9 = -9 < 0$ $\implies$ **aucune intersection** (le rayon manque totalement la sphère).
• **Rayon 2 ($u_2 = (1, 0, 0)$)** : $b_2 = u_2 \cdot (-3, 0, -5) = -3$. Le discriminant réduit vaut $\Delta'_2 = (-3)^2 - 9 = 0$ $\implies$ **une unique intersection (rayon tangent)** en $s^* = -b_2 = 3 > 0$ :`,
        latex: String.raw`P_{(2)} = P_0 + 3 u_2 = (3, 0, 0), \qquad N_{(2)} = \frac{(3, 0, 0) - (3, 0, 5)}{5} = (0, 0, -1)`,
      },
      {
        heading: 'Résolution pour u₃ = (0, 0, 1) (2 intersections)',
        text: String.raw`• **Rayon 3 ($u_3 = (0, 0, 1)$)** : $b_3 = u_3 \cdot (-3, 0, -5) = -5$. Le discriminant réduit vaut $\Delta'_3 = (-5)^2 - 9 = 25 - 9 = 16 = 4^2 > 0$ $\implies$ **deux intersections réelles** :
$$s_1 = 5 - 4 = 1, \qquad s_2 = 5 + 4 = 9.$$
Les deux racines étant strictement positives, la surface visible la plus proche correspond à la **plus petite racine positive** $s^* = s_1 = 1$ :`,
        latex: String.raw`P_{(3)} = P_0 + 1\, u_3 = (0, 0, 1), \qquad N_{(3)} = \frac{(0, 0, 1) - (3, 0, 5)}{5} = \left(-\frac{3}{5},\; 0,\; -\frac{4}{5}\right)`,
      },
      {
        heading: 'c) Calcul exact du rayon secondaire réfléchi u′ et décalage εN',
        text: String.raw`On vérifie bien $\|N_{(3)}\| = \sqrt{\frac{9 + 16}{25}} = 1$. Comme $u_3$ pointe **vers** la surface, le produit scalaire incident vaut $u_3 \cdot N_{(3)} = -\frac{4}{5} < 0$. La direction du rayon réfléchi est :`,
        latex: String.raw`\begin{aligned}
u' &= u_3 - 2(u_3 \cdot N_{(3)}) N_{(3)} = (0, 0, 1) - 2\left(-\frac{4}{5}\right)\left(-\frac{3}{5},\; 0,\; -\frac{4}{5}\right) \\
   &= (0, 0, 1) + \left(-\frac{24}{25},\; 0,\; -\frac{32}{25}\right) = \left(-\frac{24}{25},\; 0,\; -\frac{7}{25}\right)
\end{aligned}`,
      },
      {
        heading: 'Vérification de norme et justification du décalage numérique',
        text: String.raw`On vérifie que $\|u'\|^2 = \frac{24^2 + 7^2}{25^2} = \frac{576 + 49}{625} = 1$ et que $u' \cdot N_{(3)} = \frac{72 + 28}{125} = +\frac{4}{5} = -(u_3 \cdot N_{(3)})$ (symétrie exacte).
**Pourquoi décaler l’origine en $P'_0 = P_{(3)} + \varepsilon N_{(3)}$** (avec $\varepsilon \approx 10^{-4}$) ? À cause des imprécisions en virgule flottante, le point calculé $P_{(3)}$ peut se trouver très légèrement sous la surface réelle de la sphère ; lancer le rayon secondaire exactement depuis $P_{(3)}$ provoquerait une **auto-intersection parasite** immédiate à $s \approx 0$ sur la sphère elle-même (artefact connu sous le nom de *shadow acne* sur les rayons d’ombre).`,
      },
    ],
    keyTakeaway:
      'Toujours vérifier deux signes en intersection rayon–sphère : le signe de Δ′ (0, 1 ou 2 intersections) ET le signe des racines s₁, s₂ (ne jamais retenir une racine s ≤ 0 située derrière l’origine du rayon).',
  },

  // ===========================================================================
  // EXERCICE 8 : Code GLSL — Débogage d'un Fragment Shader de Phong
  // ===========================================================================
  {
    id: 'ex-ch6-08',
    chapterId: 'ch6',
    number: 8,
    title: 'Audit et correction d’un Fragment Shader GLSL de Phong multi-sources',
    category: 'Code GLSL',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    slideRef: 'Diapositives 12–21',
    prompt:
      'Un étudiant a implémenté le modèle de Phong RGB multi-sources avec atténuation dans le fragment shader GLSL ci-dessous, mais le rendu présente de graves défauts visuels (faces éclairées inversées, taches brillantes sur la face sombre, surexposition proche des lampes et couleur ambiante trop lumineuse avec plusieurs sources).',
    codeSnippet: {
      language: 'glsl',
      code: `in vec3 vFragPos;
in vec3 vNormal;   // Interpolée par le rastériseur !
out vec4 FragColor;

uniform vec3 camPos, Ia, Sd, Ss;
uniform float ka, kd, ks, shininess; // shininess = 8.0
uniform vec3 lightPos[4], lightCol[4];
uniform int numLights;

void main() {
    vec3 N = vNormal;
    vec3 V = normalize(camPos - vFragPos);
    vec3 total = vec3(0.0);

    for (int i = 0; i < numLights; i++) {
        vec3 L = normalize(vFragPos - lightPos[i]);
        float d = length(lightPos[i] - vFragPos);
        float att = 1.0 / (d * d);

        vec3 amb = ka * Sd * Ia;
        vec3 diff = kd * Sd * dot(N, L);
        vec3 R = reflect(-L, N);
        vec3 spec = ks * Ss * pow(dot(V, R), shininess);

        total += att * lightCol[i] * (amb + diff + spec);
    }
    FragColor = vec4(total, 1.0);
}`,
    },
    subQuestions: [
      'Identifiez précisément les **5 erreurs conceptuelles ou mathématiques** contenues dans ce shader en les reliant aux équations du cours.',
      'Expliquez l’artefact visuel provoqué par chaque erreur.',
      'Proposez la version corrigée complète du shader utilisant `a0, a1, a2` pour l’atténuation quadratique.',
    ],
    hint: String.raw`Vérifiez dans l’ordre : (1) la norme de ` + '`vNormal`' + String.raw` après interpolation, (2) le sens de ` + '`L`' + String.raw`, (3) le placement de la lumière ambiante, (4) la loi d’atténuation et (5) le clamping de ` + '`dot(N, L)`' + String.raw` et ` + '`dot(V, R)`' + String.raw`.`,
    solution: [
      {
        heading: 'a–b) Inventaire des 5 bugs et de leurs artefacts visuels',
        text: String.raw`1. **Normale ` + '`vNormal`' + String.raw` non renormalisée** : l’interpolation linéaire par le rastériseur entre sommets raccourcit la norme des vecteurs ($\|N\| < 1$), ce qui fausse $N \cdot L = \cos\theta$ et assombrit artificiellement le centre des triangles.
2. **Vecteur ` + '`L`' + String.raw` inversé (` + '`vFragPos - lightPos[i]`' + String.raw`)** : $L$ pointe de la source vers la surface au lieu de **la surface vers la source** (` + '`lightPos[i] - vFragPos`' + String.raw`). Les faces tournées vers la lampe reçoivent un produit scalaire négatif (noir) et les faces arrière s’éclairent !
3. **Absence de troncature ` + '`max(..., 0.0)`' + String.raw` et absence de garde ` + '`NdotL > 0.0`' + String.raw`** : un ` + '`dot(N, L) < 0`' + String.raw` soustrait de la lumière à la somme ; un ` + '`dot(V, R) < 0`' + String.raw` passé à ` + '`pow(..., 8.0)`' + String.raw` produit un comportement indéfini en GLSL (ou une valeur positive parasite) créant des taches spéculaires dans l’ombre.
4. **Terme ambiant ` + '`amb`' + String.raw` placé dans la boucle et multiplié par ` + '`att * lightCol[i]`' + String.raw`** : la lumière ambiante est ajoutée ` + '`numLights`' + String.raw` fois, atténuée par la distance et teintée par chaque lampe, alors qu’elle doit être calculée **une seule fois hors de la boucle** ($k_a S_d I_a$).
5. **Atténuation brute ` + '`1.0 / (d * d)`' + String.raw`** : diverge vers $+\infty$ lorsque $d \to 0$ (brûlure/saturation près des lampes) et chute trop brutalement au loin. Il faut utiliser $f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}$.`,
      },
      {
        heading: 'c) Fragment Shader GLSL corrigé',
        text: String.raw`Voici l’implémentation conforme à l’équation de la diapositive 21 (noter que ` + '`reflect(-L, N)`' + String.raw` reçoit bien le vecteur incident $-L$ orienté vers la surface pour calculer $R = 2(N \cdot L)N - L$) :`,
        code: {
          language: 'glsl',
          content: `uniform float a0, a1, a2; // Constantes d'atténuation quadratique

void main() {
    vec3 N = normalize(vNormal);            // 1. Renormalisation obligatoire
    vec3 V = normalize(camPos - vFragPos);

    // 4. Ambiant unique, hors boucle, jamais atténué
    vec3 total = ka * Sd * Ia;

    for (int i = 0; i < numLights; i++) {
        vec3 toLight = lightPos[i] - vFragPos; // 2. Sens exact : surface -> source
        float d = length(toLight);
        vec3 L = toLight / d;

        // 5. Atténuation quadratique inverse généralisée
        float att = 1.0 / (a0 + a1 * d + a2 * d * d);

        // 3. Clamping strict de N.L et garde pour le spéculaire
        float NdotL = max(dot(N, L), 0.0);
        vec3 diff = kd * Sd * NdotL;

        vec3 spec = vec3(0.0);
        if (NdotL > 0.0) {
            vec3 R = reflect(-L, N);        // R = 2(N.L)N - L
            float RdotV = max(dot(V, R), 0.0);
            spec = ks * Ss * pow(RdotV, shininess);
        }

        total += att * lightCol[i] * (diff + spec);
    }

    FragColor = vec4(clamp(total, 0.0, 1.0), 1.0);
}`,
        },
      },
    ],
    keyTakeaway:
      'En GLSL, pensez toujours à trois réflexes : renormaliser vNormal dans le fragment shader, orienter L = lightPos - fragPos, et passer -L (le rayon incident) à la fonction native reflect(-L, N).',
  },

  // ===========================================================================
  // EXERCICE 9 : Comparaison — Phong vs Ray Tracing & Accélération (BVH/Octree/BSP)
  // ===========================================================================
  {
    id: 'ex-ch6-09',
    chapterId: 'ch6',
    number: 9,
    title: 'Phong vs Ray Tracing : coût d’intersection et structures d’accélération (BVH, Octree, BSP)',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    slideRef: 'Diapositives 26–34',
    prompt:
      'Bien que le tracé de rayon unifie visibilité et éclairement global, son coût de calcul brut est redoutable. On analyse quantitativement ce goulot d’étranglement et les solutions d’accélération présentées en fin de chapitre.',
    subQuestions: [
      'Comparez de manière synthétique le modèle local de Phong et le tracé de rayon récursif sur cinq critères : interactions inter-objets, élimination des parties cachées, ombres portées, réflexions/réfractions multiples et temps de calcul.',
      String.raw`Calculez un ordre de grandeur du nombre de tests d’intersection rayon–triangle en approche naïve pour une image Full HD ($1920 \times 1080$ pixels), une scène de $100\,000$ triangles, $2$ sources lumineuses et un arbre binaire complet sur $3$ niveaux de surfaces ($1$ rayon primaire + $2$ rayons de niveau 2 + $4$ rayons de niveau 3, plus les rayons d’ombre à chaque nœud).`,
      'Expliquez le principe et les différences entre les deux familles de structures d’accélération citées dans le cours : **hiérarchie de volumes englobants (BVH)** et **subdivision spatiale (Octree et BSP)**.',
    ],
    hint: String.raw`Comptez d’abord le nombre maximal de rayons par pixel (rayons de l’arbre binaire + $2$ rayons d’ombre par nœud intersecté), puis multipliez par le nombre de pixels et le nombre de triangles.`,
    solution: [
      {
        heading: 'a) Comparaison Modèle local de Phong vs Tracé de rayon',
        text: String.raw`• **Interactions inter-objets** : nulles en Phong local (chaque point est isolé) ; globales en Ray Tracing (les objets se reflètent, se réfractent et se projettent des ombres).
• **Parties cachées** : absentes de Phong (nécessite un Z-buffer séparé) ; natives en Ray Tracing (plus petite distance positive $s^*$ sur le rayon primaire).
• **Ombres portées** : absentes de Phong pur ; natives en Ray Tracing via les rayons d’ombre.
• **Miroirs & réfraction** : impossibles en Phong pur ; gérés récursivement par l’arbre binaire ($R_k, T_k$ et Snell-Descartes).
• **Coût de calcul** : très faible en Phong (temps réel GPU) ; très élevé en Ray Tracing naïf.`,
      },
      {
        heading: 'b) Estimation du coût naïf en tests d’intersection',
        text: String.raw`1. **Nombre de pixels** : $1920 \times 1080 = 2\,073\,600 \approx 2{,}07 \times 10^6$ pixels.
2. **Rayons par pixel (pire cas)** : un arbre binaire complet de $3$ niveaux contient $1 + 2 + 4 = 7$ nœuds (donc $7$ rayons primaire/secondaires). À chacun de ces $7$ points d’impact, on lance $2$ rayons d’ombre vers les $2$ sources, soit $7 \times 2 = 14$ rayons d’ombre. Total : $7 + 14 = 21$ rayons par pixel.
3. **Nombre total de rayons pour l’image** : $2\,073\,600 \times 21 = 43\,545\,600 \approx 4{,}35 \times 10^7$ rayons.
4. **Tests rayon–triangle en approche naïve ($O(N)$ par rayon)** :`,
        latex: String.raw`N_{\text{tests}} = 43\,545\,600 \times 100\,000 \approx 4{,}35 \times 10^{12} \text{ tests d’intersection par image !}`,
      },
      {
        heading: 'c) Structures d’accélération : BVH vs Subdivision spatiale (Octree, BSP)',
        text: String.raw`Pour éviter ces $4\,350$ milliards de tests, on ramène le coût par rayon de $O(N)$ à $O(\log N)$ grâce aux deux familles de la diapositive 34 :
1. **Hiérarchie de volumes englobants (BVH)** : **partitionnement par objets**. On regroupe hiérarchiquement les primitives dans des volumes simples (sphères, boîtes AABB). Si un rayon ne touche pas le volume d’un nœud, tout le sous-arbre est ignoré d’un seul coup. Chaque objet n’appartient qu’à une feuille, mais les volumes englobants de deux frères peuvent se chevaucher.
2. **Subdivision spatiale** : **partitionnement de l’espace 3D** en cellules disjointes afin de ne tester que les primitives des cellules traversées par le rayon :
   – **Octree** : découpe régulière récursive d’un cube englobant en $8$ octants égaux (simple à construire, adapté aux distributions relativement homogènes).
   – **BSP (*Binary Space Partitioning*)** : découpe binaire par des plans arbitraires orientés librement (très efficace sur des scènes architecturales statiques, mais plus coûteux à construire).`,
      },
    ],
    keyTakeaway:
      'Retenez la distinction fondamentale : la BVH hiérarchise les objets (volumes englobants potentiellement chevauchants), tandis que l’Octree et le BSP partitionnent l’espace 3D en régions disjointes.',
  },
];
