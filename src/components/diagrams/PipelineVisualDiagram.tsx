import { useId } from 'react';

export type PipelineVisualDiagramId =
  | 'ch2-viewing-pipeline'
  | 'ch2-camera-frame'
  | 'ch2-projections-compare';

export interface PipelineVisualDiagramProps {
  diagramId: PipelineVisualDiagramId;
}

const SVG_BASE_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '46rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function PipelineVisualDiagram({ diagramId }: PipelineVisualDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch2-viewing-pipeline') {
    const arrowId = `arr-vp-${uid}`;
    const blocks = [
      {
        x: 34,
        title: 'Modélisation',
        sub: 'Repère objet → Monde',
        mat: 'M',
        eq: 'A₁ = M · A₀',
        coordOut: 'Monde réel',
        color: 'var(--ch-1)',
        tint: 'var(--tint-accent)',
      },
      {
        x: 214,
        title: 'Visualisation',
        sub: 'Repère caméra (u,v,n)',
        mat: 'V',
        eq: 'A₂ = V · A₁',
        coordOut: 'Visualisation',
        color: 'var(--ch-2)',
        tint: 'var(--tint-secondary)',
      },
      {
        x: 394,
        title: 'Projection',
        sub: 'Parallèle / Perspective',
        mat: 'P',
        eq: 'A₃ = P · A₂',
        coordOut: 'Projection / NDC',
        color: 'var(--ch-3)',
        tint: 'var(--tint-info)',
      },
      {
        x: 574,
        title: 'Poste de travail',
        sub: 'Clipping + Viewport',
        mat: 'W→V',
        eq: 'T · S (Écran)',
        coordOut: 'Affichage 2D',
        color: 'var(--status-success)',
        tint: 'var(--tint-success)',
      },
    ];

    return (
      <svg
        role="img"
        viewBox="0 0 760 284"
        style={SVG_BASE_STYLE}
        aria-label="Pipeline de visualisation 3D en 4 blocs et formulation matricielle A3 = P V M A0"
      >
        <title>
          Pipeline de visualisation 3D (Diapos 3–4) : Modélisation (M), Visualisation (V),
          Projection (P) et Poste de travail (Viewport)
        </title>
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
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

        {/* Entrée A0 */}
        <text
          x="104"
          y="34"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="11"
        >
          Entrée : A₀ = [x, y, z, 1]ᵀ (repère local)
        </text>
        <line
          x1="104"
          y1="40"
          x2="104"
          y2="60"
          stroke="var(--text-secondary)"
          strokeWidth="1.8"
          markerEnd={`url(#${arrowId})`}
        />

        {blocks.map((b, i) => (
          <g key={b.title}>
            <rect
              x={b.x}
              y="66"
              width="148"
              height="94"
              rx="10"
              fill={b.tint}
              stroke={b.color}
              strokeWidth="2"
            />
            <rect
              x={b.x + 104}
              y="74"
              width="36"
              height="20"
              rx="6"
              fill="var(--surface-elevated)"
              stroke={b.color}
              strokeWidth="1.2"
            />
            <text
              x={b.x + 122}
              y="88"
              textAnchor="middle"
              fill={b.color}
              fontFamily="var(--font-mono)"
              fontSize="11"
              fontWeight="700"
            >
              {b.mat}
            </text>
            <text
              x={b.x + 12}
              y="90"
              fill="var(--text-primary)"
              fontFamily="var(--font-sans)"
              fontSize="12.5"
              fontWeight="700"
            >
              {i + 1}. {b.title}
            </text>
            <text
              x={b.x + 12}
              y="112"
              fill="var(--text-secondary)"
              fontFamily="var(--font-sans)"
              fontSize="10.8"
            >
              {b.sub}
            </text>
            <rect
              x={b.x + 10}
              y="126"
              width="128"
              height="24"
              rx="6"
              fill="var(--surface-elevated)"
              stroke="var(--border-subtle)"
            />
            <text
              x={b.x + 74}
              y="142"
              textAnchor="middle"
              fill={b.color}
              fontFamily="var(--font-mono)"
              fontSize="11.5"
              fontWeight="700"
            >
              {b.eq}
            </text>

            {/* Flèche vers bloc suivant */}
            {i < blocks.length - 1 && (
              <g>
                <line
                  x1={b.x + 148}
                  y1="113"
                  x2={b.x + 176}
                  y2="113"
                  stroke="var(--text-secondary)"
                  strokeWidth="2.2"
                  markerEnd={`url(#${arrowId})`}
                />
                <text
                  x={b.x + 164}
                  y="176"
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontFamily="var(--font-sans)"
                  fontSize="10"
                  fontWeight="600"
                >
                  Coord.
                </text>
                <text
                  x={b.x + 164}
                  y="189"
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontFamily="var(--font-mono)"
                  fontSize="9.5"
                >
                  {b.coordOut}
                </text>
              </g>
            )}
          </g>
        ))}

        {/* Sortie finale */}
        <text
          x="648"
          y="184"
          textAnchor="middle"
          fill="var(--status-success)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="700"
        >
          → Pixels écran (xₛ, yₛ)
        </text>

        {/* Bandeau MVP */}
        <rect
          x="34"
          y="206"
          width="688"
          height="52"
          rx="10"
          fill="var(--surface-inset)"
          stroke="var(--border-subtle)"
        />
        <text
          x="218"
          y="237"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontFamily="var(--font-mono)"
          fontSize="16"
          fontWeight="700"
        >
          A₃ = P · V · M · A₀
        </text>
        <line x1="364" y1="216" x2="364" y2="248" stroke="var(--border-subtle)" />
        <text
          x="384"
          y="229"
          fill="var(--text-primary)"
          fontFamily="var(--font-sans)"
          fontSize="11.5"
          fontWeight="600"
        >
          Ordre de lecture (vecteur colonne) : droite → gauche
        </text>
        <text
          x="384"
          y="246"
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
        >
          1° Modélisation M  →  2° Visualisation V  →  3° Projection P
        </text>
      </svg>
    );
  }

  if (diagramId === 'ch2-camera-frame') {
    const arrWorld = `arr-cam-w-${uid}`;
    const arrCam = `arr-cam-c-${uid}`;
    const arrStep = `arr-cam-s-${uid}`;

    return (
      <svg
        role="img"
        viewBox="0 0 760 326"
        style={SVG_BASE_STYLE}
        aria-label="Construction du repère caméra (u, v, n) et changement de repère V = R fois T"
      >
        <title>
          Repère de visualisation caméra (u, v, n) et alignement avec le repère monde par
          translation T(-P0) puis rotation R (Diapos 23–29)
        </title>
        <defs>
          <marker id={arrWorld} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
          </marker>
          <marker id={arrCam} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--status-danger)" />
          </marker>
          <marker id={arrStep} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        <rect
          x="8"
          y="8"
          width="744"
          height="310"
          rx="14"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />

        {/* Étape 1 : Monde + Caméra P0(u,v,n) + Vup */}
        <g transform="translate(22, 22)">
          <rect width="232" height="218" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
          <text x="12" y="22" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="700">
            1. Repère caméra en P₀(x₀,y₀,z₀)
          </text>

          {/* Repère monde (X, Y, Z) */}
          <g transform="translate(56, 160)" stroke="var(--text-secondary)" strokeWidth="1.8">
            <line x1="0" y1="0" x2="72" y2="0" markerEnd={`url(#${arrWorld})`} />
            <line x1="0" y1="0" x2="0" y2="-70" markerEnd={`url(#${arrWorld})`} />
            <line x1="0" y1="0" x2="-34" y2="30" markerEnd={`url(#${arrWorld})`} />
            <text x="76" y="4" fill="var(--text-secondary)" stroke="none" fontFamily="var(--font-mono)" fontSize="11">x</text>
            <text x="-4" y="-76" fill="var(--text-secondary)" stroke="none" fontFamily="var(--font-mono)" fontSize="11">y</text>
            <text x="-44" y="38" fill="var(--text-secondary)" stroke="none" fontFamily="var(--font-mono)" fontSize="11">z</text>
            <circle cx="0" cy="0" r="3" fill="var(--text-primary)" stroke="none" />
          </g>

          {/* Point visé P */}
          <circle cx="96" cy="132" r="4" fill="var(--accent-secondary)" />
          <text x="80" y="126" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">P</text>

          {/* Flèche N = P0 - P */}
          <line
            x1="99"
            y1="129"
            x2="152"
            y2="98"
            stroke="var(--accent-secondary)"
            strokeWidth="2"
            strokeDasharray="4 3"
          />

          {/* Repère caméra (u, v, n) en P0 */}
          <g transform="translate(156, 96)">
            {/* V_up projeté sur v */}
            <line x1="0" y1="0" x2="18" y2="-52" stroke="var(--status-warning)" strokeWidth="1.8" strokeDasharray="3 2" />
            <text x="22" y="-50" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
              V_up
            </text>
            <line x1="18" y1="-52" x2="-15" y2="-44" stroke="var(--text-muted)" strokeWidth="1.2" strokeDasharray="2 2" />

            {/* Axes u, v, n */}
            <line x1="0" y1="0" x2="48" y2="-28" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="-22" y2="-48" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="36" y2="32" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />

            <text x="52" y="-26" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">n (Z&apos;)</text>
            <text x="-38" y="-52" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">v (Y&apos;)</text>
            <text x="38" y="42" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">u (X&apos;)</text>
            <circle cx="0" cy="0" r="4" fill="var(--status-danger)" />
            <text x="-16" y="16" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">P₀</text>
          </g>

          <text x="116" y="206" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">
            n = N/‖N‖ · u = (V_up×n)/‖·‖ · v = n×u
          </text>
        </g>

        {/* Flèche 1 -> 2 */}
        <line x1="258" y1="130" x2="282" y2="130" stroke="var(--accent-primary)" strokeWidth="2.4" markerEnd={`url(#${arrStep})`} />
        <text x="270" y="118" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          T(−P₀)
        </text>

        {/* Étape 2 : Origines confondues après T(-P0) */}
        <g transform="translate(288, 22)">
          <rect width="196" height="218" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
          <text x="12" y="22" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="700">
            2. Translation T(−x₀,−y₀,−z₀)
          </text>

          <g transform="translate(94, 138)">
            {/* Monde */}
            <line x1="0" y1="0" x2="72" y2="0" stroke="var(--text-secondary)" strokeWidth="1.8" markerEnd={`url(#${arrWorld})`} />
            <line x1="0" y1="0" x2="0" y2="-74" stroke="var(--text-secondary)" strokeWidth="1.8" markerEnd={`url(#${arrWorld})`} />
            <line x1="0" y1="0" x2="-42" y2="36" stroke="var(--text-secondary)" strokeWidth="1.8" markerEnd={`url(#${arrWorld})`} />
            <text x="76" y="4" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">x</text>
            <text x="-4" y="-80" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">y</text>
            <text x="-52" y="44" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">z</text>

            {/* Caméra à l'origine mais incliné */}
            <line x1="0" y1="0" x2="54" y2="-32" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="-24" y2="-56" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="40" y2="36" stroke="var(--status-danger)" strokeWidth="2.2" markerEnd={`url(#${arrCam})`} />
            <text x="58" y="-30" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">n</text>
            <text x="-34" y="-58" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">v</text>
            <text x="44" y="42" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">u</text>

            <circle cx="0" cy="0" r="4.5" fill="var(--accent-primary)" />
          </g>

          <text x="98" y="206" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.5">
            Origines superposées en O(0,0,0)
          </text>
        </g>

        {/* Flèche 2 -> 3 */}
        <line x1="488" y1="130" x2="512" y2="130" stroke="var(--accent-primary)" strokeWidth="2.4" markerEnd={`url(#${arrStep})`} />
        <text x="500" y="118" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          R
        </text>

        {/* Étape 3 : Axes alignés après Rotation R */}
        <g transform="translate(518, 22)">
          <rect width="220" height="218" rx="10" fill="var(--surface-canvas)" stroke="var(--accent-secondary)" strokeWidth="1.6" />
          <text x="12" y="22" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="700">
            3. Rotation R (Alignement)
          </text>

          <g transform="translate(96, 138)">
            <line x1="0" y1="0" x2="82" y2="0" stroke="var(--status-danger)" strokeWidth="2.4" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="0" y2="-76" stroke="var(--status-danger)" strokeWidth="2.4" markerEnd={`url(#${arrCam})`} />
            <line x1="0" y1="0" x2="-46" y2="40" stroke="var(--status-danger)" strokeWidth="2.4" markerEnd={`url(#${arrCam})`} />

            <text x="86" y="4" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">u ≡ x</text>
            <text x="-18" y="-82" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">v ≡ y</text>
            <text x="-68" y="52" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">n ≡ z</text>
            <circle cx="0" cy="0" r="4.5" fill="var(--status-success)" />
          </g>

          <text x="110" y="206" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
            Axes (u,v,n) alignés sur (x,y,z)
          </text>
        </g>

        {/* Bandeau inférieur : Matrice V = R · T */}
        <rect x="22" y="252" width="716" height="52" rx="10" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
        <text x="380" y="274" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
          V = R · T(−P₀)  →  Lignes de R = vecteurs unitaires u, v, n (car R⁻¹ = Rᵀ)
        </text>
        <text x="380" y="294" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">
          L1: [ uₓ  uᵧ  u_z  −(u·P₀) ]   ·   L2: [ vₓ  vᵧ  v_z  −(v·P₀) ]   ·   L3: [ nₓ  nᵧ  n_z  −(n·P₀) ]
        </text>
      </svg>
    );
  }

  // ch2-projections-compare (Diapos 31–44)
  const arrProj = `arr-proj-${uid}`;
  return (
    <svg
      role="img"
      viewBox="0 0 760 318"
      style={SVG_BASE_STYLE}
      aria-label="Comparaison des projections 3D : Parallèle orthogonale, Parallèle oblique (Cavalière et Cabinet) et Perspective (Frustum)"
    >
      <title>
        Comparaison des 3 types de projections (Diapos 31–44) : Orthogonale, Oblique et Perspective
      </title>
      <defs>
        <marker id={arrProj} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
        </marker>
      </defs>

      <rect
        x="8"
        y="8"
        width="744"
        height="302"
        rx="14"
        fill="var(--surface-elevated)"
        stroke="var(--border-subtle)"
      />

      {/* Colonne 1 : Parallèle orthogonale */}
      <g transform="translate(22, 22)">
        <rect width="228" height="274" rx="10" fill="var(--surface-canvas)" stroke="var(--ch-1)" strokeWidth="1.8" />
        <rect width="228" height="30" rx="10" fill="var(--tint-accent)" />
        <text x="114" y="20" textAnchor="middle" fill="var(--ch-1)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
          1. Parallèle Orthogonale
        </text>

        {/* Plan de visualisation */}
        <line x1="28" y1="156" x2="200" y2="156" stroke="var(--text-primary)" strokeWidth="2.5" />
        <text x="196" y="170" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
          Plan z = 0
        </text>

        {/* Volume parallélépipède droit (near / far) */}
        <rect
          x="52"
          y="64"
          width="124"
          height="92"
          fill="var(--tint-accent)"
          fillOpacity="0.55"
          stroke="var(--ch-1)"
          strokeWidth="1.6"
        />
        <line x1="52" y1="64" x2="176" y2="64" stroke="var(--status-danger)" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="52" y1="130" x2="176" y2="130" stroke="var(--status-success)" strokeWidth="1.6" strokeDasharray="4 3" />
        <text x="180" y="68" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="9">far</text>
        <text x="180" y="134" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="9">near</text>

        {/* Rayons parallèles orthogonaux + symbole angle droit */}
        {[78, 114, 150].map((x) => (
          <line key={x} x1={x} y1="74" x2={x} y2="152" stroke="var(--accent-primary)" strokeWidth="1.6" markerEnd={`url(#${arrProj})`} />
        ))}
        <polyline points="114,146 124,146 124,156" fill="none" stroke="var(--text-primary)" strokeWidth="1.2" />
        <text x="128" y="150" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="9.5">90°</text>

        {/* Segment projeté */}
        <line x1="78" y1="98" x2="150" y2="98" stroke="var(--status-warning)" strokeWidth="3" />
        <line x1="78" y1="156" x2="150" y2="156" stroke="var(--status-warning)" strokeWidth="3" />

        {/* Résumé */}
        <rect x="12" y="184" width="204" height="78" rx="8" fill="var(--surface-inset)" />
        <text x="114" y="203" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          x_p = x ,   y_p = y
        </text>
        <text x="114" y="222" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Volume : parallélépipède droit
        </text>
        <text x="114" y="238" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Préserve longueurs &amp; parallèles
        </text>
        <text x="114" y="254" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
          Redressement : aucun
        </text>
      </g>

      {/* Colonne 2 : Parallèle oblique */}
      <g transform="translate(266, 22)">
        <rect width="228" height="274" rx="10" fill="var(--surface-canvas)" stroke="var(--ch-2)" strokeWidth="1.8" />
        <rect width="228" height="30" rx="10" fill="var(--tint-secondary)" />
        <text x="114" y="20" textAnchor="middle" fill="var(--ch-2)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
          2. Parallèle Oblique
        </text>

        {/* Plan de visualisation */}
        <line x1="24" y1="156" x2="204" y2="156" stroke="var(--text-primary)" strokeWidth="2.5" />
        <text x="200" y="170" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
          Plan z = 0
        </text>

        {/* Volume oblique (parallélogramme) */}
        <polygon
          points="78,64 192,64 148,156 34,156"
          fill="var(--tint-secondary)"
          fillOpacity="0.6"
          stroke="var(--ch-2)"
          strokeWidth="1.6"
        />
        <line x1="78" y1="64" x2="192" y2="64" stroke="var(--status-danger)" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1="47" y1="130" x2="161" y2="130" stroke="var(--status-success)" strokeWidth="1.6" strokeDasharray="4 3" />

        {/* Rayons parallèles inclinés */}
        {[98, 134, 170].map((x) => (
          <line key={x} x1={x} y1="72" x2={x - 38} y2="152" stroke="var(--accent-primary)" strokeWidth="1.6" markerEnd={`url(#${arrProj})`} />
        ))}
        {/* Angle alpha */}
        <path d="M 110 156 A 14 14 0 0 0 103 144" fill="none" stroke="var(--status-warning)" strokeWidth="1.8" />
        <text x="116" y="148" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">α</text>

        {/* Résumé */}
        <rect x="12" y="184" width="204" height="78" rx="8" fill="var(--surface-inset)" />
        <text x="114" y="202" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          x_p = x + z·L₁·cosθ (L₁=cot α)
        </text>
        <text x="114" y="220" textAnchor="middle" fill="var(--ch-2)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
          Cavalière : L₁=1 · Cabinet : L₁=0.5
        </text>
        <text x="114" y="237" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Volume : parallélépipède incliné
        </text>
        <text x="114" y="253" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
          Redressement : Glissement (Shear)
        </text>
      </g>

      {/* Colonne 3 : Perspective */}
      <g transform="translate(510, 22)">
        <rect width="228" height="274" rx="10" fill="var(--surface-canvas)" stroke="var(--ch-3)" strokeWidth="1.8" />
        <rect width="228" height="30" rx="10" fill="var(--tint-info)" />
        <text x="114" y="20" textAnchor="middle" fill="var(--ch-3)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
          3. Perspective (Frustum)
        </text>

        {/* Pyramide tronquée convergeant vers PRP en bas */}
        <polygon
          points="42,58 186,58 148,132 80,132"
          fill="var(--tint-info)"
          fillOpacity="0.55"
          stroke="var(--ch-3)"
          strokeWidth="1.8"
        />
        {/* Rayons convergents vers PRP (114, 174) */}
        <line x1="42" y1="58" x2="114" y2="174" stroke="var(--accent-primary)" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="186" y1="58" x2="114" y2="174" stroke="var(--accent-primary)" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="114" y1="58" x2="114" y2="170" stroke="var(--text-muted)" strokeWidth="1.2" strokeDasharray="3 3" />

        {/* Plans far, near, view plane */}
        <line x1="42" y1="58" x2="186" y2="58" stroke="var(--status-danger)" strokeWidth="2" />
        <line x1="80" y1="132" x2="148" y2="132" stroke="var(--status-success)" strokeWidth="2" />
        <text x="190" y="62" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="9">far</text>
        <text x="154" y="136" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="9">near/zₚ</text>

        {/* PRP */}
        <circle cx="114" cy="174" r="4.5" fill="var(--status-danger)" />
        <text x="124" y="177" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          PRP (z_prp)
        </text>

        {/* Résumé */}
        <rect x="12" y="184" width="204" height="78" rx="8" fill="var(--surface-inset)" />
        <text x="114" y="203" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          x_p = x·(z_prp−z_p)/(z_prp−z)
        </text>
        <text x="114" y="221" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Raccourcissement ∝ 1/z · Point de fuite
        </text>
        <text x="114" y="237" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Volume : pyramide tronquée
        </text>
        <text x="114" y="253" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
          M_proj = M_scale · M_trans · M_shear
        </text>
      </g>
    </svg>
  );
}
