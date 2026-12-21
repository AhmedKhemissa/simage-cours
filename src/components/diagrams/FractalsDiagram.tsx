import { useId, useMemo } from 'react';

export interface FractalsDiagramProps {
  diagramId: 'ch7-koch-construction' | 'ch7-mandelbrot-julia-map' | 'ch7-shape-grammar';
}

const SVG_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '47rem',
  blockSize: 'auto',
  display: 'block',
} as const;

type Pt = [number, number];

/** Génère les sommets exacts du flocon de Koch à l'itération k (pointe orientée vers l'extérieur). */
function buildKochSnowflake(cx: number, cy: number, radius: number, iterations: number): string {
  // Triangle équilatéral en sens horaire (en coordonnées écran y-bas) pour que les pics pointent à l'extérieur
  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  let pts: Pt[] = angles.map((a) => [cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);

  for (let iter = 0; iter < iterations; iter += 1) {
    const next: Pt[] = [];
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const p1: Pt = [a[0] + dx / 3, a[1] + dy / 3];
      const p3: Pt = [a[0] + (2 * dx) / 3, a[1] + (2 * dy) / 3];
      // Rotation de -60° (vers l'extérieur du contour horaire en repère écran y-bas)
      const cos60 = 0.5;
      const sin60 = Math.sqrt(3) / 2;
      const vx = p3[0] - p1[0];
      const vy = p3[1] - p1[1];
      const peak: Pt = [
        p1[0] + vx * cos60 + vy * sin60,
        p1[1] - vx * sin60 + vy * cos60,
      ];
      next.push(a, p1, peak, p3);
    }
    pts = next;
  }

  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

/** Construit la silhouette vectorielle exacte de la cardioïde principale de Mandelbrot. */
function buildMandelbrotCardioidPath(
  toSvgX: (re: number) => number,
  toSvgY: (im: number) => number,
): string {
  const steps = 96;
  const cmds: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 2;
    const re = 0.5 * Math.cos(t) - 0.25 * Math.cos(2 * t);
    const im = 0.5 * Math.sin(t) - 0.25 * Math.sin(2 * t);
    cmds.push(`${i === 0 ? 'M' : 'L'} ${toSvgX(re).toFixed(1)} ${toSvgY(im).toFixed(1)}`);
  }
  cmds.push('Z');
  return cmds.join(' ');
}

