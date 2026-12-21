import type { DiagramId } from '../../types/course';
import { RichText } from '../ui/RichText';
import { Scene3DDiagram } from './Scene3DDiagram';
import { PipelineVisualDiagram } from './PipelineVisualDiagram';
import { GpuPipelineDiagram } from './GpuPipelineDiagram';
import { Modeling3DDiagram } from './Modeling3DDiagram';
import { VisibilityDiagram } from './VisibilityDiagram';
import { LightingDiagram } from './LightingDiagram';
import { FractalsDiagram } from './FractalsDiagram';

export interface DiagramRegistryProps {
  diagramId: DiagramId;
  title: string;
  caption: string;
  slideRef?: string;
}

function renderDiagramSvg(diagramId: DiagramId) {
  switch (diagramId) {
    case 'ch1-disciplines-cycle':
    case 'ch1-scene-to-image':
    case 'ch1-pipeline-steps':
      return <Scene3DDiagram diagramId={diagramId} />;

    case 'ch2-viewing-pipeline':
    case 'ch2-camera-frame':
    case 'ch2-projections-compare':
      return <PipelineVisualDiagram diagramId={diagramId} />;

    case 'ch3-gpu-pipeline':
    case 'ch3-vao-vbo-ibo':
    case 'ch3-supersampling-grid':
      return <GpuPipelineDiagram diagramId={diagramId} />;

    case 'ch4-polygon-tables':
    case 'ch4-normal-ccw':
    case 'ch4-csg-quadtree':
      return <Modeling3DDiagram diagramId={diagramId} />;

    case 'ch5-backface-zbuffer':
    case 'ch5-depth-sort-cycle':
    case 'ch5-bsp-tree':
      return <VisibilityDiagram diagramId={diagramId} />;

    case 'ch6-phong-vectors':
    case 'ch6-snell-descartes':
    case 'ch6-ray-tracing-tree':
      return <LightingDiagram diagramId={diagramId} />;

    case 'ch7-koch-construction':
    case 'ch7-mandelbrot-julia-map':
    case 'ch7-shape-grammar':
      return <FractalsDiagram diagramId={diagramId} />;
  }
}

/**
 * Registre complet des 21 schémas SVG pédagogiques du module SIM.
 */
export function DiagramRegistry({
  diagramId,
  title,
  caption,
  slideRef,
}: DiagramRegistryProps) {
  return (
    <figure className="diagram-figure chapter-wide-block">
      <div className="diagram-header">
        <span className="diagram-title">{title}</span>
        {slideRef && <span className="section-slide-ref">{slideRef}</span>}
      </div>
      <div className="diagram-stage">{renderDiagramSvg(diagramId)}</div>
      <figcaption className="diagram-caption">
        <RichText text={caption} />
      </figcaption>
    </figure>
  );
}
