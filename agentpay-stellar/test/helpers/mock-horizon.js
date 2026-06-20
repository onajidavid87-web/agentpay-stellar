/**
 * Test helpers for mocking Horizon without hitting the network.
 *
 * These are deliberately tiny. As payment logic lands (issue #1), expand
 * `fakeServer` to capture and assert on the transactions AgentPay submits.
 */

import { vi } from 'vitest';

/** A canned object shaped like what Horizon's loadAccount() resolves to. */
export function fakeAccount({ id = 'GTESTACCOUNT', sequence = '1', balances } = {}) {
  return {
    accountId: () => id,
    sequenceNumber: () => sequence,
    balances: balances ?? [{ asset_type: 'native', balance: '100.0000000' }],
    // Stellar's Account needs this for TransactionBuilder.
    incrementSequenceNumber: vi.fn(),
  };
}

/** A fake Horizon.Server exposing just the methods AgentPay touches. */
export function fakeServer(overrides = {}) {
  return {
    loadAccount: vi.fn(async () => fakeAccount()),
    submitTransaction: vi.fn(async () => ({
      hash: 'deadbeefcafe',
      successful: true,
      ledger: 42,
    })),
    ...overrides,
  };
}
