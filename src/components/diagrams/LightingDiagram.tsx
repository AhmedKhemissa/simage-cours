import { useId } from 'react';

export interface LightingDiagramProps {
  diagramId: 'ch6-phong-vectors' | 'ch6-snell-descartes' | 'ch6-ray-tracing-tree';
}

const SVG_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '47rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function LightingDiagram({ diagramId }: LightingDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch6-phong-vectors') {
    const titleId = `${uid}-title`;
    const arrN = `${uid}-arr-n`;
    const arrL = `${uid}-arr-l`;
    const arrR = `${uid}-arr-r`;
    const arrV = `${uid}-arr-v`;

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 340"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Vecteurs N, L, R, V, angles theta et Phi du modèle de Phong et comparaison des cônes spéculaires brillant et terne
        </title>
        <defs>
          <marker id={arrN} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--text-primary)" />
          </marker>
          <marker id={arrL} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-warning)" />
          </marker>
          <marker id={arrR} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
          </marker>
          <marker id={arrV} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-secondary)" />
          </marker>
          <pattern id={`${uid}-surf`} width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="10" stroke="var(--border-strong)" strokeWidth="1.2" strokeOpacity="0.45" />
          </pattern>
        </defs>

        {/* Panneau gauche : Géométrie N, L, R, V (Diapos 11-13) */}
        <rect x="10" y="10" width="446" height="320" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Géométrie du modèle de Phong (Diapos 11–13)
        </text>
        <text x="26" y="51" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.8">
          cos θ = N · L  |  cos Φ = V · R  |  R = 2(N · L)N − L
        </text>

        {/* Surface horizontale avec hachures en dessous (Point P en (226, 232)) */}
        <rect x="34" y="232" width="398" height="22" fill={`url(#${uid}-surf)`} />
        <line x1="34" y1="232" x2="432" y2="232" stroke="var(--text-primary)" strokeWidth="2.8" />
        <text x="50" y="268" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="11">Surface éclairée</text>

        {/* Lobe spéculaire centré sur R (+38° par rapport à N) */}
        <path
          d="M 226 232 C 264 166, 304 128, 310 132 C 316 136, 286 184, 226 232 Z"
          fill="var(--tint-accent-strong)"
          stroke="var(--accent-primary)"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />

        {/* Arcs d'angles autour de P(226, 232) :
            N = vertical (0, -1), L = -38° (sin=-0.616, cos=0.788), R = +38°, V = +64° */}
        {/* Arc θ gauche (L <-> N, rayon 54) */}
        <path
          d="M 192.7 189.4 A 54 54 0 0 1 226 178"
          fill="none"
          stroke="var(--status-warning)"
          strokeWidth="1.8"
        />
        <text x="202" y="172" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">θ</text>

        {/* Arc θ droit (N <-> R, rayon 54) */}
        <path
          d="M 226 178 A 54 54 0 0 1 259.3 189.4"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="1.8"
        />
        <text x="245" y="172" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">θ</text>

        {/* Arc Φ (R <-> V, rayon 74) */}
        <path
          d="M 271.6 173.7 A 74 74 0 0 1 292.5 199.6"
          fill="none"
          stroke="var(--accent-secondary)"
          strokeWidth="2"
        />
        <text x="292" y="182" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700">Φ</text>

        {/* Vecteur N (Normale) */}
        <line x1="226" y1="232" x2="226" y2="92" stroke="var(--text-primary)" strokeWidth="2.6" markerEnd={`url(#${arrN})`} />
        <text x="226" y="81" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">N</text>

        {/* Vecteur L (Vers la source de lumière, -38°, longueur 136) */}
        <line x1="226" y1="232" x2="142" y2="124" stroke="var(--status-warning)" strokeWidth="2.6" markerEnd={`url(#${arrL})`} />
        {/* Icône source lumineuse */}
        <g transform="translate(122, 100)">
          <circle cx="0" cy="0" r="10" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2" />
          <line x1="0" y1="-16" x2="0" y2="-13" stroke="var(--status-warning)" strokeWidth="1.8" />
          <line x1="-15" y1="-6" x2="-12" y2="-4" stroke="var(--status-warning)" strokeWidth="1.8" />
          <line x1="15" y1="-6" x2="12" y2="-4" stroke="var(--status-warning)" strokeWidth="1.8" />
          <line x1="-12" y1="11" x2="-9" y2="8" stroke="var(--status-warning)" strokeWidth="1.8" />
        </g>
        <text x="150" y="114" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">L</text>
        <text x="72" y="104" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.5">Source</text>

        {/* Vecteur R (Réflexion spéculaire parfaite, +38°, longueur 136) */}
        <line x1="226" y1="232" x2="310" y2="124" stroke="var(--accent-primary)" strokeWidth="2.6" markerEnd={`url(#${arrR})`} />
        <text x="318" y="118" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">R</text>
        <text x="336" y="118" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">(réflexion)</text>

        {/* Vecteur V (Vers l'observateur, +64°, longueur 136) */}
        <line x1="226" y1="232" x2="348" y2="172" stroke="var(--accent-secondary)" strokeWidth="2.6" markerEnd={`url(#${arrV})`} />
        {/* Icône œil / observateur */}
        <g transform="translate(376, 159)">
          <path d="M -14 0 Q 0 -10 14 0 Q 0 10 -14 0 Z" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="1.8" />
          <circle cx="0" cy="0" r="4" fill="var(--accent-secondary)" />
        </g>
        <text x="352" y="196" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">V</text>
        <text x="370" y="196" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">(œil)</text>

        {/* Point d'impact P */}
        <circle cx="226" cy="232" r="4.5" fill="var(--text-primary)" />
        <text x="226" y="250" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">P</text>

        {/* Formule en pied de panneau gauche */}
        <rect x="26" y="280" width="414" height="36" rx="8" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="233" y="302" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="600">
          I = kₐ·Iₐ + k_d·I_l·(N·L) + k_s·I_l·(V·R)ⁿ
        </text>

        {/* Panneau droit : Cône spéculaire Brillant vs Terne (Diapos 14-15) */}
        <rect x="472" y="10" width="278" height="320" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="488" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Lobe cosⁿ(Φ) (Diapos 14–15)
        </text>
        <text x="488" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.8">
          Plus n est grand, plus le reflet est concentré
        </text>

        {/* Carte haut : Surface brillante (n grand) */}
        <rect x="486" y="64" width="250" height="120" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="498" y="83" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Surface brillante (n grand, ex. métal)
        </text>
        <line x1="510" y1="166" x2="710" y2="166" stroke="var(--text-primary)" strokeWidth="2.2" />
        {/* L, N, R + cône étroit */}
        <line x1="595" y1="166" x2="545" y2="108" stroke="var(--status-warning)" strokeWidth="1.8" markerEnd={`url(#${arrL})`} />
        <line x1="595" y1="166" x2="595" y2="102" stroke="var(--text-secondary)" strokeWidth="1.6" strokeDasharray="3 3" />
        {/* Cône étroit */}
        <path
          d="M 595 166 C 625 124, 650 98, 654 102 C 658 106, 634 134, 595 166 Z"
          fill="var(--tint-accent-strong)"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
        />
        <line x1="595" y1="166" x2="648" y2="106" stroke="var(--accent-primary)" strokeWidth="2.2" markerEnd={`url(#${arrR})`} />
        <text x="664" y="128" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">Cône étroit</text>
        <text x="664" y="143" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">n ≈ 50–128</text>

        {/* Carte bas : Surface terne (n proche de 1) */}
        <rect x="486" y="196" width="250" height="120" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="498" y="215" fill="var(--status-warning)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Surface terne (n ≈ 1, ex. craie)
        </text>
        <line x1="510" y1="298" x2="710" y2="298" stroke="var(--text-primary)" strokeWidth="2.2" />
        <line x1="595" y1="298" x2="545" y2="240" stroke="var(--status-warning)" strokeWidth="1.8" markerEnd={`url(#${arrL})`} />
        <line x1="595" y1="298" x2="595" y2="234" stroke="var(--text-secondary)" strokeWidth="1.6" strokeDasharray="3 3" />
        {/* Cône large */}
        <path
          d="M 595 298 C 600 232, 654 218, 672 246 C 688 270, 652 296, 595 298 Z"
          fill="var(--tint-warning)"
          stroke="var(--status-warning)"
          strokeWidth="1.5"
        />
        <line x1="595" y1="298" x2="648" y2="238" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrR})`} />
        <text x="664" y="256" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">Cône large</text>
        <text x="664" y="271" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">n ≈ 1–5</text>
      </svg>
    );
  }

  if (diagramId === 'ch6-snell-descartes') {
    const titleId = `${uid}-title`;
    const arrL = `${uid}-arr-l`;
    const arrR = `${uid}-arr-r`;
    const arrT = `${uid}-arr-t`;
    const arrN = `${uid}-arr-n`;

    return (
      <svg
        role="img"
        aria-labelledby={titleId}
        viewBox="0 0 760 335"
        style={SVG_STYLE}
      >
        <title id={titleId}>
          Loi de Snell-Descartes à l’interface entre deux milieux n1 et n2 : rayon incident L, réfléchi R et réfracté T
        </title>
        <defs>
          <marker id={arrL} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-warning)" />
          </marker>
          <marker id={arrR} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
          </marker>
          <marker id={arrT} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-danger)" />
          </marker>
          <marker id={arrN} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--text-primary)" />
          </marker>
          <clipPath id={`${uid}-clip-scene`}>
            <rect x="24" y="60" width="448" height="254" rx="9" />
          </clipPath>
        </defs>

        {/* Panneau gauche : Interface courbe n1 / n2 (Diapo 23) */}
        <rect x="10" y="10" width="476" height="315" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
          Réfraction — Loi de Snell-Descartes (Diapo 23)
        </text>
        <text x="26" y="50" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="11">
          Changement de direction dû à la variation de vitesse v = c / n
        </text>

        <g clipPath={`url(#${uid}-clip-scene)`}>
          {/* Milieu 1 (haut) */}
          <rect x="24" y="60" width="448" height="254" fill="var(--surface-canvas)" />
          {/* Milieu 2 (bas, délimité par un arc convexe fidèle à la diapo 23) */}
          <path
            d="M 24 214 Q 248 158 472 214 L 472 314 L 24 314 Z"
            fill="var(--tint-accent)"
          />
          <path
            d="M 24 214 Q 248 158 472 214"
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth="2.4"
          />
        </g>
        <rect x="24" y="60" width="448" height="254" rx="9" fill="none" stroke="var(--border-subtle)" />

        {/* Labels milieux */}
        <text x="40" y="84" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Milieu 1 (ex. Air)
        </text>
        <text x="40" y="100" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="11">
          indice n₁ = 1,00
        </text>

        <text x="40" y="282" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Milieu 2 (ex. Verre)
        </text>
        <text x="40" y="298" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="11">
          indice n₂ = 1,50 (n₂ &gt; n₁)
        </text>

        {/* Point d'impact I en (248, 186) */}
        {/* Normale N vers le haut + prolongement pointillé -N dans le milieu 2 */}
        <line x1="248" y1="186" x2="248" y2="78" stroke="var(--text-primary)" strokeWidth="2.2" markerEnd={`url(#${arrN})`} />
        <line x1="248" y1="186" x2="248" y2="304" stroke="var(--text-secondary)" strokeWidth="1.6" strokeDasharray="5 4" />
        <text x="256" y="88" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="800">N</text>
        <text x="228" y="302" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="11">−N</text>

        {/* Rayon incident L arrivant du haut-gauche à θ1 = 48° (sin=0.743, cos=0.669, long=132) */}
        <line x1="150" y1="98" x2="244" y2="182" stroke="var(--status-warning)" strokeWidth="2.8" markerEnd={`url(#${arrL})`} />
        <text x="134" y="114" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">L</text>
        <text x="116" y="130" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">(incident)</text>

        {/* Rayon réfléchi R repartant haut-droite à θ1 = 48° */}
        <line x1="248" y1="186" x2="346" y2="98" stroke="var(--accent-primary)" strokeWidth="2.6" markerEnd={`url(#${arrR})`} />
        <text x="356" y="102" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">R</text>
        <text x="356" y="116" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">(réfléchi)</text>

        {/* Rayon réfracté T dans milieu 2 à θ2 = arcsin(sin48/1.5) ≈ 29.7° (sin=0.495, cos=0.869, long=128) */}
        <line x1="248" y1="186" x2="311" y2="297" stroke="var(--status-danger)" strokeWidth="2.8" markerEnd={`url(#${arrT})`} />
        <text x="322" y="294" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">T</text>
        <text x="336" y="294" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10">(réfracté)</text>

        {/* Arcs θ1 (incident), θ1 (réfléchi), θ2 (réfracté) */}
        <path d="M 210.8 152.5 A 50 50 0 0 1 248 136" fill="none" stroke="var(--status-warning)" strokeWidth="1.8" />
        <text x="220" y="130" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">θ₁</text>

        <path d="M 248 136 A 50 50 0 0 1 285.2 152.5" fill="none" stroke="var(--accent-primary)" strokeWidth="1.8" />
        <text x="266" y="130" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">θ₁</text>

        <path d="M 248 248 A 62 62 0 0 0 278.7 239.9" fill="none" stroke="var(--status-danger)" strokeWidth="2" />
        <text x="262" y="266" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">θ₂</text>

        <circle cx="248" cy="186" r="4.5" fill="var(--text-primary)" />

        {/* Panneau droit : Formules Snell + Combinaison kt (Diapos 23-24) */}
        <rect x="502" y="10" width="248" height="315" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
        <text x="518" y="35" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13" fontWeight="700">
          Équations clés (Diapos 23–24)
        </text>

        {/* Bloc 1 : Snell */}
        <rect x="516" y="50" width="220" height="114" rx="9" fill="var(--surface-subtle)" stroke="var(--border-subtle)" />
        <text x="528" y="70" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Loi de Snell-Descartes
        </text>
        <text x="626" y="96" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">
          n₁ · sin(θ₁) = n₂ · sin(θ₂)
        </text>
        <text x="626" y="118" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
          sin(θ₂) = (n₁ / n₂) · sin(θ₁)
        </text>
        <text x="528" y="140" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.2">
          • n₂ &gt; n₁ ⇒ θ₂ &lt; θ₁ (rapproché de N)
        </text>
        <text x="528" y="155" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.2">
          • n₁ &gt; n₂ et sin(θ₂) &gt; 1 ⇒ RTI totale
        </text>

        {/* Bloc 2 : Combinaison transparence kt */}
        <rect x="516" y="178" width="220" height="132" rx="9" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeOpacity="0.45" />
        <text x="528" y="198" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
          Transparence &amp; Opacité (Diapo 24)
        </text>
        <text x="626" y="224" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12.2" fontWeight="800">
          I = (1 − kₜ)·I_refl + kₜ·I_trans
        </text>

        {/* Barre visuelle (1 - kt) vs kt */}
        <rect x="530" y="242" width="110" height="20" rx="4" fill="var(--accent-primary)" fillOpacity="0.82" />
        <rect x="642" y="242" width="80" height="20" rx="4" fill="var(--status-danger)" fillOpacity="0.82" />
        <text x="585" y="256" textAnchor="middle" fill="var(--accent-primary-ink)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          1 − kₜ (opacité)
        </text>
        <text x="682" y="256" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
          kₜ (transp.)
        </text>

        <text x="528" y="282" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.2">
          kₜ = 0 → surface opaque
        </text>
        <text x="528" y="298" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.2">
          kₜ = 1 → transparence totale
        </text>
      </svg>
    );
  }

  // ch6-ray-tracing-tree (Diapos 30–31 exact)
  const titleId = `${uid}-title`;
  const arrRay = `${uid}-arr-ray`;
  const arrTrans = `${uid}-arr-tr`;
  const arrShadow = `${uid}-arr-sh`;
  const arrUp = `${uid}-arr-up`;

  return (
    <svg
      role="img"
      aria-labelledby={titleId}
      viewBox="0 0 760 360"
      style={SVG_STYLE}
    >
      <title id={titleId}>
        Scène de lancer de rayons S1 à S4 avec rayons réfléchis R, transmis T, rayon d’ombre et arbre binaire évalué de bas en haut
      </title>
      <defs>
        <marker id={arrRay} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--accent-primary)" />
        </marker>
        <marker id={arrTrans} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--ch-3)" />
        </marker>
        <marker id={arrShadow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-warning)" />
        </marker>
        <marker id={arrUp} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--status-success)" />
        </marker>
      </defs>

      {/* Panneau gauche : Scène géométrique S1..S4 (Diapo 30) */}
      <rect x="10" y="10" width="424" height="340" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="26" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Scène 2D — Tracé de rayon récursif (Diapo 30)
      </text>
      <text x="26" y="51" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.8">
        S₁, S₃ transparentes &amp; réfléchissantes · S₂, S₄ opaques réfléchissantes
      </text>

      <rect x="24" y="62" width="396" height="274" rx="9" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />

      {/* Source de lumière en haut à droite */}
      <g transform="translate(384, 88)">
        <circle cx="0" cy="0" r="10" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2" />
        <line x1="0" y1="-16" x2="0" y2="-13" stroke="var(--status-warning)" strokeWidth="1.6" />
        <line x1="-15" y1="0" x2="-12" y2="0" stroke="var(--status-warning)" strokeWidth="1.6" />
        <line x1="15" y1="0" x2="12" y2="0" stroke="var(--status-warning)" strokeWidth="1.6" />
        <line x1="0" y1="16" x2="0" y2="13" stroke="var(--status-warning)" strokeWidth="1.6" />
        <text x="-4" y="28" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
          Source
        </text>
      </g>

      {/* S4 (haut-centre, opaque réfléchissant) */}
      <polygon
        points="146,84 226,76 232,108 152,116"
        fill="var(--surface-inset)"
        stroke="var(--text-primary)"
        strokeWidth="2"
      />
      <text x="172" y="102" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="800">S₄</text>

      {/* S3 (haut-droite, sphère/ellipse transparente) */}
      <ellipse
        cx="316"
        cy="168"
        rx="42"
        ry="28"
        fill="var(--tint-secondary)"
        stroke="var(--accent-secondary)"
        strokeWidth="2"
      />
      <text x="316" y="160" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="800">S₃</text>

      {/* S2 (gauche, quadrilatère opaque réfléchissant) */}
      <polygon
        points="42,162 96,178 86,252 38,236"
        fill="var(--surface-inset)"
        stroke="var(--text-primary)"
        strokeWidth="2"
      />
      <text x="64" y="212" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="800">S₂</text>

      {/* S1 (triangle transparent et réfléchissant) */}
      <polygon
        points="164,196 248,238 176,294"
        fill="var(--tint-accent)"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
      />
      <text x="192" y="256" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="800">S₁</text>

      {/* Point de vue (bas droite) */}
      <g transform="translate(362, 306)">
        <circle cx="0" cy="0" r="5" fill="var(--text-primary)" />
        <text x="-4" y="18" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
          Point de vue
        </text>
      </g>

      {/* Rayon primaire : Point de vue -> S1 (224, 226) */}
      <line x1="358" y1="304" x2="228" y2="230" stroke="var(--status-danger)" strokeWidth="2.4" />
      <text x="304" y="290" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="10.2" fontWeight="700">
        Rayon primaire
      </text>

      {/* R1 : S1 -> S3 */}
      <line x1="224" y1="226" x2="282" y2="184" stroke="var(--accent-primary)" strokeWidth="2.2" markerEnd={`url(#${arrRay})`} />
      <text x="242" y="198" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">R₁</text>

      {/* T1 : traverse S1 (pointillé) puis va vers S2 */}
      <line x1="224" y1="226" x2="170" y2="222" stroke="var(--ch-3)" strokeWidth="2" strokeDasharray="4 3" />
      <line x1="170" y1="222" x2="94" y2="216" stroke="var(--ch-3)" strokeWidth="2.2" markerEnd={`url(#${arrTrans})`} />
      <text x="128" y="212" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">T₁</text>

      {/* R2 : S2 -> sort en bas */}
      <line x1="90" y1="216" x2="128" y2="318" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrRay})`} />
      <text x="120" y="294" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">R₂</text>

      {/* R3 : S3 -> S4 */}
      <line x1="286" y1="180" x2="206" y2="114" stroke="var(--accent-primary)" strokeWidth="2.2" markerEnd={`url(#${arrRay})`} />
      <text x="254" y="140" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">R₃</text>

      {/* T3 : traverse S3 (pointillé) -> sort à droite */}
      <line x1="286" y1="180" x2="356" y2="176" stroke="var(--ch-3)" strokeWidth="2" strokeDasharray="4 3" />
      <line x1="356" y1="176" x2="408" y2="170" stroke="var(--ch-3)" strokeWidth="2.2" markerEnd={`url(#${arrTrans})`} />
      <text x="384" y="164" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">T₃</text>

      {/* R4 : S4 -> sort haut-droite */}
      <line x1="202" y1="112" x2="262" y2="70" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrRay})`} />
      <text x="248" y="88" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="800">R₄</text>

      {/* Rayon d'ombre : S4 -> Source */}
      <line x1="202" y1="112" x2="368" y2="90" stroke="var(--status-warning)" strokeWidth="1.8" strokeDasharray="5 4" markerEnd={`url(#${arrShadow})`} />
      <text x="298" y="92" fill="var(--status-warning)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
        Rayon d’ombre
      </text>

      {/* Points d'impact */}
      <circle cx="224" cy="226" r="3.5" fill="var(--text-primary)" />
      <circle cx="90" cy="216" r="3.5" fill="var(--text-primary)" />
      <circle cx="286" cy="180" r="3.5" fill="var(--text-primary)" />
      <circle cx="202" cy="112" r="3.5" fill="var(--text-primary)" />

      {/* Panneau droit : Arbre binaire de rayons + Bottom-Up (Diapos 30-31) */}
      <rect x="450" y="10" width="300" height="340" rx="12" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
      <text x="466" y="34" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="13.5" fontWeight="700">
        Arbre binaire de rayons (Diapos 30–31)
      </text>
      <text x="466" y="51" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10.5">
        Fils gauche = Réfléchi (R) · Fils droit = Transmis (T)
      </text>

      {/* Arêtes de l'arbre */}
      {/* S1 -> S3 (R1) et S1 -> S2 (T1) */}
      <line x1="598" y1="88" x2="540" y2="148" stroke="var(--accent-primary)" strokeWidth="2" />
      <line x1="598" y1="88" x2="676" y2="148" stroke="var(--ch-3)" strokeWidth="2" />
      {/* S3 -> S4 (R3) et S3 -> Ø (T3) */}
      <line x1="540" y1="148" x2="498" y2="210" stroke="var(--accent-primary)" strokeWidth="2" />
      <line x1="540" y1="148" x2="584" y2="210" stroke="var(--ch-3)" strokeWidth="1.8" strokeDasharray="4 3" />
      {/* S2 -> Ø (R2) */}
      <line x1="676" y1="148" x2="644" y2="210" stroke="var(--accent-primary)" strokeWidth="1.8" strokeDasharray="4 3" />
      {/* S4 -> Ø (R4) */}
      <line x1="498" y1="210" x2="478" y2="266" stroke="var(--accent-primary)" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* Étiquettes des arêtes */}
      <text x="556" y="114" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">R₁</text>
      <text x="646" y="114" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">T₁</text>
      <text x="506" y="178" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">R₃</text>
      <text x="572" y="178" fill="var(--ch-3)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">T₃</text>
      <text x="648" y="182" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">R₂</text>
      <text x="472" y="242" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">R₄</text>

      {/* Nœuds S1, S3, S2, S4 */}
      <circle cx="598" cy="88" r="19" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="2.3" />
      <text x="598" y="93" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="13.5" fontWeight="800">S₁</text>

      <circle cx="540" cy="148" r="18" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="2.2" />
      <text x="540" y="153" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="800">S₃</text>

      <circle cx="676" cy="148" r="18" fill="var(--surface-subtle)" stroke="var(--text-primary)" strokeWidth="2" />
      <text x="676" y="153" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="800">S₂</text>

      <circle cx="498" cy="210" r="17" fill="var(--surface-subtle)" stroke="var(--text-primary)" strokeWidth="2" />
      <text x="498" y="215" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="800">S₄</text>

      {/* Feuilles Ø (sortie fond) */}
      <text x="584" y="224" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="12">Ø</text>
      <text x="644" y="224" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="12">Ø</text>
      <text x="478" y="280" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="12">Ø</text>

      {/* Flèche ascendante bottom-up à droite */}
      <line x1="726" y1="268" x2="726" y2="96" stroke="var(--status-success)" strokeWidth="2.6" markerEnd={`url(#${arrUp})`} />
      <text
        x="714"
        y="186"
        textAnchor="middle"
        fill="var(--status-success)"
        fontFamily="var(--font-sans)"
        fontSize="10.5"
        fontWeight="700"
        transform="rotate(-90 714 186)"
      >
        Évaluation bottom-up
      </text>

      {/* Bannière explicative en bas */}
      <rect x="466" y="294" width="268" height="44" rx="8" fill="var(--tint-success)" stroke="var(--status-success)" strokeOpacity="0.45" />
      <text x="600" y="312" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
        Parcours ascendant (feuilles → racine S₁)
      </text>
      <text x="600" y="329" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10">
        Chaque contribution fils est atténuée par la distance
      </text>
    </svg>
  );
}
