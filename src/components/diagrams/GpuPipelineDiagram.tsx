import { useId } from 'react';

export type GpuPipelineDiagramId =
  | 'ch3-gpu-pipeline'
  | 'ch3-vao-vbo-ibo'
  | 'ch3-supersampling-grid';

export interface GpuPipelineDiagramProps {
  diagramId: GpuPipelineDiagramId;
}

const SVG_BASE_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '46rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function GpuPipelineDiagram({ diagramId }: GpuPipelineDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch3-gpu-pipeline') {
    const arrId = `arr-gpu-${uid}`;
    const stages = [
      {
        num: '1',
        name: 'Application',
        sub: '(CPU)',
        desc: 'Données 3D, VBO, matrices',
        tag: 'CPU',
        programmable: false,
        color: 'var(--text-secondary)',
        tint: 'var(--surface-subtle)',
      },
      {
        num: '2',
        name: 'Vertex',
        sub: 'Processing',
        desc: 'Vertex Shader (+ Geom. opt.)',
        tag: 'GLSL',
        programmable: true,
        color: 'var(--ch-3)',
        tint: 'var(--tint-info)',
      },
      {
        num: '3',
        name: 'Rastérisation',
        sub: 'Vecteur → Raster',
        desc: 'Primitives → Fragments 2D',
        tag: 'Fixe',
        programmable: false,
        color: 'var(--accent-primary)',
        tint: 'var(--tint-accent)',
      },
      {
        num: '4',
        name: 'Fragment',
        sub: 'Shading',
        desc: 'Couleur, textures, lumière',
        tag: 'GLSL',
        programmable: true,
        color: 'var(--ch-3)',
        tint: 'var(--tint-info)',
      },
      {
        num: '5',
        name: 'Tests &',
        sub: 'Blending',
        desc: 'Z-Buffer, Stencil, alpha',
        tag: 'Config.',
        programmable: false,
        color: 'var(--status-warning)',
        tint: 'var(--tint-warning)',
      },
      {
        num: '6',
        name: 'Framebuffer',
        sub: 'Écriture 2D',
        desc: 'Image finale → Écran',
        tag: 'VRAM',
        programmable: false,
        color: 'var(--status-success)',
        tint: 'var(--tint-success)',
      },
    ];

    return (
      <svg
        role="img"
        viewBox="0 0 760 284"
        style={SVG_BASE_STYLE}
        aria-label="GPU Rendering Pipeline : 2 sous-pipelines et 6 étapes ordonnées de l'Application CPU jusqu'au Framebuffer"
      >
        <title>
          GPU Rendering Pipeline (Diapos 3–4) : Pipeline géométrique et Pipeline rastérisation et
          shading en 6 étapes ordonnées
        </title>
        <defs>
          <marker id={arrId} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
          </marker>
        </defs>

        <rect
          x="8"
          y="8"
          width="744"
          height="268"
          rx="14"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />

        {/* Accolades / Bandeaux des 2 sous-pipelines (Diapo 3) */}
        <rect
          x="24"
          y="22"
          width="232"
          height="32"
          rx="8"
          fill="var(--tint-accent)"
          stroke="var(--accent-primary)"
          strokeWidth="1.4"
        />
        <text
          x="140"
          y="42"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontFamily="var(--font-sans)"
          fontSize="11.5"
          fontWeight="700"
        >
          Pipeline géométrique (3D)
        </text>

        <rect
          x="266"
          y="22"
          width="470"
          height="32"
          rx="8"
          fill="var(--tint-secondary)"
          stroke="var(--accent-secondary)"
          strokeWidth="1.4"
        />
        <text
          x="501"
          y="42"
          textAnchor="middle"
          fill="var(--accent-secondary)"
          fontFamily="var(--font-sans)"
          fontSize="11.5"
          fontWeight="700"
        >
          Pipeline rastérisation et shading (Fragments → Pixels 2D)
        </text>

        {/* 6 étapes ordonnées (Diapo 4) */}
        {stages.map((st, idx) => {
          const x = 24 + idx * 120;
          return (
            <g key={st.num}>
              <rect
                x={x}
                y="72"
                width="106"
                height="136"
                rx="10"
                fill={st.tint}
                stroke={st.color}
                strokeWidth={st.programmable ? '2.2' : '1.6'}
              />
              {/* Pastille numéro */}
              <circle cx={x + 20} cy="92" r="11" fill={st.color} />
              <text
                x={x + 20}
                y="96"
                textAnchor="middle"
                fill="var(--surface-elevated)"
                fontFamily="var(--font-mono)"
                fontSize="11"
                fontWeight="700"
              >
                {st.num}
              </text>
              {/* Badge type */}
              <rect
                x={x + 42}
                y="82"
                width="54"
                height="18"
                rx="9"
                fill="var(--surface-elevated)"
                stroke={st.color}
                strokeWidth="1"
              />
              <text
                x={x + 69}
                y="94.5"
                textAnchor="middle"
                fill={st.color}
                fontFamily="var(--font-mono)"
                fontSize="9"
                fontWeight="700"
              >
                {st.tag}
              </text>

              <text
                x={x + 53}
                y="124"
                textAnchor="middle"
                fill="var(--text-primary)"
                fontFamily="var(--font-sans)"
                fontSize="12"
                fontWeight="700"
              >
                {st.name}
              </text>
              <text
                x={x + 53}
                y="140"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="11"
                fontWeight="600"
              >
                {st.sub}
              </text>

              <line x1={x + 12} y1="152" x2={x + 94} y2="152" stroke="var(--border-subtle)" />

              {/* Description sur 2 lignes courtes */}
              <text
                x={x + 53}
                y="170"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontFamily="var(--font-sans)"
                fontSize="9.6"
              >
                {st.desc.split(',')[0]}
              </text>
              {st.desc.includes(',') && (
                <text
                  x={x + 53}
                  y="184"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-sans)"
                  fontSize="9.4"
                >
                  {st.desc.split(',').slice(1).join(',').trim()}
                </text>
              )}

              {idx < stages.length - 1 && (
                <line
                  x1={x + 106}
                  y1="140"
                  x2={x + 118}
                  y2="140"
                  stroke="var(--text-secondary)"
                  strokeWidth="2"
                  markerEnd={`url(#${arrId})`}
                />
              )}
            </g>
          );
        })}

        {/* Légende bas */}
        <rect x="24" y="224" width="712" height="36" rx="8" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
        <rect x="40" y="235" width="14" height="14" rx="3" fill="var(--tint-info)" stroke="var(--ch-3)" strokeWidth="2" />
        <text x="62" y="246" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600">
          Étages programmables en GLSL (Vertex, Geometry opt., Fragment Shaders)
        </text>
        <text x="720" y="246" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
          Calcul massivement parallèle GPU (SIMD/SIMT)
        </text>
      </svg>
    );
  }

  if (diagramId === 'ch3-vao-vbo-ibo') {
    const arrP = `arr-vbo-p-${uid}`;
    const arrS = `arr-vbo-s-${uid}`;
    const arrW = `arr-vbo-w-${uid}`;

    return (
      <svg
        role="img"
        viewBox="0 0 760 324"
        style={SVG_BASE_STYLE}
        aria-label="Architecture mémoire VRAM OpenGL : VBO, IBO/EBO et VAO alimentant le Vertex Shader"
      >
        <title>
          Architecture mémoire VRAM (Diapo 10) : VBO (attributs de sommets), IBO/EBO (indices) et
          VAO (configuration) vers le Vertex Shader
        </title>
        <defs>
          <marker id={arrP} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
          <marker id={arrS} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-secondary)" />
          </marker>
          <marker id={arrW} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--status-warning)" />
          </marker>
        </defs>

        <rect
          x="8"
          y="8"
          width="744"
          height="308"
          rx="14"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />

        {/* Enceinte VRAM GPU */}
        <rect
          x="22"
          y="22"
          width="526"
          height="280"
          rx="10"
          fill="var(--surface-canvas)"
          stroke="var(--border-strong)"
          strokeDasharray="6 4"
        />
        <text x="36" y="42" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          MÉMOIRE GRAPHIQUE GPU (VRAM) — RENDU PAR BUFFER
        </text>

        {/* Bloc VBO */}
        <g transform="translate(36, 56)">
          <rect width="268" height="126" rx="9" fill="var(--surface-elevated)" stroke="var(--accent-primary)" strokeWidth="2" />
          <rect width="268" height="26" rx="9" fill="var(--tint-accent)" />
          <text x="12" y="17.5" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
            VBO (Vertex Buffer Object)
          </text>
          <text x="256" y="17.5" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
            4 sommets uniques
          </text>
          {[
            ['v0', '(-1, -1, 0)', 'R(1,0,0)'],
            ['v1', '(+1, -1, 0)', 'G(0,1,0)'],
            ['v2', '(+1, +1, 0)', 'B(0,0,1)'],
            ['v3', '(-1, +1, 0)', 'Y(1,1,0)'],
          ].map(([id, pos, col], idx) => (
            <g key={id} transform={`translate(10, ${34 + idx * 21})`}>
              <rect width="34" height="17" rx="4" fill="var(--tint-accent)" />
              <text x="17" y="12.5" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
                {id}
              </text>
              <rect x="40" width="112" height="17" rx="4" fill="var(--surface-inset)" />
              <text x="96" y="12.5" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="9.8">
                pos {pos}
              </text>
              <rect x="158" width="90" height="17" rx="4" fill="var(--surface-inset)" />
              <text x="203" y="12.5" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="9.5">
                col {col}
              </text>
            </g>
          ))}
        </g>

        {/* Bloc IBO / EBO */}
        <g transform="translate(36, 196)">
          <rect width="268" height="92" rx="9" fill="var(--surface-elevated)" stroke="var(--status-warning)" strokeWidth="2" />
          <rect width="268" height="26" rx="9" fill="var(--tint-warning)" />
          <text x="12" y="17.5" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
            IBO / EBO (Index Buffer)
          </text>
          <text x="256" y="17.5" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
            Évite les répétitions
          </text>
          <text x="14" y="47" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
            Triangle 1 : <tspan fontFamily="var(--font-mono)" fill="var(--text-primary)" fontWeight="700">[ 0, 1, 2 ]</tspan>
          </text>
          <text x="14" y="65" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
            Triangle 2 : <tspan fontFamily="var(--font-mono)" fill="var(--text-primary)" fontWeight="700">[ 0, 2, 3 ]</tspan>
          </text>
          <text x="14" y="81" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600">
            v0 et v2 partagés (4 sommets au lieu de 6)
          </text>

          {/* Mini schéma du carré 2 triangles */}
          <g transform="translate(198, 34)">
            <polygon points="0,42 46,42 46,0" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="1.4" />
            <polygon points="0,42 46,0 0,0" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="1.4" />
            <line x1="0" y1="42" x2="46" y2="0" stroke="var(--status-warning)" strokeWidth="2" strokeDasharray="3 2" />
            <text x="-10" y="48" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.5">v0</text>
            <text x="48" y="48" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.5">v1</text>
            <text x="48" y="4" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.5">v2</text>
            <text x="-10" y="4" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.5">v3</text>
          </g>
        </g>

        {/* Bloc VAO */}
        <g transform="translate(348, 84)">
          <rect width="184" height="174" rx="10" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="2.2" />
          <text x="92" y="24" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">
            VAO
          </text>
          <text x="92" y="39" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.2">
            Vertex Array Object
          </text>
          <text x="92" y="53" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="9.5">
            (Configuration des buffers)
          </text>

          <rect x="12" y="64" width="160" height="32" rx="6" fill="var(--surface-elevated)" stroke="var(--accent-primary)" />
          <text x="92" y="78" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="9.8" fontWeight="700">
            location = 0 → pos (vec3)
          </text>
          <text x="92" y="91" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="8.8">
            stride = 24 o · offset = 0
          </text>

          <rect x="12" y="102" width="160" height="30" rx="6" fill="var(--surface-elevated)" stroke="var(--accent-primary)" />
          <text x="92" y="116" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="9.8" fontWeight="700">
            location = 1 → col (vec3)
          </text>
          <text x="92" y="128" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="8.8">
            stride = 24 o · offset = 12
          </text>

          <rect x="12" y="138" width="160" height="24" rx="6" fill="var(--surface-elevated)" stroke="var(--status-warning)" />
          <text x="92" y="153.5" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="700">
            Liaison IBO actif
          </text>
        </g>

        {/* Flèches VBO -> VAO et IBO -> VAO */}
        <path d="M 304 118 L 344 156" fill="none" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrP})`} />
        <path d="M 304 238 L 344 234" fill="none" stroke="var(--status-warning)" strokeWidth="2" markerEnd={`url(#${arrW})`} />

        {/* Flèche VAO -> Vertex Shader */}
        <line x1="532" y1="170" x2="572" y2="170" stroke="var(--accent-secondary)" strokeWidth="2.8" markerEnd={`url(#${arrS})`} />

        {/* Bloc Vertex Shader (sortie droite) */}
        <g transform="translate(578, 84)">
          <rect width="158" height="174" rx="10" fill="var(--tint-info)" stroke="var(--ch-3)" strokeWidth="2.2" />
          <text x="79" y="24" textAnchor="middle" fill="var(--ch-3)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="700">
            Vertex Shader
          </text>
          <text x="79" y="39" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
            #version 330 core
          </text>
          <rect x="10" y="52" width="138" height="72" rx="6" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
          <text x="18" y="68" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="8.8" fontWeight="700">
            layout(location=0)
          </text>
          <text x="18" y="81" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.8">
            in vec3 VertexPos;
          </text>
          <text x="18" y="98" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="8.8">
            gl_Position =
          </text>
          <text x="18" y="111" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="8.8">
            vec4(VertexPos,1);
          </text>
          <text x="79" y="144" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10">
            Entrée fournie par le VAO
          </text>
          <text x="79" y="160" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="9.8" fontWeight="700">
            → Rastérisation
          </text>
        </g>
      </svg>
    );
  }

  // ch3-supersampling-grid (Diapos 7–8)
  const arrSs = `arr-ss-${uid}`;
  // Exact 10 pixels de la diapo 5 & 8 (1-indexed col, row du bas vers le haut)
  const segmentPixels: Array<{ c: number; r: number; level: 'high' | 'low' }> = [
    { c: 0, r: 0, level: 'high' },
    { c: 0, r: 1, level: 'low' },
    { c: 1, r: 1, level: 'high' },
    { c: 2, r: 1, level: 'low' },
    { c: 2, r: 2, level: 'high' },
    { c: 3, r: 2, level: 'high' },
    { c: 3, r: 3, level: 'low' },
    { c: 4, r: 3, level: 'high' },
    { c: 5, r: 3, level: 'low' },
    { c: 5, r: 4, level: 'high' },
  ];

  return (
    <svg
      role="img"
      viewBox="0 0 760 356"
      style={SVG_BASE_STYLE}
      aria-label="Principe du sur-échantillonnage uniforme 1x vs 2x2 et effet anti-aliasing sur une grille 6x6"
    >
      <title>
        Échantillonnage 1× vs sur-échantillonnage uniforme 2×2 (Diapo 7) et lissage anti-aliasing
        du segment sur grille 6×6 (Diapo 8)
      </title>
      <defs>
        <marker id={arrSs} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
        </marker>
      </defs>

      <rect
        x="8"
        y="8"
        width="744"
        height="340"
        rx="14"
        fill="var(--surface-elevated)"
        stroke="var(--border-subtle)"
      />

      {/* Partie haute : Diapo 7 (Grille 4x3 1x vs 2x2) */}
      <text x="26" y="32" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
        PRINCIPE DU SUR-ÉCHANTILLONNAGE (DIAPO 7) : 1 ÉCHANTILLON/PIXEL → 2×2 = 4 ÉCHANTILLONS/PIXEL
      </text>

      {/* Grille 4x3 gauche : 1x */}
      <g transform="translate(88, 46)">
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <g key={`s1-${r}-${c}`}>
              <rect
                x={c * 32}
                y={r * 28}
                width="32"
                height="28"
                fill="var(--surface-canvas)"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />
              <circle cx={c * 32 + 16} cy={r * 28 + 14} r="3.4" fill="var(--text-secondary)" />
            </g>
          )),
        )}
        <text x="64" y="102" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Standard 1× (12 éch.)
        </text>
      </g>

      {/* Flèche sur-échantillonnage */}
      <g>
        <line x1="254" y1="88" x2="364" y2="88" stroke="var(--accent-primary)" strokeWidth="2.6" markerEnd={`url(#${arrSs})`} />
        <text x="309" y="76" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Sur-échantillonnage
        </text>
        <text x="309" y="108" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">
          C_pixel = (1/N) Σ C_i
        </text>
      </g>

      {/* Grille 4x3 droite : 2x2 */}
      <g transform="translate(384, 46)">
        {[0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => (
            <g key={`s4-${r}-${c}`}>
              <rect
                x={c * 32}
                y={r * 28}
                width="32"
                height="28"
                fill="var(--tint-accent)"
                stroke="var(--accent-primary)"
                strokeWidth="1.2"
              />
              {[0.25, 0.75].map((dx) =>
                [0.25, 0.75].map((dy) => (
                  <circle
                    key={`${dx}-${dy}`}
                    cx={c * 32 + dx * 32}
                    cy={r * 28 + dy * 28}
                    r="2.4"
                    fill="var(--accent-primary)"
                  />
                )),
              )}
            </g>
          )),
        )}
        <text x="64" y="102" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          SSAA 2×2 (48 éch. · ×4 coût)
        </text>
      </g>

      {/* Encart formule à droite */}
      <g transform="translate(548, 52)">
        <rect width="184" height="84" rx="9" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
        <text x="92" y="22" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
          Moyenne par pixel
        </text>
        <text x="92" y="42" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          k/4 couverts ⇒ α = k/4
        </text>
        <text x="92" y="61" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10">
          Teintes intermédiaires
        </text>
        <text x="92" y="75" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">
          réduisent l&apos;effet d&apos;escalier
        </text>
      </g>

      <line x1="26" y1="164" x2="734" y2="164" stroke="var(--border-subtle)" strokeDasharray="4 4" />

      {/* Partie basse : Diapo 8 (Grille 6x6 Avant / Après) */}
      <text x="26" y="186" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
        EFFET SUR LA RASTÉRISATION DU SEGMENT (DIAPOS 5 &amp; 8 — GRILLE 6×6)
      </text>

      {/* Sans AA (gauche) */}
      <g transform="translate(116, 198)">
        {[0, 1, 2, 3, 4, 5].map((r) =>
          [0, 1, 2, 3, 4, 5].map((c) => {
            const hit = segmentPixels.find((p) => p.c === c && p.r === 5 - r);
            return (
              <rect
                key={`no-${r}-${c}`}
                x={c * 21}
                y={r * 21}
                width="21"
                height="21"
                fill={hit ? 'var(--status-success)' : 'var(--surface-canvas)'}
                fillOpacity={hit ? 0.52 : 1}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
            );
          }),
        )}
        {/* Segment vectoriel exact */}
        <line x1="8" y1="118" x2="119" y2="30" stroke="var(--text-primary)" strokeWidth="2.2" />
        <circle cx="8" cy="118" r="3" fill="var(--text-primary)" />
        <circle cx="119" cy="30" r="3" fill="var(--text-primary)" />
        <text x="63" y="143" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Sans AA : binaire (aliasing)
        </text>
      </g>

      {/* Flèche Avant -> Après */}
      <line x1="286" y1="262" x2="410" y2="262" stroke="var(--accent-primary)" strokeWidth="2.6" markerEnd={`url(#${arrSs})`} />
      <text x="348" y="250" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600">
        Sur-échantillonnage
      </text>
      <text x="348" y="280" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">
        Niveaux d&apos;intensité
      </text>

      {/* Avec AA (droite) */}
      <g transform="translate(454, 198)">
        {[0, 1, 2, 3, 4, 5].map((r) =>
          [0, 1, 2, 3, 4, 5].map((c) => {
            const hit = segmentPixels.find((p) => p.c === c && p.r === 5 - r);
            const opacity = !hit ? 1 : hit.level === 'high' ? 0.88 : 0.28;
            return (
              <rect
                key={`aa-${r}-${c}`}
                x={c * 21}
                y={r * 21}
                width="21"
                height="21"
                fill={hit ? 'var(--status-success)' : 'var(--surface-canvas)'}
                fillOpacity={opacity}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
            );
          }),
        )}
        <line x1="8" y1="118" x2="119" y2="30" stroke="var(--text-primary)" strokeWidth="2.2" />
        <circle cx="8" cy="118" r="3" fill="var(--text-primary)" />
        <circle cx="119" cy="30" r="3" fill="var(--text-primary)" />
        <text x="63" y="143" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Avec SSAA : bords lissés
        </text>
      </g>
    </svg>
  );
}
