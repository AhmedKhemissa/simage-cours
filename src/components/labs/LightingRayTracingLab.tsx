import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Play, Sparkles, Sun, Zap } from 'lucide-react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

interface LightingRayTracingLabProps {
  meta?: ChapterLabMeta;
}

interface Vec2 {
  x: number;
  y: number;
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
// Presets matériaux pour le modèle de Phong (Onglet 1)
// =============================================================================
interface MaterialPreset {
  id: 'chalk' | 'plastic' | 'metal';
  label: string;
  ka: number;
  kd: number;
  ks: number;
  n: number;
  diffuseRgb: [number, number, number];
  specularRgb: [number, number, number];
}

const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    id: 'chalk',
    label: 'Craie (n = 1)',
    ka: 0.22,
    kd: 0.86,
    ks: 0.08,
    n: 1,
    diffuseRgb: [0.82, 0.77, 0.68],
    specularRgb: [0.95, 0.94, 0.9],
  },
  {
    id: 'plastic',
    label: 'Plastique (n = 16)',
    ka: 0.18,
    kd: 0.72,
    ks: 0.58,
    n: 16,
    diffuseRgb: [0.16, 0.68, 0.44],
    specularRgb: [1.0, 1.0, 1.0],
  },
  {
    id: 'metal',
    label: 'Métal poli (n = 96)',
    ka: 0.14,
    kd: 0.34,
    ks: 0.92,
    n: 96,
    diffuseRgb: [0.85, 0.62, 0.22],
    specularRgb: [1.0, 0.86, 0.52],
  },
];

// =============================================================================
// Moteur de lancer de rayon 2D analytique (Onglet 2)
// =============================================================================
interface CircleObj {
  id: 'S1';
  center: Vec2;
  radius: number;
}

interface SegmentObj {
  id: 'S2' | 'S3';
  label: string;
  a: Vec2;
  b: Vec2;
  kr: number;
  kd: number;
  opaque: true;
}

const RT_SCENE = {
  cam: { x: 34, y: 158 } as Vec2,
  disk: { id: 'S1' as const, center: { x: 194, y: 152 }, radius: 52 } as CircleObj,
  mirror: {
    id: 'S2' as const,
    label: 'Miroir S₂',
    a: { x: 118, y: 28 },
    b: { x: 266, y: 54 },
    kr: 0.85,
    kd: 0.15,
    opaque: true as const,
  } as SegmentObj,
  obstacle: {
    id: 'S3' as const,
    label: 'Obstacle S₃',
    a: { x: 264, y: 238 },
    b: { x: 356, y: 178 },
    kr: 0.1,
    kd: 0.75,
    opaque: true as const,
  } as SegmentObj,
};

interface RayHit {
  surfaceId: 'S1' | 'S2' | 'S3';
  t: number;
  point: Vec2;
  normalOut: Vec2;
  isDisk: boolean;
}

interface TracedSegment {
  from: Vec2;
  to: Vec2;
  kind: 'primary' | 'R' | 'T' | 'shadow-lit' | 'shadow-blocked';
  label?: string;
  insideDisk?: boolean;
  tir?: boolean;
}

interface RayTreeNode {
  id: string;
  label: string;
  edgeKind: 'P' | 'R' | 'T';
  depth: number;
  localI: number;
  totalI: number;
  inShadow: boolean;
  tir: boolean;
  theta1Deg?: number;
  theta2Deg?: number;
  left?: RayTreeNode; // Réfléchi R
  right?: RayTreeNode; // Transmis T
}

function dot2(a: Vec2, b: Vec2): number {
  return a.x * b.x + a.y * b.y;
}

function norm2(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

function intersectCircle(origin: Vec2, dir: Vec2, circle: CircleObj) {
  const vx = origin.x - circle.center.x;
  const vy = origin.y - circle.center.y;
  const b = dir.x * vx + dir.y * vy;
  const c = vx * vx + vy * vy - circle.radius * circle.radius;
  const discPrime = b * b - c;
  if (discPrime < 0) {
    return { hit: false as const, b, c, discPrime, s1: null, s2: null };
  }
  const sq = Math.sqrt(discPrime);
  const s1 = -b - sq;
  const s2 = -b + sq;
  const EPS = 0.6;
  const t = s1 > EPS ? s1 : s2 > EPS ? s2 : null;
  if (t === null) {
    return { hit: false as const, b, c, discPrime, s1, s2 };
  }
  const point = { x: origin.x + t * dir.x, y: origin.y + t * dir.y };
  const normalOut = norm2({ x: point.x - circle.center.x, y: point.y - circle.center.y });
  return { hit: true as const, t, point, normalOut, b, c, discPrime, s1, s2 };
}

function intersectSegment(origin: Vec2, dir: Vec2, seg: SegmentObj): RayHit | null {
  const sx = seg.b.x - seg.a.x;
  const sy = seg.b.y - seg.a.y;
  const denom = dir.x * sy - dir.y * sx;
  if (Math.abs(denom) < 1e-6) return null;
  const qpx = seg.a.x - origin.x;
  const qpy = seg.a.y - origin.y;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dir.y - qpy * dir.x) / denom;
  if (t <= 0.6 || u < 0 || u > 1) return null;
  const point = { x: origin.x + t * dir.x, y: origin.y + t * dir.y };
  let n = norm2({ x: -sy, y: sx });
  if (dot2(n, dir) > 0) {
    n = { x: -n.x, y: -n.y };
  }
  return { surfaceId: seg.id, t, point, normalOut: n, isDisk: false };
}

function intersectScene(origin: Vec2, dir: Vec2): RayHit | null {
  let best: RayHit | null = null;
  const cHit = intersectCircle(origin, dir, RT_SCENE.disk);
  if (cHit.hit) {
    best = {
      surfaceId: 'S1',
      t: cHit.t,
      point: cHit.point,
      normalOut: cHit.normalOut,
      isDisk: true,
    };
  }
  for (const seg of [RT_SCENE.mirror, RT_SCENE.obstacle]) {
    const sHit = intersectSegment(origin, dir, seg);
    if (sHit && (!best || sHit.t < best.t)) {
      best = sHit;
    }
  }
  return best;
}

function isShadowBlocked(point: Vec2, lightPos: Vec2): boolean {
  const toLight = { x: lightPos.x - point.x, y: lightPos.y - point.y };
  const dist = Math.hypot(toLight.x, toLight.y);
  if (dist < 1) return false;
  const dir = { x: toLight.x / dist, y: toLight.y / dist };
  const hit = intersectScene({ x: point.x + dir.x * 1.2, y: point.y + dir.y * 1.2 }, dir);
  return hit !== null && hit.t < dist - 2;
}

