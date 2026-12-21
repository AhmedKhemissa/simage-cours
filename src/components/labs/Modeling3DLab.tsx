import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

type LabTab = 'brep' | 'volumetric';
type AnomalyMode = 'valid' | 'drop-a4' | 'dangling-s6' | 'open-p1';
type WindingMode = 'ccw' | 'cw';
type CsgOp = 'union' | 'inter' | 'diffAB' | 'diffBA';

interface Vertex2D {
  id: string;
  x: number;
  y: number;
}

interface EdgeDef {
  id: string;
  from: string;
  to: string;
}

interface PolyDef {
  id: string;
  edges: string[];
}

interface QuadNode {
  id: string;
  level: number;
  x: number;
  y: number;
  size: number;
  kind: 'empty' | 'full' | 'mixed';
  quadrantIndex?: 1 | 2 | 3 | 4;
  children?: [QuadNode, QuadNode, QuadNode, QuadNode];
}

const INITIAL_VERTICES: Vertex2D[] = [
  { id: 'S1', x: 165, y: 42 },
  { id: 'S2', x: 52, y: 98 },
  { id: 'S3', x: 68, y: 204 },
  { id: 'S4', x: 178, y: 214 },
  { id: 'S5', x: 278, y: 122 },
];

/** Construit un Quadtree 2D avec numérotation horaire 1=HG, 2=HD, 3=BD, 4=BG (Diapo 17). */
function buildQuadtree(
  grid: boolean[][],
  x: number,
  y: number,
  size: number,
  level: number,
  path: string,
  quadrantIndex?: 1 | 2 | 3 | 4,
): QuadNode {
  let allTrue = true;
  let allFalse = true;
  for (let r = y; r < y + size; r++) {
    for (let c = x; c < x + size; c++) {
      if (grid[r][c]) allFalse = false;
      else allTrue = false;
    }
  }
  if (allTrue) {
    return { id: path, level, x, y, size, kind: 'full', quadrantIndex };
  }
  if (allFalse) {
    return { id: path, level, x, y, size, kind: 'empty', quadrantIndex };
  }
  const half = size / 2;
  // Numérotation horaire exacte de la diapo 17 : 1=HG, 2=HD, 3=BD, 4=BG
  const q1 = buildQuadtree(grid, x, y, half, level + 1, `${path}1`, 1);
  const q2 = buildQuadtree(grid, x + half, y, half, level + 1, `${path}2`, 2);
  const q3 = buildQuadtree(grid, x + half, y + half, half, level + 1, `${path}3`, 3);
  const q4 = buildQuadtree(grid, x, y + half, half, level + 1, `${path}4`, 4);
  return {
    id: path,
    level,
    x,
    y,
    size,
    kind: 'mixed',
    quadrantIndex,
    children: [q1, q2, q3, q4],
  };
}

function countQuadStats(node: QuadNode): { leaves: number; internal: number; maxDepth: number } {
  if (!node.children) {
    return { leaves: 1, internal: 0, maxDepth: node.level };
  }
  let leaves = 0;
  let internal = 1;
  let maxDepth = node.level;
  for (const ch of node.children) {
    const s = countQuadStats(ch);
    leaves += s.leaves;
    internal += s.internal;
    if (s.maxDepth > maxDepth) maxDepth = s.maxDepth;
  }
  return { leaves, internal, maxDepth };
}

function makeEmptyGrid8(): boolean[][] {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => false));
}

function makeSlide17Preset(): boolean[][] {
  const g = makeEmptyGrid8();
  // Pixel dans quadrant 3 (BD: x 4..7, y 4..7) -> sous-quadrant 1 (HG: x 4..5, y 4..5) -> 4 (BG: x=4, y=5)
  g[5][4] = true;
  return g;
}

function makeQuad4x4Preset(): boolean[][] {
  const g = makeEmptyGrid8();
  for (let r = 0; r < 4; r++) {
    for (let c = 4; c < 8; c++) g[r][c] = true;
  }
  g[7][0] = true;
  return g;
}

function makeDiagonalPreset(): boolean[][] {
  const g = makeEmptyGrid8();
  for (let i = 0; i < 8; i++) g[i][i] = true;
  return g;
}

export interface Modeling3DLabProps {
  meta?: ChapterLabMeta;
}

