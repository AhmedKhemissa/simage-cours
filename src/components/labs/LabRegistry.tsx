import { lazy, Suspense } from 'react';
import { FlaskConical } from 'lucide-react';
import type { ChapterLabMeta, LabId } from '../../types/course';
import { LabShell } from './LabShell';

const ScenePipelineLab = lazy(() => import('./ScenePipelineLab'));
const VisualizationPipelineLab = lazy(() => import('./VisualizationPipelineLab'));
const RasterGpuLab = lazy(() => import('./RasterGpuLab'));
const Modeling3DLab = lazy(() => import('./Modeling3DLab'));
const VisibilityLab = lazy(() => import('./VisibilityLab'));
const LightingRayTracingLab = lazy(() => import('./LightingRayTracingLab'));
const ProceduralFractalsLab = lazy(() => import('./ProceduralFractalsLab'));

export interface LabRegistryProps {
  labId: LabId;
  meta?: ChapterLabMeta;
}

function LabFallback({ labId, meta }: LabRegistryProps) {
  return (
    <LabShell
      title={meta?.title ?? `Laboratoire ${labId}`}
      subtitle={meta?.subtitle ?? 'Chargement du simulateur interactif…'}
      slideRefs={meta?.slideRefs}
      objectives={meta?.objectives}
    >
      <div className="lab-skeleton" role="status">
        <div className="stack-sm" style={{ alignItems: 'center', maxInlineSize: '30rem' }}>
          <FlaskConical size={28} aria-hidden="true" style={{ color: 'var(--accent-secondary)' }} />
          <p style={{ fontWeight: 650 }}>Chargement du laboratoire interactif…</p>
        </div>
      </div>
    </LabShell>
  );
}

/**
 * Registre complet des 7 laboratoires visuels interactifs (code-splitting React.lazy).
 */
export function LabRegistry({ labId, meta }: LabRegistryProps) {
  const renderLab = () => {
    switch (labId) {
      case 'lab-ch1-scene-pipeline':
        return <ScenePipelineLab />;
      case 'lab-ch2-transform-projection':
        return <VisualizationPipelineLab />;
      case 'lab-ch3-raster-gpu':
        return <RasterGpuLab />;
      case 'lab-ch4-mesh-quadtree':
        return <Modeling3DLab />;
      case 'lab-ch5-zbuffer-bsp':
        return <VisibilityLab />;
      case 'lab-ch6-phong-raytracing':
        return <LightingRayTracingLab />;
      case 'lab-ch7-fractals-mandelbrot':
        return <ProceduralFractalsLab />;
    }
  };

  return (
    <Suspense fallback={<LabFallback labId={labId} meta={meta} />}>
      {renderLab()}
    </Suspense>
  );
}
