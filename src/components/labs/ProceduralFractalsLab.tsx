import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Dices, Sparkles } from 'lucide-react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

interface ProceduralFractalsLabProps {
  meta?: ChapterLabMeta;
}

type FractalKind = 'koch' | 'sierpinski-tri' | 'sierpinski-carpet' | 'fern' | 'terrain';
type PaletteKind = 'bw' | 'bands' | 'smooth';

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

/** Générateur pseudo-aléatoire déterministe (Mulberry32) pour les fractales statistiques. */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Résout l'équation de Moran sum(s_k^D) = 1 par dichotomie (Diapo 19). */
function solveMoranDimension(scales: number[]): number {
  let lo = 0.01;
  let hi = 3.0;
  for (let i = 0; i < 48; i += 1) {
    const mid = (lo + hi) / 2;
    let sum = 0;
    for (const s of scales) sum += Math.pow(s, mid);
    if (sum > 1) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

interface FractalConfig {
  id: FractalKind;
  label: string;
  maxIter: number;
  defaultIter: number;
  formulaText: string;
  NLabel: string;
  SLabel: string;
}

const FRACTAL_CONFIGS: Record<FractalKind, FractalConfig> = {
  koch: {
    id: 'koch',
    label: 'Flocon de Koch',
    maxIter: 5,
    defaultIter: 3,
    formulaText: 'D = ln(4) / ln(3)',
    NLabel: '4',
    SLabel: '1/3',
  },
  'sierpinski-tri': {
    id: 'sierpinski-tri',
    label: 'Triangle Sierpiński',
    maxIter: 8,
    defaultIter: 5,
    formulaText: 'D = ln(3) / ln(2)',
    NLabel: '3',
    SLabel: '1/2',
  },
  'sierpinski-carpet': {
    id: 'sierpinski-carpet',
    label: 'Tapis Sierpiński',
    maxIter: 5,
    defaultIter: 3,
    formulaText: 'D = ln(8) / ln(3)',
    NLabel: '8',
    SLabel: '1/3',
  },
  fern: {
    id: 'fern',
    label: 'Arbre / Fougère',
    maxIter: 7,
    defaultIter: 5,
    formulaText: 'Σ S_k^D = 1 (Moran)',
    NLabel: '3 branches',
    SLabel: '0.68 / 0.56 / 0.44',
  },
  terrain: {
    id: 'terrain',
    label: 'Terrain brownien',
    maxIter: 9,
    defaultIter: 6,
    formulaText: 'D = 2 − H (auto-affine)',
    NLabel: '2 segments/pas',
    SLabel: 's_x=1/2, s_y=(1/2)^H',
  },
};

const JULIA_PRESETS = [
  { id: 'p1', label: '(-1.3, 0)', cx: -1.3, cy: 0.0, note: 'Diapo 25 · Connexe horizontal' },
  { id: 'p2', label: '(0.4, 0)', cx: 0.4, cy: 0.0, note: 'Diapo 25 · Poussière disjointe' },
  { id: 'p3', label: '(0.3, 0.5)', cx: 0.3, cy: 0.5, note: 'Diapo 25 · Spirale S connexe' },
  { id: 'p4', label: '-1', cx: -1.0, cy: 0.0, note: 'Bulbe principal · Basilique' },
  { id: 'p5', label: 'i', cx: 0.0, cy: 1.0, note: 'Frontière · Dendrite' },
] as const;

const BUF_SIZE = 240;
const M_XMIN = -2.1;
const M_XMAX = 0.9;
const M_YMIN = -1.5;
const M_YMAX = 1.5;
const J_RANGE = 2.15;

function paletteRgb(
  iter: number,
  maxIter: number,
  zx2: number,
  zy2: number,
  palette: PaletteKind,
  isDark: boolean,
): [number, number, number] {
  if (iter >= maxIter) {
    return isDark ? [12, 16, 24] : [18, 24, 34];
  }
  if (palette === 'bw') {
    return isDark ? [226, 232, 240] : [250, 248, 244];
  }
  if (palette === 'bands') {
    // Palette inspirée des diapositives 25 & 28 (bandes contrastées)
    const bandColors: Array<[number, number, number]> = [
      [14, 116, 144],
      [16, 185, 129],
      [234, 179, 8],
      [236, 72, 153],
      [139, 92, 246],
      [56, 189, 248],
    ];
    return bandColors[iter % bandColors.length];
  }
  // Spectre continu lissé (renormalisation logarithmique)
  const mod2 = Math.max(4, zx2 + zy2);
  const nu = iter + 1 - Math.log(Math.log(Math.sqrt(mod2))) / Math.LN2;
  const t = Math.max(0, Math.min(1, nu / Math.max(12, maxIter * 0.65)));
  const r = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.02))));
  const g = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.34))));
  const b = Math.round(255 * (0.5 + 0.5 * Math.cos(6.28318 * (t * 1.15 + 0.67))));
  return [r, g, b];
}

