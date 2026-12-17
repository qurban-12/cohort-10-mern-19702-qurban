import { describe, expect, test } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { Logo } from '../src/components/Logo';

describe('Logo component', () => {
  test('renders Notes App text', () => {
    render(<Logo />);

    expect(screen.getByText('Notes App')).toBeInTheDocument();
  });

  test('uses medium size by default', () => {
    const { container } = render(<Logo />);

    const icon = container.querySelector('[aria-hidden="true"]');

    expect(icon).toHaveClass('w-8', 'h-8');
    expect(screen.getByText('Notes App')).toHaveClass('text-lg');
  });

  test('renders small size', () => {
    const { container } = render(<Logo size="sm" />);

    const icon = container.querySelector('[aria-hidden="true"]');

    expect(icon).toHaveClass('w-7', 'h-7');
    expect(screen.getByText('Notes App')).toHaveClass('text-base');
  });

  test('renders large size', () => {
    const { container } = render(<Logo size="lg" />);

    const icon = container.querySelector('[aria-hidden="true"]');

    expect(icon).toHaveClass('w-9', 'h-9');
    expect(screen.getByText('Notes App')).toHaveClass('text-xl');
  });
});