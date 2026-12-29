import { render, screen } from '@testing-library/react';
import { Alert } from './Alert';

it.each([
  ['info', 'status'],
  ['success', 'status'],
  ['warning', 'alert'],
  ['error', 'alert'],
] as const)('announces %s as %s', (variant, role) => {
  render(<Alert variant={variant} title="Result" />);
  expect(screen.getByRole(role)).toHaveTextContent('Result');
});
