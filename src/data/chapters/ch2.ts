import type { Chapter } from '../../types/course';

export const ch2: Chapter = {
  id: 'ch2',
  number: 2,
  slug: 'visualisation',
  title: 'Le système de visualisation',
  shortTitle: 'Système de visualisation',
  subtitle:
    'Pipeline de visualisation, transformations géométriques 2D/3D, coordonnées homogènes, repère caméra, projections parallèle et perspective, clipping 3D, normalisation et viewport.',
  sourcePdf: 'Chapitre 2 — Le système de visualisation (Dr A. Dahmane, USTHB M2 IV, 2026/2027)',
  slideCount: 58,
  estimatedMinutes: 75,
  keywords: [
    'pipeline de visualisation',
    'modélisation',
    'visualisation',
    'projection',
    'viewport',
    'translation',
    'rotation 2D',
    'rotation 3D',
    'changement d’échelle',
    'point fixe',
    'coordonnées homogènes',
    'non-commutativité',
    'cisaillement',
    'shear',
    'repère caméra',
    'view-up',
    'matrice de vue',
    'projection orthogonale',
    'projection oblique',
    'cavalière',
    'cabinet',
    'projection perspective',
    'frustum',
    'PRP',
    'clipping 3D',
    'cube normalisé',
    'NDC',
  ],
  objectives: [
    String.raw`Maîtriser les 4 étapes du pipeline de visualisation et la composition matricielle $A_3 = P \cdot V \cdot M \cdot A_0$.`,
    String.raw`Écrire et composer les matrices homogènes $4 \times 4$ de translation, rotation ($R_x, R_y, R_z$), changement d'échelle (y compris autour d'un point fixe) et cisaillement (*shear*) en 2D et 3D.`,
    String.raw`Exploiter la non-commutativité ($T_1 T_2 \neq T_2 T_1$) et l'ordre droite $\to$ gauche en vecteurs colonnes pour effectuer des transformations autour d'un point ou d'un axe arbitraire.`,
    String.raw`Construire la base orthonormée directe $(\vec{u}, \vec{v}, \vec{n})$ du repère caméra à partir du vecteur normal et du vecteur *view-up*, puis établir la matrice de visualisation $V = R \cdot T$.`,
    String.raw`Distinguer et formuler les projections parallèles (orthogonale et oblique, cas cavalière et cabinet) et la projection perspective générale $M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$.`,
    String.raw`Appliquer le *clipping* 3D par demi-espaces ($Ax + By + Cz + D \gtrless 0$), normaliser le volume de vue vers le cube canonique $[-1, 1]^3$ et projeter vers le *viewport* écran.`,
  ],
  examChecklist: [
    String.raw`**Chaîne MVP** : lire de droite à gauche sur un vecteur colonne : $A_1 = M A_0$ (monde), $A_2 = V A_1$ (visualisation), $A_3 = P A_2$ (projection), donc $A_3 = P V M A_0$, puis transformation *viewport*.`,
    String.raw`**Coordonnées homogènes** : un point $(x, y, z)$ correspond à $(X, Y, Z, w)$ avec $x = X/w$, $y = Y/w$, $z = Z/w$ ($w \neq 0$) ; $w = 0$ code une direction (insensible aux translations).`,
    String.raw`**Piège de la matrice $R_y(\theta)$** : en repère main droite, $+\sin\theta$ est en position $(1, 3)$ et $-\sin\theta$ en $(3, 1)$, à l'inverse de $R_x$ et $R_z$.`,
    String.raw`**Point ou axe fixe** : conjuguer systématiquement par deux translations : $M = T(+P_f) \cdot M_{\text{base}} \cdot T(-P_f)$.`,
    String.raw`**Matrice de visualisation $V = R \cdot T$** : les vecteurs unitaires $(\vec{u}, \vec{v}, \vec{n})$ se placent en **lignes** dans $R$ (car $R^{-1} = R^T$) et $T = T(-x_0, -y_0, -z_0)$ est à droite.`,
    String.raw`**Projection oblique** : $L_1 = 1/\tan\alpha = \cot\alpha$, $x_p = x + z L_1 \cos\theta$, $y_p = y + z L_1 \sin\theta$ — correspond à un **glissement** (*shear*) 3D. Retenir $L_1 = 1$ (cavalière) et $L_1 = 1/2$ (cabinet).`,
    String.raw`**Projection perspective** : $M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$ (avec le coefficient $(3,3) = 1$ dans $M_{\text{shear}}$ et $M_{\text{translate}}$ pour conserver $z$) ; équations alignées $x_p = x \frac{z_{prp} - z_p}{z_{prp} - z}$ et $y_p = y \frac{z_{prp} - z_p}{z_{prp} - z}$.`,
    String.raw`**Clipping 3D & Normalisation** : convertir d'abord le volume en parallélépipède droit, normaliser vers $[-1, 1]^3$ (indépendance écran), puis clipper par $Ax+By+Cz+D \gtrless 0$ (rejet trivial si les deux extrémités sont $> 0$ pour un même plan).`,
    String.raw`**Transformation Viewport** : passer de $[-1, 1]^2$ à l'écran par un **changement d'échelle** suivi d'une **translation** ($T \cdot S$), en veillant à la cohérence du rapport d'aspect $W_v / H_v$.`,
  ],
  lab: {
    labId: 'lab-ch2-transform-projection',
    title: 'Atelier interactif : Transformations, Caméra & Projections 3D',
    subtitle:
      'Manipulez la pile de transformations 2D/3D, observez la non-commutativité en temps réel, orientez le repère caméra (u, v, n) et comparez les projections orthogonale, oblique et perspective jusqu’au viewport.',
    slideRefs: 'Diapositives 3–58',
    objectives: [
      String.raw`Comparer visuellement $T \cdot R$ et $R \cdot T$ ainsi que l'effet d'un point fixe ou d'un cisaillement (*shear*).`,
      String.raw`Déplacer la caméra $P_0$, le point visé $P$ et le vecteur *view-up* pour observer la construction de $(\vec{u}, \vec{v}, \vec{n})$ et de $V = R \cdot T$.`,
      String.raw`Basculer entre projection orthogonale, oblique (cavalière / cabinet) et perspective pour analyser le *frustum* et le point de fuite.`,
      String.raw`Vérifier le *clipping* 3D dans le cube canonique $[-1, 1]^3$ et l'impact du rapport d'aspect du *viewport*.`,
    ],
  },
  sections: [
    // =========================================================================
    // SECTION 1 : PIPELINE DE VISUALISATION (Diapos 1–4)
    // =========================================================================
    {
      id: 'ch2-pipeline-visualisation',
      title: '1. Vue d’ensemble et pipeline de visualisation',
      slideRange: 'Diapositives 1–4',
      summary: String.raw`Du modèle géométrique 3D éclairé jusqu'à l'image 2D : les quatre blocs du pipeline de visualisation et la formulation matricielle $A_3 = P V M A_0$.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Le **système de visualisation** a pour mission de transformer une description mathématique tridimensionnelle d'une scène en une **image bidimensionnelle** affichable sur un écran. Comme l'illustre la diapositive 2, toute scène 3D repose sur trois composants fondamentaux : un **modèle 3D** (*3D Model*, par exemple un cube maillé en fil de fer), une ou plusieurs **sources lumineuses** (*Light*) et une **caméra virtuelle** (*Camera*) munie d'un **plan de visualisation** (*View Plane*, assimilable à une grille de pixels). Le système de visualisation et de rendu projette alors la géométrie 3D sur ce plan pour produire l'**image 2D** finale, où chaque face visible reçoit une intensité lumineuse cohérente avec son orientation par rapport à la lumière.`,
        },
        {
          type: 'diagram',
          diagramId: 'ch2-viewing-pipeline',
          title: 'Le pipeline complet de visualisation 3D (4 blocs et espaces de coordonnées)',
          caption: String.raw`Enchaînement des quatre blocs de transformation du cours : de l'objet local ($A_0$) aux **coordonnées dans le monde réel** ($A_1$), puis aux **coordonnées de visualisation** ($A_2$), aux **coordonnées de projection** ($A_3$) et enfin aux **coordonnées d'affichage** dans le *viewport* écran.`,
          slideRef: 'Diapositives 2–4, 22, 30, 57',
        },
        {
          type: 'paragraph',
          text: String.raw`Ce processus est structuré en une chaîne séquentielle de **quatre grandes étapes** (diapositive 3). Ce diagramme de flux sert de fil rouge à tout le chapitre : il est repris aux diapositives **22** (focus sur les coordonnées de visualisation), **30** (focus sur les coordonnées de projection) et **57** (focus sur les coordonnées d'affichage).`,
        },
        {
          type: 'table',
          id: 'tab-ch2-pipeline',
          caption: String.raw`Les quatre étapes du pipeline de visualisation, leurs espaces de coordonnées et leurs opérateurs matriciels.`,
          headers: ['Étape du pipeline', 'Coordonnées en entrée', 'Opération effectuée', 'Coordonnées en sortie'],
          rows: [
            [
              '**1. Transformation de modélisation**',
              String.raw`Coordonnées locales de l'objet ($A_0$)`,
              String.raw`Positionnement, orientation et mise à l'échelle de chaque objet dans la scène via la matrice $M$`,
              String.raw`**Coordonnées dans le monde réel** ($A_1 = M A_0$)`,
            ],
            [
              '**2. Transformation de visualisation**',
              String.raw`Coordonnées dans le monde réel ($A_1$)`,
              String.raw`Changement de repère du monde vers le repère caméra $(\vec{u}, \vec{v}, \vec{n})$ via la matrice $V$`,
              String.raw`**Coordonnées de visualisation** ($A_2 = V A_1$)`,
            ],
            [
              '**3. Transformation de projection**',
              String.raw`Coordonnées de visualisation ($A_2$)`,
              String.raw`Projection parallèle ou perspective, redressement du volume, *clipping* 3D et normalisation vers $[-1, 1]^3$ via $P$`,
              String.raw`**Coordonnées de projection** ($A_3 = P A_2$)`,
            ],
            [
              '**4. Transformations liées au poste de travail**',
              String.raw`Coordonnées normalisées ($[-1, 1]^2$)`,
              String.raw`Mise à l'échelle puis translation vers la zone *Viewport* de l'écran physique`,
              String.raw`**Coordonnées d'affichage** (pixels écran)`,
            ],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'formula',
          id: 'eq-ch2-mvp',
          title: 'Formulation matricielle du pipeline de visualisation (Chaînage MVP)',
          latex: String.raw`A_1 = M A_0, \qquad A_2 = V A_1, \qquad A_3 = P A_2 \quad \Longrightarrow \quad A_3 = P \cdot V \cdot M \cdot A_0`,
          variables: [
            {
              symbol: String.raw`A_0 = [x, y, z]^T`,
              meaning: String.raw`Point initial dans le repère local du modèle (étendu en $[x, y, z, 1]^T$ en coordonnées homogènes).`,
            },
            {
              symbol: 'M',
              meaning: String.raw`Matrice de **modélisation** (*Model*) : place l'objet dans le repère du monde réel.`,
            },
            {
              symbol: 'V',
              meaning: String.raw`Matrice de **visualisation** (*View*) : exprime la scène dans le repère de la caméra.`,
            },
            {
              symbol: 'P',
              meaning: String.raw`Matrice de **projection** (*Projection*) : projette le volume 3D vers l'espace de projection / normalisé.`,
            },
          ],
          note: String.raw`Sur un **vecteur colonne**, les matrices s'appliquent toujours de **droite à gauche** : $M$ agit en premier sur $A_0$, puis $V$ sur $A_1$, et enfin $P$ sur $A_2$.`,
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Pourquoi exprimer le pipeline par des produits matriciels ?',
          body: [
            String.raw`Grâce à l'**associativité** de la multiplication matricielle, on peut précalculer une unique matrice globale $M_{\text{MVP}} = P \cdot V \cdot M$ une seule fois par objet et par image, puis l'appliquer à des millions de sommets $A_0$.`,
            String.raw`En coordonnées cartésiennes 3D, les translations s'écrivent cependant comme des additions ($P + T$). Pour unifier toutes les transformations en produits matriciels, le chapitre introduit dès la section 3 les **coordonnées homogènes 4D** et les matrices $4 \times 4$.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 2 : TRANSFORMATIONS GÉOMÉTRIQUES DE BASE (Diapos 5–10)
    // =========================================================================
    {
      id: 'ch2-transformations-base',
      title: '2. Les transformations géométriques de base (2D et 3D)',
      slideRange: 'Diapositives 5–10',
      summary: String.raw`Les trois briques élémentaires — translation, rotation (2D et 3D autour de $X, Y, Z$) et changement d'échelle — ainsi que la gestion d'un point fixe.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Un système de visualisation s'appuie sur une série de transformations géométriques pour établir la correspondance entre les points en **coordonnées réelles** et leurs images sur le **plan de visualisation** (diapositive 5). Les **trois transformations géométriques de base** — **translation**, **rotation** et **changement d'échelle** (*scale*) — constituent les briques élémentaires qui permettent de construire aussi bien $M$, $V$ que $P$.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-translation-cart',
          title: 'Translation 3D (forme cartésienne)',
          latex: String.raw`\begin{cases} x' = x + t_x \\ y' = y + t_y \\ z' = z + t_z \end{cases} \qquad \Longleftrightarrow \qquad P' = P + T, \quad T = \begin{bmatrix} t_x \\ t_y \\ t_z \end{bmatrix}`,
          variables: [
            {
              symbol: 'P(x, y, z)',
              meaning: String.raw`Position initiale du point dans l'espace 3D.`,
            },
            {
              symbol: 'T = [t_x, t_y, t_z]^T',
              meaning: String.raw`**Vecteur de translation** indiquant le déplacement en ligne droite selon chaque axe.`,
            },
          ],
          note: String.raw`La translation est une **transformation rigide** (isométrie directe) : elle déplace l'objet en ligne droite en conservant intégralement ses longueurs, ses angles et son orientation.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Pour définir une **rotation en 2D** (diapositive 7), il faut spécifier deux paramètres : un **angle** $\theta$ (compté positivement dans le sens anti-horaire / trigonométrique) et un **point de rotation** (pivot) $(x_r, y_r)$. Lorsque ce pivot coïncide avec l'origine $(0, 0)$, la rotation s'exprime comme une application linéaire $P' = R \cdot P$.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-rot-2d',
          title: 'Rotation 2D autour de l’origine et autour d’un pivot arbitraire',
          latex: String.raw`\begin{bmatrix} x' \\ y' \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} \qquad \text{et, autour de } (x_r, y_r) : \quad \begin{cases} x' = x_r + (x - x_r)\cos\theta - (y - y_r)\sin\theta \\ y' = y_r + (x - x_r)\sin\theta + (y - y_r)\cos\theta \end{cases}`,
          variables: [
            {
              symbol: String.raw`\theta`,
              meaning: String.raw`Angle de rotation (sens anti-horaire positif).`,
            },
            {
              symbol: '(x_r, y_r)',
              meaning: String.raw`Coordonnées du point pivot laissé invariant par la rotation.`,
            },
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`En **3D** (diapositive 8), une rotation nécessite un **axe de rotation** en plus de l'angle $\theta$. Lors d'une rotation autour de l'un des trois axes principaux, la coordonnée portée par cet axe reste strictement **invariante** ($z' = z$ autour de $Z$, $y' = y$ autour de $Y$, $x' = x$ autour de $X$), tandis que les deux autres coordonnées subissent une rotation plane dans le sens trigonométrique défini par la règle de la main droite.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-rot-3d-3x3',
          title: 'Les trois matrices de rotation 3D élémentaires (3 × 3, repère main droite)',
          latex: String.raw`R_x(\theta) = \begin{bmatrix} 1 & 0 & 0 \\ 0 & \cos\theta & -\sin\theta \\ 0 & \sin\theta & \cos\theta \end{bmatrix}, \quad R_y(\theta) = \begin{bmatrix} \cos\theta & 0 & \sin\theta \\ 0 & 1 & 0 \\ -\sin\theta & 0 & \cos\theta \end{bmatrix}, \quad R_z(\theta) = \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix}`,
          note: String.raw`Toute matrice de rotation est **orthogonale directe** : $R^{-1}(\theta) = R^T(\theta) = R(-\theta)$ et $\det(R) = +1$. Elle conserve distances, angles et volumes.`,
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Piège classique d’examen : l’inversion des signes de sin(θ) dans Ry',
          body: [
            String.raw`Contrairement à $R_x$ et $R_z$ où le terme $-\sin\theta$ figure au-dessus de la diagonale, dans **$R_y(\theta)$**, c'est **$+\sin\theta$** qui est en position $(1, 3)$ et **$-\sin\theta$** en position $(3, 1)$ !`,
            String.raw`Cette permutation provient de l'**ordre cyclique direct** $(X \to Y \to Z \to X)$ d'un repère main droite : autour de $Y$, une rotation positive amène l'axe $+Z$ vers l'axe $+X$, d'où $z' = z\cos\theta - x\sin\theta$ et $x' = z\sin\theta + x\cos\theta$.`,
            String.raw`**Astuce de vérification rapide** : pour $\theta = +90^\circ$ autour de $Y$, le point $(0, 0, 1)$ sur $+Z$ doit aller en $(1, 0, 0)$ sur $+X$. En multipliant $R_y(90^\circ)[0, 0, 1]^T$, on lit la 3e colonne : $[\sin 90^\circ, 0, \cos 90^\circ]^T = [1, 0, 0]^T$. C'est imparable !`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`La troisième transformation élémentaire est le **changement d'échelle** (*scale*, diapositive 9). Elle modifie les dimensions d'un objet en multipliant chaque coordonnée par un facteur d'échelle respectif $(s_x, s_y, s_z)$. Lorsque $s_x = s_y = s_z$, le changement d'échelle est **uniforme** (homothétie, qui préserve la forme et les angles) ; dans le cas contraire, il est **non uniforme** et déforme les proportions de l'objet.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-scale-3x3',
          title: 'Changement d’échelle 3D et formule avec point fixe (Xf, Yf, Zf)',
          latex: String.raw`P' = S \cdot P, \quad S = \begin{bmatrix} s_x & 0 & 0 \\ 0 & s_y & 0 \\ 0 & 0 & s_z \end{bmatrix} \qquad \text{et avec point fixe :} \quad \begin{cases} X' = X_f + (X - X_f) S_X \\ Y' = Y_f + (Y - Y_f) S_Y \\ Z' = Z_f + (Z - Z_f) S_Z \end{cases}`,
          variables: [
            {
              symbol: 's_x, s_y, s_z',
              meaning: String.raw`Facteurs multiplicatifs selon $X$, $Y$ et $Z$ (notés $S_X, S_Y, S_Z$ sur la diapositive 10).`,
            },
            {
              symbol: '(X_f, Y_f, Z_f)',
              meaning: String.raw`**Point fixe** (par exemple le centre ou un sommet de l'objet) qui conserve exactement sa position.`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Effet de déplacement parasite du changement d’échelle (Diapositive 10)',
          body: [
            String.raw`Un changement d'échelle centré à l'origine déplace tout objet dont le centre ne coïncide pas avec $(0, 0, 0)$ :`,
            String.raw`• Si $0 < s < 1$, la taille de l'objet **diminue** et l'objet **se rapproche de l'origine**.`,
            String.raw`• Si $s > 1$, la taille de l'objet **augmente** et l'objet **s'éloigne de l'origine**.`,
            String.raw`Pour redimensionner un objet **sur place**, on utilise soit les équations avec point fixe $(X_f, Y_f, Z_f)$ ci-dessus, soit une **composition avec deux translations** : amener le point fixe à l'origine par $T(-X_f, -Y_f, -Z_f)$, appliquer $S$, puis ramener l'objet par $T(X_f, Y_f, Z_f)$.`,
          ],
          latex: String.raw`M_{\text{scale, fixe}} = T(X_f, Y_f, Z_f) \cdot S(S_X, S_Y, S_Z) \cdot T(-X_f, -Y_f, -Z_f) = \begin{bmatrix} S_X & 0 & 0 & X_f(1 - S_X) \\ 0 & S_Y & 0 & Y_f(1 - S_Y) \\ 0 & 0 & S_Z & Z_f(1 - S_Z) \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
        },
      ],
    },

    // =========================================================================
    // SECTION 3 : COORDONNÉES HOMOGÈNES & MATRICES 4×4 (Diapos 11–14)
    // =========================================================================
    {
      id: 'ch2-coordonnees-homogenes',
      title: '3. Coordonnées homogènes et matrices 4 × 4',
      slideRange: 'Diapositives 11–14',
      summary: String.raw`Passer de $\mathbb{R}^3$ à $\mathbb{R}^4$ afin d'exprimer translations, rotations, échelles et projection perspective sous une forme matricielle uniforme.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`En coordonnées cartésiennes 3D, les transformations de base ne partagent pas la même structure algébrique : la translation s'écrit comme une **addition vectorielle** ($P' = P + T$), tandis que la rotation ($P' = R P$) et le changement d'échelle ($P' = S P$) sont des **multiplications matricielles**. Cette hétérogénéité empêche de fusionner une séquence arbitraire de transformations en une seule matrice (diapositive 11).`,
        },
        {
          type: 'paragraph',
          text: String.raw`La solution consiste à augmenter la dimension de l'espace de $1$ en adoptant les **coordonnées homogènes** : un point 3D $P(x, y, z)$ est représenté par un quadruplet $(X, Y, Z, w)$ avec un facteur scalaire $w \neq 0$. Toute famille de quadruplets proportionnels $(\lambda x, \lambda y, \lambda z, \lambda)$ pour $\lambda \neq 0$ désigne le **même point 3D** (par exemple $(2, 4, 6, 2)$ et $(1, 2, 3, 1)$ représentent tous deux le point cartésien $(1, 2, 3)$). En pratique, on normalise initialement les points en choisissant **$w = 1$**, soit le vecteur colonne $[x, y, z, 1]^T$. Le cas limite **$w = 0$** représente un **vecteur direction** (ou un point à l'infini) : il est affecté par les rotations et mises à l'échelle, mais reste insensible aux translations.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-homogene-conv',
          title: 'Passage entre coordonnées cartésiennes 3D et coordonnées homogènes 4D',
          latex: String.raw`P(x, y, z) \longleftrightarrow P_h(X, Y, Z, w) \quad (w \neq 0) \qquad \text{avec} \qquad \begin{cases} X = w \cdot x \\ Y = w \cdot y \\ Z = w \cdot z \end{cases} \Longleftrightarrow \begin{cases} x = \dfrac{X}{w} \\[6pt] y = \dfrac{Y}{w} \\[6pt] z = \dfrac{Z}{w} \end{cases}`,
          variables: [
            {
              symbol: '(x, y, z)',
              meaning: String.raw`Coordonnées cartésiennes (euclidiennes) 3D du point.`,
            },
            {
              symbol: '(X, Y, Z, w)',
              meaning: String.raw`Coordonnées homogènes 4D. La division par $w$ est la **division homogène** (ou division perspective après la matrice $P$).`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Clarification rigoureuse de la notation de la diapositive 11',
          body: [
            String.raw`La diapositive 11 énonce : *« un point $P(x, y, z)$ est représenté par $P(X, Y, Z, w)$. Pour chaque facteur possible $w \neq 0$, $X = x/w$, $Y = y/w$ et $Z = z/w$. »* Il s'agit d'une simple inversion typographique entre minuscules et majuscules.`,
            String.raw`En géométrie projective standard, ce sont bien les coordonnées cartésiennes $(x, y, z)$ qui s'obtiennent en **divisant** les coordonnées homogènes $(X, Y, Z)$ par $w$ : $x = X/w$, $y = Y/w$, $z = Z/w$ (donc $X = w x$, $Y = w y$, $Z = w z$). Par exemple, pour $P_h = (6, -4, 10, 2)^T$, le point 3D associé est $(6/2, -4/2, 10/2) = (3, -2, 5)$.`,
          ],
        },
        {
          type: 'formula',
          id: 'eq-ch2-t-s-4x4',
          title: 'Matrices 4 × 4 de translation et de changement d’échelle (Diapositives 12–13)',
          latex: String.raw`T(T_x, T_y, T_z) = \begin{bmatrix} 1 & 0 & 0 & T_x \\ 0 & 1 & 0 & T_y \\ 0 & 0 & 1 & T_z \\ 0 & 0 & 0 & 1 \end{bmatrix}, \qquad S(s_x, s_y, s_z) = \begin{bmatrix} s_x & 0 & 0 & 0 \\ 0 & s_y & 0 & 0 \\ 0 & 0 & s_z & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
          note: String.raw`Vérification directe de la translation : $T \cdot [x, y, z, 1]^T = [x + T_x \cdot 1,\; y + T_y \cdot 1,\; z + T_z \cdot 1,\; 1]^T$. Sur un vecteur direction $[v_x, v_y, v_z, 0]^T$, la dernière composante nulle neutralise $(T_x, T_y, T_z)$.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-r-4x4',
          title: 'Matrices 4 × 4 de rotation 3D en coordonnées homogènes (Diapositive 14)',
          latex: String.raw`R_x(\theta) = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & \cos\theta & -\sin\theta & 0 \\ 0 & \sin\theta & \cos\theta & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \quad R_y(\theta) = \begin{bmatrix} \cos\theta & 0 & \sin\theta & 0 \\ 0 & 1 & 0 & 0 \\ -\sin\theta & 0 & \cos\theta & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \quad R_z(\theta) = \begin{bmatrix} \cos\theta & -\sin\theta & 0 & 0 \\ \sin\theta & \cos\theta & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
          note: String.raw`En 2D homogène, les matrices sont de taille $3 \times 3$ : on supprime simplement la 3e ligne et la 3e colonne (relatives à $z$) des matrices ci-dessus.`,
        },
        {
          type: 'table',
          id: 'tab-ch2-matrices-prop',
          caption: String.raw`Propriétés algébriques et géométriques des transformations affines élémentaires en coordonnées homogènes $4 \times 4$.`,
          headers: ['Transformation', 'Déterminant', 'Matrice inverse', 'Propriétés conservées'],
          rows: [
            [
              String.raw`**Translation** $T(t_x, t_y, t_z)$`,
              String.raw`$1$`,
              String.raw`$T(-t_x, -t_y, -t_z)$`,
              'Longueurs, angles, volumes, parallélisme, orientation',
            ],
            [
              String.raw`**Rotation** $R_u(\theta)$`,
              String.raw`$+1$`,
              String.raw`$R_u(-\theta) = R_u^T(\theta)$`,
              'Longueurs, angles, volumes, parallélisme, orientation',
            ],
            [
              String.raw`**Échelle** $S(s_x, s_y, s_z)$`,
              String.raw`$s_x s_y s_z$`,
              String.raw`$S(1/s_x, 1/s_y, 1/s_z)$`,
              String.raw`Parallélisme ; angles conservés uniquement si $s_x = s_y = s_z$`,
            ],
            [
              String.raw`**Cisaillement** $M_{\text{shear}}$`,
              String.raw`$1$`,
              String.raw`$M_{\text{shear}}(-a, -b)$`,
              'Parallélisme, aires (2D) et volumes (3D) ; angles et longueurs déformés',
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    // =========================================================================
    // SECTION 4 : COMPOSITION, NON-COMMUTATIVITÉ & EXEMPLES 1–2 (Diapos 15–18)
    // =========================================================================
    {
      id: 'ch2-composition-exemples',
      title: '4. Composition de transformations, non-commutativité et exemples du cours',
      slideRange: 'Diapositives 15–18',
      summary: String.raw`Règles de composition des transformations de même nature, ordre de multiplication droite $\to$ gauche, non-commutativité ($T_1 T_2 \neq T_2 T_1$) et résolution complète des Exemples 1 et 2.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La puissance des coordonnées homogènes réside dans la possibilité de **composer** une suite arbitraire de transformations élémentaires en un seul produit matriciel. Avant d'aborder le cas général, la diapositive 15 établit les règles de composition de deux transformations de **même nature**, qui sont particulièrement simples :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-comp-same',
          title: 'Composition de transformations de même nature (Diapositive 15)',
          latex: String.raw`\begin{aligned}
T(x_1, y_1, z_1) \cdot T(x_2, y_2, z_2) &= T(x_1 + x_2,\; y_1 + y_2,\; z_1 + z_2) && \text{(additive et commutative)} \\
R(\theta_1) \cdot R(\theta_2) &= R(\theta_1 + \theta_2) && \text{(additive et commutative autour d'un même axe)} \\
S(x_1, y_1, z_1) \cdot S(x_2, y_2, z_2) &= S(x_1 \cdot x_2,\; y_1 \cdot y_2,\; z_1 \cdot z_2) && \text{(multiplicative et commutative)}
\end{aligned}`,
          note: String.raw`**Attention en 3D** : deux rotations autour d'axes **différents** ne commutent pas en général : $R_x(\theta_1) \cdot R_y(\theta_2) \neq R_y(\theta_2) \cdot R_x(\theta_1)$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Dans le cas général (diapositive 16), lorsque les coordonnées sont représentées en **vecteurs colonnes**, chaque nouvelle transformation $T_k$ appliquée à l'objet est **pré-multipliée** à gauche du produit précédent. La matrice globale se construit donc en multipliant les matrices élémentaires **de droite à gauche** :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-order',
          title: 'Ordre de composition (vecteurs colonnes) et non-commutativité',
          latex: String.raw`T = T_n \cdot T_{n-1} \cdots T_2 \cdot T_1 \quad \Longrightarrow \quad P' = T P = T_n\bigl(\cdots (T_2(T_1 P))\bigr), \qquad \text{avec en général } T_1 T_2 \neq T_2 T_1`,
          note: String.raw`Bien que **non commutative**, la multiplication matricielle est **associative** : $(T_3 T_2) T_1 = T_3 (T_2 T_1)$. On peut donc réduire une pile de $n$ transformations à une unique matrice $4 \times 4$ avant de transformer les sommets d'un objet.`,
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Exemple 1 du cours (Diapositive 17) : Non-commutativité Rotation / Translation',
          body: [
            String.raw`**Énoncé** : *Appliquer une rotation d'angle $\theta$ à un carré dont l'un des sommets se trouve sur l'origine du repère, puis appliquer une translation d'une distance $t_x$ selon l'axe $X$. Qu'obtient-on dans l'ordre inverse ?*`,
            String.raw`Considérons un carré de côté $a$ de sommets $O(0, 0)$, $A(a, 0)$, $B(a, a)$ et $C(0, a)$, avec en 2D homogène $R(\theta)$ et $T(t_x, 0)$.`,
          ],
        },
        {
          type: 'steps',
          title: 'Résolution pas à pas de l’Exemple 1 (Diapositive 17)',
          steps: [
            {
              label: String.raw`Ordre 1 : Rotation d'abord, puis Translation ($M_1 = T(t_x, 0) \cdot R(\theta)$)`,
              detail: String.raw`Le carré pivote d'abord sur place autour de son sommet $O(0, 0)$ d'un angle $\theta$, puis glisse horizontalement de $t_x$ le long de l'axe $X$. Le sommet $O$ se retrouve en $O_1 = (t_x, 0)$ (il reste sur l'axe $X$), et les autres sommets deviennent $A_1 = (a\cos\theta + t_x,\; a\sin\theta)$, $C_1 = (-a\sin\theta + t_x,\; a\cos\theta)$.`,
              latex: String.raw`M_1 = \begin{bmatrix} 1 & 0 & t_x \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta & t_x \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix}`,
            },
            {
              label: String.raw`Ordre 2 (inverse) : Translation d'abord, puis Rotation ($M_2 = R(\theta) \cdot T(t_x, 0)$)`,
              detail: String.raw`Le carré glisse d'abord jusqu'en $(t_x, 0)$, puis tourne **autour de l'origine $(0, 0)$** ! Son sommet $O$ parcourt alors un arc de cercle de rayon $t_x$ centré à l'origine et quitte l'axe $X$ dès que $\theta \neq k\pi$ pour arriver en $O_2 = (t_x\cos\theta,\; t_x\sin\theta)$.`,
              latex: String.raw`M_2 = \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} 1 & 0 & t_x \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta & t_x\cos\theta \\ \sin\theta & \cos\theta & t_x\sin\theta \\ 0 & 0 & 1 \end{bmatrix}`,
            },
            {
              label: 'Conclusion géométrique',
              detail: String.raw`Les deux carrés finaux ont la **même orientation** (même angle $\theta$ dans le bloc $2 \times 2$ supérieur gauche), mais occupent **des positions finales différentes** car leur 3e colonne diffère : $[t_x, 0, 1]^T \neq [t_x\cos\theta, t_x\sin\theta, 1]^T$. Ainsi $T \cdot R \neq R \cdot T$.`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Exemple 2 du cours (Diapositive 18) : Rotation 3D autour d’un axe parallèle à Z',
          body: [
            String.raw`**Énoncé** : *On désire appliquer une rotation à un rectangle selon un axe parallèle à l'axe $Z$ passant par l'un de ses sommets $(p_x, p_y, 0)$. Peut-on appliquer seulement la matrice $R_z$ ? Donner la matrice de transformation.*`,
            String.raw`**Réponse** : **Non !** La matrice élémentaire $R_z(\theta)$ fait tourner les points autour de l'axe $Z$ passant par l'origine $(0, 0, 0)$. L'appliquer directement entraînerait le sommet $(p_x, p_y, 0)$ sur un cercle de rayon $\sqrt{p_x^2 + p_y^2}$ au lieu de le laisser fixe.`,
          ],
        },
        {
          type: 'steps',
          title: 'Méthode de conjugaison en 3 étapes (Exemple 2, Diapositive 18)',
          steps: [
            {
              label: String.raw`Ramener le point pivot à l'origine`,
              detail: String.raw`On applique $T(-p_x, -p_y, 0)$ afin que l'axe de rotation parallèle à $Z$ vienne se confondre avec l'axe $Z$ passant par l'origine.`,
            },
            {
              label: String.raw`Effectuer la rotation élémentaire $R_z(\theta)$`,
              detail: String.raw`On fait pivoter l'objet d'un angle $\theta$ autour de l'axe $Z$.`,
            },
            {
              label: String.raw`Repositionner l'axe à sa position initiale et calculer le produit`,
              detail: String.raw`On applique $T(p_x, p_y, 0)$ en dernier (donc le plus à gauche). La multiplication droite $\to$ gauche donne la matrice composée finale :`,
              latex: String.raw`M = T(p_x, p_y, 0) \cdot R_z(\theta) \cdot T(-p_x, -p_y, 0) = \begin{bmatrix} \cos\theta & -\sin\theta & 0 & p_x(1 - \cos\theta) + p_y\sin\theta \\ \sin\theta & \cos\theta & 0 & p_y(1 - \cos\theta) - p_x\sin\theta \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
            },
            {
              label: String.raw`Vérification de l'invariance du pivot`,
              detail: String.raw`En appliquant $M$ au sommet $[p_x, p_y, 0, 1]^T$, on obtient $x' = p_x\cos\theta - p_y\sin\theta + p_x(1-\cos\theta) + p_y\sin\theta = p_x$ et $y' = p_x\sin\theta + p_y\cos\theta + p_y(1-\cos\theta) - p_x\sin\theta = p_y$ : le pivot est bien immobile !`,
            },
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 5 : CISAILLEMENT (SHEAR) 2D ET 3D (Diapos 19–21)
    // =========================================================================
    {
      id: 'ch2-cisaillement-shear',
      title: '5. Le cisaillement (shear) en 2D et 3D',
      slideRange: 'Diapositives 19–21',
      summary: String.raw`Distorsion affine par glissement de couches parallèles, exemple du carré unité $x' = x + 2y$, généralisation 3D et rôle clé dans les projections oblique et perspective.`,
      blocks: [
        {
          type: 'paragraph',
          text:
            String.raw`Le **cisaillement** (*shear*, également appelé **glissement** dans la suite du support aux diapositives 40, 41, 43 et 55) est une transformation affine qui produit une **distorsion de la forme** d'un objet, comme si l'on faisait glisser des tranches parallèles d'un jeu de cartes les unes par rapport aux autres (diapositive 19). En 2D, elle consiste à décaler la coordonnée $x$ proportionnellement à $y$ (` +
            '`shear x`' +
            String.raw`), ou réciproquement $y$ proportionnellement à $x$ (` +
            '`shear y`' +
            ').',
        },
        {
          type: 'formula',
          id: 'eq-ch2-shear-2d',
          title: 'Cisaillement 2D : équations et matrices 3 × 3 homogènes (Diapositive 19)',
          latex: String.raw`\text{shear } x : \begin{cases} x' = x + sh_x \cdot y \\ y' = y \end{cases} \Longleftrightarrow \begin{bmatrix} 1 & sh_x & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}, \qquad \text{shear } y : \begin{cases} x' = x \\ y' = y + sh_y \cdot x \end{cases} \Longleftrightarrow \begin{bmatrix} 1 & 0 & 0 \\ sh_y & 1 & 0 \\ 0 & 0 & 1 \end{bmatrix}`,
          variables: [
            {
              symbol: 'sh_x',
              meaning: String.raw`Facteur de cisaillement selon $x$ proportionnel à $y$.`,
            },
            {
              symbol: 'sh_y',
              meaning: String.raw`Facteur de cisaillement selon $y$ proportionnel à $x$.`,
            },
          ],
          note: String.raw`Le déterminant d'une matrice de cisaillement vaut toujours **$1$** : le cisaillement déforme les angles et les longueurs, mais **préserve exactement les aires en 2D et les volumes en 3D**.`,
        },
        {
          type: 'table',
          id: 'tab-ch2-shear-example',
          caption: String.raw`Exemple du cours (Diapositive 20) : action du cisaillement $x' = x + 2y$, $y' = y$ ($sh_x = 2$) sur le carré unité $[0, 1]^2$.`,
          headers: ['Sommet initial', String.raw`Calcul ($x' = x + 2y,\; y' = y$)`, 'Sommet transformé', 'Observation'],
          rows: [
            ['$(0, 0)$', String.raw`$x' = 0 + 2(0) = 0,\; y' = 0$`, '$(0, 0)$', 'Fixe (sur la droite $y = 0$)'],
            ['$(1, 0)$', String.raw`$x' = 1 + 2(0) = 1,\; y' = 0$`, '$(1, 0)$', 'Fixe (toute la base $y = 0$ est invariante)'],
            ['$(0, 1)$', String.raw`$x' = 0 + 2(1) = 2,\; y' = 1$`, '$(2, 1)$', String.raw`Décalé de $+2$ selon $X$`],
            ['$(1, 1)$', String.raw`$x' = 1 + 2(1) = 3,\; y' = 1$`, '$(3, 1)$', String.raw`Décalé de $+2$ selon $X$`],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'paragraph',
          text: String.raw`Le carré unité (aire $= 1 \times 1 = 1$) est ainsi transformé en un **parallélogramme** incliné vers la droite, de base $1$, de hauteur $1$ et donc de **même aire $1$**. En **3D** (diapositive 21), le cisaillement décale simultanément **deux axes** d'une valeur proportionnelle à la **troisième coordonnée**. Le cas fondamental pour le système de visualisation est le cisaillement de $X$ et $Y$ relativement à $Z$ :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-shear-3d',
          title: 'Cisaillement 3D de X et Y relativement à Z (Diapositive 21)',
          latex: String.raw`M_{\text{shear}, Z} = \begin{bmatrix} 1 & 0 & a & 0 \\ 0 & 1 & b & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix} \qquad \Longleftrightarrow \qquad \begin{cases} x' = x + a \cdot z \\ y' = y + b \cdot z \\ z' = z \end{cases}`,
          variables: [
            {
              symbol: 'a, b',
              meaning: String.raw`Facteurs de glissement de $x$ et $y$ proportionnellement à la profondeur $z$.`,
            },
          ],
          note: String.raw`Cette matrice $M_{\text{shear}, Z}$ réapparaît à deux moments décisifs du chapitre : dans la **projection parallèle oblique** ($a = L_1\cos\theta$, $b = L_1\sin\theta$, diapo 40) et dans le **redressement du frustum perspectif oblique** (diapos 41–43).`,
        },
      ],
    },

    // =========================================================================
    // SECTION 6 : TRANSFORMATION DE VISUALISATION & CAMÉRA (Diapos 22–29)
    // =========================================================================
    {
      id: 'ch2-transformation-visualisation',
      title: '6. Système de coordonnées de visualisation et matrice caméra V',
      slideRange: 'Diapositives 22–29',
      summary: String.raw`Passage des coordonnées du monde réel aux coordonnées de visualisation : analogie photographique, construction de la base orthonormée $(\vec{u}, \vec{v}, \vec{n})$ et matrice $V = R \cdot T$.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La deuxième grande étape du pipeline (diapositive 22) convertit les **coordonnées dans le monde réel** en **coordonnées de visualisation** (repère attaché à la caméra). Comme le souligne la diapositive 23, cette opération est tout à fait analogue à une **prise de photographie** en trois temps : **positionner la caméra** dans l'espace (origine $P_0$), **choisir son orientation** (direction de visée et inclinaison verticale), puis **rogner la surface visible** selon le cadre de l'image. Les coordonnées réelles sont d'abord exprimées dans ce repère caméra, puis projetées sur le plan de visualisation.`,
        },
        {
          type: 'list',
          title: String.raw`Les trois paramètres définissant le repère de visualisation (Diapositive 24) :`,
          ordered: true,
          items: [
            String.raw`**Le vecteur normal $\vec{N}$ au plan de visualisation** : il fixe la direction de l'axe $Z'$ du repère caméra. Il peut être défini par le point de référence et l'**origine du monde réel** — par exemple un point de référence en $(1, 0, 1)$ donne un plan incliné à $45^\circ$ entre $+x$ et $+z$, tandis que $(1, 0, 0)$ donne un plan parallèle au plan $yz$ (diapositive 25) — ou bien par le **point de référence visé $P$** (*look-at point*) et l'**origine caméra $P_0$**, soit $\vec{N} = \overrightarrow{P P_0} = P_0 - P$ (diapositive 26).`,
            String.raw`**Le vecteur *view-up* $\vec{V}_{\text{up}}$** : il indique approximativement la direction « vers le haut » de la caméra (par exemple $(0, 1, 0)$ pour une caméra horizontale) afin de fixer l'axe $Y'$. Il ne doit **jamais être colinéaire à $\vec{N}$**.`,
            String.raw`**La distance du plan de visualisation** : elle précise la position du plan de projection le long de l'axe $Z'$ par rapport à l'origine caméra $P_0$.`,
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch2-camera-frame',
          title: 'Repère monde (x, y, z) et repère de visualisation caméra P₀(u, v, n)',
          caption: String.raw`Construction de la base orthonormée directe $(\vec{u}, \vec{v}, \vec{n})$ à partir du vecteur normal $\vec{N} = P_0 - P$ et de la projection orthogonale du vecteur *view-up* sur le plan perpendiculaire à $Z'$, suivie de l'alignement sur le repère monde par $T$ puis $R$.`,
          slideRef: 'Diapositives 24–29',
        },
        {
          type: 'paragraph',
          text: String.raw`Pour obtenir un **repère orthonormé direct (règle de la main droite)** $P_0(X', Y', Z')$ de vecteurs unitaires $(\vec{u}, \vec{v}, \vec{n})$, on procède selon la construction géométrique de la diapositive 27 (équivalente au modèle ` + '`gluLookAt`' + String.raw`) : l'axe $Z'$ est porté par le vecteur normal, l'axe $Y'$ est la **projection orthogonale du vecteur *view-up* sur le plan perpendiculaire à $Z'$**, et l'axe $X'$ est perpendiculaire à $Z'$ et $Y'$. Algébriquement, cela se calcule en trois formules vectorielles :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-uvn-basis',
          title: 'Construction de la base orthonormée directe (u, v, n) du repère caméra',
          latex: String.raw`\vec{n} = \frac{\vec{N}}{\|\vec{N}\|} \quad (\text{axe } Z'), \qquad \vec{u} = \frac{\vec{V}_{\text{up}} \times \vec{n}}{\|\vec{V}_{\text{up}} \times \vec{n}\|} \quad (\text{axe } X'), \qquad \vec{v} = \vec{n} \times \vec{u} \quad (\text{axe } Y')`,
          variables: [
            {
              symbol: String.raw`\vec{n} = (n_x, n_y, n_z)`,
              meaning: String.raw`Vecteur unitaire normal au plan de visualisation (avec $\vec{N} = P_0 - P$, la caméra regarde vers $-Z'$).`,
            },
            {
              symbol: String.raw`\vec{u} = (u_x, u_y, u_z)`,
              meaning: String.raw`Vecteur unitaire horizontal (vers la droite de la caméra), orthogonal à $\vec{V}_{\text{up}}$ et $\vec{n}$.`,
            },
            {
              symbol: String.raw`\vec{v} = (v_x, v_y, v_z)`,
              meaning: String.raw`Vecteur unitaire vertical exact de la caméra : projection orthogonale normalisée de $\vec{V}_{\text{up}}$ sur le plan orthogonal à $\vec{n}$ (déjà normé car $\vec{n} \perp \vec{u}$ sont unitaires).`,
            },
          ],
          note: String.raw`On vérifie immédiatement que $(\vec{u}, \vec{v}, \vec{n})$ est directe : $\vec{u} \times \vec{v} = \vec{u} \times (\vec{n} \times \vec{u}) = \vec{n}$.`,
        },
        {
          type: 'steps',
          title: 'Passage des coordonnées monde aux coordonnées de visualisation (Diapositives 28–29)',
          steps: [
            {
              label: String.raw`Étape 1 : Superposer les origines par translation $T(-x_0, -y_0, -z_0)$`,
              detail: String.raw`Dans la vignette 1 de la diapositive 28, le repère caméra $(u, v, n)$ est décalé en $P_0(x_0, y_0, z_0)$ et incliné. La translation $T(-x_0, -y_0, -z_0)$ amène l'origine $P_0$ du repère caméra sur l'origine $(0, 0, 0)$ du monde réel (vignette 2).`,
            },
            {
              label: String.raw`Étape 2 : Aligner les axes par la rotation orthogonale $R$`,
              detail: String.raw`La rotation $R$ tourne le repère caméra de sorte que $\vec{u}$ s'aligne sur $+x$, $\vec{v}$ sur $+y$ et $\vec{n}$ sur $+z$ (vignette 3). En appliquant $T$ puis $R$ à tous les points de la scène, on obtient leurs coordonnées dans le repère de visualisation.`,
            },
          ],
        },
        {
          type: 'formula',
          id: 'eq-ch2-view-matrix',
          title: 'Matrice de transformation de visualisation V = R · T (Diapositive 29)',
          latex: String.raw`\begin{bmatrix} x' \\ y' \\ z' \\ 1 \end{bmatrix} = \underbrace{\begin{bmatrix} u_x & u_y & u_z & 0 \\ v_x & v_y & v_z & 0 \\ n_x & n_y & n_z & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}}_{R} \underbrace{\begin{bmatrix} 1 & 0 & 0 & -x_0 \\ 0 & 1 & 0 & -y_0 \\ 0 & 0 & 1 & -z_0 \\ 0 & 0 & 0 & 1 \end{bmatrix}}_{T} \begin{bmatrix} x \\ y \\ z \\ 1 \end{bmatrix} = \begin{bmatrix} u_x & u_y & u_z & -(\vec{u}\cdot P_0) \\ v_x & v_y & v_z & -(\vec{v}\cdot P_0) \\ n_x & n_y & n_z & -(\vec{n}\cdot P_0) \\ 0 & 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} x \\ y \\ z \\ 1 \end{bmatrix}`,
          variables: [
            {
              symbol: 'P_0 = (x_0, y_0, z_0)',
              meaning: String.raw`Position de la caméra dans le repère du monde réel.`,
            },
            {
              symbol: String.raw`\vec{u}\cdot P_0`,
              meaning: String.raw`Produit scalaire $u_x x_0 + u_y y_0 + u_z z_0$ (idem pour $\vec{v}\cdot P_0$ et $\vec{n}\cdot P_0$).`,
            },
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Pourquoi u, v, n sont-ils placés en LIGNES dans R (et non en colonnes) ?',
          body: [
            String.raw`La matrice $R_{\text{cam} \to \text{monde}}$ qui envoie la base canonique $(\vec{e}_x, \vec{e}_y, \vec{e}_z)$ sur $(\vec{u}, \vec{v}, \vec{n})$ contient $\vec{u}, \vec{v}, \vec{n}$ en **colonnes**.`,
            String.raw`Or nous voulons la transformation **inverse**, qui envoie $\vec{u} \mapsto \vec{e}_x$, $\vec{v} \mapsto \vec{e}_y$ et $\vec{n} \mapsto \vec{e}_z$ ! Comme la base $(\vec{u}, \vec{v}, \vec{n})$ est **orthonormée**, l'inverse de cette matrice est simplement sa **transposée** : $R = R_{\text{cam} \to \text{monde}}^{-1} = R_{\text{cam} \to \text{monde}}^T$, où $\vec{u}, \vec{v}, \vec{n}$ apparaissent donc en **lignes**.`,
            String.raw`**Test réflexe à l'examen** : multipliez $V$ par $[x_0, y_0, z_0, 1]^T$ — vous devez impérativement trouver $[0, 0, 0, 1]^T$ (la caméra se situe à l'origine de son propre repère), et $R \cdot [u_x, u_y, u_z, 0]^T$ doit donner $[1, 0, 0, 0]^T$.`,
          ],
        },
      ],
    },

    // =========================================================================
    // SECTION 7 : VOLUME DE VISUALISATION & PROJECTIONS PARALLÈLES (Diapos 30–40)
    // =========================================================================
    {
      id: 'ch2-projections-paralleles',
      title: '7. Volume de visualisation et projections parallèles (orthogonale et oblique)',
      slideRange: 'Diapositives 30–40',
      summary: String.raw`Fenêtre et volume de visualisation (plans *near* et *far*), comparaison parallèle vs perspective, matrices orthogonale et oblique ($L_1 = 1/\tan\alpha$, Cavalière et Cabinet).`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Une fois les points exprimés dans le repère de visualisation, la troisième étape du pipeline (diapositives 30–31) consiste à les projeter de l'espace 3D sur le **plan 2D de visualisation**. Il existe deux grandes familles de projection (diapositive 32) :`,
        },
        {
          type: 'list',
          items: [
            String.raw`**La projection parallèle** (*parallel projection*) : les rayons de projection sont **parallèles entre eux** (équivalent à un centre de projection situé à l'infini). Un segment $P_1 P_2$ conserve ses proportions quelle que soit sa profondeur ; les droites parallèles restent parallèles. Idéale pour la CAO, l'architecture et les dessins techniques.`,
            String.raw`**La projection perspective** (*perspective projection*) : tous les rayons convergent vers un unique point appelé **point de référence de projection** (*PRP*, centre de projection). Un objet éloigné est projeté plus petit qu'un objet proche (raccourcissement perspectif), offrant un réalisme visuel conforme à l'œil humain et à l'appareil photo.`,
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch2-projections-compare',
          title: 'Comparaison des projections parallèle (orthogonale, oblique) et perspective',
          caption: String.raw`Direction des rayons de projection et forme du volume de visualisation borné entre le plan proche (*near*) et le plan éloigné (*far*) : parallélépipède droit, parallélépipède incliné ou pyramide tronquée (*view frustum*).`,
          slideRef: 'Diapositives 31–42',
        },
        {
          type: 'paragraph',
          text: String.raw`Sur le plan de visualisation, on délimite un rectangle appelé **fenêtre de visualisation** (ou fenêtre de projection, $[xw_{\min}, xw_{\max}] \times [yw_{\min}, yw_{\max}]$, diapositive 33) afin de sélectionner la portion de scène à afficher. Les rayons passant par les 4 coins de cette fenêtre engendrent un **volume de visualisation** infini en $Z$ (diapositive 34) : un **prisme** en projection parallèle, ou une **pyramide** en projection perspective. Pour obtenir un volume borné (diapositive 35), on le tronque selon l'axe $Z$ par deux plans parallèles au plan de visualisation : le **plan proche** (*near plane*) et le **plan éloigné** (*far plane*). Le volume devient alors un **parallélépipède fini** (projection parallèle) ou une **pyramide tronquée** (*view frustum*, projection perspective). Cette limitation élimine les objets situés derrière ou trop près de la caméra (évitant notamment la division par zéro) ainsi que les objets trop lointains, tout en préservant la précision du tampon de profondeur (Z-buffer).`,
        },
        {
          type: 'paragraph',
          text: String.raw`La **projection parallèle** est entièrement spécifiée par un unique **vecteur de projection** $\vec{V}$ donnant la direction commune de tous les rayons (diapositive 36). Elle se divise en deux sous-catégories : elle est **orthogonale** lorsque $\vec{V}$ est **perpendiculaire** au plan de visualisation, et **oblique** dans le cas contraire. Comme l'illustre la diapositive 37, tout volume parallèle oblique peut être redressé en un parallélépipède droit au moyen d'un cisaillement (*shear*).`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-ortho',
          title: 'Projection parallèle orthogonale sur le plan z = 0 (Diapositive 38)',
          latex: String.raw`\begin{cases} x_p = x \\ y_p = y \end{cases} \qquad \Longleftrightarrow \qquad M_{\text{ortho}} = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
          note: String.raw`Si l'on souhaite conserver la profondeur $z$ pour le *clipping* 3D et l'élimination des parties cachées (Z-buffer), on maintient la 3e ligne à $[0, 0, 1, 0]$ avant l'étape de normalisation.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Dans le cas de la **projection parallèle oblique** sur le plan de visualisation $z = 0$ (diapositive 39), un point $3D$ $(x, y, z)$ se projette orthogonalement en $(x, y)$ et obliquement en $(x_p, y_p)$. Dans le triangle rectangle formé par $(x, y, z)$, $(x, y)$ et $(x_p, y_p)$, si $\alpha$ désigne l'angle entre la droite de projection oblique et le plan de visualisation, la distance $L$ séparant $(x, y)$ de $(x_p, y_p)$ vérifie $\tan\alpha = z / L$, soit $L = z / \tan\alpha$. En notant $\theta$ l'angle que fait ce segment de longueur $L$ avec l'axe $+x$ dans le plan de visualisation, on obtient les équations et la matrice de la projection oblique (diapositives 39–40) :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-oblique',
          title: 'Équations et matrice de la projection parallèle oblique (Diapositives 39–40)',
          latex: String.raw`L = \frac{z}{\tan\alpha}, \quad L_1 = \frac{1}{\tan\alpha} = \cot\alpha \implies \begin{cases} x_p = x + z \cdot L_1 \cos\theta \\ y_p = y + z \cdot L_1 \sin\theta \end{cases}, \qquad M_{\text{oblique}} = \begin{bmatrix} 1 & 0 & L_1 \cos\theta & 0 \\ 0 & 1 & L_1 \sin\theta & 0 \\ 0 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
          variables: [
            {
              symbol: String.raw`\alpha`,
              meaning: String.raw`Angle entre les rayons de projection obliques et le plan de visualisation ($0^\circ < \alpha \le 90^\circ$).`,
            },
            {
              symbol: String.raw`\theta`,
              meaning: String.raw`Angle d'orientation de la fuite dans le plan de visualisation $(x, y)$ par rapport à $+x$ (souvent $30^\circ$ ou $45^\circ$).`,
            },
            {
              symbol: 'L_1',
              meaning: String.raw`Rapport de raccourcissement des arêtes perpendiculaires au plan de projection ($L_1 = L / z = 1 / \tan\alpha$).`,
            },
          ],
          note: String.raw`**Observation clé de la diapositive 40** : $M_{\text{oblique}}$ **correspond à un glissement** (*shear* 3D de facteurs $a = L_1\cos\theta$ et $b = L_1\sin\theta$) suivi d'une projection orthogonale ($M_{\text{oblique}} = M_{\text{ortho}} \cdot M_{\text{shear}, Z}$).`,
        },
        {
          type: 'table',
          id: 'tab-ch2-oblique-cases',
          caption: String.raw`Cas particuliers classiques de la projection parallèle oblique selon le paramètre $L_1 = 1/\tan\alpha$.`,
          headers: ['Projection', 'Angle α', 'Facteur L₁ = 1/tan(α)', 'Effet sur les arêtes selon Z'],
          rows: [
            [
              '**Orthogonale**',
              String.raw`$\alpha = 90^\circ$`,
              String.raw`$L_1 = 0$`,
              String.raw`Les arêtes selon $Z$ se projettent sur un point ($x_p = x, y_p = y$).`,
            ],
            [
              '**Cavalière**',
              String.raw`$\alpha = 45^\circ$`,
              String.raw`$L_1 = 1$`,
              String.raw`Les arêtes perpendiculaires au plan conservent leur **vraie longueur** ($L = z$), mais paraissent visuellement exagérées.`,
            ],
            [
              '**Cabinet**',
              String.raw`$\alpha = \arctan(2) \approx 63{,}4^\circ$`,
              String.raw`$L_1 = \dfrac{1}{2}$`,
              String.raw`Les arêtes en profondeur sont **réduites de moitié** ($L = z/2$), offrant un rendu nettement plus réaliste.`,
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    // =========================================================================
    // SECTION 8 : PROJECTION PERSPECTIVE (Diapos 41–48)
    // =========================================================================
    {
      id: 'ch2-projection-perspective',
      title: '8. La projection perspective et la matrice Mproj',
      slideRange: 'Diapositives 41–48',
      summary: String.raw`Décomposition en trois transformations ($M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$), équations paramétriques de projection et division perspective homogène.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`Dans le cas le plus général, le point de référence de projection $PRP = (x_{prp}, y_{prp}, z_{prp})$ n'est pas aligné avec le centre de la fenêtre de visualisation : le volume de vue est alors une **pyramide tronquée oblique** (asymétrique). Les diapositives 41 et 42 décomposent la projection perspective complète en **trois transformations successives** :`,
        },
        {
          type: 'steps',
          title: 'Évolution géométrique du volume de vue en projection perspective (Diapositives 41–42)',
          steps: [
            {
              label: String.raw`Étape 1 : Glissement ($M_{\text{shear}}$)`,
              detail: String.raw`On cisaille l'espace selon $Z$ pour que la droite reliant le $PRP$ au centre de la fenêtre $[xw_{\min}, xw_{\max}] \times [yw_{\min}, yw_{\max}]$ (dans le plan $z = 0$) devienne **perpendiculaire** au plan de visualisation.`,
            },
            {
              label: String.raw`Étape 2 : Translation ($M_{\text{translate}}$)`,
              detail: String.raw`On translate le centre de la fenêtre sur l'origine $(0, 0, 0)$ : l'axe central de la pyramide tronquée (reliant le $PRP$ et le centre du volume) coïncide désormais exactement avec l'axe $Z$ (frustum symétrique).`,
            },
            {
              label: String.raw`Étape 3 : Changement d'échelle perspectif ($M_{\text{scale}}$)`,
              detail: String.raw`Un changement d'échelle proportionnel à **$1/z$** (réalisé via la coordonnée homogène $w'$) transforme la pyramide tronquée symétrique en un **parallélépipède droit**, sur lequel une simple projection orthogonale donne les coordonnées projetées $(x_p, y_p)$ !`,
            },
          ],
        },
        {
          type: 'formula',
          id: 'eq-ch2-persp-shear-trans',
          title: 'Matrices de glissement et de translation du frustum oblique (Diapositives 43–44)',
          latex: String.raw`M_{\text{shear}} = \begin{bmatrix} 1 & 0 & a & 0 \\ 0 & 1 & b & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}, \qquad M_{\text{translate}} = \begin{bmatrix} 1 & 0 & 0 & -xw_{\text{centre}} \\ 0 & 1 & 0 & -yw_{\text{centre}} \\ 0 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1 \end{bmatrix}`,
          variables: [
            {
              symbol: String.raw`xw_{\text{centre}},\; yw_{\text{centre}}`,
              meaning: String.raw`Centre de la fenêtre de visualisation : $xw_{\text{centre}} = \dfrac{xw_{\min} + xw_{\max}}{2}$ et $yw_{\text{centre}} = \dfrac{yw_{\min} + yw_{\max}}{2}$.`,
            },
            {
              symbol: 'a, b',
              meaning: String.raw`Facteurs de glissement (diapositive 43) : $a = \dfrac{-x_{prp} + (xw_{\min} + xw_{\max})/2}{z_{prp}}$ et $b = \dfrac{-y_{prp} + (yw_{\min} + yw_{\max})/2}{z_{prp}}$.`,
            },
          ],
          note: String.raw`Vérification algébrique : $M_{\text{shear}}$ laisse fixe le centre de la fenêtre $(xw_c, yw_c, 0)$ et envoie $PRP(x_{prp}, y_{prp}, z_{prp})$ en $(xw_c, yw_c, z_{prp})$ ; puis $M_{\text{translate}}$ envoie respectivement ces deux points sur $(0, 0, 0)$ et $(0, 0, z_{prp})$, alignés sur l'axe $Z$ !`,
        },
        {
          type: 'callout',
          variant: 'note',
          title: 'Vigilance importante sur la coquille des diapositives 43–44 : coefficient (3, 3) = 1',
          body: [
            String.raw`Sur les diapositives 43 et 44 du support imprimé, le coefficient en position $(3, 3)$ de $M_{\text{shear}}$ et $M_{\text{translate}}$ apparaît égal à **$0$** (par reprise de la matrice de projection oblique de la diapositive 40).`,
            String.raw`Dans la composition $M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}$, ce coefficient **doit impérativement valoir $1$** (conformément aux diapositives 12 et 21). S'il valait $0$, la coordonnée $z$ de chaque point serait écrasée à $0$ dès la première matrice : le $PRP$ lui-même tomberait en $(0, 0, 0)$ et toute dépendance en profondeur $1/(z_{prp} - z)$ serait détruite !`,
          ],
        },
        {
          type: 'paragraph',
          text: String.raw`Une fois le volume aligné sur l'axe $Z$ (diapositive 45), le plan de visualisation se situe à l'abscisse $z = z_p$ et le point de référence de projection est en $(0, 0, z_{prp})$. Un point 3D $(x, y, z)$ est relié au $PRP$ par un rayon droit dont la représentation paramétrique (diapositive 46) s'écrit, pour $u \in [0, 1]$ ($u = 0$ en $(x, y, z)$ et $u = 1$ au $PRP$) :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-persp-param',
          title: 'Équation paramétrique du rayon et coordonnées projetées en perspective (Diapositives 46–47)',
          latex: String.raw`\begin{cases} x' = x - x u \\ y' = y - y u \\ z' = z - (z - z_{prp}) u \end{cases} \xrightarrow{z' = z_p} u = \frac{z_p - z}{z_{prp} - z} \implies \begin{cases} x_p = x \left(\dfrac{z_{prp} - z_p}{z_{prp} - z}\right) \\[10pt] y_p = y \left(\dfrac{z_{prp} - z_p}{z_{prp} - z}\right) \end{cases}`,
          variables: [
            {
              symbol: 'z_{prp}',
              meaning: String.raw`Coordonnée $Z$ du point de référence de projection $(0, 0, z_{prp})$ sur l'axe aligné.`,
            },
            {
              symbol: 'z_p',
              meaning: String.raw`Position du plan de visualisation (perpendiculaire à l'axe $Z$).`,
            },
            {
              symbol: 'x_p, y_p',
              meaning: String.raw`Coordonnées projetées du point $(x, y, z)$ sur le plan de visualisation $z = z_p$.`,
            },
          ],
          note: String.raw`La substitution utilise l'identité $1 - u = 1 - \frac{z_p - z}{z_{prp} - z} = \frac{z_{prp} - z_p}{z_{prp} - z}$. Dans le cas particulier simple où $z_{prp} = 0$, on retrouve immédiatement $x_p = x \cdot \frac{z_p}{z}$ et $y_p = y \cdot \frac{z_p}{z}$ (proportionnel à $1/z$).`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-mproj',
          title: 'Matrice globale de projection perspective et forme homogène de Mscale (Diapositive 48)',
          latex: String.raw`M_{\text{proj}} = M_{\text{scale}} \cdot M_{\text{translate}} \cdot M_{\text{shear}}, \qquad M_{\text{scale}} = \begin{bmatrix} 1 & 0 & 0 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 0 & s_z & t_z \\ 0 & 0 & -\dfrac{1}{z_{prp} - z_p} & \dfrac{z_{prp}}{z_{prp} - z_p} \end{bmatrix}`,
          note: String.raw`Comme $x_p$ et $y_p$ divisent par $(z_{prp} - z)$, c'est la **4e ligne** de $M_{\text{scale}}$ qui place $w' = \frac{z_{prp} - z}{z_{prp} - z_p}$ dans la coordonnée homogène ! Après **division homogène** par $w'$, on retrouve exactement $x_p = x/w' = x\frac{z_{prp} - z_p}{z_{prp} - z}$ et $y_p = y/w' = y\frac{z_{prp} - z_p}{z_{prp} - z}$. Les coefficients $s_z, t_z$ conservent un ordre de profondeur monotone pour le Z-buffer (ou valent $0$ si l'on projette directement sur $z = 0$).`,
        },
        {
          type: 'table',
          id: 'tab-ch2-proj-compare',
          caption: String.raw`Synthèse comparative des trois modes de projection du chapitre.`,
          headers: ['Critère', 'Parallèle orthogonale', 'Parallèle oblique', 'Perspective'],
          rows: [
            [
              '**Rayons de projection**',
              String.raw`Parallèles et $\perp$ au plan de vue`,
              String.raw`Parallèles et inclinés ($\alpha \neq 90^\circ$)`,
              'Convergents vers le $PRP$',
            ],
            [
              '**Parallélisme**',
              'Conservé',
              'Conservé',
              String.raw`Non conservé (points de fuite, sauf droites $\parallel$ au plan de vue)`,
            ],
            [
              '**Proportions / Réalisme**',
              'Vraies grandeurs (faible réalisme)',
              'Compromis (Cavalière $L_1=1$, Cabinet $L_1=1/2$)',
              'Raccourcissement en $1/z$ (réalisme photographique)',
            ],
            [
              '**Volume de vue initial**',
              'Parallélépipède droit',
              'Parallélépipède oblique',
              'Pyramide tronquée (*frustum*)',
            ],
            [
              '**Conversion en parallélépipède**',
              'Aucune',
              'Glissement (*shear*)',
              'Glissement + Translation + Échelle perspective',
            ],
            [
              '**Usages privilégiés**',
              'CAO, plans d’architecture, ingénierie',
              'Dessin technique, vues axonométriques rapides',
              'Jeux vidéo, cinéma 3D, réalité virtuelle',
            ],
          ],
          stickyFirstCol: true,
        },
      ],
    },

    // =========================================================================
    // SECTION 9 : CLIPPING 3D, NORMALISATION & VIEWPORT (Diapos 49–58)
    // =========================================================================
    {
      id: 'ch2-clipping-normalisation-viewport',
      title: '9. Clipping 3D, normalisation [-1, 1]³ et transformation Viewport',
      slideRange: 'Diapositives 49–58',
      summary: String.raw`Distinction fenêtre vs *viewport*, découpage par les 6 demi-espaces $Ax+By+Cz+D \gtrless 0$, passage au cube normalisé $[-1, 1]^3$ et projection vers l'écran.`,
      blocks: [
        {
          type: 'paragraph',
          text: String.raw`La diapositive 49 clarifie deux notions souvent confondues : la **fenêtre** (*window*) sélectionne la portion de la **scène** à visualiser, tandis que le ***Viewport*** (clôture d'affichage) désigne la zone rectangulaire de l'**écran** sur laquelle cette fenêtre est affichée. Le ***clipping*** (découpage) est l'opération consistant à **identifier les portions de la scène situées à l'intérieur ou à l'extérieur** d'une région délimitée afin de ne conserver et rastériser que les primitives visibles.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Où effectuer ce découpage dans le pipeline (diapositive 50) ? Deux approches existent : **dans le repère du monde réel** (ce qui évite de transformer les objets hors champ, mais impose des calculs complexes contre des plans orientés arbitrairement), ou **après transformation dans le repère de visualisation et projection**, approche retenue par les pipelines graphiques modernes parce qu'elle ramène le volume à une géométrie simple.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Le *clipping* 3D prolonge naturellement les algorithmes de *clipping* 2D (tels que Cohen-Sutherland, Liang-Barsky ou Sutherland-Hodgman) en remplaçant les 4 droites de la fenêtre 2D par les **6 plans** délimitant le volume de visualisation : gauche, droite, bas, haut, proche (*near*) et éloigné (*far*) (diapositives 51–52). Chaque plan est décrit par son équation cartésienne $f(x, y, z) = A x + B y + C z + D = 0$, dont le vecteur normal $\vec{n} = (A, B, C)$ pointe vers l'**extérieur** du volume.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-clipping-plane',
          title: 'Test de demi-espace et intersection analytique segment / plan (Diapositives 52–53)',
          latex: String.raw`f(x, y, z) = Ax + By + Cz + D \begin{cases} > 0 & \text{(extérieur du plan)} \\ < 0 & \text{(intérieur du plan)} \\ = 0 & \text{(sur le plan)} \end{cases}, \qquad t = -\frac{Ax_1 + By_1 + Cz_1 + D}{A(x_2 - x_1) + B(y_2 - y_1) + C(z_2 - z_1)}`,
          variables: [
            {
              symbol: '(A, B, C)',
              meaning: String.raw`Vecteur normal au plan de *clipping*, orienté vers l'**extérieur** du volume de visualisation.`,
            },
            {
              symbol: String.raw`t \in [0, 1]`,
              meaning: String.raw`Paramètre d'intersection du segment $P(t) = P_1 + t(P_2 - P_1)$ avec le plan ; le point de coupe vaut $I = P_1 + t(P_2 - P_1)$.`,
            },
          ],
        },
        {
          type: 'list',
          title: String.raw`Les trois décisions du clipping 3D sur un segment $P_1 P_2$ (Diapositive 53) :`,
          ordered: true,
          items: [
            String.raw`**Rejet trivial (élimination)** : si les **deux extrémités** vérifient $Ax + By + Cz + D > 0$ pour un **même plan**, le segment est entièrement hors champ et immédiatement éliminé.`,
            String.raw`**Acceptation triviale (sauvegarde)** : si les deux extrémités vérifient $Ax + By + Cz + D < 0$ pour **l'ensemble des 6 plans**, le segment est intégralement sauvegardé.`,
            String.raw`**Découpage (intersection)** : lorsqu'une extrémité est à l'intérieur et l'autre à l'extérieur d'un plan (ou qu'aucun test trivial ne conclut), on calcule l'intersection exacte $I$ en résolvant simultanément l'équation du plan et l'équation paramétrique du segment, puis on remplace l'extrémité externe par $I$. Les **surfaces polygonales** sont traitées de la même manière, arête par arête et plan par plan (diapositive 54).`,
          ],
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Règle d’or du pipeline : convertir en parallélépipède avant le clipping (Diapositives 54–55)',
          body: [
            String.raw`Les plans **proche (*near*)** et **éloigné (*far*)** étant parallèles au plan de visualisation, ils possèdent déjà une **coordonnée $Z$ constante** ($z = z_{\text{near}}$ et $z = z_{\text{far}}$), ce qui rend les calculs d'intersection triviaux.`,
            String.raw`En revanche, les **4 plans latéraux** sont inclinés en projection oblique ou perspective. Pour simplifier radicalement les intersections, la diapositive 54 énonce la règle fondamentale : **« On applique la projection qui transforme les coordonnées en coordonnées orthogonales parallèles, ensuite, on applique le clipping. »**`,
          ],
        },
        {
          type: 'table',
          id: 'tab-ch2-recap-slide55',
          caption: String.raw`Récapitulatif de la diapositive 55 : transformations nécessaires pour convertir le volume de visualisation en parallélépipède droit.`,
          headers: ['Type de projection', 'Forme initiale du volume', 'Transformation vers le parallélépipède droit'],
          rows: [
            ['**Projection parallèle orthogonale**', 'Parallélépipède droit', 'Aucune transformation nécessaire'],
            ['**Projection parallèle oblique**', 'Parallélépipède incliné', 'Un **glissement** (*shear*)'],
            [
              '**Projection perspective**',
              'Pyramide tronquée (*frustum*)',
              'Combinaison de **glissement**, **translation** et **changement d’échelle** (perspectif)',
            ],
          ],
          stickyFirstCol: true,
        },
        {
          type: 'paragraph',
          text: String.raw`Une fois le volume mis sous forme parallélépipédique $[x_{\min}, x_{\max}] \times [y_{\min}, y_{\max}] \times [z_{\min}, z_{\max}]$, il est transformé en **volume de visualisation normalisé** (espace NDC, *Normalized Device Coordinates*, diapositive 56). Bien que le texte parle de « cube unitaire », le schéma de la diapositive 56 annote explicitement les sommets $(-1, 1, 1)$, $(1, 1, 1)$, $(1, -1, 1)$ et $(1, 1, -1)$ : il s'agit du **cube canonique $[-1, 1]^3$** (demi-arête égale à $1$, arête de longueur $2$, convention OpenGL). Cette normalisation remplit un double objectif : assurer l'**indépendance vis-à-vis de la taille de l'écran** et réduire les 6 tests de *clipping* aux inégalités élémentaires $-1 \le x \le 1$, $-1 \le y \le 1$, $-1 \le z \le 1$.`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-norm-viewport',
          title: 'Matrice de normalisation vers le cube canonique [-1, 1]³ (Diapositive 56)',
          latex: String.raw`M_{\text{norm}} = S\!\left(\frac{2}{x_{\max}-x_{\min}},\; \frac{2}{y_{\max}-y_{\min}},\; \frac{2}{z_{\max}-z_{\min}}\right) \cdot T\!\left(-\frac{x_{\min}+x_{\max}}{2},\; -\frac{y_{\min}+y_{\max}}{2},\; -\frac{z_{\min}+z_{\max}}{2}\right)`,
          note: String.raw`Le parallélépipède est d'abord centré à l'origine par translation, puis mis à l'échelle pour tenir exactement dans $[-1, 1]^3$.`,
        },
        {
          type: 'paragraph',
          text: String.raw`Enfin, la quatrième et dernière étape du pipeline (**transformations liées au poste de travail**, diapositives 57–58) projette le carré normalisé $[-1, 1]^2$ vers le rectangle ***Viewport*** $[x_{v,\min}, x_{v,\max}] \times [y_{v,\min}, y_{v,\max}]$ (largeur $W_v = x_{v,\max} - x_{v,\min}$, hauteur $H_v = y_{v,\max} - y_{v,\min}$) de l'écran physique. Comme l'énonce la diapositive 58, on effectue un **changement d'échelle** suivi d'une **translation** ($T \cdot S$) :`,
        },
        {
          type: 'formula',
          id: 'eq-ch2-viewport',
          title: 'Équations et matrice de la transformation Viewport (Diapositive 58)',
          latex: String.raw`\begin{cases} x_s = \dfrac{W_v}{2}\, x_n + \left(x_{v,\min} + \dfrac{W_v}{2}\right) \\[10pt] y_s = \dfrac{H_v}{2}\, y_n + \left(y_{v,\min} + \dfrac{H_v}{2}\right) \end{cases} \Longleftrightarrow \begin{bmatrix} x_s \\ y_s \\ 1 \end{bmatrix} = \begin{bmatrix} \frac{W_v}{2} & 0 & x_{v,\min} + \frac{W_v}{2} \\ 0 & \frac{H_v}{2} & y_{v,\min} + \frac{H_v}{2} \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} x_n \\ y_n \\ 1 \end{bmatrix}`,
          variables: [
            {
              symbol: '(x_n, y_n)',
              meaning: String.raw`Coordonnées normalisées dans $[-1, 1] \times [-1, 1]$.`,
            },
            {
              symbol: '(x_s, y_s)',
              meaning: String.raw`Coordonnées d'affichage finales (en pixels) dans le *viewport* de l'écran.`,
            },
            {
              symbol: 'W_v, H_v',
              meaning: String.raw`Largeur ($x_{v,\max} - x_{v,\min}$) et hauteur ($y_{v,\max} - y_{v,\min}$) du *viewport* en pixels.`,
            },
          ],
          note: String.raw`Dans le cas général d'une fenêtre $[x_{n,\min}, x_{n,\max}] \times [y_{n,\min}, y_{n,\max}]$, on applique $x_s = x_{v,\min} + (x_n - x_{n,\min})\frac{W_v}{x_{n,\max} - x_{n,\min}}$ (et de même pour $y_s$). Attention : si le rapport d'aspect $W_v / H_v$ du *viewport* diffère de celui de la fenêtre de visualisation, l'image subit un étirement (distorsion anamorphique).`,
        },
      ],
    },
  ],
};
