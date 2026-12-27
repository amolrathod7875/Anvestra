import { render } from '@testing-library/react';
import { useTheme } from '../hooks/useTheme';
import { usePreferencesStore } from '../store/preferencesStore';

function Probe() {
  useTheme();
  return null;
}

test('dark theme preference applies the dark class', () => {
  usePreferencesStore.getState().setTheme('dark');
  render(<Probe />);
  expect(document.documentElement.classList.contains('dark')).toBe(true);
});
