import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { tokenizeCodeLine } from '../../utils/glslHighlight';
import { LabShell, type LabMetricItem } from './LabShell';

type LabTab = 'raster' | 'gpu';
type GridSize = 6 | 10 | 16;
type RasterShape = 'segment' | 'triangle';
type SsaaLevel = 1 | 2 | 4;
type MeshPreset = 'quad' | 'cube' | 'grid3x3';
type ShaderMode = 'solid' | 'barycentric';

interface Pt2 {
  x: number; // coordonnées normalisées [0, 1] sur la grille
  y: number;
}

/** Distance point -> segment [A, B] en coordonnées grille. */
function distPointToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-9) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

/** Test d'appartenance à un triangle 2D (indépendant de l'orientation CW/CCW). */
function pointInTriangle(
  px: number,
  py: number,
  a: Pt2,
  b: Pt2,
  c: Pt2,
): boolean {
  const s1 = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
  const s2 = (c.x - b.x) * (py - b.y) - (c.y - b.y) * (px - b.x);
  const s3 = (a.x - c.x) * (py - c.y) - (a.y - c.y) * (px - c.x);
  const hasNeg = s1 < 0 || s2 < 0 || s3 < 0;
  const hasPos = s1 > 0 || s2 > 0 || s3 > 0;
  return !(hasNeg && hasPos);
}

interface MeshSpec {
  name: string;
  uniqueVertices: number;
  triangles: number;
  vboPreview: Array<{ idx: number; pos: string; col: string }>;
  iboPreview: Array<{ tri: number; indices: [number, number, number] }>;
}

const MESH_SPECS: Record<MeshPreset, MeshSpec> = {
  quad: {
    name: 'Rectangle (Quad)',
    uniqueVertices: 4,
    triangles: 2,
    vboPreview: [
      { idx: 0, pos: '(-1, -1, 0)', col: '(1, 0, 0)' },
      { idx: 1, pos: '(+1, -1, 0)', col: '(0, 1, 0)' },
      { idx: 2, pos: '(+1, +1, 0)', col: '(0, 0, 1)' },
      { idx: 3, pos: '(-1, +1, 0)', col: '(1, 1, 0)' },
    ],
    iboPreview: [
      { tri: 0, indices: [0, 1, 2] },
      { tri: 1, indices: [0, 2, 3] },
    ],
  },
  cube: {
    name: 'Cube 3D (6 faces)',
    uniqueVertices: 8,
    triangles: 12,
    vboPreview: [
      { idx: 0, pos: '(-1,-1,+1)', col: '(1,0,0)' },
      { idx: 1, pos: '(+1,-1,+1)', col: '(0,1,0)' },
      { idx: 2, pos: '(+1,+1,+1)', col: '(0,0,1)' },
      { idx: 3, pos: '(-1,+1,+1)', col: '(1,1,0)' },
      { idx: 4, pos: '(-1,-1,-1)', col: '(1,0,1)' },
      { idx: 5, pos: '(+1,-1,-1)', col: '(0,1,1)' },
      { idx: 6, pos: '(+1,+1,-1)', col: '(1,1,1)' },
      { idx: 7, pos: '(-1,+1,-1)', col: '(0.5,0.5,1)' },
    ],
    iboPreview: [
      { tri: 0, indices: [0, 1, 2] },
      { tri: 1, indices: [0, 2, 3] },
      { tri: 2, indices: [1, 5, 6] },
      { tri: 3, indices: [1, 6, 2] },
      { tri: 4, indices: [3, 2, 6] },
      { tri: 5, indices: [3, 6, 7] },
    ],
  },
  grid3x3: {
    name: 'Grille 3×3 (9 quads)',
    uniqueVertices: 16,
    triangles: 18,
    vboPreview: [
      { idx: 0, pos: '(0, 0, 0)', col: '(0.2,0.6,1)' },
      { idx: 1, pos: '(1, 0, 0)', col: '(0.3,0.7,0.9)' },
      { idx: 2, pos: '(2, 0, 0)', col: '(0.4,0.8,0.8)' },
      { idx: 4, pos: '(0, 1, 0)', col: '(0.2,0.8,0.6)' },
      { idx: 5, pos: '(1, 1, 0)', col: '(0.4,0.9,0.5)' },
      { idx: 6, pos: '(2, 1, 0)', col: '(0.6,0.9,0.4)' },
    ],
    iboPreview: [
      { tri: 0, indices: [0, 1, 5] },
      { tri: 1, indices: [0, 5, 4] },
      { tri: 2, indices: [1, 2, 6] },
      { tri: 3, indices: [1, 6, 5] },
    ],
  },
};

