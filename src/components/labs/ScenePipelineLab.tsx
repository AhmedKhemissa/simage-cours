import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { ChapterLabMeta } from '../../types/course';
import { useTheme } from '../../hooks/useTheme';
import { LabShell, type LabMetricItem } from './LabShell';

type PrimitiveKind = 'cube' | 'sphere';
type PipelineStage = 'wireframe' | 'visibility' | 'radiometric' | 'texture';
type Resolution = 8 | 16 | 32 | 64;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface TriFace {
  a: Vec3;
  b: Vec3;
  c: Vec3;
  normal: Vec3;
  center: Vec3;
  uvA: [number, number];
  uvB: [number, number];
  uvC: [number, number];
  faceGroup: number;
}

function sub3(u: Vec3, v: Vec3): Vec3 {
  return { x: u.x - v.x, y: u.y - v.y, z: u.z - v.z };
}

function cross3(u: Vec3, v: Vec3): Vec3 {
  return {
    x: u.y * v.z - u.z * v.y,
    y: u.z * v.x - u.x * v.z,
    z: u.x * v.y - u.y * v.x,
  };
}

function dot3(u: Vec3, v: Vec3): number {
  return u.x * v.x + u.y * v.y + u.z * v.z;
}

function normalize3(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function rotY(p: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

function rotX(p: Vec3, rad: number): Vec3 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

/** Construit un cube unitaire [-0.85, 0.85]^3 en 12 triangles orientés CCW. */
function buildCubeMesh(): TriFace[] {
  const s = 0.82;
  const v: Vec3[] = [
    { x: -s, y: -s, z: s }, // 0
    { x: s, y: -s, z: s }, // 1
    { x: s, y: s, z: s }, // 2
    { x: -s, y: s, z: s }, // 3
    { x: -s, y: -s, z: -s }, // 4
    { x: s, y: -s, z: -s }, // 5
    { x: s, y: s, z: -s }, // 6
    { x: -s, y: s, z: -s }, // 7
  ];

  const quads: Array<[number, number, number, number, number]> = [
    [0, 1, 2, 3, 0], // avant +Z
    [1, 5, 6, 2, 1], // droite +X
    [5, 4, 7, 6, 2], // arrière -Z
    [4, 0, 3, 7, 3], // gauche -X
    [3, 2, 6, 7, 4], // haut +Y
    [4, 5, 1, 0, 5], // bas -Y
  ];

  const faces: TriFace[] = [];
  for (const [i0, i1, i2, i3, grp] of quads) {
    const p0 = v[i0];
    const p1 = v[i1];
    const p2 = v[i2];
    const p3 = v[i3];
    const n = normalize3(cross3(sub3(p1, p0), sub3(p2, p0)));
    faces.push({
      a: p0,
      b: p1,
      c: p2,
      normal: n,
      center: {
        x: (p0.x + p1.x + p2.x) / 3,
        y: (p0.y + p1.y + p2.y) / 3,
        z: (p0.z + p1.z + p2.z) / 3,
      },
      uvA: [0, 1],
      uvB: [1, 1],
      uvC: [1, 0],
      faceGroup: grp,
    });
    faces.push({
      a: p0,
      b: p2,
      c: p3,
      normal: n,
      center: {
        x: (p0.x + p2.x + p3.x) / 3,
        y: (p0.y + p2.y + p3.y) / 3,
        z: (p0.z + p2.z + p3.z) / 3,
      },
      uvA: [0, 1],
      uvB: [1, 0],
      uvC: [0, 0],
      faceGroup: grp,
    });
  }
  return faces;
}

/** Construit un maillage sphérique (méridiens / parallèles) fidèle aux diapos 13–14. */
function buildSphereMesh(latSteps = 10, lonSteps = 16): TriFace[] {
  const r = 1.05;
  const faces: TriFace[] = [];
  for (let i = 0; i < latSteps; i++) {
    const phi1 = (i / latSteps) * Math.PI;
    const phi2 = ((i + 1) / latSteps) * Math.PI;
    for (let j = 0; j < lonSteps; j++) {
      const th1 = (j / lonSteps) * Math.PI * 2;
      const th2 = ((j + 1) / lonSteps) * Math.PI * 2;

      const pt = (phi: number, th: number): Vec3 => ({
        x: r * Math.sin(phi) * Math.cos(th),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(th),
      });

      const p00 = pt(phi1, th1);
      const p10 = pt(phi2, th1);
      const p11 = pt(phi2, th2);
      const p01 = pt(phi1, th2);

      const uv00: [number, number] = [j / lonSteps, i / latSteps];
      const uv10: [number, number] = [j / lonSteps, (i + 1) / latSteps];
      const uv11: [number, number] = [(j + 1) / lonSteps, (i + 1) / latSteps];
      const uv01: [number, number] = [(j + 1) / lonSteps, i / latSteps];

      if (i > 0) {
        const n1 = normalize3(cross3(sub3(p01, p00), sub3(p11, p00)));
        faces.push({
          a: p00,
          b: p01,
          c: p11,
          normal: n1,
          center: {
            x: (p00.x + p01.x + p11.x) / 3,
            y: (p00.y + p01.y + p11.y) / 3,
            z: (p00.z + p01.z + p11.z) / 3,
          },
          uvA: uv00,
          uvB: uv01,
          uvC: uv11,
          faceGroup: (i + j) % 6,
        });
      }
      if (i < latSteps - 1) {
        const n2 = normalize3(cross3(sub3(p11, p00), sub3(p10, p00)));
        faces.push({
          a: p00,
          b: p11,
          c: p10,
          normal: n2,
          center: {
            x: (p00.x + p11.x + p10.x) / 3,
            y: (p00.y + p11.y + p10.y) / 3,
            z: (p00.z + p11.z + p10.z) / 3,
          },
          uvA: uv00,
          uvB: uv11,
          uvC: uv10,
          faceGroup: (i + j) % 6,
        });
      }
    }
  }
  return faces;
}

/** Texture procédurale « Planète Terre » (océans, continents, calottes polaires, nuages). */
function sampleEarthTexture(u: number, v: number): [number, number, number] {
  const lon = (u - 0.5) * Math.PI * 2; // [-pi, pi]
  const lat = (0.5 - v) * Math.PI; // [pi/2, -pi/2]

  // Calottes polaires
  if (Math.abs(lat) > 1.24) {
    return [236, 244, 250];
  }

  // Continents synthétiques inspirés Amériques / Eurasie-Afrique
  const blobs: Array<[number, number, number, number]> = [
    [-1.55, 0.55, 0.55, 0.42], // Amérique du Nord
    [-1.15, -0.35, 0.36, 0.56], // Amérique du Sud
    [0.22, 0.25, 0.44, 0.55], // Afrique
    [0.25, 0.82, 0.45, 0.24], // Europe
    [1.35, 0.62, 0.85, 0.42], // Asie
    [2.15, -0.45, 0.38, 0.25], // Australie
  ];

  let landScore = 0;
  for (const [cx, cy, rx, ry] of blobs) {
    let dl = lon - cx;
    if (dl > Math.PI) dl -= Math.PI * 2;
    if (dl < -Math.PI) dl += Math.PI * 2;
    const d = (dl / rx) ** 2 + ((lat - cy) / ry) ** 2;
    if (d < 1.35) {
      landScore = Math.max(landScore, 1.1 - d);
    }
  }

  // Perturbation côtière déterministe
  const coastal =
    0.16 * Math.sin(lon * 5.2 + lat * 3.1) +
    0.09 * Math.cos(lon * 9.4 - lat * 7.2);
  const isLand = landScore + coastal > 0.24;

  // Voile nuageux léger
  const cloud =
    Math.sin(lon * 3.7 + 0.8) * Math.cos(lat * 4.5 - 0.3) +
    0.5 * Math.sin(lon * 8.1 - lat * 6.2);
  const cloudFactor = cloud > 0.92 ? Math.min(0.65, (cloud - 0.92) * 1.4) : 0;

  let r: number;
  let g: number;
  let b: number;

  if (isLand) {
    // Vert forêt / ocre désert près des tropiques
    const desert = Math.exp(-((lat - 0.32) ** 2) / 0.08) * Math.exp(-((lon - 0.3) ** 2) / 0.55);
    r = Math.round(52 + desert * 155);
    g = Math.round(138 + desert * 48);
    b = Math.round(62 + desert * 45);
  } else {
    // Océan bleu profond nuancé
    const depth = 0.5 + 0.5 * Math.cos(lat * 1.4);
    r = Math.round(18 + depth * 18);
    g = Math.round(78 + depth * 46);
    b = Math.round(162 + depth * 56);
  }

  r = Math.round(r * (1 - cloudFactor) + 245 * cloudFactor);
  g = Math.round(g * (1 - cloudFactor) + 249 * cloudFactor);
  b = Math.round(b * (1 - cloudFactor) + 255 * cloudFactor);
  return [r, g, b];
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) {
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
  }
  return [12, 86, 135];
}

function drawBresenham(
  buf: Uint8ClampedArray,
  res: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rgb: [number, number, number],
) {
  let ix0 = Math.round(x0);
  let iy0 = Math.round(y0);
  const ix1 = Math.round(x1);
  const iy1 = Math.round(y1);
  const dx = Math.abs(ix1 - ix0);
  const dy = -Math.abs(iy1 - iy0);
  const sx = ix0 < ix1 ? 1 : -1;
  const sy = iy0 < iy1 ? 1 : -1;
  let err = dx + dy;

  for (let guard = 0; guard < res * 4; guard++) {
    if (ix0 >= 0 && ix0 < res && iy0 >= 0 && iy0 < res) {
      const idx = (iy0 * res + ix0) * 4;
      buf[idx] = rgb[0];
      buf[idx + 1] = rgb[1];
      buf[idx + 2] = rgb[2];
      buf[idx + 3] = 255;
    }
    if (ix0 === ix1 && iy0 === iy1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ix0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      iy0 += sy;
    }
  }
}

export interface ScenePipelineLabProps {
  meta?: ChapterLabMeta;
}

export default function ScenePipelineLab({ meta }: ScenePipelineLabProps = {}) {
  const { isDark, getToken } = useTheme();
  const uid = useId();

  const [primitive, setPrimitive] = useState<PrimitiveKind>('sphere');
  const [stage, setStage] = useState<PipelineStage>('radiometric');
  const [angleDeg, setAngleDeg] = useState<number>(35);
  const [lightDeg, setLightDeg] = useState<number>(48);
  const [resolution, setResolution] = useState<Resolution>(32);
  const [scannerHoles, setScannerHoles] = useState<boolean>(false);

  const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; startAngle: number }>({
    active: false,
    startX: 0,
    startAngle: 0,
  });

  const cubeMesh = useMemo(() => buildCubeMesh(), []);
  const sphereMesh = useMemo(() => buildSphereMesh(12, 20), []);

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
      accentPrimary: getToken(`--accent-primary${sfx}`, isDark ? '#38bdf8' : '#0c5687'),
      accentSecondary: getToken(`--accent-secondary${sfx}`, isDark ? '#2dd4bf' : '#0b6e68'),
      warning: getToken(`--status-warning${sfx}`, isDark ? '#fbbf24' : '#9a5500'),
      danger: getToken(`--status-danger${sfx}`, isDark ? '#f87171' : '#b42318'),
      success: getToken(`--status-success${sfx}`, isDark ? '#34d399' : '#116943'),
    };
  }, [isDark, getToken]);

  const handleReset = () => {
    setPrimitive('sphere');
    setStage('radiometric');
    setAngleDeg(35);
    setLightDeg(48);
    setResolution(32);
    setScannerHoles(false);
  };

  // Rendu synchronisé des 2 canvas HiDPI (Scène 3D à gauche, View Plane 2D à droite)
  useEffect(() => {
    const sceneCanvas = sceneCanvasRef.current;
    const outCanvas = outputCanvasRef.current;
    if (!sceneCanvas || !outCanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mesh = primitive === 'cube' ? cubeMesh : sphereMesh;
    const rotRad = (angleDeg * Math.PI) / 180;
    const tiltRad = 0.28;
    const lightRad = (lightDeg * Math.PI) / 180;
    const lightDir = normalize3({
      x: Math.cos(lightRad) * 0.9,
      y: 0.72,
      z: Math.sin(lightRad) * 0.9,
    });
    // Direction fixe du scanner 3D (depuis l'avant-gauche)
    const scannerDir = normalize3({ x: -0.65, y: 0.25, z: 0.72 });

    // Transforme les faces dans l'espace monde
    const worldFaces = mesh.map((f) => {
      const xf = (p: Vec3) => rotX(rotY(p, rotRad), tiltRad);
      const a = xf(f.a);
      const b = xf(f.b);
      const c = xf(f.c);
      const n = normalize3(cross3(sub3(b, a), sub3(c, a)));
      const center = {
        x: (a.x + b.x + c.x) / 3,
        y: (a.y + b.y + c.y) / 3,
        z: (a.z + b.z + c.z) / 3,
      };
      // Trou d'acquisition : facettes cachées du faisceau scanner
      const isHole = scannerHoles && dot3(n, scannerDir) < 0.22;
      return { ...f, a, b, c, normal: n, center, isHole };
    });

    // ---------- 1. CANVAS GAUCHE : SCÈNE 3D (Vue d'ensemble isométrique) ----------
    {
      const cssW = 340;
      const cssH = 264;
      sceneCanvas.width = Math.round(cssW * dpr);
      sceneCanvas.height = Math.round(cssH * dpr);
      const ctx = sceneCanvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = palette.bgCanvas;
        ctx.fillRect(0, 0, cssW, cssH);

        // Projection isométrique d'atelier pour la vue d'ensemble de la scène 3D
        const isoProj = (p: Vec3): [number, number] => {
          const sx = 198 + (p.x * 0.86 - p.z * 0.56) * 52;
          const sy = 148 + (-p.y * 0.9 + p.x * 0.22 + p.z * 0.34) * 52;
          return [sx, sy];
        };

        // Grille de sol discrète (y = -1.35)
        ctx.strokeStyle = palette.borderSubtle;
        ctx.lineWidth = 0.8;
        for (let k = -2; k <= 2; k++) {
          const [x1, y1] = isoProj({ x: k * 0.8, y: -1.3, z: -1.6 });
          const [x2, y2] = isoProj({ x: k * 0.8, y: -1.3, z: 1.6 });
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          const [x3, y3] = isoProj({ x: -1.6, y: -1.3, z: k * 0.8 });
          const [x4, y4] = isoProj({ x: 1.6, y: -1.3, z: k * 0.8 });
          ctx.beginPath();
          ctx.moveTo(x3, y3);
          ctx.lineTo(x4, y4);
          ctx.stroke();
        }

        // Caméra virtuelle (à z = +2.75) + Pyramide + View Plane
        const camPos: Vec3 = { x: 0, y: 0, z: 2.85 };
        const [camX, camY] = isoProj(camPos);
        const vpZ = 1.72;
        const vpHalf = 0.58;
        const vpCorners: Vec3[] = [
          { x: -vpHalf, y: vpHalf, z: vpZ },
          { x: vpHalf, y: vpHalf, z: vpZ },
          { x: vpHalf, y: -vpHalf, z: vpZ },
          { x: -vpHalf, y: -vpHalf, z: vpZ },
        ];
        const vp2d = vpCorners.map(isoProj);

        // Frustum translucide
        ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.10)' : 'rgba(12, 86, 135, 0.08)';
        for (let i = 0; i < 4; i++) {
          const pA = vp2d[i];
          const pB = vp2d[(i + 1) % 4];
          ctx.beginPath();
          ctx.moveTo(camX, camY);
          ctx.lineTo(pA[0], pA[1]);
          ctx.lineTo(pB[0], pB[1]);
          ctx.closePath();
          ctx.fill();
        }

        // Rayons de visée du View Plane vers le modèle
        ctx.strokeStyle = palette.accentPrimary;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(camX, camY);
        const [cObjX, cObjY] = isoProj({ x: 0, y: 0, z: 0 });
        ctx.lineTo(cObjX, cObjY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Dessin du modèle 3D au centre (tri peintre aligné sur R × U de isoProj)
        const isoCamDir = normalize3({ x: 0.504, y: 0.416, z: 0.774 });
        const sortedSceneFaces = [...worldFaces].sort((f1, f2) => {
          const d1 = f1.center.x * isoCamDir.x + f1.center.y * isoCamDir.y + f1.center.z * isoCamDir.z;
          const d2 = f2.center.x * isoCamDir.x + f2.center.y * isoCamDir.y + f2.center.z * isoCamDir.z;
          return d1 - d2;
        });

        for (const f of sortedSceneFaces) {
          if (f.isHole) continue;
          const pa = isoProj(f.a);
          const pb = isoProj(f.b);
          const pc = isoProj(f.c);
          const front = dot3(f.normal, isoCamDir) > 0;

          if (stage === 'wireframe') {
            ctx.strokeStyle = front ? palette.accentSecondary : palette.textMuted;
            ctx.lineWidth = front ? 1.15 : 0.65;
            ctx.beginPath();
            ctx.moveTo(pa[0], pa[1]);
            ctx.lineTo(pb[0], pb[1]);
            ctx.lineTo(pc[0], pc[1]);
            ctx.closePath();
            ctx.stroke();
          } else if (front) {
            const ndotl = Math.max(0.15, dot3(f.normal, lightDir));
            if (stage === 'visibility') {
              const gVal = isDark ? Math.round(52 + f.faceGroup * 14) : Math.round(170 + f.faceGroup * 10);
              ctx.fillStyle = `rgb(${gVal}, ${gVal + 6}, ${gVal + 14})`;
            } else if (stage === 'texture') {
              const uMid = (f.uvA[0] + f.uvB[0] + f.uvC[0]) / 3;
              const vMid = (f.uvA[1] + f.uvB[1] + f.uvC[1]) / 3;
              const [er, eg, eb] = sampleEarthTexture(uMid, vMid);
              ctx.fillStyle = `rgb(${Math.round(er * ndotl)}, ${Math.round(eg * ndotl)}, ${Math.round(eb * ndotl)})`;
            } else {
              const baseRgb = hexToRgb(palette.accentPrimary);
              ctx.fillStyle = `rgb(${Math.round(baseRgb[0] * ndotl + 25)}, ${Math.round(baseRgb[1] * ndotl + 30)}, ${Math.round(baseRgb[2] * ndotl + 40)})`;
            }
            ctx.beginPath();
            ctx.moveTo(pa[0], pa[1]);
            ctx.lineTo(pb[0], pb[1]);
            ctx.lineTo(pc[0], pc[1]);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.18)';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }

        // View Plane quadrillé au premier plan
        ctx.fillStyle = isDark ? 'rgba(30, 38, 52, 0.72)' : 'rgba(255, 255, 255, 0.76)';
        ctx.strokeStyle = palette.accentPrimary;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(vp2d[0][0], vp2d[0][1]);
        ctx.lineTo(vp2d[1][0], vp2d[1][1]);
        ctx.lineTo(vp2d[2][0], vp2d[2][1]);
        ctx.lineTo(vp2d[3][0], vp2d[3][1]);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Quadrillage du View Plane reflétant la résolution
        const gridDiv = resolution === 8 ? 3 : resolution === 16 ? 4 : 6;
        ctx.strokeStyle = palette.accentPrimary;
        ctx.globalAlpha = 0.42;
        ctx.lineWidth = 0.8;
        for (let k = 1; k < gridDiv; k++) {
          const t = k / gridDiv;
          const lerpPt = (p1: [number, number], p2: [number, number]): [number, number] => [
            p1[0] + (p2[0] - p1[0]) * t,
            p1[1] + (p2[1] - p1[1]) * t,
          ];
          const top = lerpPt(vp2d[0], vp2d[1]);
          const bot = lerpPt(vp2d[3], vp2d[2]);
          ctx.beginPath();
          ctx.moveTo(top[0], top[1]);
          ctx.lineTo(bot[0], bot[1]);
          ctx.stroke();

          const lft = lerpPt(vp2d[0], vp2d[3]);
          const rgt = lerpPt(vp2d[1], vp2d[2]);
          ctx.beginPath();
          ctx.moveTo(lft[0], lft[1]);
          ctx.lineTo(rgt[0], rgt[1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Arêtes de la pyramide caméra -> View Plane
        ctx.strokeStyle = palette.accentPrimary;
        ctx.lineWidth = 1.4;
        for (const corner of vp2d) {
          ctx.beginPath();
          ctx.moveTo(camX, camY);
          ctx.lineTo(corner[0], corner[1]);
          ctx.stroke();
        }
        ctx.fillStyle = palette.accentPrimary;
        ctx.beginPath();
        ctx.arc(camX, camY, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Source lumineuse (Light) mobile
        const lightPos: Vec3 = {
          x: lightDir.x * 2.05,
          y: 1.55,
          z: lightDir.z * 2.05,
        };
        const [lx, ly] = isoProj(lightPos);
        const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
        glow.addColorStop(0, isDark ? 'rgba(251, 191, 36, 0.7)' : 'rgba(217, 119, 6, 0.55)');
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = palette.warning;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(cObjX, cObjY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = palette.warning;
        ctx.beginPath();
        ctx.arc(lx, ly, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Indicateur faisceau scanner si activé
        if (scannerHoles) {
          const [scX, scY] = isoProj({ x: -1.85, y: 0.45, z: 1.4 });
          ctx.strokeStyle = palette.danger;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.moveTo(scX, scY);
          ctx.lineTo(cObjX, cObjY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = palette.danger;
          ctx.beginPath();
          ctx.arc(scX, scY, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '700 10px ui-monospace, monospace';
          ctx.fillText('Scanner', scX - 18, scY - 10);
        }

        // Étiquettes lisibles
        ctx.font = '700 11px Inter, system-ui, sans-serif';
        ctx.fillStyle = palette.textMuted;
        ctx.fillText('1. SCÈNE 3D (glisser pour pivoter)', 12, 18);

        ctx.fillStyle = palette.accentPrimary;
        ctx.fillText('Camera', camX - 20, camY + 18);
        ctx.fillText('View Plane', vp2d[0][0] - 18, vp2d[0][1] - 8);

        ctx.fillStyle = palette.warning;
        ctx.fillText('Light', lx + 10, ly + 4);

        ctx.fillStyle = palette.accentSecondary;
        ctx.fillText('3D Model', cObjX - 24, 248);
      }
    }

    // ---------- 2. CANVAS DROITE : RASTERISATION EXACTE SUR GRILLE res × res ----------
    {
      const cssW = 264;
      const cssH = 264;
      outCanvas.width = Math.round(cssW * dpr);
      outCanvas.height = Math.round(cssH * dpr);
      const ctx = outCanvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = palette.bgInset;
        ctx.fillRect(0, 0, cssW, cssH);

        const padTop = 26;
        const padSide = 16;
        const boardSize = cssW - padSide * 2;
        const boardX = padSide;
        const boardY = padTop;

        // Offscreen pixel buffer de taille exactement res x res
        const off = document.createElement('canvas');
        off.width = resolution;
        off.height = resolution;
        const offCtx = off.getContext('2d');

        if (offCtx) {
          const img = offCtx.createImageData(resolution, resolution);
          const data = img.data;
          const zBuf = new Float32Array(resolution * resolution);
          zBuf.fill(Infinity);

          // Fond discret du View Plane
          const bgRgb = isDark ? [13, 18, 28] : [245, 241, 234];
          for (let i = 0; i < resolution * resolution; i++) {
            data[i * 4] = bgRgb[0];
            data[i * 4 + 1] = bgRgb[1];
            data[i * 4 + 2] = bgRgb[2];
            data[i * 4 + 3] = 255;
          }

          // Projection perspective caméra (caméra en (0, 0, 3.6) regardant vers -Z)
          const camZ = 3.6;
          const fovScale = 1.45;
          const proj2D = (p: Vec3): { x: number; y: number; z: number } => {
            const dz = Math.max(0.4, camZ - p.z);
            const nx = (p.x * fovScale) / dz;
            const ny = (p.y * fovScale) / dz;
            return {
              x: (nx * 0.5 + 0.5) * (resolution - 1),
              y: (0.5 - ny * 0.5) * (resolution - 1),
              z: dz,
            };
          };

          if (stage === 'wireframe') {
            const wireRgb = hexToRgb(palette.accentPrimary);
            for (const f of worldFaces) {
              if (f.isHole) continue;
              const pA = proj2D(f.a);
              const pB = proj2D(f.b);
              const pC = proj2D(f.c);
              drawBresenham(data, resolution, pA.x, pA.y, pB.x, pB.y, wireRgb);
              drawBresenham(data, resolution, pB.x, pB.y, pC.x, pC.y, wireRgb);
              drawBresenham(data, resolution, pC.x, pC.y, pA.x, pA.y, wireRgb);
            }
          } else {
            // Rastérisation barycentrique triangle par triangle avec Z-buffer
            const viewDir: Vec3 = { x: 0, y: 0, z: 1 };
            const baseRgb = hexToRgb(palette.accentPrimary);

            for (const f of worldFaces) {
              if (f.isHole) continue;
              // Back-face culling
              if (dot3(f.normal, viewDir) <= 0) continue;

              const pA = proj2D(f.a);
              const pB = proj2D(f.b);
              const pC = proj2D(f.c);

              const minX = Math.max(0, Math.floor(Math.min(pA.x, pB.x, pC.x)));
              const maxX = Math.min(resolution - 1, Math.ceil(Math.max(pA.x, pB.x, pC.x)));
              const minY = Math.max(0, Math.floor(Math.min(pA.y, pB.y, pC.y)));
              const maxY = Math.min(resolution - 1, Math.ceil(Math.max(pA.y, pB.y, pC.y)));

              const area = (pB.x - pA.x) * (pC.y - pA.y) - (pB.y - pA.y) * (pC.x - pA.x);
              if (Math.abs(area) < 1e-5) continue;

              for (let py = minY; py <= maxY; py++) {
                for (let px = minX; px <= maxX; px++) {
                  const sx = px + 0.5;
                  const sy = py + 0.5;
                  const w0 = ((pB.x - sx) * (pC.y - sy) - (pB.y - sy) * (pC.x - sx)) / area;
                  const w1 = ((pC.x - sx) * (pA.y - sy) - (pC.y - sy) * (pA.x - sx)) / area;
                  const w2 = 1 - w0 - w1;
                  if (w0 < -0.01 || w1 < -0.01 || w2 < -0.01) continue;

                  const depth = w0 * pA.z + w1 * pB.z + w2 * pC.z;
                  const idx = py * resolution + px;
                  if (depth >= zBuf[idx]) continue;
                  zBuf[idx] = depth;

                  let r = 120;
                  let g = 140;
                  let b = 160;

                  if (stage === 'visibility') {
                    // Visibilité seule : teintes neutres distinguant les faces sans éclairage
                    const shade = isDark ? 92 + (f.faceGroup % 4) * 26 : 118 + (f.faceGroup % 4) * 26;
                    r = shade;
                    g = shade + 8;
                    b = shade + 16;
                  } else {
                    // Normale lissée (sphère) ou normale de face (cube)
                    const interpPos: Vec3 = {
                      x: w0 * f.a.x + w1 * f.b.x + w2 * f.c.x,
                      y: w0 * f.a.y + w1 * f.b.y + w2 * f.c.y,
                      z: w0 * f.a.z + w1 * f.b.z + w2 * f.c.z,
                    };
                    const N = primitive === 'sphere' ? normalize3(interpPos) : f.normal;
                    const diff = Math.max(0, dot3(N, lightDir));
                    // Vecteur réfléchi R = 2(N·L)N - L
                    const refl: Vec3 = {
                      x: 2 * diff * N.x - lightDir.x,
                      y: 2 * diff * N.y - lightDir.y,
                      z: 2 * diff * N.z - lightDir.z,
                    };
                    const spec = diff > 0 ? Math.pow(Math.max(0, dot3(normalize3(refl), viewDir)), 24) : 0;

                    if (stage === 'radiometric') {
                      const amb = 0.22;
                      r = Math.min(255, Math.round(baseRgb[0] * (amb + 0.85 * diff) + 235 * spec));
                      g = Math.min(255, Math.round(baseRgb[1] * (amb + 0.85 * diff) + 240 * spec));
                      b = Math.min(255, Math.round(baseRgb[2] * (amb + 0.85 * diff) + 255 * spec));
                    } else {
                      // Texture Planète Terre (Diapo 14)
                      let uTex: number;
                      let vTex: number;
                      if (primitive === 'sphere') {
                        // Coordonnées locales avant rotation de la scène pour faire tourner la planète
                        const localP = rotY(rotX(interpPos, -tiltRad), -rotRad);
                        const ln = normalize3(localP);
                        uTex = 0.5 + Math.atan2(ln.z, ln.x) / (2 * Math.PI);
                        vTex = Math.acos(Math.max(-1, Math.min(1, ln.y))) / Math.PI;
                      } else {
                        uTex = w0 * f.uvA[0] + w1 * f.uvB[0] + w2 * f.uvC[0];
                        vTex = w0 * f.uvA[1] + w1 * f.uvB[1] + w2 * f.uvC[1];
                      }
                      const [tr, tg, tb] = sampleEarthTexture(uTex, vTex);
                      const amb = 0.14;
                      r = Math.min(255, Math.round(tr * (amb + 0.92 * diff) + 95 * spec));
                      g = Math.min(255, Math.round(tg * (amb + 0.92 * diff) + 105 * spec));
                      b = Math.min(255, Math.round(tb * (amb + 0.92 * diff) + 120 * spec));
                    }
                  }

                  data[idx * 4] = r;
                  data[idx * 4 + 1] = g;
                  data[idx * 4 + 2] = b;
                  data[idx * 4 + 3] = 255;
                }
              }
            }
          }

          offCtx.putImageData(img, 0, 0);

          // Dessin net pixel-par-pixel sur le canvas 2D
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(off, boardX, boardY, boardSize, boardSize);
          ctx.imageSmoothingEnabled = true;

          // Grille de pixels visible pour 8×8 et 16×16 (met en évidence la discrétisation/aliasing)
          if (resolution <= 16) {
            const cell = boardSize / resolution;
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(22,29,38,0.15)';
            ctx.lineWidth = 0.7;
            for (let k = 0; k <= resolution; k++) {
              const p = boardX + k * cell;
              ctx.beginPath();
              ctx.moveTo(p, boardY);
              ctx.lineTo(p, boardY + boardSize);
              ctx.stroke();

              const py = boardY + k * cell;
              ctx.beginPath();
              ctx.moveTo(boardX, py);
              ctx.lineTo(boardX + boardSize, py);
              ctx.stroke();
            }
          }

          ctx.strokeStyle = palette.borderSubtle;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(boardX, boardY, boardSize, boardSize);
        }

        ctx.font = '700 11px Inter, system-ui, sans-serif';
        ctx.fillStyle = palette.textMuted;
        ctx.fillText(`2. IMAGE 2D (${resolution}×${resolution} px)`, 16, 18);
      }
    }
  }, [primitive, stage, angleDeg, lightDeg, resolution, scannerHoles, palette, isDark, cubeMesh, sphereMesh]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = { active: true, startX: e.clientX, startAngle: angleDeg };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const next = ((dragStateRef.current.startAngle + dx * 0.9) % 360 + 360) % 360;
    setAngleDeg(Math.round(next));
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const stageLabel: Record<PipelineStage, string> = {
    wireframe: '1. Géométrique',
    visibility: '2. Visibilité',
    radiometric: '3. Radiométrique',
    texture: '4. Texture Terre',
  };

  const costEstimate = useMemo(() => {
    const stageFactor = stage === 'wireframe' ? 1 : stage === 'visibility' ? 2.2 : stage === 'radiometric' ? 4.8 : 7.5;
    const resFactor = (resolution / 16) ** 2;
    const ms = Math.max(0.2, +(0.18 * stageFactor * resFactor).toFixed(1));
    const style =
      stage === 'wireframe'
        ? 'Expressif / Rapide'
        : stage === 'texture'
          ? 'Réaliste (Texture)'
          : 'Intermédiaire';
    return { ms, style };
  }, [stage, resolution]);

  const metrics: LabMetricItem[] = [
    { label: 'Étape active', value: stageLabel[stage], tone: 'accent' },
    {
      label: 'View Plane',
      value: `${resolution}×${resolution} px`,
      tone: resolution <= 16 ? 'warning' : 'default',
    },
    {
      label: 'Échantillonnage',
      value: scannerHoles ? 'Trous scanner (~38%)' : resolution <= 16 ? 'Aliasing visible' : 'Continu lissé',
      tone: scannerHoles ? 'danger' : resolution <= 16 ? 'warning' : 'success',
    },
    {
      label: 'Style / Coût',
      value: `${costEstimate.ms} ms · ${costEstimate.style}`,
      tone: 'default',
    },
  ];

  const visualNode = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
        gap: 'var(--space-3)',
        alignItems: 'center',
      }}
    >
      <canvas
        ref={sceneCanvasRef}
        role="img"
        aria-label={`Scène 3D interactive : ${primitive === 'cube' ? 'Cube' : 'Sphère'} orienté à ${angleDeg} degrés, lumière à ${lightDeg} degrés`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          inlineSize: '100%',
          aspectRatio: '340 / 264',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          cursor: 'grab',
          touchAction: 'none',
          display: 'block',
        }}
      />
      <canvas
        ref={outputCanvasRef}
        role="img"
        aria-label={`Image 2D rendue sur le View Plane en ${resolution} par ${resolution} pixels, étape ${stageLabel[stage]}`}
        style={{
          inlineSize: '100%',
          maxInlineSize: '280px',
          marginInline: 'auto',
          aspectRatio: '1 / 1',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-subtle)',
          display: 'block',
        }}
      />
    </div>
  );

  const controlsNode = (
    <>
      <div className="lab-control-row">
        <span className="lab-control-label">Préréglages du support</span>
        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setPrimitive('cube');
              setStage('radiometric');
              setAngleDeg(34);
              setLightDeg(45);
              setResolution(64);
              setScannerHoles(false);
            }}
          >
            Diapo 5 (Cube)
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setPrimitive('sphere');
              setStage('texture');
              setAngleDeg(20);
              setLightDeg(30);
              setResolution(64);
              setScannerHoles(false);
            }}
          >
            Diapo 14 (Terre)
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setPrimitive('sphere');
              setStage('radiometric');
              setResolution(16);
              setScannerHoles(true);
            }}
          >
            Diapo 16 (Aliasing + Trous)
          </button>
        </div>
      </div>

      <div className="lab-control-row">
        <span className="lab-control-label">Primitive 3D (Diapo 15)</span>
        <div className="row-wrap" role="group" aria-label="Choix de la primitive 3D">
          {([
            ['cube', 'Cube'],
            ['sphere', 'Sphère'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className="toggle-chip"
              aria-pressed={primitive === val}
              onClick={() => setPrimitive(val)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-control-row">
        <span className="lab-control-label">Étape du pipeline (Diapos 11–14)</span>
        <div className="stack-sm">
          {([
            ['wireframe', '1. Fil de fer (Modélisation géométrique)'],
            ['visibility', '2. Visibilité (Faces cachées éliminées)'],
            ['radiometric', '3. Radiométrique (Éclairage & Matériau)'],
            ['texture', '4. Texture « Planète Terre » (Diapo 14)'],
          ] as const).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              className="toggle-chip"
              style={{ justifyContent: 'flex-start' }}
              aria-pressed={stage === val}
              onClick={() => setStage(val)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-control-row">
        <label className="lab-control-label" htmlFor={`${uid}-angle`}>
          <span>Orientation objet (θ)</span>
          <span className="mono tabular-nums">{angleDeg}°</span>
        </label>
        <input
          id={`${uid}-angle`}
          type="range"
          min={0}
          max={360}
          step={1}
          value={angleDeg}
          onChange={(e) => setAngleDeg(Number(e.target.value))}
        />
      </div>

      <div className="lab-control-row">
        <label className="lab-control-label" htmlFor={`${uid}-light`}>
          <span>Azimut de la lumière (Light)</span>
          <span className="mono tabular-nums">{lightDeg}°</span>
        </label>
        <input
          id={`${uid}-light`}
          type="range"
          min={0}
          max={360}
          step={1}
          value={lightDeg}
          onChange={(e) => setLightDeg(Number(e.target.value))}
        />
      </div>

      <div className="lab-control-row">
        <span className="lab-control-label">Résolution View Plane (Aliasing — Diapo 16)</span>
        <div className="row-wrap" role="group" aria-label="Résolution du View Plane">
          {([8, 16, 32, 64] as const).map((r) => (
            <button
              key={r}
              type="button"
              className="toggle-chip mono"
              aria-pressed={resolution === r}
              onClick={() => setResolution(r)}
            >
              {r}×{r}
            </button>
          ))}
        </div>
      </div>

      <div className="lab-control-row">
        <label
          htmlFor={`${uid}-holes`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            color: 'var(--text-primary)',
            cursor: 'pointer',
          }}
        >
          <input
            id={`${uid}-holes`}
            type="checkbox"
            checked={scannerHoles}
            onChange={(e) => setScannerHoles(e.target.checked)}
          />
          <span>Simuler acquisition scanner (trous d&apos;échantillonnage)</span>
        </label>
      </div>
    </>
  );

  return (
    <LabShell
      title={meta?.title ?? 'Pipeline d’une scène 3D : du modèle géométrique à l’image 2D'}
      subtitle={
        meta?.subtitle ??
        'Manipulez la caméra, la lumière et les 4 étapes de synthèse pour observer visibilité, radiométrie, texture Terre et aliasing.'
      }
      slideRefs={meta?.slideRefs ?? 'Diapos 5, 11–14, 16, 24'}
      objectives={
        meta?.objectives ?? [
          'Relier Modèle 3D, Lumière et View Plane',
          'Comparer même modèle avec différents rendus',
          'Observer aliasing & trous d’acquisition',
        ]
      }
      onReset={handleReset}
      visual={visualNode}
      controls={controlsNode}
      metrics={metrics}
      footerNote="Astuce : glissez horizontalement sur la scène 3D à gauche (ou utilisez le curseur θ) pour faire pivoter le modèle. Abaissez la résolution à 8×8 ou 16×16 pour observer le crénelage (aliasing)."
    />
  );
}
