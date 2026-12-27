import { useResearchStore } from '../store/researchStore';

export function useResearch() {
  const runs = useResearchStore((s) => s.runs);
  const activeRunId = useResearchStore((s) => s.activeRunId);
  const startResearch = useResearchStore((s) => s.startResearch);
  const cancelRun = useResearchStore((s) => s.cancelRun);
  return { runs, activeRunId, startResearch, cancelRun };
}
