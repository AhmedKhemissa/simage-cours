import type { CourseExercise } from '../../types/course';

export const exercisesCh3: CourseExercise[] = [
  {
    id: 'ex-ch3-01',
    chapterId: 'ch3',
    number: 1,
    title: 'Architecture complète du GPU Rendering Pipeline',
    category: 'Question de cours',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'Le GPU est un processeur massivement parallèle organisé autour d’un pipeline graphique spécialisé. Présentez de manière complète le **GPU Rendering Pipeline** vu en cours.',
    subQuestions: [
      'Rappelez le découpage macroscopique en **deux sous-pipelines**, puis donnez dans l’ordre strict les **six étapes principales** du pipeline graphique (de l’application CPU au *framebuffer*).',
      'Indiquez précisément à quelles étapes interviennent : le *Vertex Shader*, le *Geometry Shader*, le *Fragment Shader*, le *Depth Buffer (Z-buffer)* et le *Stencil Buffer*.',
      'Expliquez rigoureusement la différence entre un **fragment** et un **pixel**.',
    ],
    hint:
      'Vérifiez que la **rastérisation** précède bien le **fragment shading** et que **Tests et Blending** se place entre le *fragment shading* et le *framebuffer*.',
    solution: [
      {
        heading: '1. Les deux sous-pipelines et les six étapes ordonnées',
        text: 'Macroscopiquement, le pipeline se divise en **Pipeline géométrique** (sommets, transformations, projection) et **Pipeline rastérisation et shading** (conversion en fragments et calcul de couleur). Les 6 étapes s’enchaînent dans l’ordre strict :',
        latex: String.raw`\boxed{\text{1. Application (CPU)}} \longrightarrow \boxed{\text{2. Vertex Processing}} \longrightarrow \boxed{\text{3. Rasterisation}} \longrightarrow \boxed{\text{4. Fragment Shading}} \longrightarrow \boxed{\text{5. Tests \& Blending}} \longrightarrow \boxed{\text{6. Framebuffer}}`,
      },
      {
        heading: '2. Positionnement des shaders et des buffers',
        text: '- **Vertex Shader** (obligatoire) et **Geometry Shader** (optionnel) : étape 2 (**Vertex Processing**), alimentés par les **Vertex Buffer (VBO)**, **Index Buffer (IBO)** et **VAO**.\n- **Fragment Shader** (obligatoire) : étape 4 (**Fragment / Pixel Shading**), après génération des fragments à l’étape 3.\n- **Depth Buffer (Z-buffer)** et **Stencil Buffer** : étape 5 (**Tests et Blending**) pour rejeter les fragments cachés ou masqués.\n- **Frame Buffer** : étape 6 (stockage final des pixels couleur).',
      },
      {
        heading: '3. Différence entre fragment et pixel',
        text: 'Un **fragment** est un *candidat à devenir un pixel* (diapo 12) : généré par la rastérisation pour un triangle donné, il porte une position $(x, y)$, une profondeur $z$ et une couleur calculée par le *fragment shader*, mais peut encore être rejeté lors de l’étape 5 (Z-test ou *stencil test*). Un **pixel** est l’élément définitif stocké dans le *framebuffer* et affiché à l’écran.',
      },
    ],
    keyTakeaway:
      'Ne placez jamais le *Fragment Shading* avant la *Rasterisation*, et rappelez toujours que plusieurs fragments peuvent se disputer un même pixel écran.',
    slideRef: 'Diapositives 2–4, 9 et 12',
  },
  {
    id: 'ex-ch3-02',
    chapterId: 'ch3',
    number: 2,
    title: 'Rastérisation et trace numérique du sur-échantillonnage uniforme (SSAA 2×2)',
    category: 'Algorithme & Trace',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt:
      'On rastérise un segment vectoriel vert de couleur $C_{\\text{seg}} = (0,\\; 0{,}8,\\; 0)$ sur un fond blanc $C_{\\text{fond}} = (1,\\; 1,\\; 1)$ à l’aide d’un **sur-échantillonnage uniforme $2 \\times 2$** ($N = 4$ sous-échantillons par pixel). Le tableau ci-dessous donne le nombre de sous-échantillons couverts par le segment pour quatre pixels voisins le long du bord (cf. diapositive 8).',
    dataTable: {
      caption: 'Couverture des 4 sous-échantillons (SSAA 2×2) pour 4 pixels du bord',
      headers: ['Pixel', 'Sous-échantillons couverts ($m$ sur $4$)', 'Couverture (%)', 'Couleur $C_{\\text{pixel}}$ à calculer'],
      rows: [
        ['$P_1 = (2, 2)$', '$4 / 4$', '$100\\%$', 'À calculer'],
        ['$P_2 = (3, 2)$', '$1 / 4$', '$25\\%$', 'À calculer'],
        ['$P_3 = (4, 3)$', '$3 / 4$', '$75\\%$', 'À calculer'],
        ['$P_4 = (4, 4)$', '$2 / 4$', '$50\\%$', 'À calculer'],
      ],
    },
    subQuestions: [
      'Expliquez brièvement pourquoi la rastérisation standard ($1\\times$) provoque de l’**aliasing** sur ce segment.',
      'Calculez la couleur RGB finale $C_{\\text{pixel}}$ pour chacun des quatre pixels $P_1, P_2, P_3, P_4$ en appliquant la formule du sur-échantillonnage uniforme.',
      'Reliez qualitativement vos résultats numériques aux nuances (vert foncé vs vert pâle) observées sur la diapositive 8.',
    ],
    hint:
      'Si $m$ sous-échantillons sur $4$ valent $C_{\\text{seg}}$ et les $(4 - m)$ autres valent $C_{\\text{fond}}$, alors $C_{\\text{pixel}} = \\frac{m}{4} C_{\\text{seg}} + \\frac{4 - m}{4} C_{\\text{fond}}$.',
    solution: [
      {
        heading: '1. Origine de l’aliasing en rastérisation 1×',
        text: 'En rastérisation standard, on n’évalue qu’un seul point central par pixel : la décision est strictement binaire (pixel allumé en vert pur ou laissé blanc). Comme le segment oblique traverse la grille orthogonale de manière irrégulière, cette décision binaire crée des ruptures brutales en marches d’escalier (*jaggies*).',
      },
      {
        heading: '2. Calcul des couleurs moyennes par SSAA 2×2',
        text: 'La formule du sur-échantillonnage uniforme donne $C_{\\text{pixel}} = \\frac{1}{4}\\sum_{i=1}^4 C_i = \\frac{m}{4}(0,\\; 0{,}8,\\; 0) + \\frac{4-m}{4}(1,\\; 1,\\; 1)$ :',
        latex: String.raw`\begin{aligned} C(P_1) &= \frac{4}{4}(0,\; 0{,}8,\; 0) + 0 = (0,\; 0{,}80,\; 0) \\ C(P_2) &= \frac{1}{4}(0,\; 0{,}8,\; 0) + \frac{3}{4}(1,\; 1,\; 1) = (0{,}75,\; 0{,}95,\; 0{,}75) \\ C(P_3) &= \frac{3}{4}(0,\; 0{,}8,\; 0) + \frac{1}{4}(1,\; 1,\; 1) = (0{,}25,\; 0{,}85,\; 0{,}25) \\ C(P_4) &= \frac{2}{4}(0,\; 0{,}8,\; 0) + \frac{2}{4}(1,\; 1,\; 1) = (0{,}50,\; 0{,}90,\; 0{,}50) \end{aligned}`,
      },
      {
        heading: '3. Interprétation visuelle (diapositive 8)',
        text: '$P_1$ ($100\\%$) et $P_3$ ($75\\%$) apparaissent en **vert soutenu/foncé** car le segment les traverse franchement, tandis que $P_4$ ($50\\%$) et surtout $P_2$ ($25\\%$, composantes rouge et bleue élevées à $0{,}75$) apparaissent en **vert très pâle**. Ce dégradé adoucit optiquement les contours.',
      },
    ],
    keyTakeaway:
      'Le sur-échantillonnage remplace une transition binaire abrupte (0% ou 100%) par $N + 1$ niveaux discrets d’intensité intermédiaires (ici 5 niveaux : 0%, 25%, 50%, 75%, 100%).',
    slideRef: 'Diapositives 5–8',
  },
  {
    id: 'ex-ch3-03',
    chapterId: 'ch3',
    number: 3,
    title: 'Coût de calcul et de mémoire du sur-échantillonnage uniforme (SSAA)',
    category: 'Calcul & Démonstration',
    difficulty: 'moyen',
    estimatedMinutes: 10,
    prompt:
      'Le sur-échantillonnage uniforme (SSAA) offre une excellente qualité visuelle, mais son coût augmente rapidement avec le facteur de subdivision $k \\times k$. On considère un écran **Full HD** ($1920 \\times 1080$) et un écran **4K UHD** ($3840 \\times 2160$), avec un *color buffer* RGBA 32 bits ($4\\text{ octets/échantillon}$) et un *depth buffer* 32 bits ($4\\text{ octets/échantillon}$).',
    givenLatex: String.raw`S_{\text{total}} = W \cdot H \cdot k^2`,
    subQuestions: [
      'Calculez le nombre total de sous-échantillons évalués par image en **Full HD** pour `1×` (sans AA), **SSAA $2 \\times 2$** et **SSAA $4 \\times 4$**.',
      'Calculez la taille mémoire (en Mo, avec $1\\text{ Mo} = 1024^2\\text{ octets}$) occupée par l’ensemble (*Color Buffer* + *Depth Buffer*) en **4K UHD** en **SSAA $2 \\times 2$** ($8\\text{ octets}$ au total par sous-échantillon).',
      'Expliquez pourquoi cette croissance quadratique en $k^2$ pénalise le temps réel et citez le principe d’une optimisation matérielle moderne (MSAA).',
    ],
    hint:
      'Attention : un facteur $k \\times k$ multiplie par $k^2$ (et non par $k$) le nombre de sous-échantillons. Pour la 4K, $3840 \\times 2160 = 8\\,294\\,400$ pixels.',
    solution: [
      {
        heading: '1. Sous-échantillons par image en Full HD (1920 × 1080)',
        text: 'Le nombre de pixels Full HD est $W \\cdot H = 1920 \\times 1080 = 2\\,073\\,600$ :',
        latex: String.raw`\begin{aligned} S_{1\times} &= 2\,073\,600 \times 1 = 2\,073\,600 \text{ échantillons} \\ S_{2\times 2} &= 2\,073\,600 \times 4 = 8\,294\,400 \text{ sous-échantillons} \\ S_{4\times 4} &= 2\,073\,600 \times 16 = 33\,177\,600 \text{ sous-échantillons} \end{aligned}`,
      },
      {
        heading: '2. Mémoire Color + Depth Buffer en 4K UHD avec SSAA 2×2',
        text: 'En 4K UHD, $W \\cdot H = 3840 \\times 2160 = 8\\,294\\,400\\text{ pixels}$. Avec $k^2 = 4$ sous-échantillons/pixel et $8\\text{ octets/sous-échantillon}$ :',
        latex: String.raw`\begin{aligned} S_{\text{4K, } 2\times 2} &= 8\,294\,400 \times 4 = 33\,177\,600 \text{ sous-échantillons} \\ M &= 33\,177\,600 \times 8 = 265\,420\,800 \text{ octets} = \frac{265\,420\,800}{1\,048\,576} \approx 253{,}13\text{ Mo} \end{aligned}`,
      },
      {
        heading: '3. Impact temps réel et optimisation MSAA',
        text: 'En SSAA $k \\times k$, le GPU doit exécuter le **fragment shader $k^2$ fois** par pixel et multiplier par $k^2$ la bande passante mémoire des buffers : à $60\\text{ fps}$ en 4K SSAA $2 \\times 2$, cela frôle **2 milliards d’exécutions de fragment shader par seconde**. L’optimisation **MSAA** (*Multisample Anti-Aliasing*) réduit drastiquement ce coût en testant la couverture géométrique et la profondeur sur les $k^2$ sous-échantillons, mais en n’exécutant le *fragment shader* qu’**une seule fois par pixel** par triangle.',
      },
    ],
    keyTakeaway:
      'Le SSAA $k \\times k$ est quadratique en $k$ : un passage de $1\\times$ à $4\\times 4$ multiplie par **$16$** le coût de shading et la taille mémoire des tampons.',
    slideRef: 'Diapositives 7–8',
  },
  {
    id: 'ex-ch3-04',
    chapterId: 'ch3',
    number: 4,
    title: 'Organisation mémoire GPU (VBO, VAO, IBO) et rendu direct vs rendu par buffer',
    category: 'Comparaison',
    difficulty: 'facile',
    estimatedMinutes: 10,
    prompt:
      'OpenGL moderne a abandonné le **rendu direct** au profit du **rendu par buffer** reposant sur les objets **VBO**, **VAO** et **IBO (EBO)**.',
    subQuestions: [
      'Définissez précisément ce qu’est un **buffer GPU**, puis distinguez clairement les rôles respectifs du **VBO**, du **VAO** et de l’**IBO / EBO**.',
      'Expliquez comment ces trois objets collaborent concrètement pour fournir `layout(location = 0) in vec3 VertexPosition;` à un *vertex shader*.',
      'Expliquez pourquoi le **rendu par buffer** est infiniment plus rapide que le **rendu direct** (*immediate mode*) sur des scènes 3D complexes.',
    ],
    hint:
      'Utilisez la trilogie fonctionnelle : **VBO = données brutes**, **VAO = configuration de lecture**, **IBO = indices sans duplication**.',
    solution: [
      {
        heading: '1. Définition d’un buffer et rôles de VBO, VAO, IBO',
        text: 'Un **buffer** est une zone mémoire utilisée par le GPU pour stocker temporairement les données du pipeline graphique (diapo 9). En OpenGL moderne (diapo 10) :\n- **VBO (*Vertex Buffer Object*)** : tampon en VRAM stockant les données brutes des sommets (position, couleur, vecteur normal, UV…).\n- **VAO (*Vertex Array Object*, écrit *Vertex Array Buffer* dans le support)** : objet de métadonnées stockant la **configuration des VBOs** (attribution des emplacements `location`, types, *stride*, *offset*, liaison à l’IBO) ; c’est la donnée en entrée pour le shader.\n- **IBO (*Index Buffer Object*) / EBO (*Element Buffer Object*)** : tampon (`GL_ELEMENT_ARRAY_BUFFER`) stockant les indices des sommets formant les triangles afin d’éviter toute répétition.',
      },
      {
        heading: '2. Collaboration vers le Vertex Shader',
        text: 'Lors de l’appel de rendu (`glDrawElements`), le GPU active le **VAO**, lit les triplets d’indices dans l’**IBO**, va chercher les attributs correspondants dans le **VBO** selon la configuration décrite par le VAO, et injecte chaque position 3D dans l’entrée `layout(location = 0) in vec3 VertexPosition;` du *vertex shader*.',
      },
      {
        heading: '3. Pourquoi le rendu par buffer surpasse le rendu direct',
        text: 'En **rendu direct** (`glBegin`/`glVertex3f`/`glEnd`), le CPU doit émettre un appel API et transférer chaque sommet un par un sur le bus PCIe vers le GPU **à chaque image**, créant un goulot d’étranglement sévère. En **rendu par buffer**, la géométrie est transférée **une seule fois** dans la mémoire vidéo ultra-rapide (VRAM) du GPU, puis dessinée en un seul appel de rendu massivement parallèle.',
      },
    ],
    keyTakeaway:
      'Retenez bien que le **VAO ne copie pas les sommets** : il référence le VBO (et l’IBO) et décrit leur agencement binaire pour le *vertex shader*.',
    slideRef: 'Diapositives 9–11',
  },
  {
    id: 'ex-ch3-05',
    chapterId: 'ch3',
    number: 5,
    title: 'Calcul mémoire comparatif : VBO seul vs VBO + IBO (cube et maillage dense)',
    category: 'Calcul & Démonstration',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'On souhaite quantifier l’économie mémoire apportée par un **IBO (*Index Buffer Object*)** sur deux maillages : (A) un **cube** ($V = 8$ sommets uniques, $6$ faces carrées $= 12$ triangles) et (B) un **maillage 3D fermé dense** de $T = 100\\,000$ triangles comptant $V = 50\\,002$ sommets uniques (relation d’Euler pour une surface fermée triangulée de genre 0 : $T \\approx 2V$). Dans les deux cas, chaque sommet stocke une position (`vec3`, $12\\text{ o}$) et une couleur (`vec3`, $12\\text{ o}$), soit $s_v = 24\\text{ octets}$, et chaque indice est un `uint` de $s_i = 4\\text{ octets}$.',
    givenLatex: String.raw`M_{\text{sans IBO}} = 3T \cdot s_v, \qquad M_{\text{avec IBO}} = V \cdot s_v + 3T \cdot s_i`,
    subQuestions: [
      'Pour le **cube** ($V = 8,\\; T = 12$), calculez $M_{\\text{sans IBO}}$, $M_{\\text{avec IBO}}$ et le **pourcentage de mémoire économisée**.',
      'Pour le **maillage dense** ($V = 50\\,002,\\; T = 100\\,000$), calculez $M_{\\text{sans IBO}}$ et $M_{\\text{avec IBO}}$ (en octets puis en Mo), ainsi que le pourcentage de mémoire économisée.',
      'Supposons maintenant que chaque sommet embarque des attributs riches de jeu moderne : position (`vec3`), normale (`vec3`), tangente (`vec3`) et UV (`vec2`), soit $s_v = 44\\text{ octets}$. Recalculez le pourcentage d’économie sur le maillage dense et concluez sur l’intérêt de l’IBO.',
    ],
    hint:
      'Chaque triangle possède exactement $3$ sommets, donc un maillage de $T$ triangles nécessite $3T$ sommets sans IBO ou $3T$ indices dans l’IBO.',
    solution: [
      {
        heading: '1. Cas du cube (V = 8, T = 12, sv = 24 o, si = 4 o)',
        text: 'Le cube comporte $3T = 36$ sommets (ou indices) pour ses 12 triangles :',
        latex: String.raw`\begin{aligned} M_{\text{sans IBO}} &= 36 \times 24 = 864\text{ octets} \\ M_{\text{avec IBO}} &= (8 \times 24) + (36 \times 4) = 192 + 144 = 336\text{ octets} \\ \text{Gain} &= \frac{864 - 336}{864} = \frac{528}{864} \approx 61{,}11\% \end{aligned}`,
      },
      {
        heading: '2. Cas du maillage dense (V = 50 002, T = 100 000, sv = 24 o)',
        text: 'Avec $3T = 300\\,000$ références de sommets :',
        latex: String.raw`\begin{aligned} M_{\text{sans IBO}} &= 300\,000 \times 24 = 7\,200\,000\text{ octets} \approx 6{,}87\text{ Mo} \\ M_{\text{avec IBO}} &= (50\,002 \times 24) + (300\,000 \times 4) = 1\,200\,048 + 1\,200\,000 = 2\,400\,048\text{ octets} \approx 2{,}29\text{ Mo} \\ \text{Gain} &= \frac{7\,200\,000 - 2\,400\,048}{7\,200\,000} \approx 66{,}67\% \end{aligned}`,
      },
      {
        heading: '3. Attributs riches (sv = 44 o) et conclusion',
        text: 'Lorsque chaque sommet devient plus volumineux ($s_v = 44\\text{ o}$), le poids fixe des indices ($4\\text{ o}$) devient encore plus négligeable :',
        latex: String.raw`\begin{aligned} M_{\text{sans IBO}} &= 300\,000 \times 44 = 13\,200\,000\text{ o} \approx 12{,}59\text{ Mo} \\ M_{\text{avec IBO}} &= (50\,002 \times 44) + 1\,200\,000 = 3\,400\,088\text{ o} \approx 3{,}24\text{ Mo} \\ \text{Gain} &= \frac{13\,200\,000 - 3\,400\,088}{13\,200\,000} \approx 74{,}24\% \end{aligned}`,
      },
      {
        heading: 'Double bénéfice de l’IBO (mémoire + calcul)',
        text: 'Plus les sommets sont riches en attributs et partagés entre triangles (en moyenne $\\approx 6$ triangles/sommet sur un maillage fermé), plus le gain de l’IBO approche la limite théorique $1 - \\frac{1}{6} = 83{,}3\\%$. De plus, l’IBO permet au cache matériel du GPU de **ne pas ré-exécuter le vertex shader** sur un sommet déjà transformé !',
      },
    ],
    keyTakeaway:
      'L’IBO est rentable dès que $V \\cdot s_v + 3T \\cdot s_i < 3T \\cdot s_v$, soit dès que le degré moyen de partage des sommets compense largement la petite taille d’un entier d’indice (2 ou 4 octets).',
    slideRef: 'Diapositive 10',
  },
  {
    id: 'ex-ch3-06',
    chapterId: 'ch3',
    number: 6,
    title: 'Comparaison structurée des trois types de shaders programmables',
    category: 'Comparaison',
    difficulty: 'moyen',
    estimatedMinutes: 10,
    prompt:
      'Un shader est un programme GLSL compilé puis exécuté sur le GPU. Comparez les trois types de shaders étudiés à la diapositive 12 (**Vertex Shader**, **Geometry Shader**, **Fragment Shader**) selon quatre axes précis.',
    subQuestions: [
      'Précisez pour chacun : (1) son caractère **obligatoire ou optionnel**, (2) l’**unité de traitement** sur laquelle il s’exécute, (3) son **rôle principal** dans le pipeline.',
      'Pour chaque type de shader, donnez un **cas d’usage concret** qui ne pourrait pas être réalisé de la même façon par les deux autres.',
      'Dans un rendu d’un cube (8 sommets uniques indexés, couvrant $200 \\times 200 = 40\\,000$ pixels à l’écran sur ses faces visibles), lequel du *vertex shader* ou du *fragment shader* s’exécute le plus grand nombre de fois ? Quelle conséquence pratique cela a-t-il sur l’optimisation ?',
    ],
    hint:
      'Comparez 8 sommets à 40 000 fragments : dans presque toute scène 3D standard, les fragments sont bien plus nombreux que les sommets.',
    solution: [
      {
        heading: '1. Caractéristiques des trois shaders',
        text: '- **Vertex Shader** : **obligatoire** ; traite **chaque sommet** ; transforme les coordonnées 3D en coordonnées homogènes 2D (*clip space*) et gère couleur, normale et coordonnées de texture.\n- **Geometry Shader** : **optionnel** ; traite des **primitives entières** (points, lignes, triangles) ; peut **créer des sommets supplémentaires** (ou en supprimer) pour générer de la géométrie procédurale.\n- **Fragment Shader** : **obligatoire** ; traite **chaque fragment** (candidat pixel) ; calcule la **couleur finale** à partir des textures, de la lumière et des matériaux.',
      },
      {
        heading: '2. Exemples d’usages propres à chaque étage',
        text: '- **Vertex Shader** : animation de déformation de sommets (*skinning* d’un personnage, ondulation de vagues) et projection par la matrice `MVP`.\n- **Geometry Shader** : génération procédurale de **poils / fourrure** sur un maillage ou expansion d’un point unique en un quad orienté caméra pour des **particules** (*billboarding*).\n- **Fragment Shader** : calcul d’éclairage fin par pixel (modèle de Phong avec reflet spéculaire net) et échantillonnage d’une texture détaillée (`sampler2D`).',
      },
      {
        heading: '3. Nombre d’exécutions et règle d’optimisation',
        text: 'Sur le cube, le *vertex shader* ne s’exécute que **$8$ fois** (grâce à l’IBO), alors que le *fragment shader* s’exécute au moins **$40\\,000$ fois** (voire davantage en cas d’*overdraw* sur les faces arrière avant Z-test), soit un facteur **$\\ge 5\\,000\\times$** ! Par conséquent, tout calcul qui peut être fait une fois par sommet (ou une fois côté CPU en `uniform`) doit être sorti du *fragment shader* pour préserver les performances.',
      },
    ],
    keyTakeaway:
      'Optimisation GPU d’or : **CPU (`uniform`) $\\prec$ Vertex Shader (par sommet) $\\prec$ Fragment Shader (par fragment)** en nombre d’exécutions.',
    slideRef: 'Diapositives 11–12',
  },
  {
    id: 'ex-ch3-07',
    chapterId: 'ch3',
    number: 7,
    title: 'Débogage GLSL : types, samplers et qualificateurs',
    category: 'Code GLSL',
    difficulty: 'moyen',
    estimatedMinutes: 12,
    prompt:
      'Un étudiant a écrit le *vertex shader* GLSL ci-dessous pour transformer un sommet et l’éclairer, mais le pilote OpenGL refuse de le compiler. Repérez et corrigez **toutes les erreurs** (syntaxiques, de typage et conceptuelles) en justifiant chaque correction à l’aide de la diapositive 13.',
    codeSnippet: {
      language: 'glsl',
      code: `#version 330 core
layout(location = 0) uniform vec3 VertexPosition;
in mat4 MVP;
uniform samplet1D gradientTex;
uniform mat2x3 M;

void main() {
    gl_Position = MVP * VertexPosition;
    vec3 res = M * vec3(1.0, 2.0, 3.0);
}`,
    },
    subQuestions: [
      'Identifiez les **cinq erreurs** contenues dans ce shader (qualificateurs, mot-clé `sampler`, multiplication matrice-vecteur et dimensions de `mat2x3`).',
      'Proposez une version corrigée et compilable en expliquant brièvement le sens de `mat2x3` en GLSL.',
    ],
    hint:
      'Vérifiez : (1) `VertexPosition` varie-t-elle par sommet ou est-elle globale ? (2) Même question pour `MVP` ; (3) l’orthographe exacte du sampler 1D ; (4) la taille du vecteur multiplié par `mat4` ; (5) `mat2x3` signifie 2 colonnes × 3 lignes !',
    solution: [
      {
        heading: '1. Inventaire des cinq erreurs',
        text: '1. **Ligne 2 (`uniform` sur `VertexPosition`)** : la position change pour chaque sommet et provient du VAO ; elle doit être déclarée **`in`** (et non `uniform`), car `layout(location = 0)` s’applique ici à un attribut d’entrée `in`.\n2. **Ligne 3 (`in mat4 MVP`)** : la matrice Modèle-Vue-Projection est identique pour tous les sommets d’un objet et envoyée par le CPU ; elle doit être **`uniform mat4 MVP;`**, pas `in`.\n3. **Ligne 4 (`samplet1D`)** : coquille issue du support PDF ; le type GLSL valide est **`sampler1D`**.\n4. **Ligne 8 (`MVP * VertexPosition`)** : incompatibilité de dimensions entre `mat4` ($4 \\times 4$) et `vec3` ($3 \\times 1$) ; il faut convertir en coordonnées homogènes `vec4(VertexPosition, 1.0)`.\n5. **Ligne 9 (`M * vec3(...)`)** : en GLSL, **`mat2x3`** possède **2 colonnes et 3 lignes** (dimension $3 \\times 2$). On ne peut la multiplier à droite que par un **`vec2`** (ce qui renvoie bien un `vec3`), jamais par un `vec3` !',
      },
      {
        heading: '2. Version corrigée et compilable',
        text: 'Voici le shader entièrement corrigé respectant strictement la spécification GLSL 3.30 Core :',
        code: {
          language: 'glsl',
          content: `#version 330 core
layout(location = 0) in vec3 VertexPosition;
uniform mat4 MVP;
uniform sampler1D gradientTex;
uniform mat2x3 M; // 2 colonnes, 3 lignes (matrice 3x2)

void main() {
    gl_Position = MVP * vec4(VertexPosition, 1.0);
    vec3 res = M * vec2(1.0, 2.0); // (3x2) * (2x1) -> vec3
}`,
        },
      },
    ],
    keyTakeaway:
      'En GLSL : attributs par sommet = `in` avec `layout(location = k)`, paramètres globaux CPU = `uniform`, texture 1D = `sampler1D`, et `matCxR` = $C$ colonnes $\\times R$ lignes.',
    slideRef: 'Diapositives 13–14',
  },
  {
    id: 'ex-ch3-08',
    chapterId: 'ch3',
    number: 8,
    title: 'Programmation GLSL : transformation MVP et interpolation de couleur entre shaders',
    category: 'Code GLSL',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'À partir des deux shaders minimaux du cours (diapositives 14 et 15), écrivez un **couple complet Vertex Shader + Fragment Shader** en `#version 330 core` répondant au cahier des charges suivant :',
    subQuestions: [
      'Dans le **Vertex Shader**, recevez la position du sommet (`vec3`) à `location = 0`, la couleur du sommet (`vec3`) à `location = 1`, et une matrice globale `MVP` (`mat4`) en `uniform`. Calculez `gl_Position` et transmettez la couleur au *fragment shader* via `out vec3 fragColor;`.',
      'Dans le **Fragment Shader**, récupérez la couleur reçue (`in vec3 fragColor;`) et écrivez-la dans la sortie `out vec3 color;`.',
      'Un triangle possède un sommet rouge $(1,0,0)$, un sommet vert $(0,1,0)$ et un sommet bleu $(0,0,1)$. Quelle couleur calcule le *fragment shader* au **barycentre** du triangle, et par quel mécanisme matériel cette couleur est-elle obtenue ?',
    ],
    hint:
      'Le nom et le type de la variable `out` du *vertex shader* doivent correspondre exactement à ceux de la variable `in` du *fragment shader*. Au barycentre, les trois coordonnées barycentriques valent $(\\frac{1}{3}, \\frac{1}{3}, \\frac{1}{3})$.',
    solution: [
      {
        heading: '1. Vertex Shader complet (#version 330 core)',
        text: 'Le *vertex shader* lit deux attributs distincts configurés dans le VAO (`location = 0` et `location = 1`), applique la matrice `MVP` en coordonnées homogènes et transmet la couleur :',
        code: {
          language: 'glsl',
          content: `#version 330 core
layout(location = 0) in vec3 VertexPosition;
layout(location = 1) in vec3 VertexColor;

uniform mat4 MVP;
out vec3 fragColor;

void main() {
    gl_Position = MVP * vec4(VertexPosition, 1.0);
    fragColor = VertexColor;
}`,
        },
      },
      {
        heading: '2. Fragment Shader complet (#version 330 core)',
        text: 'Le *fragment shader* déclare l’entrée correspondante `in vec3 fragColor;` (même nom, même type) et l’affecte à sa sortie RGB :',
        code: {
          language: 'glsl',
          content: `#version 330 core
in vec3 fragColor;
out vec3 color;

void main() {
    color = fragColor;
}`,
        },
      },
      {
        heading: '3. Interpolation barycentrique au centre du triangle',
        text: 'Entre le *vertex shader* et le *fragment shader*, le **rastériseur** (étape 3) effectue automatiquement une **interpolation barycentrique** (corrigée en perspective) des variables `out` sur toute la surface du triangle. Au barycentre, les poids valent $\\alpha = \\beta = \\gamma = \\frac{1}{3}$ :',
        latex: String.raw`C_{\text{centre}} = \frac{1}{3}(1, 0, 0) + \frac{1}{3}(0, 1, 0) + \frac{1}{3}(0, 0, 1) = \left(\frac{1}{3},\; \frac{1}{3},\; \frac{1}{3}\right) \approx (0{,}33,\; 0{,}33,\; 0{,}33)`,
      },
    ],
    keyTakeaway:
      'C’est l’interpolation automatique par le rastériseur entre `out` (Vertex Shader) et `in` (Fragment Shader) qui permet les dégradés de couleurs lisses, l’ombrage de Phong (interpolation des normales) et le placage de textures (interpolation des coordonnées UV).',
    slideRef: 'Diapositives 12–15',
  },
  {
    id: 'ex-ch3-09',
    chapterId: 'ch3',
    number: 9,
    title: 'Fragment Shader texturé, Z-buffer et problématique de la transparence',
    category: 'Code GLSL',
    difficulty: 'difficile',
    estimatedMinutes: 15,
    prompt:
      'Cet exercice combine la programmation d’un *fragment shader* texturé (étapes 4) et l’analyse de l’étape **Tests et Blending** (étape 5) mettant en jeu le **Depth Buffer (Z-buffer)** et la transparence.',
    subQuestions: [
      'Écrivez un **Fragment Shader** GLSL `#version 330 core` recevant les coordonnées de texture interpolées `in vec2 texCoord;`, une texture 2D `uniform sampler2D myTexture;` et un facteur de luminosité global `uniform float brightness;`, et produisant une couleur RGBA `out vec4 color;` où seuls les canaux RGB sont multipliés par `brightness` (en conservant l’alpha original de la texture via `texture(myTexture, texCoord)`).',
      'Expliquez comment le **Depth Buffer (Z-buffer)** résout le conflit lorsque deux fragments opaques tombent sur le même pixel écran $(x, y)$ à des profondeurs respectives $z_1 = 0{,}35$ et $z_2 = 0{,}72$ (dans $[0, 1]$, où $0$ est le plan proche).',
      'Expliquez pourquoi un objet **semi-transparent** (ex. vitre bleutée avec $\\alpha = 0{,}5$) pose un problème spécifique vis-à-vis du Z-buffer s’il est dessiné **avant** un objet opaque situé derrière lui, et donnez la règle d’ordre de rendu adoptée en pratique.',
    ],
    hint:
      'Pour ne pas altérer la transparence $\\alpha$ en multipliant par `brightness`, agissez uniquement sur `.rgb` (`texColor.rgb * brightness`) tout en préservant `texColor.a`.',
    solution: [
      {
        heading: '1. Fragment Shader GLSL texturé avec contrôle de luminosité',
        text: 'On lit le texel en `vec4` via la fonction GLSL standard `texture()`, on module uniquement ses composantes `.rgb` par `brightness` (éventuellement borné dans $[0, 1]$ avec `clamp`) et on conserve intacte sa composante alpha `.a` :',
        code: {
          language: 'glsl',
          content: `#version 330 core
in vec2 texCoord;
uniform sampler2D myTexture;
uniform float brightness;

out vec4 color;

void main() {
    vec4 texColor = texture(myTexture, texCoord);
    vec3 litRgb = clamp(texColor.rgb * brightness, 0.0, 1.0);
    color = vec4(litRgb, texColor.a);
}`,
        },
      },
      {
        heading: '2. Résolution de visibilité par le Depth Buffer (Z-buffer)',
        text: 'Le Z-buffer est initialisé à la profondeur maximale $z_{\\max} = 1{,}0$ au début de chaque image. Lorsqu’un fragment arrive au pixel $(x, y)$ avec une profondeur $z_{\\text{frag}}$, le GPU teste la condition $z_{\\text{frag}} < Z[x, y]$. Comme $z_1 = 0{,}35 < z_2 = 0{,}72$, quel que soit l’ordre de dessin des deux triangles opaques, seul le fragment le plus proche ($z_1 = 0{,}35$) finit conservé dans le *Color Buffer* et inscrit $0{,}35$ dans $Z[x, y]$ ; le fragment à $z_2 = 0{,}72$ échoue au test et est rejeté.',
        latex: String.raw`\text{Si } z_{\text{frag}} < Z[x,y] \;\Longrightarrow\; \begin{cases} \text{Color}[x,y] \leftarrow C_{\text{frag}} \\ Z[x,y] \leftarrow z_{\text{frag}} \end{cases}`,
      },
      {
        heading: '3. Problème de la transparence (Alpha Blending) avec le Z-buffer',
        text: 'Si l’on dessine d’abord la vitre semi-transparente ($z = 0{,}35$, $\\alpha = 0{,}5$) en écrivant dans le Z-buffer, alors $Z[x, y]$ prend la valeur $0{,}35$. Lorsque l’objet opaque situé **derrière** la vitre ($z = 0{,}72$) est traité ensuite, il échoue au test de profondeur ($0{,}72 > 0{,}35$) et est **entièrement rejeté** : l’objet disparaît derrière la vitre ! Pour résoudre ce problème, on applique la règle standard : (1) dessiner d’abord **tous les objets opaques** (Z-buffer actif en lecture/écriture), (2) trier les **objets transparents de l’arrière vers l’avant** (*back-to-front*), puis (3) les dessiner avec l’*alpha blending* actif (test Z en lecture seule, sans écriture Z) selon :',
        latex: String.raw`C_{\text{final}} = \alpha \, C_{\text{source}} + (1 - \alpha) \, C_{\text{destination}}`,
      },
    ],
    keyTakeaway:
      'Le Z-buffer rend l’ordre de dessin indifférent pour les surfaces **opaques**, mais les objets **transparents** doivent toujours être rendus **après** les opaques et triés **du plus loin au plus proche**.',
    slideRef: 'Diapositives 4, 9 et 13–15',
  },
];
