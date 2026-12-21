import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Eye,
  Pause,
  Play,
  Scissors,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
} from 'lucide-react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

interface VisibilityLabProps {
  meta?: ChapterLabMeta;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface TriangleDef {
  id: 'T1' | 'T2';
  label: string;
  vertices: [Vec3, Vec3, Vec3];
}

interface PlaneEq {
  A: number;
  B: number;
  C: number;
  D: number;
  dzDx: number;
  dzDy: number;
}

interface ScanEvent {
  stepIndex: number;
  triId: 'T1' | 'T2';
  x: number;
  y: number;
  z: number;
  prevScanZ: number | null;
  dzDx: number;
  zBefore: number;
  accepted: boolean;
  zAfter: number;
  ownerAfter: 'T1' | 'T2' | null;
}

const GRID_SIZE = 10;

const ZBUFFER_PRESETS: Record<
  'overlapping' | 'intersecting',
  { label: string; description: string; T1: TriangleDef; T2: TriangleDef }
> = {
  overlapping: {
    label: 'Triangles superposés',
    description: 'T₁ est partout plus proche que T₂ dans la zone commune.',
    T1: {
      id: 'T1',
      label: 'Triangle T₁ (proche)',
      vertices: [
        { x: 1.1, y: 1.2, z: 2.2 },
        { x: 8.2, y: 2.6, z: 4.3 },
        { x: 2.3, y: 8.5, z: 3.1 },
      ],
    },
    T2: {
      id: 'T2',
      label: 'Triangle T₂ (profond)',
      vertices: [
        { x: 2.4, y: 1.8, z: 6.4 },
        { x: 8.9, y: 4.9, z: 5.0 },
        { x: 3.5, y: 8.9, z: 7.0 },
      ],
    },
  },
  intersecting: {
    label: 'Triangles sécants en 3D',
    description: 'T₁ et T₂ se traversent en 3D : aucun tri global n’existe sans découpage, mais le Z-Buffer résout chaque pixel.',
    T1: {
      id: 'T1',
      label: 'Triangle T₁ (incliné →)',
      vertices: [
        { x: 1.0, y: 1.3, z: 1.8 },
        { x: 8.8, y: 3.1, z: 7.8 },
        { x: 1.8, y: 8.7, z: 2.4 },
      ],
    },
    T2: {
      id: 'T2',
      label: 'Triangle T₂ (incliné ←)',
      vertices: [
        { x: 8.9, y: 1.5, z: 1.8 },
        { x: 1.1, y: 4.8, z: 7.8 },
        { x: 8.2, y: 8.8, z: 2.4 },
      ],
    },
  },
};

function computePlane(vertices: [Vec3, Vec3, Vec3], flipNormal: boolean): PlaneEq {
  const [p0, p1, p2] = vertices;
  const ux = p1.x - p0.x;
  const uy = p1.y - p0.y;
  const uz = p1.z - p0.z;
  const vx = p2.x - p0.x;
  const vy = p2.y - p0.y;
  const vz = p2.z - p0.z;

  let A = uy * vz - uz * vy;
  let B = uz * vx - ux * vz;
  let C = ux * vy - uy * vx;

  // Normalise de sorte que C > 0 par défaut (face avant en projection, diapo 5),
  // puis inverse le signe si l'utilisateur retourne la face en face arrière (C <= 0).
  const len = Math.hypot(A, B, C) || 1;
  const sign = (C < 0 ? -1 : 1) * (flipNormal ? -1 : 1);
  A = (A / len) * sign;
  B = (B / len) * sign;
  C = (C / len) * sign;
  const D = -(A * p0.x + B * p0.y + C * p0.z);

  return {
    A,
    B,
    C,
    D,
    dzDx: -A / C,
    dzDy: -B / C,
  };
}

function pointInTriangle2D(px: number, py: number, [a, b, c]: [Vec3, Vec3, Vec3]): boolean {
  const s1 = (px - b.x) * (a.y - b.y) - (a.x - b.x) * (py - b.y);
  const s2 = (px - c.x) * (b.y - c.y) - (b.x - c.x) * (py - c.y);
  const s3 = (px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y);
  const hasNeg = s1 < 0 || s2 < 0 || s3 < 0;
  const hasPos = s1 > 0 || s2 > 0 || s3 > 0;
  return !(hasNeg && hasPos);
}

function setupHiDpiCanvas(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetW = Math.round(cssWidth * dpr);
  const targetH = Math.round(cssHeight * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// =============================================================================
// Données géométriques exactes de la scène BSP 2D (Diapo 21 : 5 segments 1..5)
// =============================================================================
interface BspSegment {
  id: 1 | 2 | 3 | 4 | 5;
  a: { x: number; y: number };
  b: { x: number; y: number };
  colorToken: string;
  fallbackColor: string;
}

const BSP_SEGMENTS: BspSegment[] = [
  { id: 1, a: { x: 1.8, y: 1.8 }, b: { x: 5.6, y: 8.6 }, colorToken: '--accent-primary', fallbackColor: '#0c5687' },
  { id: 2, a: { x: 4.8, y: 5.4 }, b: { x: 8.8, y: 2.8 }, colorToken: '--accent-secondary', fallbackColor: '#0b6e68' },
  { id: 3, a: { x: 1.1, y: 4.6 }, b: { x: 2.8, y: 7.7 }, colorToken: '--ch-3', fallbackColor: '#5b3e96' },
  { id: 4, a: { x: 5.4, y: 2.2 }, b: { x: 8.3, y: 1.7 }, colorToken: '--status-success', fallbackColor: '#116943' },
  { id: 5, a: { x: 6.2, y: 6.3 }, b: { x: 8.9, y: 7.8 }, colorToken: '--status-warning', fallbackColor: '#9a5500' },
];

const BSP_CAMERA_PRESETS = [
  { id: 'top', label: 'Haut (Diapo 21)', x: 5.2, y: 0.9 },
  { id: 'br', label: 'Bas-droite', x: 8.6, y: 8.8 },
  { id: 'left', label: 'Gauche', x: 0.8, y: 6.0 },
] as const;

/** Fonction signée du plan 1 : > 0 côté droit (segments 2, 4, 5), < 0 côté gauche (segment 3). */
function sideOfPlane1(px: number, py: number): number {
  return (px - 1.8) * 6.8 - (py - 1.8) * 3.8;
}

/** Fonction signée du plan 2 : > 0 côté haut-gauche (segment 4), < 0 côté bas-droite (segment 5). */
function sideOfPlane2(px: number, py: number): number {
  return (px - 4.8) * -2.6 - (py - 5.4) * 4.0;
}

/** Parcours infixe de l'arbre BSP statique 1 -> (3, 2 -> (5, 4)) selon la position caméra. */
function computeBspOrder(camX: number, camY: number): Array<1 | 2 | 3 | 4 | 5> {
  const camRightOf1 = sideOfPlane1(camX, camY) >= 0;
  const camFrontOf2 = sideOfPlane2(camX, camY) >= 0;

  const subTree2: Array<2 | 4 | 5> = camFrontOf2 ? [5, 2, 4] : [4, 2, 5];
  if (camRightOf1) {
    return [3, 1, ...subTree2];
  }
  return [...subTree2, 1, 3];
}

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

export default function VisibilityLab({ meta }: VisibilityLabProps) {
  const { resolved, getToken } = useTheme();
  const baseId = useId().replace(/:/g, '');

  const [activeTab, setActiveTab] = useState<'zbuffer' | 'bsp'>('zbuffer');

  // --- État Onglet 1 : Z-Buffer & Back-Face ---
  const [presetKey, setPresetKey] = useState<'overlapping' | 'intersecting'>('intersecting');
  const [order, setOrder] = useState<'T1-T2' | 'T2-T1'>('T1-T2');
  const [backFaceCulling, setBackFaceCulling] = useState(false);
  const [flipT2Normal, setFlipT2Normal] = useState(false);
  const [stepCount, setStepCount] = useState<number>(999);
  const [isPlayingZ, setIsPlayingZ] = useState(false);
  const [inspectedPixel, setInspectedPixel] = useState<{ x: number; y: number } | null>(null);

  const frameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const depthCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- État Onglet 2 : Arbre BSP & Cycle ---
  const [bspSubMode, setBspSubMode] = useState<'bsp' | 'cycle'>('bsp');
  const [camPos, setCamPos] = useState<{ x: number; y: number }>({ x: 5.2, y: 0.9 });
  const [bspPaintStep, setBspPaintStep] = useState<number>(5);
  const [isPlayingBsp, setIsPlayingBsp] = useState(false);
  const [cycleCutApplied, setCycleCutApplied] = useState(false);

  const bspCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingCamRef = useRef(false);

  const preset = ZBUFFER_PRESETS[presetKey];

  // Calcul des plans et de la séquence complète des fragments scanline
  const zSim = useMemo(() => {
    const planeT1 = computePlane(preset.T1.vertices, false);
    const planeT2 = computePlane(preset.T2.vertices, flipT2Normal);

    const triOrder: Array<{ def: TriangleDef; plane: PlaneEq; culled: boolean }> =
      order === 'T1-T2'
        ? [
            { def: preset.T1, plane: planeT1, culled: backFaceCulling && planeT1.C <= 0 },
            { def: preset.T2, plane: planeT2, culled: backFaceCulling && planeT2.C <= 0 },
          ]
        : [
            { def: preset.T2, plane: planeT2, culled: backFaceCulling && planeT2.C <= 0 },
            { def: preset.T1, plane: planeT1, culled: backFaceCulling && planeT1.C <= 0 },
          ];

    const zBuf: number[][] = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => Number.POSITIVE_INFINITY),
    );
    const fBuf: Array<Array<'T1' | 'T2' | null>> = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => null),
    );

    const events: ScanEvent[] = [];

    for (const item of triOrder) {
      if (item.culled) continue;
      const { def, plane } = item;
      for (let y = 0; y < GRID_SIZE; y += 1) {
        let prevScanZ: number | null = null;
        for (let x = 0; x < GRID_SIZE; x += 1) {
          const cx = x + 0.5;
          const cy = y + 0.5;
          if (!pointInTriangle2D(cx, cy, def.vertices)) {
            prevScanZ = null;
            continue;
          }
          // Formule incrémentale scanline : z(x,y) = z(x-1,y) - A/C
          const z: number =
            prevScanZ !== null
              ? prevScanZ + plane.dzDx
              : (-plane.A * cx - plane.B * cy - plane.D) / plane.C;

          const zBefore = zBuf[y][x];
          const accepted = z < zBefore;
          if (accepted) {
            zBuf[y][x] = z;
            fBuf[y][x] = def.id;
          }
          events.push({
            stepIndex: events.length + 1,
            triId: def.id,
            x,
            y,
            z,
            prevScanZ,
            dzDx: plane.dzDx,
            zBefore,
            accepted,
            zAfter: zBuf[y][x],
            ownerAfter: fBuf[y][x],
          });
          prevScanZ = z;
        }
      }
    }

    return { planeT1, planeT2, events, t2Culled: backFaceCulling && planeT2.C <= 0 };
  }, [preset, order, backFaceCulling, flipT2Normal]);

  const effectiveStep = Math.min(stepCount, zSim.events.length);

  // Reconstruction des tampons à l'étape courante `effectiveStep`
  const currentBuffers = useMemo(() => {
    const zBuf: number[][] = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => Number.POSITIVE_INFINITY),
    );
    const fBuf: Array<Array<'T1' | 'T2' | null>> = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => null),
    );
    let acceptedCount = 0;
    let rejectedCount = 0;

    for (let i = 0; i < effectiveStep; i += 1) {
      const ev = zSim.events[i];
      if (ev.accepted) {
        zBuf[ev.y][ev.x] = ev.z;
        fBuf[ev.y][ev.x] = ev.triId;
        acceptedCount += 1;
      } else {
        rejectedCount += 1;
      }
    }

    const activeEvent: ScanEvent | null =
      effectiveStep > 0 ? zSim.events[effectiveStep - 1] : null;

    // Si l'utilisateur clique un pixel précis, trouver son dernier événement jusqu'à effectiveStep
    let inspectedEvent: ScanEvent | null = activeEvent;
    if (inspectedPixel) {
      let found: ScanEvent | null = null;
      for (let i = 0; i < effectiveStep; i += 1) {
        const ev = zSim.events[i];
        if (ev.x === inspectedPixel.x && ev.y === inspectedPixel.y) {
          found = ev;
        }
      }
      inspectedEvent = found;
    }

    return { zBuf, fBuf, acceptedCount, rejectedCount, activeEvent, inspectedEvent };
  }, [zSim.events, effectiveStep, inspectedPixel]);

  // Lecture pas-à-pas animée pour Z-Buffer
  useEffect(() => {
    if (!isPlayingZ) return;
    if (effectiveStep >= zSim.events.length) {
      setIsPlayingZ(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepCount((s) => Math.min(s + 1, zSim.events.length));
    }, 95);
    return () => window.clearTimeout(timer);
  }, [isPlayingZ, effectiveStep, zSim.events.length]);

  // Dessin HiDPI des deux grilles 10×10 (frame-buffer & z-buffer)
  useEffect(() => {
    if (activeTab !== 'zbuffer') return;
    const fCanvas = frameCanvasRef.current;
    const dCanvas = depthCanvasRef.current;
    if (!fCanvas || !dCanvas) return;

    const SIZE = 250;
    const PAD = 20;
    const CELL = (SIZE - PAD - 6) / GRID_SIZE;

    const bgColor = getToken('--surface-canvas', '#faf8f4');
    const insetColor = getToken('--surface-subtle', '#f1ede5');
    const borderColor = getToken('--border-subtle', '#d7d0c3');
    const textPrimary = getToken('--text-primary', '#161d26');
    const textMuted = getToken('--text-muted', '#576374');
    const colT1 = getToken('--accent-primary', '#0c5687');
    const colT2 = getToken('--status-warning', '#9a5500');
    const colSuccess = getToken('--status-success', '#116943');
    const colDanger = getToken('--status-danger', '#b42318');
    const isDark = resolved === 'dark';

    const activeEvt = currentBuffers.inspectedEvent ?? currentBuffers.activeEvent;

    // 1) Frame-buffer Canvas
    const fCtx = setupHiDpiCanvas(fCanvas, SIZE, SIZE);
    if (fCtx) {
      fCtx.clearRect(0, 0, SIZE, SIZE);
      fCtx.fillStyle = bgColor;
      fCtx.fillRect(0, 0, SIZE, SIZE);

      // Axes indices 0..9
      fCtx.font = '600 9.5px ui-monospace, Menlo, monospace';
      fCtx.fillStyle = textMuted;
      fCtx.textAlign = 'center';
      fCtx.textBaseline = 'middle';
      for (let i = 0; i < GRID_SIZE; i += 1) {
        fCtx.fillText(String(i), PAD + i * CELL + CELL / 2, 10);
        fCtx.fillText(String(i), 10, PAD + i * CELL + CELL / 2);
      }

      // Cellules
      for (let y = 0; y < GRID_SIZE; y += 1) {
        for (let x = 0; x < GRID_SIZE; x += 1) {
          const owner = currentBuffers.fBuf[y][x];
          const px = PAD + x * CELL;
          const py = PAD + y * CELL;
          if (owner === 'T1') {
            fCtx.fillStyle = colT1;
            fCtx.globalAlpha = isDark ? 0.82 : 0.78;
          } else if (owner === 'T2') {
            fCtx.fillStyle = colT2;
            fCtx.globalAlpha = isDark ? 0.82 : 0.78;
          } else {
            fCtx.fillStyle = insetColor;
            fCtx.globalAlpha = 1;
          }
          fCtx.fillRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
          fCtx.globalAlpha = 1;
          fCtx.strokeStyle = borderColor;
          fCtx.lineWidth = 0.8;
          fCtx.strokeRect(px, py, CELL, CELL);

          if (owner) {
            fCtx.fillStyle = isDark ? '#081726' : '#ffffff';
            fCtx.font = '700 8.5px ui-monospace, Menlo, monospace';
            fCtx.fillText(owner, px + CELL / 2, py + CELL / 2 + 0.5);
          }
        }
      }

      // Ligne scanline active
      if (activeEvt) {
        fCtx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(12, 86, 135, 0.09)';
        fCtx.fillRect(PAD, PAD + activeEvt.y * CELL, GRID_SIZE * CELL, CELL);
      }

      // Contours vectoriels des 2 triangles
      const drawOutline = (tri: TriangleDef, stroke: string, dashed: boolean) => {
        fCtx.save();
        fCtx.beginPath();
        tri.vertices.forEach((v, idx) => {
          const vx = PAD + v.x * CELL;
          const vy = PAD + v.y * CELL;
          if (idx === 0) fCtx.moveTo(vx, vy);
          else fCtx.lineTo(vx, vy);
        });
        fCtx.closePath();
        fCtx.strokeStyle = stroke;
        fCtx.lineWidth = 1.8;
        if (dashed) fCtx.setLineDash([4, 3]);
        fCtx.stroke();
        fCtx.restore();
      };
      drawOutline(preset.T1, colT1, false);
      drawOutline(preset.T2, colT2, zSim.t2Culled);

      // Surlignage pixel inspecté / actif
      const hiX = inspectedPixel?.x ?? activeEvt?.x;
      const hiY = inspectedPixel?.y ?? activeEvt?.y;
      if (hiX !== undefined && hiY !== undefined) {
        const px = PAD + hiX * CELL;
        const py = PAD + hiY * CELL;
        fCtx.save();
        fCtx.strokeStyle = activeEvt ? (activeEvt.accepted ? colSuccess : colDanger) : textPrimary;
        fCtx.lineWidth = 2.6;
        if (activeEvt && !activeEvt.accepted) fCtx.setLineDash([3, 2]);
        fCtx.strokeRect(px + 1, py + 1, CELL - 2, CELL - 2);
        fCtx.restore();
      }
    }

    // 2) Z-buffer Canvas (carte de gris + valeurs numériques)
    const dCtx = setupHiDpiCanvas(dCanvas, SIZE, SIZE);
    if (dCtx) {
      dCtx.clearRect(0, 0, SIZE, SIZE);
      dCtx.fillStyle = bgColor;
      dCtx.fillRect(0, 0, SIZE, SIZE);

      dCtx.font = '600 9.5px ui-monospace, Menlo, monospace';
      dCtx.fillStyle = textMuted;
      dCtx.textAlign = 'center';
      dCtx.textBaseline = 'middle';
      for (let i = 0; i < GRID_SIZE; i += 1) {
        dCtx.fillText(String(i), PAD + i * CELL + CELL / 2, 10);
        dCtx.fillText(String(i), 10, PAD + i * CELL + CELL / 2);
      }

      for (let y = 0; y < GRID_SIZE; y += 1) {
        for (let x = 0; x < GRID_SIZE; x += 1) {
          const zVal = currentBuffers.zBuf[y][x];
          const px = PAD + x * CELL;
          const py = PAD + y * CELL;
          const isInf = !Number.isFinite(zVal);

          if (isInf) {
            dCtx.fillStyle = insetColor;
          } else {
            // Proche (z≈1.5) = très lumineux (ou contrasté), loin (z≈8) = plus sombre
            const t = Math.max(0, Math.min(1, (zVal - 1.4) / 6.8));
            const lum = isDark ? Math.round(215 - t * 145) : Math.round(55 + t * 165);
            dCtx.fillStyle = `rgb(${lum}, ${lum}, ${Math.min(255, lum + 8)})`;
          }
          dCtx.fillRect(px + 0.5, py + 0.5, CELL - 1, CELL - 1);
          dCtx.strokeStyle = borderColor;
          dCtx.lineWidth = 0.8;
          dCtx.strokeRect(px, py, CELL, CELL);

          if (isInf) {
            dCtx.fillStyle = textMuted;
            dCtx.font = '600 10.5px ui-monospace, Menlo, monospace';
            dCtx.fillText('∞', px + CELL / 2, py + CELL / 2 + 0.5);
          } else {
            const t = Math.max(0, Math.min(1, (zVal - 1.4) / 6.8));
            const lum = isDark ? 215 - t * 145 : 55 + t * 165;
            dCtx.fillStyle = lum > 132 ? '#111827' : '#f8fafc';
            dCtx.font = '700 8.2px ui-monospace, Menlo, monospace';
            dCtx.fillText(zVal.toFixed(1), px + CELL / 2, py + CELL / 2 + 0.5);
          }
        }
      }

      const hiX = inspectedPixel?.x ?? activeEvt?.x;
      const hiY = inspectedPixel?.y ?? activeEvt?.y;
      if (hiX !== undefined && hiY !== undefined) {
        const px = PAD + hiX * CELL;
        const py = PAD + hiY * CELL;
        dCtx.save();
        dCtx.strokeStyle = activeEvt ? (activeEvt.accepted ? colSuccess : colDanger) : textPrimary;
        dCtx.lineWidth = 2.6;
        if (activeEvt && !activeEvt.accepted) dCtx.setLineDash([3, 2]);
        dCtx.strokeRect(px + 1, py + 1, CELL - 2, CELL - 2);
        dCtx.restore();
      }
    }
  }, [activeTab, currentBuffers, preset, zSim.t2Culled, inspectedPixel, resolved, getToken]);

  const handleGridClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const SIZE = 250;
    const PAD = 20;
    const CELL = (SIZE - PAD - 6) / GRID_SIZE;
    const sx = ((e.clientX - rect.left) / rect.width) * SIZE;
    const sy = ((e.clientY - rect.top) / rect.height) * SIZE;
    const gx = Math.floor((sx - PAD) / CELL);
    const gy = Math.floor((sy - PAD) / CELL);
    if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
      setInspectedPixel({ x: gx, y: gy });
    }
  };

  // --- Onglet 2 : Calcul ordre BSP + Animation peinture 1D ---
  const bspOrder = useMemo(() => computeBspOrder(camPos.x, camPos.y), [camPos.x, camPos.y]);

  useEffect(() => {
    if (!isPlayingBsp) return;
    if (bspPaintStep >= 5) {
      setIsPlayingBsp(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setBspPaintStep((s) => Math.min(5, s + 1));
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isPlayingBsp, bspPaintStep]);

  // Calcul projection 1D des segments sur le champ de vision caméra (FOV 115°)
  const screen1DSpans = useMemo(() => {
    const lookX = 5.0 - camPos.x;
    const lookY = 5.0 - camPos.y;
    const centerAngle = Math.atan2(lookY, lookX);
    const halfFov = (57.5 * Math.PI) / 180;

    return bspOrder.slice(0, bspPaintStep).map((segId) => {
      const seg = BSP_SEGMENTS.find((s) => s.id === segId)!;
      const a1 = normalizeAngle(Math.atan2(seg.a.y - camPos.y, seg.a.x - camPos.x) - centerAngle);
      const a2 = normalizeAngle(Math.atan2(seg.b.y - camPos.y, seg.b.x - camPos.x) - centerAngle);
      const u1 = Math.max(0, Math.min(1, 0.5 + a1 / (2 * halfFov)));
      const u2 = Math.max(0, Math.min(1, 0.5 + a2 / (2 * halfFov)));
      return {
        seg,
        leftPct: Math.min(u1, u2) * 100,
        widthPct: Math.max(4, Math.abs(u2 - u1) * 100),
      };
    });
  }, [bspOrder, bspPaintStep, camPos.x, camPos.y]);

  // Dessin HiDPI de la scène BSP 2D
  useEffect(() => {
    if (activeTab !== 'bsp' || bspSubMode !== 'bsp') return;
    const canvas = bspCanvasRef.current;
    if (!canvas) return;

    const W = 360;
    const H = 300;
    const ctx = setupHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    const toPx = (wx: number, wy: number): [number, number] => [
      16 + (wx / 10) * (W - 32),
      16 + (wy / 10) * (H - 32),
    ];

    const bg = getToken('--surface-canvas', '#faf8f4');
    const border = getToken('--border-subtle', '#d7d0c3');
    const textPrimary = getToken('--text-primary', '#161d26');
    const textMuted = getToken('--text-muted', '#576374');
    const accentPrimary = getToken('--accent-primary', '#0c5687');
    const accentSecondary = getToken('--accent-secondary', '#0b6e68');
    const isDark = resolved === 'dark';

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Grille discrète
    ctx.strokeStyle = border;
    ctx.lineWidth = 0.6;
    for (let g = 0; g <= 10; g += 2) {
      const [gx] = toPx(g, 0);
      const [, gy] = toPx(0, g);
      ctx.beginPath();
      ctx.moveTo(gx, 16);
      ctx.lineTo(gx, H - 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(16, gy);
      ctx.lineTo(W - 16, gy);
      ctx.stroke();
    }

    // Cône de vision caméra
    const [cx, cy] = toPx(camPos.x, camPos.y);
    const [tx, ty] = toPx(5.0, 5.0);
    const dirAngle = Math.atan2(ty - cy, tx - cx);
    const halfFov = (54 * Math.PI) / 180;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 110, dirAngle - halfFov, dirAngle + halfFov);
    ctx.closePath();
    ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(12, 86, 135, 0.07)';
    ctx.fill();
    ctx.restore();

    // Droite de partitionnement du segment 1 (prolongée)
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = accentPrimary;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.4;
    const [p1aX, p1aY] = toPx(0.8, 0.01);
    const [p1bX, p1bY] = toPx(6.35, 9.95);
    ctx.beginPath();
    ctx.moveTo(p1aX, p1aY);
    ctx.lineTo(p1bX, p1bY);
    ctx.stroke();

    // Droite de partitionnement du segment 2 (arrêtée exactement sur la droite 1 : intersection (3.857, 6.013))
    ctx.strokeStyle = accentSecondary;
    const [p2aX, p2aY] = toPx(3.96, 5.95);
    const [p2bX, p2bY] = toPx(9.9, 2.08);
    ctx.beginPath();
    ctx.moveTo(p2aX, p2aY);
    ctx.lineTo(p2bX, p2bY);
    ctx.stroke();
    ctx.restore();

    // Annotations demi-espaces
    ctx.font = '600 10px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = textMuted;
    ctx.textAlign = 'center';
    const [lMinusX, lMinusY] = toPx(1.5, 2.5);
    ctx.fillText('G₁ (−)', lMinusX, lMinusY);
    const [lPlusX, lPlusY] = toPx(8.6, 4.4);
    ctx.fillText('D₁ (+)', lPlusX, lPlusY);

    const paintedSet = new Set(bspOrder.slice(0, bspPaintStep));
    const currentPainted = bspPaintStep > 0 ? bspOrder[bspPaintStep - 1] : null;

    // Dessin des 5 segments
    for (const seg of BSP_SEGMENTS) {
      const [ax, ay] = toPx(seg.a.x, seg.a.y);
      const [bx, by] = toPx(seg.b.x, seg.b.y);
      const col = getToken(seg.colorToken, seg.fallbackColor);
      const isCurrent = seg.id === currentPainted;
      const isPainted = paintedSet.has(seg.id);

      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = isCurrent ? 6.5 : 4.2;
      ctx.lineCap = 'round';
      ctx.globalAlpha = isPainted ? 1 : 0.35;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();

      // Badge numéroté au milieu du segment
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      ctx.beginPath();
      ctx.arc(mx, my, isCurrent ? 12 : 10, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? col : bg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = col;
      ctx.stroke();

      ctx.fillStyle = isCurrent ? (isDark ? '#081726' : '#ffffff') : col;
      ctx.font = '800 11px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(seg.id), mx, my + 0.5);
    }

    // Caméra déplaçable
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(dirAngle);
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -8);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fillStyle = textPrimary;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.strokeStyle = accentPrimary;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [activeTab, bspSubMode, camPos, bspOrder, bspPaintStep, resolved, getToken]);

  const updateCameraFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 360;
    const ny = ((e.clientY - rect.top) / rect.height) * 300;
    const wx = Math.max(0.4, Math.min(9.6, ((nx - 16) / (360 - 32)) * 10));
    const wy = Math.max(0.4, Math.min(9.6, ((ny - 16) / (300 - 32)) * 10));
    setCamPos({ x: Number(wx.toFixed(2)), y: Number(wy.toFixed(2)) });
  };

  const handleReset = () => {
    if (activeTab === 'zbuffer') {
      setPresetKey('intersecting');
      setOrder('T1-T2');
      setBackFaceCulling(false);
      setFlipT2Normal(false);
      setStepCount(999);
      setIsPlayingZ(false);
      setInspectedPixel(null);
    } else {
      setBspSubMode('bsp');
      setCamPos({ x: 5.2, y: 0.9 });
      setBspPaintStep(5);
      setIsPlayingBsp(false);
      setCycleCutApplied(false);
    }
  };

  const inspectedEvt = currentBuffers.inspectedEvent ?? currentBuffers.activeEvent;
  const activePlane = inspectedEvt?.triId === 'T2' ? zSim.planeT2 : zSim.planeT1;

  const metrics: LabMetricItem[] =
    activeTab === 'zbuffer'
      ? [
          { label: 'Ordre soumis', value: order === 'T1-T2' ? 'T₁ → T₂' : 'T₂ → T₁', tone: 'accent' },
          {
            label: `Δz = −A/C (${inspectedEvt?.triId ?? 'T1'})`,
            value: activePlane.dzDx >= 0 ? `+${activePlane.dzDx.toFixed(3)}` : activePlane.dzDx.toFixed(3),
          },
          { label: 'Écritures z < z-buf', value: currentBuffers.acceptedCount, tone: 'success' },
          { label: 'Rejets z ≥ z-buf', value: currentBuffers.rejectedCount, tone: 'danger' },
          {
            label: 'Back-Face T₂',
            value: zSim.t2Culled ? 'Rejeté (C ≤ 0)' : flipT2Normal ? 'C ≤ 0 (inactif)' : 'Avant (C > 0)',
            tone: zSim.t2Culled ? 'warning' : 'default',
          },
        ]
      : bspSubMode === 'bsp'
        ? [
            { label: 'Ordre infixe (Peintre)', value: bspOrder.join(' → '), tone: 'accent' },
            { label: 'Côté plan 1', value: sideOfPlane1(camPos.x, camPos.y) >= 0 ? 'Droit (+)' : 'Gauche (−)' },
            { label: 'Côté plan 2', value: sideOfPlane2(camPos.x, camPos.y) >= 0 ? 'Avant (+)' : 'Arrière (−)' },
            { label: 'Position caméra', value: `(${camPos.x.toFixed(1)}, ${camPos.y.toFixed(1)})` },
          ]
        : [
            {
              label: 'Statut du cycle',
              value: cycleCutApplied ? 'Cycle brisé (D → D₁, D₂)' : 'Boucle infinie !',
              tone: cycleCutApplied ? 'success' : 'danger',
            },
            {
              label: 'Ordre valide',
              value: cycleCutApplied ? 'D₁ → A → B → C → D₂' : 'Impossible sans coupe',
              tone: cycleCutApplied ? 'accent' : 'warning',
            },
          ];

  const visualContent =
    activeTab === 'zbuffer' ? (
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(13.5rem, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Grille 1 : frame-buffer */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.35rem' }}>
              <span className="mono" style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                frame-buffer(x, y)
              </span>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                Clic = inspecter
              </span>
            </div>
            <canvas
              ref={frameCanvasRef}
              onClick={handleGridClick}
              role="img"
              aria-label="Grille 10 par 10 du frame-buffer montrant les pixels gagnants des triangles T1 et T2"
              style={{
                inlineSize: '100%',
                maxInlineSize: '250px',
                aspectRatio: '1 / 1',
                display: 'block',
                marginInline: 'auto',
                cursor: 'crosshair',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Grille 10×10 du frame-buffer : {currentBuffers.acceptedCount} pixels écrits.
            </canvas>
          </div>

          {/* Grille 2 : z-buffer */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.35rem' }}>
              <span className="mono" style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                z-buffer(x, y)
              </span>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                Init = ∞ · Min retenu
              </span>
            </div>
            <canvas
              ref={depthCanvasRef}
              onClick={handleGridClick}
              role="img"
              aria-label="Grille 10 par 10 du z-buffer affichant la profondeur minimale z stockée à chaque pixel"
              style={{
                inlineSize: '100%',
                maxInlineSize: '250px',
                aspectRatio: '1 / 1',
                display: 'block',
                marginInline: 'auto',
                cursor: 'crosshair',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Grille 10×10 du z-buffer.
            </canvas>
          </div>
        </div>

        {/* Panneau formule incrémentale scanline (Diapo 10) */}
        <div
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3)',
            fontSize: 'var(--text-xs)',
          }}
        >
          {inspectedEvt ? (
            <div className="stack-sm" style={{ gap: '0.35rem' }}>
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <strong>
                  Fragment actif : {inspectedEvt.triId} au pixel ({inspectedEvt.x}, {inspectedEvt.y})
                </strong>
                <span
                  className="pill-badge"
                  data-tone={inspectedEvt.accepted ? 'success' : 'danger'}
                >
                  {inspectedEvt.accepted
                    ? '✓ z < z-buf → Écriture'
                    : '✗ z ≥ z-buf → Rejeté'}
                </span>
              </div>
              <div className="mono tabular-nums text-secondary" style={{ lineHeight: 1.55 }}>
                {inspectedEvt.prevScanZ !== null ? (
                  <>
                    Calcul incrémental : z({inspectedEvt.x}, {inspectedEvt.y}) = z(
                    {inspectedEvt.x - 1}, {inspectedEvt.y}) − A/C = {inspectedEvt.prevScanZ.toFixed(2)}{' '}
                    {inspectedEvt.dzDx >= 0 ? '+' : '−'} {Math.abs(inspectedEvt.dzDx).toFixed(2)} ={' '}
                    <strong>{inspectedEvt.z.toFixed(2)}</strong>
                  </>
                ) : (
                  <>
                    Début de ligne de balayage (bord gauche) : z = (−Ax − By − D)/C ={' '}
                    <strong>{inspectedEvt.z.toFixed(2)}</strong> (pas Δz = −A/C ={' '}
                    {inspectedEvt.dzDx >= 0 ? '+' : ''}
                    {inspectedEvt.dzDx.toFixed(2)})
                  </>
                )}
              </div>
              <div className="mono tabular-nums text-muted">
                Test : {inspectedEvt.z.toFixed(2)} &lt;{' '}
                {Number.isFinite(inspectedEvt.zBefore) ? inspectedEvt.zBefore.toFixed(2) : '∞'} →{' '}
                z-buffer({inspectedEvt.x},{inspectedEvt.y}) = {inspectedEvt.zAfter.toFixed(2)},{' '}
                frame-buffer = {inspectedEvt.ownerAfter ?? 'I_Bg'}
              </div>
            </div>
          ) : (
            <div className="text-secondary">
              {inspectedPixel
                ? `Pixel (${inspectedPixel.x}, ${inspectedPixel.y}) : aucun fragment traité à cette étape (z-buffer = ∞, frame-buffer = I_Background).`
                : 'Tampons initialisés : z-buffer = ∞ et frame-buffer = I_Background. Avancez le balayage scanline.'}
            </div>
          )}
        </div>
      </div>
    ) : bspSubMode === 'bsp' ? (
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(15rem, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Scène 2D interactive (Diapo 21) */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.35rem' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                Scène 2D (glisser la caméra)
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                5 segments · Diapo 21
              </span>
            </div>
            <canvas
              ref={bspCanvasRef}
              onPointerDown={(e) => {
                draggingCamRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateCameraFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (draggingCamRef.current) updateCameraFromPointer(e);
              }}
              onPointerUp={(e) => {
                draggingCamRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              role="img"
              aria-label={`Scène BSP 2D avec 5 segments et caméra en (${camPos.x}, ${camPos.y}). Ordre de rendu infixe : ${bspOrder.join(', ')}`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '360px',
                aspectRatio: '360 / 300',
                display: 'block',
                marginInline: 'auto',
                cursor: 'grab',
                touchAction: 'none',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Scène BSP 2D. Ordre infixe calculé : {bspOrder.join(' → ')}.
            </canvas>
          </div>

          {/* Arbre BSP statique SVG annoté dynamiquement */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.25rem' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                Arbre BSP (invariant)
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                Rang #1..#5 dynamique
              </span>
            </div>
            <svg
              role="img"
              aria-label={`Arbre BSP racine 1, fils gauche 3, fils droit 2 avec fils 5 et 4. Ordre de visite : ${bspOrder.join(' puis ')}`}
              viewBox="0 0 260 220"
              style={{ inlineSize: '100%', maxInlineSize: '270px', blockSize: 'auto', marginInline: 'auto' }}
            >
              <title>Arbre BSP des 5 segments avec rang de parcours infixe</title>
              <line x1="120" y1="42" x2="58" y2="106" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="120" y1="42" x2="180" y2="106" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="180" y1="106" x2="132" y2="174" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="180" y1="106" x2="226" y2="174" stroke="var(--border-strong)" strokeWidth="2" />

              <text x="78" y="68" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">G</text>
              <text x="156" y="68" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">D</text>
              <text x="145" y="138" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">G</text>
              <text x="210" y="138" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="10">D</text>

              {(
                [
                  { id: 1 as const, x: 120, y: 42, color: 'var(--accent-primary)' },
                  { id: 3 as const, x: 58, y: 106, color: 'var(--ch-3)' },
                  { id: 2 as const, x: 180, y: 106, color: 'var(--accent-secondary)' },
                  { id: 5 as const, x: 132, y: 174, color: 'var(--status-warning)' },
                  { id: 4 as const, x: 226, y: 174, color: 'var(--status-success)' },
                ]
              ).map((node) => {
                const rank = bspOrder.indexOf(node.id) + 1;
                const isDone = rank <= bspPaintStep;
                const isCurrent = rank === bspPaintStep;
                return (
                  <g key={node.id}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isCurrent ? 21 : 18}
                      fill={isCurrent ? node.color : isDone ? 'var(--surface-subtle)' : 'var(--surface-canvas)'}
                      stroke={node.color}
                      strokeWidth={isCurrent ? 3 : 2}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4.5}
                      textAnchor="middle"
                      fill={isCurrent ? 'var(--accent-primary-ink)' : node.color}
                      fontFamily="var(--font-mono)"
                      fontSize="13.5"
                      fontWeight="800"
                    >
                      {node.id}
                    </text>
                    {/* Badge rang #k */}
                    <rect
                      x={node.x + 11}
                      y={node.y - 24}
                      width="22"
                      height="15"
                      rx="7"
                      fill={isDone ? 'var(--accent-primary)' : 'var(--surface-inset)'}
                    />
                    <text
                      x={node.x + 22}
                      y={node.y - 13.5}
                      textAnchor="middle"
                      fill={isDone ? 'var(--accent-primary-ink)' : 'var(--text-muted)'}
                      fontFamily="var(--font-mono)"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      #{rank}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bande Écran 1D : Peinture arrière -> avant */}
        <div
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3)',
          }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.45rem' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
              Écran 1D — Rendu du peintre étape {bspPaintStep} / 5
            </span>
            <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', fontWeight: 700 }}>
              {bspOrder
                .map((id, idx) => (idx < bspPaintStep ? `[${id}]` : String(id)))
                .join(' → ')}
            </span>
          </div>
          <div
            style={{
              position: 'relative',
              blockSize: '2.3rem',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--surface-inset)',
              border: '1px solid var(--border-subtle)',
              overflow: 'hidden',
            }}
            aria-label={`Écran 1D après ${bspPaintStep} segments peints`}
          >
            {screen1DSpans.map(({ seg, leftPct, widthPct }, idx) => (
              <div
                key={`${seg.id}-${idx}`}
                style={{
                  position: 'absolute',
                  insetBlock: '4px',
                  insetInlineStart: `${leftPct}%`,
                  inlineSize: `${widthPct}%`,
                  backgroundColor: `var(${seg.colorToken})`,
                  color: '#ffffff',
                  borderRadius: '4px',
                  border: '1.5px solid var(--surface-elevated)',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                }}
              >
                {seg.id}
              </div>
            ))}
          </div>
        </div>
      </div>
    ) : (
      /* Vue Blocage cyclique du Peintre (Diapo 19) */
      <div
        style={{
          backgroundColor: 'var(--surface-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-4)',
        }}
      >
        <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: 'var(--space-2)' }}>
          <strong style={{ fontSize: 'var(--text-sm)' }}>
            {cycleCutApplied
              ? 'Cycle résolu par subdivision de D en D₁ et D₂'
              : 'Occlusion cyclique de 4 facettes (Diapo 19)'}
          </strong>
          <span className="pill-badge" data-tone={cycleCutApplied ? 'success' : 'danger'}>
            {cycleCutApplied ? '✓ Ordre acyclique trouvé' : '✗ Boucle infinie'}
          </span>
        </div>

        <svg
          role="img"
          aria-label={
            cycleCutApplied
              ? 'Quatre bandes avec la bande D découpée en D1 et D2 permettant un ordre du peintre valide D1, A, B, C, D2'
              : 'Quatre bandes entrelacées A, B, C, D en occlusion cyclique bloquant l’algorithme du peintre'
          }
          viewBox="0 0 420 220"
          style={{ inlineSize: '100%', maxInlineSize: '26rem', blockSize: 'auto', display: 'block', marginInline: 'auto' }}
        >
          <title>Occlusion cyclique de 4 facettes et découpage pour briser le cycle</title>
          {/* Bande D (bas) : si coupée, D1 à droite (sous C) et D2 à gauche (sur A) */}
          {!cycleCutApplied ? (
            <rect x="82" y="156" width="246" height="32" rx="4" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2.2" />
          ) : (
            <>
              <rect x="208" y="156" width="120" height="32" rx="4" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2.2" />
              <text x="274" y="177" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="800">D₁</text>
            </>
          )}

          {/* Bande C (droite) : sur D1, sous B */}
          <rect x="268" y="24" width="32" height="172" rx="4" fill="var(--tint-secondary)" stroke="var(--accent-secondary)" strokeWidth="2.2" />
          <text x="284" y="114" textAnchor="middle" fill="var(--accent-secondary)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">C</text>

          {/* Bande B (haut) : sur C, sous A */}
          <rect x="90" y="34" width="240" height="32" rx="4" fill="var(--tint-accent)" stroke="var(--accent-primary)" strokeWidth="2.2" />
          <text x="205" y="55" textAnchor="middle" fill="var(--accent-primary)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">B</text>

          {/* Bande A (gauche) : sur B, sous D / D2 */}
          <rect x="114" y="18" width="32" height="178" rx="4" fill="var(--tint-info)" stroke="var(--status-info)" strokeWidth="2.2" />
          <text x="130" y="114" textAnchor="middle" fill="var(--status-info)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">A</text>

          {/* Recouvrement de D (ou D2) SUR A en bas-gauche */}
          {!cycleCutApplied ? (
            <>
              <rect x="96" y="156" width="76" height="32" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2.2" />
              <line x1="96" y1="158" x2="96" y2="186" stroke="var(--tint-warning)" strokeWidth="3" />
              <line x1="172" y1="158" x2="172" y2="186" stroke="var(--tint-warning)" strokeWidth="3" />
              <text x="205" y="177" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="14" fontWeight="800">D</text>
              <line x1="205" y1="146" x2="205" y2="198" stroke="var(--status-danger)" strokeWidth="2" strokeDasharray="4 3" />
            </>
          ) : (
            <>
              <rect x="82" y="156" width="118" height="32" rx="4" fill="var(--tint-warning)" stroke="var(--status-warning)" strokeWidth="2.2" />
              <text x="166" y="177" textAnchor="middle" fill="var(--status-warning)" fontFamily="var(--font-mono)" fontSize="13" fontWeight="800">D₂</text>
              <line x1="204" y1="144" x2="204" y2="200" stroke="var(--status-success)" strokeWidth="2" strokeDasharray="4 3" />
            </>
          )}

          {/* Annotation centrale */}
          <text x="205" y="112" textAnchor="middle" fill={cycleCutApplied ? 'var(--status-success)' : 'var(--status-danger)'} fontFamily="var(--font-mono)" fontSize="11.5" fontWeight="700">
            {cycleCutApplied ? 'D₁ → A → B → C → D₂' : 'A > B > C > D > A'}
          </text>
          <text x="205" y="129" textAnchor="middle" fill="var(--text-muted)" fontFamily="var(--font-sans)" fontSize="10.5">
            {cycleCutApplied ? 'Peinture arrière → avant valide' : 'Les 4 tests échouent en boucle'}
          </text>
        </svg>
      </div>
    );

  const controlsContent =
    activeTab === 'zbuffer' ? (
      <>
        <div className="lab-control-row">
          <span className="field-label">Scénario 3D</span>
          <div className="row-wrap">
            {(['overlapping', 'intersecting'] as const).map((key) => (
              <button
                key={key}
                type="button"
                className="toggle-chip"
                aria-pressed={presetKey === key}
                onClick={() => {
                  setPresetKey(key);
                  setStepCount(999);
                  setIsPlayingZ(false);
                  setInspectedPixel(null);
                }}
              >
                {ZBUFFER_PRESETS[key].label}
              </button>
            ))}
          </div>
          <p className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            {preset.description}
          </p>
        </div>

        <div className="lab-control-row">
          <span className="field-label">Invariance à l’ordre de soumission</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setOrder((prev) => (prev === 'T1-T2' ? 'T2-T1' : 'T1-T2'));
              setStepCount(999);
              setIsPlayingZ(false);
            }}
          >
            <ArrowLeftRight size={14} aria-hidden="true" />
            <span>Inverser ({order === 'T1-T2' ? 'Actuel : T₁ → T₂' : 'Actuel : T₂ → T₁'})</span>
          </button>
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-zstep`}>Balayage scanline pas-à-pas</label>
            <span className="mono tabular-nums">
              {effectiveStep} / {zSim.events.length}
            </span>
          </div>
          <input
            id={`${baseId}-zstep`}
            type="range"
            min={0}
            max={zSim.events.length}
            value={effectiveStep}
            onChange={(e) => {
              setIsPlayingZ(false);
              setInspectedPixel(null);
              setStepCount(Number(e.target.value));
            }}
          />
          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-label="Réinitialiser à l'étape 0"
              onClick={() => {
                setIsPlayingZ(false);
                setInspectedPixel(null);
                setStepCount(0);
              }}
            >
              <SkipBack size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-label="Fragment précédent"
              onClick={() => {
                setIsPlayingZ(false);
                setInspectedPixel(null);
                setStepCount((s) => Math.max(0, Math.min(s, zSim.events.length) - 1));
              }}
            >
              <StepBack size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setInspectedPixel(null);
                if (effectiveStep >= zSim.events.length) {
                  setStepCount(0);
                  setIsPlayingZ(true);
                } else {
                  setIsPlayingZ((p) => !p);
                }
              }}
            >
              {isPlayingZ ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
              <span>{isPlayingZ ? 'Pause' : 'Animer'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-label="Fragment suivant"
              onClick={() => {
                setIsPlayingZ(false);
                setInspectedPixel(null);
                setStepCount((s) => Math.min(zSim.events.length, Math.min(s, zSim.events.length) + 1));
              }}
            >
              <StepForward size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-label="Afficher le résultat final"
              onClick={() => {
                setIsPlayingZ(false);
                setInspectedPixel(null);
                setStepCount(zSim.events.length);
              }}
            >
              <SkipForward size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          className="stack-sm"
          style={{
            padding: 'var(--space-3)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span className="field-label">Pré-filtrage Back-Face Culling (Diapos 4–6)</span>
          <label
            htmlFor={`${baseId}-bfc`}
            className="row-wrap"
            style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}
          >
            <input
              id={`${baseId}-bfc`}
              type="checkbox"
              checked={backFaceCulling}
              onChange={(e) => {
                setBackFaceCulling(e.target.checked);
                setStepCount(999);
              }}
            />
            <span>Activer le rejet des faces arrière (C ≤ 0)</span>
          </label>
          <label
            htmlFor={`${baseId}-flip-t2`}
            className="row-wrap"
            style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}
          >
            <input
              id={`${baseId}-flip-t2`}
              type="checkbox"
              checked={flipT2Normal}
              onChange={(e) => {
                setFlipT2Normal(e.target.checked);
                setStepCount(999);
              }}
            />
            <span>Retourner la normale de T₂ (sens horaire : C ≤ 0)</span>
          </label>
          <div className="mono text-muted" style={{ fontSize: '0.73rem' }}>
            N(T₂) : C = {zSim.planeT2.C >= 0 ? `+${zSim.planeT2.C.toFixed(2)}` : zSim.planeT2.C.toFixed(2)} ·
            V·N = {(zSim.planeT2.C * -1).toFixed(2)}
          </div>
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="field-label">Vue d’étude</span>
          <div className="row-wrap">
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={bspSubMode === 'bsp'}
              onClick={() => setBspSubMode('bsp')}
            >
              <Eye size={13} aria-hidden="true" />
              <span>Arbre BSP (Diapo 21)</span>
            </button>
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={bspSubMode === 'cycle'}
              onClick={() => setBspSubMode('cycle')}
            >
              <Scissors size={13} aria-hidden="true" />
              <span>Cycle du Peintre (Diapo 19)</span>
            </button>
          </div>
        </div>

        {bspSubMode === 'bsp' ? (
          <>
            <div className="lab-control-row">
              <span className="field-label">Positions caméra prédéfinies</span>
              <div className="row-wrap">
                {BSP_CAMERA_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="toggle-chip"
                    aria-pressed={Math.hypot(camPos.x - p.x, camPos.y - p.y) < 0.35}
                    onClick={() => {
                      setCamPos({ x: p.x, y: p.y });
                      setBspPaintStep(5);
                      setIsPlayingBsp(false);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lab-control-row">
              <div className="lab-control-label">
                <label htmlFor={`${baseId}-camx`}>Caméra X</label>
                <span className="mono tabular-nums">{camPos.x.toFixed(1)}</span>
              </div>
              <input
                id={`${baseId}-camx`}
                type="range"
                min={0.5}
                max={9.5}
                step={0.1}
                value={camPos.x}
                onChange={(e) => setCamPos((c) => ({ ...c, x: Number(e.target.value) }))}
              />
            </div>

            <div className="lab-control-row">
              <div className="lab-control-label">
                <label htmlFor={`${baseId}-camy`}>Caméra Y</label>
                <span className="mono tabular-nums">{camPos.y.toFixed(1)}</span>
              </div>
              <input
                id={`${baseId}-camy`}
                type="range"
                min={0.5}
                max={9.5}
                step={0.1}
                value={camPos.y}
                onChange={(e) => setCamPos((c) => ({ ...c, y: Number(e.target.value) }))}
              />
            </div>

            <div className="lab-control-row">
              <div className="lab-control-label">
                <label htmlFor={`${baseId}-bspstep`}>Animation peinture 1D</label>
                <span className="mono tabular-nums">{bspPaintStep} / 5</span>
              </div>
              <input
                id={`${baseId}-bspstep`}
                type="range"
                min={0}
                max={5}
                value={bspPaintStep}
                onChange={(e) => {
                  setIsPlayingBsp(false);
                  setBspPaintStep(Number(e.target.value));
                }}
              />
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    if (bspPaintStep >= 5) {
                      setBspPaintStep(0);
                      setIsPlayingBsp(true);
                    } else {
                      setIsPlayingBsp((p) => !p);
                    }
                  }}
                >
                  {isPlayingBsp ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
                  <span>{isPlayingBsp ? 'Pause' : 'Peindre pas-à-pas'}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="stack-sm">
            <p className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>
              Dans la technique du peintre (Depth-Sort), 4 facettes entrelacées font échouer les 4 tests
              de Newell-Newell-Sancha : échanger les paires fait boucler l’algorithme à l’infini.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setCycleCutApplied((v) => !v)}
            >
              <Scissors size={14} aria-hidden="true" />
              <span>
                {cycleCutApplied
                  ? 'Revenir au cycle bloquant'
                  : 'Couper la facette D (briser le cycle)'}
              </span>
            </button>
          </div>
        )}
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Z-Buffer Scanline, Back-Face Culling & Arbre BSP 2D'}
      subtitle={
        meta?.subtitle ??
        'Explorez la résolution pixel par pixel du Z-Buffer (invariance à l’ordre, triangles sécants, Δz = −A/C) et le parcours infixe d’un arbre BSP.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 4–11 & 19–21'}
      objectives={
        meta?.objectives ?? [
          'Vérifier l’invariance du Z-Buffer à l’ordre des polygones',
          'Observer le calcul incrémental Δz = −A/C en scanline',
          'Recalculer l’ordre infixe BSP sans reconstruire l’arbre',
        ]
      }
      tabs={[
        { id: 'zbuffer', label: '1. Z-Buffer Scanline & Back-Face' },
        { id: 'bsp', label: '2. Arbre BSP 2D & Cycle du Peintre' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => {
        setIsPlayingZ(false);
        setIsPlayingBsp(false);
        setActiveTab(id as 'zbuffer' | 'bsp');
      }}
      onReset={handleReset}
      visual={visualContent}
      controls={controlsContent}
      metrics={metrics}
      footerNote={
        activeTab === 'zbuffer'
          ? 'Astuce examen : cliquez sur un pixel de l’une des grilles 10×10 pour inspecter la formule z(x+1, y) = z(x, y) − A/C et le test z < z-buffer(x, y).'
          : 'Astuce examen : déplacez la caméra dans la scène 2D — l’arbre BSP reste strictement identique, seul l’ordre du parcours infixe change en O(N).'
      }
    />
  );
}
