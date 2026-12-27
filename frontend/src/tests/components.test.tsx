import { render, screen } from '@testing-library/react';
import { SearchComposer } from '../components/search/SearchComposer';
import { ModeSelector } from '../components/search/ModeSelector';
import { AnswerRenderer } from '../components/answer/AnswerRenderer';
import { EvidenceExplorer } from '../components/verification/EvidenceExplorer';
import { DEMO_CLAIMS } from '../mocks/evidenceFixtures';
import type { SourceRecord } from '../types/research';

const sources: SourceRecord[] = [{ id: '1', title: 'Example source', url: 'https://example.com/source' }];

test('SearchComposer disables submit when empty and enforces max length', () => {
  render(<SearchComposer value="" onChange={() => {}} onSubmit={() => {}} />);
  expect(screen.getByLabelText('Research question')).toHaveAttribute('maxlength', '1000');
  expect(screen.getByRole('button', { name: 'Submit research' })).toBeDisabled();
});

test('ModeSelector exposes all four modes', () => {
  render(<ModeSelector value="auto" onChange={() => {}} />);
  for (const label of ['Auto', 'Quick', 'Smart', 'Deep']) {
    expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
  }
});

test('AnswerRenderer renders markdown, code block and citation mapping', () => {
  render(
    <AnswerRenderer
      answer={'Hello **world** [1]\n\n```js\nconst a = 1;\n```'}
      sources={sources}
      sourcePrefix="run-1"
    />,
  );
  expect(screen.getByText('world').closest('strong')).not.toBeNull();
  expect(screen.getByRole('button', { name: 'Copy code block' })).toBeInTheDocument();
  const citation = document.querySelector('a[href="#source-run-1-1"]');
  expect(citation).not.toBeNull();
  expect(document.querySelector('script')).toBeNull();
});

test('EvidenceExplorer without claims shows unavailable message', () => {
  render(<EvidenceExplorer />);
  expect(screen.getByText('Detailed claim evidence is unavailable for this result.')).toBeInTheDocument();
});

test('EvidenceExplorer with demo claims shows summary', () => {
  render(<EvidenceExplorer claims={DEMO_CLAIMS} />);
  expect(screen.getByText('Demo fixtures')).toBeInTheDocument();
  expect(screen.getAllByText('Supported').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Unsupported').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Unreviewed').length).toBeGreaterThan(0);
});