export function FractalsDiagram({ diagramId }: FractalsDiagramProps) {
  const uid = useId().replace(/:/g, '');

  const kochPolygons = useMemo(() => {
    if (diagramId !== 'ch7-koch-construction') return [];
    return [0, 1, 2, 3].map((k) => ({
      k,
      segments: 3 * 4 ** k,
      points: buildKochSnowflake(104 + k * 184, 246, 54, k),
    }));
  }, [diagramId]);

  const cardioidPath = useMemo(() => {
    if (diagramId !== 'ch7-mandelbrot-julia-map') return '';
    // Map Re in [-2.15, 0.85] -> x in [224, 536], Im in [-1.35, 1.35] -> y in [282, 54]
    const toX = (re: number) => 224 + ((re + 2.15) / 3.0) * 312;
    const toY = (im: number) => 168 - (im / 1.35) * 114;
    return buildMandelbrotCardioidPath(toX, toY);
  }, [diagramId]);

  if (diagramId === 'ch7-koch-construction') {
    const titleId = `${uid}-title`;
    const arrGen = `${uid}-arr-g`;

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 350"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Construction du flocon de Koch : initiateur triangulaire, générateur de 4 segments à l’échelle 1/3 et itérations 0 à 3
        </title>
        <defs>
          <marker id={arrGen} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        {/* Bandeau haut : Initiateur -> Générateur (Diapos 7 & 20) */}
        <rect x="10" y="10" width="740" height="142" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="26" y="33" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Initiateur &amp; Générateur du flocon de Koch (Diapos 7 &amp; 20)
        </text>

        {/* Carte Initiateur */}
        <rect x="26" y="45" width="194" height="94" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="123" y="63" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Initiateur (Triangle)
        </text>
        <polygon
          points="123,74 91,126 155,126"
          fill="var(--tint-accent)"
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
        />
        <circle cx="123" cy="74" r="3.5" fill="var(--text-primary)" />
        <circle cx="91" cy="126" r="3.5" fill="var(--text-primary)" />
        <circle cx="155" cy="126" r="3.5" fill="var(--text-primary)" />

        {/* Flèche de remplacement */}
        <line x1="230" y1="94" x2="278" y2="94" stroke="var(--accent-primary)" strokeWidth="2.6" markerEnd={`url(#${arrGen})`} />
        <text x="254" y="83" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">
          Règle F
        </text>

        {/* Carte Générateur (N = 4, S = 1/3) */}
        <rect x="290" y="45" width="248" height="94" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="414" y="63" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Générateur (N = 4 segments, S = 1/3)
        </text>
        {/* Segment initial en pointillés au centre */}
        <line x1="382" y1="112" x2="446" y2="112" stroke="var(--border-strong)" strokeWidth="1.3" strokeDasharray="4 3" />
        {/* 4 segments du générateur : [318..382], [382..414 peak y=68], [414..446], [446..510] */}
        <polyline
          points="318,112 382,112 414,72 446,112 510,112"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {[
          [318, 112],
          [382, 112],
          [414, 72],
          [446, 112],
          [510, 112],
        ].map(([x, y], idx) => (
          <circle key={idx} cx={x} cy={y} r="3.5" fill="var(--text-primary)" />
        ))}
        {/* Cote 1/3 sous le 1er segment */}
        <line x1="318" y1="125" x2="382" y2="125" stroke="var(--accent-secondary)" strokeWidth="1.5" />
        <line x1="318" y1="121" x2="318" y2="129" stroke="var(--accent-secondary)" strokeWidth="1.5" />
        <line x1="382" y1="121" x2="382" y2="129" stroke="var(--accent-secondary)" strokeWidth="1.5" />
        <text x="350" y="136" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          1/3
        </text>
        <text x="414" y="102" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.8">
          60°
        </text>

        {/* Encadré Dimension fractale */}
        <rect x="552" y="45" width="182" height="94" rx="9" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeOpacity="0.45" />
        <text x="643" y="65" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
          Dimension fractale
        </text>
        <text x="643" y="88" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
          D = ln(N) / ln(1/S)
        </text>
        <text x="643" y="109" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="800">
          ln(4) / ln(3) ≈ 1,2619
        </text>
        <text x="643" y="128" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="9.8">
          Périmètre → ∞ · Aire finie
        </text>

        {/* Bandeau bas : Itérations 0, 1, 2, 3 */}
        <rect x="10" y="164" width="740" height="176" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        {kochPolygons.map(({ k, segments, points }) => {
          const cx = 104 + k * 184;
          return (
            <g key={k}>
              <rect
                x={24 + k * 184}
                y="176"
                width="160"
                height="152"
                rx="9"
                fill="var(--surface-canvas)"
                stroke="var(--border-subtle)"
              />
              <polygon
                points={points}
                fill="var(--tint-accent)"
                stroke="var(--accent-primary)"
                strokeWidth={k >= 3 ? '1.15' : k === 2 ? '1.45' : '1.9'}
                strokeLinejoin="round"
              />
              <text
                x={cx}
                y="314"
                textAnchor="middle"
                fill="var(--text-primary)"
                fontFamily="var(--font-sans)"
                fontSize="11.5"
                fontWeight="700"
              >
                Itération {k}
              </text>
              <text
                x={cx}
                y="192"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontFamily="var(--font-mono)"
                fontSize="10"
              >
                {segments} seg. · s = 1/{3 ** k}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (diagramId === 'ch7-mandelbrot-julia-map') {
    const titleId = `${uid}-title`;
    const toX = (re: number) => 224 + ((re + 2.15) / 3.0) * 312;
    const toY = (im: number) => 168 - (im / 1.35) * 114;

    // Coordonnées SVG des 5 points c du cours (Diapos 25 & 27)
    const ptM = (re: number, im: number): [number, number] => [toX(re), toY(im)];
    const [x0, y0] = ptM(0, 0);
    const [xm13, ym13] = ptM(-1.3, 0);
    const [x03, y03] = ptM(0.3, 0.5);
    const [xi, yi] = ptM(0, 1.0);
    const [x04, y04] = ptM(0.4, 0);

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 355"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Carte de correspondance entre l’ensemble de Mandelbrot et les ensembles de Julia connexes, dendritiques et disjoints
        </title>

        {/* Cadre principal */}
        <rect x="10" y="10" width="740" height="335" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Correspondance Mandelbrot ↔ Ensembles de Julia (Diapos 25 &amp; 27)
        </text>
        <text x="26" y="50" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.8">
          F(z) = z² + c · Chaque point c du plan de Mandelbrot indexe un ensemble de Julia J_c
        </text>

        {/* Zone centrale : Plan complexe de Mandelbrot */}
        <rect x="218" y="60" width="324" height="226" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
        {/* Axes Re(c) et Im(c) */}
        <line x1="224" y1={toY(0)} x2="536" y2={toY(0)} stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1={toX(0)} y1="68" x2={toX(0)} y2="280" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="532" y={toY(0) - 5} textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">Re(c)</text>
        <text x={toX(0) + 5} y="76" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">Im(c)</text>

        {/* Ensemble de Mandelbrot (antenne + bulbes + disque période-2 + cardioïde exacte) */}
        {/* Antenne réelle jusqu'à c = -2 */}
        <line x1={toX(-2.0)} y1={toY(0)} x2={toX(-1.25)} y2={toY(0)} stroke="var(--text-primary)" strokeWidth="2" />
        <circle cx={toX(-1.755)} cy={toY(0)} r="3.5" fill="var(--text-primary)" />
        {/* Bulbe période-4 gauche */}
        <circle cx={toX(-1.31)} cy={toY(0)} r={0.06 * 104} fill="var(--text-primary)" />
        {/* Disque principal période-2 centré en (-1, 0), rayon 0.25 */}
        <circle cx={toX(-1.0)} cy={toY(0)} r={0.25 * 104} fill="var(--text-primary)" />
        {/* Bulbes période-3 haut et bas */}
        <circle cx={toX(-0.125)} cy={toY(0.744)} r={0.094 * 104} fill="var(--text-primary)" />
        <circle cx={toX(-0.125)} cy={toY(-0.744)} r={0.094 * 104} fill="var(--text-primary)" />
        {/* Filaments vers c = i */}
        <path
          d={`M ${toX(-0.125)} ${toY(0.83)} Q ${toX(-0.06)} ${toY(0.95)} ${xi} ${yi}`}
          fill="none"
          stroke="var(--text-primary)"
          strokeWidth="1.4"
        />
        <path
          d={`M ${toX(-0.125)} ${toY(-0.83)} Q ${toX(-0.06)} ${toY(-0.95)} ${toX(0)} ${toY(-1.0)}`}
          fill="none"
          stroke="var(--text-primary)"
          strokeWidth="1.4"
        />
        {/* Bulbes secondaires sur cardioïde */}
        <circle cx={toX(0.28)} cy={toY(0.53)} r={0.055 * 104} fill="var(--text-primary)" />
        <circle cx={toX(0.28)} cy={toY(-0.53)} r={0.055 * 104} fill="var(--text-primary)" />
        <circle cx={toX(-0.50)} cy={toY(0.56)} r={0.052 * 104} fill="var(--text-primary)" />
        <circle cx={toX(-0.50)} cy={toY(-0.56)} r={0.052 * 104} fill="var(--text-primary)" />
        {/* Cardioïde principale */}
        <path d={cardioidPath} fill="var(--text-primary)" />
        <text x={toX(-0.32)} y={toY(-0.04)} textAnchor="middle" fill="var(--surface-canvas)" fontFamily="var(--font-sans)" fontSize="12" fontWeight="800">
          ℳ
        </text>

        {/* Cartes Julia gauche (2 cartes) et droite (3 cartes) + lignes de liaison */}
        {/* 1. c = (-1.3, 0) — Haut gauche (Diapo 25, connexe) */}
        <line x1="196" y1="112" x2={xm13} y2={ym13} stroke="var(--accent-primary)" strokeWidth="1.6" />
        <circle cx={xm13} cy={ym13} r="4.2" fill="var(--accent-primary)" stroke="var(--surface-canvas)" strokeWidth="1.5" />
        <rect x="24" y="64" width="172" height="96" rx="9" fill="var(--surface-subtle)" stroke="var(--accent-primary)" strokeOpacity="0.55" />
        <text x="110" y="81" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          c = (−1,3 ; 0) ∈ ℳ
        </text>
        {/* Silhouette Julia (-1.3, 0) : chaîne horizontale pincée connexe */}
        <path
          d="M 46 112 Q 62 98 78 112 Q 94 94 110 112 Q 126 94 142 112 Q 158 98 174 112 Q 158 126 142 112 Q 126 130 110 112 Q 94 130 78 112 Q 62 126 46 112 Z"
          fill="var(--tint-accent-strong)"
          stroke="var(--accent-primary)"
          strokeWidth="1.7"
        />
        <text x="110" y="150" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
          Connexe (Diapo 25)
        </text>

        {/* 2. c = (0, 1) = i — Bas gauche (Frontière / Dendrite) */}
        <line x1="196" y1="224" x2={xi} y2={yi} stroke="var(--accent-secondary)" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx={xi} cy={yi} r="4.2" fill="var(--accent-secondary)" stroke="var(--surface-canvas)" strokeWidth="1.5" />
        <rect x="24" y="176" width="172" height="106" rx="9" fill="var(--surface-subtle)" stroke="var(--accent-secondary)" strokeOpacity="0.55" />
        <text x="110" y="193" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          c = i = (0 ; 1) ∈ ∂ℳ
        </text>
        {/* Dendrite stylisée */}
        <g stroke="var(--accent-secondary)" strokeWidth="1.7" fill="none" strokeLinecap="round">
          <path d="M 60 250 L 90 232 L 110 228 L 130 224 L 160 206" />
          <path d="M 90 232 L 82 212 M 90 232 L 100 248" />
          <path d="M 110 228 L 106 208 M 110 228 L 116 248" />
          <path d="M 130 224 L 122 208 M 130 224 L 140 242" />
        </g>
        <text x="110" y="271" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="600">
          Frontière : Dendrite fine
        </text>

        {/* 3. c = (0.3, 0.5) — Haut droite (Diapo 25, S connexe) */}
        <line x1="564" y1="98" x2={x03} y2={y03} stroke="var(--accent-primary)" strokeWidth="1.6" />
        <circle cx={x03} cy={y03} r="4.2" fill="var(--accent-primary)" stroke="var(--surface-canvas)" strokeWidth="1.5" />
        <rect x="564" y="60" width="172" height="72" rx="9" fill="var(--surface-subtle)" stroke="var(--accent-primary)" strokeOpacity="0.55" />
        <text x="650" y="76" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10.8" fontWeight="700">
          c = (0,3 ; 0,5) ∈ ℳ
        </text>
        <path
          d="M 612 96 C 626 82, 650 86, 652 98 C 654 110, 676 112, 688 98 C 676 116, 650 118, 646 104 C 642 90, 622 92, 612 106 Z"
          fill="var(--tint-accent-strong)"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <text x="650" y="125" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="9.8" fontWeight="700">
          Spirale en « S » connexe
        </text>

        {/* 4. c = (0.4, 0) — Milieu droite (Diapo 25, extérieur -> Poussière de Cantor) */}
        <line x1="564" y1="172" x2={x04} y2={y04} stroke="var(--status-danger)" strokeWidth="1.6" strokeDasharray="4 3" />
        <circle cx={x04} cy={y04} r="4.5" fill="var(--status-danger)" stroke="var(--surface-canvas)" strokeWidth="1.5" />
        <rect x="564" y="138" width="172" height="72" rx="9" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeOpacity="0.55" />
        <text x="650" y="154" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10.8" fontWeight="700">
          c = (0,4 ; 0) ∉ ℳ
        </text>
        {/* Nuage de points disjoints (poussière de Fatou / Cantor) */}
        {[
          [604, 174], [612, 166], [622, 180], [630, 170], [642, 184],
          [658, 168], [668, 182], [678, 170], [688, 176], [696, 166],
          [616, 186], [684, 186], [648, 164], [652, 186],
        ].map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r="2.2" fill="var(--status-danger)" />
        ))}
        <text x="650" y="203" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="9.8" fontWeight="700">
          Disjoint (Poussière de Cantor)
        </text>

        {/* 5. c = (0, 0) — Bas droite (Cercle parfait) */}
        <line x1="564" y1="250" x2={x0} y2={y0} stroke="var(--status-success)" strokeWidth="1.5" />
        <circle cx={x0} cy={y0} r="4.2" fill="var(--status-success)" stroke="var(--surface-canvas)" strokeWidth="1.5" />
        <rect x="564" y="216" width="172" height="70" rx="9" fill="var(--surface-subtle)" stroke="var(--status-success)" strokeOpacity="0.55" />
        <text x="650" y="232" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="10.8" fontWeight="700">
          c = (0 ; 0) ∈ ℳ
        </text>
        <circle cx="650" cy="254" r="15" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="1.8" />
        <text x="650" y="280" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="9.8">
          Disque unité |z| ≤ 1 (cercle)
        </text>

        {/* Théorème Fatou-Julia en pied */}
        <rect x="24" y="298" width="712" height="36" rx="8" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeOpacity="0.4" />
        <text x="380" y="320" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Théorème de Fatou-Julia : c ∈ ℳ  ⇔  l’ensemble de Julia J_c est connexe  |  c ∉ ℳ  ⇔  J_c est totalement discontinu
        </text>
      </svg>
    );
  }

  // ch7-shape-grammar (Diapo 30 exact : Règles 1 & 2 avec marqueur '+' et 2 dérivations)
  const titleId = `${uid}-title`;
  const arrRule = `${uid}-arr-r`;

  const renderPlus = (x: number, y: number) => (
    <g stroke="var(--accent-secondary)" strokeWidth="2.2" strokeLinecap="round">
      <line x1={x - 5} y1={y} x2={x + 5} y2={y} />
      <line x1={x} y1={y - 5} x2={x} y2={y + 5} />
    </g>
  );

  return (
    <svg
      role="img"
      aria-labelledby={titleId}
      viewBox="0 0 760 345"
      style={SVG_STYLE}
    >
      <title id={titleId}>
        Grammaire de formes : règles de production 1 et 2 avec marqueur d’orientation plus et deux dérivations géométriques
      </title>
      <defs>
        <marker id={arrRule} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
        </marker>
      </defs>

      {/* Panneau gauche : Règles 1 et 2 (Diapo 30) */}
      <rect x="10" y="10" width="286" height="325" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Règles de production (Diapo 30)
      </text>
      <text x="26" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.8">
        Le marqueur « + » fixe l’ancrage et l’orientation
      </text>

      {/* Règle 1 */}
      <rect x="24" y="66" width="258" height="114" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
      <text x="36" y="85" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
        Règle (1) : translation diagonale
      </text>
      {/* Gauche : carré avec + au coin bas-gauche */}
      <rect x="58" y="104" width="42" height="42" fill="var(--tint-accent)" stroke="var(--text-primary)" strokeWidth="2" />
      {renderPlus(58, 146)}
      {/* Flèche */}
      <line x1="120" y1="126" x2="162" y2="126" stroke="var(--accent-primary)" strokeWidth="2.4" markerEnd={`url(#${arrRule})`} />
      {/* Droite : carré déplacé haut-droite par rapport au même + */}
      <rect x="184" y="120" width="42" height="42" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <rect x="210" y="94" width="42" height="42" fill="var(--tint-accent-strong)" stroke="var(--accent-primary)" strokeWidth="2.2" />
      {renderPlus(184, 162)}

      {/* Règle 2 */}
      <rect x="24" y="194" width="258" height="126" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
      <text x="36" y="213" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
        Règle (2) : recentrage de forme en « L »
      </text>
      {/* Gauche : forme en L (3 petits carrés) avec + au coin bas-gauche */}
      <path
        d="M 54 236 H 74 V 276 H 114 V 296 H 54 Z"
        fill="var(--tint-secondary)"
        stroke="var(--text-primary)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {renderPlus(54, 296)}
      {/* Flèche */}
      <line x1="126" y1="268" x2="164" y2="268" stroke="var(--accent-primary)" strokeWidth="2.4" markerEnd={`url(#${arrRule})`} />
      {/* Droite : forme en L repositionnée pour que + soit dans le coin rentrant */}
      <path
        d="M 190 236 H 210 V 276 H 250 V 296 H 190 Z"
        fill="var(--tint-secondary)"
        stroke="var(--accent-secondary)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {renderPlus(210, 276)}

      {/* Panneau droit : Deux dérivations depuis un même objet initial */}
      <rect x="312" y="10" width="438" height="325" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="328" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Dérivations multiples depuis un même objet initial
      </text>
      <text x="328" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.8">
        Des séquences de règles différentes engendrent des formes émergentes distinctes
      </text>

      {/* Objet initial (gauche du panneau droit) */}
      <rect x="326" y="132" width="84" height="90" rx="8" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
      <text x="368" y="148" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
        Objet initial
      </text>
      {/* Deux L opposés joints par un sommet */}
      <g transform="translate(342, 158) scale(0.75)">
        <path d="M 0 0 H 18 V 36 H 54 V 54 H 0 Z" fill="var(--tint-secondary)" stroke="var(--text-primary)" strokeWidth="2" />
        <path d="M 72 72 H 54 V 36 H 18 V 18 H 72 Z" fill="var(--tint-accent)" stroke="var(--text-primary)" strokeWidth="2" />
        {renderPlus(36, 36)}
      </g>

      {/* Flèche règle (2) vers croix intermédiaire */}
      <line x1="414" y1="177" x2="444" y2="177" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrRule})`} />
      <text x="429" y="168" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
        (2)
      </text>

      {/* Forme intermédiaire : croix symétrique */}
      <rect x="448" y="132" width="84" height="90" rx="8" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
      <text x="490" y="148" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="9.8">
        Croix (étape 1)
      </text>
      <g transform="translate(466, 156)">
        <rect x="16" y="2" width="16" height="48" fill="var(--tint-accent)" stroke="var(--text-primary)" strokeWidth="1.6" />
        <rect x="0" y="18" width="48" height="16" fill="var(--tint-secondary)" stroke="var(--text-primary)" strokeWidth="1.6" />
        <rect x="16" y="18" width="16" height="16" fill="var(--tint-accent-strong)" stroke="var(--accent-primary)" strokeWidth="1.8" />
      </g>

      {/* Branche haute : Dérivation 1 (2 -> 1 -> 2 -> 1) */}
      <path d="M 532 156 L 568 112" fill="none" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrRule})`} />
      <text x="546" y="122" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">(1)→(2)</text>

      <rect x="574" y="64" width="162" height="106" rx="9" fill="var(--surface-subtle)" stroke="var(--accent-primary)" strokeOpacity="0.5" />
      <text x="655" y="81" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="10.8" fontWeight="700">
        Dérivation 1 (emboîtée)
      </text>
      {/* Croix enrichie de carrés imbriqués */}
      <g transform="translate(623, 90)">
        <rect x="20" y="0" width="24" height="64" fill="var(--tint-accent)" stroke="var(--text-primary)" strokeWidth="1.5" />
        <rect x="0" y="20" width="64" height="24" fill="var(--tint-secondary)" stroke="var(--text-primary)" strokeWidth="1.5" />
        <rect x="10" y="10" width="44" height="44" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" />
        <rect x="22" y="22" width="20" height="20" fill="var(--tint-accent-strong)" stroke="var(--accent-primary)" strokeWidth="1.8" />
        <rect x="28" y="28" width="8" height="8" fill="var(--accent-primary)" />
      </g>

      {/* Branche basse : Dérivation 2 (1 -> 1 -> 2) */}
      <path d="M 532 198 L 568 238" fill="none" stroke="var(--accent-secondary)" strokeWidth="2" markerEnd={`url(#${arrRule})`} />
      <text x="546" y="236" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">(1)→(1)</text>

      <rect x="574" y="182" width="162" height="106" rx="9" fill="var(--surface-subtle)" stroke="var(--accent-secondary)" strokeOpacity="0.5" />
      <text x="655" y="199" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="10.8" fontWeight="700">
        Dérivation 2 (éclatée)
      </text>
      {/* Structure en escalier + carrés diagonaux */}
      <g transform="translate(604, 210)">
        {/* Carré isolé haut-gauche */}
        <rect x="4" y="2" width="18" height="18" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="1.7" />
        {/* Groupe diagonal central */}
        <rect x="28" y="24" width="20" height="20" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="1.7" />
        <rect x="44" y="8" width="20" height="20" fill="var(--tint-accent-strong)" stroke="var(--accent-primary)" strokeWidth="1.7" />
        {/* Escalier bas-droite */}
        <path
          d="M 62 46 H 80 V 32 H 98 V 64 H 62 Z"
          fill="var(--tint-secondary)"
          stroke="var(--accent-secondary)"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>

      {/* Note en pied */}
      <rect x="326" y="298" width="410" height="26" rx="6" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
      <text x="531" y="315" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
        Application : pavages polygonaux (diapo 31) &amp; construction procédurale d’édifices (diapo 32)
      </text>
    </svg>
  );
}
