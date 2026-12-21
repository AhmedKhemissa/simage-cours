import type { FormulaItem } from '../../types/course';

export const formulasCh3: FormulaItem[] = [
  {
    id: 'f-ch3-01',
    chapterId: 'ch3',
    category: 'GPU Rendering Pipeline',
    title: 'Enchaînement strict des six étapes du pipeline graphique GPU',
    latex: String.raw`\boxed{\text{Application (CPU)}} \to \boxed{\text{Vertex Processing}} \to \boxed{\text{Rasterisation}} \to \boxed{\text{Fragment Shading}} \to \boxed{\text{Tests \& Blending}} \to \boxed{\text{Framebuffer}}`,
    variables: [
      { symbol: String.raw`\text{Étapes 1–2}`, meaning: 'Sous-pipeline **géométrique** (préparation CPU, *vertex shader*, *geometry shader* optionnel).' },
      { symbol: String.raw`\text{Étapes 3–6}`, meaning: 'Sous-pipeline **rastérisation et shading** (génération de fragments, *fragment shader*, Z-test/stencil/blending, écriture finale).' },
    ],
    whenToUse:
      'À restituer dans l’ordre exact pour toute question sur l’architecture GPU, les étages programmables ou la distinction fragment vs pixel.',
    slideRef: 'Diapositives 3–4',
    isExamEssential: true,
  },
  {
    id: 'f-ch3-02',
    chapterId: 'ch3',
    category: 'Rastérisation & Anti-aliasing',
    title: 'Couleur moyennée par sur-échantillonnage uniforme (SSAA)',
    latex: String.raw`C_{\text{pixel}} = \frac{1}{N} \sum_{i=1}^{N} C_i, \qquad N = k \times k`,
    variables: [
      { symbol: String.raw`C_{\text{pixel}}`, meaning: 'Couleur RGB finale écrite pour le pixel après résolution anti-aliasing.' },
      { symbol: 'N', meaning: 'Nombre de sous-échantillons uniformes par pixel (ex. $N = 2 \\times 2 = 4$ à la diapo 7).' },
      { symbol: 'C_i', meaning: 'Couleur évaluée au $i$-ème sous-échantillon de la sous-grille $k \\times k$.' },
    ],
    whenToUse:
      'Pour calculer la teinte intermédiaire d’un pixel partiellement couvert par un segment ou un bord de triangle en SSAA.',
    slideRef: 'Diapositives 7–8',
    isExamEssential: true,
  },
  {
    id: 'f-ch3-03',
    chapterId: 'ch3',
    category: 'Rastérisation & Anti-aliasing',
    title: 'Charge totale de sous-échantillons par image en SSAA',
    latex: String.raw`S_{\text{total}} = W \cdot H \cdot k^2`,
    variables: [
      { symbol: String.raw`W,\; H`, meaning: 'Largeur et hauteur de l’image en pixels (ex. $1920 \\times 1080$ en Full HD).' },
      { symbol: 'k^2', meaning: 'Facteur multiplicatif de sur-échantillonnage uniforme ($4\\times$ pour $2 \\times 2$, $16\\times$ pour $4 \\times 4$).' },
    ],
    whenToUse:
      'Pour quantifier le surcoût de calcul (*fragment shader*) et de mémoire VRAM induit par le sur-échantillonnage uniforme.',
    slideRef: 'Diapositive 7',
    isExamEssential: false,
  },
  {
    id: 'f-ch3-04',
    chapterId: 'ch3',
    category: 'Buffers GPU (VBO / VAO / IBO)',
    title: 'Empreinte mémoire VBO seul vs VBO + IBO et économie relative',
    latex: String.raw`\begin{aligned} M_{\text{sans IBO}} &= 3 T \cdot s_v \\ M_{\text{avec IBO}} &= V \cdot s_v + 3 T \cdot s_i \\ \text{Gain (\%)} &= \frac{M_{\text{sans IBO}} - M_{\text{avec IBO}}}{M_{\text{sans IBO}}} \times 100 \end{aligned}`,
    variables: [
      { symbol: 'T', meaning: 'Nombre de triangles ($3T$ références de sommets au total).' },
      { symbol: 'V', meaning: 'Nombre de sommets **uniques** stockés une seule fois dans le VBO.' },
      { symbol: 's_v', meaning: 'Taille en octets d’un sommet (ex. `vec3` pos + `vec3` col $= 24\\text{ octets}$).' },
      { symbol: 's_i', meaning: 'Taille en octets d’un indice dans l’IBO (`uint16` $= 2\\text{ o}$ ou `uint32` $= 4\\text{ o}$).' },
    ],
    whenToUse:
      'Pour résoudre les exercices de calcul d’économie VRAM apportée par un IBO/EBO sur un quad, un cube ou un maillage 3D dense.',
    slideRef: 'Diapositive 10',
    isExamEssential: true,
  },
  {
    id: 'f-ch3-05',
    chapterId: 'ch3',
    category: 'Shaders GLSL',
    title: 'Position homogène gl_Position en sortie du Vertex Shader',
    latex: String.raw`\text{gl\_Position}_{\text{minimal}} = \begin{pmatrix} x \\ y \\ z \\ 1.0 \end{pmatrix}, \qquad \text{gl\_Position}_{\text{3D}} = \mathbf{MVP} \begin{pmatrix} x \\ y \\ z \\ 1.0 \end{pmatrix}`,
    variables: [
      { symbol: String.raw`\text{gl\_Position}`, meaning: 'Variable de sortie prédéfinie de type `vec4` en coordonnées homogènes (*clip space*).' },
      { symbol: 'w = 1.0', meaning: 'Composante homogène d’un **point** 3D (indispensable pour les translations et la division perspective).' },
      { symbol: String.raw`\mathbf{MVP}`, meaning: 'Matrice globale `uniform mat4 MVP` $= \\mathbf{M}_{\\text{proj}} \\mathbf{M}_{\\text{vue}} \\mathbf{M}_{\\text{modèle}}$.' },
    ],
    whenToUse:
      'À appliquer lors de la lecture ou de l’écriture de tout *vertex shader* GLSL `#version 330 core`.',
    slideRef: 'Diapositive 14',
    isExamEssential: true,
  },
  {
    id: 'f-ch3-06',
    chapterId: 'ch3',
    category: 'Tests & Blending',
    title: 'Test de profondeur (Z-buffer) et fusion de transparence (Alpha Blending)',
    latex: String.raw`\begin{aligned} \text{Z-test} &: \quad z_{\text{frag}} < Z[x,y] \;\Longrightarrow\; \text{mise à jour de Color}[x,y]\text{ et } Z[x,y] \\ \text{Blending} &: \quad C_{\text{final}} = \alpha \, C_{\text{source}} + (1 - \alpha) \, C_{\text{dest}} \end{aligned}`,
    variables: [
      { symbol: String.raw`z_{\text{frag}}`, meaning: 'Profondeur normalisée du fragment candidat.' },
      { symbol: 'Z[x,y]', meaning: 'Profondeur minimale mémorisée dans le **Depth Buffer** pour le pixel $(x, y)$.' },
      { symbol: String.raw`\alpha`, meaning: 'Opacité du fragment source dans $[0, 1]$ ($0$ transparent, $1$ opaque).' },
    ],
    whenToUse:
      'Pour expliquer l’étape 5 (*Tests et Blending*) et justifier le tri *back-to-front* des objets transparents.',
    slideRef: 'Diapositives 4 et 9',
    isExamEssential: true,
  },
  {
    id: 'f-ch3-07',
    chapterId: 'ch3',
    category: 'Shaders GLSL',
    title: 'Conventions dimensionnelles des matrices et couleurs normalisées GLSL',
    latex: String.raw`\texttt{mat}C\texttt{x}R \in \mathbb{R}^{R \times C}, \qquad \mathbf{C}_{\text{RGB}} = (R, G, B) \in [0, 1]^3`,
    variables: [
      { symbol: String.raw`C,\; R`, meaning: 'En GLSL, `mat2x3` comporte **$2$ colonnes et $3$ lignes** (multiplication à droite par un `vec2` $\\to$ `vec3`).' },
      { symbol: String.raw`(R, G, B)`, meaning: 'Couleurs normalisées : rouge `(1,0,0)`, vert `(0,1,0)`, bleu `(0,0,1)`, jaune `(1,1,0)`, blanc `(1,1,1)`.' },
    ],
    whenToUse:
      'Pour éviter les pièges classiques de typage matriciel (`mat2x3`, `mat3x2`), de `sampler1D` (et non `samplet1D`) et de couleurs RGB en GLSL.',
    slideRef: 'Diapositives 13 et 15',
    isExamEssential: false,
  },
];
