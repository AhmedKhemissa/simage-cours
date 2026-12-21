import { useId } from 'react';

export interface VisibilityDiagramProps {
  diagramId: 'ch5-backface-zbuffer' | 'ch5-depth-sort-cycle' | 'ch5-bsp-tree';
}

const SVG_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '47rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function VisibilityDiagram({ diagramId }: VisibilityDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch5-backface-zbuffer') {
    const titleId = `${uid}-title`;
    const arrowPrimary = `${uid}-arr-p`;
    const arrowDanger = `${uid}-arr-d`;
    const arrowSuccess = `${uid}-arr-s`;
    const arrowMuted = `${uid}-arr-m`;

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 330"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Détection des faces arrière par produit scalaire V·N et principe du tampon de profondeur Z-Buffer
        </title>
        <defs>
          <marker id={arrowPrimary} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
          </marker>
          <marker id={arrowDanger} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-danger)" />
          </marker>
          <marker id={arrowSuccess} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-success)" />
          </marker>
          <marker id={arrowMuted} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--text-secondary)" />
          </marker>
          <pattern id={`${uid}-hatch`} width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--status-danger)" strokeWidth="1.2" strokeOpacity="0.32" />
          </pattern>
        </defs>

        {/* Panneau gauche : Back-Face Detection (Diapos 4-5) */}
        <rect
          x="10"
          y="10"
          width="362"
          height="310"
          rx="12"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />
        <text
          x="26"
          y="35"
          fill="var(--text-primary)"
          fontFamily="var(--font-sans)"
          fontSize="13.5"
          fontWeight="700"
        >
          1. Détection des faces arrière (Diapos 4–5)
        </text>
        <text
          x="26"
          y="53"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="11"
        >
          Espace-objet · Rejet si V·N &gt; 0 (en projection : C ≤ 0)
        </text>

        {/* Pyramide / Polyèdre convexe */}
        {/* Face arrière (rejetée) */}
        <polygon
          points="128,88 54,218 118,242"
          fill="var(--tint-danger)"
          stroke="var(--status-danger)"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
        <polygon points="128,88 54,218 118,242" fill={`url(#${uid}-hatch)`} />

        {/* Face avant (visible) */}
        <polygon
          points="128,88 118,242 214,212"
          fill="var(--tint-accent)"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        {/* Arête de base arrière cachée */}
        <line
          x1="54"
          y1="218"
          x2="214"
          y2="212"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
          strokeDasharray="3 4"
        />

        {/* Normale N2 sur face arrière (vers haut-gauche, angle aigu avec V) */}
        <line
          x1="96"
          y1="176"
          x2="42"
          y2="144"
          stroke="var(--status-danger)"
          strokeWidth="2.4"
          markerEnd={`url(#${arrowDanger})`}
        />
        <text
          x="30"
          y="136"
          fill="var(--status-danger)"
          fontFamily="var(--font-mono)"
          fontSize="12.5"
          fontWeight="700"
        >
          N₂
        </text>

        {/* Normale N1 sur face avant (vers bas-droite / observateur) */}
        <line
          x1="158"
          y1="184"
          x2="218"
          y2="160"
          stroke="var(--status-success)"
          strokeWidth="2.4"
          markerEnd={`url(#${arrowSuccess})`}
        />
        <text
          x="222"
          y="156"
          fill="var(--status-success)"
          fontFamily="var(--font-mono)"
          fontSize="12.5"
          fontWeight="700"
        >
          N₁
        </text>

        {/* Repère de visualisation (Vx, Vy, Vz) à droite et vecteur V vers la scène */}
        <g transform="translate(308, 174)">
          {/* Vy (haut) */}
          <line x1="0" y1="0" x2="0" y2="-56" stroke="var(--text-secondary)" strokeWidth="1.5" markerEnd={`url(#${arrowMuted})`} />
          <text x="6" y="-50" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">Vy</text>
          {/* Vx (haut-droite) */}
          <line x1="0" y1="0" x2="40" y2="-24" stroke="var(--text-secondary)" strokeWidth="1.5" markerEnd={`url(#${arrowMuted})`} />
          <text x="42" y="-26" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">Vx</text>
          {/* Vz (bas-droite, vers l'observateur) */}
          <line x1="0" y1="0" x2="36" y2="28" stroke="var(--text-secondary)" strokeWidth="1.5" markerEnd={`url(#${arrowMuted})`} />
          <text x="38" y="34" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">Vz</text>
          {/* Direction du regard V = (0,0,Vz<0) vers la gauche */}
          <line x1="0" y1="0" x2="-66" y2="0" stroke="var(--accent-primary)" strokeWidth="2.8" markerEnd={`url(#${arrowPrimary})`} />
          <text x="-52" y="-9" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">V</text>
          <circle cx="0" cy="0" r="3.5" fill="var(--accent-primary)" />
          <text x="-18" y="45" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.5" textAnchor="middle">
            Observateur
          </text>
        </g>

        {/* Badges de décision en bas du panneau gauche */}
        <rect x="24" y="264" width="160" height="42" rx="8" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeOpacity="0.45" />
        <text x="104" y="281" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          V · N₂ &gt; 0 (C ≤ 0)
        </text>
        <text x="104" y="297" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Face arrière → Rejetée
        </text>

        <rect x="196" y="264" width="162" height="42" rx="8" fill="var(--tint-success)" stroke="var(--status-success)" strokeOpacity="0.45" />
        <text x="277" y="281" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          V · N₁ &lt; 0 (C &gt; 0)
        </text>
        <text x="277" y="297" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Face avant → Visible
        </text>

        {/* Panneau droit : Z-Buffer (Diapo 7) */}
        <rect
          x="388"
          y="10"
          width="362"
          height="310"
          rx="12"
          fill="var(--surface-elevated)"
          stroke="var(--border-subtle)"
        />
        <text
          x="404"
          y="35"
          fill="var(--text-primary)"
          fontFamily="var(--font-sans)"
          fontSize="13.5"
          fontWeight="700"
        >
          2. Tampon de profondeur Z-Buffer (Diapo 7)
        </text>
        <text
          x="404"
          y="53"
          fill="var(--text-muted)"
          fontFamily="var(--font-mono)"
          fontSize="11"
        >
          Espace-image · Mise à jour si z &lt; z-buffer(x, y)
        </text>

        {/* Plan de visualisation (Vx, Vy) */}
        <polygon
          points="414,106 476,84 476,222 414,244"
          fill="var(--surface-subtle)"
          stroke="var(--border-strong)"
          strokeWidth="1.6"
        />
        {/* Grille fine sur le plan image */}
        <line x1="435" y1="98" x2="435" y2="236" stroke="var(--border-subtle)" strokeWidth="0.9" />
        <line x1="456" y1="91" x2="456" y2="229" stroke="var(--border-subtle)" strokeWidth="0.9" />
        <line x1="414" y1="152" x2="476" y2="130" stroke="var(--border-subtle)" strokeWidth="0.9" />
        <line x1="414" y1="198" x2="476" y2="176" stroke="var(--border-subtle)" strokeWidth="0.9" />
        <text x="445" y="76" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
          Plan image (x, y)
        </text>

        {/* Surfaces S3 (loin), S2 (milieu), S1 (proche) */}
        {/* S3 - la plus éloignée */}
        <polygon
          points="662,102 726,86 734,196 668,216"
          fill="var(--surface-inset)"
          fillOpacity="0.88"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        <text x="708" y="112" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₃</text>

        {/* S2 - intermédiaire */}
        <polygon
          points="586,112 648,96 654,208 592,226"
          fill="var(--tint-secondary)"
          fillOpacity="0.85"
          stroke="var(--accent-secondary)"
          strokeWidth="1.6"
        />
        <text x="630" y="122" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₂</text>

        {/* S1 - la plus proche (retenue!) */}
        <polygon
          points="512,118 572,102 578,214 518,232"
          fill="var(--tint-accent-strong)"
          fillOpacity="0.9"
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
        />
        <text x="554" y="128" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">S₁</text>

        {/* Ligne de projection (rayon pixel) traversant S1, S2, S3 */}
        <line
          x1="445"
          y1="164"
          x2="736"
          y2="164"
          stroke="var(--status-danger)"
          strokeWidth="1.8"
          strokeDasharray="5 3"
          markerEnd={`url(#${arrowDanger})`}
        />
        <text x="735" y="152" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
          Profondeur z →
        </text>

        {/* Points d'intersection */}
        <circle cx="445" cy="164" r="4.5" fill="var(--status-danger)" />
        <text x="445" y="182" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
          (x,y)
        </text>

        <circle cx="545" cy="164" r="5" fill="var(--accent-primary)" stroke="var(--surface-elevated)" strokeWidth="1.5" />
        <text x="545" y="183" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">
          z₁
        </text>

        <circle cx="620" cy="164" r="4" fill="var(--accent-secondary)" stroke="var(--surface-elevated)" strokeWidth="1.2" />
        <text x="620" y="183" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">
          z₂
        </text>

        <circle cx="697" cy="164" r="4" fill="var(--text-muted)" stroke="var(--surface-elevated)" strokeWidth="1.2" />
        <text x="697" y="183" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
          z₃
        </text>

        {/* Boîtes résultat Z-buffer / Frame-buffer */}
        <rect x="404" y="256" width="162" height="50" rx="8" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="485" y="275" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
          z-buffer(x, y)
        </text>
        <text x="485" y="294" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
          min(z₁, z₂, z₃) = z₁
        </text>

        <rect x="576" y="256" width="158" height="50" rx="8" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeOpacity="0.45" />
        <text x="655" y="275" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
          frame-buffer(x, y)
        </text>
        <text x="655" y="294" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
          Couleur I(S₁)
        </text>
      </svg>
    );
  }

  if (diagramId === 'ch5-depth-sort-cycle') {
    const titleId = `${uid}-title`;
    const arrowAxis = `${uid}-arr-ax`;
    const arrowCycle = `${uid}-arr-cy`;

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 340"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Tests de plan de l’algorithme Depth-Sort (Newell-Newell-Sancha) et occlusion cyclique de 4 facettes
        </title>
        <defs>
          <marker id={arrowAxis} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--text-secondary)" />
          </marker>
          <marker id={arrowCycle} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-danger)" />
          </marker>
        </defs>

        {/* Panneau gauche : Tests 2 et 3 de Newell-Newell-Sancha (Diapos 15-16) */}
        <rect x="10" y="10" width="366" height="320" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Tests de plan Depth-Sort (Diapos 15–16)
        </text>
        <text x="26" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="11">
          Si au moins un des 4 tests réussit → conserver l’ordre (S₁ avant S₂)
        </text>

        {/* Sous-graphe haut : Test 2 (S1 derrière plan S2) */}
        <rect x="24" y="64" width="338" height="118" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="36" y="82" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Test 2 : S₁ entièrement derrière le plan de S₂
        </text>
        {/* Axes Xv, Zv */}
        <line x1="48" y1="164" x2="48" y2="94" stroke="var(--text-secondary)" strokeWidth="1.4" markerEnd={`url(#${arrowAxis})`} />
        <line x1="48" y1="164" x2="246" y2="164" stroke="var(--text-secondary)" strokeWidth="1.4" markerEnd={`url(#${arrowAxis})`} />
        <text x="36" y="100" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">Zv</text>
        <text x="250" y="168" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">Xv</text>
        {/* Plan prolongé de S2 */}
        <line x1="60" y1="158" x2="232" y2="108" stroke="var(--accent-secondary)" strokeWidth="1.3" strokeDasharray="5 4" />
        {/* S2 */}
        <line x1="118" y1="141" x2="210" y2="114" stroke="var(--accent-secondary)" strokeWidth="4" strokeLinecap="round" />
        <text x="196" y="142" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₂</text>
        {/* S1 au-dessus (derrière le plan de S2) */}
        <line x1="78" y1="126" x2="152" y2="104" stroke="var(--accent-primary)" strokeWidth="4" strokeLinecap="round" />
        <text x="108" y="104" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₁</text>
        {/* Badge succès */}
        <rect x="260" y="104" width="90" height="44" rx="7" fill="var(--tint-success)" stroke="var(--status-success)" strokeOpacity="0.45" />
        <text x="305" y="122" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
          ✓ Test 2 OK
        </text>
        <text x="305" y="138" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10">
          Afficher S₁
        </text>

        {/* Sous-graphe bas : Test 3 (S2 devant plan S1) */}
        <rect x="24" y="194" width="338" height="122" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="36" y="212" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Test 3 : S₂ entièrement devant le plan de S₁
        </text>
        <line x1="48" y1="298" x2="48" y2="226" stroke="var(--text-secondary)" strokeWidth="1.4" markerEnd={`url(#${arrowAxis})`} />
        <line x1="48" y1="298" x2="246" y2="298" stroke="var(--text-secondary)" strokeWidth="1.4" markerEnd={`url(#${arrowAxis})`} />
        <text x="36" y="232" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">Zv</text>
        <text x="250" y="302" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">Xv</text>
        {/* Plan prolongé de S1 */}
        <line x1="60" y1="230" x2="236" y2="288" stroke="var(--accent-primary)" strokeWidth="1.3" strokeDasharray="5 4" />
        {/* S1 */}
        <line x1="88" y1="239" x2="212" y2="280" stroke="var(--accent-primary)" strokeWidth="4" strokeLinecap="round" />
        <text x="164" y="248" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₁</text>
        {/* S2 en dessous (devant le plan de S1) */}
        <line x1="78" y1="286" x2="146" y2="274" stroke="var(--accent-secondary)" strokeWidth="4" strokeLinecap="round" />
        <text x="114" y="294" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">S₂</text>
        <text x="148" y="311" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="9.8">
          ↑ Observateur côté Zv faible (bas)
        </text>
        <rect x="260" y="236" width="90" height="44" rx="7" fill="var(--tint-success)" stroke="var(--status-success)" strokeOpacity="0.45" />
        <text x="305" y="254" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
          ✓ Test 3 OK
        </text>
        <text x="305" y="270" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10">
          Afficher S₁
        </text>

        {/* Panneau droit : Occlusion cyclique de 4 facettes (Diapo 19) */}
        <rect x="392" y="10" width="358" height="320" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="408" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Occlusion cyclique de 4 facettes (Diapo 19)
        </text>
        <text x="408" y="51" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="600">
          Échec des 4 tests → échange infini sans subdivision
        </text>

        {/* 4 bandes entrelacées : A (gauche) > B (haut) > C (droite) > D (bas) > A */}
        <g transform="translate(466, 70)">
          {/* D (bas) - sous C à droite, mais passera sur A à gauche */}
          <rect x="18" y="140" width="166" height="30" rx="4" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2" />
          {/* C (droite) - sous B en haut, sur D en bas */}
          <rect x="140" y="18" width="30" height="166" rx="4" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="2" />
          {/* B (haut) - sous A à gauche, sur C à droite */}
          <rect x="22" y="26" width="166" height="30" rx="4" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="2" />
          {/* A (gauche) - sur B en haut, sous D en bas */}
          <rect x="34" y="12" width="30" height="168" rx="4" fill="var(--tint-info)" stroke="var(--status-info)" strokeWidth="2" />
          {/* Recouvrement explicite de D SUR A au coin bas-gauche */}
          <rect x="26" y="140" width="46" height="30" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2" />
          {/* Effacer trait interne gauche de la rustine D */}
          <line x1="72" y1="141" x2="72" y2="169" stroke="var(--tint-warning)" strokeWidth="2.5" />
          <line x1="26" y1="141" x2="26" y2="169" stroke="var(--tint-warning)" strokeWidth="2.5" />

          {/* Étiquettes des 4 facettes */}
          <text x="49" y="102" textAnchor="middle" fill="var(--status-info)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">A</text>
          <text x="104" y="46" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">B</text>
          <text x="155" y="102" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">C</text>
          <text x="104" y="160" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">D</text>

          {/* Ligne de coupe recommandée sur D pour briser le cycle */}
          <line x1="104" y1="132" x2="104" y2="178" stroke="var(--status-danger)" strokeWidth="2" strokeDasharray="4 3" />
          <text x="104" y="191" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
            ✂ Découpage pour casser le cycle
          </text>

          {/* Cercle central du cycle A > B > C > D > A */}
          <path
            d="M 86 80 A 24 24 0 1 1 82 108"
            fill="none"
            stroke="var(--status-danger)"
            strokeWidth="1.7"
            markerEnd={`url(#${arrowCycle})`}
          />
          <text x="104" y="101" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="9.8" fontWeight="700">
            Cycle
          </text>
        </g>

        {/* Encadré de conclusion */}
        <rect x="410" y="274" width="322" height="42" rx="8" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeOpacity="0.45" />
        <text x="571" y="291" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
          A devant B devant C devant D devant A
        </text>
        <text x="571" y="307" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">
          Solutions : subdiviser une facette ou utiliser un arbre BSP
        </text>
      </svg>
    );
  }

  // ch5-bsp-tree (Diapo 21 exact)
  const titleId = `${uid}-title`;
  const arrowObs = `${uid}-arr-obs`;

  return (
    <svg
      role="img"
      aria-labelledby={titleId}
      viewBox="0 0 760 345"
      style={SVG_STYLE}
    >
      <title id={titleId}>
        Arbre BSP des 5 segments de la diapositive 21 et parcours infixe 3, 1, 5, 2, 4
      </title>
      <defs>
        <marker id={arrowObs} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--text-primary)" />
        </marker>
      </defs>

      {/* Panneau gauche : Scène 2D des 5 segments (Diapo 21) */}
      <rect x="10" y="10" width="396" height="325" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Scène 2D — Partitionnement binaire (Diapo 21)
      </text>
      <text x="26" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="11">
        Les plans de 1 puis 2 découpent l’espace en demi-espaces
      </text>

      {/* Zone de dessin scène */}
      <rect x="24" y="64" width="368" height="256" rx="9" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />

      {/* Flèche Observateur en haut (pointant vers le bas) */}
      <line x1="216" y1="74" x2="216" y2="112" stroke="var(--text-primary)" strokeWidth="2.8" markerEnd={`url(#${arrowObs})`} />
      <text x="228" y="89" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
        Observateur
      </text>
      <text x="228" y="103" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">
        (regarde vers le bas)
      </text>

      {/* Droite de partitionnement du segment 1 (pointillée) */}
      <line x1="76" y1="68" x2="220" y2="316" stroke="var(--accent-primary)" strokeWidth="1.5" strokeDasharray="6 4" strokeOpacity="0.85" />
      <text x="72" y="138" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.5" fontStyle="italic">
        Côté gauche (−)
      </text>
      <text x="278" y="128" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.5" fontStyle="italic">
        Côté droit (+)
      </text>

      {/* Droite de partitionnement du segment 2 (s'arrête sur la droite 1) */}
      <line x1="164" y1="220" x2="386" y2="132" stroke="var(--accent-secondary)" strokeWidth="1.5" strokeDasharray="6 4" strokeOpacity="0.85" />

      {/* Segment 1 (racine) */}
      <line x1="112" y1="130" x2="188" y2="262" stroke="var(--accent-primary)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="150" cy="196" r="12" fill="var(--accent-primary)" />
      <text x="150" y="200.5" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="800">1</text>

      {/* Segment 3 (gauche de 1) */}
      <line x1="56" y1="186" x2="112" y2="282" stroke="var(--ch-3)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="238" r="11" fill="var(--surface-elevated)" stroke="var(--ch-3)" strokeWidth="2" />
      <text x="72" y="242" textAnchor="middle" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">3</text>

      {/* Segment 2 (droite de 1) */}
      <line x1="210" y1="202" x2="348" y2="147" stroke="var(--accent-secondary)" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="282" cy="173" r="12" fill="var(--accent-secondary)" />
      <text x="282" y="177.5" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="800">2</text>

      {/* Segment 4 (devant / haut de 2) */}
      <line x1="244" y1="132" x2="334" y2="114" stroke="var(--status-success)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="290" cy="108" r="11" fill="var(--surface-elevated)" stroke="var(--status-success)" strokeWidth="2" />
      <text x="290" y="112" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">4</text>

      {/* Segment 5 (derrière / bas de 2) */}
      <line x1="254" y1="234" x2="348" y2="274" stroke="var(--status-warning)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="304" cy="268" r="11" fill="var(--surface-elevated)" stroke="var(--status-warning)" strokeWidth="2" />
      <text x="304" y="272" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">5</text>

      {/* Panneau droit : Arbre BSP statique + Parcours infixe */}
      <rect x="422" y="10" width="328" height="325" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="438" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Arbre BSP construit (statique)
      </text>
      <text x="438" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="11">
        Construit 1 fois · Rendu en O(N) par parcours infixe
      </text>

      {/* Arêtes de l'arbre */}
      <line x1="576" y1="90" x2="496" y2="156" stroke="var(--border-strong)" strokeWidth="2" />
      <line x1="576" y1="90" x2="648" y2="156" stroke="var(--border-strong)" strokeWidth="2" />
      <line x1="648" y1="156" x2="594" y2="226" stroke="var(--border-strong)" strokeWidth="2" />
      <line x1="648" y1="156" x2="702" y2="226" stroke="var(--border-strong)" strokeWidth="2" />

      {/* Labels Gauche / Droite sur les branches */}
      <text x="518" y="118" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5" textAnchor="end">G (−)</text>
      <text x="630" y="118" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">D (+)</text>
      <text x="608" y="192" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5" textAnchor="end">G (−)</text>
      <text x="688" y="192" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">D (+)</text>

      {/* Nœuds de l'arbre */}
      {/* Racine 1 */}
      <circle cx="576" cy="90" r="21" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="2.4" />
      <text x="576" y="95" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="800">1</text>

      {/* Feuille 3 */}
      <circle cx="496" cy="156" r="19" fill="var(--surface-subtle)" stroke="var(--ch-3)" strokeWidth="2.2" />
      <text x="496" y="161" textAnchor="middle" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">3</text>

      {/* Nœud 2 */}
      <circle cx="648" cy="156" r="20" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="2.4" />
      <text x="648" y="161" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="800">2</text>

      {/* Feuille 5 */}
      <circle cx="594" cy="226" r="19" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2.2" />
      <text x="594" y="231" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">5</text>

      {/* Feuille 4 */}
      <circle cx="702" cy="226" r="19" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="2.2" />
      <text x="702" y="231" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">4</text>

      {/* Bannière parcours infixe */}
      <rect x="438" y="266" width="296" height="54" rx="9" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeOpacity="0.45" />
      <text x="586" y="285" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="600">
        Ordre du peintre (Arrière → Nœud → Avant)
      </text>
      <text x="586" y="308" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="800">
        3 → 1 → 5 → 2 → 4
      </text>
    </svg>
  );
}
