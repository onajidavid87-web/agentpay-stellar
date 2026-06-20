# Good First Issues

Five scoped tasks for the Stellar Wave sprint. Each maps to a `// TODO(#n)` in
the code, names the files to touch, and lists acceptance criteria. Copy these
into GitHub Issues (titles are ready to paste).

> Tip: as you implement each one, **remove the `NotImplementedError`** and turn
> the matching `it.todo(...)` placeholder into a real test.

---

## #1 — Implement classic Stellar payments in `AgentPay.pay()`

**Labels:** `good first issue`, `core` · **Difficulty:** medium · **Files:** `src/index.js`

### What
Implement the core `pay()` method so an agent can send XLM (and USDC) to another
Stellar address. This is the headline "single line of code" micropayment.

### Why
`pay()` is the foundation of AgentPay — almost everything else builds on having a
working, signed, submitted payment.

### Tasks
- In `src/index.js`, implement the `TODO(#1)` blocks inside `pay()`:
  1. Load the source account: `await this.server.loadAccount(this.address)`.
  2. Build the transaction with `TransactionBuilder` using `BASE_FEE` and
     `this.networkPassphrase`.
  3. Add `Operation.payment({ destination: to, asset: this._resolveAsset(asset), amount: String(amount) })`.
  4. Add `Memo.text(memo)` when a `memo` is provided.
  5. `.setTimeout(30).build()`, then `transaction.sign(this.keypair)`.
  6. Submit via `this.server.submitTransaction(transaction)` and return a
     `PaymentResult` (`{ hash, successful, ledger }`).
- Wrap Horizon failures in `PaymentError` (from `src/errors.js`) and include the
  `result_codes` from the Horizon error response in `details`.
- Extend `_resolveAsset()` to accept a custom `{ code, issuer }` asset object.

### Acceptance criteria
- [ ] A valid call resolves with `{ hash, successful, ledger }`.
- [ ] A rejected transaction throws `PaymentError` carrying the result codes.
- [ ] `import { TransactionBuilder, Operation, Memo, BASE_FEE } from '@stellar/stellar-sdk'` is added.
- [ ] `npm run lint && npm test` pass.

### Hints
- All amounts are **strings** in Stellar (`"1.5"`, not `1.5`) to avoid float
  rounding — coerce with `String(amount)`.
- Horizon submission errors expose `error.response.data.extras.result_codes`.

---

## #2 — Add Testnet funding via Friendbot (`fundTestnetAccount`)

**Labels:** `good first issue`, `testnet` · **Difficulty:** easy · **Files:** `src/index.js`, `src/network.js`

### What
Implement `fundTestnetAccount()` so a brand-new agent can fund itself with free
Testnet XLM, and confirm the network presets are correct.

### Why
Contributors and CI need a zero-cost way to create funded accounts; without it,
the payment examples can't run end-to-end on Testnet.

### Tasks
- Implement the `TODO(#2)` in `fundTestnetAccount()`: GET
  `${this.friendbotUrl}?addr=${encodeURIComponent(address)}` and await the
  response. Throw a clear error if funding fails (e.g. account already funded).
- In `src/network.js`, verify the `testnet`/`futurenet` Horizon, passphrase, and
  `friendbotUrl` values, and either add a current Testnet USDC issuer or document
  that callers should pass their own via `usdcIssuer`.