export default function LightingRayTracingLab({ meta }: LightingRayTracingLabProps) {
  const { resolved, getToken } = useTheme();
  const baseId = useId().replace(/:/g, '');
  const [activeTab, setActiveTab] = useState<'phong' | 'raytracing'>('phong');

  // --- État Onglet 1 : Modèle de Phong ---
  const [materialId, setMaterialId] = useState<'chalk' | 'plastic' | 'metal'>('plastic');
  const [showAmbient, setShowAmbient] = useState(true);
  const [showDiffuse, setShowDiffuse] = useState(true);
  const [showSpecular, setShowSpecular] = useState(true);
  const [ka, setKa] = useState(0.18);
  const [kd, setKd] = useState(0.72);
  const [ks, setKs] = useState(0.58);
  const [shininess, setShininess] = useState(16);
  const [thetaLDeg, setThetaLDeg] = useState(-36);
  const [thetaVDeg, setThetaVDeg] = useState(50);
  const [distance, setDistance] = useState(1.8);

  const vecCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sphereCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragVecTargetRef = useRef<'L' | 'V' | null>(null);

  // --- État Onglet 2 : Tracé de rayon 2D ---
  const [rayAngleDeg, setRayAngleDeg] = useState(-16);
  const [n1Index, setN1Index] = useState(1.0);
  const [n2Index, setN2Index] = useState(1.5);
  const [kt, setKt] = useState(0.65);
  const [maxDepth, setMaxDepth] = useState(3);
  const [lightPos, setLightPos] = useState<Vec2>({ x: 326, y: 44 });
  const [evalLevel, setEvalLevel] = useState<number | null>(null);

  const rtCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRtRef = useRef<'light' | 'aim' | null>(null);

  const activeMaterial = useMemo(
    () => MATERIAL_PRESETS.find((m) => m.id === materialId) ?? MATERIAL_PRESETS[1],
    [materialId],
  );

  // Calculs Phong en direct au point sonde du diagramme 2D
  const phongMath = useMemo(() => {
    const tL = (thetaLDeg * Math.PI) / 180;
    const tV = (thetaVDeg * Math.PI) / 180;
    const L = { x: Math.sin(tL), y: Math.cos(tL) };
    const V = { x: Math.sin(tV), y: Math.cos(tV) };
    const N = { x: 0, y: 1 };
    const nDotL = Math.max(0, L.y);
    const R = { x: -L.x, y: L.y };
    const vDotR = Math.max(0, V.x * R.x + V.y * R.y);
    const phiDeg = (Math.acos(Math.max(-1, Math.min(1, V.x * R.x + V.y * R.y))) * 180) / Math.PI;

    const a0 = 0.65;
    const a1 = 0.22;
    const a2 = 0.08;
    const fd = Math.min(1, 1 / (a0 + a1 * distance + a2 * distance * distance));
    const invD2 = 1 / (distance * distance);

    const Ia = 0.6;
    const Il = 1.0;
    const cAmb = showAmbient ? ka * Ia : 0;
    const cDiff = showDiffuse ? fd * Il * kd * nDotL : 0;
    const cSpec = showSpecular && nDotL > 0 ? fd * Il * ks * Math.pow(vDotR, shininess) : 0;
    const total = Math.min(1.5, cAmb + cDiff + cSpec);

    return { L, V, N, R, nDotL, vDotR, phiDeg, fd, invD2, cAmb, cDiff, cSpec, total, a0, a1, a2 };
  }, [thetaLDeg, thetaVDeg, distance, showAmbient, showDiffuse, showSpecular, ka, kd, ks, shininess]);

  // Dessin Diagramme vectoriel 2D de Phong (HiDPI)
  useEffect(() => {
    if (activeTab !== 'phong') return;
    const canvas = vecCanvasRef.current;
    if (!canvas) return;
    const W = 310;
    const H = 235;
    const ctx = setupHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    const bg = getToken('--surface-canvas', '#faf8f4');
    const textPrimary = getToken('--text-primary', '#161d26');
    const textMuted = getToken('--text-muted', '#576374');
    const borderStrong = getToken('--border-strong', '#7e8896');
    const accentPrimary = getToken('--accent-primary', '#0c5687');
    const accentSecondary = getToken('--accent-secondary', '#0b6e68');
    const warning = getToken('--status-warning', '#9a5500');
    const isDark = resolved === 'dark';

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const ox = W / 2;
    const oy = 192;
    const vecLen = 112;

    // Lobe spéculaire polaire cos^n(Φ) centré sur R
    const angleR = Math.atan2(-phongMath.R.y, phongMath.R.x);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    const steps = 90;
    for (let i = 0; i <= steps; i += 1) {
      const phi = -Math.PI / 2 + (i / steps) * Math.PI;
      const rVal = Math.pow(Math.max(0, Math.cos(phi)), shininess) * (vecLen * 0.92);
      const a = angleR + phi;
      const px = ox + Math.cos(a) * rVal;
      const py = oy + Math.sin(a) * rVal;
      if (py <= oy) ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(12, 86, 135, 0.18)';
    ctx.fill();
    ctx.strokeStyle = accentPrimary;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();

    // Profil diffus Lambertien discret (demi-cercle proportionnel à kd * N·L)
    if (showDiffuse) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ox, oy, 28 + kd * phongMath.nDotL * 42, Math.PI, 0);
      ctx.strokeStyle = borderStrong;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Surface horizontale
    ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(68, 80, 96, 0.10)';
    ctx.fillRect(16, oy, W - 32, 24);
    ctx.strokeStyle = textPrimary;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(16, oy);
    ctx.lineTo(W - 16, oy);
    ctx.stroke();

    const drawArrow = (dx: number, dy: number, len: number, color: string, label: string, dashed = false) => {
      const ex = ox + dx * len;
      const ey = oy - dy * len;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.4;
      if (dashed) ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      const ang = Math.atan2(ey - oy, ex - ox);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 9 * Math.cos(ang - 0.35), ey - 9 * Math.sin(ang - 0.35));
      ctx.lineTo(ex - 9 * Math.cos(ang + 0.35), ey - 9 * Math.sin(ang + 0.35));
      ctx.closePath();
      ctx.fill();

      ctx.font = '800 12px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, ex + dx * 15, ey - dy * 14);
      ctx.restore();
    };

    // Arcs d'angles θ et Φ
    const aN = -Math.PI / 2;
    const aL = Math.atan2(-phongMath.L.y, phongMath.L.x);
    const aV = Math.atan2(-phongMath.V.y, phongMath.V.x);

    ctx.save();
    ctx.strokeStyle = warning;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ox, oy, 42, Math.min(aL, aN), Math.max(aL, aN));
    ctx.stroke();

    ctx.strokeStyle = accentSecondary;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ox, oy, 58, Math.min(angleR, aV), Math.max(angleR, aV));
    ctx.stroke();
    ctx.restore();

    // Labels θ et Φ
    const midTheta = (aL + aN) / 2;
    ctx.fillStyle = warning;
    ctx.font = '700 11px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`θ=${Math.abs(thetaLDeg)}°`, ox + Math.cos(midTheta) * 56, oy + Math.sin(midTheta) * 56);

    const midPhi = (angleR + aV) / 2;
    ctx.fillStyle = accentSecondary;
    ctx.fillText(`Φ=${phongMath.phiDeg.toFixed(0)}°`, ox + Math.cos(midPhi) * 76, oy + Math.sin(midPhi) * 76);

    drawArrow(0, 1, 118, textPrimary, 'N');
    drawArrow(phongMath.R.x, phongMath.R.y, vecLen, accentPrimary, 'R', true);
    drawArrow(phongMath.L.x, phongMath.L.y, vecLen, warning, 'L');
    drawArrow(phongMath.V.x, phongMath.V.y, vecLen, accentSecondary, 'V');

    // Poignées interactives sur L et V
    const drawHandle = (dx: number, dy: number, col: string) => {
      const hx = ox + dx * vecLen;
      const hy = oy - dy * vecLen;
      ctx.beginPath();
      ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = col;
      ctx.stroke();
    };
    drawHandle(phongMath.L.x, phongMath.L.y, warning);
    drawHandle(phongMath.V.x, phongMath.V.y, accentSecondary);

    ctx.beginPath();
    ctx.arc(ox, oy, 4, 0, Math.PI * 2);
    ctx.fillStyle = textPrimary;
    ctx.fill();

    ctx.fillStyle = textMuted;
    ctx.font = '500 10px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Glissez les extrémités L (source) ou V (œil)', W / 2, oy + 15);
  }, [activeTab, phongMath, shininess, showDiffuse, kd, thetaLDeg, resolved, getToken]);

  // Rendu pixel par pixel de la Sphère 3D en modèle de Phong (ImageData)
  useEffect(() => {
    if (activeTab !== 'phong') return;
    const canvas = sphereCanvasRef.current;
    if (!canvas) return;
    const SIZE = 190;
    if (canvas.width !== SIZE || canvas.height !== SIZE) {
      canvas.width = SIZE;
      canvas.height = SIZE;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(SIZE, SIZE);
    const data = img.data;
    const isDark = resolved === 'dark';
    const bgRgb: [number, number, number] = isDark ? [11, 14, 20] : [236, 232, 223];

    // Direction lumière 3D depuis thetaLDeg
    const radL = (thetaLDeg * Math.PI) / 180;
    const lRawX = Math.sin(radL) * 0.88;
    const lRawY = -0.34; // lumière légèrement au-dessus (y écran vers le bas -> -0.34 = haut)
    const lRawZ = Math.max(0.22, Math.cos(radL) * 0.88);
    const lLen = Math.hypot(lRawX, lRawY, lRawZ);
    const lx = lRawX / lLen;
    const ly = lRawY / lLen;
    const lz = lRawZ / lLen;

    // Direction vue 3D subtilement modulée par thetaVDeg
    const radV = ((thetaVDeg - 35) * 0.35 * Math.PI) / 180;
    const vx = Math.sin(radV);
    const vy = 0;
    const vz = Math.cos(radV);

    const [dr, dg, db] = activeMaterial.diffuseRgb;
    const [sr, sg, sb] = activeMaterial.specularRgb;
    const fd = phongMath.fd;
    const Ia = 0.65;
    const Il = 1.05;

    const half = SIZE / 2;
    const R = SIZE * 0.42;

    for (let py = 0; py < SIZE; py += 1) {
      for (let px = 0; px < SIZE; px += 1) {
        const dx = (px - half) / R;
        const dy = (py - half) / R;
        const r2 = dx * dx + dy * dy;
        const idx = (py * SIZE + px) * 4;

        if (r2 > 1.0) {
          // Ombre douce au sol sous la sphère
          const shadowDx = (px - half) / (R * 0.92);
          const shadowDy = (py - (half + R * 1.03)) / (R * 0.19);
          const sDist = shadowDx * shadowDx + shadowDy * shadowDy;
          const shadowFactor = sDist < 1 ? 1 - (1 - sDist) * (isDark ? 0.55 : 0.28) : 1;
          data[idx] = Math.round(bgRgb[0] * shadowFactor);
          data[idx + 1] = Math.round(bgRgb[1] * shadowFactor);
          data[idx + 2] = Math.round(bgRgb[2] * shadowFactor);
          data[idx + 3] = 255;
          continue;
        }

        const nz = Math.sqrt(Math.max(0, 1 - r2));
        const nx = dx;
        const ny = dy;

        const nDotL = Math.max(0, nx * lx + ny * ly + nz * lz);
        let specTerm = 0;
        if (showSpecular && nDotL > 0) {
          // R = 2(N·L)N - L
          const rx = 2 * nDotL * nx - lx;
          const ry = 2 * nDotL * ny - ly;
          const rz = 2 * nDotL * nz - lz;
          const vDotR = Math.max(0, vx * rx + vy * ry + vz * rz);
          specTerm = fd * Il * ks * Math.pow(vDotR, shininess);
        }

        const ambFactor = showAmbient ? ka * Ia : 0;
        const diffFactor = showDiffuse ? fd * Il * kd * nDotL : 0;

        let cr = (ambFactor + diffFactor) * dr + specTerm * sr;
        let cg = (ambFactor + diffFactor) * dg + specTerm * sg;
        let cb = (ambFactor + diffFactor) * db + specTerm * sb;

        // Léger lissage du bord circulaire (anti-aliasing 1.5px)
        const edgeAlpha = Math.min(1, (1 - Math.sqrt(r2)) * R * 0.9);
        cr = Math.max(0, Math.min(1, cr)) * edgeAlpha + (bgRgb[0] / 255) * (1 - edgeAlpha);
        cg = Math.max(0, Math.min(1, cg)) * edgeAlpha + (bgRgb[1] / 255) * (1 - edgeAlpha);
        cb = Math.max(0, Math.min(1, cb)) * edgeAlpha + (bgRgb[2] / 255) * (1 - edgeAlpha);

        data[idx] = Math.round(cr * 255);
        data[idx + 1] = Math.round(cg * 255);
        data[idx + 2] = Math.round(cb * 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [
    activeTab,
    activeMaterial,
    showAmbient,
    showDiffuse,
    showSpecular,
    ka,
    kd,
    ks,
    shininess,
    thetaLDeg,
    thetaVDeg,
    phongMath.fd,
    resolved,
  ]);

  const updateVectorFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 310;
    const y = ((e.clientY - rect.top) / rect.height) * 235;
    const ox = 155;
    const oy = 192;
    const dx = x - ox;
    const dy = Math.max(8, oy - y);
    const deg = Math.round(Math.max(-82, Math.min(82, (Math.atan2(dx, dy) * 180) / Math.PI)));

    if (!dragVecTargetRef.current) {
      const lx = ox + phongMath.L.x * 112;
      const ly = oy - phongMath.L.y * 112;
      const vx = ox + phongMath.V.x * 112;
      const vy = oy - phongMath.V.y * 112;
      dragVecTargetRef.current = Math.hypot(x - lx, y - ly) <= Math.hypot(x - vx, y - vy) ? 'L' : 'V';
    }
    if (dragVecTargetRef.current === 'L') setThetaLDeg(deg);
    else setThetaVDeg(deg);
  };

  // ===========================================================================
  // Simulation complète du Tracé de Rayon 2D (Onglet 2)
  // ===========================================================================
  const rtSim = useMemo(() => {
    const rad = (rayAngleDeg * Math.PI) / 180;
    const primaryDir = { x: Math.cos(rad), y: Math.sin(rad) };
    const segments: TracedSegment[] = [];

    // Résolution analytique explicite Rayon primaire x Disque S1 (Diapo 33)
    const primaryDiskAnalysis = intersectCircle(RT_SCENE.cam, primaryDir, RT_SCENE.disk);

    let nodeCounter = 0;
    const snellHolder: {
      first: { theta1Deg: number; theta2Deg: number | null; tir: boolean } | null;
    } = { first: null };

    const trace = (
      origin: Vec2,
      dir: Vec2,
      depth: number,
      edgeKind: 'P' | 'R' | 'T',
      insideDisk: boolean,
    ): RayTreeNode => {
      nodeCounter += 1;
      const id = `n-${nodeCounter}`;
      const hit = intersectScene(origin, dir);

      if (!hit) {
        // Le rayon sort dans l'arrière-plan
        const farEnd = { x: origin.x + dir.x * 360, y: origin.y + dir.y * 360 };
        segments.push({
          from: origin,
          to: farEnd,
          kind: edgeKind === 'P' ? 'primary' : edgeKind,
          label: edgeKind === 'P' ? 'Rayon' : `${edgeKind}${depth}`,
          insideDisk,
        });
        return {
          id,
          label: 'Fond',
          edgeKind,
          depth,
          localI: 0.08,
          totalI: 0.08,
          inShadow: false,
          tir: false,
        };
      }

      segments.push({
        from: origin,
        to: hit.point,
        kind: edgeKind === 'P' ? 'primary' : edgeKind,
        label: edgeKind === 'P' ? 'Primaire' : `${edgeKind}${depth}`,
        insideDisk,
      });

      // Normale orientée face au rayon incident
      const entering = dot2(dir, hit.normalOut) < 0;
      const nFace = entering ? hit.normalOut : { x: -hit.normalOut.x, y: -hit.normalOut.y };
      const cosTheta1 = Math.max(0, Math.min(1, -dot2(dir, nFace)));
      const theta1Deg = (Math.acos(cosTheta1) * 180) / Math.PI;

      // Rayon d'ombre depuis les impacts extérieurs
      let inShadow = false;
      let localI = 0.14; // Ambiant de base
      if (!insideDisk) {
        const blocked = isShadowBlocked(hit.point, lightPos);
        inShadow = blocked;
        segments.push({
          from: hit.point,
          to: lightPos,
          kind: blocked ? 'shadow-blocked' : 'shadow-lit',
        });
        if (!blocked) {
          const toL = norm2({ x: lightPos.x - hit.point.x, y: lightPos.y - hit.point.y });
          const lambert = Math.max(0, dot2(nFace, toL));
          const kdSurf = hit.surfaceId === 'S3' ? 0.8 : hit.surfaceId === 'S2' ? 0.25 : 0.35;
          localI += kdSurf * lambert;
        }
      }

      let leftNode: RayTreeNode | undefined;
      let rightNode: RayTreeNode | undefined;
      let tir = false;
      let theta2Deg: number | undefined;

      if (depth < maxDepth) {
        const epsOffset = 1.1;
        // 1) Rayon réfléchi R = d + 2 cos(θ1) n
        const rDir = norm2({
          x: dir.x + 2 * cosTheta1 * nFace.x,
          y: dir.y + 2 * cosTheta1 * nFace.y,
        });
        const rOrigin = { x: hit.point.x + nFace.x * epsOffset, y: hit.point.y + nFace.y * epsOffset };

        // 2) Rayon réfracté T (si surface transparente S1 et kt > 0.01)
        let tDir: Vec2 | null = null;
        if (hit.isDisk && kt > 0.01) {
          const eta = entering ? n1Index / n2Index : n2Index / n1Index;
          const sin2T2 = eta * eta * Math.max(0, 1 - cosTheta1 * cosTheta1);
          if (sin2T2 > 1.0) {
            tir = true;
            if (!snellHolder.first) snellHolder.first = { theta1Deg, theta2Deg: null, tir: true };
          } else {
            const cosT2 = Math.sqrt(Math.max(0, 1 - sin2T2));
            theta2Deg = (Math.acos(cosT2) * 180) / Math.PI;
            if (!snellHolder.first) snellHolder.first = { theta1Deg, theta2Deg, tir: false };
            tDir = norm2({
              x: eta * dir.x + (eta * cosTheta1 - cosT2) * nFace.x,
              y: eta * dir.y + (eta * cosTheta1 - cosT2) * nFace.y,
            });
          }
        }

        // Récursion réflexion (S1, S2, ou RTI)
        if (hit.surfaceId !== 'S3' || tir) {
          leftNode = trace(rOrigin, rDir, depth + 1, 'R', insideDisk);
          if (tir && segments.length > 0) {
            // Marquer le segment réfléchi comme issu d'une RTI
            const rSeg = segments.find(
              (s) => Math.hypot(s.from.x - rOrigin.x, s.from.y - rOrigin.y) < 1 && s.kind === 'R',
            );
            if (rSeg) rSeg.tir = true;
          }
        }

        // Récursion réfraction
        if (tDir) {
          const tOrigin = { x: hit.point.x - nFace.x * epsOffset, y: hit.point.y - nFace.y * epsOffset };
          rightNode = trace(tOrigin, tDir, depth + 1, 'T', !insideDisk);
        }
      }

      // Évaluation bottom-up des intensités (Diapo 31)
      const krWeight = hit.surfaceId === 'S2' ? 0.78 : hit.isDisk ? (tir ? 0.92 : (1 - kt) * 0.72) : 0.08;
      const ktWeight = hit.isDisk && !tir ? kt * 0.82 : 0;
      const atten = 0.88; // atténuation par rebond/distance
      const reflContrib = leftNode ? krWeight * atten * leftNode.totalI : 0;
      const transContrib = rightNode ? ktWeight * atten * rightNode.totalI : 0;
      const totalI = Math.min(1, localI * (hit.isDisk ? 1 - kt * 0.6 : 1) + reflContrib + transContrib);

      return {
        id,
        label: hit.surfaceId,
        edgeKind,
        depth,
        localI,
        totalI,
        inShadow,
        tir,
        theta1Deg,
        theta2Deg,
        left: leftNode,
        right: rightNode,
      };
    };

    const root = trace(RT_SCENE.cam, primaryDir, 0, 'P', false);
    return { segments, root, primaryDiskAnalysis, firstSnell: snellHolder.first };
  }, [rayAngleDeg, n1Index, n2Index, kt, maxDepth, lightPos]);

  // Animation Bottom-Up de l'arbre de rayons (maxDepth -> 0)
  useEffect(() => {
    if (evalLevel === null) return;
    if (evalLevel <= 0) {
      const doneTimer = window.setTimeout(() => setEvalLevel(null), 1400);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => {
      setEvalLevel((lvl) => (lvl !== null ? lvl - 1 : null));
    }, 850);
    return () => window.clearTimeout(timer);
  }, [evalLevel]);

  // Dessin HiDPI de la scène Tracé de Rayon 2D
  useEffect(() => {
    if (activeTab !== 'raytracing') return;
    const canvas = rtCanvasRef.current;
    if (!canvas) return;
    const W = 385;
    const H = 280;
    const ctx = setupHiDpiCanvas(canvas, W, H);
    if (!ctx) return;

    const bg = getToken('--surface-canvas', '#faf8f4');
    const border = getToken('--border-subtle', '#d7d0c3');
    const textPrimary = getToken('--text-primary', '#161d26');
    const textMuted = getToken('--text-muted', '#576374');
    const accentPrimary = getToken('--accent-primary', '#0c5687');
    const accentSecondary = getToken('--accent-secondary', '#0b6e68');
    const violet = getToken('--ch-3', '#5b3e96');
    const warning = getToken('--status-warning', '#9a5500');
    const success = getToken('--status-success', '#116943');
    const danger = getToken('--status-danger', '#b42318');
    const isDark = resolved === 'dark';

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Indication du milieu extérieur n1
    if (n1Index > 1.05) {
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.06)' : 'rgba(12, 86, 135, 0.05)';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = textMuted;
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Milieu ext. n₁ = ${n1Index.toFixed(2)}`, 10, 16);

    // Disque réfractif S1
    const { center, radius } = RT_SCENE.disk;
    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = isDark
      ? `rgba(45, 212, 191, ${0.1 + (n2Index - 1) * 0.12})`
      : `rgba(11, 110, 104, ${0.09 + (n2Index - 1) * 0.11})`;
    ctx.fill();
    ctx.strokeStyle = accentSecondary;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = accentSecondary;
    ctx.font = '700 11px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`S₁ (n₂=${n2Index.toFixed(2)})`, center.x, center.y + radius + 14);
    ctx.restore();

    // Miroir plan S2
    ctx.save();
    ctx.strokeStyle = accentPrimary;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(RT_SCENE.mirror.a.x, RT_SCENE.mirror.a.y);
    ctx.lineTo(RT_SCENE.mirror.b.x, RT_SCENE.mirror.b.y);
    ctx.stroke();
    ctx.fillStyle = accentPrimary;
    ctx.font = '700 10.5px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Miroir S₂', 194, 24);
    ctx.restore();

    // Obstacle opaque mat S3
    ctx.save();
    ctx.strokeStyle = textPrimary;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(RT_SCENE.obstacle.a.x, RT_SCENE.obstacle.a.y);
    ctx.lineTo(RT_SCENE.obstacle.b.x, RT_SCENE.obstacle.b.y);
    ctx.stroke();
    ctx.fillStyle = textPrimary;
    ctx.font = '700 10.5px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Opaque S₃', 322, 234);
    ctx.restore();

    // Rayons d'ombre d'abord (en arrière-plan)
    for (const seg of rtSim.segments) {
      if (seg.kind !== 'shadow-lit' && seg.kind !== 'shadow-blocked') continue;
      ctx.save();
      ctx.strokeStyle = seg.kind === 'shadow-lit' ? success : danger;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(seg.from.x, seg.from.y);
      ctx.lineTo(seg.to.x, seg.to.y);
      ctx.stroke();
      ctx.restore();
    }

    // Rayons primaires, réfléchis (R) et transmis (T)
    for (const seg of rtSim.segments) {
      if (seg.kind === 'shadow-lit' || seg.kind === 'shadow-blocked') continue;
      ctx.save();
      let col = danger;
      if (seg.kind === 'R') col = seg.tir ? warning : accentPrimary;
      if (seg.kind === 'T') col = violet;
      ctx.strokeStyle = col;
      ctx.lineWidth = seg.kind === 'primary' ? 2.6 : 2.1;
      if (seg.insideDisk) ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(seg.from.x, seg.from.y);
      ctx.lineTo(seg.to.x, seg.to.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Point d'impact + étiquette au milieu du rayon
      const mx = (seg.from.x + Math.min(W - 10, Math.max(10, seg.to.x))) / 2;
      const my = (seg.from.y + Math.min(H - 10, Math.max(10, seg.to.y))) / 2;
      if (seg.label) {
        ctx.fillStyle = col;
        ctx.font = '700 10px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(seg.tir ? `${seg.label} (RTI)` : seg.label, mx, my - 7);
      }
      ctx.restore();
    }

    // Source lumineuse L (déplaçable)
    ctx.save();
    ctx.beginPath();
    ctx.arc(lightPos.x, lightPos.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = warning;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = bg;
    ctx.stroke();
    ctx.fillStyle = warning;
    ctx.font = '700 10.5px ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Lumière L', lightPos.x + 13, lightPos.y + 4);
    ctx.restore();

    // Caméra P0 à gauche
    ctx.save();
    ctx.beginPath();
    ctx.arc(RT_SCENE.cam.x, RT_SCENE.cam.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = textPrimary;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = textPrimary;
    ctx.font = '700 10.5px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('P₀', RT_SCENE.cam.x, RT_SCENE.cam.y + 20);
    ctx.restore();
  }, [activeTab, rtSim, n1Index, n2Index, lightPos, resolved, getToken]);

  const handleRtPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 385;
    const y = ((e.clientY - rect.top) / rect.height) * 280;
    if (!dragRtRef.current) {
      dragRtRef.current = Math.hypot(x - lightPos.x, y - lightPos.y) < 26 ? 'light' : 'aim';
    }
    if (dragRtRef.current === 'light') {
      setLightPos({
        x: Math.round(Math.max(24, Math.min(365, x))),
        y: Math.round(Math.max(20, Math.min(256, y))),
      });
    } else {
      const ang = (Math.atan2(y - RT_SCENE.cam.y, Math.max(12, x - RT_SCENE.cam.x)) * 180) / Math.PI;
      setRayAngleDeg(Math.round(Math.max(-42, Math.min(42, ang))));
    }
  };

  // Layout récursif de l'arbre binaire de rayons en SVG
  const renderRayTreeSvg = () => {
    const nodes: Array<{ node: RayTreeNode; x: number; y: number; px?: number; py?: number }> = [];
    const walk = (node: RayTreeNode, x: number, y: number, spread: number, px?: number, py?: number) => {
      nodes.push({ node, x, y, px, py });
      if (node.left) walk(node.left, x - spread, y + 60, spread * 0.54, x, y);
      if (node.right) walk(node.right, x + spread, y + 60, spread * 0.54, x, y);
    };
    walk(rtSim.root, 160, 26, 76);

    return (
      <svg
        role="img"
        aria-label={`Arbre binaire de rayons de profondeur maximale ${maxDepth}, intensité finale évaluée ${rtSim.root.totalI.toFixed(2)}`}
        viewBox="0 0 320 246"
        style={{ inlineSize: '100%', maxInlineSize: '320px', blockSize: 'auto', display: 'block', marginInline: 'auto' }}
      >
        <title>Arbre binaire de tracé de rayons évalué de bas en haut</title>
        {/* Arêtes */}
        {nodes.map(({ node, x, y, px, py }) =>
          px !== undefined && py !== undefined ? (
            <g key={`e-${node.id}`}>
              <line
                x1={px}
                y1={py + 15}
                x2={x}
                y2={y - 15}
                stroke={node.edgeKind === 'R' ? 'var(--accent-primary)' : 'var(--ch-3)'}
                strokeWidth="1.9"
                strokeDasharray={node.label === 'Fond' ? '4 3' : undefined}
              />
              <text
                x={(px + x) / 2 + (node.edgeKind === 'R' ? -9 : 9)}
                y={(py + y) / 2 + 2}
                textAnchor="middle"
                fill={node.edgeKind === 'R' ? 'var(--accent-primary)' : 'var(--ch-3)'}
                fontFamily="var(--font-mono)"
                fontSize="9.5"
                fontWeight="700"
              >
                {node.edgeKind}
              </text>
            </g>
          ) : null,
        )}

        {/* Nœuds */}
        {nodes.map(({ node, x, y }) => {
          const isEvalActive = evalLevel !== null && node.depth === evalLevel;
          const isEvaluated = evalLevel !== null && node.depth >= evalLevel;
          const strokeCol = isEvalActive
            ? 'var(--status-success)'
            : node.tir
              ? 'var(--status-warning)'
              : node.label === 'Fond'
                ? 'var(--border-strong)'
                : 'var(--accent-primary)';
          return (
            <g key={node.id}>
              <circle
                cx={x}
                cy={y}
                r={isEvalActive ? 18 : 15}
                fill={
                  isEvalActive
                    ? 'var(--tint-success)'
                    : isEvaluated
                      ? 'var(--tint-accent)'
                      : 'var(--surface-subtle)'
                }
                stroke={strokeCol}
                strokeWidth={isEvalActive ? 2.8 : 1.9}
              />
              <text
                x={x}
                y={y + 3.5}
                textAnchor="middle"
                fill={node.label === 'Fond' ? 'var(--text-muted)' : 'var(--text-primary)'}
                fontFamily="var(--font-mono)"
                fontSize={node.label === 'Fond' ? '9' : '11'}
                fontWeight="800"
              >
                {node.label}
              </text>
              <text
                x={x}
                y={y + 26}
                textAnchor="middle"
                fill={isEvaluated || evalLevel === null ? 'var(--status-success)' : 'var(--text-muted)'}
                fontFamily="var(--font-mono)"
                fontSize="9"
                fontWeight="700"
              >
                {node.tir ? 'RTI ' : ''}I={node.totalI.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // Courbe d'atténuation 1/d² vs f(d) en SVG
  const attenuationPaths = useMemo(() => {
    const toX = (d: number) => 36 + ((d - 0.3) / 7.7) * 320;
    const toY = (val: number) => 96 - Math.min(2.2, val) * 38;
    const ptsInv: string[] = [];
    const ptsF: string[] = [];
    for (let i = 0; i <= 77; i += 1) {
      const d = 0.3 + i * 0.1;
      const vInv = 1 / (d * d);
      const vF = Math.min(1, 1 / (phongMath.a0 + phongMath.a1 * d + phongMath.a2 * d * d));
      ptsInv.push(`${toX(d).toFixed(1)},${toY(vInv).toFixed(1)}`);
      ptsF.push(`${toX(d).toFixed(1)},${toY(vF).toFixed(1)}`);
    }
    return {
      ptsInv: ptsInv.join(' '),
      ptsF: ptsF.join(' '),
      curX: toX(distance),
      curY: toY(phongMath.fd),
    };
  }, [distance, phongMath.a0, phongMath.a1, phongMath.a2, phongMath.fd]);

  const applyPreset = (p: MaterialPreset) => {
    setMaterialId(p.id);
    setKa(p.ka);
    setKd(p.kd);
    setKs(p.ks);
    setShininess(p.n);
    setShowAmbient(true);
    setShowDiffuse(true);
    setShowSpecular(true);
  };

  const handleReset = () => {
    if (activeTab === 'phong') {
      applyPreset(MATERIAL_PRESETS[1]);
      setThetaLDeg(-36);
      setThetaVDeg(50);
      setDistance(1.8);
    } else {
      setRayAngleDeg(-16);
      setN1Index(1.0);
      setN2Index(1.5);
      setKt(0.65);
      setMaxDepth(3);
      setLightPos({ x: 326, y: 44 });
      setEvalLevel(null);
    }
  };

  const metrics: LabMetricItem[] =
    activeTab === 'phong'
      ? [
          { label: 'N · L = cos θ', value: phongMath.nDotL.toFixed(3) },
          { label: 'V · R = cos Φ', value: phongMath.vDotR.toFixed(3), tone: 'accent' },
          { label: 'Atténuation f(d)', value: phongMath.fd.toFixed(3) },
          { label: 'Intensité I totale', value: phongMath.total.toFixed(3), tone: 'success' },
        ]
      : [
          {
            label: "Discriminant Δ' (S₁)",
            value: rtSim.primaryDiskAnalysis.discPrime.toFixed(0),
            tone: rtSim.primaryDiskAnalysis.discPrime >= 0 ? 'success' : 'danger',
          },
          {
            label: 'Racines s₁ / s₂',
            value:
              rtSim.primaryDiskAnalysis.s1 !== null && rtSim.primaryDiskAnalysis.s2 !== null
                ? `${rtSim.primaryDiskAnalysis.s1.toFixed(1)} / ${rtSim.primaryDiskAnalysis.s2.toFixed(1)}`
                : 'Aucune',
          },
          {
            label: 'Snell θ₁ → θ₂',
            value: rtSim.firstSnell
              ? rtSim.firstSnell.tir
                ? `${rtSim.firstSnell.theta1Deg.toFixed(0)}° → RTI !`
                : `${rtSim.firstSnell.theta1Deg.toFixed(0)}° → ${rtSim.firstSnell.theta2Deg?.toFixed(0)}°`
              : 'Hors S₁',
            tone: rtSim.firstSnell?.tir ? 'warning' : 'accent',
          },
          {
            label: 'Pixel I (bottom-up)',
            value: rtSim.root.totalI.toFixed(3),
            tone: 'success',
          },
        ];

  const visualContent =
    activeTab === 'phong' ? (
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(13.5rem, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Diagramme vectoriel 2D */}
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
                Vecteurs N, L, R, V &amp; Lobe cosⁿΦ
              </span>
            </div>
            <canvas
              ref={vecCanvasRef}
              onPointerDown={(e) => {
                dragVecTargetRef.current = null;
                e.currentTarget.setPointerCapture(e.pointerId);
                updateVectorFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragVecTargetRef.current) updateVectorFromPointer(e);
              }}
              onPointerUp={(e) => {
                dragVecTargetRef.current = null;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              role="img"
              aria-label={`Diagramme vectoriel Phong : angle incidence ${Math.abs(thetaLDeg)} degrés, angle Phi ${phongMath.phiDeg.toFixed(0)} degrés, brillance n=${shininess}`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '310px',
                aspectRatio: '310 / 235',
                display: 'block',
                marginInline: 'auto',
                cursor: 'grab',
                touchAction: 'none',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Diagramme vectoriel de Phong.
            </canvas>
          </div>

          {/* Sphère 3D rendue pixel par pixel */}
          <div
            style={{
              backgroundColor: 'var(--surface-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              className="row-wrap"
              style={{ inlineSize: '100%', justifyContent: 'space-between', marginBlockEnd: '0.35rem' }}
            >
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
                Sphère 3D Phong (pixel/pixel)
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                n = {shininess}
              </span>
            </div>
            <canvas
              ref={sphereCanvasRef}
              role="img"
              aria-label={`Rendu 3D en temps réel d'une sphère avec le modèle de Phong : matériau ${activeMaterial.label}`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '196px',
                aspectRatio: '1 / 1',
                display: 'block',
                borderRadius: 'var(--radius-md)',
              }}
            >
              Sphère 3D éclairée par le modèle de Phong.
            </canvas>
          </div>
        </div>

        {/* Courbe comparative 1/d² vs f(d) + Substitution numérique */}
        <div
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3)',
          }}
        >
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBlockEnd: '0.3rem' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>
              Atténuation : 1/d² (rouge pointillé) vs f(d) = 1/(a₀ + a₁d + a₂d²) (bleu)
            </span>
            <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
              d = {distance.toFixed(1)} · f(d) = {phongMath.fd.toFixed(2)} vs 1/d² = {phongMath.invD2.toFixed(2)}
            </span>
          </div>
          <svg
            role="img"
            aria-label={`Graphique comparant 1 sur d carré et la fonction d'atténuation quadratique f(d) pour d égal ${distance.toFixed(1)}`}
            viewBox="0 0 380 112"
            style={{ inlineSize: '100%', maxInlineSize: '28rem', blockSize: 'auto', display: 'block' }}
          >
            <title>Comparaison des courbes 1/d² et f(d)</title>
            <line x1="36" y1="96" x2="362" y2="96" stroke="var(--border-strong)" strokeWidth="1.2" />
            <line x1="36" y1="12" x2="36" y2="96" stroke="var(--border-strong)" strokeWidth="1.2" />
            {/* Ligne y = 1.0 */}
            <line x1="36" y1="58" x2="360" y2="58" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
            <text x="28" y="61" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">1.0</text>
            <text x="28" y="98" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">0</text>
            <text x="360" y="108" textAnchor="end" fill="var(--text-muted)" fontFamily="var(--font-mono)" fontSize="9">distance d →</text>

            <polyline points={attenuationPaths.ptsInv} fill="none" stroke="var(--status-danger)" strokeWidth="1.6" strokeDasharray="4 3" />
            <polyline points={attenuationPaths.ptsF} fill="none" stroke="var(--accent-primary)" strokeWidth="2.3" />
            <line x1={attenuationPaths.curX} y1="14" x2={attenuationPaths.curX} y2="96" stroke="var(--accent-secondary)" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx={attenuationPaths.curX} cy={attenuationPaths.curY} r="4.5" fill="var(--accent-primary)" />
          </svg>
          <div className="mono tabular-nums text-secondary" style={{ fontSize: '0.74rem', marginBlockStart: '0.35rem' }}>
            I = {phongMath.cAmb.toFixed(2)} (amb) + {phongMath.cDiff.toFixed(2)} (diff) +{' '}
            {phongMath.cSpec.toFixed(2)} (spéc) = <strong>{phongMath.total.toFixed(2)}</strong>
          </div>
        </div>
      </div>
    ) : (
      /* Onglet 2 : Tracé de Rayon 2D + Arbre Binaire SVG */
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(15rem, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          {/* Scène 2D interactive */}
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
                Scène 2D (glisser L ou orienter le rayon)
              </span>
              {rtSim.firstSnell?.tir && (
                <span className="pill-badge" data-tone="warning">
                  ⚡ Réflexion Totale Interne
                </span>
              )}
            </div>
            <canvas
              ref={rtCanvasRef}
              onPointerDown={(e) => {
                dragRtRef.current = null;
                e.currentTarget.setPointerCapture(e.pointerId);
                handleRtPointer(e);
              }}
              onPointerMove={(e) => {
                if (dragRtRef.current) handleRtPointer(e);
              }}
              onPointerUp={(e) => {
                dragRtRef.current = null;
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
              }}
              role="img"
              aria-label={`Scène 2D de lancer de rayons avec disque réfractif S1 d'indice ${n2Index}, miroir S2 et obstacle S3`}
              style={{
                inlineSize: '100%',
                maxInlineSize: '385px',
                aspectRatio: '385 / 280',
                display: 'block',
                marginInline: 'auto',
                cursor: 'crosshair',
                touchAction: 'none',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Scène 2D de tracé de rayons.
            </canvas>
          </div>

          {/* Arbre binaire évalué bottom-up */}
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
                Arbre binaire (G=R · D=T)
              </span>
              <span className="mono text-muted" style={{ fontSize: '0.72rem' }}>
                {evalLevel !== null ? `Éval. niveau ${evalLevel}` : 'Bottom-up'}
              </span>
            </div>
            {renderRayTreeSvg()}
          </div>
        </div>

        {/* Résolution analytique rayon-cercle S1 (Diapo 33) */}
        <div
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3)',
            fontSize: 'var(--text-xs)',
          }}
        >
          <div className="mono tabular-nums text-secondary" style={{ lineHeight: 1.55 }}>
            <strong>Intersection Rayon × S₁</strong> : |P₀ + s·u − P_c|² − r² = 0 ⇔ s² + 2bs + c = 0
            <br />
            b = {rtSim.primaryDiskAnalysis.b.toFixed(1)}, c = {rtSim.primaryDiskAnalysis.c.toFixed(0)} →{' '}
            <strong>Δ&apos; = b² − c = {rtSim.primaryDiskAnalysis.discPrime.toFixed(0)}</strong>
            {rtSim.primaryDiskAnalysis.discPrime >= 0 &&
            rtSim.primaryDiskAnalysis.s1 !== null &&
            rtSim.primaryDiskAnalysis.s2 !== null
              ? ` ⇒ s₁ = ${rtSim.primaryDiskAnalysis.s1.toFixed(1)} (entrée), s₂ = ${rtSim.primaryDiskAnalysis.s2.toFixed(1)} (sortie)`
              : ' < 0 ⇒ Le rayon primaire manque le disque S₁.'}
          </div>
        </div>
      </div>
    );

  const controlsContent =
    activeTab === 'phong' ? (
      <>
        <div className="lab-control-row">
          <span className="field-label">Presets matériaux (Diapo 15)</span>
          <div className="row-wrap">
            {MATERIAL_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="toggle-chip"
                aria-pressed={materialId === p.id}
                onClick={() => applyPreset(p)}
              >
                <Sparkles size={12} aria-hidden="true" />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lab-control-row">
          <span className="field-label">Composantes actives (Diapos 6 → 12 → 17)</span>
          <div className="row-wrap" style={{ gap: 'var(--space-3)' }}>
            <label htmlFor={`${baseId}-c-amb`} className="row-wrap" style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}>
              <input id={`${baseId}-c-amb`} type="checkbox" checked={showAmbient} onChange={(e) => setShowAmbient(e.target.checked)} />
              <span>Ambiant</span>
            </label>
            <label htmlFor={`${baseId}-c-diff`} className="row-wrap" style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}>
              <input id={`${baseId}-c-diff`} type="checkbox" checked={showDiffuse} onChange={(e) => setShowDiffuse(e.target.checked)} />
              <span>Diffus</span>
            </label>
            <label htmlFor={`${baseId}-c-spec`} className="row-wrap" style={{ fontSize: 'var(--text-xs)', cursor: 'pointer' }}>
              <input id={`${baseId}-c-spec`} type="checkbox" checked={showSpecular} onChange={(e) => setShowSpecular(e.target.checked)} />
              <span>Spéculaire</span>
            </label>
          </div>
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-tl`}>Angle source L (θ)</label>
            <span className="mono tabular-nums">{thetaLDeg}°</span>
          </div>
          <input id={`${baseId}-tl`} type="range" min={-80} max={80} value={thetaLDeg} onChange={(e) => setThetaLDeg(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-tv`}>Angle caméra V</label>
            <span className="mono tabular-nums">{thetaVDeg}°</span>
          </div>
          <input id={`${baseId}-tv`} type="range" min={-80} max={80} value={thetaVDeg} onChange={(e) => setThetaVDeg(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-ka`}>Ambiant kₐ</label>
            <span className="mono tabular-nums">{ka.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-ka`} type="range" min={0} max={1} step={0.02} value={ka} onChange={(e) => setKa(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-kd`}>Diffus k_d</label>
            <span className="mono tabular-nums">{kd.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-kd`} type="range" min={0} max={1} step={0.02} value={kd} onChange={(e) => setKd(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-ks`}>Spéculaire k_s</label>
            <span className="mono tabular-nums">{ks.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-ks`} type="range" min={0} max={1} step={0.02} value={ks} onChange={(e) => setKs(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-n`}>Exposant de brillance n</label>
            <span className="mono tabular-nums">{shininess}</span>
          </div>
          <input id={`${baseId}-n`} type="range" min={1} max={128} value={shininess} onChange={(e) => setShininess(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-dist`}>Distance source d</label>
            <span className="mono tabular-nums">{distance.toFixed(1)}</span>
          </div>
          <input id={`${baseId}-dist`} type="range" min={0.3} max={7.5} step={0.1} value={distance} onChange={(e) => setDistance(Number(e.target.value))} />
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="field-label">Scénarios optiques rapides</span>
          <div className="row-wrap">
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={n1Index === 1.0 && n2Index === 1.5}
              onClick={() => {
                setN1Index(1.0);
                setN2Index(1.5);
                setRayAngleDeg(-16);
                setKt(0.65);
              }}
            >
              <Sun size={12} aria-hidden="true" />
              <span>Air → Verre (1,5)</span>
            </button>
            <button
              type="button"
              className="toggle-chip"
              aria-pressed={n1Index > n2Index}
              onClick={() => {
                setN1Index(1.65);
                setN2Index(1.0);
                setRayAngleDeg(-16);
                setKt(0.75);
              }}
            >
              <Zap size={12} aria-hidden="true" />
              <span>Réflexion totale interne (RTI)</span>
            </button>
          </div>
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-rt-ang`}>Angle du rayon primaire</label>
            <span className="mono tabular-nums">{rayAngleDeg}°</span>
          </div>
          <input id={`${baseId}-rt-ang`} type="range" min={-38} max={38} value={rayAngleDeg} onChange={(e) => setRayAngleDeg(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-n1`}>Indice milieu extérieur n₁</label>
            <span className="mono tabular-nums">{n1Index.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-n1`} type="range" min={1.0} max={2.0} step={0.05} value={n1Index} onChange={(e) => setN1Index(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-n2`}>Indice disque S₁ (n₂)</label>
            <span className="mono tabular-nums">{n2Index.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-n2`} type="range" min={1.0} max={2.4} step={0.05} value={n2Index} onChange={(e) => setN2Index(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-kt`}>Transparence kₜ (opacité = {(1 - kt).toFixed(2)})</label>
            <span className="mono tabular-nums">{kt.toFixed(2)}</span>
          </div>
          <input id={`${baseId}-kt`} type="range" min={0} max={1} step={0.05} value={kt} onChange={(e) => setKt(Number(e.target.value))} />
        </div>

        <div className="lab-control-row">
          <div className="lab-control-label">
            <label htmlFor={`${baseId}-depth`}>Profondeur maximale de l’arbre</label>
            <span className="mono tabular-nums">{maxDepth}</span>
          </div>
          <input id={`${baseId}-depth`} type="range" min={1} max={3} step={1} value={maxDepth} onChange={(e) => setMaxDepth(Number(e.target.value))} />
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setEvalLevel(maxDepth)}
        >
          <Play size={14} aria-hidden="true" />
          <span>Animer l’évaluation bottom-up</span>
        </button>
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Modèle de Phong & Lancer de Rayon 2D (Snell-Descartes)'}
      subtitle={
        meta?.subtitle ??
        'Manipulez les composantes ambiante, diffuse et spéculaire du modèle de Phong, puis tracez des rayons récursifs avec réfraction de Snell et arbre binaire.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 6–24 & 26–33'}
      objectives={
        meta?.objectives ?? [
          'Relier l’exposant n de Phong au cône spéculaire et au reflet 3D',
          'Comparer 1/d² à la fonction d’atténuation quadratique f(d)',
          'Observer Snell-Descartes, la RTI et l’évaluation bottom-up de l’arbre',
        ]
      }
      tabs={[
        { id: 'phong', label: '1. Modèle de Phong & Atténuation' },
        { id: 'raytracing', label: '2. Tracé de Rayon 2D & Arbre' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as 'phong' | 'raytracing')}
      onReset={handleReset}
      visual={visualContent}
      controls={controlsContent}
      metrics={metrics}
      footerNote={
        activeTab === 'phong'
          ? 'Note pédagogique : décochez « Diffus » et « Spéculaire » pour retrouver l’effet carton découpé de la lumière ambiante seule (Diapo 6), puis réactivez-les progressivement.'
          : 'Note pédagogique : sélectionnez « Réflexion totale interne (RTI) » (n₁ > n₂) et faites varier l’angle du rayon pour franchir l’angle critique θ_c = arcsin(n₂/n₁).'
      }
    />
  );
}
