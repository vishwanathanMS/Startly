import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { usePosition } from '@/hooks/usePosition';

function TestPositioned({ open }: { open: boolean }) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);

  const pos = usePosition({
    anchor: anchorRef,
    floatingRef: floatRef,
    open,
    options: { placement: 'bottom-start', offset: { x: 4, y: 8 }, arrowSize: 8 },
  });

  return (
    <div>
      <button ref={anchorRef} type="button">
        Trigger
      </button>
      <div ref={floatRef} data-testid="floating" data-placement={pos.placement} style={pos.styles}>
        Menu
      </div>
    </div>
  );
}

describe('usePosition', () => {
  it('computes fixed positioning transform and placement when open', () => {
    render(<TestPositioned open />);
    const floating = screen.getByTestId('floating');
    expect(floating).toHaveAttribute('data-placement', 'bottom-start');
    expect(floating.style.position).toBe('fixed');
    expect(floating.style.visibility).toBe('visible');
    expect(floating.style.transform).toContain('translate3d(');
  });

  it('stays hidden until opened', () => {
    render(<TestPositioned open={false} />);
    expect(screen.getByTestId('floating').style.visibility).toBe('hidden');
  });
});
