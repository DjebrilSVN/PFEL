import { describe, it, expect } from 'vitest';
import { cn, formatGrade, formatCredits } from '@/lib/utils';

describe('Design System Utilities', () => {
  it('combines classes properly using clsx and twMerge', () => {
    expect(cn('px-2 py-1', 'bg-blue-500', 'px-4')).toBe('py-1 bg-blue-500 px-4');
  });

  it('formats academic grades with 2 decimal precision', () => {
    expect(formatGrade(14.5)).toBe('14.50');
    expect(formatGrade(9.999)).toBe('10.00');
    expect(formatGrade(null)).toBe('—');
    expect(formatGrade(undefined)).toBe('—');
  });

  it('formats credits with 1 decimal precision', () => {
    expect(formatCredits(4)).toBe('4.0');
    expect(formatCredits(3.5)).toBe('3.5');
    expect(formatCredits(null)).toBe('0.0');
  });
});