export interface RasterGpuLabProps {
  meta?: ChapterLabMeta;
}

export default function RasterGpuLab({ meta }: RasterGpuLabProps = {}) {
  const { isDark, getToken } = useTheme();
  const uid = useId();
  const [activeTab, setActiveTab] = useState<LabTab>('raster');

  // --- Onglet 1 : Rastérisation & SSAA ---
  const [gridSize, setGridSize] = useState<GridSize>(6);
  const [shape, setShape] = useState<RasterShape>('segment');
  const [ssaa, setSsaa] = useState<SsaaLevel>(2);
  const [showSubsamples, setShowSubsamples] = useState<boolean>(true);
  // Sommets normalisés [0, 1] (Segment : v0-v1 fidèle à la Diapo 5 ; Triangle : v0-v1-v2)
  const [verts, setVerts] = useState<[Pt2, Pt2, Pt2]>([
    { x: 0.08, y: 0.88 },
    { x: 0.92, y: 0.22 },
    { x: 0.22, y: 0.16 },
  ]);
  const [selectedVert, setSelectedVert] = useState<number>(0);
  const [inspectedCell, setInspectedCell] = useState<{ c: number; r: number }>({ c: 2, r: 3 });

  const dragVertRef = useRef<number | null>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewNoAaRef = useRef<HTMLCanvasElement | null>(null);
  const previewAaRef = useRef<HTMLCanvasElement | null>(null);

  // --- Onglet 2 : VBO/VAO/IBO & Live Fragment Shader ---
  const [meshPreset, setMeshPreset] = useState<MeshPreset>('cube');
  const [hoveredTri, setHoveredTri] = useState<number>(0);
  const [shaderMode, setShaderMode] = useState<ShaderMode>('solid');
  const [colR, setColR] = useState<number>(1.0);
  const [colG, setColG] = useState<number>(0.0);
  const [colB, setColB] = useState<number>(0.0);
  const [brightness, setBrightness] = useState<number>(1.0);
  const shaderCanvasRef = useRef<HTMLCanvasElement | null>(null);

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
    if (activeTab === 'raster') {
      setGridSize(6);
      setShape('segment');
      setSsaa(2);
      setShowSubsamples(true);
      setVerts([
        { x: 0.08, y: 0.88 },
        { x: 0.92, y: 0.22 },
        { x: 0.22, y: 0.16 },
      ]);
      setInspectedCell({ c: 2, r: 3 });
    } else {
      setMeshPreset('cube');
      setHoveredTri(0);
      setShaderMode('solid');
      setColR(1);
      setColG(0);
      setColB(0);
      setBrightness(1);
    }
  };

  // Évalue la couverture d'un pixel (c, r) pour un niveau SSAA k (k×k sous-échantillons)
  const sampleGrid = useMemo(() => {
    const evalPoint = (gx: number, gy: number): boolean => {
      const a = { x: verts[0].x * gridSize, y: verts[0].y * gridSize };
      const b = { x: verts[1].x * gridSize, y: verts[1].y * gridSize };
      if (shape === 'segment') {
        const halfThickness = 0.44;
        return distPointToSegment(gx, gy, a.x, a.y, b.x, b.y) <= halfThickness;
      }
      const c = { x: verts[2].x * gridSize, y: verts[2].y * gridSize };
      return pointInTriangle(gx, gy, a, b, c);
    };

    const computeBuffer = (level: SsaaLevel) => {
      const total = level * level;
      const cells: Array<{ c: number; r: number; hits: number; total: number; cov: number }> = [];
      for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
          let hits = 0;
          for (let sy = 0; sy < level; sy++) {
            for (let sx = 0; sx < level; sx++) {
              const px = c + (sx + 0.5) / level;
              const py = r + (sy + 0.5) / level;
              if (evalPoint(px, py)) hits++;
            }
          }
          cells.push({ c, r, hits, total, cov: hits / total });
        }
      }
      return cells;
    };

    const cells1x = computeBuffer(1);
    const cellsActive = computeBuffer(ssaa);
    const activeCount = cellsActive.filter((cell) => cell.hits > 0).length;
    const partialCount = cellsActive.filter((cell) => cell.hits > 0 && cell.hits < cell.total).length;
    const clampedC = Math.min(gridSize - 1, Math.max(0, inspectedCell.c));
    const clampedR = Math.min(gridSize - 1, Math.max(0, inspectedCell.r));
    const inspected = cellsActive[clampedR * gridSize + clampedC];

    return { cells1x, cellsActive, activeCount, partialCount, inspected, evalPoint };
  }, [verts, gridSize, shape, ssaa, inspectedCell]);

  // Dessin de la grille de rastérisation + aperçus 1:1 (Onglet 1)
  useEffect(() => {
    if (activeTab !== 'raster') return;
    const canvas = gridCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = 360;
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pad = 22;
    const board = cssSize - pad * 2;
    const cellPx = board / gridSize;

    ctx.fillStyle = palette.bgCanvas;
    ctx.fillRect(0, 0, cssSize, cssSize);

    // 1. Remplissage des pixels selon couverture SSAA
    const primRgb: [number, number, number] = isDark ? [52, 211, 153] : [17, 105, 67];
    for (const cell of sampleGrid.cellsActive) {
      const x = pad + cell.c * cellPx;
      const y = pad + cell.r * cellPx;
      if (cell.cov > 0) {
        const alpha = 0.14 + cell.cov * 0.78;
        ctx.fillStyle = `rgba(${primRgb[0]}, ${primRgb[1]}, ${primRgb[2]}, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, cellPx, cellPx);
      }

      // Sous-échantillons à l'intérieur du pixel
      if (showSubsamples && (gridSize <= 10 || ssaa <= 2)) {
        const dotR = gridSize === 6 ? (ssaa === 4 ? 2.1 : 3.2) : gridSize === 10 ? 1.8 : 1.5;
        for (let sy = 0; sy < ssaa; sy++) {
          for (let sx = 0; sx < ssaa; sx++) {
            const gx = cell.c + (sx + 0.5) / ssaa;
            const gy = cell.r + (sy + 0.5) / ssaa;
            const hit = sampleGrid.evalPoint(gx, gy);
            const px = pad + gx * cellPx;
            const py = pad + gy * cellPx;
            ctx.fillStyle = hit ? palette.success : palette.textMuted;
            ctx.globalAlpha = hit ? 0.95 : 0.45;
            ctx.beginPath();
            ctx.arc(px, py, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
    }

    // 2. Quadrillage de la grille de pixels
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1;
    for (let k = 0; k <= gridSize; k++) {
      const p = pad + k * cellPx;
      ctx.beginPath();
      ctx.moveTo(p, pad);
      ctx.lineTo(p, pad + board);
      ctx.moveTo(pad, p);
      ctx.lineTo(pad + board, p);
      ctx.stroke();
    }

    // Indices de colonnes et lignes (pour 6x6 et 10x10)
    if (gridSize <= 10) {
      ctx.fillStyle = palette.textMuted;
      ctx.font = '600 9.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      for (let c = 0; c < gridSize; c++) {
        ctx.fillText(String(c + 1), pad + (c + 0.5) * cellPx, cssSize - 6);
      }
      ctx.textAlign = 'right';
      for (let r = 0; r < gridSize; r++) {
        ctx.fillText(String(gridSize - r), pad - 5, pad + (r + 0.5) * cellPx + 3);
      }
      ctx.textAlign = 'left';
    }

    // 3. Cadre du pixel inspecté
    if (sampleGrid.inspected) {
      const ix = pad + sampleGrid.inspected.c * cellPx;
      const iy = pad + sampleGrid.inspected.r * cellPx;
      ctx.strokeStyle = palette.warning;
      ctx.lineWidth = 2.6;
      ctx.strokeRect(ix + 1, iy + 1, cellPx - 2, cellPx - 2);
    }

    // 4. Primitive vectorielle continue superposée
    const toScreen = (p: Pt2): [number, number] => [pad + p.x * board, pad + p.y * board];
    const p0 = toScreen(verts[0]);
    const p1 = toScreen(verts[1]);
    const p2 = toScreen(verts[2]);

    ctx.strokeStyle = palette.textPrimary;
    ctx.lineWidth = 2.4;
    if (shape === 'segment') {
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.closePath();
      ctx.stroke();
    }

    // Poignées des sommets déplaçables
    const activeVerts = shape === 'segment' ? [p0, p1] : [p0, p1, p2];
    activeVerts.forEach((pt, idx) => {
      const isSel = idx === selectedVert;
      ctx.fillStyle = isSel ? palette.accentPrimary : palette.bgElevated;
      ctx.strokeStyle = palette.accentPrimary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isSel ? palette.bgElevated : palette.accentPrimary;
      ctx.font = '700 9.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`V${idx + 1}`, pt[0], pt[1] + 3.2);
    });
    ctx.textAlign = 'left';

    // 5. Aperçus 1:1 (Sans AA vs SSAA actif)
    const drawMiniPreview = (
      ref: HTMLCanvasElement | null,
      cells: Array<{ c: number; r: number; cov: number }>,
    ) => {
      if (!ref) return;
      const miniCss = 64;
      ref.width = Math.round(miniCss * dpr);
      ref.height = Math.round(miniCss * dpr);
      const mctx = ref.getContext('2d');
      if (!mctx) return;
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.fillStyle = palette.bgCanvas;
      mctx.fillRect(0, 0, miniCss, miniCss);
      const step = miniCss / gridSize;
      for (const cell of cells) {
        if (cell.cov <= 0) continue;
        mctx.fillStyle = `rgba(${primRgb[0]}, ${primRgb[1]}, ${primRgb[2]}, ${(0.12 + cell.cov * 0.88).toFixed(3)})`;
        mctx.fillRect(cell.c * step, cell.r * step, step + 0.4, step + 0.4);
      }
    };

    drawMiniPreview(previewNoAaRef.current, sampleGrid.cells1x);
    drawMiniPreview(previewAaRef.current, sampleGrid.cellsActive);
  }, [activeTab, gridSize, shape, ssaa, showSubsamples, verts, selectedVert, sampleGrid, palette, isDark]);

  // Interactions pointeur sur la grille de rastérisation
  const getNormalizedPointer = (e: ReactPointerEvent<HTMLCanvasElement>): Pt2 => {
    const rect = e.currentTarget.getBoundingClientRect();
    const padRatio = 22 / 360;
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    return {
      x: Math.max(0.02, Math.min(0.98, (rx - padRatio) / (1 - 2 * padRatio))),
      y: Math.max(0.02, Math.min(0.98, (ry - padRatio) / (1 - 2 * padRatio))),
    };
  };

  const handleGridPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedPointer(e);
    const count = shape === 'segment' ? 2 : 3;
    let closest = -1;
    let bestD = 0.085;
    for (let i = 0; i < count; i++) {
      const d = Math.hypot(pt.x - verts[i].x, pt.y - verts[i].y);
      if (d < bestD) {
        bestD = d;
        closest = i;
      }
    }
    if (closest >= 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragVertRef.current = closest;
      setSelectedVert(closest);
    } else {
      // Clic sur un pixel -> inspection couverture
      const c = Math.min(gridSize - 1, Math.max(0, Math.floor(pt.x * gridSize)));
      const r = Math.min(gridSize - 1, Math.max(0, Math.floor(pt.y * gridSize)));
      setInspectedCell({ c, r });
    }
  };

  const handleGridPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedPointer(e);
    if (dragVertRef.current !== null) {
      const idx = dragVertRef.current;
      setVerts((prev) => {
        const next: [Pt2, Pt2, Pt2] = [...prev] as [Pt2, Pt2, Pt2];
        next[idx] = pt;
        return next;
      });
    } else if (e.buttons === 0) {
      const c = Math.min(gridSize - 1, Math.max(0, Math.floor(pt.x * gridSize)));
      const r = Math.min(gridSize - 1, Math.max(0, Math.floor(pt.y * gridSize)));
      setInspectedCell({ c, r });
    }
  };

  const handleGridPointerUp = () => {
    dragVertRef.current = null;
  };

  const nudgeSelectedVert = (dx: number, dy: number) => {
    setVerts((prev) => {
      const next: [Pt2, Pt2, Pt2] = [...prev] as [Pt2, Pt2, Pt2];
      next[selectedVert] = {
        x: Math.max(0.02, Math.min(0.98, prev[selectedVert].x + dx)),
        y: Math.max(0.02, Math.min(0.98, prev[selectedVert].y + dy)),
      };
      return next;
    });
  };

  // --- Calculs VRAM Onglet 2 ---
  const vramStats = useMemo(() => {
    const spec = MESH_SPECS[meshPreset];
    const bytesPerVertex = 24; // vec3 pos (12 o) + vec3 color (12 o)
    const bytesPerIndex = 4; // uint32
    const totalRefs = spec.triangles * 3;
    const withoutIbo = totalRefs * bytesPerVertex;
    const withIbo = spec.uniqueVertices * bytesPerVertex + totalRefs * bytesPerIndex;
    const savedBytes = withoutIbo - withIbo;
    const savedPct = Math.round((savedBytes / withoutIbo) * 100);
    return { spec, totalRefs, withoutIbo, withIbo, savedBytes, savedPct };
  }, [meshPreset]);

  // Code GLSL en direct (fidèle à la Diapo 15)
  const glslSource = useMemo(() => {
    const r = colR.toFixed(2);
    const g = colG.toFixed(2);
    const b = colB.toFixed(2);
    const br = brightness.toFixed(2);
    if (shaderMode === 'solid') {
      return `#version 330 core
uniform float brightness; // = ${br}
out vec3 color;

void main()
{
    vec3 baseColor = vec3(${r}, ${g}, ${b});
    color = clamp(baseColor * brightness, 0.0, 1.0);
}`;
    }
    return `#version 330 core
in vec3 fragColor;        // interpolé depuis le Vertex Shader
uniform float brightness; // = ${br}
out vec3 color;

void main()
{
    // Pondération barycentrique α·R + β·G + γ·B
    color = clamp(fragColor * brightness, 0.0, 1.0);
}`;
  }, [shaderMode, colR, colG, colB, brightness]);

  // Rendu Live du Fragment Shader sur Canvas 2D (Onglet 2)
  useEffect(() => {
    if (activeTab !== 'gpu') return;
    const canvas = shaderCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 240;
    const cssH = 190;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Rendu logiciel du triangle fragment par fragment
    const off = document.createElement('canvas');
    off.width = cssW;
    off.height = cssH;
    const octx = off.getContext('2d');
    if (octx) {
      const img = octx.createImageData(cssW, cssH);
      const d = img.data;
      const bg = isDark ? [13, 18, 26] : [234, 228, 217];
      for (let i = 0; i < cssW * cssH; i++) {
        d[i * 4] = bg[0];
        d[i * 4 + 1] = bg[1];
        d[i * 4 + 2] = bg[2];
        d[i * 4 + 3] = 255;
      }

      const A = { x: cssW * 0.5, y: 24 };
      const B = { x: 30, y: cssH - 26 };
      const C = { x: cssW - 30, y: cssH - 26 };
      const area = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);

      for (let y = 22; y <= cssH - 24; y++) {
        for (let x = 28; x <= cssW - 28; x++) {
          const w0 = ((B.x - x) * (C.y - y) - (B.y - y) * (C.x - x)) / area;
          const w1 = ((C.x - x) * (A.y - y) - (C.y - y) * (A.x - x)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;

          let r: number;
          let g: number;
          let b: number;
          if (shaderMode === 'solid') {
            r = Math.min(1, colR * brightness);
            g = Math.min(1, colG * brightness);
            b = Math.min(1, colB * brightness);
          } else {
            r = Math.min(1, w0 * brightness);
            g = Math.min(1, w1 * brightness);
            b = Math.min(1, w2 * brightness);
          }
          const idx = (y * cssW + x) * 4;
          d[idx] = Math.round(r * 255);
          d[idx + 1] = Math.round(g * 255);
          d[idx + 2] = Math.round(b * 255);
          d[idx + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      ctx.drawImage(off, 0, 0);

      // Étiquettes des sommets en mode barycentrique
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.fillStyle = palette.textSecondary;
      if (shaderMode === 'barycentric') {
        ctx.fillText('v0 (1,0,0)', A.x - 28, 16);
        ctx.fillText('v1 (0,1,0)', 12, cssH - 8);
        ctx.fillText('v2 (0,0,1)', cssW - 72, cssH - 8);
      } else {
        ctx.fillText(`vec3(${colR.toFixed(1)}, ${colG.toFixed(1)}, ${colB.toFixed(1)}) × ${brightness.toFixed(1)}`, 14, 16);
      }
    }
  }, [activeTab, shaderMode, colR, colG, colB, brightness, isDark, palette]);

  const highlightedVertSet = useMemo(() => {
    const tri = vramStats.spec.iboPreview[hoveredTri] ?? vramStats.spec.iboPreview[0];
    return new Set<number>(tri ? tri.indices : []);
  }, [vramStats, hoveredTri]);

  const metrics: LabMetricItem[] =
    activeTab === 'raster'
      ? [
          { label: 'Grille / SSAA', value: `${gridSize}×${gridSize} · ${ssaa}×${ssaa}`, tone: 'accent' },
          { label: 'Pixels actifs', value: `${sampleGrid.activeCount} (${sampleGrid.partialCount} lissés)`, tone: 'default' },
          {
            label: 'Pixel inspecté',
            value: sampleGrid.inspected
              ? `(${sampleGrid.inspected.c + 1},${gridSize - sampleGrid.inspected.r}) : ${sampleGrid.inspected.hits}/${sampleGrid.inspected.total}`
              : '—',
            tone: 'warning',
          },
          {
            label: 'Coût GPU',
            value: `×${ssaa * ssaa} fragments`,
            tone: ssaa === 4 ? 'danger' : ssaa === 2 ? 'warning' : 'success',
          },
        ]
      : [
          { label: 'Sans IBO', value: `${vramStats.withoutIbo} o (${vramStats.totalRefs} som.)`, tone: 'danger' },
          { label: 'Avec IBO', value: `${vramStats.withIbo} o (${vramStats.spec.uniqueVertices} som.)`, tone: 'success' },
          { label: 'Économie VRAM', value: `−${vramStats.savedPct} % (−${vramStats.savedBytes} o)`, tone: 'accent' },
          { label: 'Fragment Shader', value: shaderMode === 'solid' ? 'Couleur unie' : 'Barycentrique', tone: 'default' },
        ];

  const visualNode =
    activeTab === 'raster' ? (
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) auto',
            gap: 'var(--space-3)',
            alignItems: 'start',
          }}
        >
          <canvas
            ref={gridCanvasRef}
            role="img"
            aria-label={`Grille de rastérisation ${gridSize} par ${gridSize} avec SSAA ${ssaa} par ${ssaa}`}
            onPointerDown={handleGridPointerDown}
            onPointerMove={handleGridPointerMove}
            onPointerUp={handleGridPointerUp}
            onPointerCancel={handleGridPointerUp}
            style={{
              inlineSize: '100%',
              maxInlineSize: '360px',
              marginInline: 'auto',
              aspectRatio: '1 / 1',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              cursor: 'crosshair',
              touchAction: 'none',
              display: 'block',
            }}
          />

          {/* Colonne aperçu 1:1 Sans AA vs Avec AA */}
          <div className="stack-sm" style={{ alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <div className="lab-metric-label" style={{ marginBlockEnd: '0.25rem' }}>
                1:1 Sans AA (1×)
              </div>
              <canvas
                ref={previewNoAaRef}
                aria-label="Aperçu échelle 1:1 sans anti-aliasing"
                style={{
                  inlineSize: '64px',
                  blockSize: '64px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  display: 'block',
                }}
              />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div className="lab-metric-label" style={{ marginBlockEnd: '0.25rem' }}>
                1:1 SSAA ({ssaa}×{ssaa})
              </div>
              <canvas
                ref={previewAaRef}
                aria-label={`Aperçu échelle 1:1 avec sur-échantillonnage ${ssaa} par ${ssaa}`}
                style={{
                  inlineSize: '64px',
                  blockSize: '64px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--accent-primary)',
                  display: 'block',
                }}
              />
            </div>
          </div>
        </div>

        {/* Encart mathématique du pixel inspecté */}
        {sampleGrid.inspected && (
          <div
            style={{
              padding: 'var(--space-3)',
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-xs)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <strong style={{ color: 'var(--status-warning)' }}>
                Pixel inspecté (col {sampleGrid.inspected.c + 1}, lig {gridSize - sampleGrid.inspected.r})
              </strong>
              <span className="mono tabular-nums" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                Couverture = {sampleGrid.inspected.hits} / {sampleGrid.inspected.total} (
                {Math.round(sampleGrid.inspected.cov * 100)} %)
              </span>
            </div>
            <div className="mono tabular-nums text-secondary" style={{ marginBlockStart: '0.25rem' }}>
              C_pixel = (1/{sampleGrid.inspected.total}) Σ Cᵢ = {sampleGrid.inspected.cov.toFixed(3)} · C_prim +{' '}
              {(1 - sampleGrid.inspected.cov).toFixed(3)} · C_fond
            </div>
          </div>
        )}
      </div>
    ) : (
      <div className="stack-md">
        {/* Comparateur VBO vs IBO interactif */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Tableau VBO */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3)',
              overflowX: 'auto',
            }}
          >
            <div className="lab-metric-label" style={{ marginBlockEnd: '0.4rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
              VBO (Sommets uniques · 24 o/sommet)
            </div>
            <table style={{ inlineSize: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ color: 'var(--text-muted)', textAlign: 'left' }}>
                  <th style={{ padding: '0.2rem' }}>Idx</th>
                  <th style={{ padding: '0.2rem' }}>pos (loc=0)</th>
                  <th style={{ padding: '0.2rem' }}>col (loc=1)</th>
                </tr>
              </thead>
              <tbody className="mono tabular-nums">
                {vramStats.spec.vboPreview.map((v) => {
                  const hi = highlightedVertSet.has(v.idx);
                  return (
                    <tr
                      key={v.idx}
                      style={{
                        backgroundColor: hi ? 'var(--tint-accent)' : undefined,
                        color: hi ? 'var(--accent-primary)' : 'var(--text-primary)',
                        fontWeight: hi ? 700 : 400,
                      }}
                    >
                      <td style={{ padding: '0.2rem' }}>v{v.idx}</td>
                      <td style={{ padding: '0.2rem' }}>{v.pos}</td>
                      <td style={{ padding: '0.2rem' }}>{v.col}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tableau IBO */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3)',
            }}
          >
            <div className="lab-metric-label" style={{ marginBlockEnd: '0.4rem', color: 'var(--status-warning)', fontWeight: 700 }}>
              IBO / EBO (Cliquez/survolez un triangle)
            </div>
            <div className="stack-sm">
              {vramStats.spec.iboPreview.map((item, idx) => {
                const active = idx === hoveredTri;
                return (
                  <button
                    key={item.tri}
                    type="button"
                    className="btn btn-sm mono tabular-nums"
                    onMouseEnter={() => setHoveredTri(idx)}
                    onFocus={() => setHoveredTri(idx)}
                    onClick={() => setHoveredTri(idx)}
                    aria-pressed={active}
                    style={{
                      justifyContent: 'space-between',
                      backgroundColor: active ? 'var(--tint-warning)' : 'var(--surface-canvas)',
                      borderColor: active ? 'var(--status-warning)' : 'var(--border-subtle)',
                      color: active ? 'var(--status-warning)' : 'var(--text-primary)',
                    }}
                  >
                    <span>Triangle T{item.tri}</span>
                    <span>[{item.indices.join(', ')}]</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Atelier Fragment Shader en direct (Aperçu + Code GLSL #version 330 core) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 'var(--space-3)',
            alignItems: 'stretch',
          }}
        >
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-2)',
            }}
          >
            <div className="lab-metric-label">Sortie Fragment Shader (Framebuffer)</div>
            <canvas
              ref={shaderCanvasRef}
              role="img"
              aria-label={`Sortie du fragment shader GLSL en mode ${shaderMode === 'solid' ? 'couleur unie' : 'interpolation barycentrique'}`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '240px',
                aspectRatio: '240 / 190',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                display: 'block',
              }}
            />
          </div>

          <figure className="code-figure" style={{ marginBlock: 0 }}>
            <figcaption className="code-header">
              <div className="code-header-left">
                <span className="code-lang-badge">GLSL</span>
                <span className="code-title">fragment_shader.frag (Diapo 15)</span>
              </div>
            </figcaption>
            <pre className="code-pre" style={{ fontSize: '0.78rem', paddingBlock: 'var(--space-2)' }}>
              <code>
                {glslSource.split('\n').map((line, idx) => {
                  const tokens = tokenizeCodeLine(line, 'glsl');
                  return (
                    <span key={idx} className="code-line">
                      <span className="code-line-num" aria-hidden="true">
                        {idx + 1}
                      </span>
                      <span className="code-line-text">
                        {tokens.map((tok, tIdx) =>
                          tok.type === 'plain' ? (
                            tok.text
                          ) : (
                            <span key={tIdx} className={`tok-${tok.type}`}>
                              {tok.text}
                            </span>
                          ),
                        )}
                        {'\n'}
                      </span>
                    </span>
                  );
                })}
              </code>
            </pre>
          </figure>
        </div>
      </div>
    );

  const controlsNode =
    activeTab === 'raster' ? (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Primitive vectorielle (Diapos 5 &amp; 6)</span>
          <div className="row-wrap" role="group" aria-label="Type de primitive à rastériser">
            {([
              ['segment', 'Segment (Diapos 5 & 8)'],
              ['triangle', 'Triangle (Diapo 6)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip"
                aria-pressed={shape === val}
                onClick={() => {
                  setShape(val);
                  if (val === 'segment' && selectedVert === 2) setSelectedVert(0);
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Résolution de la grille</span>
          <div className="row-wrap" role="group" aria-label="Taille de la grille">
            {([6, 10, 16] as const).map((g) => (
              <button
                key={g}
                type="button"
                className="toggle-chip mono"
                aria-pressed={gridSize === g}
                onClick={() => setGridSize(g)}
              >
                {g}×{g}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Sur-échantillonnage SSAA (Diapo 7)</span>
          <div className="row-wrap" role="group" aria-label="Niveau de sur-échantillonnage">
            {([
              [1, '1× (Sans AA)'],
              [2, '2×2 (4 éch.)'],
              [4, '4×4 (16 éch.)'],
            ] as const).map(([lvl, lbl]) => (
              <button
                key={lvl}
                type="button"
                className="toggle-chip mono"
                aria-pressed={ssaa === lvl}
                onClick={() => setSsaa(lvl)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <label
            htmlFor={`${uid}-sub`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              id={`${uid}-sub`}
              type="checkbox"
              checked={showSubsamples}
              onChange={(e) => setShowSubsamples(e.target.checked)}
            />
            <span>Afficher les sous-échantillons (vert = couvert)</span>
          </label>
        </div>

        {/* Contrôle clavier des sommets */}
        <div className="lab-control-row">
          <span className="lab-control-label">Déplacement clavier du sommet actif</span>
          <div className="row-wrap">
            {(shape === 'segment' ? [0, 1] : [0, 1, 2]).map((idx) => (
              <button
                key={idx}
                type="button"
                className="toggle-chip mono"
                aria-pressed={selectedVert === idx}
                onClick={() => setSelectedVert(idx)}
              >
                V{idx + 1}
              </button>
            ))}
          </div>
          <div className="row-wrap" style={{ marginBlockStart: '0.25rem' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => nudgeSelectedVert(-0.05, 0)} aria-label="Déplacer le sommet à gauche">
              ← X
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => nudgeSelectedVert(0.05, 0)} aria-label="Déplacer le sommet à droite">
              X →
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => nudgeSelectedVert(0, -0.05)} aria-label="Déplacer le sommet vers le haut">
              ↑ Y
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => nudgeSelectedVert(0, 0.05)} aria-label="Déplacer le sommet vers le bas">
              ↓ Y
            </button>
          </div>
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Maillage comparé (VBO vs VBO+IBO)</span>
          <div className="stack-sm" role="group" aria-label="Choix du maillage GPU">
            {([
              ['quad', 'Rectangle (2 triangles · 4 som.)'],
              ['cube', 'Cube 3D (12 triangles · 8 som.)'],
              ['grid3x3', 'Grille 3×3 (18 triangles · 16 som.)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip"
                style={{ justifyContent: 'flex-start' }}
                aria-pressed={meshPreset === val}
                onClick={() => {
                  setMeshPreset(val);
                  setHoveredTri(0);
                }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Mode Fragment Shader (Diapo 15)</span>
          <div className="row-wrap" role="group" aria-label="Mode du fragment shader">
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={shaderMode === 'solid'}
              onClick={() => setShaderMode('solid')}
            >
              Couleur unie
            </button>
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={shaderMode === 'barycentric'}
              onClick={() => setShaderMode('barycentric')}
            >
              Interpolation barycentrique
            </button>
          </div>
        </div>

        {shaderMode === 'solid' && (
          <>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-r`}>
                <span>Composante Rouge (R)</span>
                <span className="mono tabular-nums">{colR.toFixed(2)}</span>
              </label>
              <input
                id={`${uid}-r`}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={colR}
                onChange={(e) => setColR(Number(e.target.value))}
              />
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-g`}>
                <span>Composante Verte (G)</span>
                <span className="mono tabular-nums">{colG.toFixed(2)}</span>
              </label>
              <input
                id={`${uid}-g`}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={colG}
                onChange={(e) => setColG(Number(e.target.value))}
              />
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-b`}>
                <span>Composante Bleue (B)</span>
                <span className="mono tabular-nums">{colB.toFixed(2)}</span>
              </label>
              <input
                id={`${uid}-b`}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={colB}
                onChange={(e) => setColB(Number(e.target.value))}
              />
            </div>
          </>
        )}

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-br`}>
            <span className="mono">uniform float brightness</span>
            <span className="mono tabular-nums">{brightness.toFixed(2)}</span>
          </label>
          <input
            id={`${uid}-br`}
            type="range"
            min={0.1}
            max={2.0}
            step={0.05}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
          />
        </div>
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Rastérisation, Anti-Aliasing (SSAA), Buffers GPU & Shader GLSL'}
      subtitle={
        meta?.subtitle ??
        'Manipulez la discrétisation vecteur → raster et le sur-échantillonnage uniforme, puis inspectez le gain VRAM de l’IBO et un Fragment Shader GLSL 330 core en direct.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 5–10, 14–15'}
      objectives={
        meta?.objectives ?? [
          'Observer l’aliasing et le lissage SSAA 2×2 / 4×4',
          'Mesurer l’économie VRAM VBO + IBO',
          'Tester un Fragment Shader GLSL 330 core',
        ]
      }
      tabs={[
        { id: 'raster', label: '1. Rastérisation & SSAA' },
        { id: 'gpu', label: '2. VBO / IBO & Live Shader GLSL' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as LabTab)}
      onReset={handleReset}
      visual={visualNode}
      controls={controlsNode}
      metrics={metrics}
      footerNote={
        activeTab === 'raster'
          ? 'Glissez directement les sommets V1, V2 (et V3 en mode Triangle) sur la grille, ou cliquez un pixel pour inspecter son taux de couverture exact k / N.'
          : 'Survolez ou cliquez un triangle dans l’IBO pour mettre en évidence les sommets partagés dans le VBO. Le Fragment Shader débute exactement sur vec3(1, 0, 0) comme à la diapo 15.'
      }
    />
  );
}
