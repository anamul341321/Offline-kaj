import { describe, it, expect } from 'vitest';
import { claimAppControlAction, controlChange, normalizeNetworks } from './claim-app-control';

describe('GoodApp remote control', () => {
  it('pause stops claims and resume restarts them without touching networks', () => {
    expect(controlChange(claimAppControlAction.parse({ action: 'pause' }))).toEqual({ paused: true, networks: null });
    expect(controlChange(claimAppControlAction.parse({ action: 'resume' }))).toEqual({ paused: false, networks: null });
  });
  it('network choice is Celo, XDC or both only', () => {
    expect(controlChange(claimAppControlAction.parse({ action: 'setNetworks', networks: ['xdc', 'celo', 'xdc'] }))).toEqual({ paused: null, networks: ['celo', 'xdc'] });
    expect(controlChange(claimAppControlAction.parse({ action: 'setNetworks', networks: ['xdc'] }))?.networks).toEqual(['xdc']);
    expect(claimAppControlAction.safeParse({ action: 'setNetworks', networks: [] }).success).toBe(false);
    expect(claimAppControlAction.safeParse({ action: 'setNetworks', networks: ['fuse'] }).success).toBe(false);
  });
  it('rejects unknown actions and any extra fields such as keys', () => {
    expect(claimAppControlAction.safeParse({ action: 'deleteAll' }).success).toBe(false);
    expect(claimAppControlAction.safeParse({ action: 'pause', keys: ['1'.repeat(64)] }).success).toBe(false);
    expect(claimAppControlAction.safeParse({ action: 'retryGasFailed', runId: 'not-a-run' }).success).toBe(false);
  });
  it('orders networks canonically', () => expect(normalizeNetworks(['xdc', 'celo'])).toEqual(['celo', 'xdc']));
});
