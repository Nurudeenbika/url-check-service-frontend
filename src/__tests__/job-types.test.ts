import { describe, it, expect } from 'vitest';
import { isTerminalStatus } from '../types/job';

describe('isTerminalStatus', () => {
  it('treats completed, cancelled, and failed as terminal', () => {
    expect(isTerminalStatus('completed')).toBe(true);
    expect(isTerminalStatus('cancelled')).toBe(true);
    expect(isTerminalStatus('failed')).toBe(true);
  });

  it('treats pending and in_progress as non-terminal', () => {
    expect(isTerminalStatus('pending')).toBe(false);
    expect(isTerminalStatus('in_progress')).toBe(false);
  });
});
