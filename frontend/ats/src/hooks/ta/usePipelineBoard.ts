import { useNavigate, useParams } from 'react-router-dom';

import {
  AVATAR_TONES,
  NO_SCORECARD_BADGE,
  PIPELINE_APPLIED_COLUMN_ID,
  PIPELINE_APPLIED_COLUMN_LABEL,
  PIPELINE_HIRED_BADGE,
  ROUTES,
  SCORECARD_VERDICT_BADGE,
} from '#/constants';
import { useJobRequestQuery } from '#/data/jobs/queries/getJobRequest';
import { useJobRequestPipelineQuery } from '#/data/jobs/queries/getJobRequestPipeline';
import type { PipelineApplication } from '#/types/candidates/pipeline.types';
import type { PipelineBoardCardView, PipelineBoardColumnView } from '#/types/ta/pipelines.types';
import { initialsFromFullName, jobDetailRoundsSummary } from '#/utils';

function boardCardFromApplication(app: PipelineApplication, stageRound: number | null): PipelineBoardCardView {
  const scorecard = stageRound != null ? app.scorecards.find(sc => sc.round === stageRound) : undefined;
  const badge = app.isHired
    ? PIPELINE_HIRED_BADGE
    : ((scorecard && SCORECARD_VERDICT_BADGE[scorecard.verdict]) ?? NO_SCORECARD_BADGE);
  return {
    id: app.id,
    name: app.candidateName,
    initials: initialsFromFullName(app.candidateName),
    avatarTone: AVATAR_TONES[app.id % AVATAR_TONES.length]!,
    badge,
  };
}

export function usePipelineBoard() {
  const navigate = useNavigate();
  const { id: idParam } = useParams();
  const id = idParam != null ? Number(idParam) : undefined;

  const { data: req } = useJobRequestQuery(id);
  const { data: pipeline, isPending, isError } = useJobRequestPipelineQuery(id);

  const title = req?.title ?? '';
  const roundsSummary = req ? jobDetailRoundsSummary(req.rounds) : '';

  const stages = pipeline?.stages ?? [];
  const applications = pipeline?.applications ?? [];

  const columns: PipelineBoardColumnView[] = [
    {
      key: PIPELINE_APPLIED_COLUMN_ID,
      name: PIPELINE_APPLIED_COLUMN_LABEL,
      items: applications.filter(app => app.currentStage == null).map(app => boardCardFromApplication(app, null)),
    },
    ...stages.map(stage => ({
      key: String(stage.id),
      name: stage.name,
      items: applications
        .filter(app => app.currentStage === stage.id)
        .map(app => boardCardFromApplication(app, stage.round)),
    })),
  ].map(column => ({ ...column, count: column.items.length }));

  const handleBackClick = () => navigate(ROUTES.PIPELINES);

  return { title, roundsSummary, columns, isPending, isError, handleBackClick };
}
