import { useId } from 'react';

export type Modeling3DDiagramId =
  | 'ch4-polygon-tables'
  | 'ch4-normal-ccw'
  | 'ch4-csg-quadtree';

export interface Modeling3DDiagramProps {
  diagramId: Modeling3DDiagramId;
}

const SVG_BASE_STYLE = {
  inlineSize: '100%',
  maxInlineSize: '46rem',
  blockSize: 'auto',
  display: 'block',
} as const;

export function Modeling3DDiagram({ diagramId }: Modeling3DDiagramProps) {
  const uid = useId().replace(/:/g, '');

  if (diagramId === 'ch4-polygon-tables') {
    const arrLink = `arr-pt-${uid}`;
    return (
      <svg
        role="img"
        viewBox="0 0 760 326"
        style={SVG_BASE_STYLE}
        aria-label="Polygones adjacents P1 et P2 partageant l'arête A4 reliés aux 3 tables géométriques : Sommets, Arêtes et Surfaces"
      >
        <title>
          Tables de polygones B-Rep (Diapo 5) : Polygones P1 et P2 (S1..S5, A1..A6) et leurs 3
          tables géométriques indexées
        </title>
        <defs>
          <marker id={arrLink} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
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

        {/* Figure géométrique P1 / P2 (Diapo 5) */}
        <g transform="translate(22, 22)">
          <rect width="234" height="282" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
          <text x="117" y="24" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
            Maillage P₁ / P₂ (Diapo 5)
          </text>

          {/* Polygone P1 : S1(122,64) S2(44,110) S3(56,204) S4(134,218) */}
          <polygon
            points="122,64 44,110 56,204 134,218"
            fill="var(--tint-accent)"
            stroke="var(--accent-primary)"
            strokeWidth="2"
          />
          {/* Polygone P2 : S1(122,64) S4(134,218) S5(204,132) */}
          <polygon
            points="122,64 134,218 204,132"
            fill="var(--tint-secondary)"
            stroke="var(--accent-secondary)"
            strokeWidth="2"
          />
          {/* Arête partagée A4 surlignée */}
          <line x1="122" y1="64" x2="134" y2="218" stroke="var(--status-danger)" strokeWidth="3.2" />

          {/* Noms des polygones */}
          <text x="86" y="152" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="16" fontWeight="700">
            P₁
          </text>
          <text x="164" y="142" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="16" fontWeight="700">
            P₂
          </text>

          {/* Étiquettes des arêtes (en rouge comme la diapo 5) */}
          <text x="72" y="80" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A₁</text>
          <text x="32" y="162" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A₂</text>
          <text x="88" y="226" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A₃</text>
          <text x="111" y="142" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">A₄</text>
          <text x="174" y="186" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A₅</text>
          <text x="170" y="92" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11" fontWeight="700">A₆</text>

          {/* Sommets S1..S5 */}
          {[
            { id: 'S₁', x: 122, y: 64, dx: 0, dy: -11 },
            { id: 'S₂', x: 44, y: 110, dx: -16, dy: 4 },
            { id: 'S₃', x: 56, y: 204, dx: -16, dy: 12 },
            { id: 'S₄', x: 134, y: 218, dx: 4, dy: 18 },
            { id: 'S₅', x: 204, y: 132, dx: 14, dy: 4 },
          ].map((s) => (
            <g key={s.id}>
              <circle cx={s.x} cy={s.y} r="4.8" fill="var(--text-primary)" />
              <text
                x={s.x + s.dx}
                y={s.y + s.dy}
                textAnchor="middle"
                fill="var(--text-primary)"
                fontFamily="var(--font-mono)"
                fontSize="11.5"
                fontWeight="700"
              >
                {s.id}
              </text>
            </g>
          ))}

          <rect x="12" y="248" width="210" height="24" rx="6" fill="var(--tint-danger)" />
          <text x="117" y="264" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            A₄ partagée entre P₁ et P₂
          </text>
        </g>

        {/* Table 1 : Sommets */}
        <g transform="translate(274, 28)">
          <rect width="144" height="218" rx="9" fill="var(--surface-canvas)" stroke="var(--accent-primary)" strokeWidth="1.8" />
          <rect width="144" height="28" rx="9" fill="var(--tint-accent)" />
          <text x="72" y="18.5" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
            Table des sommets
          </text>
          {['S₁ : x₁, y₁, z₁', 'S₂ : x₂, y₂, z₂', 'S₃ : x₃, y₃, z₃', 'S₄ : x₄, y₄, z₄', 'S₅ : x₅, y₅, z₅'].map(
            (row, idx) => (
              <g key={row} transform={`translate(10, ${38 + idx * 34})`}>
                <rect width="124" height="26" rx="5" fill="var(--surface-elevated)" stroke="var(--border-subtle)" />
                <text x="62" y="17" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11">
                  {row}
                </text>
              </g>
            ),
          )}
        </g>

        {/* Table 2 : Arêtes */}
        <g transform="translate(436, 28)">
          <rect width="136" height="218" rx="9" fill="var(--surface-canvas)" stroke="var(--status-danger)" strokeWidth="1.8" />
          <rect width="136" height="28" rx="9" fill="var(--tint-danger)" />
          <text x="68" y="18.5" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
            Table des arêtes
          </text>
          {[
            { txt: 'A₁ : S₁, S₂', shared: false },
            { txt: 'A₂ : S₂, S₃', shared: false },
            { txt: 'A₃ : S₃, S₄', shared: false },
            { txt: 'A₄ : S₄, S₁', shared: true },
            { txt: 'A₅ : S₄, S₅', shared: false },
            { txt: 'A₆ : S₅, S₁', shared: false },
          ].map((row, idx) => (
            <g key={row.txt} transform={`translate(10, ${36 + idx * 29})`}>
              <rect
                width="116"
                height="23"
                rx="5"
                fill={row.shared ? 'var(--tint-danger)' : 'var(--surface-elevated)'}
                stroke={row.shared ? 'var(--status-danger)' : 'var(--border-subtle)'}
                strokeWidth={row.shared ? '1.5' : '1'}
              />
              <text
                x="58"
                y="15.5"
                textAnchor="middle"
                fill={row.shared ? 'var(--status-danger)' : 'var(--text-primary)'}
                fontFamily="var(--font-mono)"
                fontSize="11"
                fontWeight={row.shared ? '700' : '500'}
              >
                {row.txt}
              </text>
            </g>
          ))}
        </g>

        {/* Table 3 : Surfaces */}
        <g transform="translate(590, 28)">
          <rect width="148" height="218" rx="9" fill="var(--surface-canvas)" stroke="var(--accent-secondary)" strokeWidth="1.8" />
          <rect width="148" height="28" rx="9" fill="var(--tint-secondary)" />
          <text x="74" y="18.5" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-sans)" fontSize="11.5" fontWeight="700">
            Table des surfaces
          </text>
          <g transform="translate(10, 44)">
            <rect width="128" height="58" rx="6" fill="var(--tint-accent)" stroke="var(--accent-primary)" />
            <text x="64" y="22" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
              P₁
            </text>
            <text x="64" y="42" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10.8">
              A₁, A₂, A₃, A₄
            </text>
          </g>
          <g transform="translate(10, 118)">
            <rect width="128" height="58" rx="6" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" />
            <text x="64" y="22" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700">
              P₂
            </text>
            <text x="64" y="42" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10.8">
              A₄, A₅, A₆
            </text>
          </g>
          <text x="74" y="202" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="9.8">
            Indexation indirecte
          </text>
        </g>

        {/* Flèches de chaînage Surfaces -> Arêtes -> Sommets */}
        <line x1="590" y1="138" x2="574" y2="138" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrLink})`} />
        <line x1="436" y1="138" x2="420" y2="138" stroke="var(--accent-primary)" strokeWidth="2" markerEnd={`url(#${arrLink})`} />

        {/* Bandeau des 4 vérifications topologiques (Diapo 6) */}
        <rect x="274" y="256" width="464" height="48" rx="9" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
        <text x="288" y="274" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
          4 vérifications de cohérence (Diapo 6) :
        </text>
        <text x="288" y="292" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.2">
          1. Sommet ≥ 2 arêtes · 2. Arête ≥ 1 polygone · 3. Polygone fermé · 4. ≥ 1 arête partagée
        </text>
      </svg>
    );
  }

  if (diagramId === 'ch4-normal-ccw') {
    const arrN = `arr-norm-${uid}`;
    const arrVec = `arr-vec-${uid}`;
    const arrCcw = `arr-ccw-${uid}`;

    return (
      <svg
        role="img"
        viewBox="0 0 760 318"
        style={SVG_BASE_STYLE}
        aria-label="Orientation anti-horaire CCW d'une surface, vecteur normal sortant N et test des demi-espaces intérieur et extérieur"
      >
        <title>
          Vecteur normal sortant en sens anti-horaire (Diapos 7–8) et test intérieur/extérieur
          Ax + By + Cz + D sur un cube (Diapo 9)
        </title>
        <defs>
          <marker id={arrN} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
          <marker id={arrVec} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-secondary)" />
          </marker>
          <marker id={arrCcw} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--status-warning)" />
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

        {/* Panneau gauche : Sens anti-horaire & Produit vectoriel (Diapos 7–8) */}
        <g transform="translate(22, 22)">
          <rect width="356" height="274" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
          <text x="16" y="24" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
            1. Sens anti-horaire (CCW) &amp; Normale N⃗
          </text>

          {/* Plan incliné */}
          <polygon
            points="58,154 274,174 316,118 118,100"
            fill="var(--tint-accent)"
            stroke="var(--accent-primary)"
            strokeWidth="1.8"
          />

          {/* Vecteurs P2-P1 et P3-P1 */}
          <line x1="112" y1="150" x2="246" y2="162" stroke="var(--accent-secondary)" strokeWidth="2.4" markerEnd={`url(#${arrVec})`} />
          <line x1="112" y1="150" x2="156" y2="112" stroke="var(--accent-secondary)" strokeWidth="2.4" markerEnd={`url(#${arrVec})`} />

          {/* Points P1, P2, P3 */}
          <circle cx="112" cy="150" r="4.8" fill="var(--text-primary)" />
          <circle cx="252" cy="162" r="4.8" fill="var(--text-primary)" />
          <circle cx="160" cy="109" r="4.8" fill="var(--text-primary)" />
          <text x="94" y="160" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">P₁</text>
          <text x="260" y="170" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">P₂</text>
          <text x="166" y="104" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">P₃</text>

          {/* Arc CCW */}
          <path
            d="M 218 144 A 40 16 0 0 0 184 126"
            fill="none"
            stroke="var(--status-warning)"
            strokeWidth="2.2"
            markerEnd={`url(#${arrCcw})`}
          />
          <text x="224" y="132" fill="var(--status-warning)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
            CCW (vu de l&apos;ext.)
          </text>

          {/* Normale N sortante + angle droit */}
          <line x1="112" y1="150" x2="112" y2="48" stroke="var(--accent-primary)" strokeWidth="3" markerEnd={`url(#${arrN})`} />
          <polyline points="112,136 126,137 126,151" fill="none" stroke="var(--text-primary)" strokeWidth="1.4" />
          <text x="122" y="56" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="12.5" fontWeight="700">
            N⃗ = (A, B, C)
          </text>
          <text x="122" y="72" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.2">
            Pointe vers l&apos;extérieur
          </text>

          {/* Formules encadrées */}
          <rect x="14" y="196" width="328" height="64" rx="8" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
          <text x="178" y="216" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
            N⃗ = (P₂ − P₁) × (P₃ − P₁)
          </text>
          <text x="178" y="235" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="11">
            Plan : Ax + By + Cz + D = 0
          </text>
          <text x="178" y="252" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">
            avec D = −(N⃗ · P₁) = −(Ax₁ + By₁ + Cz₁)
          </text>
        </g>

        {/* Panneau droit : Cube & Test demi-espaces (Diapo 9) */}
        <g transform="translate(394, 22)">
          <rect width="344" height="274" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
          <text x="16" y="24" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
            2. Test Intérieur / Extérieur (Diapo 9)
          </text>

          {/* Plan séparateur vertical translucide (prolongement de la face droite du cube) */}
          <line x1="210" y1="42" x2="210" y2="196" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="5 4" />
          <rect x="214" y="44" width="114" height="22" rx="6" fill="var(--tint-danger)" />
          <text x="271" y="59" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            f(M) &gt; 0 · Extérieur
          </text>
          <rect x="24" y="44" width="118" height="22" rx="6" fill="var(--tint-success)" />
          <text x="83" y="59" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            f(M) &lt; 0 · Intérieur
          </text>

          {/* Cube 3D */}
          <g transform="translate(76, 84)">
            {/* Arêtes cachées pointillées */}
            <line x1="32" y1="0" x2="32" y2="74" stroke="var(--text-muted)" strokeWidth="1.3" strokeDasharray="4 3" />
            <line x1="32" y1="74" x2="0" y2="100" stroke="var(--text-muted)" strokeWidth="1.3" strokeDasharray="4 3" />
            <line x1="32" y1="74" x2="134" y2="74" stroke="var(--text-muted)" strokeWidth="1.3" strokeDasharray="4 3" />

            {/* Face droite grisée (plan testé) */}
            <polygon
              points="102,26 134,0 134,74 102,100"
              fill="var(--tint-accent-strong)"
              stroke="var(--accent-primary)"
              strokeWidth="2"
            />
            {/* Faces avant & haut */}
            <polygon points="0,26 102,26 102,100 0,100" fill="none" stroke="var(--text-primary)" strokeWidth="1.8" />
            <polygon points="0,26 32,0 134,0 102,26" fill="none" stroke="var(--text-primary)" strokeWidth="1.8" />

            {/* Normale sortante sur la face droite */}
            <line x1="118" y1="50" x2="188" y2="50" stroke="var(--accent-primary)" strokeWidth="2.8" markerEnd={`url(#${arrN})`} />
            <text x="164" y="42" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
              N⃗
            </text>

            {/* Point P2 (intérieur) */}
            <circle cx="58" cy="64" r="5.2" fill="var(--status-success)" />
            <text x="58" y="84" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
              P₂ (Int.)
            </text>

            {/* Point P1 (extérieur) */}
            <circle cx="204" cy="76" r="5.2" fill="var(--status-danger)" />
            <text x="204" y="96" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
              P₁ (Ext.)
            </text>
          </g>

          {/* Tableau de décision */}
          <rect x="14" y="196" width="316" height="64" rx="8" fill="var(--surface-inset)" stroke="var(--border-subtle)" />
          <text x="28" y="216" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10.8" fontWeight="700">
            Ax + By + Cz + D &gt; 0  ⇒  Extérieur (côté N⃗)
          </text>
          <text x="28" y="234" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="10.8" fontWeight="700">
            Ax + By + Cz + D &lt; 0  ⇒  Intérieur (opposé N⃗)
          </text>
          <text x="28" y="252" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10.5">
            Ax + By + Cz + D = 0  ⇒  Point sur le plan
          </text>
        </g>
      </svg>
    );
  }

  // ch4-csg-quadtree (Diapos 15 & 17)
  const arrQt = `arr-qt-${uid}`;
  return (
    <svg
      role="img"
      viewBox="0 0 760 334"
      style={SVG_BASE_STYLE}
      aria-label="Modélisation volumique : Arbre booléen CSG (Diapo 15) et Quadtree 2D numérotation horaire 1-2-3-4 (Diapo 17)"
    >
      <title>
        Arbre CSG (Cube inter Sphère moins 3 Cylindres, Diapo 15) et Quadtree 2D avec chemin
        3 → 1 → 4 → 2 (Diapo 17)
      </title>
      <defs>
        <marker id={arrQt} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
        </marker>
      </defs>

      <rect
        x="8"
        y="8"
        width="744"
        height="318"
        rx="14"
        fill="var(--surface-elevated)"
        stroke="var(--border-subtle)"
      />

      {/* Panneau gauche : Arbre CSG (Diapo 15) */}
      <g transform="translate(20, 20)">
        <rect width="348" height="294" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
        <text x="14" y="22" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
          Arbre CSG — Opérations booléennes (Diapo 15)
        </text>

        {/* Arêtes de l'arbre CSG */}
        <g stroke="var(--border-strong)" strokeWidth="1.8">
          {/* Racine \ -> ∩ et ∪ */}
          <line x1="174" y1="62" x2="96" y2="118" />
          <line x1="174" y1="62" x2="246" y2="118" />
          {/* ∩ -> Cube et Sphère */}
          <line x1="96" y1="118" x2="54" y2="182" />
          <line x1="96" y1="118" x2="136" y2="182" />
          {/* ∪1 -> CylX et ∪2 */}
          <line x1="246" y1="118" x2="206" y2="182" />
          <line x1="246" y1="118" x2="288" y2="182" />
          {/* ∪2 -> CylY et CylZ */}
          <line x1="288" y1="182" x2="256" y2="238" />
          <line x1="288" y1="182" x2="318" y2="238" />
        </g>

        {/* Nœud racine : Différence \ */}
        <circle cx="174" cy="62" r="18" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeWidth="2.2" />
        <text x="174" y="68" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="16" fontWeight="700">
          \
        </text>
        <text x="200" y="56" fill="var(--status-danger)" fontFamily="var(--font-sans)" fontSize="10" fontWeight="700">
          Différence (non comm.)
        </text>

        {/* Nœud Intersection ∩ */}
        <circle cx="96" cy="118" r="16" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="2" />
        <text x="96" y="124" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
          ∩
        </text>

        {/* Nœud Union 1 ∪ */}
        <circle cx="246" cy="118" r="16" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="2" />
        <text x="246" y="124" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
          ∪
        </text>

        {/* Nœud Union 2 ∪ */}
        <circle cx="288" cy="182" r="15" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="2" />
        <text x="288" y="187" textAnchor="middle" fill="var(--status-success)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="700">
          ∪
        </text>

        {/* Feuilles primitives */}
        <g transform="translate(24, 168)">
          <rect width="60" height="30" rx="6" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeWidth="1.5" />
          <text x="30" y="19" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
            Cube
          </text>
        </g>
        <g transform="translate(106, 168)">
          <rect width="60" height="30" rx="15" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="1.5" />
          <text x="30" y="19" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="10.5" fontWeight="700">
            Sphère
          </text>
        </g>
        <g transform="translate(178, 168)">
          <rect width="56" height="30" rx="8" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="1.5" />
          <text x="28" y="19" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            Cyl_X
          </text>
        </g>
        <g transform="translate(226, 224)">
          <rect width="54" height="28" rx="8" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="1.5" />
          <text x="27" y="18" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            Cyl_Y
          </text>
        </g>
        <g transform="translate(288, 224)">
          <rect width="52" height="28" rx="8" fill="var(--tint-success)" stroke="var(--status-success)" strokeWidth="1.5" />
          <text x="26" y="18" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-mono)" fontSize="10" fontWeight="700">
            Cyl_Z
          </text>
        </g>

        {/* Formule CSG */}
        <rect x="12" y="260" width="324" height="24" rx="6" fill="var(--surface-inset)" />
        <text x="174" y="276" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10">
          (Cube ∩ Sphère) \ (Cyl_X ∪ (Cyl_Y ∪ Cyl_Z))
        </text>
      </g>

      {/* Panneau droit : Quadtree 2D (Diapo 17) */}
      <g transform="translate(382, 20)">
        <rect width="358" height="294" rx="10" fill="var(--surface-canvas)" stroke="var(--border-subtle)" />
        <text x="14" y="22" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="12.5" fontWeight="700">
          Quadtree 2D — Numérotation horaire 1-2-3-4 (Diapo 17)
        </text>

        {/* Carré spatial 144x144 (subdivisé selon chemin 3 -> 1 -> 4 -> 2) */}
        <g transform="translate(18, 48)">
          <rect width="144" height="144" fill="var(--surface-elevated)" stroke="var(--text-primary)" strokeWidth="2" />
          {/* Niveau 1 : 4 quadrants de 72x72 */}
          <line x1="72" y1="0" x2="72" y2="144" stroke="var(--accent-primary)" strokeWidth="1.8" />
          <line x1="0" y1="72" x2="144" y2="72" stroke="var(--accent-primary)" strokeWidth="1.8" />
          <text x="36" y="42" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="700">1</text>
          <text x="108" y="42" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="700">2</text>
          <text x="36" y="114" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="700">4</text>

          {/* Quadrant 3 (72..144, 72..144) subdivisé en 4 de 36x36 */}
          <rect x="72" y="72" width="72" height="72" fill="var(--tint-accent)" fillOpacity="0.45" />
          <line x1="108" y1="72" x2="108" y2="144" stroke="var(--accent-secondary)" strokeWidth="1.5" />
          <line x1="72" y1="108" x2="144" y2="108" stroke="var(--accent-secondary)" strokeWidth="1.5" />
          <text x="126" y="95" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">2</text>
          <text x="126" y="130" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">3</text>
          <text x="90" y="130" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">4</text>

          {/* Sous-quadrant 3.1 (72..108, 72..108) subdivisé en 4 de 18x18 */}
          <line x1="90" y1="72" x2="90" y2="108" stroke="var(--status-warning)" strokeWidth="1.2" />
          <line x1="72" y1="90" x2="108" y2="90" stroke="var(--status-warning)" strokeWidth="1.2" />

          {/* Sous-sous-quadrant 3.1.4 (72..90, 90..108) subdivisé en 4 de 9x9 ; pixel 2 grisé (81..90, 90..99) */}
          <line x1="81" y1="90" x2="81" y2="108" stroke="var(--text-primary)" strokeWidth="0.9" />
          <line x1="72" y1="99" x2="90" y2="99" stroke="var(--text-primary)" strokeWidth="0.9" />
          <rect x="81" y="90" width="9" height="9" fill="var(--status-danger)" />

          {/* Indication sens horaire */}
          <text x="72" y="164" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-mono)" fontSize="10">
            1=HG · 2=HD · 3=BD · 4=BG
          </text>
          <text x="72" y="180" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="10.5" fontWeight="700">
            Pixel cible : 3 → 1 → 4 → 2
          </text>
        </g>

        {/* Arbre de 4 nœuds [1|2|3|4] à droite */}
        <g transform="translate(184, 46)">
          {[
            { lvl: 'Niv. 0', active: 2, y: 0, isLeaf: false },
            { lvl: 'Niv. 1', active: 0, y: 54, isLeaf: false },
            { lvl: 'Niv. 2', active: 3, y: 108, isLeaf: false },
            { lvl: 'Niv. 3', active: 1, y: 162, isLeaf: true },
          ].map((node, idx, arr) => (
            <g key={node.lvl}>
              <text x="0" y={node.y + 18} fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
                {node.lvl}
              </text>
              {[0, 1, 2, 3].map((slot) => {
                const isActive = slot === node.active;
                return (
                  <g key={slot} transform={`translate(${42 + slot * 28}, ${node.y})`}>
                    <rect
                      width="28"
                      height="26"
                      fill={
                        isActive
                          ? node.isLeaf
                            ? 'var(--status-danger)'
                            : 'var(--tint-accent-strong)'
                          : 'var(--surface-elevated)'
                      }
                      stroke={isActive ? 'var(--accent-primary)' : 'var(--border-strong)'}
                      strokeWidth={isActive ? '1.8' : '1.2'}
                    />
                    <text
                      x="14"
                      y="17"
                      textAnchor="middle"
                      fill={
                        isActive && node.isLeaf
                          ? '#ffffff'
                          : isActive
                            ? 'var(--accent-primary)'
                            : 'var(--text-secondary)'
                      }
                      fontFamily="var(--font-mono)"
                      fontSize="11"
                      fontWeight={isActive ? '700' : '500'}
                    >
                      {slot + 1}
                    </text>
                  </g>
                );
              })}
              {/* Flèche vers le niveau suivant */}
              {idx < arr.length - 1 && (
                <line
                  x1={42 + node.active * 28 + 14}
                  y1={node.y + 26}
                  x2={42 + 56}
                  y2={arr[idx + 1].y - 3}
                  stroke="var(--accent-primary)"
                  strokeWidth="1.6"
                  markerEnd={`url(#${arrQt})`}
                />
              )}
            </g>
          ))}
        </g>

        <rect x="12" y="260" width="334" height="24" rx="6" fill="var(--surface-inset)" />
        <text x="179" y="276" textAnchor="middle" fill="var(--text-secondary)" fontFamily="var(--font-sans)" fontSize="10.2">
          Subdivision récursive si non homogène → 4 nœuds au lieu de 256 pixels
        </text>
      </g>
    </svg>
  );
}
