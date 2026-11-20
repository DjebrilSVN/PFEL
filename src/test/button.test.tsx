import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/button';

describe('Button component', () => {
  it('renders with children and default variant', () => {
    render(<Button>Confirmer Note</Button>);
    const btn = screen.getByRole('button', { name: /confirmer note/i });
    expect(btn).toBeInTheDocument();
  });

  it('renders academic variant correctly', () => {
    render(<Button variant="academic">Sceau Académique</Button>);
    const btn = screen.getByRole('button', { name: /sceau académique/i });
    expect(btn).toBeInTheDocument();
    expect(btn.className).toContain('text-amber-300');
  });

  it('disables interaction when disabled prop is set', () => {
    render(<Button disabled>Action Bloquée</Button>);
    const btn = screen.getByRole('button', { name: /action bloquée/i });
    expect(btn).toBeDisabled();
  });
});
