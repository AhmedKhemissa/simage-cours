import { useId } from 'react';

export type Scene3DDiagramId =
  | 'ch1-disciplines-cycle'
  | 'ch1-scene-to-image'
  | 'ch1-pipeline-steps';

export interface Scene3DDiagramProps {
  diagramId: Scene3DDiagramId;
}

const SVG_BASE_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '46rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function Scene3DDiagram({ diagramId }: Scene3DDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch1-disciplines-cycle') {
    const arrowPrimary = `arr-p-${uid}`;
    const arrowSecondary = `arr-s-${uid}`;
    const arrowWarn = `arr-w-${uid}`;

    return (
      <svg
        role="img"
        viewBox="0 0 720 310"
        style={SVG_BASE_STYLE}
        aria-label="Cycle des trois disciplines de l'imagerie informatique : Synthèse, Analyse et Traitement d'images"
      >
        <title>
          Cycle entrées/sorties : Synthèse d&apos;images (Modèle vers Image), Analyse d&apos;images
          (Image vers Modèle) et Traitement d&apos;images (Image vers Image)
        </title>
        <defs>
          <marker
            id={arrowPrimary}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
          <marker
            id={arrowSecondary}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-secondary)" />
          </marker>
          <marker
            id={arrowWarn}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--status-warning)" />
          </marker>
        </defs>

        {/* Cadre subtil */}
        <rect
          x="8"
          y="8"
          width="704"
          height="294"
          rx="14"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />

        {/* Noeud Gauche : Modèle / Description */}
        <g transform="translate(36, 94)">
          <rect
            width="190"
            height="112"
            rx="12"
            fill="var(--tint-accent)"
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          {/* Mini cube fil de fer */}
          <g transform="translate(18, 22)" stroke="var(--accent-primary)" fill="none" strokeWidth="1.5">
            <polygon points="14,6 38,6 38,30 14,30" strokeDasharray="3 2" opacity="0.55" />
            <polygon points="4,16 28,16 28,40 4,40" />
            <line x1="4" y1="16" x2="14" y2="6" />
            <line x1="28" y1="16" x2="38" y2="6" />
            <line x1="28" y1="40" x2="38" y2="30" />
            <line x1="4" y1="40" x2="14" y2="30" strokeDasharray="3 2" opacity="0.55" />
          </g>
          <text
            x="72"
            y="42"
            fill="var(--text-primary)"
            fontFamily="var(--font-sans)"
            fontSize="14"
            fontWeight="700"
          >
            Modèle 3D
          </text>
          <text
            x="72"
            y="60"
            fill="var(--text-secondary)"
            fontFamily="var(--font-sans)"
            fontSize="12"
          >
            &amp; Description
          </text>
          <text
            x="95"
            y="92"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="11"
          >
            Géométrie · Matériaux · Scène
          </text>
        </g>

        {/* Noeud Droit : Image Numérique */}
        <g transform="translate(376, 94)">
          <rect
            width="190"
            height="112"
            rx="12"
            fill="var(--tint-secondary)"
            stroke="var(--accent-secondary)"
            strokeWidth="2"
          />
          {/* Mini matrice de pixels */}
          <g transform="translate(16, 22)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const shades = [
                  'var(--surface-inset)',
                  'var(--tint-accent-strong)',
                  'var(--accent-secondary)',
                  'var(--accent-primary)',
                ];
                const idx = (r + c) % 4;
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * 10}
                    y={r * 10}
                    width="9"
                    height="9"
                    rx="1.5"
                    fill={shades[idx]}
                    opacity={idx === 0 ? 0.9 : 0.78}
                  />
                );
              }),
            )}
          </g>
          <text
            x="68"
            y="42"
            fill="var(--text-primary)"
            fontFamily="var(--font-sans)"
            fontSize="14"
            fontWeight="700"
          >
            Image 2D
          </text>
          <text
            x="68"
            y="60"
            fill="var(--text-secondary)"
            fontFamily="var(--font-sans)"
            fontSize="12"
          >
            Numérique
          </text>
          <text
            x="95"
            y="92"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="11"
          >
            Matrice discrète de pixels
          </text>
        </g>

        {/* Flèche supérieure : Synthèse d'images (Modèle -> Image) */}
        <path
          d="M 226 114 C 270 52, 332 52, 372 114"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.8"
          markerEnd={`url(#${arrowPrimary})`}
        />
        <rect
          x="225"
          y="22"
          width="152"
          height="42"
          rx="8"
          fill="var(--surface-subtle)"
          stroke="var(--accent-primary)"
          strokeWidth="1.2"
        />
        <text
          x="301"
          y="40"
          textAnchor="middle"
          fill="var(--accent-primary)"
          fontFamily="var(--font-sans)"
          fontSize="12.5"
          fontWeight="700"
        >
          Synthèse d&apos;images
        </text>
        <text
          x="301"
          y="55"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
        >
          Modèle → Image
        </text>

        {/* Flèche inférieure : Analyse d'images (Image -> Modèle) */}
        <path
          d="M 376 186 C 332 248, 270 248, 230 186"
          fill="none"
          stroke="var(--accent-secondary)"
          strokeWidth="2.8"
          markerEnd={`url(#${arrowSecondary})`}
        />
        <rect
          x="220"
          y="234"
          width="162"
          height="44"
          rx="8"
          fill="var(--surface-subtle)"
          stroke="var(--accent-secondary)"
          strokeWidth="1.2"
        />
        <text
          x="301"
          y="252"
          textAnchor="middle"
          fill="var(--accent-secondary)"
          fontFamily="var(--font-sans)"
          fontSize="12.5"
          fontWeight="700"
        >
          Analyse d&apos;images
        </text>
        <text
          x="301"
          y="268"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
        >
          Vision · Recon. de formes
        </text>

        {/* Boucle droite : Traitement d'image (Image -> Image) */}
        <path
          d="M 566 122 C 646 86, 646 214, 570 178"
          fill="none"
          stroke="var(--status-warning)"
          strokeWidth="2.8"
          markerEnd={`url(#${arrowWarn})`}
        />
        <rect
          x="588"
          y="124"
          width="112"
          height="52"
          rx="8"
          fill="var(--tint-warning)"
          stroke="var(--status-warning)"
          strokeWidth="1.2"
        />
        <text
          x="644"
          y="144"
          textAnchor="middle"
          fill="var(--status-warning)"
          fontFamily="var(--font-sans)"
          fontSize="12"
          fontWeight="700"
        >
          Traitement
        </text>
        <text
          x="644"
          y="159"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10"
        >
          Image → Image
        </text>
        <text
          x="644"
          y="171"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontFamily="var(--font-sans)"
          fontSize="9.5"
        >
          Filtrage · Contraste
        </text>

        {/* Badge d'inclusion en bas à gauche */}
        <rect
          x="24"
          y="262"
          width="178"
          height="26"
          rx="13"
          fill="var(--surface-inset)"
          stroke="var(--border-subtle)"
        />
        <text
          x="113"
          y="279"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="600"
        >
          Image de synthèse ⊂ Numérique
        </text>
      </svg>
    );
  }

  if (diagramId === 'ch1-scene-to-image') {
    const arrowMain = `arr-scene-${uid}`;
    const bulbGlow = `glow-bulb-${uid}`;

    return (
      <svg
        role="img"
        viewBox="0 0 740 300"
        style={SVG_BASE_STYLE}
        aria-label="Schéma d'une scène 3D (Caméra avec View Plane, Lumière et Modèle 3D) projetée en Image 2D ombrée"
      >
        <title>
          Paradigme de la scène 3D (Diapo 5) : Camera et View Plane, source Light et 3D Model
          transformés en 2D Image ombrée
        </title>
        <defs>
          <marker
            id={arrowMain}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
          <radialGradient id={bulbGlow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--status-warning)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--status-warning)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="724"
          height="284"
          rx="14"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />

        {/* Zone gauche : Scène 3D */}
        <rect
          x="22"
          y="22"
          width="416"
          height="256"
          rx="10"
          fill="var(--surface-canvas)"
          stroke="var(--border-subtle)"
          strokeDasharray="5 4"
        />
        <text
          x="36"
          y="44"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="11"
          fontWeight="700"
        >
          SCÈNE 3D VIRTUELLE
        </text>

        {/* Source de lumière (Light) */}
        <g transform="translate(275, 42)">
          <circle cx="0" cy="24" r="34" fill={`url(#${bulbGlow})`} />
          <line x1="0" y1="-16" x2="0" y2="6" stroke="var(--text-muted)" strokeWidth="1.6" />
          <rect x="-5" y="6" width="10" height="7" rx="2" fill="var(--text-muted)" />
          <circle
            cx="0"
            cy="24"
            r="12"
            fill="var(--tint-warning)"
            stroke="var(--status-warning)"
            strokeWidth="2"
          />
          {/* Rayons */}
          {[
            [-20, 24, -15, 24],
            [15, 24, 20, 24],
            [-14, 37, -10, 33],
            [10, 33, 14, 37],
            [0, 40, 0, 47],
          ].map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--status-warning)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}
          <text
            x="24"
            y="20"
            fill="var(--status-warning)"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="700"
          >
            Light
          </text>
          <text
            x="24"
            y="34"
            fill="var(--text-muted)"
            fontFamily="var(--font-sans)"
            fontSize="10.5"
          >
            (Source lumineuse)
          </text>
        </g>

        {/* Rayons lumineux vers le cube */}
        <line
          x1="286"
          y1="92"
          x2="324"
          y2="136"
          stroke="var(--status-warning)"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          opacity="0.7"
        />
        <line
          x1="274"
          y1="94"
          x2="294"
          y2="146"
          stroke="var(--status-warning)"
          strokeWidth="1.4"
          strokeDasharray="4 4"
          opacity="0.7"
        />

        {/* Caméra + Pyramide de vision + View Plane quadrillé */}
        <g>
          {/* Pyramide frustum */}
          <polygon
            points="66,184 152,126 196,154 152,232"
            fill="var(--tint-accent)"
            opacity="0.45"
          />
          {/* Rayons de visée jusqu'au cube */}
          <line
            x1="66"
            y1="184"
            x2="314"
            y2="146"
            stroke="var(--accent-primary)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.65"
          />
          <line
            x1="66"
            y1="184"
            x2="314"
            y2="226"
            stroke="var(--accent-primary)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            opacity="0.65"
          />
          {/* Arêtes de la pyramide caméra -> View Plane */}
          <line x1="66" y1="184" x2="148" y2="122" stroke="var(--accent-primary)" strokeWidth="2" />
          <line x1="66" y1="184" x2="196" y2="142" stroke="var(--accent-primary)" strokeWidth="2" />
          <line x1="66" y1="184" x2="148" y2="214" stroke="var(--accent-primary)" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="66" y1="184" x2="196" y2="234" stroke="var(--accent-primary)" strokeWidth="2" />

          {/* View Plane quadrillé (parallélogramme) */}
          <polygon
            points="148,122 196,142 196,234 148,214"
            fill="var(--surface-elevated)"
            fillOpacity="0.88"
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          {/* Grille 4x4 sur le View Plane */}
          {[1, 2, 3].map((i) => {
            const t = i / 4;
            const xTop = 148 + (196 - 148) * t;
            const yTop = 122 + (142 - 122) * t;
            const yBot = 214 + (234 - 214) * t;
            const yLeft = 122 + (214 - 122) * t;
            const yRight = 142 + (234 - 142) * t;
            return (
              <g key={i} stroke="var(--accent-primary)" strokeWidth="0.9" opacity="0.55">
                <line x1={xTop} y1={yTop} x2={xTop} y2={yBot} />
                <line x1="148" y1={yLeft} x2="196" y2={yRight} />
              </g>
            );
          })}

          {/* Point optique caméra */}
          <circle cx="66" cy="184" r="6" fill="var(--accent-primary)" />
          <text
            x="66"
            y="214"
            textAnchor="middle"
            fill="var(--accent-primary)"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="700"
          >
            Camera
          </text>
          <text
            x="172"
            y="108"
            textAnchor="middle"
            fill="var(--accent-primary)"
            fontFamily="var(--font-sans)"
            fontSize="12"
            fontWeight="700"
          >
            View Plane
          </text>
          <text
            x="172"
            y="254"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-sans)"
            fontSize="10.5"
          >
            Plan image quadrillé
          </text>
        </g>

        {/* Modèle 3D : Cube en fil de fer (Wireframe) */}
        <g transform="translate(278, 128)">
          {/* Arêtes arrière en pointillés */}
          <line x1="48" y1="0" x2="48" y2="66" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="48" y1="66" x2="0" y2="90" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="48" y1="66" x2="96" y2="90" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Contour visible fil de fer */}
          <polygon
            points="48,0 96,24 96,90 48,114 0,90 0,24"
            fill="none"
            stroke="var(--accent-secondary)"
            strokeWidth="2.2"
          />
          <line x1="0" y1="24" x2="48" y2="48" stroke="var(--accent-secondary)" strokeWidth="2.2" />
          <line x1="96" y1="24" x2="48" y2="48" stroke="var(--accent-secondary)" strokeWidth="2.2" />
          <line x1="48" y1="48" x2="48" y2="114" stroke="var(--accent-secondary)" strokeWidth="2.2" />
          {/* Sommets */}
          {[
            [48, 0],
            [96, 24],
            [96, 90],
            [48, 114],
            [0, 90],
            [0, 24],
            [48, 48],
            [48, 66],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 7 ? 2.8 : 3.5}
              fill={idx === 7 ? 'var(--text-muted)' : 'var(--accent-secondary)'}
            />
          ))}
          <text
            x="48"
            y="134"
            textAnchor="middle"
            fill="var(--accent-secondary)"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="700"
          >
            3D Model
          </text>
        </g>

        {/* Flèche centrale : Rendu / Projection */}
        <g>
          <line
            x1="452"
            y1="154"
            x2="516"
            y2="154"
            stroke="var(--accent-primary)"
            strokeWidth="3.5"
            markerEnd={`url(#${arrowMain})`}
          />
          <text
            x="486"
            y="138"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="var(--font-sans)"
            fontSize="12"
            fontWeight="700"
          >
            Rendu
          </text>
          <text
            x="486"
            y="174"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            Projection
          </text>
          <text
            x="486"
            y="187"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            + Ombrage
          </text>
        </g>

        {/* Zone droite : 2D Image */}
        <g transform="translate(534, 48)">
          <rect
            width="180"
            height="196"
            rx="10"
            fill="var(--surface-inset)"
            stroke="var(--border-strong)"
            strokeWidth="2"
          />
          <text
            x="90"
            y="24"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="700"
          >
            2D Image
          </text>

          {/* Cube projeté avec 3 niveaux d'ombrage cohérents avec la lumière du haut */}
          <g transform="translate(42, 46)">
            {/* Face supérieure : très éclairée */}
            <polygon
              points="48,0 96,24 48,48 0,24"
              fill="var(--surface-elevated)"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
            />
            {/* Face gauche : éclairage moyen */}
            <polygon
              points="0,24 48,48 48,114 0,90"
              fill="var(--border-subtle)"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
            />
            {/* Face droite : zone ombrée */}
            <polygon
              points="96,24 48,48 48,114 96,90"
              fill="var(--text-secondary)"
              stroke="var(--text-primary)"
              strokeWidth="1.5"
            />
          </g>

          <text
            x="90"
            y="183"
            textAnchor="middle"
            fill="var(--text-muted)"
            fontFamily="var(--font-mono)"
            fontSize="10"
          >
            Faces cachées éliminées
          </text>
        </g>
      </svg>
    );
  }

  // ch1-pipeline-steps (Diapos 11–12)
  const arrowId = `arr-steps-${uid}`;
  return (
    <svg
      role="img"
      viewBox="0 0 740 318"
      style={SVG_BASE_STYLE}
      aria-label="Les étapes de la synthèse d'images : vue macroscopique et décomposition en modélisation géométrique, radiométrique et algorithmes de rendu"
    >
      <title>
        Chaîne des étapes de la synthèse d&apos;images (Diapos 11–12) : Modélisation géométrique,
        Modélisation radiométrique et Algorithmes de rendu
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
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
        </marker>
      </defs>

      <rect
        x="8"
        y="8"
        width="724"
        height="302"
        rx="14"
        fill="var(--surface-elevated)"
        stroke="var(--border-subtle)"
      />

      {/* Ligne 1 : Vue macroscopique (Diapo 11) */}
      <text
        x="28"
        y="34"
        fill="var(--text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fontWeight="700"
      >
        VUE MACROSCOPIQUE (DIAPO 11) — [Processus] ⟹ (Données / Résultats)
      </text>

      {/* Bloc 1 : Processus Modélisation (angles droits) */}
      <rect
        x="28"
        y="48"
        width="138"
        height="48"
        fill="var(--tint-accent)"
        stroke="var(--accent-primary)"
        strokeWidth="2"
      />
      <text
        x="97"
        y="76"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontFamily="var(--font-sans)"
        fontSize="13"
        fontWeight="700"
      >
        Modélisation
      </text>

      <line
        x1="166"
        y1="72"
        x2="196"
        y2="72"
        stroke="var(--accent-primary)"
        strokeWidth="2.4"
        markerEnd={`url(#${arrowId})`}
      />

      {/* Bloc 2 : Données Modèles géométriques (coins arrondis) */}
      <rect
        x="202"
        y="48"
        width="162"
        height="48"
        rx="20"
        fill="var(--surface-subtle)"
        stroke="var(--border-strong)"
        strokeWidth="1.8"
      />
      <text
        x="283"
        y="69"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontFamily="var(--font-sans)"
        fontSize="12"
        fontWeight="600"
      >
        Modèles
      </text>
      <text
        x="283"
        y="85"
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontFamily="var(--font-sans)"
        fontSize="12"
      >
        géométriques
      </text>

      <line
        x1="364"
        y1="72"
        x2="394"
        y2="72"
        stroke="var(--accent-primary)"
        strokeWidth="2.4"
        markerEnd={`url(#${arrowId})`}
      />

      {/* Bloc 3 : Processus Rendu (angles droits) */}
      <rect
        x="400"
        y="48"
        width="118"
        height="48"
        fill="var(--tint-secondary)"
        stroke="var(--accent-secondary)"
        strokeWidth="2"
      />
      <text
        x="459"
        y="76"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontFamily="var(--font-sans)"
        fontSize="13"
        fontWeight="700"
      >
        Rendu
      </text>

      <line
        x1="518"
        y1="72"
        x2="548"
        y2="72"
        stroke="var(--accent-primary)"
        strokeWidth="2.4"
        markerEnd={`url(#${arrowId})`}
      />

      {/* Bloc 4 : Résultat Image 2D (coins arrondis) */}
      <rect
        x="554"
        y="48"
        width="158"
        height="48"
        rx="20"
        fill="var(--tint-success)"
        stroke="var(--status-success)"
        strokeWidth="1.8"
      />
      <text
        x="633"
        y="69"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontFamily="var(--font-sans)"
        fontSize="12"
        fontWeight="700"
      >
        Image 2D
      </text>
      <text
        x="633"
        y="85"
        textAnchor="middle"
        fill="var(--text-secondary)"
        fontFamily="var(--font-sans)"
        fontSize="11.5"
      >
        de la scène
      </text>

      {/* Séparateur */}
      <line
        x1="28"
        y1="116"
        x2="712"
        y2="116"
        stroke="var(--border-subtle)"
        strokeDasharray="4 4"
      />

      {/* Ligne 2 : Décomposition détaillée en 3 étapes (Diapo 12) */}
      <text
        x="28"
        y="138"
        fill="var(--text-muted)"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fontWeight="700"
      >
        DÉCOMPOSITION EN 3 VOLETS (DIAPOS 12–14)
      </text>

      {/* Carte 1 : Modélisation géométrique */}
      <g transform="translate(28, 152)">
        <rect
          width="206"
          height="138"
          rx="10"
          fill="var(--surface-canvas)"
          stroke="var(--ch-1)"
          strokeWidth="1.8"
        />
        <rect x="0" y="0" width="206" height="28" rx="10" fill="var(--tint-accent)" />
        <text
          x="12"
          y="18"
          fill="var(--ch-1)"
          fontFamily="var(--font-sans)"
          fontSize="12"
          fontWeight="700"
        >
          1. Modélisation géométrique
        </text>
        {/* Icône sphère wireframe */}
        <g transform="translate(150, 44)" stroke="var(--ch-1)" fill="none" strokeWidth="1.2">
          <circle cx="20" cy="20" r="18" />
          <ellipse cx="20" cy="20" rx="18" ry="7" />
          <ellipse cx="20" cy="20" rx="7" ry="18" />
          <line x1="20" y1="2" x2="20" y2="38" />
        </g>
        <text x="12" y="54" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Forme &amp; primitives
        </text>
        <text x="12" y="72" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Position des objets
        </text>
        <text x="12" y="90" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Placement caméra
        </text>
        <rect x="12" y="106" width="182" height="22" rx="6" fill="var(--surface-inset)" />
        <text
          x="103"
          y="121"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="600"
        >
          → Vue descriptive
        </text>
      </g>

      <line
        x1="234"
        y1="221"
        x2="260"
        y2="221"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        markerEnd={`url(#${arrowId})`}
      />

      {/* Carte 2 : Modélisation radiométrique */}
      <g transform="translate(267, 152)">
        <rect
          width="206"
          height="138"
          rx="10"
          fill="var(--surface-canvas)"
          stroke="var(--accent-secondary)"
          strokeWidth="1.8"
        />
        <rect x="0" y="0" width="206" height="28" rx="10" fill="var(--tint-secondary)" />
        <text
          x="12"
          y="18"
          fill="var(--accent-secondary)"
          fontFamily="var(--font-sans)"
          fontSize="12"
          fontWeight="700"
        >
          2. Modélisation radiométrique
        </text>
        {/* Icône sphère ombrée + reflet */}
        <g transform="translate(150, 44)">
          <circle cx="20" cy="20" r="18" fill="var(--accent-secondary)" opacity="0.85" />
          <circle cx="14" cy="13" r="5" fill="var(--surface-elevated)" opacity="0.85" />
        </g>
        <text x="12" y="54" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Matières &amp; couleurs
        </text>
        <text x="12" y="72" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Textures (ex. Terre)
        </text>
        <text x="12" y="90" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Sources de lumière
        </text>
        <rect x="12" y="106" width="182" height="22" rx="6" fill="var(--surface-inset)" />
        <text
          x="103"
          y="121"
          textAnchor="middle"
          fill="var(--text-secondary)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="600"
        >
          → Vue habillée &amp; colorée
        </text>
      </g>

      <line
        x1="473"
        y1="221"
        x2="499"
        y2="221"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        markerEnd={`url(#${arrowId})`}
      />

      {/* Carte 3 : Algorithmes de rendu */}
      <g transform="translate(506, 152)">
        <rect
          width="206"
          height="138"
          rx="10"
          fill="var(--surface-canvas)"
          stroke="var(--status-success)"
          strokeWidth="1.8"
        />
        <rect x="0" y="0" width="206" height="28" rx="10" fill="var(--tint-success)" />
        <text
          x="12"
          y="18"
          fill="var(--status-success)"
          fontFamily="var(--font-sans)"
          fontSize="12"
          fontWeight="700"
        >
          3. Algorithmes de rendu
        </text>
        {/* Icône pixels 2D */}
        <g transform="translate(152, 46)">
          <rect
            width="36"
            height="36"
            rx="4"
            fill="var(--surface-inset)"
            stroke="var(--status-success)"
            strokeWidth="1.4"
          />
          <circle cx="18" cy="18" r="11" fill="var(--accent-primary)" opacity="0.85" />
          <path d="M 11 16 Q 16 11 23 15 Q 20 22 14 23 Z" fill="var(--status-success)" />
        </g>
        <text x="12" y="54" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Projection &amp; visibilité
        </text>
        <text x="12" y="72" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Rasterisation / Ray tracing
        </text>
        <text x="12" y="90" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5">
          • Échantillonnage pixels
        </text>
        <rect x="12" y="106" width="182" height="22" rx="6" fill="var(--tint-success)" />
        <text
          x="103"
          y="121"
          textAnchor="middle"
          fill="var(--status-success)"
          fontFamily="var(--font-mono)"
          fontSize="10.5"
          fontWeight="700"
        >
          → Image 2D finale
        </text>
      </g>
    </svg>
  );
}
