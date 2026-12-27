import { test, expect } from 'vitest';
import { safeUrl } from '../utils/safeUrl';
import { validateQuestion } from '../utils/validators';
import { detectScenario } from '../mocks/researchFixtures';

test('safeUrl guards', () => {
  expect(safeUrl('javascript:alert(1)')).toBeNull();
  expect(safeUrl('https://user:pass@example.com')).toBeNull();
  expect(safeUrl('https://example.com')).toBe('https://example.com/');
});

test('question validation', () => {
  expect(validateQuestion('   ')).toMatch(/blank/);
  expect(validateQuestion('x'.repeat(1001))).toMatch(/1,000/);
  expect(validateQuestion('  hello  ')).toBeNull();
});

test('scenario detection', () => {
  expect(detectScenario('Explain Reciprocal Rank Fusion', 'auto')).toBe('reviewed');
  expect(detectScenario('What is quantum computing?', 'auto')).toBe('insufficient');
  expect(detectScenario('What is renewable energy?', 'auto')).toBe('partial');
  expect(detectScenario('What is this?', 'deep')).toBe('deep');
});