### Acceptance criteria
- [ ] Calling `fundTestnetAccount()` on a fresh keypair funds it on Testnet.
- [ ] Calling it on a `public`-network client throws `ConfigError`.
- [ ] Network presets are confirmed against current Stellar docs (note the source in the PR).
- [ ] `npm test` passes (mock the HTTP call in tests — don't hit Friendbot in CI).

### Hints
- Node 20+ has a global `fetch`; no extra dependency needed.
- Friendbot returns a non-2xx status when an account is already funded — surface
  that as a friendly message, not a stack trace.

---

## #3 — Implement balance & account lookups (`getBalance`, `accountExists`)

**Labels:** `good first issue`, `core` · **Difficulty:** easy · **Files:** `src/index.js`

### What
Implement the two read-only Horizon helpers so agents can check funding and
balances before paying.

### Why
Agents need to make economic decisions ("do I have enough USDC?") before sending
a payment; these are also the simplest way for new contributors to learn the
Horizon account API.

### Tasks
- Implement `TODO(#3)` in `getBalance()`: load the account and return the balance
  string for the requested asset. Native balances have `asset_type === 'native'`;
  others match on `asset_code` (+ `asset_issuer`). Return `"0"` when not held.
- Implement `TODO(#3)` in `accountExists()`: return `true` on a successful
  `loadAccount`, `false` on a Horizon 404 (`NotFoundError`), and re-throw other
  errors.

### Acceptance criteria
- [ ] `getBalance(address, 'XLM')` returns the native balance as a string.
- [ ] `getBalance` returns `"0"` for an asset the account doesn't hold.
- [ ] `accountExists` returns `false` for an unfunded address and `true` for a funded one.
- [ ] `npm run lint && npm test` pass.

### Hints
- `loadAccount(...)` rejects with an error whose `response.status === 404` for
  accounts that don't exist yet — catch that specifically.

---

## #4 — Implement the x402 client handshake (`payInvoice` + `src/x402.js`)

**Labels:** `good first issue`, `x402` · **Difficulty:** hard · **Files:** `src/x402.js`, `src/index.js`

### What
Implement the x402 flow so an agent can autonomously pay for a `402`-protected
resource and receive it.

### Why
This is the feature that makes AgentPay *agent-to-agent*: paying another agent's
metered endpoint with no human and no API key.

### Tasks
- In `src/x402.js`, implement `parsePaymentRequired(response)` to turn a `402`
  response into a `PaymentRequirement` (pick the Stellar entry from the response
  envelope; throw `X402Error` on a payload you can't parse).
- In `src/x402.js`, implement `settleX402Payment({ requirement, keypair, networkPassphrase })`
  to produce the signed `X-PAYMENT` header value. On Stellar this is a signed
  **Soroban authorization entry** (use `import { rpc } from '@stellar/stellar-sdk'`);
  verify against `requirement.facilitator` if provided.
- In `src/index.js`, implement `TODO(#4)` in `payInvoice()`: fetch → on `402`
  parse + settle → re-fetch with the `X-PAYMENT` header → return the response.

### Acceptance criteria
- [ ] A non-402 response is returned unchanged.
- [ ] A `402` response triggers payment and the request is retried with `X-PAYMENT`.
- [ ] Failures (unparseable 402, facilitator error) throw `X402Error` with details.
- [ ] Tests mock `fetch` and the facilitator — no live network in CI.

### Hints
- Read the Stellar **Agentic Payments / x402** docs and the public x402 demo for
  the exact response envelope, the `X-PAYMENT` encoding, and the facilitator API.
- Start by getting the happy path working against the x402 demo/testnet before
  hardening error handling.
- This is the largest issue — splitting it into "parse" and "settle" sub-PRs is
  welcome.

---

## #5 — Write mock unit tests for the payment flow

**Labels:** `good first issue`, `tests` · **Difficulty:** medium · **Files:** `test/`, `test/helpers/mock-horizon.js`

### What
Add real, offline unit tests for `pay()` that assert on the transaction AgentPay
builds — using a mocked Horizon so nothing hits the network.

### Why
Lets every other PR refactor payment logic with confidence, and keeps CI fast
and deterministic (no funded accounts, no flaky network).

### Tasks
- Expand `test/helpers/mock-horizon.js` so the fake server captures the submitted
  transaction for assertions.
- Inject the fake server in tests (e.g. set `agent.server = fakeServer()` after
  construction, or use `vi.mock('@stellar/stellar-sdk', ...)`).
- Replace the `it.todo('sends a payment ...')` placeholder in
  `test/client.test.js` with assertions that `pay()`:
  - calls `loadAccount` with the agent's address,
  - submits exactly one payment operation with the right destination/amount/asset,
  - returns `{ hash, successful, ledger }` from the (mocked) submit response,
  - throws `PaymentError` when the mocked submit rejects.

### Acceptance criteria
- [ ] New tests pass and run **offline** (no real Horizon call).
- [ ] At least the happy path and one failure path for `pay()` are covered.
- [ ] `npm test` passes on a clean clone.

### Hints
- Vitest's `vi.fn()` and `expect(mock).toHaveBeenCalledWith(...)` are your friends.
- Depends on #1 being merged (or coordinate so the test PR lands right after).
