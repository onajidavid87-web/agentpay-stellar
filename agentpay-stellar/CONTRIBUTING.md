# Contributing to AgentPay-Stellar

Thanks for helping build AgentPay! This project is developed during Drips
**Stellar Wave** sprints, so contributions are scoped to be completable within a
one-week cycle, and merged PRs can earn on-chain rewards.

## Getting started

```bash
git clone https://github.com/your-org/agentpay-stellar.git
cd agentpay-stellar
npm install
npm test     # everything is mocked; runs offline
```

You'll need **Node.js 20+**.

## How work is organised

Each `// TODO(#n)` in the code maps to a GitHub issue listed in
[GOOD_FIRST_ISSUES.md](./GOOD_FIRST_ISSUES.md). Issues are deliberately
file-scoped so several people can work in parallel:

| Issue | Lives in |
| --- | --- |
| #1 Payment logic | `src/index.js` (`pay`, `_resolveAsset`) |
| #2 Testnet + Friendbot | `src/index.js` (`fundTestnetAccount`), `src/network.js` |
| #3 Balances & lookups | `src/index.js` (`getBalance`, `accountExists`) |
| #4 x402 client | `src/x402.js`, `src/index.js` (`payInvoice`) |
| #5 Mock tests | `test/` |

## Workflow

1. Comment on the issue to claim it (avoid duplicate work).
2. Branch from `main`: `git checkout -b feat/1-payment-logic`.
3. Implement, **remove the `NotImplementedError`**, and replace the matching
   `it.todo(...)` placeholder test with real assertions.
4. Run `npm run lint && npm test` and make sure both pass.
5. Open a PR that references the issue (e.g. "Closes #1").

## Code style

- ESM, 2-space indent, single quotes, semicolons (Prettier enforces this — run
  `npm run format`).
- Keep the runtime dependency list to just `@stellar/stellar-sdk`.
- Throw the typed errors in `src/errors.js` rather than bare `Error`s.
- Keep x402 / Soroban-specific logic in `src/x402.js`, not in the main client.

## Testing

Unit tests must run **without network access** — mock Horizon using the helpers
in `test/helpers/mock-horizon.js`. If you add a feature that talks to the
network, mock the call. Manual on-chain checks against Testnet are great to
mention in the PR description, but they should not be required for CI to pass.

## Questions

Open a [discussion or issue](https://github.com/your-org/agentpay-stellar/issues).
Friendly PRs and small, focused changes are the easiest to review and merge.