function testInMandelbrot(cx: number, cy: number, maxIter: number): { inside: boolean; escapeIter: number } {
  let x = 0;
  let y = 0;
  for (let k = 0; k < maxIter; k += 1) {
    const x2 = x * x;
    const y2 = y * y;
    if (x2 + y2 > 4) return { inside: false, escapeIter: k };
    y = 2 * x * y + cy;
    x = x2 - y2 + cx;
  }
  return { inside: true, escapeIter: maxIter };
}

export default function ProceduralFractalsLab({ meta }: ProceduralFractalsLabProps) {
  const { resolved, getToken } = useTheme();
  const baseId = useId().replace(/:/g, '');
  const [activeTab, setActiveTab] = useState<'selfsimilar' | 'mandelbrot'>('selfsimilar');

  // --- État Onglet 1 : Fractales auto-similaires & auto-affines ---
  const [fractalKind, setFractalKind] = useState<FractalKind>('koch');
  const [iterations, setIterations] = useState(3);
  const [randomness, setRandomness] = useState(0); // 0..100 %
  const [seed, setSeed] = useState(42);
  const [hurst, setHurst] = useState(0.5); // Mouvement brownien standard H = 0.5

  const fractalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- État Onglet 2 : Duo Mandelbrot <-> Julia & Orbite ---
  const [cParam, setCParam] = useState<{ cx: number; cy: number }>({ cx: -1.3, cy: 0.0 });
  const [z0Param, setZ0Param] = useState<{ x: number; y: number }>({ x: 0.25, y: 0.35 });
  const [maxIter, setMaxIter] = useState(64);
  const [palette, setPalette] = useState<PaletteKind>('bands');
  const [showOrbitOverlay, setShowOrbitOverlay] = useState(true);

  const mandelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const juliaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mandelCacheRef = useRef<ImageData | null>(null);
  const dragMandelRef = useRef(false);
  const dragJuliaRef = useRef(false);

  const fConfig = FRACTAL_CONFIGS[fractalKind];
  const clampedIter = Math.min(iterations, fConfig.maxIter);

  // Calcul des métriques exactes de la fractale (Dimension D, N_k, taille en pixels)
  const fractalStats = useMemo(() => {
    const k = clampedIter;
    if (fractalKind === 'koch') {
      const D = Math.log(4) / Math.log(3);
      const count = 3 * 4 ** k;
      const baseLenPx = 220;
      const sizePx = baseLenPx / 3 ** k;
      return { D, count, sizePx, unit: 'segments' };
    }
    if (fractalKind === 'sierpinski-tri') {
      const D = Math.log(3) / Math.log(2);
      const count = 3 ** k;
      const baseLenPx = 240;
      const sizePx = baseLenPx / 2 ** k;
      return { D, count, sizePx, unit: 'triangles' };
    }
    if (fractalKind === 'sierpinski-carpet') {
      const D = Math.log(8) / Math.log(3);
      const count = 8 ** k;
      const baseLenPx = 240;
      const sizePx = baseLenPx / 3 ** k;
      return { D, count, sizePx, unit: 'carrés' };
    }
    if (fractalKind === 'fern') {
      const scales = [0.68, 0.56, 0.44];
      const D = solveMoranDimension(scales);
      const count = Math.round((3 ** (k + 1) - 1) / 2);
      const baseLenPx = 88;
      const sizePx = baseLenPx * Math.pow(0.44, k);
      return { D, count, sizePx, unit: 'branches' };
    }
    // terrain (mouvement brownien auto-affine)
    const D = 2 - hurst;
    const count = 2 ** k;
    const baseLenPx = 420;
    const sizePx = baseLenPx / 2 ** k;
    return { D, count, sizePx, unit: 'segments' };
  }, [fractalKind, clampedIter, hurst]);

  // Dessin HiDPI de l'onglet 1 (Fractales auto-similaires & auto-affines)
  useEffect(() => {
    if (activeTab !== 'selfsimilar') return;
    const canvas = fractalCanvasRef.current;
    if (!canvas) return;
    const W = 460;
    const H = 310;
    const ctx = setupHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    const bg = getToken('--surface-canvas', '#faf8f4');
    const inset = getToken('--surface-inset', '#eae4d9');
    const accentPrimary = getToken('--accent-primary', '#0c5687');
    const accentSecondary = getToken('--accent-secondary', '#0b6e68');
    const success = getToken('--status-success', '#116943');
    const textMuted = getToken('--text-muted', '#576374');
    const isDark = resolved === 'dark';

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const rng = createRng(seed * 997 + clampedIter * 31 + fractalKind.length * 17);
    const randAmp = randomness / 100;

    if (fractalKind === 'koch') {
      const cx = W / 2;
      const cy = H / 2 + 6;
      const radius = 122;
      const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
      let pts: Array<[number, number]> = angles.map((a) => [
        cx + radius * Math.cos(a),
        cy + radius * Math.sin(a),
      ]);

      for (let it = 0; it < clampedIter; it += 1) {
        const next: Array<[number, number]> = [];
        for (let i = 0; i < pts.length; i += 1) {
          const a = pts[i];
          const b = pts[(i + 1) % pts.length];
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const p1: [number, number] = [a[0] + dx / 3, a[1] + dy / 3];
          const p3: [number, number] = [a[0] + (2 * dx) / 3, a[1] + (2 * dy) / 3];
          const vx = p3[0] - p1[0];
          const vy = p3[1] - p1[1];
          // Variation aléatoire statistique (Diapo 14 : orientation / hauteur du pic)
          const flip = randAmp > 0.25 && rng() < randAmp * 0.42 ? -1 : 1;
          const heightScale = 1 + (rng() - 0.5) * 0.85 * randAmp;
          const cos60 = 0.5;
          const sin60 = (Math.sqrt(3) / 2) * flip * heightScale;
          const peak: [number, number] = [
            p1[0] + vx * cos60 + vy * sin60,
            p1[1] - vx * sin60 + vy * cos60,
          ];
          next.push(a, p1, peak, p3);
        }
        pts = next;
      }

      ctx.beginPath();
      pts.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(12, 86, 135, 0.11)';
      ctx.fill();
      ctx.strokeStyle = accentPrimary;
      ctx.lineWidth = clampedIter >= 4 ? 1.1 : 1.7;
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else if (fractalKind === 'sierpinski-tri') {
      const side = 264;
      const triH = (side * Math.sqrt(3)) / 2;
      const top: [number, number] = [W / 2, (H - triH) / 2 + 4];
      const left: [number, number] = [W / 2 - side / 2, top[1] + triH];
      const right: [number, number] = [W / 2 + side / 2, top[1] + triH];

      ctx.beginPath();
      const drawTri = (a: [number, number], b: [number, number], c: [number, number], depth: number) => {
        if (depth === 0) {
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.lineTo(c[0], c[1]);
          ctx.closePath();
          return;
        }
        const jitter = (p: [number, number], q: [number, number]): [number, number] => {
          const t = 0.5 + (rng() - 0.5) * 0.24 * randAmp;
          return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        };
        const ab = jitter(a, b);
        const bc = jitter(b, c);
        const ca = jitter(c, a);
        drawTri(a, ab, ca, depth - 1);
        drawTri(ab, b, bc, depth - 1);
        drawTri(ca, bc, c, depth - 1);
      };
      drawTri(top, left, right, clampedIter);
      ctx.fillStyle = accentPrimary;
      ctx.fill();
    } else if (fractalKind === 'sierpinski-carpet') {
      const size = 246;
      const x0 = (W - size) / 2;
      const y0 = (H - size) / 2;
      ctx.fillStyle = accentPrimary;
      ctx.fillRect(x0, y0, size, size);

      ctx.fillStyle = bg;
      const punch = (x: number, y: number, s: number, depth: number) => {
        if (depth === 0) return;
        const sub = s / 3;
        const jx = (rng() - 0.5) * sub * 0.28 * randAmp;
        const jy = (rng() - 0.5) * sub * 0.28 * randAmp;
        ctx.fillRect(x + sub + jx, y + sub + jy, sub, sub);
        if (depth === 1) return;
        for (let r = 0; r < 3; r += 1) {
          for (let c = 0; c < 3; c += 1) {
            if (r === 1 && c === 1) continue;
            punch(x + c * sub, y + r * sub, sub, depth - 1);
          }
        }
      };
      punch(x0, y0, size, clampedIter);
    } else if (fractalKind === 'fern') {
      // Arbre / Fougère fractale (Diapos 8-9 & 15) avec 3 facteurs d'échelle hétérogènes
      const drawBranch = (x: number, y: number, len: number, angle: number, depth: number) => {
        const nx = x + Math.cos(angle) * len;
        const ny = y + Math.sin(angle) * len;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nx, ny);
        ctx.strokeStyle = depth <= 2 ? success : accentSecondary;
        ctx.lineWidth = Math.max(0.8, depth * 0.95);
        ctx.lineCap = 'round';
        ctx.stroke();

        if (depth <= 0) return;
        const aJit = (rng() - 0.5) * 0.42 * randAmp;
        const sJit = 1 + (rng() - 0.5) * 0.26 * randAmp;
        drawBranch(nx, ny, len * 0.68 * sJit, angle - 0.08 + aJit, depth - 1);
        drawBranch(nx, ny, len * 0.56 * sJit, angle - 0.58 + aJit, depth - 1);
        drawBranch(nx, ny, len * 0.44 * sJit, angle + 0.64 - aJit, depth - 1);
      };
      drawBranch(W / 2, H - 18, 84, -Math.PI / 2, clampedIter);
    } else {
      // Terrain auto-affine 1D (Déplacement du point milieu / Mouvement brownien — Diapos 22-23)
      const count = 2 ** clampedIter;
      const heights = new Float64Array(count + 1);
      heights[0] = 0;
      heights[count] = 0;
      let step = count;
      let amp = 82;
      const decay = Math.pow(0.5, hurst);
      // En mode 0% aléatoire, oscillation déterministe triangulaire ; >0% : vrai brownien stochastique
      let altSign = 1;
      while (step > 1) {
        const half = step >> 1;
        for (let i = 0; i < count; i += step) {
          const mid = i + half;
          const avg = 0.5 * (heights[i] + heights[i + step]);
          const detNoise = altSign * 0.62;
          const stoNoise = (rng() * 2 - 1);
          const mix = detNoise * (1 - randAmp) + stoNoise * randAmp;
          heights[mid] = avg + mix * amp;
          altSign *= -1;
        }
        step = half;
        amp *= decay;
      }

      const padX = 20;
      const plotW = W - padX * 2;
      const baseY = H * 0.58;

      // Ligne d'horizon de référence
      ctx.strokeStyle = inset;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, baseY);
      ctx.lineTo(W - padX, baseY);
      ctx.stroke();

      // Remplissage montagne sous la courbe
      ctx.beginPath();
      ctx.moveTo(padX, H - 20);
      for (let i = 0; i <= count; i += 1) {
        const px = padX + (i / count) * plotW;
        const py = Math.max(24, Math.min(H - 28, baseY - heights[i]));
        ctx.lineTo(px, py);
      }
      ctx.lineTo(W - padX, H - 20);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 40, 0, H - 20);
      grad.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.38)' : 'rgba(12, 86, 135, 0.26)');
      grad.addColorStop(1, isDark ? 'rgba(45, 212, 191, 0.04)' : 'rgba(11, 110, 104, 0.05)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Crête du terrain
      ctx.beginPath();
      for (let i = 0; i <= count; i += 1) {
        const px = padX + (i / count) * plotW;
        const py = Math.max(24, Math.min(H - 28, baseY - heights[i]));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = accentPrimary;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = textMuted;
      ctx.font = '600 10px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`H = ${hurst.toFixed(2)} · s_x = 1/2 ≠ s_y = (1/2)^H = ${decay.toFixed(2)}`, padX, 20);
    }
  }, [activeTab, fractalKind, clampedIter, randomness, seed, hurst, resolved, getToken]);

  // ===========================================================================
  // Onglet 2 : Calcul & Rendu fluide ImageData Mandelbrot <-> Julia + Orbite
  // ===========================================================================
  const mandelStatus = useMemo(
    () => testInMandelbrot(cParam.cx, cParam.cy, maxIter),
    [cParam.cx, cParam.cy, maxIter],
  );

  // Calcul de l'orbite z_0 -> z_1 -> ... -> z_k dans Julia
  const orbitData = useMemo(() => {
    const pts: Array<{ k: number; x: number; y: number; mod: number }> = [];
    let x = z0Param.x;
    let y = z0Param.y;
    let escapedAt: number | null = null;

    for (let k = 0; k <= maxIter; k += 1) {
      const mod = Math.hypot(x, y);
      if (pts.length < 36) {
        pts.push({ k, x, y, mod });
      }
      if (mod > 2) {
        escapedAt = k;
        break;
      }
      const nx = x * x - y * y + cParam.cx;
      const ny = 2 * x * y + cParam.cy;
      x = nx;
      y = ny;
    }

    let fate: { label: string; tone: 'success' | 'warning' | 'danger' };
    if (escapedAt === null) {
      fate = { label: 'Borné / Attracteur (ne diverge pas)', tone: 'success' };
    } else if (escapedAt >= Math.max(10, Math.round(maxIter * 0.4))) {
      fate = { label: `Près de la frontière (diverge à k = ${escapedAt})`, tone: 'warning' };
    } else {
      fate = { label: `Diverge à l'itération k = ${escapedAt}`, tone: 'danger' };
    }

    return { pts, escapedAt, fate };
  }, [z0Param.x, z0Param.y, cParam.cx, cParam.cy, maxIter]);

  // 1) Cache de l'image brute Mandelbrot (recalculé seulement si maxIter / palette / thème changent)
  useEffect(() => {
    if (activeTab !== 'mandelbrot') return;
    const canvas = mandelCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== BUF_SIZE || canvas.height !== BUF_SIZE) {
      canvas.width = BUF_SIZE;
      canvas.height = BUF_SIZE;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(BUF_SIZE, BUF_SIZE);
    const data = img.data;
    const isDark = resolved === 'dark';

    for (let py = 0; py < BUF_SIZE; py += 1) {
      const ci = M_YMAX - (py / (BUF_SIZE - 1)) * (M_YMAX - M_YMIN);
      for (let px = 0; px < BUF_SIZE; px += 1) {
        const cr = M_XMIN + (px / (BUF_SIZE - 1)) * (M_XMAX - M_XMIN);
        let zr = 0;
        let zi = 0;
        let zr2 = 0;
        let zi2 = 0;
        let k = 0;
        while (zr2 + zi2 <= 4 && k < maxIter) {
          zi = 2 * zr * zi + ci;
          zr = zr2 - zi2 + cr;
          zr2 = zr * zr;
          zi2 = zi * zi;
          k += 1;
        }
        const [r, g, b] = paletteRgb(k, maxIter, zr2, zi2, palette, isDark);
        const idx = (py * BUF_SIZE + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    mandelCacheRef.current = img;
  }, [activeTab, maxIter, palette, resolved]);

  // 2) Dessin du canvas Mandelbrot + réticule c (rapide à 60fps depuis le cache)
  useEffect(() => {
    if (activeTab !== 'mandelbrot') return;
    const canvas = mandelCanvasRef.current;
    const cache = mandelCacheRef.current;
    if (!canvas || !cache) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.putImageData(cache, 0, 0);

    // Axes Re/Im discrets
    const axX = ((0 - M_XMIN) / (M_XMAX - M_XMIN)) * (BUF_SIZE - 1);
    const axY = ((M_YMAX - 0) / (M_YMAX - M_YMIN)) * (BUF_SIZE - 1);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, axY);
    ctx.lineTo(BUF_SIZE, axY);
    ctx.moveTo(axX, 0);
    ctx.lineTo(axX, BUF_SIZE);
    ctx.stroke();

    // Réticule c
    const cxPx = ((cParam.cx - M_XMIN) / (M_XMAX - M_XMIN)) * (BUF_SIZE - 1);
    const cyPx = ((M_YMAX - cParam.cy) / (M_YMAX - M_YMIN)) * (BUF_SIZE - 1);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cxPx - 10, cyPx);
    ctx.lineTo(cxPx + 10, cyPx);
    ctx.moveTo(cxPx, cyPx - 10);
    ctx.lineTo(cxPx, cyPx + 10);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cxPx, cyPx, 5.5, 0, Math.PI * 2);
    ctx.stroke();
  }, [activeTab, cParam, maxIter, palette, resolved]);

  // 3) Calcul & rendu temps réel de l'ensemble de Julia J_c + Cercle |z|=2 + Orbite
  useEffect(() => {
    if (activeTab !== 'mandelbrot') return;
    const canvas = juliaCanvasRef.current;
    if (!canvas) return;
    if (canvas.width !== BUF_SIZE || canvas.height !== BUF_SIZE) {
      canvas.width = BUF_SIZE;
      canvas.height = BUF_SIZE;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(BUF_SIZE, BUF_SIZE);
    const data = img.data;
    const isDark = resolved === 'dark';
    const { cx, cy } = cParam;

    for (let py = 0; py < BUF_SIZE; py += 1) {
      const zy0 = J_RANGE - (py / (BUF_SIZE - 1)) * (2 * J_RANGE);
      for (let px = 0; px < BUF_SIZE; px += 1) {
        let zr = -J_RANGE + (px / (BUF_SIZE - 1)) * (2 * J_RANGE);
        let zi = zy0;
        let zr2 = zr * zr;
        let zi2 = zi * zi;
        let k = 0;
        while (zr2 + zi2 <= 4 && k < maxIter) {
          zi = 2 * zr * zi + cy;
          zr = zr2 - zi2 + cx;
          zr2 = zr * zr;
          zi2 = zi * zi;
          k += 1;
        }
        const [r, g, b] = paletteRgb(k, maxIter, zr2, zi2, palette, isDark);
        const idx = (py * BUF_SIZE + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    if (showOrbitOverlay) {
      const toJx = (re: number) => ((re + J_RANGE) / (2 * J_RANGE)) * (BUF_SIZE - 1);
      const toJy = (im: number) => ((J_RANGE - im) / (2 * J_RANGE)) * (BUF_SIZE - 1);

      // Cercle d'échappement |z| = 2
      const radPx = (2 / (2 * J_RANGE)) * (BUF_SIZE - 1);
      ctx.save();
      ctx.strokeStyle = palette === 'bw' && !isDark ? 'rgba(180, 35, 24, 0.72)' : 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(BUF_SIZE / 2, BUF_SIZE / 2, radPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Trajectoire de l'orbite z0 -> z1 -> ... -> zk
      if (orbitData.pts.length > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        orbitData.pts.forEach((pt, idx) => {
          const x = toJx(pt.x);
          const y = toJy(pt.y);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        orbitData.pts.slice(0, 12).forEach((pt, idx) => {
          const x = toJx(pt.x);
          const y = toJy(pt.y);
          ctx.beginPath();
          ctx.arc(x, y, idx === 0 ? 4.5 : 2.8, 0, Math.PI * 2);
          ctx.fillStyle = idx === 0 ? '#ef4444' : '#fde047';
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }
      ctx.restore();
    }
  }, [activeTab, cParam, maxIter, palette, showOrbitOverlay, orbitData.pts, resolved]);

  const updateCFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const cx = Number((M_XMIN + u * (M_XMAX - M_XMIN)).toFixed(3));
    const cy = Number((M_YMAX - v * (M_YMAX - M_YMIN)).toFixed(3));
    setCParam({ cx, cy });
  };

  const updateZ0FromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const x = Number((-J_RANGE + u * (2 * J_RANGE)).toFixed(3));
    const y = Number((J_RANGE - v * (2 * J_RANGE)).toFixed(3));
    setZ0Param({ x, y });
  };

  const handleReset = () => {
    if (activeTab === 'selfsimilar') {
      setFractalKind('koch');
      setIterations(3);
      setRandomness(0);
      setSeed(42);
      setHurst(0.5);
    } else {
      setCParam({ cx: -1.3, cy: 0.0 });
      setZ0Param({ x: 0.25, y: 0.35 });
      setMaxIter(64);
      setPalette('bands');
      setShowOrbitOverlay(true);
    }
  };

  const belowResolutionLimit = fractalStats.sizePx < 1.0;

  const metrics: LabMetricItem[] =
    activeTab === 'selfsimilar'
      ? [
          { label: 'Dimension D', value: fractalStats.D.toFixed(4), tone: 'accent' },
          { label: 'Subdivisions N / S', value: `${fConfig.NLabel} · ${fConfig.SLabel}` },
          {
            label: `Primitives (${fractalStats.unit})`,
            value: fractalStats.count.toLocaleString('fr-FR'),
          },
          {
            label: 'Taille primitive (px)',
            value: `${fractalStats.sizePx.toFixed(2)} px`,
            tone: belowResolutionLimit ? 'warning' : 'success',
          },
        ]
      : [
          {
            label: 'Paramètre c',
            value: `(${cParam.cx.toFixed(2)}, ${cParam.cy.toFixed(2)})`,
            tone: 'accent',
          },
          {
            label: 'Topologie J_c (Diapo 27)',
            value: mandelStatus.inside ? 'c ∈ ℳ (Connexe)' : 'c ∉ ℳ (Disjoint)',
            tone: mandelStatus.inside ? 'success' : 'danger',
          },
          {
            label: 'Point sonde z₀',
            value: `(${z0Param.x.toFixed(2)}, ${z0Param.y.toFixed(2)})`,
          },
          {
            label: 'Destin orbite',
            value: orbitData.escapedAt === null ? 'Borné' : `Échappe k=${orbitData.escapedAt}`,
            tone: orbitData.fate.tone,
          },
        ];

  const visualContent =
    activeTab === 'selfsimilar' ? (
      <div className="stack-sm">
        <div
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-2)',
          }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.25rem' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
              {fConfig.label} — Itération k = {clampedIter}
            </span>
            <span className="mono text-muted" style={{ fontSize: '0.73rem' }}>
              {fConfig.formulaText} = {fractalStats.D.toFixed(4)}
            </span>
          </div>
          <canvas
            ref={fractalCanvasRef}
            role="img"
            aria-label={`${fConfig.label} à l'itération ${clampedIter}, dimension fractale ${fractalStats.D.toFixed(4)}, ${fractalStats.count} ${fractalStats.unit}`}
            style={{
              inlineSize: '100%',
              maxInlineSize: '460px',
              aspectRatio: '460 / 310',
              display: 'block',
              marginInline: 'auto',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            Rendu de la fractale {fConfig.label}.
          </canvas>
        </div>

        {/* Alerte pédagogique dès que la primitive devient < 1 px (Diapo 5) */}
        {belowResolutionLimit && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-2)',
              padding: 'var(--space-3)',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--tint-warning)',
              border: '1px solid var(--status-warning)',
              color: 'var(--text-primary)',
              fontSize: 'var(--text-xs)',
            }}
          >
            <AlertTriangle
              size={16}
              aria-hidden="true"
              style={{ color: 'var(--status-warning)', flexShrink: 0, marginBlockStart: '1px' }}
            />
            <div>
              <strong style={{ color: 'var(--status-warning)' }}>
                Limite de résolution écran atteinte ({fractalStats.sizePx.toFixed(2)} px &lt; 1 px — Diapo 5)
              </strong>{' '}
              : les primitives générées sont désormais plus petites qu’un pixel ; augmenter davantage
              les itérations multiplie le temps de calcul sans améliorer le détail visible.
            </div>
          </div>
        )}
      </div>
    ) : (
      /* Onglet 2 : Duo synchronisé Mandelbrot <-> Julia + Tableau d'orbite */
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(13.5rem, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Canvas gauche : Mandelbrot (plan des c) */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.3rem' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                Mandelbrot ℳ (cliquer c)
              </span>
              <span
                className="pill-badge"
                data-tone={mandelStatus.inside ? 'success' : 'danger'}
              >
                {mandelStatus.inside ? 'c ∈ ℳ' : 'c ∉ ℳ'}
              </span>
            </div>
            <canvas
              ref={mandelCanvasRef}
              onPointerDown={(e) => {
                dragMandelRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateCFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragMandelRef.current) updateCFromPointer(e);
              }}
              onPointerUp={(e) => {
                dragMandelRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              role="img"
              aria-label={`Ensemble de Mandelbrot avec réticule sélectionné en c = ${cParam.cx} + ${cParam.cy}i`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '240px',
                aspectRatio: '1 / 1',
                display: 'block',
                marginInline: 'auto',
                cursor: 'crosshair',
                touchAction: 'none',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Ensemble de Mandelbrot.
            </canvas>
          </div>

          {/* Canvas droit : Julia J_c + cercle |z|=2 + orbite */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
            }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.3rem' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                Julia J_c (cliquer z₀)
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                |z| = 2 en pointillé
              </span>
            </div>
            <canvas
              ref={juliaCanvasRef}
              onPointerDown={(e) => {
                dragJuliaRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateZ0FromPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragJuliaRef.current) updateZ0FromPointer(e);
              }}
              onPointerUp={(e) => {
                dragJuliaRef.current = false;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              role="img"
              aria-label={`Ensemble de Julia pour c = ${cParam.cx} + ${cParam.cy}i avec trace d'orbite partant de z0`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '240px',
                aspectRatio: '1 / 1',
                display: 'block',
                marginInline: 'auto',
                cursor: 'crosshair',
                touchAction: 'none',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Ensemble de Julia synchronisé.
            </canvas>
          </div>
        </div>

        {/* Traceur numérique des 6 premiers itérés de l'orbite z_k+1 = z_k² + c */}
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
              Orbite F(z) = z² + c depuis z₀ = ({z0Param.x.toFixed(2)}, {z0Param.y.toFixed(2)})
            </span>
            <span className="pill-badge" data-tone={orbitData.fate.tone}>
              {orbitData.fate.label}
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(7.2rem, 1fr))',
              gap: '0.35rem',
            }}
          >
            {orbitData.pts.slice(0, 6).map((pt) => (
              <div
                key={pt.k}
                className="mono tabular-nums"
                style={{
                  fontSize: '0.72rem',
                  padding: '0.3rem 0.45rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: pt.mod > 2 ? 'var(--tint-danger)' : 'var(--surface-subtle)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontWeight: 700, color: pt.mod > 2 ? 'var(--status-danger)' : 'var(--accent-primary)' }}>
                  z_{pt.k} (|z|={pt.mod.toFixed(2)})
                </div>
                <div className="text-secondary">
                  ({pt.x.toFixed(2)}, {pt.y.toFixed(2)})
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  const controlsContent =
    activeTab === 'selfsimilar' ? (
      <>
        <div className="lab-control-row">
          <span className="field-label">Famille fractale (Diapos 7–23)</span>
          <div className="row-wrap">
            {(Object.keys(FRACTAL_CONFIGS) as FractalKind[]).map((key) => (
              <button
                key={key}
                type="button"
                className="toggle-chip"
                aria-pressed={fractalKind === key}
                onClick={() => {
                  setFractalKind(key);
                  setIterations(FRACTAL_CONFIGS[key].defaultIter);
                }}
              >
                {FRACTAL_CONFIGS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-iter`}>Nombre d’itérations k</label>
            <span className="mono tabular-nums">
              {clampedIter} / {fConfig.maxIter}
            </span>
          </div>
          <input
            id={`${baseId}-iter`}
            type="range"
            min={fractalKind === 'terrain' ? 1 : 0}
            max={fConfig.maxIter}
            step={1}
            value={clampedIter}
            onChange={(e) => setIterations(Number(e.target.value))}
          />
        </div>

        {fractalKind === 'terrain' && (
          <div className="lab-control-row">
            <div className="lab-control-label">
              <label htmlFor={`${baseId}-hurst`}>Paramètre de Hurst H (rugosité D = 2 − H)</label>
              <span className="mono tabular-nums">{hurst.toFixed(2)}</span>
            </div>
            <input
              id={`${baseId}-hurst`}
              type="range"
              min={0.2}
              max={0.85}
              step={0.05}
              value={hurst}
              onChange={(e) => setHurst(Number(e.target.value))}
            />
          </div>
        )}

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-rand`}>Variation aléatoire statistique (Diapo 14)</label>
            <span className="mono tabular-nums">{randomness}%</span>
          </div>
          <input
            id={`${baseId}-rand`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={randomness}
            onChange={(e) => setRandomness(Number(e.target.value))}
          />
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockStart: '0.2rem' }}>
            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
              {randomness === 0 ? 'Mode déterministe pur' : `Mode statistique · graine #${seed}`}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (randomness === 0) setRandomness(45);
                setSeed((s) => s + 1);
              }}
            >
              <Dices size={13} aria-hidden="true" />
              <span>Nouvelle graine</span>
            </button>
          </div>
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="field-label">Presets exacts du cours (Diapos 25 &amp; 27)</span>
          <div className="row-wrap">
            {JULIA_PRESETS.map((p) => {
              const active =
                Math.abs(cParam.cx - p.cx) < 0.015 && Math.abs(cParam.cy - p.cy) < 0.015;
              return (
                <button
                  key={p.id}
                  type="button"
                  className="toggle-chip"
                  aria-pressed={active}
                  onClick={() => setCParam({ cx: p.cx, cy: p.cy })}
                >
                  <Sparkles size={11} aria-hidden="true" />
                  <span className="mono">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-cre`}>Partie réelle Re(c)</label>
            <span className="mono tabular-nums">{cParam.cx.toFixed(3)}</span>
          </div>
          <input
            id={`${baseId}-cre`}
            type="range"
            min={-2.0}
            max={0.8}
            step={0.01}
            value={cParam.cx}
            onChange={(e) => setCParam((prev) => ({ ...prev, cx: Number(e.target.value) }))}
          />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-cim`}>Partie imaginaire Im(c)</label>
            <span className="mono tabular-nums">{cParam.cy.toFixed(3)}</span>
          </div>
          <input
            id={`${baseId}-cim`}
            type="range"
            min={-1.35}
            max={1.35}
            step={0.01}
            value={cParam.cy}
            onChange={(e) => setCParam((prev) => ({ ...prev, cy: Number(e.target.value) }))}
          />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-maxit`}>Itérations max (max_iter)</label>
            <span className="mono tabular-nums">{maxIter}</span>
          </div>
          <input
            id={`${baseId}-maxit`}
            type="range"
            min={20}
            max={120}
            step={4}
            value={maxIter}
            onChange={(e) => setMaxIter(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label htmlFor={`${baseId}-pal`} className="field-label">
            Palette de coloration (temps d’échappement)
          </label>
          <select
            id={`${baseId}-pal`}
            className="field-select"
            value={palette}
            onChange={(e) => setPalette(e.target.value as PaletteKind)}
          >
            <option value="bands">Bandes d’échappement (Diapos 25 &amp; 28)</option>
            <option value="bw">Noir &amp; Blanc binaire (Diapo 26)</option>
            <option value="smooth">Spectre continu lissé</option>
          </select>
        </div>

        <label
          htmlFor={`${baseId}-orb-tog`}
          className="row-wrap"
          style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}
        >
          <input
            id={`${baseId}-orb-tog`}
            type="checkbox"
            checked={showOrbitOverlay}
            onChange={(e) => setShowOrbitOverlay(e.target.checked)}
          />
          <span>Afficher le cercle d’échappement |z| = 2 &amp; l’orbite z₀ → z_k</span>
        </label>
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Fractales Auto-Similaires, Dimension D & Duo Mandelbrot ↔ Julia'}
      subtitle={
        meta?.subtitle ??
        'Construisez les fractales du cours (déterministes, statistiques et auto-affines) et explorez en direct la correspondance entre Mandelbrot et Julia.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 5–29'}
      objectives={
        meta?.objectives ?? [
          'Calculer la dimension fractale D = ln(N)/ln(1/S) et repérer la limite < 1 px',
          'Comparer fractales déterministes, statistiques et auto-affines (brownien)',
          'Relier l’appartenance c ∈ ℳ à la connexité de l’ensemble de Julia J_c',
        ]
      }
      tabs={[
        { id: 'selfsimilar', label: '1. Fractales & Dimension D' },
        { id: 'mandelbrot', label: '2. Duo Mandelbrot ↔ Julia' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as 'selfsimilar' | 'mandelbrot')}
      onReset={handleReset}
      visual={visualContent}
      controls={controlsContent}
      metrics={metrics}
      footerNote={
        activeTab === 'selfsimilar'
          ? 'Astuce examen : poussez le flocon de Koch à k = 5 ou le tapis de Sierpiński à k = 5 pour observer la limite de résolution écran (< 1 px) évoquée en diapositive 5.'
          : 'Astuce examen : comparez c = (-1.3, 0) et c = (0.3, 0.5) (dans ℳ → Julia connexe) avec c = (0.4, 0) (hors de ℳ → poussière de Cantor totalement discontinue).'
      }
    />
  );
}
