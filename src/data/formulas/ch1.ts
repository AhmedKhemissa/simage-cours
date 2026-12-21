import type { FormulaItem } from '../../types/course';

export const formulasCh1: FormulaItem[] = [
  {
    id: 'f-ch1-01',
    chapterId: 'ch1',
    category: 'Disciplines de l’imagerie',
    title: 'Cycle des trois disciplines et inclusion image numérique',
    latex: String.raw`\begin{aligned} \text{Synthèse d'images} &: \quad \text{Modèle / Description} \longrightarrow \text{Image} \\ \text{Analyse d'images} &: \quad \text{Image} \longrightarrow \text{Description (formes)} \\ \text{Traitement d'images} &: \quad \text{Image} \longrightarrow \text{Image} \\ \text{Image de synthèse} &\subsetneq \text{Image numérique} \end{aligned}`,
    whenToUse:
      'Pour distinguer immédiatement *Computer Graphics*, *Computer Vision* et *Image Processing* dans les QCM et questions de cours de définitions.',
    slideRef: 'Diapositives 2 et 4',
    isExamEssential: true,
  },
  {
    id: 'f-ch1-02',
    chapterId: 'ch1',
    category: 'Anatomie d’une scène',
    title: 'Triplet minimal d’une scène 3D et projection vers l’image 2D',
    latex: String.raw`\mathcal{S}_{3D} = \big(\text{Modèle 3D},\; \text{Lumière},\; \text{Caméra + View Plane}\big) \xrightarrow{\;\text{Rendu}\;} I_{2D}`,
    variables: [
      { symbol: String.raw`\text{Modèle 3D}`, meaning: 'Géométrie des objets dans l’espace (sommets, arêtes, faces / primitives).' },
      { symbol: String.raw`\text{Lumière}`, meaning: 'Source(s) lumineuse(s) déterminant l’ombrage et les contrastes.' },
      { symbol: String.raw`\text{View Plane}`, meaning: 'Plan de vue 2D quadrillé de la caméra sur lequel la scène est projetée et discrétisée.' },
    ],
    whenToUse:
      'Pour légender le schéma fondamental d’une scène 3D et expliquer l’origine de l’image 2D finale.',
    slideRef: 'Diapositive 5',
    isExamEssential: true,
  },
  {
    id: 'f-ch1-03',
    chapterId: 'ch1',
    category: 'Étapes du pipeline',
    title: 'Chaîne macroscopique et décomposition en trois étapes',
    latex: String.raw`\underbrace{\text{Modélisation géométrique}}_{\text{Vue descriptive}} \;\Longrightarrow\; \underbrace{\text{Modélisation radiométrique}}_{\text{Vue habillée et colorée}} \;\Longrightarrow\; \underbrace{\text{Algorithmes de rendu}}_{\text{Projection, Ray Tracing}} \;\Longrightarrow\; I_{2D}`,
    variables: [
      { symbol: String.raw`\text{Géométrique}`, meaning: 'Forme, position des objets et placement de la caméra.' },
      { symbol: String.raw`\text{Radiométrique}`, meaning: 'Matières, textures et description des sources de lumière.' },
      { symbol: String.raw`I_{2D}`, meaning: 'Image numérique 2D produite par l’algorithme de rendu.' },
    ],
    whenToUse:
      'Incontournable pour structurer toute question sur les étapes de la synthèse d’images ou justifier qu’un même maillage (sphère) peut produire deux rendus différents (diapos 13–14).',
    slideRef: 'Diapositives 11–14',
    isExamEssential: true,
  },
  {
    id: 'f-ch1-04',
    chapterId: 'ch1',
    category: 'Modélisation & Acquisition',
    title: 'Condition d’échantillonnage de Nyquist-Shannon (numérisation 3D)',
    latex: String.raw`f_e \ge 2 f_{\max}`,
    variables: [
      { symbol: 'f_e', meaning: 'Fréquence d’échantillonnage spatiale lors du passage **continu $\\to$ discret**.' },
      { symbol: String.raw`f_{\max}`, meaning: 'Fréquence spatiale maximale des fins détails de la surface réelle.' },
    ],
    whenToUse:
      'Pour expliquer l’apparition de l’**aliassage (*aliasing*)** lors de l’acquisition du réel par scanner/caméra (en complément du phénomène de **trous**).',
    slideRef: 'Diapositive 16',
    isExamEssential: false,
  },
  {
    id: 'f-ch1-05',
    chapterId: 'ch1',
    category: 'Qualité & Interactivité',
    title: 'Budget temporel par image en rendu temps réel',
    latex: String.raw`\Delta t_{\text{frame}} = \frac{1000}{\text{FPS}} \quad (\text{ms})`,
    variables: [
      { symbol: String.raw`\Delta t_{\text{frame}}`, meaning: 'Durée maximale disponible pour calculer une trame complète (en millisecondes).' },
      { symbol: String.raw`\text{FPS}`, meaning: 'Cadence visée : $30\\text{ fps} \\Rightarrow 33{,}3\\text{ ms}$, $60\\text{ fps} \\Rightarrow 16{,}67\\text{ ms}$, $90\\text{ fps (VR)} \\Rightarrow 11{,}11\\text{ ms}$.' },
    ],
    whenToUse:
      'Pour quantifier concrètement le compromis fondamental entre **Style (réalisme)** et **Interactivité (processus rapide)**.',
    slideRef: 'Diapositive 24',
    isExamEssential: true,
  },
];