export default function Modeling3DLab({ meta }: Modeling3DLabProps = {}) {
  const { isDark, getToken } = useTheme();
  const uid = useId();
  const [activeTab, setActiveTab] = useState<LabTab>('brep');

  // --- Onglet 1 : Tables B-Rep P1/P2 + Normale / Demi-espace ---
  const [verts, setVerts] = useState<Vertex2D[]>(INITIAL_VERTICES);
  const [anomaly, setAnomaly] = useState<AnomalyMode>('valid');
  const [highlightTarget, setHighlightTarget] = useState<{
    kind: 'vertex' | 'edge' | 'poly';
    id: string;
  } | null>(null);
  const dragVertIdxRef = useRef<number | null>(null);
  const brepCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sous-module Normale CCW/CW & test demi-espace
  const [winding, setWinding] = useState<WindingMode>('ccw');
  const [probeX, setProbeX] = useState<number>(2);
  const [probeY, setProbeY] = useState<number>(1);
  const [probeZ, setProbeZ] = useState<number>(1);

  // --- Onglet 2 : Quadtree 8x8 & Mini-CSG ---
  const [qtGrid, setQtGrid] = useState<boolean[][]>(() => makeQuad4x4Preset());
  const [csgOp, setCsgOp] = useState<CsgOp>('diffAB');
  const [csgDx, setCsgDx] = useState<number>(0.42);
  const [csgDy, setCsgDy] = useState<number>(-0.18);
  const csgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const palette = useMemo(() => {
    const sfx = isDark ? '-dark' : '-light';
    return {
      bgCanvas: getToken(`--surface-canvas${sfx}`, isDark ? '#10141b' : '#faf8f4'),
      bgInset: getToken(`--surface-inset${sfx}`, isDark ? '#0b0e14' : '#eae4d9'),
      bgElevated: getToken(`--surface-elevated${sfx}`, isDark ? '#1e2634' : '#ffffff'),
      textPrimary: getToken(`--text-primary${sfx}`, isDark ? '#edf2f7' : '#161d26'),
      textSecondary: getToken(`--text-secondary${sfx}`, isDark ? '#a0aec0' : '#445060'),
      textMuted: getToken(`--text-muted${sfx}`, isDark ? '#8a99ae' : '#576374'),
      borderSubtle: getToken(`--border-subtle${sfx}`, isDark ? '#2c3648' : '#d7d0c3'),
      borderStrong: getToken(`--border-strong${sfx}`, isDark ? '#63738b' : '#7e8896'),
      accentPrimary: getToken(`--accent-primary${sfx}`, isDark ? '#38bdf8' : '#0c5687'),
      accentSecondary: getToken(`--accent-secondary${sfx}`, isDark ? '#2dd4bf' : '#0b6e68'),
      warning: getToken(`--status-warning${sfx}`, isDark ? '#fbbf24' : '#9a5500'),
      danger: getToken(`--status-danger${sfx}`, isDark ? '#f87171' : '#b42318'),
      success: getToken(`--status-success${sfx}`, isDark ? '#34d399' : '#116943'),
    };
  }, [isDark, getToken]);

  const handleReset = () => {
    if (activeTab === 'brep') {
      setVerts(INITIAL_VERTICES);
      setAnomaly('valid');
      setHighlightTarget(null);
      setWinding('ccw');
      setProbeX(2);
      setProbeY(1);
      setProbeZ(1);
    } else {
      setQtGrid(makeQuad4x4Preset());
      setCsgOp('diffAB');
      setCsgDx(0.42);
      setCsgDy(-0.18);
    }
  };

  // Construction des 3 tables B-Rep selon l'anomalie active + évaluation réelle des 4 règles topologiques
  const brepModel = useMemo(() => {
    const activeVerts: Vertex2D[] =
      anomaly === 'dangling-s6'
        ? [...verts, { id: 'S6', x: 295, y: 205 }]
        : [...verts];

    let edges: EdgeDef[] = [
      { id: 'A1', from: 'S1', to: 'S2' },
      { id: 'A2', from: 'S2', to: 'S3' },
      { id: 'A3', from: 'S3', to: 'S4' },
      { id: 'A4', from: 'S4', to: 'S1' },
      { id: 'A5', from: 'S4', to: 'S5' },
      { id: 'A6', from: 'S5', to: 'S1' },
    ];
    let polys: PolyDef[] = [
      { id: 'P1', edges: ['A1', 'A2', 'A3', 'A4'] },
      { id: 'P2', edges: ['A4', 'A5', 'A6'] },
    ];

    if (anomaly === 'drop-a4') {
      edges = edges.filter((e) => e.id !== 'A4');
      polys = [
        { id: 'P1', edges: ['A1', 'A2', 'A3'] },
        { id: 'P2', edges: ['A5', 'A6'] },
      ];
    } else if (anomaly === 'dangling-s6') {
      edges = [...edges, { id: 'A7', from: 'S5', to: 'S6' }];
    } else if (anomaly === 'open-p1') {
      polys = [
        { id: 'P1', edges: ['A1', 'A3', 'A4'] },
        { id: 'P2', edges: ['A4', 'A5', 'A6'] },
      ];
    }

    // Règle 1 : Chaque sommet appartient au moins à 2 arêtes
    const vertDegree = new Map<string, number>();
    for (const v of activeVerts) vertDegree.set(v.id, 0);
    for (const e of edges) {
      vertDegree.set(e.from, (vertDegree.get(e.from) ?? 0) + 1);
      vertDegree.set(e.to, (vertDegree.get(e.to) ?? 0) + 1);
    }
    const failingVerts = activeVerts.filter((v) => (vertDegree.get(v.id) ?? 0) < 2).map((v) => v.id);
    const rule1Ok = failingVerts.length === 0;

    // Règle 2 : Chaque arête appartient au moins à 1 polygone
    const edgePolyCount = new Map<string, number>();
    for (const e of edges) edgePolyCount.set(e.id, 0);
    for (const p of polys) {
      for (const eid of p.edges) {
        edgePolyCount.set(eid, (edgePolyCount.get(eid) ?? 0) + 1);
      }
    }
    const failingEdges = edges.filter((e) => (edgePolyCount.get(e.id) ?? 0) < 1).map((e) => e.id);
    const rule2Ok = failingEdges.length === 0;

    // Règle 3 : Chaque polygone est fermé (chaque sommet incident aux arêtes du polygone y a un degré pair >= 2)
    const openPolys: string[] = [];
    for (const p of polys) {
      const localDeg = new Map<string, number>();
      for (const eid of p.edges) {
        const edge = edges.find((e) => e.id === eid);
        if (!edge) continue;
        localDeg.set(edge.from, (localDeg.get(edge.from) ?? 0) + 1);
        localDeg.set(edge.to, (localDeg.get(edge.to) ?? 0) + 1);
      }
      const closed = p.edges.length >= 3 && Array.from(localDeg.values()).every((d) => d === 2);
      if (!closed) openPolys.push(p.id);
    }
    const rule3Ok = openPolys.length === 0;

    // Règle 4 : Chaque polygone a au moins une arête partagée (appartient à >= 2 polygones)
    const isolatedPolys = polys
      .filter((p) => !p.edges.some((eid) => (edgePolyCount.get(eid) ?? 0) >= 2))
      .map((p) => p.id);
    const rule4Ok = isolatedPolys.length === 0;

    const rules = [
      {
        num: 1,
        label: 'Chaque sommet ∈ au moins 2 arêtes',
        ok: rule1Ok,
        detail: rule1Ok ? 'Tous les sommets ont degré ≥ 2' : `Défaut : ${failingVerts.join(', ')} (degré < 2)`,
      },
      {
        num: 2,
        label: 'Chaque arête ∈ au moins 1 polygone',
        ok: rule2Ok,
        detail: rule2Ok ? 'Aucune arête libre' : `Arête(s) orpheline(s) : ${failingEdges.join(', ')}`,
      },
      {
        num: 3,
        label: 'Chaque polygone est fermé',
        ok: rule3Ok,
        detail: rule3Ok ? 'P1 et P2 forment des cycles fermés' : `Cycle ouvert sur : ${openPolys.join(', ')}`,
      },
      {
        num: 4,
        label: 'Chaque polygone a ≥ 1 arête partagée',
        ok: rule4Ok,
        detail: rule4Ok ? 'A4 est partagée entre P1 et P2' : `Polygone(s) déconnecté(s) : ${isolatedPolys.join(', ')}`,
      },
    ];

    return { activeVerts, edges, polys, rules, edgePolyCount };
  }, [verts, anomaly]);

  // Sous-module Normale CCW/CW & test demi-espace Ax + By + Cz + D
  const planeMath = useMemo(() => {
    // 3 points non colinéaires : P1(2,0,0), P2(0,2,0), P3(0,0,2)
    // En CCW : (P2-P1) x (P3-P1) = (-2,2,0) x (-2,0,2) = (4, 4, 4) -> normalisé entier (1, 1, 1) ou exact (4,4,4)
    const P1 = [2, 0, 0] as const;
    const P2 = winding === 'ccw' ? ([0, 2, 0] as const) : ([0, 0, 2] as const);
    const P3 = winding === 'ccw' ? ([0, 0, 2] as const) : ([0, 2, 0] as const);

    const u = [P2[0] - P1[0], P2[1] - P1[1], P2[2] - P1[2]];
    const v = [P3[0] - P1[0], P3[1] - P1[1], P3[2] - P1[2]];
    const A = u[1] * v[2] - u[2] * v[1];
    const B = u[2] * v[0] - u[0] * v[2];
    const C = u[0] * v[1] - u[1] * v[0];
    const D = -(A * P1[0] + B * P1[1] + C * P1[2]);
    const val = A * probeX + B * probeY + C * probeZ + D;
    const side = val > 0 ? 'Extérieur (> 0)' : val < 0 ? 'Intérieur (< 0)' : 'Sur le plan (= 0)';
    return { P1, P2, P3, A, B, C, D, val, side };
  }, [winding, probeX, probeY, probeZ]);

  // Dessin du Canvas B-Rep P1/P2 (Onglet 1)
  useEffect(() => {
    if (activeTab !== 'brep') return;
    const canvas = brepCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 340;
    const cssH = 248;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = palette.bgCanvas;
    ctx.fillRect(0, 0, cssW, cssH);

    const vMap = new Map(brepModel.activeVerts.map((v) => [v.id, v]));

    // Remplissage P1 et P2 s'ils sont fermés
    const fillPoly = (ids: string[], fill: string) => {
      const pts = ids.map((id) => vMap.get(id)).filter((v): v is Vertex2D => Boolean(v));
      if (pts.length < 3) return;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fill();
    };

    const p1Hi = highlightTarget?.kind === 'poly' && highlightTarget.id === 'P1';
    const p2Hi = highlightTarget?.kind === 'poly' && highlightTarget.id === 'P2';

    if (anomaly !== 'drop-a4' && anomaly !== 'open-p1') {
      fillPoly(
        ['S1', 'S2', 'S3', 'S4'],
        p1Hi
          ? isDark
            ? 'rgba(56, 189, 248, 0.34)'
            : 'rgba(12, 86, 135, 0.25)'
          : isDark
            ? 'rgba(56, 189, 248, 0.14)'
            : 'rgba(12, 86, 135, 0.11)',
      );
    }
    if (anomaly !== 'drop-a4') {
      fillPoly(
        ['S1', 'S4', 'S5'],
        p2Hi
          ? isDark
            ? 'rgba(45, 212, 191, 0.34)'
            : 'rgba(11, 110, 104, 0.25)'
          : isDark
            ? 'rgba(45, 212, 191, 0.14)'
            : 'rgba(11, 110, 104, 0.11)',
      );
    }

    // Arêtes
    for (const edge of brepModel.edges) {
      const a = vMap.get(edge.from);
      const b = vMap.get(edge.to);
      if (!a || !b) continue;
      const shared = (brepModel.edgePolyCount.get(edge.id) ?? 0) >= 2;
      const orphan = (brepModel.edgePolyCount.get(edge.id) ?? 0) === 0;
      const isHi =
        (highlightTarget?.kind === 'edge' && highlightTarget.id === edge.id) ||
        (highlightTarget?.kind === 'poly' &&
          brepModel.polys.find((p) => p.id === highlightTarget.id)?.edges.includes(edge.id));

      ctx.strokeStyle = isHi
        ? palette.warning
        : orphan
          ? palette.danger
          : shared
            ? palette.danger
            : palette.textPrimary;
      ctx.lineWidth = isHi ? 3.8 : shared ? 3 : 2;
      if (orphan) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Étiquette de l'arête
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      ctx.fillStyle = palette.bgElevated;
      ctx.fillRect(mx - 11, my - 9, 22, 16);
      ctx.fillStyle = isHi ? palette.warning : palette.danger;
      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(edge.id, mx, my + 3);
    }

    // Étiquettes P1 et P2
    const s1 = vMap.get('S1');
    const s2 = vMap.get('S2');
    const s3 = vMap.get('S3');
    const s4 = vMap.get('S4');
    const s5 = vMap.get('S5');
    if (s1 && s2 && s3 && s4 && s5) {
      ctx.font = '700 15px Inter, system-ui, sans-serif';
      ctx.fillStyle = palette.accentPrimary;
      ctx.fillText('P1', (s1.x + s2.x + s3.x + s4.x) / 4, (s1.y + s2.y + s3.y + s4.y) / 4 + 5);
      ctx.fillStyle = palette.accentSecondary;
      ctx.fillText('P2', (s1.x + s4.x + s5.x) / 3, (s1.y + s4.y + s5.y) / 3 + 5);
    }

    // Sommets déplaçables
    for (const v of brepModel.activeVerts) {
      const isHi =
        (highlightTarget?.kind === 'vertex' && highlightTarget.id === v.id) ||
        (highlightTarget?.kind === 'edge' &&
          brepModel.edges.some(
            (e) => e.id === highlightTarget.id && (e.from === v.id || e.to === v.id),
          ));
      ctx.fillStyle = isHi ? palette.warning : v.id === 'S6' ? palette.danger : palette.accentPrimary;
      ctx.beginPath();
      ctx.arc(v.x, v.y, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.bgElevated;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = palette.textPrimary;
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(v.id, v.x, v.y - 11);
    }
    ctx.textAlign = 'left';

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.fillText('Glissez S1..S5 pour vérifier la mise à jour sans fissure', 10, cssH - 8);
  }, [activeTab, brepModel, highlightTarget, anomaly, palette, isDark]);

  // Glisser-déposer des sommets S1..S5
  const handleBrepPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 340;
    const y = ((e.clientY - rect.top) / rect.height) * 248;
    let found = -1;
    let bestD = 18;
    verts.forEach((v, idx) => {
      const d = Math.hypot(v.x - x, v.y - y);
      if (d < bestD) {
        bestD = d;
        found = idx;
      }
    });
    if (found >= 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragVertIdxRef.current = found;
      setHighlightTarget({ kind: 'vertex', id: verts[found].id });
    }
  };

  const handleBrepPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragVertIdxRef.current === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(22, Math.min(318, ((e.clientX - rect.left) / rect.width) * 340));
    const y = Math.max(24, Math.min(224, ((e.clientY - rect.top) / rect.height) * 248));
    const idx = dragVertIdxRef.current;
    setVerts((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, x: Math.round(x), y: Math.round(y) } : v)),
    );
  };

  const handleBrepPointerUp = () => {
    dragVertIdxRef.current = null;
  };

  // --- Onglet 2 : Calcul Quadtree & Rendu Mini-CSG ---
  const qtTree = useMemo(() => buildQuadtree(qtGrid, 0, 0, 8, 0, 'R'), [qtGrid]);
  const qtStats = useMemo(() => countQuadStats(qtTree), [qtTree]);

  const toggleQtCell = (r: number, c: number) => {
    setQtGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)),
    );
  };

  // Calcul analytique/discret de l'aire CSG en pourcentage (évite setState dans useEffect)
  const csgFillPct = useMemo(() => {
    let filled = 0;
    const w = 80;
    const h = 60;
    const unit = 18.6;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = (x - w / 2) / unit;
        const ny = (h / 2 - y) / unit;
        const inA = Math.abs(nx + 0.28) <= 0.72 && Math.abs(ny) <= 0.72;
        const inB = (nx - csgDx) ** 2 + (ny - csgDy) ** 2 <= 0.76 ** 2;
        const active =
          csgOp === 'union'
            ? inA || inB
            : csgOp === 'inter'
              ? inA && inB
              : csgOp === 'diffAB'
                ? inA && !inB
                : inB && !inA;
        if (active) filled++;
      }
    }
    return Math.round((filled / (w * h)) * 100);
  }, [csgOp, csgDx, csgDy]);

  useEffect(() => {
    if (activeTab !== 'volumetric') return;
    const canvas = csgCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 240;
    const cssH = 180;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement('canvas');
    off.width = cssW;
    off.height = cssH;
    const octx = off.getContext('2d');
    if (!octx) return;

    const img = octx.createImageData(cssW, cssH);
    const d = img.data;
    const bg = isDark ? [16, 20, 27] : [250, 248, 244];
    const colA = isDark ? [56, 189, 248] : [12, 86, 135];
    const colB = isDark ? [45, 212, 191] : [11, 110, 104];
    const colBoth = isDark ? [251, 191, 36] : [154, 85, 0];

    const cx = cssW / 2;
    const cy = cssH / 2;
    const unit = 56;
    const bx = csgDx;
    const by = csgDy;

    for (let y = 0; y < cssH; y++) {
      for (let x = 0; x < cssW; x++) {
        const nx = (x - cx) / unit;
        const ny = (cy - y) / unit;
        // A : carré centré en (-0.28, 0) de demi-côté 0.72
        const inA = Math.abs(nx + 0.28) <= 0.72 && Math.abs(ny) <= 0.72;
        // B : disque de centre (bx, by) et rayon 0.76
        const inB = (nx - bx) ** 2 + (ny - by) ** 2 <= 0.76 ** 2;

        let active = false;
        if (csgOp === 'union') active = inA || inB;
        else if (csgOp === 'inter') active = inA && inB;
        else if (csgOp === 'diffAB') active = inA && !inB;
        else active = inB && !inA;

        const idx = (y * cssW + x) * 4;
        if (active) {
          const rgb = inA && inB ? colBoth : inA ? colA : colB;
          d[idx] = rgb[0];
          d[idx + 1] = rgb[1];
          d[idx + 2] = rgb[2];
          d[idx + 3] = 255;
        } else {
          d[idx] = bg[0];
          d[idx + 1] = bg[1];
          d[idx + 2] = bg[2];
          d[idx + 3] = 255;
        }
      }
    }

    octx.putImageData(img, 0, 0);
    ctx.drawImage(off, 0, 0);

    // Contours fantômes de A et B pour lire exactement la construction booléenne
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = palette.accentPrimary;
    ctx.strokeRect(cx + (-0.28 - 0.72) * unit, cy - 0.72 * unit, 1.44 * unit, 1.44 * unit);

    ctx.strokeStyle = palette.accentSecondary;
    ctx.beginPath();
    ctx.arc(cx + bx * unit, cy - by * unit, 0.76 * unit, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 10.5px ui-monospace, monospace';
    ctx.fillStyle = palette.accentPrimary;
    ctx.fillText('A (Carré)', 8, 15);
    ctx.fillStyle = palette.accentSecondary;
    ctx.fillText('B (Disque)', cssW - 72, 15);
  }, [activeTab, csgOp, csgDx, csgDy, isDark, palette]);

  // Disposition automatique simple de l'arbre Quadtree SVG (profondeur 0..3)
  const qtSvgNodes = useMemo(() => {
    const nodes: Array<{
      id: string;
      x: number;
      y: number;
      kind: QuadNode['kind'];
      qIdx?: 1 | 2 | 3 | 4;
      parentX?: number;
      parentY?: number;
    }> = [];

    const visit = (
      node: QuadNode,
      xMin: number,
      xMax: number,
      pX?: number,
      pY?: number,
    ) => {
      const cx = (xMin + xMax) / 2;
      const cy = 24 + node.level * 52;
      nodes.push({
        id: node.id,
        x: cx,
        y: cy,
        kind: node.kind,
        qIdx: node.quadrantIndex,
        parentX: pX,
        parentY: pY,
      });
      if (node.children) {
        const span = (xMax - xMin) / 4;
        node.children.forEach((ch, idx) => {
          visit(ch, xMin + idx * span, xMin + (idx + 1) * span, cx, cy);
        });
      }
    };

    visit(qtTree, 8, 252);
    return nodes;
  }, [qtTree]);

  const validRuleCount = brepModel.rules.filter((r) => r.ok).length;

  const metrics: LabMetricItem[] =
    activeTab === 'brep'
      ? [
          {
            label: 'Cohérence B-Rep',
            value: `${validRuleCount} / 4 règles`,
            tone: validRuleCount === 4 ? 'success' : 'danger',
          },
          {
            label: 'Normale N⃗',
            value: `(${planeMath.A}, ${planeMath.B}, ${planeMath.C})`,
            tone: 'accent',
          },
          {
            label: 'f(M) = Ax+By+Cz+D',
            value: `${planeMath.val}`,
            tone: planeMath.val > 0 ? 'danger' : planeMath.val < 0 ? 'success' : 'warning',
          },
          {
            label: 'Verdict demi-espace',
            value: planeMath.side,
            tone: planeMath.val > 0 ? 'danger' : planeMath.val < 0 ? 'success' : 'warning',
          },
        ]
      : [
          { label: 'Pixels bruts', value: '64 pixels (8×8)', tone: 'default' },
          { label: 'Feuilles Quadtree', value: `${qtStats.leaves} feuilles`, tone: 'accent' },
          {
            label: 'Compression QT',
            value: `${Math.round((1 - qtStats.leaves / 64) * 100)} %`,
            tone: qtStats.leaves < 32 ? 'success' : 'warning',
          },
          {
            label: 'Opération CSG',
            value:
              csgOp === 'union'
                ? `A ∪ B (${csgFillPct}%)`
                : csgOp === 'inter'
                  ? `A ∩ B (${csgFillPct}%)`
                  : csgOp === 'diffAB'
                    ? `A \\ B (${csgFillPct}%)`
                    : `B \\ A (${csgFillPct}%)`,
            tone: 'accent',
          },
        ];

  const visualNode =
    activeTab === 'brep' ? (
      <div className="stack-md">
        {/* Figure P1/P2 + 3 Tables liées */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-3)',
            alignItems: 'start',
          }}
        >
          <canvas
            ref={brepCanvasRef}
            role="img"
            aria-label="Polygones P1 et P2 interactifs avec sommets S1 à S5 déplaçables et arêtes A1 à A6"
            onPointerDown={handleBrepPointerDown}
            onPointerMove={handleBrepPointerMove}
            onPointerUp={handleBrepPointerUp}
            onPointerCancel={handleBrepPointerUp}
            style={{
              inlineSize: '100%',
              aspectRatio: '340 / 248',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              cursor: 'grab',
              touchAction: 'none',
              display: 'block',
            }}
          />

          {/* 3 Tables géométriques liées */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 'var(--space-2)',
              fontSize: '0.73rem',
            }}
          >
            {/* Table Sommets */}
            <div
              style={{
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.45rem',
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--accent-primary)', marginBlockEnd: '0.3rem' }}>
                Sommets
              </div>
              <div className="stack-sm" style={{ gap: '0.2rem' }}>
                {brepModel.activeVerts.map((v) => {
                  const active = highlightTarget?.kind === 'vertex' && highlightTarget.id === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className="mono tabular-nums"
                      onMouseEnter={() => setHighlightTarget({ kind: 'vertex', id: v.id })}
                      onMouseLeave={() => setHighlightTarget(null)}
                      onClick={() => setHighlightTarget({ kind: 'vertex', id: v.id })}
                      style={{
                        textAlign: 'left',
                        padding: '0.18rem 0.25rem',
                        minBlockSize: '1.5rem',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        backgroundColor: active ? 'var(--tint-warning)' : 'var(--surface-canvas)',
                        border: `1px solid ${active ? 'var(--status-warning)' : 'var(--border-subtle)'}`,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {v.id}:({Math.round((v.x - 40) / 25)},{Math.round((230 - v.y) / 25)},0)
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Table Arêtes */}
            <div
              style={{
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.45rem',
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--status-danger)', marginBlockEnd: '0.3rem' }}>
                Arêtes
              </div>
              <div className="stack-sm" style={{ gap: '0.2rem' }}>
                {brepModel.edges.map((e) => {
                  const active = highlightTarget?.kind === 'edge' && highlightTarget.id === e.id;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      className="mono"
                      onMouseEnter={() => setHighlightTarget({ kind: 'edge', id: e.id })}
                      onMouseLeave={() => setHighlightTarget(null)}
                      onClick={() => setHighlightTarget({ kind: 'edge', id: e.id })}
                      style={{
                        textAlign: 'left',
                        padding: '0.18rem 0.25rem',
                        minBlockSize: '1.5rem',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        backgroundColor: active ? 'var(--tint-warning)' : 'var(--surface-canvas)',
                        border: `1px solid ${active ? 'var(--status-warning)' : 'var(--border-subtle)'}`,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {e.id}:{e.from},{e.to}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Table Surfaces */}
            <div
              style={{
                backgroundColor: 'var(--surface-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.45rem',
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--accent-secondary)', marginBlockEnd: '0.3rem' }}>
                Surfaces
              </div>
              <div className="stack-sm" style={{ gap: '0.25rem' }}>
                {brepModel.polys.map((p) => {
                  const active = highlightTarget?.kind === 'poly' && highlightTarget.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className="mono"
                      onMouseEnter={() => setHighlightTarget({ kind: 'poly', id: p.id })}
                      onMouseLeave={() => setHighlightTarget(null)}
                      onClick={() => setHighlightTarget({ kind: 'poly', id: p.id })}
                      style={{
                        textAlign: 'left',
                        padding: '0.24rem 0.28rem',
                        minBlockSize: '2.1rem',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        backgroundColor: active ? 'var(--tint-warning)' : 'var(--surface-canvas)',
                        border: `1px solid ${active ? 'var(--status-warning)' : 'var(--border-subtle)'}`,
                        color: 'var(--text-primary)',
                      }}
                    >
                      <strong>{p.id}:</strong> {p.edges.join(',')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 4 vérifications topologiques (Diapo 6) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'var(--space-2)',
          }}
        >
          {brepModel.rules.map((r) => (
            <div
              key={r.num}
              style={{
                padding: '0.5rem 0.65rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: r.ok ? 'var(--tint-success)' : 'var(--tint-danger)',
                border: `1px solid ${r.ok ? 'var(--status-success)' : 'var(--status-danger)'}`,
                fontSize: 'var(--text-xs)',
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  color: r.ok ? 'var(--status-success)' : 'var(--status-danger)',
                }}
              >
                {r.ok ? '✓' : '✗'} Règle {r.num} : {r.label}
              </div>
              <div className="text-secondary" style={{ fontSize: '0.73rem', marginBlockStart: '0.15rem' }}>
                {r.detail}
              </div>
            </div>
          ))}
        </div>

        {/* Sous-module Normale CCW/CW & Test Demi-Espace (Diapos 7–9) */}
        <div
          style={{
            padding: 'var(--space-3)',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.4rem' }}>
            <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)' }}>
              Normale &amp; Test Demi-Espace — P₁(2,0,0), P₂({planeMath.P2.join(',')}), P₃({planeMath.P3.join(',')})
            </strong>
            <span
              className="pill-badge"
              data-tone={planeMath.val > 0 ? 'danger' : planeMath.val < 0 ? 'success' : 'warning'}
            >
              {planeMath.side}
            </span>
          </div>
          <div className="mono tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
            N⃗ = (P₂−P₁) × (P₃−P₁) = ({planeMath.A}, {planeMath.B}, {planeMath.C}) · D = −N⃗·P₁ = {planeMath.D}
          </div>
          <div className="mono tabular-nums text-secondary" style={{ fontSize: 'var(--text-xs)', marginBlockStart: '0.2rem' }}>
            f(M({probeX},{probeY},{probeZ})) = ({planeMath.A})·({probeX}) + ({planeMath.B})·({probeY}) + ({planeMath.C})·({probeZ}) + ({planeMath.D}) ={' '}
            <strong style={{ color: 'var(--text-primary)' }}>{planeMath.val}</strong>
          </div>
        </div>
      </div>
    ) : (
      <div className="stack-md">
        {/* Partie 1 : Grille Quadtree 8x8 + Arbre SVG en direct */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-3)',
            alignItems: 'center',
          }}
        >
          {/* Grille interactive 8x8 avec subdivisions */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
            <div className="lab-metric-label">Grille 8×8 (cliquez pour peindre · sens horaire 1-2-3-4)</div>
            <div
              style={{
                position: 'relative',
                inlineSize: '224px',
                blockSize: '224px',
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gridTemplateRows: 'repeat(8, 1fr)',
                border: '2px solid var(--text-primary)',
                borderRadius: '4px',
                overflow: 'hidden',
                backgroundColor: 'var(--surface-canvas)',
              }}
            >
              {qtGrid.map((row, r) =>
                row.map((val, c) => (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    aria-label={`Cellule ligne ${r + 1} colonne ${c + 1} : ${val ? 'pleine' : 'vide'}`}
                    aria-pressed={val}
                    onClick={() => toggleQtCell(r, c)}
                    style={{
                      minBlockSize: 0,
                      padding: 0,
                      border: '0.5px solid var(--border-subtle)',
                      backgroundColor: val ? 'var(--accent-primary)' : 'transparent',
                      cursor: 'pointer',
                    }}
                  />
                )),
              )}
              {/* Overlay SVG des lignes de subdivision récursive du Quadtree */}
              <svg
                aria-hidden="true"
                viewBox="0 0 8 8"
                style={{
                  position: 'absolute',
                  inset: 0,
                  inlineSize: '100%',
                  blockSize: '100%',
                  pointerEvents: 'none',
                }}
              >
                {(() => {
                  const lines: Array<{ x1: number; y1: number; x2: number; y2: number; lvl: number }> = [];
                  const collect = (n: QuadNode) => {
                    if (n.children) {
                      const midX = n.x + n.size / 2;
                      const midY = n.y + n.size / 2;
                      lines.push({ x1: midX, y1: n.y, x2: midX, y2: n.y + n.size, lvl: n.level });
                      lines.push({ x1: n.x, y1: midY, x2: n.x + n.size, y2: midY, lvl: n.level });
                      n.children.forEach(collect);
                    }
                  };
                  collect(qtTree);
                  const colors = ['var(--status-danger)', 'var(--status-warning)', 'var(--accent-secondary)'];
                  return lines.map((l, idx) => (
                    <line
                      key={idx}
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke={colors[Math.min(l.lvl, 2)]}
                      strokeWidth={l.lvl === 0 ? 0.1 : l.lvl === 1 ? 0.065 : 0.04}
                    />
                  ));
                })()}
              </svg>
            </div>
          </div>

          {/* Arbre Quadtree SVG généré en direct */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="lab-metric-label" style={{ marginBlockEnd: '0.25rem' }}>
              Arbre Quadtree en direct ({qtStats.internal} nœuds internes, {qtStats.leaves} feuilles)
            </div>
            <svg
              role="img"
              viewBox="0 0 260 202"
              aria-label={`Arbre Quadtree de ${qtStats.leaves} feuilles et ${qtStats.internal} nœuds internes`}
              style={{ inlineSize: '100%', blockSize: 'auto', display: 'block' }}
            >
              <title>Arbre hiérarchique Quadtree mis à jour en temps réel</title>
              {qtSvgNodes.map((n) =>
                n.parentX !== undefined && n.parentY !== undefined ? (
                  <line
                    key={`e-${n.id}`}
                    x1={n.parentX}
                    y1={n.parentY + 6}
                    x2={n.x}
                    y2={n.y - 6}
                    stroke="var(--border-strong)"
                    strokeWidth="1"
                  />
                ) : null,
              )}
              {qtSvgNodes.map((n) => (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.kind === 'mixed' ? 6.5 : 5}
                    fill={
                      n.kind === 'full'
                        ? 'var(--accent-primary)'
                        : n.kind === 'empty'
                          ? 'var(--surface-canvas)'
                          : 'var(--status-warning)'
                    }
                    stroke="var(--text-primary)"
                    strokeWidth="1.2"
                  />
                  {n.qIdx && qtSvgNodes.length <= 29 && (
                    <text
                      x={n.x}
                      y={n.y + 15}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontFamily="var(--font-mono)"
                      fontSize="7.5"
                    >
                      {n.qIdx}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Partie 2 : Mini-CSG booléen + Arbre binaire SVG */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-3)',
            alignItems: 'center',
            padding: 'var(--space-3)',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
            <div className="lab-metric-label">Mini-CSG Booléen (A = Carré, B = Disque)</div>
            <canvas
              ref={csgCanvasRef}
              role="img"
              aria-label={`Résultat CSG pour l'opération ${csgOp}`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '240px',
                aspectRatio: '240 / 180',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                display: 'block',
              }}
            />
          </div>

          {/* Arbre binaire CSG synchronisé */}
          <svg
            role="img"
            viewBox="0 0 220 156"
            aria-label={`Arbre binaire CSG correspondant à ${csgOp}`}
            style={{ inlineSize: '100%', maxInlineSize: '230px', marginInline: 'auto', blockSize: 'auto', display: 'block' }}
          >
            <title>Arbre binaire CSG synchronisé</title>
            <line x1="110" y1="42" x2="54" y2="110" stroke="var(--border-strong)" strokeWidth="2" />
            <line x1="110" y1="42" x2="166" y2="110" stroke="var(--border-strong)" strokeWidth="2" />

            <circle cx="110" cy="40" r="20" fill="var(--tint-danger)" stroke="var(--status-danger)" strokeWidth="2.2" />
            <text x="110" y="46" textAnchor="middle" fill="var(--status-danger)" fontFamily="var(--font-mono)" fontSize="18" fontWeight="700">
              {csgOp === 'union' ? '∪' : csgOp === 'inter' ? '∩' : '\\'}
            </text>

            {/* Feuille gauche */}
            <rect
              x="22"
              y="104"
              width="66"
              height="34"
              rx={csgOp === 'diffBA' ? 17 : 6}
              fill={csgOp === 'diffBA' ? 'var(--tint-secondary)' : 'var(--tint-accent)'}
              stroke={csgOp === 'diffBA' ? 'var(--accent-secondary)' : 'var(--accent-primary)'}
              strokeWidth="1.8"
            />
            <text x="55" y="125" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
              {csgOp === 'diffBA' ? 'B (Disque)' : 'A (Carré)'}
            </text>

            {/* Feuille droite */}
            <rect
              x="132"
              y="104"
              width="66"
              height="34"
              rx={csgOp === 'diffBA' ? 6 : 17}
              fill={csgOp === 'diffBA' ? 'var(--tint-accent)' : 'var(--tint-secondary)'}
              stroke={csgOp === 'diffBA' ? 'var(--accent-primary)' : 'var(--accent-secondary)'}
              strokeWidth="1.8"
            />
            <text x="165" y="125" textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-sans)" fontSize="11" fontWeight="700">
              {csgOp === 'diffBA' ? 'A (Carré)' : 'B (Disque)'}
            </text>

            <text x="110" y="152" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9.5">
              {csgOp === 'diffAB' || csgOp === 'diffBA'
                ? 'A \\ B ≠ B \\ A (non commutatif !)'
                : 'Opération commutative'}
            </text>
          </svg>
        </div>
      </div>
    );

  const controlsNode =
    activeTab === 'brep' ? (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Injecter une anomalie topologique (Diapo 6)</span>
          <div className="stack-sm" role="group" aria-label="Scénarios de cohérence topologique">
            {([
              ['valid', 'Configuration valide (P1 + P2)'],
              ['drop-a4', 'Supprimer arête partagée A₄'],
              ['dangling-s6', 'Ajouter sommet pendant S₆'],
              ['open-p1', 'Ouvrir le cycle de P₁ (retirer A₂)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip"
                style={{ justifyContent: 'flex-start' }}
                aria-pressed={anomaly === val}
                onClick={() => setAnomaly(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Orientation du plan (Diapos 7–8)</span>
          <div className="row-wrap" role="group" aria-label="Sens de parcours des sommets">
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={winding === 'ccw'}
              onClick={() => setWinding('ccw')}
            >
              Anti-horaire (CCW)
            </button>
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={winding === 'cw'}
              onClick={() => setWinding('cw')}
            >
              Horaire (CW — inversé)
            </button>
          </div>
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-mx`}>
            <span>Point sonde M — coordonnée x</span>
            <span className="mono tabular-nums">{probeX}</span>
          </label>
          <input
            id={`${uid}-mx`}
            type="range"
            min={-2}
            max={4}
            step={1}
            value={probeX}
            onChange={(e) => setProbeX(Number(e.target.value))}
          />
        </div>
        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-my`}>
            <span>Point sonde M — coordonnée y</span>
            <span className="mono tabular-nums">{probeY}</span>
          </label>
          <input
            id={`${uid}-my`}
            type="range"
            min={-2}
            max={4}
            step={1}
            value={probeY}
            onChange={(e) => setProbeY(Number(e.target.value))}
          />
        </div>
        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-mz`}>
            <span>Point sonde M — coordonnée z</span>
            <span className="mono tabular-nums">{probeZ}</span>
          </label>
          <input
            id={`${uid}-mz`}
            type="range"
            min={-2}
            max={4}
            step={1}
            value={probeZ}
            onChange={(e) => setProbeZ(Number(e.target.value))}
          />
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Préréglages Quadtree 8×8 (Diapo 17)</span>
          <div className="row-wrap">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQtGrid(makeSlide17Preset())}>
              Diapo 17 (1 pixel)
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQtGrid(makeQuad4x4Preset())}>
              Carré 4×4 + 1 px
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQtGrid(makeDiagonalPreset())}>
              Diagonale
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setQtGrid(makeEmptyGrid8())}>
              Vider
            </button>
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Opération booléenne CSG (Diapo 15)</span>
          <div className="row-wrap" role="group" aria-label="Opération booléenne CSG">
            {([
              ['union', 'A ∪ B'],
              ['inter', 'A ∩ B'],
              ['diffAB', 'A \\ B'],
              ['diffBA', 'B \\ A'],
            ] as const).map(([op, lbl]) => (
              <button
                key={op}
                type="button"
                className="toggle-chip mono"
                aria-pressed={csgOp === op}
                onClick={() => setCsgOp(op)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-cdx`}>
            <span>Position X du disque B</span>
            <span className="mono tabular-nums">{csgDx.toFixed(2)}</span>
          </label>
          <input
            id={`${uid}-cdx`}
            type="range"
            min={-1.1}
            max={1.1}
            step={0.05}
            value={csgDx}
            onChange={(e) => setCsgDx(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-cdy`}>
            <span>Position Y du disque B</span>
            <span className="mono tabular-nums">{csgDy.toFixed(2)}</span>
          </label>
          <input
            id={`${uid}-cdy`}
            type="range"
            min={-0.9}
            max={0.9}
            step={0.05}
            value={csgDy}
            onChange={(e) => setCsgDy(Number(e.target.value))}
          />
        </div>
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Tables de Polygones B-Rep, Normales, Quadtree & CSG'}
      subtitle={
        meta?.subtitle ??
        'Testez l’indexation topologique P₁/P₂, vérifiez le sens CCW et le test demi-espace, puis construisez un Quadtree 8×8 et des opérations booléennes CSG.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 5–9, 15, 17'}
      objectives={
        meta?.objectives ?? [
          'Inspecter les 3 tables B-Rep & 4 règles',
          'Vérifier l’orientation CCW vs CW',
          'Construire un Quadtree 1-2-3-4 & un arbre CSG',
        ]
      }
      tabs={[
        { id: 'brep', label: '1. Tables B-Rep & Normale' },
        { id: 'volumetric', label: '2. Quadtree 8×8 & Mini-CSG' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as LabTab)}
      onReset={handleReset}
      visual={visualNode}
      controls={controlsNode}
      metrics={metrics}
      footerNote={
        activeTab === 'brep'
          ? 'Survolez une ligne dans l’une des 3 tables pour la localiser sur la figure P₁/P₂. Testez M(0,0,0) → Intérieur (−8) vs M(2,1,1) → Extérieur (+8) en sens CCW.'
          : 'Un quadrant n’est subdivisé en 4 sous-quadrants (1=HG, 2=HD, 3=BD, 4=BG) que s’il n’est pas homogène. Comparez A \\ B et B \\ A pour vérifier la non-commutativité CSG.'
      }
    />
  );
}
