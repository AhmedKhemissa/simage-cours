import type { Chapter } from '../../types/course';

export const ch3: Chapter = {
  id: 'ch3',
  number: 3,
  slug: 'materiel-gpu',
  title: 'Utilisation de Matériel Graphique',
  shortTitle: 'Matériel GPU',
  subtitle:
    'Parallélisme massif du GPU, pipeline graphique en 6 étapes, rastérisation et sur-échantillonnage, buffers VRAM (VBO, VAO, IBO, Depth, Stencil) et programmation de shaders en GLSL.',
  sourcePdf: '3.Utilisation de matériel graphique 1.pptx.pdf',
  slideCount: 15,
  estimatedMinutes: 45,
  keywords: [
    'GPU',
    'Calculs massivement parallèles',
    'GPU Rendering Pipeline',
    'Rastérisation',
    'Aliasing',
    'Sur-échantillonnage',
    'SSAA',
    'Fragment',
    'VBO',
    'VAO',
    'IBO / EBO',
    'Z-buffer',
    'Stencil Buffer',
    'Rendu par buffer',
    'GLSL',
    'Vertex Shader',
    'Geometry Shader',
    'Fragment Shader',
    'uniform',
  ],
  objectives: [
    'Expliquer le rôle du GPU dans la synthèse d’images et les raisons architecturales de son parallélisme massif par rapport au CPU.',
    'Restituer dans l’ordre exact les deux sous-pipelines et les six étapes du GPU Rendering Pipeline, en distinguant précisément fragment et pixel.',
    'Décrire le fonctionnement de la rastérisation (passage vecteur → raster), l’origine de l’aliasing et le principe mathématique du sur-échantillonnage uniforme (SSAA).',
    'Différencier les cinq types principaux de buffers GPU ainsi que l’articulation OpenGL moderne entre VBO, VAO et IBO (EBO), et quantifier le gain mémoire de l’indexation.',
    'Comparer le rendu direct et le rendu par buffer, puis distinguer les rôles des vertex, geometry et fragment shaders.',
    'Maîtriser les types de données et qualificateurs GLSL (in, out, uniform, layout) et savoir lire, analyser et écrire des shaders #version 330 core.',
  ],
  examChecklist: [
    'Définir le GPU : processeur spécialisé conçu pour des calculs massivement parallèles transformant des données 3D en pixels 2D.',
    'Connaître par cœur les 2 sous-pipelines (géométrique / rastérisation & shading) et l’ordre strict des 6 étapes : Application (CPU) → Vertex Processing → Rasterisation → Fragment Shading → Tests & Blending → Framebuffer.',
    'Ne jamais confondre fragment et pixel : un fragment est un candidat à devenir un pixel (il peut être rejeté par le Z-test ou le stencil test).',
    'Savoir formuler le sur-échantillonnage uniforme : $C_{\\text{pixel}} = \\frac{1}{N} \\sum_{i=1}^{N} C_i$ (ex. $2 \\times 2 = 4$ échantillons/pixel) et évaluer son surcoût de calcul.',
    'Maîtriser les 5 buffers (Vertex, Index, Frame, Depth/Z-buffer, Stencil) et le trio OpenGL : VBO (données sommets), VAO (configuration/entrée shader), IBO/EBO (indices évitant les répétitions).',
    'Distinguer les 3 shaders : Vertex (obligatoire, par sommet), Geometry (optionnel, génère des sommets : poils, particules), Fragment (obligatoire, par fragment, couleur finale).',
    'Maîtriser les types GLSL (dont `sampler1D` — corriger la coquille `samplet1D` du PDF), `uniform` vs `in`/`out`, `layout(location = 0)`, `gl_Position` en `vec4` homogène et `color = vec3(1,0,0)`.',
  ],
  lab: {
    labId: 'lab-ch3-raster-gpu',
    title: 'Rastérisation, Sur-échantillonnage (SSAA) & Buffers GPU',
    subtitle:
      'Visualisez la rastérisation d’une primitive vectorielle sur grille de pixels, testez le sur-échantillonnage 1× / 2×2 / 4×4 et inspectez le mappage VBO / IBO / VAO.',
    slideRefs: 'Diapositives 4–10 et 14–15',
    objectives: [
      'Observer directement le crénelage (aliasing) lors du passage vecteur → raster et sa réduction par sur-échantillonnage uniforme.',
      'Comparer l’empreinte mémoire d’un maillage stocké avec VBO seul versus VBO + IBO.',
      'Relier les emplacements layout(location = k) du VAO aux entrées d’un vertex shader GLSL.',
    ],
  },
  sections: [
    {
      id: 'ch3-role-gpu-pipeline',
      title: 'Rôle du GPU et architecture du GPU Rendering Pipeline',
      slideRange: 'Diapositives 1–4',
      summary:
        'Comprendre pourquoi le calcul graphique temps réel repose sur un processeur massivement parallèle organisé en pipeline spécialisé.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Le **GPU (*Graphics Processing Unit*)** est un **processeur spécialisé conçu pour effectuer des calculs massivement parallèles** (diapositive 2). En synthèse d’images, sa mission centrale consiste à **prendre en charge la transformation de données 3D** (sommets géométriques, textures, paramètres de lumières et de matériaux) en **pixels 2D** affichés à l’écran.',
        },
        {
          type: 'paragraph',
          text: 'Alors qu’un **CPU** (*Central Processing Unit*) rassemble quelques cœurs très complexes optimisés pour exécuter des instructions séquentielles variées avec une latence minimale (contrôle, branchements complexes, logique applicative), un **GPU** intègre des centaines voire des milliers d’unités de calcul plus simples fonctionnant simultanément selon un paradigme **SIMD / SIMT** (*Single Instruction, Multiple Data / Threads*). Cette architecture exploite naturellement le parallélisme inhérent à l’infographie : les millions de sommets d’un maillage et les millions de fragments d’une image peuvent être transformés et ombrés de manière largement indépendante à chaque trame.',
        },
        {
          type: 'paragraph',
          text: 'Pour traiter efficacement ce flux de données, le GPU organise ses calculs sous la forme d’un **pipeline graphique (*GPU Rendering Pipeline*)**. D’un point de vue macroscopique (diapositive 3), ce pipeline se divise en **deux grands sous-pipelines** complémentaires :',
        },
        {
          type: 'list',
          ordered: false,
          title: 'Division macroscopique du GPU Rendering Pipeline (Diapositive 3)',
          items: [
            '**Le pipeline géométrique** : traite la géométrie 3D — récupération des sommets, transformations géométriques (modèle, vue), éclairage par sommet éventuel et projection sur le plan image.',
            '**Le pipeline rastérisation et shading** : convertit les primitives géométriques projetées en fragments discrets, calcule la couleur finale de chaque fragment puis les assemble en pixels affichables.',
          ],
        },
        {
          type: 'formula',
          id: 'form-ch3-pipeline-macro',
          title: 'Flux macroscopique des données dans le GPU',
          latex: String.raw`\text{Données 3D (Sommets)} \xrightarrow{\text{Pipeline géométrique}} \text{Primitives projetées} \xrightarrow{\text{Rastérisation \& Shading}} \text{Pixels colorés (2D)}`,
        },
        {
          type: 'diagram',
          diagramId: 'ch3-gpu-pipeline',
          title: 'Architecture complète du GPU Rendering Pipeline (6 étapes)',
          caption:
            'Enchaînement des six étapes principales du pipeline graphique, depuis la préparation des données côté CPU jusqu’à l’écriture finale dans le **framebuffer**, avec distinction des étages programmables (shaders) et des étages fixes.',
          slideRef: 'Diapositives 3–4',
        },
        {
          type: 'steps',
          title: 'Les six étapes principales du GPU Rendering Pipeline (Diapositive 4)',
          steps: [
            {
              label: '1. Application (CPU)',
              detail:
                'Exécutée sur le processeur central : prépare les données de la scène (logique métier, animation, chargement des maillages et textures, mise à jour des matrices de caméra) et les envoie au GPU via une API graphique (OpenGL, Vulkan, Direct3D).',
            },
            {
              label: '2. Vertex Processing',
              detail:
                'Transforme individuellement chaque sommet 3D (positions, normales, attributs) par l’exécution d’un **vertex shader** programmable sur les cœurs du GPU (suivi éventuellement d’un *geometry shader* optionnel).',
            },
            {
              label: '3. Rasterisation',
              detail:
                'Étage matériel fixe qui assemble les primitives (triangles, lignes) et les convertit en **fragments 2D** correspondant aux pixels potentiellement couverts, tout en interpolant les attributs de sommet (profondeur $z$, couleur, coordonnées UV).',
            },
            {
              label: '4. Fragment (ou Pixel) Shading',
              detail:
                'Exécute un **fragment shader** programmable sur chaque fragment généré afin de calculer sa couleur à partir des textures, des modèles d’éclairement et des propriétés des matériaux.',
            },
            {
              label: '5. Tests et Blending',
              detail:
                'Filtre et combine les fragments avant écriture : élimination des parties cachées via le **test de profondeur (Z-test)**, masquage via le **stencil test** (et *scissor test*), puis fusion chromatique pour la transparence via l’**alpha blending**.',
            },
            {
              label: '6. Écriture dans le Framebuffer',
              detail:
                'Stocke les pixels définitivement retenus dans la mémoire d’image (*framebuffer*) avant leur affichage à l’écran (généralement en *double buffering* : écriture dans le *back buffer* pendant l’affichage du *front buffer*, puis permutation synchronisée).',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Distinction capitale : Fragment ≠ Pixel',
          body: [
            'Un **fragment** (produit par la rastérisation et coloré par le *fragment shader*) est un **candidat à devenir un pixel** (diapositive 12). Il contient une position écran $(x, y)$, une profondeur $z$ et une couleur calculée, mais peut être **rejeté** à l’étape 5 (*Tests et Blending*) s’il est masqué par un objet plus proche dans le Z-buffer ou exclu par le *stencil buffer*.',
            'Un **pixel** désigne l’élément final effectivement stocké dans le *framebuffer* et affiché à l’écran. Plusieurs fragments (appartenant à des triangles superposés) peuvent donc être générés pour un même pixel $(x, y)$ !',
          ],
        },
      ],
    },
    {
      id: 'ch3-rasterisation-aliasing',
      title: 'Rastérisation : passage du vecteur au raster et aliasing',
      slideRange: 'Diapositives 5–6',
      summary:
        'Comprendre comment les primitives continues (segments, triangles) sont discrétisées en fragments 2D et pourquoi cette étape provoque l’aliasing.',
      blocks: [
        {
          type: 'paragraph',
          text: 'La **rastérisation** est l’opération qui **transforme les objets géométriques 3D (le plus souvent des triangles) en fragments 2D**, destinés à devenir les pixels colorés à l’écran (diapositive 5). Fondamentalement, elle opère le **passage du vecteur** (description géométrique continue définie par des sommets et des arêtes mathématiques) **au raster** (une grille matricielle discrète composée d’une série de pixels).',
        },
        {
          type: 'list',
          ordered: false,
          title: 'Finalités pratiques de la rastérisation (Diapositive 5)',
          items: [
            '**Affichage de l’image** sur des périphériques matriciels discrets : écrans **LCD**, **LED** (et OLED).',
            '**Impression** sur support physique (imprimantes matricielles, jet d’encre ou laser déposant des points discrets).',
          ],
        },
        {
          type: 'steps',
          title: 'Les deux étapes internes de la rastérisation (Diapositive 6)',
          steps: [
            {
              label: '1. Projection des sommets 3D sur le plan image',
              detail:
                'Les coordonnées des sommets de chaque primitive sont projetées dans l’espace image 2D à l’aide de la **matrice de projection** (orthographique ou perspective, détaillée au chapitre 2).',
            },
            {
              label: '2. Détermination des pixels couverts par chaque triangle',
              detail:
                'Pour chaque triangle projeté, le rastériseur teste quels emplacements de la grille discrète de pixels tombent à l’intérieur de ses trois arêtes afin d’engendrer les **fragments** correspondants.',
            },
          ],
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Lecture des deux schémas de rastérisation du cours (Diapositives 5 et 6)',
          body: [
            String.raw`**Segment vectoriel sur grille $6 \times 6$ (diapo 5)** : un segment continu diagonal reliant la case $(1,1)$ à la case $(6,5)$ est approché par **10 pixels** discrets uniformément allumés : $(1,1), (1,2), (2,2), (3,2), (3,3), (4,3), (4,4), (5,4), (6,4), (6,5)$. On observe immédiatement des cassures anguleuses en « marches d’escalier ».`,
            '**Triangle 3D vers fragments (diapo 6)** : une primitive triangulaire continue (3 sommets reliés par des arêtes droites dans $(x, y, z)$) est convertie en un ensemble de petits carrés bleus discrets (fragments). Les bords obliques du triangle ne coïncident pas avec les frontières orthogonales des pixels.',
          ],
        },
        {
          type: 'paragraph',
          text: 'Cette inadéquation géométrique entre des contours continus arbitrairement inclinés et une grille régulière de résolution finie provoque le problème majeur de la rastérisation : **l’aliasing** (crénelage ou effet d’escalier, *jaggies*). Lorsque l’on évalue une primitive en un seul point par pixel (décision binaire « dedans ou dehors »), les hautes fréquences spatiales portées par les arêtes franches ne respectent pas le théorème d’échantillonnage de Nyquist-Shannon, produisant des bords dentelés et un scintillement désagréable lors des mouvements de caméra.',
        },
      ],
    },
    {
      id: 'ch3-antialiasing-supersampling',
      title: 'Anti-aliasing par sur-échantillonnage uniforme (SSAA)',
      slideRange: 'Diapositives 7–8',
      summary:
        'Atténuer le crénelage en évaluant plusieurs sous-échantillons par pixel puis en calculant leur moyenne chromatique.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Pour combattre l’aliasing, la méthode de référence présentée dans le cours est le **sur-échantillonnage** (*Supersampling Anti-Aliasing*, **SSAA**). Son principe repose sur une idée directe (diapositives 7 et 8) : **le sur-échantillonnage utilise uniformément plusieurs valeurs pour chaque pixel** au lieu d’une seule évaluation centrale.',
        },
        {
          type: 'diagram',
          diagramId: 'ch3-supersampling-grid',
          title: 'Échantillonnage standard (1×) vs Sur-échantillonnage uniforme (2×2)',
          caption:
            'Sur une grille de $4 \\times 3$ pixels, l’échantillonnage standard évalue $12$ points ($1$ par pixel), tandis qu’un sur-échantillonnage uniforme $2 \\times 2$ évalue $4$ sous-échantillons réguliers par pixel, soit $48$ valeurs au total.',
          slideRef: 'Diapositive 7',
        },
        {
          type: 'formula',
          id: 'form-ch3-ssaa',
          title: 'Résolution d’un pixel par sur-échantillonnage uniforme (SSAA)',
          latex: String.raw`C_{\text{pixel}} = \frac{1}{N} \sum_{i=1}^{N} C_i, \qquad \text{avec } N = k \times k`,
          variables: [
            { symbol: String.raw`C_{\text{pixel}}`, meaning: 'Couleur finale (RGB) stockée dans le pixel du *framebuffer* après filtrage.' },
            { symbol: 'N', meaning: 'Nombre total de sous-échantillons uniformes par pixel (ex. $N = 2 \\times 2 = 4$ pour le SSAA $4\\times$, ou $N = 4 \\times 4 = 16$).' },
            { symbol: 'C_i', meaning: 'Couleur évaluée au $i$-ème sous-échantillon à l’intérieur de la case du pixel.' },
          ],
          note: 'Le nombre total de sous-échantillons évalués pour une image de résolution $W \\times H$ vaut $S_{\\text{total}} = W \\cdot H \\cdot k^2$.',
        },
        {
          type: 'paragraph',
          text: 'Sur le segment diagonal rastérisé dans la grille $6 \\times 6$ (diapositive 8), le gain visuel est spectaculaire : sans anti-aliasing, une décision binaire colorie les 10 pixels activés d’un même **vert uniforme**, accentuant l’effet d’escalier. Avec le sur-échantillonnage, chaque pixel reçoit une **intensité intermédiaire proportionnelle à la fraction de sous-échantillons couverts** par la primitive : **vert foncé** pour les pixels traversés en plein centre ($(1,1), (2,2), (3,3), (4,3), (5,4), (6,5)$) et **vert très pâle** pour les pixels partiellement effleurés ($(1,2), (3,2), (4,4), (6,4)$). Observé à distance normale, l’œil humain intègre ces transitions douces et perçoit une droite lisse.',
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Coût numérique du sur-échantillonnage uniforme (SSAA 2×2 en Full HD)',
          body: [
            String.raw`Considérons un écran Full HD de résolution $1920 \times 1080 = 2\,073\,600$ pixels.`,
            String.raw`En échantillonnage standard ($1\times$), le GPU évalue $2\,073\,600$ échantillons par image. En **sur-échantillonnage uniforme $2 \times 2$** ($N = 4$), il doit calculer :`,
            String.raw`Ce facteur $\times 4$ s’applique à la fois au nombre d’exécutions du *fragment shader* et à la taille mémoire des buffers de rendu. C’est la raison pour laquelle les GPU modernes utilisent souvent une optimisation matérielle appelée **MSAA** (*Multisample Anti-Aliasing*), qui teste la couverture géométrique sur $N$ sous-échantillons mais n’exécute le *fragment shader* qu’une seule fois par pixel.`,
          ],
          latex: String.raw`S_{\text{total}} = 1920 \times 1080 \times 4 = 8\,294\,400 \text{ sous-échantillons / image}`,
        },
      ],
    },
    {
      id: 'ch3-buffers-gpu',
      title: 'Les buffers GPU : les cinq types et le trio VBO / VAO / IBO',
      slideRange: 'Diapositives 9–10',
      summary:
        'Maîtriser l’organisation de la mémoire vidéo (VRAM) et le mécanisme d’indexation des maillages en OpenGL moderne.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Pour éviter les transferts lents et répétitifs entre la mémoire centrale (RAM) et la carte graphique, le GPU s’appuie sur des **buffers** : **« les buffers sont des zones mémoire utilisées par le GPU pour stocker temporairement les données du pipeline graphique »** (diapositive 9). Le cours distingue **cinq types principaux de buffers**, chacun remplissant un rôle spécifique à un étage précis du pipeline :',
        },
        {
          type: 'table',
          id: 'tab-ch3-cinq-buffers',
          caption: 'Les cinq types principaux de buffers GPU et leurs rôles (Diapositive 9)',
          stickyFirstCol: true,
          headers: ['Type de buffer', 'Contenu stocké', 'Étape du pipeline', 'Rôle graphique'],
          rows: [
            [
              '**Vertex Buffer**',
              'Coordonnées $(x, y, z)$ et attributs des sommets (normales, couleurs, UV)',
              'Vertex Processing',
              'Fournit la géométrie brute stockée en mémoire vidéo (VRAM).',
            ],
            [
              '**Index Buffer**',
              'Entiers d’indices référençant les sommets pour former des triangles',
              'Vertex Processing / Assemblage',
              'Définit la topologie (connectivité) sans dupliquer les sommets partagés.',
            ],
            [
              '**Frame Buffer** (*Color Buffer*)',
              'Valeurs chromatiques (RGB / RGBA) de chaque pixel',
              'Écriture finale / Affichage',
              'Stocke l’image finale calculée avant son envoi vers l’écran.',
            ],
            [
              '**Depth Buffer (Z-buffer)**',
              'Profondeur $z$ du fragment le plus proche déjà dessiné par pixel',
              'Tests et Blending',
              'Élimine automatiquement les parties cachées (test de profondeur).',
            ],
            [
              '**Stencil Buffer**',
              'Masque entier (souvent 8 bits par pixel)',
              'Tests et Blending',
              'Active des **effets spéciaux** : ombres (*shadow volumes*), reflets planaires, masquage de zones, portails.',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'En **OpenGL moderne**, l’envoi et la structuration de la géométrie reposent sur trois objets fondamentaux stockés côté carte graphique (diapositive 10) : le **VBO**, le **VAO** et l’**IBO** (également appelé **EBO**).',
        },
        {
          type: 'list',
          ordered: true,
          title: 'Le trio OpenGL moderne : VBO, VAO et IBO (Diapositive 10)',
          items: [
            '**VBO (*Vertex Buffer Object*)** : tampon mémoire résidant dans la carte graphique (VRAM) destiné à contenir les données brutes des sommets (**position, couleur, vecteur normal, coordonnées de texture…**).',
            '**VAO (*Vertex Array Object*)** : objet de configuration qui mémorise l’**organisation et le formatage des VBOs** (quel attribut correspond à quel indice `location`, type de données, pas/*stride*, décalage/*offset* et liaison éventuelle à un IBO). Il constitue la **donnée en entrée pour le shader**. *(Remarque : le support écrit « Vertex Array Buffer », mais le nom standard OpenGL de l’acronyme VAO est bien Vertex Array Object.)*',
            '**IBO (*Index Buffer Object*) / EBO (*Element Buffer Object*)** : tampon OpenGL (`GL_ELEMENT_ARRAY_BUFFER`) qui stocke les **indices des sommets** composant les triangles afin d’**éviter les répétitions (duplications)** des sommets partagés entre plusieurs faces.',
          ],
        },
        {
          type: 'diagram',
          diagramId: 'ch3-vao-vbo-ibo',
          title: 'Collaboration entre VAO, VBO et IBO pour alimenter le Vertex Shader',
          caption:
            'Le **VAO** décrit comment lire les attributs (position, couleur, normale) stockés dans le **VBO** et associe les indices de triangles fournis par l’**IBO** afin de distribuer chaque sommet aux emplacements `layout(location = k)` du **Vertex Shader**.',
          slideRef: 'Diapositive 10',
        },
        {
          type: 'formula',
          id: 'form-ch3-memoire-ibo',
          title: 'Comparaison de l’empreinte mémoire : VBO seul vs VBO + IBO',
          latex: String.raw`\begin{aligned} M_{\text{sans IBO}} &= 3 T \cdot s_v \\ M_{\text{avec IBO}} &= V \cdot s_v + 3 T \cdot s_i \end{aligned}`,
          variables: [
            { symbol: 'T', meaning: 'Nombre total de triangles du maillage (chaque triangle compte $3$ sommets).' },
            { symbol: 'V', meaning: 'Nombre de sommets **uniques** distincts dans le maillage.' },
            { symbol: 's_v', meaning: 'Taille en octets d’un sommet complet dans le VBO (ex. position `vec3` + normale `vec3` + UV `vec2` $= 32\\text{ octets}$).' },
            { symbol: 's_i', meaning: 'Taille en octets d’un indice entier dans l’IBO (typiquement $2$ octets pour `uint16` ou $4$ octets pour `uint32`).' },
          ],
          note: 'Pour un simple rectangle (quad = $2$ triangles partageant $2$ sommets) : sans IBO il faut $6$ sommets ; avec IBO il suffit de $4$ sommets (`v0..v3`) + $6$ indices (`[0, 1, 2, 0, 2, 3]`). Sur un maillage 3D fermé dense où chaque sommet est partagé en moyenne par $\\approx 6$ triangles ($3T \\approx 6V$), l’IBO réduit considérablement la VRAM et évite au *vertex shader* de recalculer plusieurs fois les mêmes sommets grâce au cache post-transformation.',
        },
        {
          type: 'callout',
          variant: 'remember',
          title: 'Moyen mnémotechnique pour ne jamais confondre VBO, VAO et IBO',
          body: [
            '**VBO = QUOI** (les tableaux bruts de flottants : positions, couleurs, normales).',
            '**VAO = COMMENT** (la fiche descriptive / configuration indiquant au shader comment interpréter les octets des VBOs).',
            '**IBO / EBO = DANS QUEL ORDRE** (la liste d’indices assemblant les sommets uniques en triangles sans doublons).',
          ],
        },
      ],
    },
    {
      id: 'ch3-rendu-shaders-roles',
      title: 'Rendu direct vs rendu par buffer et les trois types de shaders',
      slideRange: 'Diapositives 11–12',
      summary:
        'Comprendre la révolution du pipeline programmable (OpenGL moderne) et le rôle précis des vertex, geometry et fragment shaders.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Historiquement, la programmation graphique a connu une transition majeure entre deux paradigmes d’envoi des données au GPU (diapositive 11) : le **rendu direct** (ancien mode immédiat) et le **rendu par buffer** (mode retenu moderne, indissociable des shaders).',
        },
        {
          type: 'table',
          id: 'tab-ch3-direct-vs-buffer',
          caption: 'Comparaison entre Rendu direct (mode immédiat) et Rendu par buffer (OpenGL moderne)',
          stickyFirstCol: true,
          headers: ['Critère', 'Rendu direct (*Immediate Mode*)', 'Rendu par buffer (*Retained Mode*)'],
          rows: [
            [
              '**Appels OpenGL typiques**',
              '`glBegin(GL_TRIANGLES)` / `glVertex3f(...)` / `glEnd()`',
              'VBO + VAO + IBO + `glDrawElements(...)` / `glDrawArrays(...)`',
            ],
            [
              '**Résidence des données**',
              'RAM (CPU) : chaque sommet est renvoyé sur le bus PCIe à chaque image.',
              'VRAM (GPU) : les données sont transférées une fois puis réutilisées en local.',
            ],
            [
              '**Performances**',
              'Très faibles (goulot d’étranglement CPU $\\leftrightarrow$ GPU, surcharge d’appels).',
              'Très élevées : rendu temps réel de millions de triangles par image.',
            ],
            [
              '**Statut actuel**',
              'Obsolète / supprimé en OpenGL *Core Profile* (à partir d’OpenGL 3.2+).',
              'Standard absolu couplé au pipeline programmable par **shaders**.',
            ],
          ],
        },
        {
          type: 'paragraph',
          text: 'Le cœur de ce pipeline moderne est constitué par les **shaders**. Selon la définition exacte du cours (diapositive 11), **« un shader est un programme écrit dans un langage proche du C, le GLSL (*OpenGL Shading Language*), qui est compilé puis envoyé à la carte graphique »**. La compilation est réalisée dynamiquement par le pilote graphique pour générer le code machine spécifique à l’architecture du GPU présent.',
        },
        {
          type: 'paragraph',
          text: 'Les shaders se répartissent en deux grandes familles de traitement : le **traitement des sommets** (*vertex shader* et *geometry shader*) et le **traitement des fragments** (*fragment shader*). Leurs rôles respectifs sont détaillés à la diapositive 12 :',
        },
        {
          type: 'table',
          id: 'tab-ch3-trois-shaders',
          caption: 'Comparaison des trois types de shaders programmables étudiés en cours (Diapositive 12)',
          stickyFirstCol: true,
          headers: ['Shader', 'Statut', 'Unité traitée', 'Rôle principal', 'Exemples d’opérations'],
          rows: [
            [
              '**Vertex Shader**',
              '**Obligatoire**',
              'Chaque **sommet** (1 exécution / sommet)',
              'Transforme les coordonnées 3D en coordonnées 2D (*clip space* homogène).',
              'Application des matrices Modèle/Vue/Projection ; gestion et transmission de la **couleur**, de la **normale** ou des **coordonnées de texture**.',
            ],
            [
              '**Geometry Shader**',
              '**Optionnel**',
              'Primitive entière (point, ligne, triangle)',
              'Peut **créer des sommets supplémentaires** (ou en supprimer) et émettre de nouvelles primitives.',
              'Génération d’**effets procéduraux** tels que des **poils**, des **particules**, de l’extrusion de silhouettes ou du *billboarding*.',
            ],
            [
              '**Fragment Shader**',
              '**Obligatoire**',
              'Chaque **fragment** (candidat à devenir un pixel)',
              'Calcule la **couleur finale** du fragment avant tests et blending.',
              'Échantillonnage de **textures**, évaluation de la **lumière** (modèle de Phong) et des propriétés de **matériaux**.',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Ce qui est obligatoire vs optionnel dans un programme shader OpenGL',
          body: [
            'Un programme graphique minimal valide en OpenGL *Core Profile* requiert obligatoirement un **Vertex Shader** et un **Fragment Shader**. Le **Geometry Shader** est **optionnel** : s’il n’est pas fourni, les sommets transformés passent directement à l’assemblage de primitives et à la rastérisation.',
          ],
        },
      ],
    },
    {
      id: 'ch3-glsl-types-qualificateurs',
      title: 'Le langage GLSL : types de données et qualificateurs',
      slideRange: 'Diapositive 13',
      summary:
        'Connaître la typologie native des scalaires, vecteurs, matrices, samplers de textures et qualificateurs d’interface en GLSL.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Conçu nativement pour l’algèbre linéaire 3D et le calcul vectoriel sur GPU, le langage **GLSL** enrichit la syntaxe du langage C par des types vectoriels, matriciels et d’échantillonnage de textures directement supportés par le matériel, ainsi que par des qualificateurs qui régissent la circulation des données entre le CPU, le VAO et les étages du pipeline (diapositive 13).',
        },
        {
          type: 'table',
          id: 'tab-ch3-glsl-types',
          caption: 'Inventaire complet des types de données et qualificateurs GLSL (Diapositive 13)',
          stickyFirstCol: true,
          headers: ['Famille', 'Mots-clés GLSL', 'Description et remarques techniques'],
          rows: [
            [
              '**Types de base (scalaires)**',
              '`float`, `int`, `uint`, `bool`',
              'Respectivement flottant simple précision (32 bits), entier signé, entier non signé et booléen.',
            ],
            [
              '**Types vectoriels**',
              '`vec2`, `vec3`, `vec4` ; `ivec2`, `ivec3`, `ivec4` ; `uvec2`, `uvec3`, `uvec4` (et `bvec2..4`)',
              'Vecteurs de 2, 3 ou 4 composantes (flottants, entiers signés ou non signés). Accès pratique via `.x/.y/.z/.w`, `.r/.g/.b/.a` ou `.s/.t/.p/.q` et *swizzling* (ex. `v.xyz`, `c.bgr`).',
            ],
            [
              '**Types matriciels**',
              '`mat2`, `mat3`, `mat4` ; `mat2x3`, `mat3x2`, …',
              'Matrices flottantes carrées ($2 \\times 2$, $3 \\times 3$, $4 \\times 4$) ou rectangulaires : en GLSL, **`matCxR`** désigne **$C$ colonnes $\\times R$ lignes** (stockage *column-major*).',
            ],
            [
              '**Types `sampler` (textures)**',
              '`sampler1D`, `sampler2D`, `sampler3D`, `samplerCube`',
              'Handles opaques déclarés en `uniform` permettant de lire des textures 1D, 2D classiques, volumiques 3D ou cubiques à 6 faces (*skybox*, réflexions).',
            ],
            [
              '**Qualificateurs spéciaux**',
              '`in`, `out`, `uniform`, `layout(location = 0)`',
              '`in` : variable d’entrée de l’étage ; `out` : variable de sortie vers l’étage suivant ou le framebuffer ; `uniform` : variable globale constante pour tous les sommets/fragments d’un *draw call* (fixée par le CPU) ; `layout(location = k)` : indice explicite liant l’attribut au VAO.',
            ],
          ],
        },
        {
          type: 'callout',
          variant: 'exam',
          title: 'Vigilance examen : coquille « samplet1D » et distinction in vs uniform',
          body: [
            '**Coquille du support PDF (diapo 13)** : le support imprime `samplet1D` par faute de frappe. Le mot-clé GLSL officiel et compilable est bien **`sampler1D`** (avec un `r`, tout comme `sampler2D`, `sampler3D` et `samplerCube`).',
            '**Ne pas confondre `in` et `uniform`** : une variable `in` change d’une exécution à l’autre (une position propre à chaque sommet dans le *vertex shader*, ou une valeur interpolée propre à chaque fragment dans le *fragment shader*), tandis qu’une variable `uniform` possède **exactement la même valeur pour tous les sommets et tous les fragments** durant un même appel de rendu (ex. matrice `MVP`, position de la lumière, temps $t$).',
            '**Convention matricielle GLSL** : `mat2x3` possède **2 colonnes et 3 lignes** (et non l’inverse !).',
          ],
        },
      ],
    },
    {
      id: 'ch3-exemples-shaders-glsl',
      title: 'Étude complète des shaders GLSL de référence',
      slideRange: 'Diapositives 14–15',
      summary:
        'Décortiquer ligne par ligne les deux shaders GLSL #version 330 core du cours et comprendre comment les généraliser à une scène 3D complète.',
      blocks: [
        {
          type: 'paragraph',
          text: 'Les diapositives 14 et 15 fournissent un couple complet et fonctionnel de shaders GLSL en **OpenGL 3.3 Core Profile (`#version 330 core`)** : un *vertex shader* minimaliste (de type *pass-through*) et un *fragment shader* à couleur uniforme rouge.',
        },
        {
          type: 'code',
          language: 'glsl',
          title: 'Exemple de Vertex Shader minimal — Diapositive 14',
          caption:
            'Vertex shader *pass-through* : récupère la position 3D du sommet à l’emplacement 0 du VAO et construit la coordonnée homogène `gl_Position`.',
          highlightLines: [1, 2, 5, 6],
          code: `#version 330 core
layout(location = 0) in vec3 VertexPosition;

void main(){
    gl_Position.xyz = VertexPosition;
    gl_Position.w = 1.0;
}`,
        },
        {
          type: 'list',
          ordered: false,
          title: 'Analyse ligne par ligne du Vertex Shader (Diapositive 14)',
          items: [
            'Ligne 1 — `#version 330 core` : impose la compilation selon la spécification **GLSL 3.30** en profil **Core** (OpenGL 3.3 moderne, sans fonctionnalités obsolètes du rendu direct).',
            'Ligne 2 — `layout(location = 0) in vec3 VertexPosition;` : déclare une entrée par sommet de type `vec3` $(x, y, z)$ explicitement reliée à l’attribut d’indice `0` configuré dans le **VAO**.',
            'Ligne 4 — `void main()` : point d’entrée exécuté en parallèle par le GPU pour chaque sommet du maillage.',
            'Lignes 5–6 — `gl_Position.xyz = VertexPosition;` et `gl_Position.w = 1.0;` : renseignent la variable de sortie intégrée **`gl_Position`** (toujours de type **`vec4`**), qui exprime la position du sommet en **coordonnées homogènes** dans l’espace de découpage (*clip space*).',
          ],
        },
        {
          type: 'formula',
          id: 'form-ch3-gl-position',
          title: 'Coordonnée homogène gl_Position : cas pass-through vs transformation MVP',
          latex: String.raw`\text{gl\_Position}_{\text{diapo 14}} = \begin{pmatrix} x \\ y \\ z \\ 1.0 \end{pmatrix}, \qquad \text{gl\_Position}_{\text{3D complet}} = \mathbf{M}_{\text{proj}} \, \mathbf{M}_{\text{vue}} \, \mathbf{M}_{\text{modèle}} \begin{pmatrix} x \\ y \\ z \\ 1.0 \end{pmatrix}`,
          variables: [
            { symbol: '(x, y, z)', meaning: 'Position 3D locale du sommet (`VertexPosition` reçu depuis le VBO via le VAO).' },
            { symbol: 'w = 1.0', meaning: 'Quatrième composante homogène identifiant un **point** (par opposition à un vecteur de direction où $w = 0$), indispensable pour autoriser translations et projections par matrices $4 \\times 4$.' },
            { symbol: String.raw`\mathbf{MVP}`, meaning: 'Produit $\\mathbf{M}_{\\text{proj}} \\mathbf{M}_{\\text{vue}} \\mathbf{M}_{\\text{modèle}}$ transmis en `uniform mat4 MVP;` dans un rendu 3D complet.' },
          ],
          note: 'Dans le shader minimal de la diapositive 14, aucune matrice n’est appliquée : les sommets sont supposés déjà exprimés dans le cube canonique des coordonnées normalisées NDC $[-1, 1]^3$.',
        },
        {
          type: 'code',
          language: 'glsl',
          title: 'Exemple de Fragment Shader minimal — Diapositive 15',
          caption:
            'Fragment shader attribuant une couleur rouge pure normalisée à chaque fragment généré par la rastérisation.',
          highlightLines: [1, 2, 6],
          code: `#version 330 core
out vec3 color;

void main()
{
    color = vec3(1,0,0);
}`,
        },
        {
          type: 'list',
          ordered: false,
          title: 'Analyse ligne par ligne du Fragment Shader (Diapositive 15)',
          items: [
            'Ligne 1 — `#version 330 core` : même version et même profil GLSL que le *vertex shader* associé.',
            'Ligne 2 — `out vec3 color;` : déclare la sortie couleur RGB du *fragment shader*, acheminée vers le *Color Buffer* du *framebuffer* (l’opacité alpha vaut alors implicitement $1.0$ si la cible est RGBA).',
            'Ligne 6 — `color = vec3(1,0,0);` : affecte la couleur **rouge pur** $(R = 1,\\; G = 0,\\; B = 0)$. En GLSL, les intensités chromatiques sont toujours normalisées dans l’intervalle réel $[0.0,\\; 1.0]$ (et non $[0, 255]$).',
          ],
        },
        {
          type: 'callout',
          variant: 'example',
          title: 'Aller plus loin : couleurs RGB normalisées et communication entre shaders',
          body: [
            '**Exemples de couleurs en GLSL** : rouge pur `vec3(1, 0, 0)`, vert pur `vec3(0, 1, 0)`, bleu pur `vec3(0, 0, 1)`, **jaune pur** `vec3(1, 1, 0)`, **blanc** `vec3(1, 1, 1)`, noir `vec3(0, 0, 0)`.',
            '**Faire transiter une couleur du Vertex Shader vers le Fragment Shader** : il suffit de déclarer `out vec3 fragColor;` dans le *vertex shader* et une variable de même nom et de même type `in vec3 fragColor;` dans le *fragment shader*. Entre les deux, le rastériseur effectue automatiquement une **interpolation barycentrique** sur toute la surface de chaque triangle, créant un dégradé lisse entre les trois sommets !',
          ],
        },
      ],
    },
  ],
};
