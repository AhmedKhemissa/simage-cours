import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

type LabTab = 'matrices' | 'projections';
type OrderMode = 'TRS' | 'RTS' | 'PIVOT';
type ProjKind = 'ortho' | 'oblique' | 'perspective';

type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

type Vec2 = { x: number; y: number };
type Vec3 = { x: number; y: number; z: number };

function mulMat3(a: Mat3, b: Mat3): Mat3 {
  const out: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r][c] = a[r][0] * b[0][c] + a[r][1] * b[1][c] + a[r][2] * b[2][c];
    }
  }
  return out;
}

function applyMat3(m: Mat3, p: Vec2): Vec2 {
  const x = m[0][0] * p.x + m[0][1] * p.y + m[0][2];
  const y = m[1][0] * p.x + m[1][1] * p.y + m[1][2];
  const w = m[2][0] * p.x + m[2][1] * p.y + m[2][2] || 1;
  return { x: x / w, y: y / w };
}

function makeTranslate(tx: number, ty: number): Mat3 {
  return [
    [1, 0, tx],
    [0, 1, ty],
    [0, 0, 1],
  ];
}

function makeRotate(deg: number): Mat3 {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}

function makeScale(sx: number, sy: number): Mat3 {
  return [
    [sx, 0, 0],
    [0, sy, 0],
    [0, 0, 1],
  ];
}

