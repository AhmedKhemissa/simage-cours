import type { CourseExercise } from '../../types/course';

export const exercisesCh7: CourseExercise[] = [
  /* =========================================================================
     EXERCICE 1 : Flocon de Koch — périmètre, aire, dimension & résolution écran
     ========================================================================= */
  {
    id: 'ex-ch7-01',
    chapterId: 'ch7',
    number: 1,
    title: 'Flocon de Koch : croissance géométrique, aire finie et limite de résolution écran',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On construit le **flocon de Koch** en prenant comme initiateur un triangle équilatéral de côté $L_0 = 9\text{ cm}$ (aire initiale $\mathcal{A}_0$) et comme générateur le remplacement de chaque segment par $4$ segments égaux de longueur $s = \frac{1}{3}$. On affiche ensuite ce flocon à l’écran de sorte qu’un côté initial du triangle mesure exactement $800\text{ pixels}$.`,
    givenLatex: String.raw`N_0 = 3, \qquad L_0 = 9\text{ cm}, \qquad N_{\text{gén}} = 4, \qquad s = \frac{1}{3}, \qquad L_{0,\text{écran}} = 800\text{ px}`,
    subQuestions: [
      String.raw`Exprimer en fonction du rang d’itération $k \ge 0$ le nombre total de segments $N_k$, la longueur $\ell_k$ d’un segment et le périmètre total $\mathcal{P}_k$, puis évaluer ces grandeurs pour $k = 0, 1, 2, 3$.`,
      String.raw`Calculer la limite de $\mathcal{P}_k$ quand $k \to +\infty$ et déterminer la dimension fractale $D$ du contour.`,
      String.raw`Montrer que l’aire totale $\mathcal{A}_k$ enfermée par le flocon converge vers une limite finie $\mathcal{A}_\infty = \frac{8}{5}\,\mathcal{A}_0$ et commenter ce paradoxe géométrique.`,
      String.raw`Déterminer l’itération minimale $k_{\max}$ à partir de laquelle un segment projeté passe sous la taille d’un pixel ($\ell_{k,\text{écran}} < 1\text{ px}$). Expliquer pourquoi poursuivre au-delà de $k_{\max}$ est inutile en synthèse d’images.`,
    ],
    hint: String.raw`À chaque itération, chaque segment est remplacé par $4$ segments $3$ fois plus courts (donc le périmètre est multiplié par $\frac{4}{3}$). Pour l’aire, remarquez qu’à l’étape $j \ge 1$ on ajoute $N_{j-1} = 3 \cdot 4^{j-1}$ petits triangles équilatéraux dont l’aire individuelle vaut $\mathcal{A}_0 / 9^j$ (car les longueurs sont divisées par $3^j$). Pour l’écran, résolvez $800 / 3^k < 1$.`,
    solution: [
      {
        heading: 'Formules générales et valeurs pour k = 0, 1, 2, 3',
        text: String.raw`L’initiateur comporte $N_0 = 3$ côtés. Chaque itération remplace chaque segment par $4$ segments de longueur divisée par $3$. Par récurrence immédiate :
        • $k = 0$ : $N_0 = 3$, $\ell_0 = 9\text{ cm}$, $\mathcal{P}_0 = 27\text{ cm}$ ;
        • $k = 1$ : $N_1 = 12$, $\ell_1 = 3\text{ cm}$, $\mathcal{P}_1 = 36\text{ cm}$ ;
        • $k = 2$ : $N_2 = 48$, $\ell_2 = 1\text{ cm}$, $\mathcal{P}_2 = 48\text{ cm}$ ;
        • $k = 3$ : $N_3 = 192$, $\ell_3 = \frac{1}{3}\text{ cm}$, $\mathcal{P}_3 = 64\text{ cm}$.`,
        latex: String.raw`N_k = 3 \cdot 4^k, \qquad \ell_k = L_0 \left(\frac{1}{3}\right)^k, \qquad \mathcal{P}_k = N_k \ell_k = 3 L_0 \left(\frac{4}{3}\right)^k`,
      },
      {
        heading: 'Périmètre limite et dimension fractale D',
        text: String.raw`Comme $\frac{4}{3} > 1$, la suite géométrique $\mathcal{P}_k$ diverge vers $+\infty$. La dimension fractale s’obtient directement par $N S^D = 1$ avec $N = 4$ et $S = \frac{1}{3}$ :`,
        latex: String.raw`\lim_{k \to +\infty} \mathcal{P}_k = +\infty, \qquad D = \frac{\ln 4}{\ln 3} \approx 1{,}2619`,
      },
      {
        heading: 'Convergence de l’aire vers (8/5) A_0',
        text: String.raw`À chaque étape $j \ge 1$, on érige sur chacun des $N_{j-1} = 3 \cdot 4^{j-1}$ segments un triangle équilatéral de côté $L_0 / 3^j$, donc d’aire $(1/3^j)^2 \mathcal{A}_0 = \mathcal{A}_0 / 9^j$. L’aire ajoutée vaut $\Delta\mathcal{A}_j = 3 \cdot 4^{j-1} \frac{\mathcal{A}_0}{9^j} = \frac{1}{3}\left(\frac{4}{9}\right)^{j-1}\mathcal{A}_0$. La série géométrique de raison $q = \frac{4}{9} < 1$ converge :`,
        latex: String.raw`\mathcal{A}_\infty = \mathcal{A}_0 + \frac{1}{3}\mathcal{A}_0 \sum_{m=0}^{+\infty} \left(\frac{4}{9}\right)^m = \mathcal{A}_0 \left(1 + \frac{1/3}{1 - 4/9}\right) = \mathcal{A}_0 \left(1 + \frac{3}{5}\right) = \frac{8}{5}\,\mathcal{A}_0`,
      },
      {
        heading: 'Seuil de résolution écran (critère du sous-pixel)',
        text: String.raw`Un segment à l’itération $k$ mesure $\ell_{k,\text{écran}} = \frac{800}{3^k}\text{ px}$. On cherche le plus petit entier $k$ tel que $3^k > 800$ :
        • Pour $k = 6$ : $3^6 = 729 \implies \ell_{6,\text{écran}} = \frac{800}{729} \approx 1{,}097\text{ px} > 1\text{ px}$ ($N_6 = 12\,288$ segments) ;
        • Pour $k = 7$ : $3^7 = 2\,187 \implies \ell_{7,\text{écran}} = \frac{800}{2187} \approx 0{,}366\text{ px} < 1\text{ px}$ ($N_7 = 49\,152$ segments).
        Ainsi **$k_{\max} = 7$** est le seuil au-delà duquel chaque segment est strictement inférieur à un pixel : toute itération supplémentaire multiplie par $4$ le nombre de primitives traitées par le pipeline graphique sans apporter aucun détail discernable à l’écran.`,
        latex: String.raw`\frac{800}{3^k} < 1 \iff 3^k > 800 \iff k > \frac{\ln 800}{\ln 3} \approx 6{,}085 \implies k_{\max} = 7`,
      },
    ],
    keyTakeaway: String.raw`Le flocon de Koch illustre simultanément un **paradoxe mathématique** (contour de longueur infinie enfermant une aire finie $\frac{8}{5}\mathcal{A}_0$) et une **contrainte pratique fondamentale** de la diapositive 5 : en infographie, la récursion est bornée par le **nombre d’itérations** et la **résolution de l’écran**.`,
    slideRef: 'Diapositives 5, 7 & 20',
  },

  /* =========================================================================
     EXERCICE 2 : Calculs de dimensions fractales & piège Koch 3D vs Sierpiński 3D
     ========================================================================= */
  {
    id: 'ex-ch7-02',
    chapterId: 'ch7',
    number: 2,
    title: 'Calculs de dimensions fractales uniformes et piège Koch 3D vs Tétraèdre de Sierpiński',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère cinq objets fractals auto-similaires à facteur d’échelle uniforme $S$, dont les paramètres de subdivision sont regroupés dans le tableau ci-dessous. La cinquième courbe (« courbe de Koch quadratique ») remplace chaque segment par un créneau carré formé de $5$ segments de longueur $1/3$.`,
    dataTable: {
      caption: 'Paramètres de subdivision des cinq fractales à analyser',
      headers: ['Objet fractal', 'Espace', 'Copies $N$', 'Facteur d’échelle $S$'],
      rows: [
        ['Triangle de Sierpiński', '2D', String.raw`$3$`, String.raw`$1/2$`],
        ['Tapis de Sierpiński', '2D', String.raw`$8$`, String.raw`$1/3$`],
        ['Éponge de Menger', '3D', String.raw`$20$`, String.raw`$1/3$`],
        ['Tétraèdre de Sierpiński', '3D', String.raw`$4$`, String.raw`$1/2$`],
        ['Surface fractale tétraédrique (Koch 3D)', '3D', String.raw`$6$`, String.raw`$1/2$`],
        ['Courbe de Koch quadratique', '2D', String.raw`$5$`, String.raw`$1/3$`],
      ],
    },
    subQuestions: [
      String.raw`Rappeler comment la formule $D = \frac{\ln N}{\ln(1/S)}$ se déduit par analogie avec la subdivision d’un segment, d’un carré et d’un cube euclidiens.`,
      String.raw`Calculer la valeur exacte (en $\ln$) puis approchée à $10^{-4}$ de la dimension fractale $D$ pour chacun des six objets du tableau.`,
      String.raw`Expliquer géométriquement pourquoi le **tétraèdre de Sierpiński** possède exactement $D = 2$ alors que la **surface fractale tétraédrique (Koch 3D)** — pourtant construite sur le même initiateur avec le même facteur $S = \frac{1}{2}$ — atteint $D \approx 2{,}5850$.`,
      String.raw`Classer les six objets par ordre croissant de dimension fractale et interpréter ce classement vis-à-vis de la notion d’irrégularité.`,
    ],
    hint: String.raw`Vérifiez toujours que $D = \frac{\ln N}{\ln(1/S)}$ vérifie $D > 1$ pour une courbe connexe plane et $D \in [2, 3[$ pour une surface/volume fractal 3D. Pour la comparaison tétraédrique, comptez soigneusement les sous-éléments conservés dans chaque construction (retrait de l’octaèdre central vs extrusion d’un petit tétraèdre sur chaque face).`,
    solution: [
      {
        heading: 'Analogie euclidienne et formule de similitude',
        text: String.raw`Pour $s = \frac{1}{2}$, un segment ($\mathrm{Dim}=1$) se découpe en $n = 2 = 2^1$ sous-segments, un carré ($\mathrm{Dim}=2$) en $n = 4 = 2^2$ sous-carrés et un cube ($\mathrm{Dim}=3$) en $n = 8 = 2^3$ sous-cubes. Dans tous les cas, $n \cdot s^{\mathrm{Dim}} = 1$. En étendant cette loi à une fractale auto-similaire uniforme ($N S^D = 1$) et en prenant le logarithme népérien : $\ln N + D \ln S = 0 \iff D = \frac{\ln N}{\ln(1/S)}$.`,
        latex: String.raw`N S^D = 1 \iff D = \frac{\ln N}{\ln(1/S)}`,
      },
      {
        heading: 'Calculs détaillés des six dimensions fractales',
        text: String.raw`En appliquant directement $D = \frac{\ln N}{\ln(1/S)}$ pour chaque ligne du tableau :`,
        latex: String.raw`\begin{aligned}
D_{\text{Koch quad.}} &= \frac{\ln 5}{\ln 3} \approx 1{,}4650, &
D_{\text{Tri. Sierp.}} &= \frac{\ln 3}{\ln 2} \approx 1{,}5850, \\
D_{\text{Tapis Sierp.}} &= \frac{\ln 8}{\ln 3} \approx 1{,}8928, &
D_{\text{Tétra. Sierp.}} &= \frac{\ln 4}{\ln 2} = 2{,}0000, \\
D_{\text{Koch 3D}} &= \frac{\ln 6}{\ln 2} \approx 2{,}5850, &
D_{\text{Menger}} &= \frac{\ln 20}{\ln 3} \approx 2{,}7268
\end{aligned}`,
      },
      {
        heading: 'Distinction géométrique cruciale : Tétraèdre de Sierpiński vs Koch 3D',
        text: String.raw`Bien que les deux objets partent d’un tétraèdre et réduisent les arêtes par $S = \frac{1}{2}$, leurs générateurs sont fondamentalement différents :
        • **Tétraèdre de Sierpiński (Diapo 12)** : c’est une construction **soustractive en volume** ; on retire l’octaèdre central et l’on ne garde que **$N = 4$** sous-tétraèdres aux sommets. Son volume chute en $(4/8)^k = (1/2)^k \to 0$ tandis que l’aire totale des faces reste constante : sa dimension vaut exactement $D = \frac{\ln 4}{\ln 2} = 2$ (comme une surface !).
        • **Surface fractale tétraédrique / Koch 3D (Diapos 13 & 21)** : c’est une construction **additive sur les faces** ; chaque face triangulaire découpée en $4$ triangles de côté $1/2$ voit son triangle central remplacé par les $3$ faces latérales d’un petit tétraèdre saillant, soit **$N = 3 + 3 = 6$** triangles d’échelle $1/2$. La surface se hérisse vers l’espace 3D (son aire diverge en $(6/4)^k = (3/2)^k \to +\infty$), faisant bondir la dimension au-delà de $2$ jusqu’à $D = \frac{\ln 6}{\ln 2} \approx 2{,}5850$.`,
      },
      {
        heading: 'Classement et interprétation physique',
        text: String.raw`Par ordre croissant : Koch quadratique ($1{,}4650$) $<$ Triangle de Sierpiński ($1{,}5850$) $<$ Tapis de Sierpiński ($1{,}8928$) $<$ Tétraèdre de Sierpiński ($2{,}0000$) $<$ Surface tétraédrique Koch 3D ($2{,}5850$) $<$ Éponge de Menger ($2{,}7268$). Conformément à la diapositive 17, cette hiérarchie reflète directement la densité de remplissage et l’irrégularité spatiale : l’éponge de Menger, perforée dans les trois directions, se rapproche davantage d’un volume ($3$) que la surface de Koch 3D.`,
      },
    ],
    keyTakeaway: String.raw`**Piège numéro 1 d’examen** : ne confondez jamais le **tétraèdre de Sierpiński** ($N = 4, S = 1/2 \implies D = 2$) et la **surface tétraédrique de la diapositive 21** ($N = 6, S = 1/2 \implies D \approx 2{,}5850$). Vérifiez toujours si le générateur *évide* le solide ou *extrude* des pointes sur ses faces.`,
    slideRef: 'Diapositives 10–13 & 18–21',
  },

  /* =========================================================================
     EXERCICE 3 : Dimension fractale à facteurs d'échelle hétérogènes
     ========================================================================= */
  {
    id: 'ex-ch7-03',
    chapterId: 'ch7',
    number: 3,
    title: 'Dimension fractale à facteurs d’échelle hétérogènes (équation de Moran)',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt: String.raw`Un objet fractal auto-similaire déterministe est construit à chaque itération en remplaçant la forme courante par $4$ sous-copies disjointes : **une** copie réduite d’un facteur $S_1 = \frac{1}{2}$ et **trois** copies réduites d’un facteur $S_2 = S_3 = S_4 = \frac{1}{4}$.`,
    givenLatex: String.raw`S_1 = \frac{1}{2}, \qquad S_2 = S_3 = S_4 = \frac{1}{4}`,
    subQuestions: [
      String.raw`Écrire l’équation générale permettant de déterminer la dimension fractale $D$ de cet objet et justifier pourquoi cette équation admet une unique solution réelle strictement positive.`,
      String.raw`En effectuant le changement de variable $X = \left(\frac{1}{2}\right)^D$, ramener l’équation à un polynôme du second degré en $X$ et la résoudre exactement.`,
      String.raw`En déduire la valeur exacte puis une valeur approchée à $10^{-4}$ de la dimension fractale $D$.`,
      String.raw`Que devient la dimension $D$ si le générateur ne comporte qu’une copie de facteur $S_1 = \frac{1}{2}$ et **deux** copies de facteur $S_2 = S_3 = \frac{1}{4}$ ? Interpréter géométriquement le résultat.`,
    ],
    hint: String.raw`Remarquez que $\left(\frac{1}{4}\right)^D = \left(\left(\frac{1}{2}\right)^2\right)^D = \left(\left(\frac{1}{2}\right)^D\right)^2 = X^2$. Comme $X = (1/2)^D > 0$, ne conservez que la racine strictement positive du trinôme, puis isolez $D = \frac{\ln(1/X)}{\ln 2}$.`,
    solution: [
      {
        heading: 'Mise en équation et unicité de la solution',
        text: String.raw`D’après la diapositive 19, lorsque les facteurs d’échelle sont différents, la dimension fractale $D$ satisfait $\sum_{k=1}^{n} S_k^D = 1$. La fonction $f(D) = \left(\frac{1}{2}\right)^D + 3\left(\frac{1}{4}\right)^D$ est continue et strictement décroissante sur $[0, +\infty[$, avec $f(0) = 1 + 3 = 4 > 1$ et $\lim_{D\to+\infty} f(D) = 0$. Par le théorème des valeurs intermédiaires, il existe une **unique solution $D > 0$**.`,
        latex: String.raw`\left(\frac{1}{2}\right)^D + 3\left(\frac{1}{4}\right)^D = 1`,
      },
      {
        heading: 'Changement de variable et résolution du trinôme',
        text: String.raw`Posons $X = \left(\frac{1}{2}\right)^D > 0$. Comme $\left(\frac{1}{4}\right)^D = \left(\frac{1}{2}\right)^{2D} = X^2$, l’équation devient $X + 3X^2 = 1$, soit $3X^2 + X - 1 = 0$. Le discriminant vaut $\Delta = 1^2 - 4(3)(-1) = 13 > 0$. Les deux racines sont $\frac{-1 - \sqrt{13}}{6} < 0$ (à rejeter car $X > 0$) et :`,
        latex: String.raw`3X^2 + X - 1 = 0 \implies X = \frac{-1 + \sqrt{13}}{6} \approx \frac{-1 + 3{,}60555}{6} \approx 0{,}43426`,
      },
      {
        heading: 'Calcul de la dimension fractale D',
        text: String.raw`De $\left(\frac{1}{2}\right)^D = X$, on tire $2^{-D} = X \iff D \ln 2 = -\ln X = \ln(1/X)$, d’où :`,
        latex: String.raw`D = \frac{\ln\!\left(\dfrac{6}{\sqrt{13} - 1}\right)}{\ln 2} \approx \frac{\ln(2{,}30278)}{\ln 2} \approx \frac{0{,}83412}{0{,}69315} \approx 1{,}2034`,
      },
      {
        heading: 'Variante à 1 copie de 1/2 et 2 copies de 1/4',
        text: String.raw`L’équation devient $2X^2 + X - 1 = 0$, de discriminant $\Delta = 1 + 8 = 9 = 3^2$. La racine positive est $X = \frac{-1 + 3}{4} = \frac{1}{2}$, donc $\left(\frac{1}{2}\right)^D = \frac{1}{2} \implies D = 1$. Géométriquement, cela correspond à découper un segment de longueur $1$ en une moitié ($1/2$) et deux quarts ($1/4 + 1/4$) alignés sans aucun repli : $\frac{1}{2} + \frac{1}{4} + \frac{1}{4} = 1$, l’objet reste un simple segment euclidien de dimension $1$ !`,
        latex: String.raw`2X^2 + X - 1 = 0 \implies X = \frac{1}{2} \implies D = 1`,
      },
    ],
    keyTakeaway: String.raw`Savoir résoudre $\sum_{k=1}^{n} S_k^D = 1$ par changement de variable (quand les $S_k$ sont des puissances d’une même base, comme $1/2$ et $1/4$ ou $1/3$ et $1/9$) est un grand classique des exercices d’examen. Dans le cas général (ex. $S_1 = 1/2$, $S_2 = 1/3$), on recourt à une méthode numérique (dichotomie ou Newton-Raphson).`,
    slideRef: 'Diapositive 19',
  },

  /* =========================================================================
     EXERCICE 4 : Comparaison auto-similaires det/stat vs auto-affines
     ========================================================================= */
  {
    id: 'ex-ch7-04',
    chapterId: 'ch7',
    number: 4,
    title: 'Fractales auto-similaires déterministes, statistiques et auto-affines',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt: String.raw`Dans la modélisation procédurale des environnements naturels, le cours distingue trois approches fractales géométriques ou stochastiques : les **fractales auto-similaires déterministes**, les **fractales auto-similaires statistiques** et les **fractales auto-affines**.`,
    subQuestions: [
      String.raw`Expliquer comment on transforme une fractale auto-similaire déterministe en une fractale auto-similaire statistique (citer les trois leviers du cours) et justifier le gain obtenu pour modéliser une forêt de fractales.`,
      String.raw`Préciser la différence géométrique fondamentale entre une fractale **auto-similaire** et une fractale **auto-affine**, et expliquer pourquoi cette différence est indispensable pour synthétiser un terrain montagneux.`,
      String.raw`Décrire le rôle du **mouvement brownien** et de la **marche aléatoire** dans la génération de profils 1D et de terrains 2D, et indiquer comment le paramètre de Hurst $H$ relie l’anisotropie d’échelle à la dimension fractale ($D_{1\mathrm{D}} = 2 - H$, $D_{2\mathrm{D}} = 3 - H$).`,
    ],
    hint: String.raw`Reliez la notion d’isotropie (même facteur $s$ selon $x, y, z$) à l’autosimilarité et celle d’anisotropie (facteurs $s_x, s_y, s_z$ distincts, avec mise à l’échelle verticale $r^H$ pour un facteur horizontal $r$) à l’auto-affinité.`,
    solution: [
      {
        heading: 'Passage du déterministe au statistique (Diapositives 14–16)',
        text: String.raw`Une fractale auto-similaire déterministe reproduit exactement le même générateur à chaque étape, ce qui engendre une symétrie artificielle et un effet de clonage dès que l’on duplique des arbres ou des plantes dans une scène. Pour obtenir une **fractale auto-similaire statistique**, on injecte de l’aléatoire à trois niveaux :
        1. **Le choix du générateur** (sélection aléatoire d’un motif ou de son orientation intérieur/extérieur) ;
        2. **Les coordonnées de déplacement** des sommets intermédiaires ;
        3. **Le facteur d’échelle** $s$ d’une subdivision à l’autre.
        Les sous-parties ne sont plus superposables à l’identique mais conservent les mêmes propriétés statistiques (distribution des longueurs, rugosité moyenne). Dans une **forêt de fractales** (Diapo 16), un seul algorithme engendre alors des dizaines d’arbres et de fougères tous singuliers.`,
      },
      {
        heading: 'Auto-similaire (isotrope) vs Auto-affine (anisotrope)',
        text: String.raw`Une fractale **auto-similaire** emploie une transformation de similitude **isotrope** : toutes les directions spatiales subissent le même facteur d’échelle $s$. À l’inverse, une fractale **auto-affine** (Diapo 22) emploie **différents facteurs d’échelle** selon les axes ($s_x, s_y, s_z$ distincts). Pour un terrain montagneux $z = h(x, y)$, l’altitude $z$ ne se comporte pas comme une distance horizontale $(x, y)$ : si l’on réduit une carte horizontale d’un facteur $r$, les dénivelés ne diminuent pas nécessairement dans le même rapport $r$ (sans quoi des chaînes de montagnes à grande échelle deviendraient des pics verticaux irréalistes ou des plaines plates). C’est pourquoi les fractales auto-affines sont privilégiées pour les **terrains, nuages et étendues d’eau**.`,
      },
      {
        heading: 'Mouvement brownien, marche aléatoire et contrôle de la rugosité',
        text: String.raw`La construction des fractales auto-affines (Diapo 23) s’appuie sur la **marche aléatoire** et le **mouvement brownien** (1D pour une ligne de crête, 2D pour une surface de terrain $z = h(x, y)$). Pour un mouvement brownien fractionnaire de paramètre de Hurst $H \in ]0, 1[$ (avec $H = \frac{1}{2}$ pour le brownien standard), multiplier l’échelle horizontale par $r$ multiplie statistiquement les variations d’altitude par $r^H \neq r$ (invariance auto-affine). La dimension fractale vaut alors $D_{1\mathrm{D}} = 2 - H$ en 1D ($1{,}5$ pour $H = 0{,}5$) et $D_{2\mathrm{D}} = 3 - H$ pour une surface 2D ($2{,}5$ pour $H = 0{,}5$) : diminuer $H$ augmente $D$ et rend le relief plus accidenté.`,
        latex: String.raw`B(r\,t) \stackrel{d}{=} r^H B(t) \quad (H \neq 1), \qquad D_{1\mathrm{D}} = 2 - H, \qquad D_{2\mathrm{D}} = 3 - H`,
      },
    ],
    keyTakeaway: String.raw`Retenez le triptyque d’orientation à l’examen : **arbres / fougères / côtes** $\longrightarrow$ auto-similaire (statistique pour le réalisme) ; **terrains / nuages / eau** $\longrightarrow$ **auto-affine** (facteurs d’échelle anisotropes + mouvement brownien).`,
    slideRef: 'Diapositives 6, 14–16 & 22–23',
  },

  /* =========================================================================
     EXERCICE 5 : Trace d'itérations complexes (Mandelbrot & Julia)
     ========================================================================= */
  {
    id: 'ex-ch7-05',
    chapterId: 'ch7',
    number: 5,
    title: 'Trace d’itérations complexes pour Mandelbrot et Julia',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 18,
    prompt: String.raw`On considère la transformation quadratique complexe $F(z) = z^2 + c$ définissant les fractales *self-squaring* (Diapositives 24 à 26), avec le critère d’échappement $|z_k|^2 = x_k^2 + y_k^2 > 4$.`,
    givenLatex: String.raw`z_k = x_k + i y_k, \qquad c = c_x + i c_y, \qquad z_{k+1} = z_k^2 + c`,
    subQuestions: [
      String.raw`Établir les deux équations réelles donnant $(x_{k+1}, y_{k+1})$ en fonction de $(x_k, y_k)$ et $(c_x, c_y)$.`,
      String.raw`**Test d’appartenance à Mandelbrot** ($z_0 = 0$) : calculer les premiers itérés (jusqu’à $k = 5$ ou jusqu’à dépassement de $|z_k|^2 > 4$) pour les trois paramètres $c_1 = -1$, $c_2 = i$ et $c_3 = 0{,}5 + 0{,}5i$. Conclure pour chacun si $c_j \in \mathcal{M}$.`,
      String.raw`**Test dans l’ensemble de Julia** pour $c = (-1{,}3,\; 0)$ (premier exemple de la diapositive 25) : calculer $z_1, z_2, z_3$ (et $|z_k|^2$) en partant de $z_0 = 1 + 0i$, puis en partant de $z_0 = 0 + 1i$. Que peut-on conclure sur chacun de ces deux points ?`,
    ],
    hint: String.raw`Développez $(x_k + i y_k)^2 = x_k^2 - y_k^2 + 2 i x_k y_k$ en veillant à ne pas oublier le signe « $-$ » devant $y_k^2$ (car $i^2 = -1$) ! Attention en calculant $z_1$ à partir de $z_0 = 0 + 1i$ : $(i)^2 = -1$, donc la partie réelle passe immédiatement à $-1 - 1{,}3 = -2{,}3$.`,
    solution: [
      {
        heading: 'Formules réelles de récurrence',
        text: String.raw`En remplaçant $z_k = x_k + i y_k$ et $c = c_x + i c_y$ dans $z_{k+1} = z_k^2 + c$ et en utilisant $i^2 = -1$ :
        $$z_{k+1} = (x_k^2 - y_k^2 + c_x) + i(2 x_k y_k + c_y)$$
        En identifiant parties réelles et parties imaginaires :`,
        latex: String.raw`\begin{cases} x_{k+1} = x_k^2 - y_k^2 + c_x \\ y_{k+1} = 2 x_k y_k + c_y \end{cases}, \qquad |z_k|^2 = x_k^2 + y_k^2`,
      },
      {
        heading: 'Trace Mandelbrot pour c_1 = -1 et c_2 = i',
        text: String.raw`**1) $c_1 = -1 + 0i$** ($z_0 = 0$) :
        • $z_1 = -1$ ($|z_1|^2 = 1$) ; $z_2 = (-1)^2 - 1 = 0$ ; $z_3 = -1$ ; $z_4 = 0$ ; $z_5 = -1$.
        La suite oscille périodiquement dans le cycle $0 \leftrightarrow -1$ (période 2), donc elle reste bornée : **$c_1 = -1 \in \mathcal{M}$** (centre du disque principal).

        **2) $c_2 = 0 + i$** ($z_0 = 0$) :
        • $z_1 = i$ ($|z_1|^2 = 1$) ;
        • $z_2 = i^2 + i = -1 + i$ ($|z_2|^2 = 2$) ;
        • $z_3 = (-1 + i)^2 + i = -2i + i = -i$ ($|z_3|^2 = 1$) ;
        • $z_4 = (-i)^2 + i = -1 + i = z_2$ ; $z_5 = -i$.
        L’orbite devient périodique (cycle $-1+i \leftrightarrow -i$) et reste bornée : **$c_2 = i \in \mathcal{M}$**.`,
      },
      {
        heading: 'Trace Mandelbrot pour c_3 = 0,5 + 0,5i',
        text: String.raw`**3) $c_3 = 0{,}5 + 0{,}5i$** ($z_0 = 0$) :
        • $z_1 = 0{,}5 + 0{,}5i \implies |z_1|^2 = 0{,}5 \le 4$ ;
        • $z_2 = (0{,}25 - 0{,}25 + 0{,}5) + i(2\cdot 0{,}5\cdot 0{,}5 + 0{,}5) = 0{,}5 + i \implies |z_2|^2 = 1{,}25 \le 4$ ;
        • $z_3 = (0{,}25 - 1 + 0{,}5) + i(2\cdot 0{,}5\cdot 1 + 0{,}5) = -0{,}25 + 1{,}5i \implies |z_3|^2 = 0{,}0625 + 2{,}25 = 2{,}3125 \le 4$ ;
        • $z_4 = (0{,}0625 - 2{,}25 + 0{,}5) + i(2(-0{,}25)(1{,}5) + 0{,}5) = -1{,}6875 - 0{,}25i \implies |z_4|^2 \approx 2{,}9102 \le 4$ ;
        • $z_5 = (2{,}8477 - 0{,}0625 + 0{,}5) + i(2(-1{,}6875)(-0{,}25) + 0{,}5) \approx 3{,}2852 + 1{,}3438i \implies |z_5|^2 \approx 12{,}5979 > 4$.
        Le critère d’échappement est franchi à **$k = 5$** : la suite diverge vers l’infini, donc **$c_3 = 0{,}5 + 0{,}5i \notin \mathcal{M}$**.`,
        latex: String.raw`|z_4|^2 \approx 2{,}9102 \le 4 \quad \text{puis} \quad |z_5|^2 \approx 12{,}5979 > 4 \implies c_3 \notin \mathcal{M}`,
      },
      {
        heading: 'Trace Julia pour c = (-1,3 ; 0) à partir de z_0 = 1 et z_0 = i',
        text: String.raw`Ici $c_x = -1{,}3$ et $c_y = 0$.
        • **Depuis $z_0 = 1 + 0i$** :
          $z_1 = 1^2 - 1{,}3 = -0{,}3$ ($|z_1|^2 = 0{,}09$) ;
          $z_2 = (-0{,}3)^2 - 1{,}3 = 0{,}09 - 1{,}3 = -1{,}21$ ($|z_2|^2 = 1{,}4641$) ;
          $z_3 = (-1{,}21)^2 - 1{,}3 = 1{,}4641 - 1{,}3 = 0{,}1641$ ($|z_3|^2 \approx 0{,}0269$).
          Les itérés restent confinés dans $[-1{,}3,\; 0{,}4]$ (l’orbite converge vers un cycle attractif de période 4) : $z_0 = 1$ **appartient à l’ensemble de Julia rempli** $K_{-1{,}3}$.
        • **Depuis $z_0 = 0 + 1i$** :
          $z_1 = 0^2 - 1^2 - 1{,}3 + i(0) = -2{,}3$ ($|z_1|^2 = 5{,}29 > 4$, échappement dès la 1re itération !) ;
          $z_2 = (-2{,}3)^2 - 1{,}3 = 5{,}29 - 1{,}3 = 3{,}99$ ($|z_2|^2 = 15{,}9201$) ;
          $z_3 = 3{,}99^2 - 1{,}3 = 15{,}9201 - 1{,}3 = 14{,}6201$ ($|z_3|^2 \approx 213{,}75$).
          La suite explose immédiatement vers $+\infty$ : $z_0 = i$ **n’appartient pas** à l’ensemble de Julia pour $c = (-1{,}3,\; 0)$.`,
      },
    ],
    keyTakeaway: String.raw`Dans les calculs à la main, mettez toujours à jour $x_{k+1}$ et $y_{k+1}$ **simultanément** à partir de l’ancien couple $(x_k, y_k)$ (ne réinjectez jamais $x_{k+1}$ dans le calcul de $y_{k+1}$ !) et vérifiez $|z_k|^2 = x_k^2 + y_k^2 > 4$ à chaque étape.`,
    slideRef: 'Diapositives 24–26',
  },

  /* =========================================================================
     EXERCICE 6 : Comparaison Julia / Mandelbrot, preuve |z|>2 & Escape-Time
     ========================================================================= */
  {
    id: 'ex-ch7-06',
    chapterId: 'ch7',
    number: 6,
    title: 'Dualité Mandelbrot ↔ Julia, justification du seuil |z| > 2 et rendu en couleur',
    category: 'Comparaison',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt: String.raw`L’ensemble de Mandelbrot et les ensembles de Julia reposent sur la même fonction complexe $F(z) = z^2 + c$, mais jouent des rôles géométriques complémentaires illustrés par le diagramme de correspondance de la diapositive 27 et les rendus colorés des diapositives 28 et 29.`,
    subQuestions: [
      String.raw`Comparer systématiquement la définition d’un ensemble de Julia et celle de l’ensemble de Mandelbrot, puis expliquer le lien topologique de la diapositive 27 en l’illustrant avec les trois paramètres de la diapositive 25 : $c = (-1{,}3,\; 0)$, $c = (0{,}4,\; 0)$ et $c = (0{,}3,\; 0{,}5)$.`,
      String.raw`Démontrer brièvement que si un itéré vérifie $|z_k| > 2$ avec $|c| \le 2$ (plus généralement $|z_k| > \max(2, |c|)$), alors la suite $|z_m|$ diverge inévitablement vers $+\infty$.`,
      String.raw`Expliquer comment l’algorithme *escape-time* produit les couronnes de couleurs extérieures (Diapo 28) ainsi que ce que révèlent les zooms profonds de la diapositive 29 (présence de « mini-Mandelbrots »).`,
    ],
    hint: String.raw`Pour la démonstration de divergence, posez $|z_k| = 2 + \varepsilon$ (avec $\varepsilon > 0$) et appliquez l’inégalité triangulaire inversée $|z_k^2 + c| \ge |z_k|^2 - |c|$. Pour le cas $c = (0{,}4,\; 0)$, vérifiez que la suite issue de $z_0 = 0$ est strictement croissante et finit par dépasser $2$.`,
    solution: [
      {
        heading: 'Comparaison Julia vs Mandelbrot et théorème de connexité',
        text: String.raw`• **Ensemble de Julia** (Diapo 25) : $c$ est **fixé** ; on fait varier $z_0 \in \mathbb{C}$ et l’on regroupe les points dont l’orbite reste bornée. Il existe une infinité d’ensembles de Julia (un par valeur de $c$).
        • **Ensemble de Mandelbrot $\mathcal{M}$** (Diapo 26) : $z_0 = 0$ est **fixé** ; on fait varier $c \in \mathbb{C}$. Il s’agit d’un unique ensemble servant de **carte d’indexation** des ensembles de Julia.
        • **Correspondance (Fatou-Julia, Diapo 27)** : $c \in \mathcal{M} \iff$ l’ensemble de Julia associé est **connexe** (en un seul morceau) ; $c \notin \mathcal{M} \iff$ il est **totalement discontinu** (poussière de points isolés).
        • **Vérification sur la diapositive 25** :
          - $c = (-1{,}3,\; 0)$ appartient à l’axe réel de $\mathcal{M}$ (qui couvre $[-2,\; 0{,}25]$) $\implies$ Julia **connexe** (zone noire centrale) ;
          - $c = (0{,}3,\; 0{,}5)$ appartient à $\mathcal{M}$ (bulbe supérieur de période 4) $\implies$ Julia **connexe** en forme de « S » torsadé ;
          - $c = (0{,}4,\; 0)$ est hors de $\mathcal{M}$ ($0{,}4 > 0{,}25$ ; depuis $z_0 = 0$, $z_7 \approx 4{,}03 > 2$) $\implies$ Julia **totalement discontinu**, sans intérieur noir connexe.`,
      },
      {
        heading: 'Démonstration du critère d’échappement |z_k| > max(2, |c|)',
        text: String.raw`Supposons qu’à un rang $k$, on ait $|z_k| > \max(2, |c|)$. On peut alors écrire $|z_k| = 2 + \varepsilon$ avec $\varepsilon > 0$, et l’on a $|c| < |z_k|$. Par l’inégalité triangulaire inversée :
        $$|z_{k+1}| = |z_k^2 + c| \ge |z_k|^2 - |c| > |z_k|^2 - |z_k| = |z_k|\big(|z_k| - 1\big) = |z_k|(1 + \varepsilon)$$
        Ainsi $|z_{k+1}| > |z_k| > \max(2, |c|)$ et le facteur multiplicatif $(1 + \varepsilon) > 1$ s’applique à chaque étape suivante. Par récurrence :`,
        latex: String.raw`|z_{k+m}| > |z_k|(1 + \varepsilon)^m \xrightarrow[m \to +\infty]{} +\infty`,
      },
      {
        heading: 'Coloration Escape-Time et zooms successifs (Diapos 28–29)',
        text: String.raw`Dans l’algorithme *escape-time*, chaque pixel extérieur à l’ensemble reçoit une couleur indexée par le nombre entier d’itérations $k < k_{\max}$ nécessaires avant de franchir $|z_k|^2 > 4$ :
        • Les points très éloignés divergent en $1$ ou $2$ itérations (bandes larges de couleur uniforme) ;
        • Plus un point frôle la frontière fractale, plus son temps d’échappement $k$ est grand, générant des couronnes colorées de plus en plus serrées et complexes.
        À l’intérieur, les points atteignant $k = k_{\max}$ sont coloriés en noir (ou nuancés selon la vitesse de convergence vers l’attracteur, comme dans la cardioïde de la diapo 28). Les zooms successifs de la diapositive 29 (vallée des hippocampes $\to$ doubles spirales $\to$ **mini-Mandelbrot**) prouvent visuellement le **détail infini** et la quasi-autosimilarité de la frontière : à condition d’augmenter $k_{\max}$ avec le facteur de zoom, de nouvelles copies miniatures apparaissent indéfiniment.`,
      },
    ],
    keyTakeaway: String.raw`L’ensemble de Mandelbrot n’est pas qu’une belle figure isolée : c’est la **carte topologique** de tous les ensembles de Julia quadratiques ($c \in \mathcal{M} \iff$ Julia connexe). Pour les zooms profonds, il est indispensable d’augmenter ` + '`max_iter`' + String.raw`, sinon la frontière s’empâte en fausses zones noires.`,
    slideRef: 'Diapositives 25–29',
  },

  /* =========================================================================
     EXERCICE 7 : Dérivation d'une grammaire de formes & façade architecturale
     ========================================================================= */
  {
    id: 'ex-ch7-07',
    chapterId: 'ch7',
    number: 7,
    title: 'Dérivation pas à pas d’une grammaire de formes et conception architecturale',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On considère la grammaire de formes de la diapositive 30 munie de ses deux règles (repérées par le marqueur « + ») et d’un objet initial formé de **deux « L » opposés** (chacun composé de $3$ petits carrés) se touchant par un sommet intérieur :
    • **Règle 1** : un carré avec « + » dans son coin inférieur gauche est déplacé en diagonale haut-droite par rapport à « + » ;
    • **Règle 2** : une forme en « L » avec « + » dans son coin inférieur gauche est réécrite en une forme en « L » ayant « + » dans son coin rentrant intérieur.`,
    subQuestions: [
      String.raw`Expliquer le rôle géométrique précis du marqueur « + » et tracer les 5 étapes de la dérivation inférieure $\xrightarrow{2} \xrightarrow{1} \xrightarrow{2} \xrightarrow{1} \xrightarrow{1}$ en mettant en évidence l’apparition d’une **sous-forme émergente** et la différence finale avec la dérivation supérieure $\xrightarrow{2} \xrightarrow{1} \xrightarrow{2} \xrightarrow{2} \xrightarrow{1}$.`,
      String.raw`Analyser la règle de la diapositive 31 (subdivision d’un trapèze en un trapèze plus petit et un triangle) appliquée au motif initial en « moulin » ($4$ trapèzes autour d’un carré central).`,
      String.raw`Proposer un jeu de **4 règles de grammaire de formes** permettant de raffiner un rectangle initial en une façade d’immeuble simple (étages, fenêtres, porte d’entrée, toit et texture/couleur).`,
    ],
    hint: String.raw`Rappelez-vous qu’une règle géométrique s’applique à toute sous-forme congruentement orientée (rotation/réflexion) dès lors que le marqueur « + » est aligné sur le sommet correspondant. Pour la façade d’immeuble, procédez hiérarchiquement : d’abord découpe verticale (rez-de-chaussée / étages / toiture), puis découpe horizontale en travées de fenêtres, puis règle d’habillage (couleur / texture).`,
    solution: [
      {
        heading: 'Rôle du marqueur « + » et trace des dérivations (Diapositive 30)',
        text: String.raw`Un carré possède $8$ symétries et une forme en « L » possède $2$ symétries : sans repère, la direction de déplacement d’une règle serait ambiguë. Le **marqueur « + »** verrouille le point d’origine et l’orientation locale de la règle.
        Partant des deux « L » opposés :
        1. **Étape 1 ($\xrightarrow{2}$)** : la règle 2 s’applique à l’un des « L », qui se retourne autour de « + » et s’emboîte avec le second pour former une **croix symétrique** ; ce recollement fait apparaître un **carré central émergent** qui n’existait pas en tant que tel dans l’objet initial !
        2. **Étape 2 ($\xrightarrow{1}$)** : la règle 1 reconnaît un carré (sous-forme émergente) et le décale en diagonale par rapport à « + ».
        3. **Étape 3 ($\xrightarrow{2}$)** : la règle 2 transforme l’un des motifs en « L » restants, créant de nouveaux carrés adjacents.
        4. **Divergence aux étapes 4 et 5** :
           • La **dérivation supérieure** ($\xrightarrow{2} \xrightarrow{1}$) applique encore la règle 2 puis la règle 1, conservant une structure compacte en **croix enrichie de carrés emboîtés**.
           • La **dérivation inférieure** ($\xrightarrow{1} \xrightarrow{1}$) applique deux fois de suite la règle 1 sur des carrés distincts, détachant les composants en **trois morceaux séparés** (un carré isolé, un groupe diagonal et un escalier).`,
      },
      {
        heading: 'Subdivision récursive en motif moulin (Diapositive 31)',
        text: String.raw`La règle coupe un **trapèze** par une droite oblique en un **triangle** (qui devient une feuille terminale non réécrite par cette règle) et un **trapèze plus petit** (qui reste éligible à la même règle). Appliquée récursivement aux $4$ trapèzes disposés en rotation autour du carré central, chaque itération ajoute $4$ triangles et réduit les $4$ trapèzes résiduels, générant un pavage dense de triangles et trapèzes imbriqués rappelant un treillis géométrique régulier.`,
      },
      {
        heading: 'Mini-grammaire de formes pour une façade d’immeuble (Diapositive 32)',
        text: String.raw`À partir d’un rectangle initial $\text{Façade}$ (avec marqueur « + » en bas à gauche pour fixer le sol et le haut) :
        • **Règle R1 (Découpe verticale)** : $\text{Façade} \longrightarrow \text{RdC (bas)} + k \times \text{Étage (milieu)} + \text{Toit (haut)}$.
        • **Règle R2 (Raffinement des étages)** : $\text{Étage} \longrightarrow \text{Mur} + m \times \text{Fenêtre}$ (subdivision horizontale régulière avec encadrements en retrait 3D).
        • **Règle R3 (Raffinement du rez-de-chaussée)** : $\text{RdC} \longrightarrow \text{Vitrine gauche} + \text{Porte centrale} + \text{Vitrine droite}$.
        • **Règle R4 (Couleur et texture — Diapo 30)** : $\text{Mur} \to \text{Texture pierre claire}$, $\text{Fenêtre} \to \text{Surface vitrée bleutée réfléchissante}$, $\text{Toit} \to \text{Treillis métallique / tuiles}$.`,
        code: {
          language: 'pseudocode',
          content: `// Grammaire hiérarchique simplifiée (forme gauche -> forme droite)
R1 : Facade(+)   -> SplitY( RdC(h=3.5m), Repeat(Etage, h=3.0m), Toit(h=1.5m) )
R2 : Etage(+)    -> SplitX( Marge, Repeat(SplitX(Trumeau, Fenetre), pas=2.4m), Marge )
R3 : RdC(+)      -> SplitX( Vitrine, Entree(largeur=2.5m), Vitrine )
R4 : Apparence   -> Fenetre => Materiau(Verre, reflet) ; Trumeau => Texture(Pierre)`,
        },
      },
    ],
    keyTakeaway: String.raw`Une grammaire de formes marie **reconnaissance géométrique (sous-formes émergentes)**, **non-déterminisme contrôlé** (variété d’édifices à partir des mêmes règles) et **habillage visuel** (ajout explicite de surfaces de couleur ou de texture selon la diapositive 30).`,
    slideRef: 'Diapositives 30–32',
  },

  /* =========================================================================
     EXERCICE 8 : Conception d'un système de particules (fontaine & feu d'artifice)
     ========================================================================= */
  {
    id: 'ex-ch7-08',
    chapterId: 'ch7',
    number: 8,
    title: 'Conception et simulation d’un système de particules : fontaine d’eau et feu d’artifice',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 15,
    prompt: String.raw`On souhaite modéliser et animer en temps réel deux phénomènes fluides inspirés des diapositives 33 et 34 : une **fontaine d’eau jaillissante** (avec éclaboussements au sol) et un **feu d’artifice** (fusée montante puis gerbe d’étincelles lumineuses).`,
    subQuestions: [
      String.raw`Définir précisément les attributs à stocker en mémoire pour chaque particule du système.`,
      String.raw`Comparer, pour la **fontaine d’eau** et pour le **feu d’artifice**, le choix de la forme géométrique des particules, les forces physiques et composantes aléatoires appliquées, ainsi que la stratégie de **coloration du chemin**.`,
      String.raw`Écrire le pseudo-code de la fonction de mise à jour temporelle (pas de temps $\Delta t$) gérant l’émission, l’intégration des forces, le rebond / éclaboussement sur le plan $y = 0$, la mort des particules et le rendu des traînées colorées.`,
    ],
    hint: String.raw`Pensez à mémoriser la position précédente $\vec{p}_{\text{prec}}$ (ou un court historique) pour tracer le chemin coloré de chaque particule. Pour la fontaine, la vitesse initiale est dirigée vers le haut dans un cône étroit ; pour le feu d’artifice, l’explosion émet simultanément un grand nombre de particules de vitesses radiales isotropes sur une sphère.`,
    solution: [
      {
        heading: 'Attributs d’une particule',
        text: String.raw`Chaque particule $p_i$ est représentée par une structure compacte regroupant :
        • **Cinématique** : position courante $\vec{p}_i = (x, y, z)$, position précédente $\vec{p}_{i,\text{prec}}$ (pour la coloration du chemin), vitesse $\vec{v}_i$, masse $m_i$ ;
        • **Géométrie** : forme élémentaire (` + '`SPHERE`' + String.raw`, ` + '`ELLIPSOIDE`' + String.raw` ou ` + '`CUBE`' + String.raw`) et taille/rayon $r_i$ ;
        • **Apparence** : couleur $\vec{C}_i = (R, G, B)$ et transparence $\alpha_i \in [0, 1]$ ;
        • **Cycle de vie** : âge courant $t_i$ et durée de vie maximale $T_{i,\max}$.`,
      },
      {
        heading: 'Comparaison Fontaine d’eau vs Feu d’artifice',
        text: String.raw`• **Fontaine d’eau** :
          - *Forme* : petites **sphères** ou **ellipsoïdes** allongés dans la direction de $\vec{v}_i$ (gouttelettes).
          - *Émission & dynamique* : émission continue au niveau de la buse dans un cône vertical étroit avec faible dispersion aléatoire ; mouvement dominé par la **gravité** $\vec{F}_g = m \vec{g}$ (trajectoires paraboliques) et rebond amorti avec éclaboussement aléatoire lorsque $y \le 0$.
          - *Coloration du chemin* : dégradé translucide bleu-blanc (écume vive dans les zones de forte vitesse/éclaboussement, transparence croissante en fin de vie).
        • **Feu d’artifice** :
          - *Forme* : petites **sphères** lumineuses (étincelles).
          - *Émission & dynamique* : émission en **bouffée instantanée** au point d’explosion selon des directions radiales aléatoires uniformes sur la sphère, soumises à la **gravité** $\vec{g}$, à une forte **traînée aérodynamique** $\vec{F}_{\text{drag}} = -k_d \vec{v}$ (qui ralentit rapidement la gerbe) et à de légères turbulences aléatoires.
          - *Coloration du chemin* : traînée lumineuse longue reflétant le refroidissement thermique (cœur blanc-jaune brillant $\to$ orange/magenta $\to$ rouge sombre puis extinction $\alpha \to 0$, exactement comme sur les rendus de la diapositive 34).`,
      },
      {
        heading: 'Pseudo-code de mise à jour et rendu (pas Δt)',
        text: String.raw`On utilise une intégration d’Euler semi-implicite (mise à jour de la vitesse avant la position) pour une meilleure stabilité numérique :`,
        code: {
          language: 'pseudocode',
          content: `Algorithme SimulerPas_Particules(P, dt, g, k_drag, mode):
  // 1. Émission
  Si mode == FONTAINE alors :
    EmettreConeVertical(P, nb = 40, v0 = (alea(-0.8,0.8), alea(8,10), alea(-0.8,0.8)))
  Sinon Si EvenementExplosion() alors :
    EmettreSphereRadiale(P, nb = 800, vitesse_moy = 12.0)
  Fin Si

  // 2. Intégration physique, collisions et vieillissement
  Pour chaque particule p dans P :
    p.age ← p.age + dt
    Si p.age >= p.T_max alors :
      Supprimer(P, p)
      Continuer
    Fin Si

    p.pos_prec ← p.pos
    F_tot ← p.masse * g - k_drag * p.vit          // Gravité + résistance de l'air
    a ← F_tot / p.masse
    p.vit ← p.vit + a * dt + BruitTurbulence(dt)  // Force + mouvement aléatoire
    p.pos ← p.pos + p.vit * dt

    // Éclaboussement / rebond sur le sol y = 0 (fontaine ou retombées)
    Si p.pos.y < 0 alors :
      p.pos.y ← 0
      p.vit.y ← -0.35 * p.vit.y                   // Rebond amorti
      p.vit.x ← p.vit.x + alea(-1.2, 1.2)         // Dispersion d'éclaboussement
      p.vit.z ← p.vit.z + alea(-1.2, 1.2)
    Fin Si

    // Évolution de la couleur et de la transparence
    u ← p.age / p.T_max
    p.couleur ← Palette(mode, u)
    p.alpha   ← 1.0 - u
  Fin Pour

  // 3. Rendu avec coloration du chemin de chaque particule
  Pour chaque particule p dans P :
    TracerSegmentColore(p.pos_prec, p.pos, p.couleur, p.alpha)
    AfficherPrimitive(p.forme, p.pos, p.rayon, p.couleur, p.alpha)
  Fin Pour`,
        },
      },
    ],
    keyTakeaway: String.raw`Ne réduisez jamais un système de particules à des points figés : ses quatre piliers du cours sont les **objets fluides évolutifs**, les **formes simples** (sphère, ellipsoïde, cube), la **dynamique** (aléatoire ou contrôlée par des forces) et la **coloration du chemin**.`,
    slideRef: 'Diapositives 33–34',
  },

  /* =========================================================================
     EXERCICE 9 : Synthèse globale — choix de la méthode pour une scène 3D
     ========================================================================= */
  {
    id: 'ex-ch7-09',
    chapterId: 'ch7',
    number: 9,
    title: 'Choix argumenté de la méthode de modélisation pour une scène 3D complète',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 12,
    prompt: String.raw`On souhaite synthétiser une scène 3D complète comprenant les sept éléments suivants : (1) une sculpture sphérique en métal poli ; (2) un édifice moderne à façades vitrées, balcons et toiture en treillis ; (3) une chaîne de montagnes enneigées en arrière-plan ; (4) un lac agité de petites vagues et un ciel nuageux ; (5) une forêt de sapins et de fougères tous distincts ; (6) un motif décoratif gravé sur un vitrail issu de l’ensemble de Julia ; (7) un feu de camp dégageant flammes, fumée et étincelles.`,
    subQuestions: [
      String.raw`Pour chacun des sept éléments de la scène, identifier la méthode de modélisation la plus adaptée parmi celles étudiées dans le chapitre (géométrie euclidienne, fractale auto-similaire déterministe/statistique, fractale auto-affine, fractale *self-squaring*, grammaire de formes, système de particules) et justifier brièvement votre choix.`,
      String.raw`Synthétiser les principaux avantages de la modélisation procédurale face à la modélisation géométrique explicite, ainsi que ses principales limites pratiques en synthèse d’images.`,
    ],
    hint: String.raw`Interrogez pour chaque élément sa nature géométrique : surface régulière/lisse $\to$ euclidien ; édifice modulaire structuré $\to$ grammaire de formes ; relief/nuages/eau anisotropes $\to$ fractale auto-affine ; végétation variée $\to$ fractale auto-similaire statistique ; fluide/flamme/fumée évoluant dans le temps $\to$ système de particules.`,
    solution: [
      {
        heading: 'Attribution justifiée des méthodes aux 7 éléments',
        text: String.raw`1. **Sculpture sphérique en métal poli** $\longrightarrow$ **Géométrie euclidienne** : forme parfaitement régulière et surface lisse homogène décrite exactement par une équation analytique $(x - x_0)^2 + (y - y_0)^2 + (z - z_0)^2 = R^2$ (Diapo 2).
        2. **Édifice moderne (façades, balcons, toiture en treillis)** $\longrightarrow$ **Grammaire de formes (*Shape Grammar*)** : des règles géométriques hiérarchiques raffinent un volume englobant en blocs, étages, baies vitrées et habillages de couleur/texture (Diapos 30–32).
        3. **Chaîne de montagnes enneigées** $\longrightarrow$ **Fractale auto-affine** (mouvement brownien / marche aléatoire 2D) : les facteurs d’échelle horizontaux et verticaux diffèrent, produisant un relief réaliste contrôlable par la dimension fractale $D \in ]2, 3[$ (Diapos 22–23).
        4. **Lac et ciel nuageux** $\longrightarrow$ **Fractales auto-affines** : le cours cite explicitement les terrains, les **nuages** et les **étendues d’eau** comme domaines de prédilection des fractales auto-affines stochastiques (Diapo 22).
        5. **Forêt de sapins et de fougères tous distincts** $\longrightarrow$ **Fractales auto-similaires statistiques** : l’autosimilarité capture la structure ramifiée des plantes, tandis que l’aléatoire (générateur, déplacements, facteur d’échelle) garantit que chaque arbre et fronde de la forêt est unique (Diapos 14–16).
        6. **Motif décoratif de vitrail** $\longrightarrow$ **Fractale *self-squaring*** (ensemble de Julia dans $\mathbb{C}$ avec coloration par temps d’échappement, Diapos 24–28).
        7. **Feu de camp (flammes, fumée, étincelles)** $\longrightarrow$ **Système de particules** : phénomènes fluides, amorphes et dynamiques sans frontière nette, animés par la poussée ascendante, le vent et des perturbations aléatoires, avec coloration des traînées d’étincelles (Diapos 33–34).`,
      },
      {
        heading: 'Avantages et limites pratiques de la modélisation procédurale',
        text: String.raw`**Avantages majeurs** :
        • **Compacité de représentation** : quelques règles ou une simple formule ($P_{k+1} = F(P_k)$, $z^2 + c$) décrivent des géométries d’une complexité extrême (amplification de base de données).
        • **Détail multi-échelle adaptable** : on ajuste le nombre d’itérations selon la distance caméra / résolution écran.
        • **Variabilité naturelle** : les variantes stochastiques ou grammaires de formes engendrent une infinité de spécimens uniques (forêts, quartiers entiers) sans modélisation manuelle fastidieuse.

        **Limites pratiques** :
        • **Explosion combinatoire et résolution écran** : le nombre de primitives croît exponentiellement ($4^k$, $20^k$), imposant un arrêt strict dès que le détail devient sous-pixel (Diapo 5).
        • **Contrôle artistique délicat** : prévoir exactement la forme finale d’une procédure stochastique ou d’une grammaire complexe exige un réglage minutieux des paramètres (et la dimension fractale reste difficile à calculer en général, Diapo 17).
        • **Coût temps réel des particules** : simuler et trier en transparence des dizaines de milliers de particules animées sollicite fortement le CPU/GPU.`,
      },
    ],
    keyTakeaway: String.raw`Dans une vraie scène de synthèse d’images, les paradigmes ne s’excluent pas : on combine **géométrie euclidienne** (objets réguliers), **fractales** (reliefs, végétation, nuages), **grammaires de formes** (bâtiments) et **systèmes de particules** (fluides, feu, fumée) au sein du même pipeline de rendu.`,
    slideRef: 'Diapositives 2–34',
  },
];
