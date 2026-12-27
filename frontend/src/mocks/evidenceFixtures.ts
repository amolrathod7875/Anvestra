// Explicit demonstration fixtures. The current backend API does not expose
// individual claim records or evidence passages, so these are labeled as mock data.
export type DemoClaimStatus = 'supported' | 'unsupported' | 'unreviewed';

export interface DemoClaim {
  id: string;
  text: string;
  status: DemoClaimStatus;
  sourceIds: string[];
  evidence?: string;
}

export const DEMO_CLAIMS: DemoClaim[] = [
  {
    id: 'claim-1',
    text: 'Reciprocal Rank Fusion combines multiple ranked lists into a single ranking.',
    status: 'supported',
    sourceIds: ['1'],
    evidence: 'RRF sums reciprocal rank scores across lists.',
  },
  {
    id: 'claim-2',
    text: 'Fusion verifies factual accuracy of individual claims.',
    status: 'unsupported',
    sourceIds: [],
  },
  {
    id: 'claim-3',
    text: 'The answer covers storage as a remaining gap for renewable energy.',
    status: 'unreviewed',
    sourceIds: [],
  },
];

export const DEMO_EVIDENCE_NOTE =
  'These claim records are demonstration fixtures because the current backend API does not expose individual claim evidence.';
