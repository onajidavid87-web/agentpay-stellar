import { describe, it, expect } from 'vitest';
import { AgentPay, ConfigError } from '../src/index.js';
import { parsePaymentRequired, settleX402Payment } from '../src/x402.js';
import { X402Error } from '../src/errors.js';

describe('x402 flow', () => {
  it('payInvoice requires a secret key', async () => {
    const agent = new AgentPay({ network: 'testnet' });
    await expect(agent.payInvoice('https://example.test')).rejects.toBeInstanceOf(ConfigError);
  });

  it('settleX402Payment validates its inputs', async () => {
    await expect(settleX402Payment({})).rejects.toBeInstanceOf(X402Error);
  });

  it('parsePaymentRequired is not implemented yet', async () => {
    await expect(parsePaymentRequired({ status: 402 })).rejects.toBeInstanceOf(X402Error);
  });

  it.todo('parses a 402 response into a PaymentRequirement (implement in #4)');
  it.todo('attaches a signed X-PAYMENT header and retries the request (implement in #4)');
});