function makeShearX(shx: number): Mat3 {
  return [
    [1, shx, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
}

function fmt(n: number): string {
  const clean = Math.abs(n) < 0.005 ? 0 : n;
  return clean.toFixed(2);
}

/** Clipping 2D d'un segment dans le plan (X, Z) contre un polygone convexe de plans Ax + Cz + D <= 0. */
function clipSegmentXZ(
  p1: { x: number; z: number },
  p2: { x: number; z: number },
  planes: Array<{ a: number; c: number; d: number }>,
): {
  status: 'accepted' | 'clipped' | 'rejected';
  a: { x: number; z: number };
  b: { x: number; z: number };
  intersections: Array<{ x: number; z: number }>;
} {
  let t0 = 0;
  let t1 = 1;
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;

  for (const pl of planes) {
    const f1 = pl.a * p1.x + pl.c * p1.z + pl.d;
    const denom = pl.a * dx + pl.c * dz;
    // Extérieur si f > 0
    if (Math.abs(denom) < 1e-8) {
      if (f1 > 0) {
        return { status: 'rejected', a: p1, b: p2, intersections: [] };
      }
      continue;
    }
    const t = -f1 / denom;
    if (denom > 0) {
      // Le segment sort vers l'extérieur (f croissant)
      if (t < t1) t1 = t;
    } else {
      // Le segment entre vers l'intérieur (f décroissant)
      if (t > t0) t0 = t;
    }
    if (t0 > t1) {
      return { status: 'rejected', a: p1, b: p2, intersections: [] };
    }
  }

  const a = { x: p1.x + t0 * dx, z: p1.z + t0 * dz };
  const b = { x: p1.x + t1 * dx, z: p1.z + t1 * dz };
  const intersections: Array<{ x: number; z: number }> = [];
  if (t0 > 1e-4) intersections.push(a);
  if (t1 < 1 - 1e-4) intersections.push(b);

  const status = intersections.length === 0 ? 'accepted' : 'clipped';
  return { status, a, b, intersections };
}

export interface VisualizationPipelineLabProps {
  meta?: ChapterLabMeta;
}

export default function VisualizationPipelineLab({ meta }: VisualizationPipelineLabProps = {}) {
  const { isDark, getToken } = useTheme();
  const uid = useId();
  const [activeTab, setActiveTab] = useState<LabTab>('matrices');

  // --- État Onglet 1 : Matrices homogènes 3x3 ---
  const [orderMode, setOrderMode] = useState<OrderMode>('TRS');
  const [tx, setTx] = useState<number>(2.5);
  const [ty, setTy] = useState<number>(0);
  const [theta, setTheta] = useState<number>(45);
  const [sx, setSx] = useState<number>(1);
  const [sy, setSy] = useState<number>(1);
  const [shx, setShx] = useState<number>(0);
  const [pivotX, setPivotX] = useState<number>(2);
  const [pivotY, setPivotY] = useState<number>(1);

  // --- État Onglet 2 : Projections 3D, Frustum & Clipping ---
  const [projKind, setProjKind] = useState<ProjKind>('perspective');
  const [obliqueL1, setObliqueL1] = useState<number>(0.5);
  const [obliqueTheta, setObliqueTheta] = useState<number>(45);
  const [zPrp, setZPrp] = useState<number>(4.2);
  const [nearZ, setNearZ] = useState<number>(-1.0);
  const [farZ, setFarZ] = useState<number>(-5.2);
  const [cubeYaw, setCubeYaw] = useState<number>(28);
  const [segShiftX, setSegShiftX] = useState<number>(0.4);

  const matCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const profileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewportCanvasRef = useRef<HTMLCanvasElement | null>(null);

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
    if (activeTab === 'matrices') {
      setOrderMode('TRS');
      setTx(2.5);
      setTy(0);
      setTheta(45);
      setSx(1);
      setSy(1);
      setShx(0);
      setPivotX(2);
      setPivotY(1);
    } else {
      setProjKind('perspective');
      setObliqueL1(0.5);
      setObliqueTheta(45);
      setZPrp(4.2);
      setNearZ(-1.0);
      setFarZ(-5.2);
      setCubeYaw(28);
      setSegShiftX(0.4);
    }
  };

  // Calcul des matrices 3x3 (active + fantôme) pour Onglet 1
  const matComputations = useMemo(() => {
    const T = makeTranslate(tx, ty);
    const R = makeRotate(theta);
    const S = makeScale(sx, sy);
    const Sh = makeShearX(shx);
    const SSh = mulMat3(S, Sh);

    let activeMat: Mat3;
    let ghostMat: Mat3;
    let activeLabel: string;
    let ghostLabel: string;
    let basePoly: Vec2[];
    let probe: Vec2;

    if (orderMode === 'PIVOT') {
      // Exemple 2 (Diapo 18) : rectangle ayant un sommet au point fixe (pivotX, pivotY)
      basePoly = [
        { x: pivotX, y: pivotY },
        { x: pivotX + 1.8, y: pivotY },
        { x: pivotX + 1.8, y: pivotY + 1.1 },
        { x: pivotX, y: pivotY + 1.1 },
      ];
      probe = { x: pivotX, y: pivotY };
      activeMat = mulMat3(
        makeTranslate(pivotX, pivotY),
        mulMat3(R, mulMat3(SSh, makeTranslate(-pivotX, -pivotY))),
      );
      ghostMat = mulMat3(R, SSh);
      activeLabel = `T(${fmt(pivotX)},${fmt(pivotY)}) · R(${theta}°) · T(−p)`;
      ghostLabel = `R(${theta}°) seul (autour de O)`;
    } else {
      // Carré unité ancré à l'origine O(0,0) (Exemple 1, Diapo 17 & Cisaillement Diapo 20)
      basePoly = [
        { x: 0, y: 0 },
        { x: 1.4, y: 0 },
        { x: 1.4, y: 1.4 },
        { x: 0, y: 1.4 },
      ];
      probe = { x: 1.4, y: 1.4 };
      const mTRS = mulMat3(T, mulMat3(R, SSh));
      const mRTS = mulMat3(R, mulMat3(T, SSh));
      if (orderMode === 'TRS') {
        activeMat = mTRS;
        ghostMat = mRTS;
        activeLabel = 'T · R · S · Sh (Rot. puis Trans.)';
        ghostLabel = 'Fantôme : R · T · S · Sh';
      } else {
        activeMat = mRTS;
        ghostMat = mTRS;
        activeLabel = 'R · T · S · Sh (Trans. puis Rot.)';
        ghostLabel = 'Fantôme : T · R · S · Sh';
      }
    }

    const pActive = applyMat3(activeMat, probe);
    const pGhost = applyMat3(ghostMat, probe);
    const diffDist = Math.hypot(pActive.x - pGhost.x, pActive.y - pGhost.y);

    return {
      activeMat,
      ghostMat,
      activeLabel,
      ghostLabel,
      basePoly,
      probe,
      pActive,
      pGhost,
      diffDist,
    };
  }, [orderMode, tx, ty, theta, sx, sy, shx, pivotX, pivotY]);

  // Dessin Canvas Onglet 1 : Matrices homogènes 3x3
  useEffect(() => {
    if (activeTab !== 'matrices') return;
    const canvas = matCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 540;
    const cssH = 340;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = palette.bgCanvas;
    ctx.fillRect(0, 0, cssW, cssH);

    const originX = cssW * 0.44;
    const originY = cssH * 0.56;
    const scalePx = 36;
    const toPx = (p: Vec2): [number, number] => [originX + p.x * scalePx, originY - p.y * scalePx];

    // Quadrillage unité
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 0.75;
    for (let gx = -7; gx <= 8; gx++) {
      const x = originX + gx * scalePx;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cssH);
      ctx.stroke();
    }
    for (let gy = -5; gy <= 6; gy++) {
      const y = originY - gy * scalePx;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cssW, y);
      ctx.stroke();
    }

    // Axes X et Y gradués
    ctx.strokeStyle = palette.borderStrong;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(cssW, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, cssH);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px ui-monospace, monospace';
    for (let gx = -6; gx <= 7; gx++) {
      if (gx === 0) continue;
      ctx.fillText(String(gx), originX + gx * scalePx - 4, originY + 13);
    }
    for (let gy = -4; gy <= 5; gy++) {
      if (gy === 0) continue;
      ctx.fillText(String(gy), originX + 5, originY - gy * scalePx + 3);
    }
    ctx.fillStyle = palette.textSecondary;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText('X', cssW - 16, originY - 7);
    ctx.fillText('Y', originX + 8, 14);
    ctx.fillText('O', originX - 13, originY + 13);

    const drawOrientedPoly = (
      pts: Vec2[],
      stroke: string,
      fill: string,
      dashed: boolean,
      lineWidth: number,
    ) => {
      const pxPts = pts.map(toPx);
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.fillStyle = fill;
      ctx.lineWidth = lineWidth;
      if (dashed) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(pxPts[0][0], pxPts[0][1]);
      for (let i = 1; i < pxPts.length; i++) ctx.lineTo(pxPts[i][0], pxPts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Flèche directionnelle interne (du milieu gauche au milieu droit) pour lire l'orientation
      const midL: Vec2 = { x: (pts[0].x + pts[3].x) / 2, y: (pts[0].y + pts[3].y) / 2 };
      const midR: Vec2 = { x: (pts[1].x + pts[2].x) / 2, y: (pts[1].y + pts[2].y) / 2 };
      const [ax, ay] = toPx({
        x: midL.x + (midR.x - midL.x) * 0.2,
        y: midL.y + (midR.y - midL.y) * 0.2,
      });
      const [bx, by] = toPx({
        x: midL.x + (midR.x - midL.x) * 0.82,
        y: midL.y + (midR.y - midL.y) * 0.82,
      });
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      const ang = Math.atan2(by - ay, bx - ax);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 7 * Math.cos(ang - 0.5), by - 7 * Math.sin(ang - 0.5));
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 7 * Math.cos(ang + 0.5), by - 7 * Math.sin(ang + 0.5));
      ctx.stroke();
      ctx.restore();
    };

    // 1. Polygone initial
    drawOrientedPoly(
      matComputations.basePoly,
      palette.textMuted,
      isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(68, 80, 96, 0.08)',
      false,
      1.3,
    );

    // 2. Fantôme (ordre inversé ou rotation sans pivot)
    const ghostPoly = matComputations.basePoly.map((p) => applyMat3(matComputations.ghostMat, p));
    drawOrientedPoly(
      ghostPoly,
      palette.warning,
      isDark ? 'rgba(251, 191, 36, 0.10)' : 'rgba(154, 85, 0, 0.08)',
      true,
      2,
    );

    // 3. Polygone transformé actif
    const activePoly = matComputations.basePoly.map((p) => applyMat3(matComputations.activeMat, p));
    drawOrientedPoly(
      activePoly,
      palette.accentPrimary,
      isDark ? 'rgba(56, 189, 248, 0.22)' : 'rgba(12, 86, 135, 0.16)',
      false,
      2.4,
    );

    // Arc de cercle illustrant la rotation autour de l'origine en mode RTS ou PIVOT
    if (Math.abs(theta) > 1 && (orderMode === 'RTS' || orderMode === 'PIVOT')) {
      const rArc =
        orderMode === 'PIVOT' ? Math.hypot(pivotX, pivotY) * scalePx : Math.hypot(tx, ty) * scalePx;
      if (rArc > 6) {
        ctx.save();
        ctx.strokeStyle = palette.warning;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(originX, originY, rArc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Marqueur point pivot si PIVOT
    if (orderMode === 'PIVOT') {
      const [px, py] = toPx({ x: pivotX, y: pivotY });
      ctx.fillStyle = palette.success;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.success;
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.fillText(`Pivot (${fmt(pivotX)}, ${fmt(pivotY)})`, px + 9, py - 8);
    }

    // Sommets sondes P, P' et P'_fantôme
    const drawProbe = (pt: Vec2, color: string, label: string, dy: number) => {
      const [x, y] = toPx(pt);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.fillText(label, x + 7, y + dy);
    };

    drawProbe(matComputations.probe, palette.textSecondary, 'P', -6);
    drawProbe(matComputations.pGhost, palette.warning, "P' fant.", 14);
    drawProbe(matComputations.pActive, palette.accentPrimary, "P'", -8);

    // Légende compacte en haut à gauche
    ctx.fillStyle = palette.bgElevated;
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1;
    ctx.fillRect(10, 10, 224, 52);
    ctx.strokeRect(10, 10, 224, 52);

    ctx.fillStyle = palette.accentPrimary;
    ctx.fillRect(18, 21, 16, 3);
    ctx.font = '700 10.5px Inter, system-ui, sans-serif';
    ctx.fillText(matComputations.activeLabel, 40, 26);

    ctx.strokeStyle = palette.warning;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(18, 44);
    ctx.lineTo(34, 44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.warning;
    ctx.fillText(matComputations.ghostLabel, 40, 48);
  }, [activeTab, matComputations, orderMode, pivotX, pivotY, tx, ty, theta, palette, isDark]);

  // Données calculées pour Onglet 2 : Projections 3D, Frustum & Clipping
  const projData = useMemo(() => {
    const winHalf = 1.45; // Fenêtre de visualisation [-1.45, 1.45] à z_p = 0
    const radTheta = (obliqueTheta * Math.PI) / 180;
    const oblA = obliqueL1 * Math.cos(radTheta);
    const oblB = obliqueL1 * Math.sin(radTheta);

    // Segment test dans le plan y = 0 traversant les frontières du volume de vue
    const segA = { x: -2.4 + segShiftX, z: nearZ + 0.55 };
    const segB = { x: 2.3 + segShiftX, z: farZ - 0.5 };

    // 4 plans latéraux + near/far en coupe (X, Z) : Ax + Cz + D <= 0 est l'INTÉRIEUR
    let planesXZ: Array<{ a: number; c: number; d: number }>;
    if (projKind === 'ortho') {
      planesXZ = [
        { a: 1, c: 0, d: -winHalf }, // x <= winHalf
        { a: -1, c: 0, d: -winHalf }, // -x <= winHalf
        { a: 0, c: 1, d: -nearZ }, // z <= nearZ
        { a: 0, c: -1, d: farZ }, // -z <= -farZ => z >= farZ
      ];
    } else if (projKind === 'oblique') {
      // x_p = x + z * oblA dans [-winHalf, winHalf]
      planesXZ = [
        { a: 1, c: oblA, d: -winHalf },
        { a: -1, c: -oblA, d: -winHalf },
        { a: 0, c: 1, d: -nearZ },
        { a: 0, c: -1, d: farZ },
      ];
    } else {
      // Perspective alignée : |x| <= winHalf * (zPrp - z) / zPrp
      // Droite : x + (winHalf / zPrp) * z - winHalf <= 0
      // Gauche : -x + (winHalf / zPrp) * z - winHalf <= 0
      const slope = winHalf / zPrp;
      planesXZ = [
        { a: 1, c: slope, d: -winHalf },
        { a: -1, c: slope, d: -winHalf },
        { a: 0, c: 1, d: -nearZ },
        { a: 0, c: -1, d: farZ },
      ];
    }

    const clipRes = clipSegmentXZ(segA, segB, planesXZ);

    // Matrice 4x4 affichée (conforme slides 38, 40, 47)
    let mat4: string[][];
    let matTitle: string;
    if (projKind === 'ortho') {
      matTitle = 'M_ortho (Diapo 38)';
      mat4 = [
        ['1', '0', '0', '0'],
        ['0', '1', '0', '0'],
        ['0', '0', '0', '0'],
        ['0', '0', '0', '1'],
      ];
    } else if (projKind === 'oblique') {
      matTitle = `M_oblique (L₁=${fmt(obliqueL1)}, θ=${obliqueTheta}° — Diapo 40)`;
      mat4 = [
        ['1', '0', fmt(oblA), '0'],
        ['0', '1', fmt(oblB), '0'],
        ['0', '0', '0', '0'],
        ['0', '0', '0', '1'],
      ];
    } else {
      matTitle = `M_persp (z_prp=${fmt(zPrp)}, z_p=0 — Diapo 47)`;
      mat4 = [
        ['1', '0', '0', '0'],
        ['0', '1', '0', '0'],
        ['0', '0', '1', '0'],
        ['0', '0', fmt(-1 / zPrp), '1'],
      ];
    }

    const project3D = (p: Vec3): Vec2 | null => {
      if (projKind === 'ortho') {
        return { x: p.x / winHalf, y: p.y / winHalf };
      }
      if (projKind === 'oblique') {
        return {
          x: (p.x + p.z * oblA) / winHalf,
          y: (p.y + p.z * oblB) / winHalf,
        };
      }
      const denom = zPrp - p.z;
      if (denom <= 0.15) return null;
      const factor = zPrp / denom;
      return {
        x: (p.x * factor) / winHalf,
        y: (p.y * factor) / winHalf,
      };
    };

    return { winHalf, oblA, oblB, segA, segB, clipRes, mat4, matTitle, project3D };
  }, [projKind, obliqueL1, obliqueTheta, zPrp, nearZ, farZ, segShiftX]);

  // Dessin des 2 canvas de l'Onglet 2 (Vue de profil X,Z + Viewport 2D)
  useEffect(() => {
    if (activeTab !== 'projections') return;
    const profCanvas = profileCanvasRef.current;
    const vpCanvas = viewportCanvasRef.current;
    if (!profCanvas || !vpCanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { winHalf, oblA, segA, segB, clipRes, project3D } = projData;

    // Cube 3D centré en (0, 0, -2.6), demi-arête 0.65, pivoté selon cubeYaw
    const yawRad = (cubeYaw * Math.PI) / 180;
    const hs = 0.65;
    const rawCube: Vec3[] = [
      { x: -hs, y: -hs, z: -hs },
      { x: hs, y: -hs, z: -hs },
      { x: hs, y: hs, z: -hs },
      { x: -hs, y: hs, z: -hs },
      { x: -hs, y: -hs, z: hs },
      { x: hs, y: -hs, z: hs },
      { x: hs, y: hs, z: hs },
      { x: -hs, y: hs, z: hs },
    ];
    const cubeVerts = rawCube.map((v) => ({
      x: v.x * Math.cos(yawRad) + v.z * Math.sin(yawRad),
      y: v.y,
      z: -v.x * Math.sin(yawRad) + v.z * Math.cos(yawRad) - 2.75,
    }));
    const cubeEdges: Array<[number, number]> = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    // ---------- 1. VUE DE PROFIL (X, Z) ----------
    {
      const cssW = 310;
      const cssH = 264;
      profCanvas.width = Math.round(cssW * dpr);
      profCanvas.height = Math.round(cssH * dpr);
      const ctx = profCanvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = palette.bgCanvas;
        ctx.fillRect(0, 0, cssW, cssH);

        // Axe Z horizontal (gauche = -Z lointain, droite = +Z vers PRP), X vertical
        const mapXZ = (x: number, z: number): [number, number] => [
          208 + z * 27,
          136 - x * 34,
        ];

        // Axes X et Z
        ctx.strokeStyle = palette.borderSubtle;
        ctx.lineWidth = 1;
        const [ox, oy] = mapXZ(0, 0);
        ctx.beginPath();
        ctx.moveTo(10, oy);
        ctx.lineTo(cssW - 10, oy);
        ctx.moveTo(ox, 24);
        ctx.lineTo(ox, cssH - 12);
        ctx.stroke();

        // Volume de vue (coupe XZ entre farZ et nearZ)
        const xBound = (z: number, sign: 1 | -1): number => {
          if (projKind === 'ortho') return sign * winHalf;
          if (projKind === 'oblique') return sign * winHalf - z * oblA;
          return sign * winHalf * ((zPrp - z) / zPrp);
        };

        const polyVol = [
          mapXZ(xBound(farZ, 1), farZ),
          mapXZ(xBound(nearZ, 1), nearZ),
          mapXZ(xBound(nearZ, -1), nearZ),
          mapXZ(xBound(farZ, -1), farZ),
        ];
        ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.13)' : 'rgba(12, 86, 135, 0.11)';
        ctx.strokeStyle = palette.accentPrimary;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(polyVol[0][0], polyVol[0][1]);
        polyVol.slice(1).forEach(([px, py]) => ctx.lineTo(px, py));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Plans near & far surlignés
        const [fnx, fny1] = mapXZ(xBound(farZ, 1), farZ);
        const [, fny2] = mapXZ(xBound(farZ, -1), farZ);
        ctx.strokeStyle = palette.danger;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fnx, fny1);
        ctx.lineTo(fnx, fny2);
        ctx.stroke();

        const [nnx, nny1] = mapXZ(xBound(nearZ, 1), nearZ);
        const [, nny2] = mapXZ(xBound(nearZ, -1), nearZ);
        ctx.strokeStyle = palette.success;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(nnx, nny1);
        ctx.lineTo(nnx, nny2);
        ctx.stroke();

        // Plan de vue z_p = 0
        const [vpX, vpY1] = mapXZ(winHalf, 0);
        const [, vpY2] = mapXZ(-winHalf, 0);
        ctx.strokeStyle = palette.textPrimary;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(vpX, vpY1);
        ctx.lineTo(vpX, vpY2);
        ctx.stroke();

        // Lignes de projection vers PRP ou parallèles
        if (projKind === 'perspective') {
          const clampedPrpX = Math.min(cssW - 14, mapXZ(0, zPrp)[0]);
          const prpY = oy;
          ctx.strokeStyle = palette.textMuted;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(clampedPrpX, prpY);
          ctx.lineTo(polyVol[0][0], polyVol[0][1]);
          ctx.moveTo(clampedPrpX, prpY);
          ctx.lineTo(polyVol[3][0], polyVol[3][1]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = palette.danger;
          ctx.beginPath();
          ctx.arc(clampedPrpX, prpY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '700 9.5px ui-monospace, monospace';
          ctx.fillText('PRP', clampedPrpX - 14, prpY - 9);
        }

        // Empreinte du cube dans le plan XZ
        ctx.strokeStyle = palette.accentSecondary;
        ctx.lineWidth = 1.6;
        for (const [i, j] of cubeEdges.slice(0, 4)) {
          const p1 = mapXZ(cubeVerts[i].x, cubeVerts[i].z);
          const p2 = mapXZ(cubeVerts[j].x, cubeVerts[j].z);
          ctx.beginPath();
          ctx.moveTo(p1[0], p1[1]);
          ctx.lineTo(p2[0], p2[1]);
          ctx.stroke();
        }
        // Empreinte des 2 rails parallèles en -Z (x = ±1.1)
        ctx.strokeStyle = palette.textMuted;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        for (const rx of [-1.1, 1.1]) {
          const r1 = mapXZ(rx, nearZ);
          const r2 = mapXZ(rx, farZ);
          ctx.beginPath();
          ctx.moveTo(r1[0], r1[1]);
          ctx.lineTo(r2[0], r2[1]);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Segment test & résultat du Clipping 3D
        const sA = mapXZ(segA.x, segA.z);
        const sB = mapXZ(segB.x, segB.z);
        // Portion extérieure en rouge pointillé
        ctx.strokeStyle = palette.danger;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(sA[0], sA[1]);
        ctx.lineTo(sB[0], sB[1]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (clipRes.status !== 'rejected') {
          const cA = mapXZ(clipRes.a.x, clipRes.a.z);
          const cB = mapXZ(clipRes.b.x, clipRes.b.z);
          ctx.strokeStyle = palette.success;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(cA[0], cA[1]);
          ctx.lineTo(cB[0], cB[1]);
          ctx.stroke();

          // Points d'intersection exacts
          for (const inter of clipRes.intersections) {
            const [ix, iy] = mapXZ(inter.x, inter.z);
            ctx.fillStyle = palette.warning;
            ctx.beginPath();
            ctx.arc(ix, iy, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = palette.bgCanvas;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }

        // Étiquettes
        ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = palette.textMuted;
        ctx.fillText('VUE DE PROFIL (X, Z) — FRUSTUM & CLIPPING', 10, 16);
        ctx.font = '700 9.5px ui-monospace, monospace';
        ctx.fillStyle = palette.danger;
        ctx.fillText('far', fnx - 6, fny2 + 13);
        ctx.fillStyle = palette.success;
        ctx.fillText('near', nnx - 10, nny2 + 13);
        ctx.fillStyle = palette.textPrimary;
        ctx.fillText('z_p=0', vpX - 12, vpY1 - 6);
      }
    }

    // ---------- 2. VUE VIEWPORT 2D (NDC [-1, 1]^2) ----------
    {
      const cssW = 264;
      const cssH = 264;
      vpCanvas.width = Math.round(cssW * dpr);
      vpCanvas.height = Math.round(cssH * dpr);
      const ctx = vpCanvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = palette.bgInset;
        ctx.fillRect(0, 0, cssW, cssH);

        const pad = 28;
        const size = cssW - pad * 2;
        const toVp = (n: Vec2): [number, number] => [
          pad + (n.x * 0.5 + 0.5) * size,
          pad + (0.5 - n.y * 0.5) * size,
        ];

        // Zone Viewport [-1, 1]^2
        ctx.fillStyle = palette.bgCanvas;
        ctx.fillRect(pad, pad, size, size);
        ctx.strokeStyle = palette.borderStrong;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(pad, pad, size, size);

        // Clip au cadre du viewport
        ctx.save();
        ctx.beginPath();
        ctx.rect(pad, pad, size, size);
        ctx.clip();

        // Point de fuite central en perspective
        const [cx, cy] = toVp({ x: 0, y: 0 });
        ctx.strokeStyle = palette.borderSubtle;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(pad, cy);
        ctx.lineTo(pad + size, cy);
        ctx.moveTo(cx, pad);
        ctx.lineTo(cx, pad + size);
        ctx.stroke();

        // 2 paires de droites parallèles fuyantes en -Z (sol & plafond)
        const railLines: Array<[Vec3, Vec3]> = [
          [{ x: -1.1, y: -0.95, z: nearZ }, { x: -1.1, y: -0.95, z: -18 }],
          [{ x: 1.1, y: -0.95, z: nearZ }, { x: 1.1, y: -0.95, z: -18 }],
          [{ x: -1.1, y: 0.95, z: nearZ }, { x: -1.1, y: 0.95, z: -18 }],
          [{ x: 1.1, y: 0.95, z: nearZ }, { x: 1.1, y: 0.95, z: -18 }],
        ];
        ctx.strokeStyle = palette.textMuted;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 3]);
        for (const [r1, r2] of railLines) {
          const p1 = project3D(r1);
          const p2 = project3D(r2);
          if (p1 && p2) {
            const [x1, y1] = toVp(p1);
            const [x2, y2] = toVp(p2);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }
        ctx.setLineDash([]);

        if (projKind === 'perspective') {
          ctx.fillStyle = palette.warning;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '700 9.5px ui-monospace, monospace';
          ctx.fillText('Point de fuite', cx + 7, cy - 5);
        }

        // Cube projeté (arêtes arrière en teinte douce, avant en accent)
        for (let idx = 0; idx < cubeEdges.length; idx++) {
          const [i, j] = cubeEdges[idx];
          const p1 = project3D(cubeVerts[i]);
          const p2 = project3D(cubeVerts[j]);
          if (!p1 || !p2) continue;
          const [x1, y1] = toVp(p1);
          const [x2, y2] = toVp(p2);
          const avgZ = (cubeVerts[i].z + cubeVerts[j].z) / 2;
          ctx.strokeStyle = avgZ > -2.75 ? palette.accentPrimary : palette.accentSecondary;
          ctx.lineWidth = avgZ > -2.75 ? 2.2 : 1.4;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        // Segment test clippé projeté dans le viewport
        if (clipRes.status !== 'rejected') {
          const pA = project3D({ x: clipRes.a.x, y: 0, z: clipRes.a.z });
          const pB = project3D({ x: clipRes.b.x, y: 0, z: clipRes.b.z });
          if (pA && pB) {
            const [x1, y1] = toVp(pA);
            const [x2, y2] = toVp(pB);
            ctx.strokeStyle = palette.success;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }

        ctx.restore();

        ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = palette.textMuted;
        ctx.fillText('VIEWPORT 2D (NDC [-1, 1]²)', pad, 17);
        ctx.font = '600 9.5px ui-monospace, monospace';
        ctx.fillText('(-1,1)', pad, pad - 4);
        ctx.fillText('(1,-1)', pad + size - 32, pad + size + 13);
      }
    }
  }, [activeTab, projData, projKind, zPrp, nearZ, farZ, cubeYaw, palette, isDark]);

  const metrics: LabMetricItem[] =
    activeTab === 'matrices'
      ? [
          {
            label: "P' actif",
            value: `(${fmt(matComputations.pActive.x)}, ${fmt(matComputations.pActive.y)})`,
            tone: 'accent',
          },
          {
            label: "P' fantôme",
            value: `(${fmt(matComputations.pGhost.x)}, ${fmt(matComputations.pGhost.y)})`,
            tone: 'warning',
          },
          {
            label: 'Écart ‖ΔP‖',
            value: fmt(matComputations.diffDist),
            tone: matComputations.diffDist > 0.02 ? 'danger' : 'success',
          },
          {
            label: 'Commutativité',
            value: matComputations.diffDist > 0.02 ? 'Non commutatif' : 'Identique',
            tone: matComputations.diffDist > 0.02 ? 'warning' : 'success',
          },
        ]
      : [
          {
            label: 'Projection',
            value:
              projKind === 'ortho'
                ? 'Orthogonale'
                : projKind === 'oblique'
                  ? `Oblique (L₁=${fmt(obliqueL1)})`
                  : `Perspective (z_prp=${fmt(zPrp)})`,
            tone: 'accent',
          },
          {
            label: 'Parallèles',
            value: projKind === 'perspective' ? 'Point de fuite' : 'Conservées',
            tone: projKind === 'perspective' ? 'warning' : 'success',
          },
          {
            label: 'Clipping segment',
            value:
              projData.clipRes.status === 'accepted'
                ? 'Accepté'
                : projData.clipRes.status === 'clipped'
                  ? `Découpé (${projData.clipRes.intersections.length} int.)`
                  : 'Rejeté (hors frustum)',
            tone:
              projData.clipRes.status === 'accepted'
                ? 'success'
                : projData.clipRes.status === 'clipped'
                  ? 'warning'
                  : 'danger',
          },
          {
            label: 'Profondeur Z',
            value: `[${fmt(farZ)}, ${fmt(nearZ)}]`,
            tone: 'default',
          },
        ];

  const visualNode =
    activeTab === 'matrices' ? (
      <div className="stack-sm">
        <canvas
          ref={matCanvasRef}
          role="img"
          aria-label={`Plan 2D des transformations homogènes : ${matComputations.activeLabel}, sommet P' en (${fmt(matComputations.pActive.x)}, ${fmt(matComputations.pActive.y)})`}
          style={{
            inlineSize: '100%',
            aspectRatio: '540 / 340',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            display: 'block',
          }}
        />
        {/* Matrice 3x3 composée en direct */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--space-2)',
            padding: 'var(--space-3)',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div>
            <div className="lab-metric-label" style={{ marginBlockEnd: '0.35rem' }}>
              Matrice composée M (3×3 homogène)
            </div>
            <div
              className="mono tabular-nums"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(3.2rem, 1fr))',
                gap: '0.2rem 0.5rem',
                fontSize: 'var(--text-xs)',
                padding: '0.4rem 0.6rem',
                borderInline: '2px solid var(--accent-primary)',
                borderRadius: '4px',
                backgroundColor: 'var(--surface-inset)',
                textAlign: 'right',
              }}
            >
              {matComputations.activeMat.flatMap((row, r) =>
                row.map((val, c) => (
                  <span key={`${r}-${c}`} style={{ fontWeight: r < 2 && c === 2 ? 700 : 500 }}>
                    {fmt(val)}
                  </span>
                )),
              )}
            </div>
          </div>
          <div className="stack-sm" style={{ justifyContent: 'center' }}>
            <div className="lab-metric-label">Substitution sur le sommet sonde P</div>
            <div className="mono tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-primary)' }}>
              P = ({fmt(matComputations.probe.x)}, {fmt(matComputations.probe.y)}, 1)ᵀ
            </div>
            <div className="mono tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-primary)', fontWeight: 700 }}>
              P&apos; = M·P = ({fmt(matComputations.pActive.x)}, {fmt(matComputations.pActive.y)}, 1)ᵀ
            </div>
            <div className="mono tabular-nums" style={{ fontSize: 'var(--text-xs)', color: 'var(--status-warning)' }}>
              Fantôme = ({fmt(matComputations.pGhost.x)}, {fmt(matComputations.pGhost.y)}, 1)ᵀ
            </div>
          </div>
        </div>
      </div>
    ) : (
      <div className="stack-sm">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))',
            gap: 'var(--space-3)',
          }}
        >
          <canvas
            ref={profileCanvasRef}
            role="img"
            aria-label={`Vue de profil (X, Z) du volume de vue en projection ${projKind} avec clipping du segment`}
            style={{
              inlineSize: '100%',
              aspectRatio: '310 / 264',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              display: 'block',
            }}
          />
          <canvas
            ref={viewportCanvasRef}
            role="img"
            aria-label={`Viewport 2D normalisé affichant le cube et les droites fuyantes en projection ${projKind}`}
            style={{
              inlineSize: '100%',
              maxInlineSize: '270px',
              marginInline: 'auto',
              aspectRatio: '1 / 1',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              display: 'block',
            }}
          />
        </div>

        {/* Matrice 4x4 de projection active */}
        <div
          style={{
            padding: 'var(--space-3)',
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div className="lab-metric-label" style={{ marginBlockEnd: '0.35rem' }}>
            Matrice de projection 4×4 active — {projData.matTitle}
          </div>
          <div
            className="mono tabular-nums"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(3.2rem, 1fr))',
              gap: '0.2rem 0.6rem',
              fontSize: 'var(--text-xs)',
              padding: '0.45rem 0.7rem',
              borderInline: '2px solid var(--accent-secondary)',
              borderRadius: '4px',
              backgroundColor: 'var(--surface-inset)',
              textAlign: 'right',
              maxInlineSize: '24rem',
            }}
          >
            {projData.mat4.flatMap((row, r) =>
              row.map((cell, c) => (
                <span
                  key={`${r}-${c}`}
                  style={{
                    fontWeight: (r === 3 && c === 2) || (projKind === 'oblique' && c === 2 && r < 2) ? 700 : 500,
                    color:
                      (r === 3 && c === 2 && projKind === 'perspective') ||
                      (projKind === 'oblique' && c === 2 && r < 2)
                        ? 'var(--accent-primary)'
                        : 'var(--text-primary)',
                  }}
                >
                  {cell}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
    );

  const controlsNode =
    activeTab === 'matrices' ? (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Préréglages du cours</span>
          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setOrderMode('TRS');
                setTx(3);
                setTy(0);
                setTheta(45);
                setSx(1);
                setSy(1);
                setShx(0);
              }}
            >
              Ex. 1 (Diapo 17)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setOrderMode('PIVOT');
                setPivotX(2);
                setPivotY(1);
                setTheta(60);
                setSx(1);
                setSy(1);
                setShx(0);
              }}
            >
              Ex. 2 Pivot (Diapo 18)
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setOrderMode('TRS');
                setTx(0);
                setTy(0);
                setTheta(0);
                setSx(1);
                setSy(1);
                setShx(2);
              }}
            >
              Shear sh_x=2 (Diapo 20)
            </button>
          </div>
        </div>

        <div className="lab-control-row">
          <span className="lab-control-label">Ordre de composition (droite → gauche)</span>
          <div className="row-wrap" role="group" aria-label="Ordre de composition des matrices">
            {([
              ['TRS', 'T · R · S'],
              ['RTS', 'R · T · S'],
              ['PIVOT', 'Point fixe (xᵣ, yᵣ)'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip mono"
                aria-pressed={orderMode === val}
                onClick={() => setOrderMode(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {orderMode === 'PIVOT' ? (
          <>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-px`}>
                <span>Point fixe xᵣ</span>
                <span className="mono tabular-nums">{fmt(pivotX)}</span>
              </label>
              <input
                id={`${uid}-px`}
                type="range"
                min={-3}
                max={3}
                step={0.5}
                value={pivotX}
                onChange={(e) => setPivotX(Number(e.target.value))}
              />
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-py`}>
                <span>Point fixe yᵣ</span>
                <span className="mono tabular-nums">{fmt(pivotY)}</span>
              </label>
              <input
                id={`${uid}-py`}
                type="range"
                min={-2.5}
                max={2.5}
                step={0.5}
                value={pivotY}
                onChange={(e) => setPivotY(Number(e.target.value))}
              />
            </div>
          </>
        ) : (
          <>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-tx`}>
                <span>Translation tₓ</span>
                <span className="mono tabular-nums">{fmt(tx)}</span>
              </label>
              <input
                id={`${uid}-tx`}
                type="range"
                min={-4}
                max={4}
                step={0.25}
                value={tx}
                onChange={(e) => setTx(Number(e.target.value))}
              />
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-ty`}>
                <span>Translation tᵧ</span>
                <span className="mono tabular-nums">{fmt(ty)}</span>
              </label>
              <input
                id={`${uid}-ty`}
                type="range"
                min={-4}
                max={4}
                step={0.25}
                value={ty}
                onChange={(e) => setTy(Number(e.target.value))}
              />
            </div>
          </>
        )}

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-theta`}>
            <span>Rotation θ</span>
            <span className="mono tabular-nums">{theta}°</span>
          </label>
          <input
            id={`${uid}-theta`}
            type="range"
            min={-180}
            max={180}
            step={5}
            value={theta}
            onChange={(e) => setTheta(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-sx`}>
            <span>Échelle sₓ</span>
            <span className="mono tabular-nums">{fmt(sx)}</span>
          </label>
          <input
            id={`${uid}-sx`}
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={sx}
            onChange={(e) => setSx(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-sy`}>
            <span>Échelle sᵧ</span>
            <span className="mono tabular-nums">{fmt(sy)}</span>
          </label>
          <input
            id={`${uid}-sy`}
            type="range"
            min={0.5}
            max={2.5}
            step={0.1}
            value={sy}
            onChange={(e) => setSy(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-shx`}>
            <span>Cisaillement shₓ (x&apos; = x + shₓ·y)</span>
            <span className="mono tabular-nums">{fmt(shx)}</span>
          </label>
          <input
            id={`${uid}-shx`}
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={shx}
            onChange={(e) => setShx(Number(e.target.value))}
          />
        </div>
      </>
    ) : (
      <>
        <div className="lab-control-row">
          <span className="lab-control-label">Type de projection</span>
          <div className="row-wrap" role="group" aria-label="Type de projection 3D">
            {([
              ['ortho', 'Orthogonale'],
              ['oblique', 'Oblique'],
              ['perspective', 'Perspective'],
            ] as const).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                className="toggle-chip"
                aria-pressed={projKind === val}
                onClick={() => setProjKind(val)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {projKind === 'oblique' && (
          <>
            <div className="lab-control-row">
              <span className="lab-control-label">Préréglages oblique (Diapo 39)</span>
              <div className="row-wrap">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setObliqueL1(1);
                    setObliqueTheta(45);
                  }}
                >
                  Cavalière (L₁=1, α=45°)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setObliqueL1(0.5);
                    setObliqueTheta(45);
                  }}
                >
                  Cabinet (L₁=0.5)
                </button>
              </div>
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-l1`}>
                <span>Facteur L₁ = cot(α)</span>
                <span className="mono tabular-nums">{fmt(obliqueL1)}</span>
              </label>
              <input
                id={`${uid}-l1`}
                type="range"
                min={0}
                max={1.2}
                step={0.05}
                value={obliqueL1}
                onChange={(e) => setObliqueL1(Number(e.target.value))}
              />
            </div>
            <div className="lab-control-row">
              <label className="lab-control-label" htmlFor={`${uid}-otheta`}>
                <span>Angle direction θ</span>
                <span className="mono tabular-nums">{obliqueTheta}°</span>
              </label>
              <input
                id={`${uid}-otheta`}
                type="range"
                min={0}
                max={90}
                step={5}
                value={obliqueTheta}
                onChange={(e) => setObliqueTheta(Number(e.target.value))}
              />
            </div>
          </>
        )}

        {projKind === 'perspective' && (
          <div className="lab-control-row">
            <label className="lab-control-label" htmlFor={`${uid}-zprp`}>
              <span>Distance focale z_prp (Diapo 47)</span>
              <span className="mono tabular-nums">{fmt(zPrp)}</span>
            </label>
            <input
              id={`${uid}-zprp`}
              type="range"
              min={2.5}
              max={10}
              step={0.1}
              value={zPrp}
              onChange={(e) => setZPrp(Number(e.target.value))}
            />
          </div>
        )}

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-near`}>
            <span>Plan proche (z_near)</span>
            <span className="mono tabular-nums">{fmt(nearZ)}</span>
          </label>
          <input
            id={`${uid}-near`}
            type="range"
            min={-2.2}
            max={-0.3}
            step={0.1}
            value={nearZ}
            onChange={(e) => setNearZ(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-far`}>
            <span>Plan éloigné (z_far)</span>
            <span className="mono tabular-nums">{fmt(farZ)}</span>
          </label>
          <input
            id={`${uid}-far`}
            type="range"
            min={-6.5}
            max={-3.0}
            step={0.1}
            value={farZ}
            onChange={(e) => setFarZ(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-yaw`}>
            <span>Rotation Y du cube</span>
            <span className="mono tabular-nums">{cubeYaw}°</span>
          </label>
          <input
            id={`${uid}-yaw`}
            type="range"
            min={-180}
            max={180}
            step={5}
            value={cubeYaw}
            onChange={(e) => setCubeYaw(Number(e.target.value))}
          />
        </div>

        <div className="lab-control-row">
          <label className="lab-control-label" htmlFor={`${uid}-seg`}>
            <span>Décalage X du segment clippé</span>
            <span className="mono tabular-nums">{fmt(segShiftX)}</span>
          </label>
          <input
            id={`${uid}-seg`}
            type="range"
            min={-2.8}
            max={2.8}
            step={0.1}
            value={segShiftX}
            onChange={(e) => setSegShiftX(Number(e.target.value))}
          />
        </div>
      </>
    );

  return (
    <LabShell
      title={meta?.title ?? 'Studio Matrices homogènes, Projections 3D & Clipping'}
      subtitle={
        meta?.subtitle ??
        'Explorez la non-commutativité T·R ≠ R·T, la rotation autour d’un point fixe, puis comparez les projections orthogonale, oblique et perspective avec clipping du frustum.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 11–21, 36–58'}
      objectives={
        meta?.objectives ?? [
          'Vérifier visuellement T·R ≠ R·T',
          'Composer autour d’un point fixe',
          'Observer point de fuite & clipping 3D',
        ]
      }
      tabs={[
        { id: 'matrices', label: '1. Matrices homogènes 3×3' },
        { id: 'projections', label: '2. Projections 3D, Frustum & Clipping' },
      ]}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as LabTab)}
      onReset={handleReset}
      visual={visualNode}
      controls={controlsNode}
      metrics={metrics}
      footerNote={
        activeTab === 'matrices'
          ? 'Le polygone en pointillés orange montre le résultat de l’ordre inversé (ou de la rotation naïve sans translation préalable en mode Point fixe).'
          : 'En vue de profil (X, Z), la partie conservée du segment test est en vert, les portions rejetées hors volume de vue sont en rouge pointillé, et les intersections exactes en orange.'
      }
    />
  );
}
