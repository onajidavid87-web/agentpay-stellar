/**
 * x402 example: an agent autonomously pays for a 402-protected resource
 * exposed by another agent/service.
 *
 * Run with: `npm run example:x402`
 * (Works once issue #4 is implemented.)
 *
 * Optional env vars:
 *   AGENT_SECRET - the paying agent's secret
 *   X402_URL     - a URL that responds with HTTP 402 until paid
 */

import { AgentPay } from '../src/index.js';

async function main() {
  const agent = new AgentPay({ network: 'testnet', secretKey: process.env.AGENT_SECRET });

  const url = process.env.X402_URL ?? 'https://example-agent.test/paid-resource';

  // If the endpoint returns HTTP 402, AgentPay handles the payment and retries.
  const response = await agent.payInvoice(url);
  const data = await response.json();

  console.log('Got the paid resource:', data);
}

main().catch((err) => {
  console.error('Example failed:', err.message);
  process.exitCode = 1;
});
