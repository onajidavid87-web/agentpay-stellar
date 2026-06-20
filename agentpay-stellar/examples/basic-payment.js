/**
 * Basic AgentPay example: one agent pays another on Testnet.
 *
 * Run with: `npm run example:payment`
 * (Works once issues #1, #2 and #3 are implemented.)
 *
 * Optional env vars:
 *   AGENT_SECRET  - reuse an existing agent secret instead of generating one
 *   RECIPIENT     - the destination address to pay
 */

import { AgentPay } from '../src/index.js';

async function main() {
  // 1. Spin up a fresh agent identity (or load one from the environment).
  const secretKey = process.env.AGENT_SECRET ?? AgentPay.generateKeypair().secretKey;

  const agent = new AgentPay({ network: 'testnet', secretKey });
  console.log('Agent address:', agent.address);

  // 2. Make sure the agent is funded on Testnet (free, via Friendbot).
  if (!(await agent.accountExists())) {
    console.log('Funding agent on Testnet via Friendbot...');
    await agent.fundTestnetAccount();
  }
  console.log('XLM balance:', await agent.getBalance());

  // 3. Send a micropayment — the headline one-liner.
  const recipient = process.env.RECIPIENT ?? 'GDESTINATIONADDRESSGOESHERE';
  const result = await agent.pay({ to: recipient, amount: '0.5', memo: 'gm from AgentPay' });

  console.log('Paid! tx hash:', result.hash);
}

main().catch((err) => {
  console.error('Example failed:', err.message);
  process.exitCode = 1;
});
