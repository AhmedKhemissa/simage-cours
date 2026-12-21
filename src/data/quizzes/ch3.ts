import type { QuizQuestion } from '../../types/course';

export const quizzesCh3: QuizQuestion[] = [
  {
    id: 'q-ch3-01',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Quelle est la caractéristique architecturale fondamentale du **GPU** (*Graphics Processing Unit*) qui le distingue d’un CPU en synthèse d’images ?',
    options: [
      'Il exécute exclusivement une seule instruction sur un seul cœur à très haute fréquence.',
      'C’est un processeur spécialisé conçu pour effectuer des **calculs massivement parallèles**, transformant des données 3D en pixels 2D.',
      'Il remplace le disque dur pour stocker de manière permanente les fichiers de modèles 3D.',
      'Il sert uniquement à décoder des fichiers audio et des flux réseau.',
    ],
    correctIndex: 1,
    explanation:
      'Diapositive 2 : le GPU est un processeur spécialisé dans les **calculs massivement parallèles** (centaines ou milliers de cœurs SIMD/SIMT), optimisé pour transformer simultanément des millions de sommets et de fragments 3D en pixels 2D.',
    slideRef: 'Diapositive 2',
    tags: ['GPU', 'parallélisme'],
  },
  {
    id: 'q-ch3-02',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Dans la vue macroscopique du **GPU Rendering Pipeline** (diapositive 3), quels sont les **deux grands sous-pipelines** ?',
    options: [
      'Le pipeline de compression et le pipeline de décompression',
      'Le **pipeline géométrique** et le **pipeline rastérisation et shading**',
      'Le pipeline de numérisation laser et le pipeline d’analyse d’images',
      'Le pipeline d’animation CPU et le pipeline audio',
    ],
    correctIndex: 1,
    explanation:
      'Le GPU Rendering Pipeline se divise macroscopiquement en deux parties : le **pipeline géométrique** (sommets, transformations, projection) et le **pipeline rastérisation et shading** (conversion en fragments/pixels colorés).',
    slideRef: 'Diapositive 3',
    tags: ['pipeline', 'architecture GPU'],
  },
  {
    id: 'q-ch3-03',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Quelle séquence respecte l’**ordre exact des six étapes principales** du *GPU Rendering Pipeline* ?',
    options: [
      'Application (CPU) → Rasterisation → Vertex Processing → Fragment Shading → Framebuffer → Tests et Blending',
      'Application (CPU) → Vertex Processing → Fragment Shading → Rasterisation → Tests et Blending → Framebuffer',
      'Application (CPU) → Vertex Processing → Rasterisation → Fragment Shading → Tests et Blending → Écriture dans le Framebuffer',
      'Vertex Processing → Application (CPU) → Rasterisation → Tests et Blending → Fragment Shading → Framebuffer',
    ],
    correctIndex: 2,
    explanation:
      'L’ordre strict des 6 étapes (diapositive 4) est : **1. Application (CPU)** → **2. Vertex Processing** → **3. Rasterisation** → **4. Fragment (ou Pixel) Shading** → **5. Tests et Blending** → **6. Écriture dans le Framebuffer**. La rastérisation doit impérativement précéder le *fragment shading*, car c’est elle qui crée les fragments.',
    slideRef: 'Diapositive 4',
    tags: ['pipeline', '6 étapes'],
  },
  {
    id: 'q-ch3-04',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'À quelle étape du *GPU Rendering Pipeline* l’élimination des pixels cachés (test de profondeur / Z-test) et la gestion de la transparence (*alpha blending*) sont-elles effectuées ?',
    options: [
      'Vertex Processing (étape 2)',
      'Rasterisation (étape 3)',
      'Fragment Shading (étape 4)',
      'Tests et Blending (étape 5)',
    ],
    correctIndex: 3,
    explanation:
      'C’est l’étape 5, **Tests et Blending**, qui évalue le *depth test* (Z-buffer), le *stencil test* et combine les fragments transparents par *alpha blending* juste avant l’écriture définitive dans le *framebuffer*.',
    slideRef: 'Diapositive 4',
    tags: ['tests et blending', 'Z-test', 'transparence'],
  },
  {
    id: 'q-ch3-05',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Que réalise fondamentalement l’étape de **rastérisation** dans le pipeline graphique ?',
    options: [
      'Elle convertit une image bitmap en un modèle 3D vectoriel continu.',
      'Elle transforme les primitives géométriques 3D (souvent des triangles) en **fragments 2D**, opérant le passage du **vecteur** au **raster**.',
      'Elle compile le code source GLSL en langage machine CPU.',
      'Elle compresse les textures 2D avant leur stockage sur disque.',
    ],
    correctIndex: 1,
    explanation:
      'Diapositive 5 : la rastérisation assure le **passage du vecteur au raster** en convertissant des primitives géométriques continues (triangles, segments) en **fragments 2D** sur une grille discrète, afin de permettre l’affichage (LCD, LED) ou l’impression.',
    slideRef: 'Diapositive 5',
    tags: ['rastérisation', 'vecteur', 'raster'],
  },
  {
    id: 'q-ch3-06',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Quelles sont les **deux étapes internes** de la rastérisation citées à la diapositive 6, et quel **problème visuel** majeur cette discrétisation provoque-t-elle ?',
    options: [
      'Projection des sommets 3D sur le plan image et détermination des pixels couverts par chaque triangle ; problème : **l’aliasing**.',
      'Éclairage de Phong et lancer de rayons secondaire ; problème : les trous de numérisation.',
      'Allocation de la VRAM et tri des indices IBO ; problème : la saturation du CPU.',
      'Lissage des normales et compression cubemap ; problème : le flou cinétique.',
    ],
    correctIndex: 0,
    explanation:
      'La diapositive 6 décompose la rastérisation en : (1) **projection des sommets 3D** sur le plan image (via la matrice de projection), et (2) **détermination des pixels couverts** par chaque triangle. La discrétisation binaire des bords obliques provoque **l’aliasing** (effet d’escalier).',
    slideRef: 'Diapositive 6',
    tags: ['rastérisation', 'aliasing'],
  },
  {
    id: 'q-ch3-07',
    chapterId: 'ch3',
    type: 'calculation',
    difficulty: 'moyen',
    prompt:
      'On rend une image de résolution Full HD $1920 \\times 1080$ pixels en activant un **sur-échantillonnage uniforme $2 \\times 2$** (SSAA $4\\times$, comme illustré à la diapositive 7). Combien de sous-échantillons sont évalués au total pour une seule image ?',
    options: [
      '$2\\,073\\,600$ sous-échantillons',
      '$4\\,147\\,200$ sous-échantillons',
      '$8\\,294\\,400$ sous-échantillons',
      '$33\\,177\\,600$ sous-échantillons',
    ],
    correctIndex: 2,
    explanation:
      String.raw`Une image Full HD comporte $1920 \times 1080 = 2\,073\,600$ pixels. Avec un sur-échantillonnage uniforme $2 \times 2$, chaque pixel est divisé en $N = 2 \times 2 = 4$ sous-échantillons, soit $S_{\text{total}} = 2\,073\,600 \times 4 = 8\,294\,400$ sous-échantillons par image.`,
    slideRef: 'Diapositive 7',
    tags: ['SSAA', 'sur-échantillonnage', 'calcul'],
  },
  {
    id: 'q-ch3-08',
    chapterId: 'ch3',
    type: 'calculation',
    difficulty: 'moyen',
    prompt:
      'En sur-échantillonnage uniforme $2 \\times 2$ ($N = 4$), un pixel situé sur le bord d’un segment possède **3 sous-échantillons** couverts par le segment de couleur verte $(0, 1, 0)$ et **1 sous-échantillon** sur le fond blanc $(1, 1, 1)$. Quelle est la couleur finale $C_{\\text{pixel}}$ obtenue par moyenne ?',
    options: [
      '$(0,\\; 1,\\; 0)$ (vert pur)',
      '$(0{,}25,\\; 1{,}0,\\; 0{,}25)$ (vert soutenu légèrement éclairci)',
      '$(0{,}75,\\; 1{,}0,\\; 0{,}75)$ (vert très pâle)',
      '$(0{,}5,\\; 0{,}5,\\; 0{,}5)$ (gris neutre)',
    ],
    correctIndex: 1,
    explanation:
      String.raw`En appliquant la moyenne arithmétique $C_{\text{pixel}} = \frac{1}{4}\sum_{i=1}^{4} C_i$ : $$C_{\text{pixel}} = \frac{3 \cdot (0, 1, 0) + 1 \cdot (1, 1, 1)}{4} = \left(\frac{1}{4},\; \frac{4}{4},\; \frac{1}{4}\right) = (0{,}25,\; 1{,}0,\; 0{,}25).$$ Ce sont ces nuances d’intensité intermédiaires qui adoucissent le bord du segment (diapositive 8).`,
    slideRef: 'Diapositives 7–8',
    tags: ['SSAA', 'anti-aliasing', 'calcul'],
  },
  {
    id: 'q-ch3-09',
    chapterId: 'ch3',
    type: 'true-false',
    difficulty: 'moyen',
    prompt:
      'Vrai ou Faux : Un **fragment** issu de la rastérisation est strictement identique à un **pixel** affiché à l’écran, car chaque fragment généré finit nécessairement dans le *framebuffer*.',
    options: ['Vrai', 'Faux'],
    correctIndex: 1,
    explanation:
      '**Faux !** La diapositive 12 définit précisément le fragment comme un **candidat à devenir un pixel**. Lors de l’étape *Tests et Blending*, un fragment peut être éliminé s’il échoue au test de profondeur (Z-buffer) ou au *stencil test*, ou fusionné avec un fragment précédent par *alpha blending*.',
    slideRef: 'Diapositives 4 et 12',
    tags: ['fragment', 'pixel', 'piège'],
  },
  {
    id: 'q-ch3-10',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Parmi les cinq types principaux de buffers GPU (diapositive 9), lequel conserve la **profondeur** de chaque pixel afin d’éviter que des objets cachés ne soient dessinés par-dessus des objets plus proches ?',
    options: [
      'Le Vertex Buffer',
      'Le Stencil Buffer',
      'Le Depth Buffer (Z-buffer)',
      'L’Index Buffer',
    ],
    correctIndex: 2,
    explanation:
      'Le **Depth Buffer (ou Z-buffer)** mémorise pour chaque pixel $(x, y)$ la profondeur minimale déjà rendue, permettant de rejeter automatiquement tout fragment situé derrière une surface opaque plus proche.',
    slideRef: 'Diapositive 9',
    tags: ['depth buffer', 'Z-buffer', 'buffers'],
  },
  {
    id: 'q-ch3-11',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Selon le cours, quel est le rôle principal du **Stencil Buffer** dans le pipeline GPU ?',
    options: [
      'Stocker les coordonnées 3D brutes des sommets du maillage.',
      'Conserver les indices des triangles pour éviter les duplications.',
      'Permettre des **effets spéciaux** tels que les **ombres**, les **reflets** ou le masquage sélectif de zones.',
      'Remplacer la matrice de projection dans le vertex shader.',
    ],
    correctIndex: 2,
    explanation:
      'Diapositive 9 : le **Stencil Buffer** agit comme un pochoir (masque entier par pixel) très utilisé pour des effets spéciaux comme les **ombres** (*shadow volumes*), les **reflets** (miroirs planaires) ou le découpage de zones.',
    slideRef: 'Diapositive 9',
    tags: ['stencil buffer', 'effets spéciaux'],
  },
  {
    id: 'q-ch3-12',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'En OpenGL moderne, quel objet stocke la **configuration des VBOs** (organisation des attributs, types, pas, décalages) et constitue la **donnée en entrée pour le shader** ?',
    options: [
      'Le VBO (*Vertex Buffer Object*)',
      'Le VAO (*Vertex Array Object*)',
      'L’IBO / EBO (*Index / Element Buffer Object*)',
      'Le Frame Buffer',
    ],
    correctIndex: 1,
    explanation:
      'Diapositive 10 : le **VAO** (*Vertex Array Object*, parfois écrit « Vertex Array Buffer » dans le support) ne stocke pas les sommets eux-mêmes, mais la **configuration de lecture des VBOs** (et la liaison IBO) servant d’entrée directe au *vertex shader*.',
    slideRef: 'Diapositive 10',
    tags: ['VAO', 'VBO', 'IBO', 'OpenGL'],
  },
  {
    id: 'q-ch3-13',
    chapterId: 'ch3',
    type: 'calculation',
    difficulty: 'difficile',
    prompt:
      'Un cube possède $V = 8$ sommets uniques et $T = 12$ triangles. Chaque sommet occupe $s_v = 24\\text{ octets}$ (position `vec3` + couleur `vec3`) et chaque indice dans l’IBO est un `uint` de $s_i = 4\\text{ octets}$. Quelle est la taille mémoire totale **avec IBO** (VBO + IBO), et combien d’octets économise-t-on par rapport au stockage **sans IBO** ?',
    options: [
      '$336\\text{ octets}$ avec IBO, soit une économie de **$528\\text{ octets}$** ($\\approx 61{,}1\\%$)',
      '$192\\text{ octets}$ avec IBO, soit une économie de **$672\\text{ octets}$** ($\\approx 77{,}8\\%$)',
      '$480\\text{ octets}$ avec IBO, soit une économie de **$384\\text{ octets}$** ($\\approx 44{,}4\\%$)',
      '$864\\text{ octets}$ avec IBO, aucune économie possible sur un cube.',
    ],
    correctIndex: 0,
    explanation:
      String.raw`Calculons les deux empreintes :
- **Sans IBO** : $3T = 36$ sommets dupliqués $\Rightarrow M_{\text{sans}} = 36 \times 24 = 864\text{ octets}$.
- **Avec IBO** : $V = 8$ sommets uniques dans le VBO ($8 \times 24 = 192\text{ o}$) + $3T = 36$ indices dans l’IBO ($36 \times 4 = 144\text{ o}$) $\Rightarrow M_{\text{avec}} = 192 + 144 = 336\text{ octets}$.
- **Économie** : $864 - 336 = 528\text{ octets}$, soit $\frac{528}{864} \approx 61{,}1\%$ de mémoire économisée.`,
    slideRef: 'Diapositive 10',
    tags: ['VBO', 'IBO', 'calcul mémoire'],
  },
  {
    id: 'q-ch3-14',
    chapterId: 'ch3',
    type: 'true-false',
    difficulty: 'facile',
    prompt:
      'Vrai ou Faux : Le **rendu par buffer** (VBO/VAO/IBO en mémoire GPU) est nettement plus performant que le **rendu direct** (*immediate mode*) car il évite au CPU de renvoyer chaque sommet individuellement à la carte graphique à chaque image.',
    options: ['Vrai', 'Faux'],
    correctIndex: 0,
    explanation:
      '**Vrai.** En rendu direct (`glBegin`/`glVertex3f`/`glEnd`), le bus CPU ↔ GPU devient un goulot d’étranglement à chaque trame. Le rendu par buffer transfère la géométrie une fois en VRAM GPU et permet d’afficher des millions de triangles en temps réel.',
    slideRef: 'Diapositive 11',
    tags: ['rendu direct', 'rendu par buffer', 'VRAM'],
  },
  {
    id: 'q-ch3-15',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Lequel des shaders ci-dessous est **optionnel** dans le pipeline OpenGL et permet de **créer des sommets supplémentaires** pour des effets procéduraux (poils, particules) ?',
    options: [
      'Le *Vertex Shader*',
      'Le *Fragment Shader*',
      'Le *Geometry Shader*',
      'Le *Depth Buffer*',
    ],
    correctIndex: 2,
    explanation:
      'Diapositive 12 : le **Geometry Shader** est **optionnel** ; il opère sur des primitives entières et peut créer des sommets/primitives supplémentaires, ce qui le rend idéal pour des effets procéduraux comme des **poils** ou des **particules**. Les *vertex* et *fragment shaders* sont quant à eux obligatoires.',
    slideRef: 'Diapositive 12',
    tags: ['geometry shader', 'shaders'],
  },
  {
    id: 'q-ch3-16',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'En GLSL, quel qualificateur déclare une variable globale **identique pour tous les sommets** (et tous les fragments) durant un même appel de rendu, dont la valeur est fixée depuis le CPU ?',
    options: ['`in`', '`out`', '`uniform`', '`layout(location = 0)`'],
    correctIndex: 2,
    explanation:
      'Diapositive 13 : **`uniform`** désigne une variable globale constante pour l’ensemble des sommets et fragments traités lors d’un *draw call* (ex. matrice de projection, position de la lumière, temps $t$). En revanche, `in` et `out` varient d’un sommet ou d’un fragment à l’autre.',
    slideRef: 'Diapositive 13',
    tags: ['GLSL', 'uniform', 'qualificateurs'],
  },
  {
    id: 'q-ch3-17',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'difficile',
    prompt:
      'À propos des **types de données GLSL** (diapositive 13), laquelle des affirmations suivantes est **exacte** ?',
    options: [
      'Le type valide pour échantillonner une texture 1D s’écrit `samplet1D`, et `mat2x3` possède 2 lignes et 3 colonnes.',
      'Le type valide pour une texture 1D est **`sampler1D`** (et non `samplet1D`), `samplerCube` sert aux textures cubiques à 6 faces, et `mat2x3` désigne **2 colonnes et 3 lignes**.',
      '`ivec3` stocke trois flottants en double précision et `uvec4` stocke quatre booléens.',
      'Les vecteurs GLSL ne peuvent pas être accédés par les composantes `.r`, `.g`, `.b`, `.a`.',
    ],
    correctIndex: 1,
    explanation:
      'Trois points clés GLSL à retenir : (1) le mot-clé valide est **`sampler1D`** (`samplet1D` sur la diapo 13 est une coquille typographique), (2) `samplerCube` accède aux *cubemaps* à 6 faces, (3) `matCxR` signifie toujours **$C$ colonnes $\\times R$ lignes** (donc `mat2x3` = 2 colonnes, 3 lignes). De plus, `ivec` est entier signé et `uvec` entier non signé.',
    slideRef: 'Diapositive 13',
    tags: ['GLSL', 'sampler1D', 'mat2x3', 'piège'],
  },
  {
    id: 'q-ch3-18',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'moyen',
    prompt:
      'Observez le *vertex shader* du cours ci-dessous. Quel est le type de la variable prédéfinie `gl_Position`, et pourquoi affecte-t-on `1.0` à sa composante `.w` ?',
    codeSnippet: {
      language: 'glsl',
      code: `#version 330 core
layout(location = 0) in vec3 VertexPosition;

void main(){
    gl_Position.xyz = VertexPosition;
    gl_Position.w = 1.0;
}`,
    },
    options: [
      'Son type est `vec3` et `.w = 1.0` règle la luminosité maximale du sommet.',
      'Son type est **`vec4`** et `.w = 1.0` exprime le sommet en **coordonnées homogènes** $(x, y, z, 1)$ dans l’espace de découpage (*clip space*).',
      'Son type est `mat4` et `.w = 1.0` active le sur-échantillonnage $2 \\times 2$.',
      'Son type est `vec4` et `.w = 1.0` signifie que le sommet est un vecteur de direction pure (non translatable).',
    ],
    correctIndex: 1,
    explanation:
      'La sortie prédéfinie `gl_Position` est un **`vec4`** représentant un point en **coordonnées homogènes** $(x, y, z, w)^T$. Affecter `w = 1.0` identifie un **point** (alors que $w = 0$ caractérise un vecteur de direction) afin de permettre les translations et la division perspective.',
    slideRef: 'Diapositive 14',
    tags: ['GLSL', 'vertex shader', 'gl_Position', 'coordonnées homogènes'],
  },
  {
    id: 'q-ch3-19',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'facile',
    prompt:
      'Quelle couleur affiche le *fragment shader* ci-dessous (diapositive 15), et quelle valeur devrait-on affecter à `color` pour obtenir du **jaune pur** ?',
    codeSnippet: {
      language: 'glsl',
      code: `#version 330 core
out vec3 color;

void main()
{
    color = vec3(1,0,0);
}`,
    },
    options: [
      'Bleu pur ; jaune pur = `vec3(0, 1, 1)`',
      'Rouge pur ; jaune pur = `vec3(255, 255, 0)`',
      '**Rouge pur** ; jaune pur = **`vec3(1, 1, 0)`**',
      'Vert pur ; jaune pur = `vec3(1, 0, 1)`',
    ],
    correctIndex: 2,
    explanation:
      'En GLSL, les composantes RGB sont normalisées dans $[0, 1]$ (et non $[0, 255]$). Ainsi, `vec3(1, 0, 0)` produit du **rouge pur**, et en synthèse additive Rouge + Vert = **Jaune pur**, soit **`vec3(1, 1, 0)`**.',
    slideRef: 'Diapositive 15',
    tags: ['GLSL', 'fragment shader', 'RGB'],
  },
  {
    id: 'q-ch3-20',
    chapterId: 'ch3',
    type: 'mcq',
    difficulty: 'difficile',
    prompt:
      'On souhaite généraliser le *vertex shader* de la diapositive 14 en appliquant la matrice globale Modèle-Vue-Projection `MVP` reçue depuis le CPU. Quelle instruction dans `main()` est **syntaxiquement et mathématiquement correcte** ?',
    codeSnippet: {
      language: 'glsl',
      code: `#version 330 core
layout(location = 0) in vec3 VertexPosition;
uniform mat4 MVP;

void main() {
    // Quelle ligne écrire ici ?
}`,
    },
    options: [
      '`gl_Position = MVP * vec4(VertexPosition, 1.0);`',
      '`gl_Position = vec4(VertexPosition, 1.0) * MVP;`',
      '`gl_Position = MVP * vec4(VertexPosition, 0.0);`',
      '`gl_Position = MVP * VertexPosition;`',
    ],
    correctIndex: 0,
    explanation:
      'En OpenGL/GLSL (vecteurs colonnes), on multiplie la matrice $4 \\times 4$ **à gauche** par le vecteur colonne homogène $4 \\times 1$ avec $w = 1.0$ (pour un point 3D afin que les translations et la projection s’appliquent) : **`gl_Position = MVP * vec4(VertexPosition, 1.0);`**. Avec `0.0`, la translation serait annulée ; avec `VertexPosition` (`vec3`), il y aurait une erreur de dimensions.',
    slideRef: 'Diapositives 13–14',
    tags: ['GLSL', 'MVP', 'vertex shader', 'mat4'],
  },
];
