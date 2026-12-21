import type { Chapter } from '../../types/course';

export const ch6: Chapter = {
  id: 'ch6',
  number: 6,
  slug: 'eclairement',
  title: 'Modélisation de l’éclairement',
  shortTitle: 'Éclairement & Ray Tracing',
  subtitle:
    'Du modèle local de Phong (lumière ambiante, réflexion diffuse Lambertienne, réflexion spéculaire, atténuation quadratique et couleur RGB) à la transparence de Snell-Descartes, aux ombres portées et au tracé de rayon récursif (Ray Tracing, arbre binaire, intersection rayon–sphère et structures BVH / Octree / BSP).',
  sourcePdf: '6. Eclairement.pdf',
  slideCount: 34,
  estimatedMinutes: 75,
  keywords: [
    'Photoréalisme',
    'Source ponctuelle',
    'Source distribuée',
    'Lumière ambiante',
    'Réflecteur Lambertien',
    'Loi du cosinus',
    'Modèle de Phong',
    'Réflexion spéculaire',
    'Atténuation quadratique',
    'Composantes RGB',
    'Loi de Snell-Descartes',
    'Transparence',
    'Ombres portées',
    'Tracé de rayon',
    'Ray Tracing',
    'Arbre binaire',
    'Rayon d’ombre',
    'Intersection rayon–sphère',
    'BVH',
    'Octree',
    'BSP',
  ],
  objectives: [
    'Distinguer les sources émettrices et réflectrices, ainsi que les sources ponctuelles et distribuées, et identifier le partage énergétique d’un rayon incident (réflexion, absorption, transmission).',
    String.raw`Maîtriser le modèle d’éclairement local de Phong : composante ambiante ($I_a$), réflexion diffuse Lambertienne ($k_d I_l (N \cdot L)$) et réflexion spéculaire ($k_s I_l (V \cdot R)^n$).`,
    String.raw`Généraliser le modèle de Phong au cas multi-sources avec fonction d’atténuation quadratique $f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}$ et décomposition chromatique RGB ($I_R, I_G, I_B$).`,
    String.raw`Appliquer la loi de Snell-Descartes ($\sin\theta_2 = \frac{n_1}{n_2}\sin\theta_1$), identifier la réflexion totale interne et combiner intensités réfléchie et transmise via le coefficient de transparence $k_t$.`,
    'Comprendre le principe du tracé de rayon inverse (Ray Tracing), construire l’arbre binaire des rayons réfléchis/réfractés, intégrer les rayons d’ombre et évaluer l’arbre de manière ascendante (bottom-up).',
    String.raw`Résoudre analytiquement l’intersection rayon–sphère ($|P_0 + s u - P_c|^2 - r^2 = 0$) et justifier l’emploi des structures d’accélération (BVH, Octree, BSP).`,
  ],
  examChecklist: [
    String.raw`**Normalisation obligatoire des vecteurs** : les égalités $\cos\theta = N \cdot L$ et $\cos\Phi = V \cdot R$ supposent impérativement $\|N\| = \|L\| = \|R\| = \|V\| = 1$ ; de même, $\|u\| = 1$ dans $P = P_0 + s u$ garantit que $s$ mesure la distance euclidienne réelle.`,
    String.raw`**Sens exact du vecteur $L$** : $L$ pointe toujours **du point de la surface vers la source lumineuse** (sens opposé au rayon incident), de sorte que $\theta \in [0^\circ, 90^\circ] \iff N \cdot L \ge 0$.`,
    String.raw`**Troncature (clamping) des produits scalaires négatifs** : si $N \cdot L \le 0$, la source éclaire par-derrière $\Rightarrow$ annuler le diffus **et** le spéculaire ; si $V \cdot R < 0$, remplacer $V \cdot R$ par $0$ avant d’élever à la puissance $n$ (un exposant pair créerait sinon un faux reflet brillant).`,
    String.raw`**Indépendance de la vue** : la composante ambiante ne dépend ni de $N$, ni de $L$, ni de $V$ ; la composante diffuse (réflecteur Lambertien) dépend de $N$ et $L$ mais **pas de $V$** ; seule la composante spéculaire dépend de $V$ via $(V \cdot R)^n$.`,
    String.raw`**Rôle de l’exposant spéculaire $n$ de Phong** : grand $n$ $\Leftrightarrow$ cône de réflexion **étroit** $\Leftrightarrow$ surface **brillante** (tache petite et intense) ; petit $n$ (proche de $1$, comme la craie) $\Leftrightarrow$ cône **large** $\Leftrightarrow$ surface **terne**.`,
    String.raw`**Lumière ambiante hors somme et non atténuée** : dans le modèle multi-sources avec atténuation, le terme $k_a I_a$ (ou $k_a S_{dc} I_{ac}$ en RGB) reste toujours **en dehors** de $\sum_i f(d_i) I_{l_i}(\dots)$.`,
    String.raw`**Attention à la collision de notation sur $n$** dans le support (diapositives 18, 20, 21) : distinguer le nombre de sources (borne de $\sum$) de l’exposant spéculaire de Phong.`,
    String.raw`**Limites de $1/d^2$ vs $f(d)$** : $1/d^2$ varie trop fortement quand $d \to 0$ (divergence) et trop faiblement quand $d$ est grand $\Rightarrow$ utilisation de $f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}$.`,
    String.raw`**Snell-Descartes et transparence** : vérifier le sens du rapport dans $\sin\theta_2 = \frac{n_1}{n_2}\sin\theta_1$, tester l’angle critique $\theta_c = \arcsin(n_2/n_1)$ si $n_1 > n_2$, et retenir que $(1 - k_t)$ est le **facteur d’opacité** dans $I = (1 - k_t) I_{refl} + k_t I_{trans}$.`,
    String.raw`**Tracé de rayon & arbre binaire** : lancer **à l’envers** depuis le point de vue à travers le centre de chaque pixel ; arbre binaire (fils gauche $R$, fils droit $T$) évalué **bottom-up (des feuilles vers la racine)** avec atténuation par la distance ; arrêt par profondeur maximale, source atteinte ou sortie de scène ; ombre testée par **rayon d’ombre**.`,
    String.raw`**Intersection rayon–sphère & accélération** : développer $|P_0 + s u - P_c|^2 - r^2 = 0$, sélectionner la **plus petite racine strictement positive $s > 0$**, en déduire $N = \frac{P - P_c}{r}$, et connaître les deux familles d’accélération du cours : **BVH** et **subdivision spatiale (Octree, BSP)**.`,
  ],
  lab: {
    labId: 'lab-ch6-phong-raytracing',
    title: 'Modèle de Phong & Explorateur de Tracé de Rayon',
    subtitle:
      'Manipulez interactivement les vecteurs N, L, R, V, le lobe spéculaire cosⁿ(Φ) et les courbes d’atténuation f(d), puis explorez en direct un lancer de rayon 2D avec réfraction de Snell-Descartes, rayons d’ombre et arbre binaire évalué bottom-up.',
    slideRefs: 'Diapositives 6–33',
    objectives: [
      'Observer en temps réel l’influence des angles θ, Φ et de l’exposant de brillance n sur le cône spéculaire de Phong et le rendu 3D (ambiant, diffus, spéculaire).',
      'Comparer graphiquement la décroissance brutale de 1/d² avec la courbe réglable f(d) = 1 / (a₀ + a₁d + a₂d²).',
      'Visualiser la loi de Snell-Descartes, l’angle critique de réflexion totale interne et le mélange d’opacité (1 − kₜ).',
      'Suivre la construction récursive de l’arbre binaire de Ray Tracing (Rₖ, Tₖ), les rayons d’ombre et la remontée ascendante (bottom-up) des intensités.',
    ],
  },
  sections: [
    // =========================================================================
    // SECTION 1 : Introduction, photoréalisme et sources de lumière (Diapos 1–5)
    // =========================================================================
    {
      id: 'ch6-introduction-sources',
      title: '1. Photoréalisme et modélisation des sources de lumière',
      slideRange: 'Diapositives 1–5',
      summary:
        'Un rendu 3D réaliste ne se limite pas à projeter une géométrie et à résoudre les parties cachées : il faut modéliser mathématiquement l’interaction physique entre la lumière et les surfaces visibles.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Une fois les objets 3D modélisés (Chapitre 4), transformés et projetés (Chapitre 2), puis filtrés par élimination des parties cachées (Chapitre 5), l’étape décisive vers un affichage réaliste consiste à appliquer un **effet de lumière** sur chaque surface visible. Par définition, un **modèle d’éclairement** (ou modèle d’illumination) est un modèle mathématique permettant de **calculer l’intensité lumineuse (et donc la couleur) en chaque point d’une surface**.`,
        },
        {
          type: 'list',
          title: 'Les deux piliers fondamentaux du photoréalisme en infographie (Diapositive 2)',
          ordered: true,
          items: [
            String.raw`**Une représentation précise de l’objet** : une géométrie fidèle (maillage, courbes, surfaces et normales bien définies).`,
            String.raw`**Une bonne description de l’effet de la lumière** : prise en compte cohérente de la **transparence**, des **textures**, de la **réflexion** et de l’**ombrage**.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Dans une scène réelle ou virtuelle, on distingue **deux principales catégories de sources de lumière** (Diapositive 3). D’une part, les **sources émettrices de lumière** (sources primaires telles qu’une lampe, le soleil ou une flamme) qui produisent leur propre énergie radiante. D’autre part, les **surfaces réflectrices de lumière** (sources secondaires) : tout objet éclairé renvoie une fraction de la lumière reçue vers son voisinage et contribue à éclairer indirectement le reste de la scène.`,
        },
        {
          type: 'paragraph',
          text: String.raw`La **lumière incidente** arrivant en un point d’une surface correspond à la **somme des lumières incidentes** provenant de toutes les sources (primaires et secondaires) de la scène. Lorsqu’un flux lumineux atteint une surface, il se partage selon le principe physique de conservation de l’énergie en **trois phénomènes** :`,
        },
        {
          type: 'list',
          items: [
            String.raw`**Réflexion** : une partie de la lumière est renvoyée dans le milieu d’origine (réflexion diffuse et/ou spéculaire).`,
            String.raw`**Absorption** : une partie est absorbée par le matériau (convertie en énergie thermique ; c’est l’absorption sélective selon la longueur d’onde qui détermine la couleur perçue de l’objet).`,
            String.raw`**Transmission (réfraction)** : dans le cas des matériaux transparents ou translucides (verre, eau, cristal), une partie traverse la surface et se propage dans le second milieu en changeant de direction.`,
          ],
        },
        {
          type: 'table',
          id: 'ch6-table-sources',
          caption: 'Comparaison entre source ponctuelle et source distribuée (Diapositive 4)',
          headers: ['Type de source', 'Définition du cours', 'Géométrie d’émission', 'Usage typique & propriétés'],
          rows: [
            [
              '**Source ponctuelle** (*Point Light*)',
              'Approximation d’une source dont la **dimension est petite par rapport à l’objet** ou dont la **position est très éloignée** de l’objet.',
              'Point géométrique unique sans dimension émettant des rayons de manière isotrope dans toutes les directions.',
              'Ampoule nue, étoile lointaine ; calculs analytiques simples ; produit des **ombres nettes** (*hard shadows*).',
            ],
            [
              '**Source distribuée** (*Area / Distributed Light*)',
              'Modélisée comme une **accumulation d’éclairement de plusieurs sources ponctuelles**.',
              'Ensemble discret (segment, grille ou surface) de points émetteurs contribuant chacun au point éclairé.',
              'Néon, fenêtre, panneau lumineux ; plus coûteux à évaluer ; permet des **ombres douces** (*pénombre*).',
            ],
          ],
        },
        {
          type: 'steps',
          title: 'Entrées et sorties d’un calcul d’éclairement (Diapositive 5)',
          steps: [
            {
              label: 'Entrée 1 — Propriétés optiques de la surface',
              detail: String.raw`Nature du matériau : **opaque** ou **transparent**, **brillant** ou **mat**, rugosité, couleur intrinsèque et coefficients de réflexion ($k_a, k_d, k_s, n, k_t$).`,
            },
            {
              label: 'Entrée 2 — Conditions d’éclairement de l’arrière-plan',
              detail: String.raw`Niveau de **lumière ambiante globale** ($I_a$) représentant l’éclairement de fond uniforme de la scène.`,
            },
            {
              label: 'Entrée 3 — Spécifications des sources de lumière',
              detail: String.raw`Position (ou direction), intensité lumineuse ($I_l$), spectre chromatique RGB et éventuels paramètres d’atténuation.`,
            },
            {
              label: 'Sortie — Position et intensité du point affiché',
              detail: String.raw`Le modèle produit pour chaque point visible ses **coordonnées de position** ainsi que la **valeur de son intensité (couleur)** finale à écrire dans le tampon d’image.`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Fil rouge du chapitre : éclairement local vs éclairement global',
          body: [
            String.raw`Les sections 2 à 4 construisent un **modèle d’éclairement local** (le modèle de **Phong**) : chaque point d’une surface est éclairé uniquement à partir des sources directes et d’une constante ambiante, sans tenir compte des autres objets de la scène (ni ombres portées, ni reflets d’un objet sur un autre).`,
            String.raw`Les sections 5 à 8 franchissent le pas vers l’**éclairement global** avec la transparence (loi de Snell-Descartes), les ombres portées et surtout le **tracé de rayon récursif (*Ray Tracing*)**, qui modélise explicitement les interactions lumineuses entre tous les objets de la scène.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 2 : Lumière ambiante et réflexion diffuse (Diapos 6–12)
    // =========================================================================
    {
      id: 'ch6-ambiante-diffuse',
      title: '2. Lumière ambiante et réflexion diffuse (modèle Lambertien)',
      slideRange: 'Diapositives 6–12',
      summary:
        'De l’éclairement d’arrière-plan uniforme — qui laisse les objets totalement plats — à la loi du cosinus de Lambert qui révèle le relief 3D des surfaces mates grâce au produit scalaire N · L.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Dans une pièce éclairée, même les zones d’un objet qui ne reçoivent pas directement la lumière d’une lampe ne sont pas totalement noires : elles reçoivent de la lumière indirecte ayant rebondi de multiples fois sur les murs, le plafond et les autres meubles. Dans un modèle local qui ne calcule pas ces rebonds, on simule grossièrement cet effet par une **lumière ambiante** (également appelée **lumière d’arrière-plan** ou *background light*, Diapositive 6).`,
        },
        {
          type: 'paragraph',
          text: String.raw`La lumière ambiante est un **éclairement uniforme** qui **ne possède aucune caractéristique spatiale ni directionnelle** : elle frappe identiquement tous les points de la scène, indépendamment de leur position 3D, de l’orientation de leur normale $N$ et de la direction d’observation $V$. Son intensité incidente est représentée par une constante globale notée $I_a$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour modéliser la fraction de cette lumière ambiante renvoyée par une surface, on introduit dans un premier temps (Diapositives 7–8) le **coefficient de réflectivité diffuse** $k_d \in [0, 1]$ :`,
        },
        {
          type: 'list',
          items: [
            String.raw`Si la surface réfléchit fortement la lumière (surface claire), **$k_d$ est proche de $1$** : l’intensité réfléchie est proche de l’intensité incidente.`,
            String.raw`Si la surface absorbe fortement la lumière (surface sombre), **$k_d$ est proche de $0$**.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch6-eq-ambiante',
          title: 'Réflexion diffuse de la lumière ambiante (Diapositives 8 et 12)',
          latex: String.raw`I_{diff,amb} = k_d I_a \qquad \longrightarrow \qquad I_{amb} = k_a I_a`,
          variables: [
            { symbol: String.raw`I_a`, meaning: 'Intensité constante de la lumière ambiante (arrière-plan).' },
            { symbol: String.raw`k_d`, meaning: String.raw`Coefficient de réflectivité diffuse ($k_d \in [0, 1]$), utilisé initialement en diapositive 8.` },
            { symbol: String.raw`k_a`, meaning: String.raw`Coefficient spécifique de réflexion ambiante ($k_a \in [0, 1]$), introduit dès la diapositive 12 pour découpler le réglage ambiant du réglage diffus.` },
          ],
          note: String.raw`La réflexion de la lumière ambiante sert d’approximation à moindre coût des effets de lumière diffuse globale. Employée seule, elle produit toutefois un **ombrage plat sans intérêt** (Diapositive 9) : sur l’illustration de la théière de l’Utah du cours, la théière « sans lumière » est une silhouette gris foncé uniforme, et la théière « avec lumière ambiante seule » devient une silhouette vert vif tout aussi plate (effet *carton découpé*). **Au moins une source ponctuelle ou directionnelle** est donc indispensable pour faire apparaître le volume.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour modéliser la réflexion diffuse produite par une source ponctuelle, le cours s’appuie sur la notion de **réflecteur Lambertien** (Diapositive 10). Un réflecteur Lambertien est une surface mate idéale (comme du plâtre, du papier buvard ou de la craie) dont les micro-irrégularités **dispersent la lumière réfléchie dans toutes les directions du demi-espace avec des intensités égales**. Une conséquence majeure en découle : **la réflexion diffuse est totalement indépendante de la direction de visualisation $V$** (Diapositive 7). Quel que soit l’angle depuis lequel l’observateur regarde un point donné de la surface, il perçoit exactement la même intensité diffuse.`,
        },
        {
          type: 'paragraph',
          text: String.raw`En revanche, la luminosité d’une surface mate dépend fortement de son **orientation par rapport à la source lumineuse** (Diapositive 11). Intuitivement, un même faisceau lumineux de section $A$ éclaire une aire $A$ lorsqu’il arrive perpendiculairement à la surface ($\theta = 0^\circ$), mais s’étale sur une aire plus grande $A / \cos\theta$ lorsqu’il arrive sous un angle d’incidence $\theta$. L’énergie reçue par unité d’aire — et donc l’intensité diffuse réfléchie — est donc proportionnelle à $\cos\theta$ : c’est la **loi du cosinus de Lambert**.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-lambert',
          title: 'Loi du cosinus de Lambert et formulation vectorielle (Diapositives 11–12)',
          latex: String.raw`I_{diff,l} = k_d I_l \cos\theta = k_d I_l (N \cdot L)`,
          variables: [
            { symbol: String.raw`k_d`, meaning: String.raw`Coefficient de réflexion diffuse de la surface ($k_d \in [0, 1]$).` },
            { symbol: String.raw`I_l`, meaning: 'Intensité de la source lumineuse ponctuelle.' },
            { symbol: String.raw`\theta`, meaning: String.raw`Angle d’incidence entre la normale $N$ et la direction vers la source $L$.` },
            { symbol: String.raw`N`, meaning: String.raw`Vecteur **normal unitaire** ($\|N\| = 1$) orienté vers l’extérieur de la surface.` },
            { symbol: String.raw`L`, meaning: String.raw`Vecteur **unitaire** ($\|L\| = 1$) dirigé **du point de la surface vers la source de lumière**.` },
          ],
          note: String.raw`Par définition du produit scalaire euclidien, $N \cdot L = \|N\|\,\|L\|\cos\theta$. Lorsque $N$ et $L$ sont normalisés, $\cos\theta = N \cdot L$ évite tout calcul trigonométrique coûteux.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-ambiant-diffus',
          title: 'Combinaison de la réflexion ambiante et de la réflexion diffuse (Diapositive 12)',
          latex: String.raw`I_{diff} = k_a I_a + k_d I_l (N \cdot L)`,
          variables: [
            { symbol: String.raw`k_a I_a`, meaning: 'Terme ambiant garantissant que les faces non éclairées par la source ne sombrent pas dans le noir absolu.' },
            { symbol: String.raw`k_d I_l (N \cdot L)`, meaning: 'Terme diffus Lambertien révélant le modelé 3D et les dégradés progressifs sur la courbure de l’objet.' },
          ],
          note: String.raw`Sur la théière de l’Utah (Diapositive 12), l’ajout de ce terme diffus fait immédiatement apparaître le relief 3D : les zones faisant face à la source sont vert clair, les zones rasantes s’assombrissent progressivement, et la face arrière demeure vert foncé grâce à $k_a I_a$. L’aspect reste toutefois parfaitement mat, sans aucun reflet brillant.`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Trois vérifications impératives avant d’appliquer N · L',
          body: [
            String.raw`**1. Normalisation** : si un énoncé fournit un vecteur normal non unitaire ou les coordonnées de la source $S$ et du point $P$, calculez systématiquement $L = \frac{S - P}{\|S - P\|}$ et vérifiez $\|N\| = 1$.`,
            String.raw`**2. Orientation de $L$** : $L$ part **de la surface vers la source** ($S - P$, et non $P - S$ !). Avec le sens inversé, on obtiendrait un produit scalaire négatif pour une face pourtant éclairée.`,
            String.raw`**3. Troncature (clamping)** : si $\theta > 90^\circ$, la source est derrière le plan tangent à la surface et $N \cdot L < 0$. En pratique, la contribution diffuse ne pouvant être négative (la lumière ne soustrait pas d’énergie), on calcule toujours $I_{diff,l} = k_d I_l \max(0,\, N \cdot L)$.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 3 : Réflexion spéculaire et modèle de Phong (Diapos 13–17)
    // =========================================================================
    {
      id: 'ch6-speculaire-phong',
      title: '3. Réflexion spéculaire et modèle empirique de Phong',
      slideRange: 'Diapositives 13–17',
      summary:
        'Pour reproduire les reflets brillants dépendant de la position de l’observateur (peau d’une pomme, plastique poli, métal), Bui Tuong Phong propose en 1975 un modèle empirique fondé sur cosⁿ(Φ).',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Observer une **pomme lisse**, une bille en plastique ou un objet métallique révèle des taches lumineuses localisées (*highlights* ou reflets spéculaires) qui se déplacent lorsque l’observateur bouge la tête (Diapositive 13). Contrairement à la réflexion diffuse qui disperse l’énergie uniformément dans toutes les directions, la **réflexion spéculaire** concentre la lumière incidente dans une **direction privilégiée** autour de la direction de réflexion idéale $R$, et **dépend directement de la direction de visualisation $V$**.`,
        },
        {
          type: 'diagram',
          diagramId: 'ch6-phong-vectors',
          title: 'Géométrie des vecteurs de Phong (L, N, R, V) et cône spéculaire',
          caption: String.raw`Les quatre vecteurs unitaires issus du point d’impact : direction vers la source $L$, normale $N$, réflexion spéculaire idéale $R$ (symétrique de $L$ par rapport à $N$, angle $\theta$) et direction vers l’observateur $V$ (écart angulaire $\Phi$ par rapport à $R$). Le cône autour de $R$ est étroit pour une surface brillante (grand $n$) et large pour une surface terne (petit $n$).`,
          slideRef: 'Diapositives 13–15',
        },
        {
          type: 'paragraph',
          text: String.raw`D’après la loi optique de réflexion (Descartes), le rayon réfléchi idéal $R$ appartient au plan défini par $L$ et $N$, et forme avec la normale $N$ un angle de réflexion égal à l’angle d’incidence $\theta$. Bien que la diapositive 13 présente $R$ géométriquement, il est indispensable en exercice de savoir le calculer analytiquement à partir des vecteurs unitaires $N$ et $L$ (*complément mathématique*).`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-vecteur-r',
          title: 'Expression vectorielle du rayon réfléchi idéal R (complément mathématique)',
          latex: String.raw`R = 2(N \cdot L)N - L`,
          variables: [
            { symbol: String.raw`N`, meaning: String.raw`Normale unitaire à la surface ($\|N\| = 1$).` },
            { symbol: String.raw`L`, meaning: String.raw`Vecteur unitaire pointant de la surface vers la source ($\|L\| = 1$).` },
            { symbol: String.raw`R`, meaning: String.raw`Vecteur unitaire de réflexion spéculaire parfaite ($\|R\| = 1$).` },
          ],
          note: String.raw`**Démonstration rapide** : décomposons $L$ en sa projection parallèle à $N$, soit $L_{\parallel} = (N \cdot L)N$, et sa composante tangentielle $L_{\perp} = L - L_{\parallel}$. Le symétrique de $L$ par rapport à $N$ conserve $L_{\parallel}$ et inverse $L_{\perp}$ : $R = L_{\parallel} - L_{\perp} = L_{\parallel} - (L - L_{\parallel}) = 2(N \cdot L)N - L$. Attention en GLSL : la fonction native ` + '`reflect(I, N)`' + String.raw` attend le vecteur incident $I = -L$ (de la source vers la surface) et calcule $I - 2(I \cdot N)N$, ce qui redonne exactement $R = 2(N \cdot L)N - L$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour un miroir parfait, un observateur ne verrait le reflet que s’il était aligné exactement sur $R$ ($\Phi = 0^\circ$). Sur une surface réelle, les micro-imperfections dispersent la lumière réfléchie dans un **intervalle fini (un cône) centré sur $R$** (Diapositive 14) :`,
        },
        {
          type: 'list',
          items: [
            String.raw`**Surface brillante** (métal poli, verre, laque) : l’intervalle angulaire autour de $R$ est **très étroit** $\Rightarrow$ la lumière reste focalisée près de $R$, produisant une tache spéculaire petite, nette et intense.`,
            String.raw`**Surface terne** (craie, bois brut, plastique mat) : l’intervalle angulaire autour de $R$ est **large** $\Rightarrow$ le reflet est très étalé et faiblement contrasté.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Pour reproduire ce comportement sans recourir à une simulation micro-facette coûteuse, le **modèle de Phong** (Bui Tuong Phong, 1975 — Diapositive 15) propose un **modèle empirique** dans lequel l’intensité spéculaire est proportionnelle à $\cos^n \Phi$, où $\Phi$ est l’angle entre $R$ et $V$ et $n$ est le **paramètre (ou exposant) de réflexion spéculaire** (*shininess*).`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour $\Phi \in [0^\circ, 90^\circ]$, on a $\cos\Phi \in [0, 1]$, donc $\cos^n\Phi \in [0, 1]$ : la fonction vaut $1$ lorsque l’observateur est parfaitement aligné sur $R$ ($\Phi = 0^\circ$) et décroît d’autant plus vite vers $0$ que $n$ est grand. Pour un matériau terne comme la **craie**, $n$ est **proche de $1$**. À mesure que **$n$ augmente** ($n \approx 20$ à $100+$ pour un plastique brillant ou un métal, jusqu’à $n \to +\infty$ pour un miroir idéal), l’intervalle utile de $\Phi$ rétrécit fortement et l’objet paraît de plus en plus brillant.`,
        },
        {
          type: 'paragraph',
          text: String.raw`En outre, la physique optique (lois de Fresnel) montre que l’intensité réfléchie spéculairement dépend également de l’**angle d’incidence $\theta$** (Diapositive 16). Le cours introduit à cet effet la fonction / **coefficient de réflexion spéculaire $W(\theta)$** propre à chaque matériau : lorsque $\theta = 90^\circ$ (incidence rasante), **$W(\theta) = 1$** (toute surface réfléchit fortement en incidence rasante), puis lorsque $\theta$ diminue vers l’incidence normale, **$W(\theta)$ tend à diminuer** selon la nature de la surface.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-phong-spec',
          title: 'Intensité de la réflexion spéculaire — Modèle de Phong (Diapositives 15–17)',
          latex: String.raw`I_{spec} = W(\theta)\, I_l \cos^n \Phi = W(\theta)\, I_l (V \cdot R)^n \;\approx\; k_s I_l (V \cdot R)^n`,
          variables: [
            { symbol: String.raw`W(\theta)`, meaning: String.raw`Coefficient spéculaire dépendant de l’incidence ($W(90^\circ) = 1$, décroît quand $\theta$ diminue).` },
            { symbol: String.raw`k_s`, meaning: String.raw`Approximation constante pratique du coefficient de réflexion spéculaire ($k_s \in [0, 1]$).` },
            { symbol: String.raw`I_l`, meaning: 'Intensité de la source lumineuse.' },
            { symbol: String.raw`V`, meaning: String.raw`Vecteur unitaire dirigé du point de la surface **vers l’observateur**.` },
            { symbol: String.raw`R`, meaning: String.raw`Vecteur unitaire de réflexion spéculaire idéale ($\cos\Phi = V \cdot R$).` },
            { symbol: String.raw`n`, meaning: String.raw`Exposant de brillance spéculaire (*shininess* : $n \approx 1$ terne/craie, grand $n$ brillant).` },
          ],
          note: String.raw`En pratique (Diapositive 17), remplacer $W(\theta)$ par une constante $k_s \in [0, 1]$ simplifie grandement les calculs tout en produisant un résultat visuel très convaincant : sur la théière de l’Utah, une tache brillante nette apparaît sur le flanc arrondi et sur le bouton du couvercle. En implémentation, on utilise impérativement $\max(0,\, V \cdot R)^n$ (et l’on force $I_{spec} = 0$ si $N \cdot L \le 0$).`,
        },
        {
          type: 'table',
          id: 'ch6-table-theiere',
          caption: 'Progression des composantes d’éclairement sur la théière de l’Utah (Diapositives 6, 9, 12, 17)',
          headers: [
            'Étape / Composante',
            'Expression',
            String.raw`Dépend de $N$ ?`,
            String.raw`Dépend de $L$ ?`,
            String.raw`Dépend de $V$ ?`,
            'Effet visuel sur la théière',
          ],
          rows: [
            [
              '**Sans lumière** (p. 6)',
              '—',
              'Non',
              'Non',
              'Non',
              'Silhouette gris foncé uniforme, aucune perception de volume.',
            ],
            [
              '**Ambiante seule** (p. 6, 9)',
              String.raw`$k_a I_a$`,
              'Non',
              'Non',
              'Non',
              'Silhouette vert vif totalement plate (ombrage sans relief).',
            ],
            [
              '**+ Diffuse Lambertienne** (p. 12)',
              String.raw`$+ k_d I_l (N \cdot L)$`,
              '**Oui**',
              '**Oui**',
              'Non',
              String.raw`Apparition du volume 3D et des dégradés mats ; zones opposées éclairées par $k_a I_a$.`,
            ],
            [
              '**+ Spéculaire de Phong** (p. 17)',
              String.raw`$+ k_s I_l (V \cdot R)^n$`,
              String.raw`**Oui** (via $R$)`,
              String.raw`**Oui** (via $R$)`,
              '**Oui**',
              'Apparition des taches brillantes concentrées (flanc et couvercle), aspect poli.',
            ],
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 4 : Modèle complet, atténuation quadratique et RGB (Diapos 18–21)
    // =========================================================================
    {
      id: 'ch6-modele-complet-attenuation-rgb',
      title: '4. Modèle complet, atténuation quadratique et couleur RGB',
      slideRange: 'Diapositives 18–21',
      summary:
        'Combinaison des trois composantes pour une ou plusieurs sources lumineuses, correction de la loi d’atténuation en 1/d² par f(d) et extension aux trois canaux chromatiques RGB.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Pour une **seule source lumineuse ponctuelle**, l’intensité totale réfléchie en un point de la surface s’obtient en additionnant l’intensité diffuse (comprenant le terme ambiant) et l’intensité spéculaire (Diapositive 18) : $I = I_{diff} + I_{spec}$. Lorsque la scène comporte **plusieurs sources lumineuses**, leurs contributions directes (diffuse et spéculaire) s’additionnent par linéarité, tandis que le terme ambiant $k_a I_a$, propriété globale unique de la scène, **reste unique et en dehors de la somme**.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-phong-complet-mono-multi',
          title: 'Modèle complet de Phong : mono-source et multi-sources (Diapositive 18)',
          latex: String.raw`\begin{aligned}
I &= k_a I_a + k_d I_l (N \cdot L) + k_s I_l (V \cdot R)^n \\[6pt]
I &= k_a I_a + \sum_{i=1}^{m} I_{l_i}\Big(k_d (N \cdot L_i) + k_s (V \cdot R_i)^{n_s}\Big)
\end{aligned}`,
          variables: [
            { symbol: String.raw`m`, meaning: 'Nombre de sources lumineuses ponctuelles dans la scène.' },
            { symbol: String.raw`I_{l_i}`, meaning: String.raw`Intensité de la $i$-ème source de lumière.` },
            { symbol: String.raw`L_i,\; R_i`, meaning: String.raw`Direction vers la source $i$ et vecteur réfléchi associé ($R_i = 2(N \cdot L_i)N - L_i$).` },
            { symbol: String.raw`n_s`, meaning: String.raw`Exposant de brillance spéculaire de Phong de la surface.` },
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Précision de notation sur le symbole n (Diapositives 18, 20 et 21)',
          body: [
            String.raw`Dans les diapositives 18, 20 et 21 du support de cours, la lettre $n$ est réutilisée à la fois comme borne supérieure de la somme ($\sum_{i=1}^{n}$, nombre de sources) et comme exposant spéculaire de Phong ($(V \cdot R_i)^n$).`,
            String.raw`Il s’agit simplement d’une collision de notation typographique : ces deux grandeurs sont totalement indépendantes. Dans vos copies d’examen et calculs numériques, il est recommandé de distinguer explicitement les deux symboles (par exemple $m$ ou $N_s$ pour le nombre de sources et $n_s$ pour l’exposant de Phong), tout en sachant reconnaître la notation condensée du support.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Dans le modèle précédent, l’intensité reçue d’une source ponctuelle ne dépend pas encore de la distance $d$ qui la sépare de la surface. Or, physiquement, l’énergie radiante émise par une source ponctuelle se répartit sur une sphère de rayon $d$ (d’aire $4\pi d^2$), de sorte que son amplitude par unité de surface décroît selon la **loi en carré inverse $\frac{1}{d^2}$** (Diapositive 19).`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pourtant, le cours souligne qu’en synthèse d’images locale, **l’atténuation pure en $\frac{1}{d^2}$ est trop simple et donne souvent de mauvais résultats visuels** (Diapositive 19), pour deux raisons symétriques :`,
        },
        {
          type: 'list',
          items: [
            String.raw`**Lorsque $d$ est petit**, la variation de $1/d^2$ est **trop grande** : la fonction diverge vers $+\infty$ quand $d \to 0$, ce qui sature (« brûle ») brutalement les objets proches de la lampe.`,
            String.raw`**Lorsque $d$ est grand**, la variation de $1/d^2$ est **trop petite** : après une chute très rapide, l’intensité devient quasi nulle et peu contrastée entre deux plans éloignés, car le modèle local ne simule pas les rebonds indirects qui compensent cette chute dans le monde réel.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch6-eq-attenuation',
          title: 'Fonction d’atténuation quadratique inverse et modèle complet atténué (Diapositive 20)',
          latex: String.raw`f(d) = \frac{1}{a_0 + a_1 d + a_2 d^2}, \qquad I = k_a I_a + \sum_{i=1}^{m} f(d_i)\, I_{l_i}\Big(k_d (N \cdot L_i) + k_s (V \cdot R_i)^{n_s}\Big)`,
          variables: [
            { symbol: String.raw`d_i`, meaning: String.raw`Distance euclidienne entre le point de la surface et la $i$-ème source de lumière.` },
            { symbol: String.raw`a_0`, meaning: String.raw`**Constante d’atténuation** (terme constant) : empêche toute division par zéro quand $d \to 0$ ; si $a_0 = 1$ et $a_1 = a_2 = 0$, il n’y a aucune atténuation ($f(d) = 1$).` },
            { symbol: String.raw`a_1`, meaning: String.raw`**Constante d’atténuation linéaire** : adoucit la décroissance aux distances moyennes.` },
            { symbol: String.raw`a_2`, meaning: String.raw`**Constante d’atténuation quadratique** : restaure une décroissance de type physique aux grandes distances.` },
          ],
          note: String.raw`En pratique, on choisit généralement $a_0 \ge 1$ (ou on borne $f(d) = \min\big(1, (a_0 + a_1 d + a_2 d^2)^{-1}\big)$) afin que le facteur d’atténuation n’amplifie jamais la lumière. Remarquez de nouveau que **la lumière ambiante $k_a I_a$ n’est pas multipliée par $f(d_i)$**.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Enfin, pour rendre une scène en **couleur**, on évalue séparément les **trois composantes RGB** ($I_R, I_G, I_B$) de la lumière réfléchie (Diapositive 21). Le support présente deux paramétrisations équivalentes de la couleur de la surface :`,
        },
        {
          type: 'list',
          ordered: true,
          items: [
            String.raw`**Coefficients distincts par canal** : fixer un triplet de réflectivité diffuse $(k_{dR}, k_{dG}, k_{dB})$ et un triplet de réflexion spéculaire $(k_{sR}, k_{sG}, k_{sB})$ (ainsi qu’un triplet ambiant).`,
            String.raw`**Coefficients scalaires + vecteurs couleur de surface** : conserver les scalaires $k_a, k_d, k_s \in [0, 1]$ et définir un **vecteur couleur diffuse** $S_d = (S_{dR}, S_{dG}, S_{dB})$ et un **vecteur couleur spéculaire** $S_s = (S_{sR}, S_{sG}, S_{sB})$. Sur un plastique ou un diélectrique, le reflet spéculaire prend la couleur de la source lumineuse ($S_s = (1, 1, 1)$), tandis que sur un métal (or, cuivre), $S_s$ est teinté.`,
          ],
        },
        {
          type: 'formula',
          id: 'ch6-eq-phong-rgb',
          title: 'Modèle d’éclairement complet en couleur RGB — exemple du canal bleu et forme générale (Diapositive 21)',
          latex: String.raw`\begin{aligned}
I_B &= k_a S_{dB} I_{aB} + \sum_{i=1}^{m} f(d_i)\, I_{lB_i}\Big(k_d S_{dB} (N \cdot L_i) + k_s S_{sB} (V \cdot R_i)^{n_s}\Big) \\[6pt]
I_c &= k_a S_{dc} I_{ac} + \sum_{i=1}^{m} f(d_i)\, I_{lc_i}\Big(k_d S_{dc} (N \cdot L_i) + k_s S_{sc} (V \cdot R_i)^{n_s}\Big), \quad c \in \{R, G, B\}
\end{aligned}`,
          variables: [
            { symbol: String.raw`S_{dc},\; S_{sc}`, meaning: String.raw`Composante du canal $c \in \{R, G, B\}$ de la couleur diffuse et de la couleur spéculaire de la surface.` },
            { symbol: String.raw`I_{ac},\; I_{lc_i}`, meaning: String.raw`Intensité du canal $c$ de la lumière ambiante et de la $i$-ème source.` },
          ],
          note: String.raw`Observez que la composante ambiante utilise la **couleur diffuse de la surface $S_{dc}$** ($k_a S_{dB} I_{aB}$ dans le cours) : un objet vert éclairé par une lumière ambiante blanche reste vert dans les zones sombres.`,
        },
        {
          type: 'code',
          language: 'glsl',
          title: 'Implémentation GPU (Fragment Shader GLSL) du modèle de Phong RGB multi-sources',
          caption: 'Traduction directe de l’équation de la diapositive 21 en GLSL (lien avec le pipeline programmable du Chapitre 3).',
          highlightLines: [12, 16, 17, 19, 20],
          code: `// Fragment Shader — Modèle de Phong RGB avec atténuation quadratique
vec3 computePhongRGB(vec3 P, vec3 normalIn, vec3 camPos) {
    vec3 N = normalize(normalIn);              // Normale unitaire obligatoire
    vec3 V = normalize(camPos - P);            // Direction vers l'observateur

    // 1. Terme ambiant (hors boucle, jamais atténué, teinté par Sd)
    vec3 color = ka * Sd * Ia;

    // 2. Somme sur les m sources ponctuelles
    for (int i = 0; i < numLights; i++) {
        vec3 toLight = lights[i].pos - P;      // Vers la source (S - P)
        float d = length(toLight);
        vec3 L = toLight / d;                  // Direction unitaire Li

        float att = 1.0 / (a0 + a1 * d + a2 * d * d);
        float NdotL = max(dot(N, L), 0.0);     // Clamping si face arrière

        vec3 diff = kd * Sd * NdotL;
        vec3 R = reflect(-L, N);               // R = 2(N.L)N - L
        float specFactor = (NdotL > 0.0) ? pow(max(dot(V, R), 0.0), ns) : 0.0;
        vec3 spec = ks * Ss * specFactor;

        color += att * lights[i].intensity * (diff + spec);
    }
    return clamp(color, 0.0, 1.0);
}`,
        },
      ],
    },

    // =========================================================================
    // SECTION 5 : Transparence, réfraction et ombrage (Diapos 22–25)
    // =========================================================================
    {
      id: 'ch6-transparence-ombrage',
      title: '5. Transparence, loi de Snell-Descartes et ombrage',
      slideRange: 'Diapositives 22–25',
      summary:
        'Comment la lumière est déviée en traversant une surface transparente (changement de vitesse et loi de Snell-Descartes), comment combiner réflexion et transmission via kₜ, et comment définir les ombres portées.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Lorsqu’une lumière incidente frappe une **surface transparente** (verre, eau, cristal), une partie de son énergie est **réfléchie** et une autre partie est **réfractée** (transmise à travers le matériau, Diapositive 22). La direction du rayon réfracté diffère de celle du rayon incident en raison de **l’effet du matériau sur le changement de vitesse de la lumière** : dans un milieu transparent d’indice optique $n$, la lumière se propage à la vitesse $v = c / n$ (inférieure à sa vitesse $c$ dans le vide).`,
        },
        {
          type: 'diagram',
          diagramId: 'ch6-snell-descartes',
          title: 'Réflexion et réfraction à l’interface entre deux milieux (Loi de Snell-Descartes)',
          caption: String.raw`Un rayon incident $L$ arrive sous un angle $\theta_1$ dans le milieu d’indice $n_1$. Une partie est réfléchie selon $R$ (même angle $\theta_1$), et une partie est transmise/réfractée selon $T$ dans le milieu d’indice $n_2$ sous l’angle $\theta_2$ mesuré par rapport à la normale prolongée $-N$. Ici $n_2 > n_1$, donc $\theta_2 < \theta_1$ (le rayon se rapproche de la normale).`,
          slideRef: 'Diapositive 23',
        },
        {
          type: 'formula',
          id: 'ch6-eq-snell',
          title: 'Loi de Snell-Descartes pour la réfraction (Diapositive 23)',
          latex: String.raw`\sin(\theta_2) = \frac{n_1}{n_2}\,\sin(\theta_1) \qquad \Longleftrightarrow \qquad n_1 \sin(\theta_1) = n_2 \sin(\theta_2)`,
          variables: [
            { symbol: String.raw`n_1,\; n_2`, meaning: String.raw`Indices de réfraction respectifs du milieu incident (milieu 1) et du milieu réfringent/transmis (milieu 2).` },
            { symbol: String.raw`\theta_1`, meaning: String.raw`Angle d’incidence entre la direction incidente $L$ et la normale $N$.` },
            { symbol: String.raw`\theta_2`, meaning: String.raw`Angle de réfraction entre le rayon transmis $T$ et la normale prolongée $-N$ dans le milieu 2.` },
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Orthographe historique et cas de réflexion totale interne',
          body: [
            String.raw`La diapositive 23 comporte une légère coquille orthographique (« Lois de Shnell ») : le nom exact du mathématicien et physicien néerlandais Willebrord Snellius s’écrit **Snell** (en français, on parle de **loi de Snell-Descartes**).`,
            String.raw`**Deux régimes physiques essentiels** : si $n_2 > n_1$ (ex. air $\to$ verre), alors $\frac{n_1}{n_2} < 1$, donc $\theta_2 < \theta_1$ (le rayon transmis existe toujours et se rapproche de la normale). Inversement, si $n_1 > n_2$ (ex. verre $\to$ air), le rayon s’écarte de la normale ($\theta_2 > \theta_1$) et il existe un **angle critique** $\theta_c = \arcsin\!\left(\frac{n_2}{n_1}\right)$ : dès que $\theta_1 > \theta_c$, on obtient $\frac{n_1}{n_2}\sin\theta_1 > 1$ (aucune solution réelle pour $\theta_2$), ce qui correspond à une **réflexion totale interne** (aucun rayon n’est transmis).`,
          ],
          latex: String.raw`\theta_c = \arcsin\!\left(\frac{n_2}{n_1}\right) \quad \text{pour } n_1 > n_2`,
        },
        {
          type: 'table',
          id: 'ch6-table-indices',
          caption: String.raw`Indices de réfraction usuels et angle critique vers l’air ($n_2 \approx 1{,}00$)`,
          headers: [
            'Milieu transparent',
            String.raw`Indice $n$`,
            String.raw`Comportement depuis l’air ($n_1 = 1{,}00$)`,
            String.raw`Angle critique $\theta_c$ vers l’air`,
          ],
          rows: [
            ['Vide', String.raw`$1{,}000$`, String.raw`Référence ($v = c$)`, '—'],
            ['Air (conditions normales)', String.raw`$1{,}0003 \approx 1{,}00$`, 'Déviation négligeable', '—'],
            ['Eau', String.raw`$1{,}33$`, 'Rapprochement modéré de la normale', String.raw`$\approx 48{,}8^\circ$`],
            ['Verre standard (crown)', String.raw`$1{,}50$`, 'Rapprochement net de la normale', String.raw`$\approx 41{,}8^\circ$`],
            ['Diamant', String.raw`$2{,}42$`, 'Très forte déviation (éclat intense)', String.raw`$\approx 24{,}4^\circ$`],
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Une fois connues l’intensité réfléchie $I_{refl}$ et l’intensité transmise $I_{trans}$ en un point d’une surface transparente, on les combine linéairement à l’aide d’un **coefficient de transparence** $k_t \in [0, 1]$ (Diapositive 24).`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-transparence',
          title: 'Combinaison des intensités réfléchie et transmise (Diapositive 24)',
          latex: String.raw`I = (1 - k_t)\, I_{refl} + k_t\, I_{trans}`,
          variables: [
            { symbol: String.raw`k_t`, meaning: String.raw`Coefficient de transparence ($k_t \in [0, 1]$).` },
            { symbol: String.raw`1 - k_t`, meaning: String.raw`**Facteur d’opacité** de la surface ($1 - k_t \in [0, 1]$).` },
            { symbol: String.raw`I_{refl}`, meaning: 'Intensité lumineuse réfléchie par la surface.' },
            { symbol: String.raw`I_{trans}`, meaning: 'Intensité lumineuse transmise (réfractée) à travers la surface.' },
          ],
          note: String.raw`**Cas limites à connaître** : pour $k_t = 0$, le facteur d’opacité vaut $1$ et la surface est **totalement opaque** ($I = I_{refl}$) ; pour $k_t = 1$, l’opacité est nulle et la surface est **totalement transparente** ($I = I_{trans}$) ; pour $0 < k_t < 1$, la surface est semi-transparente (combinaison convexe préservant l’intervalle d’intensité).`,
        },
        {
          type: 'paragraph',
          text: String.raw`Enfin, le cours introduit le principe fondamental du calcul des **ombres portées** (Diapositive 25). Le modèle local de Phong seul ne sait pas si un autre objet s’interpose entre la source lumineuse et le point considéré. La clé conceptuelle consiste à remarquer que **le calcul d’ombre est un problème de visibilité** : on applique les **méthodes d’élimination des parties cachées** (vues au Chapitre 5 : Z-buffer / *Shadow Mapping* ou lancer de rayon) **relativement à la source de lumière**, comme si l’on plaçait une caméra virtuelle à la position de la source.`,
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Critère géométrique d’ombre portée (Diapositive 25)',
          body: [
            String.raw`**Si une surface (ou un point) n’est pas visible depuis la source de lumière**, alors elle se trouve **dans l’ombre** de cette source lumineuse.`,
            String.raw`Concrètement, dans l’équation d’éclairement multi-sources, on supprime les composantes directe diffuse et spéculaire issues de cette source masquée ; le point dans l’ombre ne reste donc éclairé que par la lumière ambiante $k_a I_a$ et par les éventuelles autres sources visibles depuis ce point.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 6 : Tracé de rayon (Ray Tracing) et arbre binaire (Diapos 26–31)
    // =========================================================================
    {
      id: 'ch6-ray-tracing-principe',
      title: '6. Tracé de rayon (Ray Tracing) : principe, récursivité et arbre binaire',
      slideRange: 'Diapositives 26–31',
      summary:
        'Un modèle d’illumination globale unifié qui lance des rayons « à l’envers » depuis l’œil pour traiter simultanément parties cachées, ombres portées, réflexions multiples et réfractions dans un arbre binaire évalué bottom-up.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Le **tracé de rayon** (*Ray Tracing*, Diapositive 26) change radicalement de paradigme par rapport au modèle local de Phong : un observateur perçoit un point sur une surface comme le résultat de **l’interaction de ce point avec les rayons lumineux émanant de partout dans la scène** (éclairement **global**). Son atout décisif est d’**unifier en un seul modèle algorithmique** deux tâches traditionnellement séparées :`,
        },
        {
          type: 'list',
          ordered: true,
          items: [
            String.raw`**L’élimination des parties cachées** : pour chaque pixel, la première surface intersectée le long du rayon identifie directement l’objet visible le plus proche.`,
            String.raw`**L’ombrage dû à l’éclairement direct et global** : ombres portées exactes, reflets miroirs multiples entre objets et réfractions à travers des matériaux transparents.`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Physiquement, la lumière voyage des sources vers les objets puis vers l’œil. Toutefois, suivre les rayons dans ce sens direct serait catastrophiquement inefficace : une infime fraction des milliards de rayons émis par une lampe finit par traverser la pupille de l’observateur. Le tracé de rayon adopte donc le **tracé inverse** (*backward ray tracing*, Diapositive 27) — selon la formule parlante du cours, **« on trace une ligne de visée à l’envers »** : on définit un repère pour localiser les **pixels** sur le plan image, puis on lance un **rayon primaire** depuis le **point de vue** (l’œil) passant par le **centre de chaque pixel**. L’effet d’éclairement accumulé le long de son chemin récursif est ensuite affecté au pixel.`,
        },
        {
          type: 'steps',
          title: 'Cycle récursif du tracé de rayon pour un pixel (Diapositives 28–29)',
          steps: [
            {
              label: '1. Recherche de la surface visible (rayon primaire)',
              detail: String.raw`On teste l’intersection du rayon primaire avec **chaque surface** de la scène. S’il existe une ou plusieurs intersections, on calcule la distance entre le point de vue (ou le pixel) et chaque intersection : **la plus petite distance positive identifie la surface visible**. S’il n’y a **aucune intersection**, l’arbre est vide et le pixel reçoit la couleur de l’**arrière-plan** (Diapositive 31).`,
            },
            {
              label: '2. Naissance des rayons secondaires (réfléchi et réfracté)',
              detail: String.raw`Au point d’impact sur la surface visible, le rayon primaire engendre un **rayon secondaire réfléchi** selon la direction spéculaire $R$. Si la surface est **transparente**, il engendre également un **rayon secondaire réfracté** selon la direction $T$ donnée par la loi de Snell-Descartes.`,
            },
            {
              label: '3. Test d’ombrage par rayon d’ombre (Shadow Ray)',
              detail: String.raw`Depuis chaque point d’intersection, on lance un **rayon d’ombre** vers chaque source de lumière (Diapositive 31). Si un objet opaque intersecte le segment entre le point de la surface et la source lumineuse, ce point est **dans l’ombre** de la source (ses composantes locale diffuse et spéculaire liées à cette source sont annulées).`,
            },
            {
              label: '4. Récursivité et construction de l’arbre binaire',
              detail: String.raw`Le même processus d’intersection est répété récursivement pour chaque rayon secondaire : la surface la plus proche intersectée devient un **nœud fils** d’un **arbre binaire** (fils gauche = rayon réfléchi $R_k$, fils droit = rayon transmis $T_k$) et génère à son tour la génération suivante de rayons secondaires.`,
            },
            {
              label: '5. Conditions d’arrêt de la récursion',
              detail: String.raw`Une branche s’arrête dès que l’une des trois conditions est vérifiée (Diapositive 29) : **(i) la profondeur maximale** fixée a priori est atteinte (évite une boucle infinie entre deux miroirs face à face), **(ii) le rayon touche une source de lumière**, ou **(iii) le rayon quitte la scène sans intersecter aucune surface**.`,
            },
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch6-ray-tracing-tree',
          title: 'Scène S1–S4, trajet des rayons et arbre binaire associé (Diapositive 30)',
          caption: String.raw`Exemple canonique du cours : le rayon primaire frappe **S1** (triangle transparent et réfléchissant), générant $R_1 \to \text{S3}$ (sphère transparente) et $T_1 \to \text{S2}$ (quadrilatère opaque). **S2** renvoie $R_2$ (sortie de scène) ; **S3** génère $R_3 \to \text{S4}$ (quadrilatère opaque) et $T_3$ (sortie) ; **S4** renvoie $R_4$ (sortie) et lance un **rayon d’ombre** vers la source. Les surfaces opaques S2 et S4 n’ont pas de branche droite $T$.`,
          slideRef: 'Diapositive 30',
        },
        {
          type: 'paragraph',
          text: String.raw`Une fois l’arbre binaire construit jusqu’à ses feuilles, l’intensité finale du pixel est calculée par un **parcours ascendant (*bottom-up* / post-ordre)** (Diapositive 31) : **on commence par les feuilles** (qui n’ont plus de fils intersectant une surface), puis on remonte niveau par niveau vers la racine (S1). À chaque remontée, l’intensité renvoyée par un nœud fils est **atténuée par la distance le séparant de sa surface mère** (et pondérée par les coefficients de réflexion ou de transparence de la surface mère) avant d’être ajoutée à l’intensité locale calculée sur la surface mère. L’intensité finale affectée au pixel est ainsi la **somme des intensités locales et récursives atténuées** accumulée à la racine.`,
        },
        {
          type: 'code',
          language: 'pseudocode',
          title: 'Algorithme récursif du Tracé de Rayon (évaluation bottom-up)',
          caption: 'Chaque appel récursif résout d’abord les sous-arbres (fils réfléchi et fils réfracté) avant de sommer leurs intensités atténuées à la contribution locale du nœud courant.',
          highlightLines: [3, 6, 12, 16, 21, 25],
          code: `Fonction TracerRayon(P0, u, profondeur) -> Couleur:
    // Condition d'arrêt 1 : profondeur maximale atteinte
    Si profondeur > PROFONDEUR_MAX Alors Retourner (0, 0, 0)

    // Recherche de l'intersection la plus proche (s > 0 minimal)
    (touche, P, surf, s_min) <- IntersectionPlusProche(P0, u, Scene)

    // Condition d'arrêt 2 : arbre vide / sortie de scène
    Si Non touche Alors Retourner CouleurArrierePlan

    // Condition d'arrêt 3 : intersection directe avec une source lumineuse
    Si surf est SourceLumiere Alors Retourner surf.intensite

    // 1. Calcul de l'éclairement local (Phong + rayons d'ombre)
    I_local <- ka * Ia
    Pour Chaque source S dans Scene.sources Faire:
        Si Non EstDansLOmbre(P + eps*N, S, Scene) Alors
            I_local <- I_local + PhongDirect(P, N, V, S)
    FinPour

    // 2. Branche gauche : rayon secondaire réfléchi R
    I_refl <- (0, 0, 0)
    Si surf.kr > 0 Alors
        u_R <- Reflechir(u, N)
        I_refl <- surf.kr * Attenuer(d_R) * TracerRayon(P + eps*N, u_R, profondeur + 1)

    // 3. Branche droite : rayon secondaire réfracté T (si transparent, Snell-Descartes)
    I_trans <- (0, 0, 0)
    Si surf.kt > 0 Et Non ReflexionTotaleInterne(u, N, n1, n2) Alors
        u_T <- RefracterSnell(u, N, n1, n2)
        I_trans <- surf.kt * Attenuer(d_T) * TracerRayon(P - eps*N, u_T, profondeur + 1)

    // Accumulation bottom-up au retour de récursion
    Retourner I_local + I_refl + I_trans
FinFonction`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Lecture d’un arbre binaire de Ray Tracing en examen',
          body: [
            String.raw`Vérifiez toujours les **quatre règles de cohérence** sur un arbre de tracé de rayon : (1) la racine est la première surface touchée par le rayon primaire ; (2) une surface **opaque** ne peut pas posséder de branche droite $T_k$ ; (3) un rayon qui ne rencontre aucune surface s’arrête sur une feuille vide ($\varnothing$ / arrière-plan) ; (4) l’accumulation numérique s’effectue **toujours des feuilles vers la racine** (*bottom-up*).`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 7 : Équation du rayon et intersection rayon–sphère (Diapos 32–33)
    // =========================================================================
    {
      id: 'ch6-intersection-rayon-sphere',
      title: '7. Équation paramétrique du rayon et intersection rayon–sphère',
      slideRange: 'Diapositives 32–33',
      summary:
        'Modélisation paramétrique d’un rayon 3D, mise à jour récursive de son origine et de sa direction, et résolution complète du second degré pour l’intersection avec une sphère.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Pour calculer géométriquement les points d’impact des rayons primaires, secondaires et d’ombre, on représente tout rayon par une **équation paramétrique** (Diapositive 32) reliant sa position initiale $P_0$, son vecteur directeur unitaire $u$ ($\|u\| = 1$) et la distance $s \ge 0$ parcourue le long du rayon.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-rayon',
          title: 'Équation paramétrique d’un rayon 3D (Diapositive 32)',
          latex: String.raw`P(s) = P_0 + s\, u \qquad (s > 0,\; \|u\| = 1)`,
          variables: [
            { symbol: String.raw`P_0`, meaning: 'Position initiale (origine) du rayon ; pour le rayon primaire, c’est le point de vue.' },
            { symbol: String.raw`u`, meaning: String.raw`Vecteur directeur unitaire du rayon ($\|u\| = 1$ afin que $s$ soit exactement la distance euclidienne).` },
            { symbol: String.raw`s`, meaning: String.raw`Distance algébrique le long du rayon ($s > 0$ devant $P_0$, $s < 0$ derrière l’origine).` },
            { symbol: String.raw`P(s)`, meaning: String.raw`Point courant du rayon situé à la distance $s$ de $P_0$.` },
          ],
          note: String.raw`**Mise à jour récursive (Diapositive 32)** : à chaque intersection validée en un point $P_{\text{int}}$, on met à jour $P_0 \leftarrow P_{\text{int}}$ (en pratique décalé de $+\varepsilon N$ pour un rayon réfléchi/d’ombre ou $-\varepsilon N$ pour un rayon réfracté afin d’éviter l’**auto-intersection numérique** due aux arrondis flottants) et $u \leftarrow R$, $T$ ou $L$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour trouver l’intersection d’un rayon avec une surface donnée, on résout **simultanément l’équation paramétrique du rayon et l’équation de la surface** (Diapositive 32). La **sphère** constitue l’exemple canonique du tracé de rayon (Diapositive 33), car son équation implicite est particulièrement simple : un point $P$ appartient à la sphère de centre $P_c$ et de rayon $r$ si et seulement si sa distance au centre vaut $r$.`,
        },
        {
          type: 'formula',
          id: 'ch6-eq-rayon-sphere',
          title: 'Équation implicite de la sphère et substitution du rayon (Diapositive 33)',
          latex: String.raw`|P - P_c|^2 - r^2 = 0 \quad \xrightarrow{P = P_0 + s u} \quad |P_0 + s u - P_c|^2 - r^2 = 0`,
          variables: [
            { symbol: String.raw`P_c`, meaning: 'Centre de la sphère dans le repère de la scène.' },
            { symbol: String.raw`r`, meaning: String.raw`Rayon strictement positif de la sphère ($r > 0$).` },
            { symbol: String.raw`s`, meaning: 'Inconnue scalaire de l’équation du second degré donnant la ou les distances d’intersection.' },
          ],
        },
        {
          type: 'steps',
          title: 'Résolution complète de l’équation du 2nd degré (complément mathématique pour l’examen)',
          steps: [
            {
              label: 'Étape 1 — Développer le carré scalaire en posant Vc = P0 − Pc',
              detail: String.raw`En notant $V_c = P_0 - P_c$, on développe $(s u + V_c) \cdot (s u + V_c) - r^2 = 0$. Si $u$ est unitaire ($u \cdot u = 1$), l’équation prend la forme réduite normalisée :`,
              latex: String.raw`(u \cdot u)\, s^2 + 2(u \cdot V_c)\, s + (|V_c|^2 - r^2) = 0 \;\xrightarrow{\|u\|=1}\; s^2 + 2 b s + c = 0`,
            },
            {
              label: 'Étape 2 — Identifier les coefficients b, c et le discriminant réduit Δ′',
              detail: String.raw`Avec $b = u \cdot (P_0 - P_c)$ et $c = |P_0 - P_c|^2 - r^2$, le discriminant réduit vaut $\Delta' = b^2 - c$ (le discriminant usuel vaut $\Delta = 4\Delta'$).`,
              latex: String.raw`b = u \cdot (P_0 - P_c), \qquad c = |P_0 - P_c|^2 - r^2, \qquad \Delta' = b^2 - c`,
            },
            {
              label: 'Étape 3 — Discuter selon le signe de Δ′ et les signes des racines',
              detail: String.raw`• **$\Delta' < 0$** : aucune racine réelle $\Rightarrow$ le rayon **ne coupe pas** la sphère.
• **$\Delta' = 0$** : une racine double $s = -b$ $\Rightarrow$ le rayon est **tangent** à la sphère (valide si $s > 0$).
• **$\Delta' > 0$** : deux racines réelles $s_1 = -b - \sqrt{\Delta'}$ et $s_2 = -b + \sqrt{\Delta'}$. On retient toujours la **plus petite racine strictement positive** : si $s_1 > 0$, l’entrée visible est $P(s_1)$ ; si $s_1 < 0 < s_2$, $P_0$ se trouve à l’intérieur de la sphère et le point devant le rayon est $P(s_2)$ ; si $s_1 \le s_2 < 0$, la sphère est derrière l’origine (aucune intersection).`,
              latex: String.raw`s_{1,2} = -b \pm \sqrt{b^2 - c}`,
            },
            {
              label: 'Étape 4 — Calculer le point d’impact P et la normale unitaire extérieure N',
              detail: String.raw`Une fois la distance retenue $s^* > 0$ trouvée, le point d’impact vaut $P = P_0 + s^* u$, et la normale unitaire sortante en $P$ est immédiate (car $\|P - P_c\| = r$) :`,
              latex: String.raw`P = P_0 + s^* u, \qquad N = \frac{P - P_c}{r}`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Exemple numérique rapide : rayon frontal vers une sphère',
          body: [
            String.raw`Soit une sphère de centre $P_c = (0, 0, 5)$ et de rayon $r = 2$, et un rayon issu de $P_0 = (0, 0, 0)$ dans la direction unitaire $u = (0, 0, 1)$.`,
            String.raw`On obtient $V_c = P_0 - P_c = (0, 0, -5)$, donc $b = u \cdot V_c = -5$ et $c = |V_c|^2 - r^2 = 25 - 4 = 21$. Le discriminant réduit vaut $\Delta' = (-5)^2 - 21 = 4 > 0$, d’où $\sqrt{\Delta'} = 2$.`,
            String.raw`Les deux racines sont $s_1 = 5 - 2 = 3$ et $s_2 = 5 + 2 = 7$. La plus petite racine strictement positive est $s^* = 3$, donnant le point visible $P = (0, 0, 3)$ et la normale unitaire extérieure $N = \frac{(0, 0, 3) - (0, 0, 5)}{2} = (0, 0, -1)$, bien orientée vers l’observateur.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 8 : Accélération du Ray Tracing et bilan comparatif (Diapo 34)
    // =========================================================================
    {
      id: 'ch6-acceleration-comparaison',
      title: '8. Coût algorithmique, accélération du Ray Tracing et bilan comparatif',
      slideRange: 'Diapositive 34 & Synthèse',
      summary:
        'Pourquoi le test d’intersection naïf est le goulot d’étranglement du tracé de rayon, et comment la hiérarchie de volumes englobants (BVH) et la subdivision spatiale (Octree, BSP) rendent le rendu praticable.',
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Si le tracé de rayon produit des images d’un photoréalisme remarquable, il souffre d’un **problème fondamental de temps de calcul** (Diapositive 34) : le calcul d’**intersection rayon–surface est très coûteux**. Dans une implémentation naïve, chaque rayon (primaire, réfléchi, réfracté et rayon d’ombre) doit être testé contre l’ensemble des $N_{\text{obj}}$ primitives de la scène. Pour une image HD de $2 \times 10^6$ pixels, une dizaine de rayons par pixel et $10^5$ triangles, cela représente plusieurs milliers de milliards de tests par image !`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour ramener la complexité d’un rayon de $O(N_{\text{obj}})$ à un coût quasi logarithmique $O(\log N_{\text{obj}})$, le cours identifie **deux grandes familles de structures d’accélération** (Diapositive 34) qui évitent de tester les objets manifestement éloignés du rayon :`,
        },
        {
          type: 'list',
          ordered: true,
          items: [
            String.raw`**Hiérarchie de volumes englobants (BVH — *Bounding Volume Hierarchy*)** : on entoure les objets ou groupes d’objets proches par des volumes géométriques très simples à tester (sphères englobantes ou boîtes alignées aux axes AABB), organisés hiérarchiquement en arbre. Si un rayon n’intersecte pas le volume englobant d’un nœud, on **élague d’un seul coup** tous les objets contenus dans son sous-arbre.`,
            String.raw`**Subdivision spatiale** : plutôt que de regrouper les objets, on partitionne récursivement l’**espace 3D** de la scène en régions hiérarchiques afin de ne tester que les surfaces situées dans les cellules effectivement traversées par le rayon. Le cours cite explicitement deux structures déjà rencontrées dans le module :
- **Octree** (Chapitre 4) : subdivision régulière récursive d’un cube englobant en **8 sous-cubes (octants)** selon les trois axes $x, y, z$.
- **BSP (*Binary Space Partitioning*, Chapitre 5)** : partitionnement binaire récursif de l’espace par des **plans hyperplans arbitraires**, bien adaptés aux scènes architecturales et aux polygones orientés.`,
          ],
        },
        {
          type: 'table',
          id: 'ch6-table-acceleration',
          caption: 'Comparaison des structures d’accélération du tracé de rayon (Diapositive 34)',
          headers: ['Structure', 'Approche', 'Géométrie de découpage', 'Avantages', 'Limites principales'],
          rows: [
            [
              '**BVH** (Hiérarchie de volumes englobants)',
              'Partition **par objets**',
              'Volumes simples emboîtés (sphères, boîtes AABB).',
              'S’adapte très bien aux scènes clairsemées ou dynamiques ; chaque primitive n’apparaît qu’une fois.',
              'Les volumes englobants de deux nœuds frères peuvent se chevaucher.',
            ],
            [
              '**Octree**',
              'Subdivision **spatiale** régulière',
              String.raw`Découpage récursif d’un cube en $8$ octants égaux.`,
              'Construction simple, cellules disjointes, parcours ordonné facile de proche en proche.',
              'Profondeur importante si la géométrie est très concentrée localement ; une primitive à cheval est référencée dans plusieurs cellules.',
            ],
            [
              '**BSP** (*Binary Space Partitioning*)',
              'Subdivision **spatiale** adaptative',
              'Plans séparateurs d’orientation quelconque (arbre binaire).',
              'Très efficace sur des environnements polygonaux statiques ; ordre avant-arrière naturel.',
              'Construction plus coûteuse et risque de découpage de polygones traversant un plan séparateur.',
            ],
          ],
        },
        {
          type: 'table',
          id: 'ch6-table-local-vs-raytracing',
          caption: 'Synthèse du chapitre : Modèle local de Phong vs Tracé de rayon (Ray Tracing)',
          headers: ['Critère', 'Modèle d’éclairement local (Phong)', 'Tracé de rayon récursif (Ray Tracing)'],
          rows: [
            [
              '**Type d’illumination**',
              'Locale : chaque point est calculé isolément des autres objets.',
              'Globale : interactions inter-objets (réflexions, réfractions, ombres).',
            ],
            [
              '**Parties cachées**',
              'Non gérées — nécessite un algorithme dédié (ex. Z-buffer, Ch. 5).',
              String.raw`Intégrées nativement (plus petite distance $s > 0$ le long du rayon primaire).`,
            ],
            [
              '**Ombres portées**',
              'Absentes en local pur (demande une passe supplémentaire de type Shadow Map).',
              'Intégrées nativement par **rayons d’ombre** vers chaque source.',
            ],
            [
              '**Miroirs & réfraction**',
              'Impossibles directement (seulement des reflets ponctuels des sources).',
              String.raw`Gérés récursivement par l’**arbre binaire** ($R_k$ et $T_k$ via Snell-Descartes).`,
            ],
            [
              '**Temps de calcul**',
              'Très faible — idéal pour le rendu temps réel GPU.',
              'Très élevé en naïf — requiert **BVH**, **Octree** ou **BSP** (Diapo 34).',
            ],
          ],
        },
      ],
    },
  ],
};
