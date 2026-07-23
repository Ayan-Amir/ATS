export type StageKind = 'interview' | 'offer' | 'cancellation';

export type ScorecardVerdict = 'RECOMMENDED' | 'DEFERRED' | 'REJECTED';

export interface PipelineStage {
  id: number;
  name: string;
  order: number;
  kind: StageKind;
  round: number | null;
}

export interface PipelineScorecardEntry {
  round: number;
  verdict: ScorecardVerdict;
}

export interface PipelineApplication {
  id: number;
  candidate: number;
  candidateName: string;
  currentStage: number | null;
  isActive: boolean;
  isHired: boolean;
  scorecards: PipelineScorecardEntry[];
  created: string;
}

/** Response of `jobs/requests/{id}/pipeline/`. */
export interface JobRequestPipeline {
  stages: PipelineStage[];
  applications: PipelineApplication[];
}
