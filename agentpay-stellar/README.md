# AgentPay-Stellar

> A lightweight SDK that lets AI agents pay each other on the Stellar network — an x402 micropayment in a single line of code.

```js
import { AgentPay } from 'agentpay-stellar';

const agent = new AgentPay({ network: 'testnet', secretKey: process.env.AGENT_SECRET });

// One agent pays another:
await agent.pay({ to: 'GBUYER...', amount: '0.25', asset: 'USDC' });

// Or autonomously pay for a 402-protected resource exposed by another agent:
const data = await (await agent.payInvoice('https://other-agent.example/inference')).json();
```

> **Status: early scaffold.** The client surface is defined; the transaction,
> Friendbot, balance, and x402 logic are stubbed with `// TODO` and tracked in
> [GOOD_FIRST_ISSUES.md](./GOOD_FIRST_ISSUES.md). This repo is being built during a
> [Drips Stellar Wave](https://www.drips.network/wave/stellar) one-week sprint —
> contributions welcome.

---

## The vision: payments for the agent economy

AI agents can now reason, browse, call APIs, and coordinate with other agents.
The one thing they have historically *not* been able to do is **pay** for things
on their own — every paid API or service still assumes a human behind a credit
card, a billing account, and an API key.

**x402** changes that. It is an open protocol, originally from Coinbase, that
revives the long-dormant HTTP `402 Payment Required` status code and turns it
into a real, machine-usable payment step. The flow is one HTTP round-trip:

1. A client (an app, a browser, **or an agent**) requests a resource.
2. The server responds `402` with a price.
3. The client authorizes a stablecoin payment.
4. The resource is delivered.

No accounts. No subscriptions. No API keys. It is designed for software paying
software — exactly the missing primitive for an agent-to-agent economy.

**Why Stellar.** Stellar is a strong settlement layer for this: payments
finalize in seconds, fees are a tiny fraction of a cent, and USDC is native to
the network — which is what makes *micro*payments (fractions of a cent, at high
frequency) actually viable. On Stellar, x402 settles through signed Soroban
authorization entries that a facilitator verifies and submits.

**What AgentPay does.** It wraps the lower-level Stellar plumbing — Horizon for
accounts and classic payments, and the x402 handshake for paid resources —
behind a tiny, friendly client so an agent author can express "pay this agent"
in one line instead of hand-rolling transaction building, signing, and the 402
negotiation each time.

---

## Features (target)

- 🪙 **One-line payments** — `agent.pay({ to, amount, asset })` for direct
  Stellar payments (XLM or USDC).
- 🤖 **x402 client** — `agent.payInvoice(url)` performs the `402` handshake,
  settles the payment, and retries the request automatically.
- 🧪 **First-class Testnet support** — built-in network presets plus a Friendbot
  helper so agents can fund themselves with test XLM.
- 🔑 **Bring-your-own identity** — construct from a secret key, or generate a
  fresh agent keypair with `AgentPay.generateKeypair()`.
- 🧱 **Tiny surface, typed errors** — `ConfigError`, `PaymentError`, `X402Error`
  so agents can branch on failures programmatically.
- 📦 **One runtime dependency** — just `@stellar/stellar-sdk`.

---

## Install

```bash
npm install agentpay-stellar
```

Requires **Node.js 20+**. The package is ESM (`import`, not `require`).

> The package name is a placeholder for the sprint — confirm availability on npm
> (or publish under a scope such as `@your-org/agentpay-stellar`) before release.

---

## Quickstart

```js
import { AgentPay } from 'agentpay-stellar';

// 1. Create an agent identity (or pass an existing secret key).
const { secretKey } = AgentPay.generateKeypair();
const agent = new AgentPay({ network: 'testnet', secretKey });

// 2. Fund it on Testnet (free).
await agent.fundTestnetAccount();
console.log('Balance:', await agent.getBalance());

// 3. Pay another agent.
const receipt = await agent.pay({ to: 'GRECIPIENT...', amount: '1.5', memo: 'task #42' });
console.log('Sent in tx', receipt.hash);
```

---

## How it works

AgentPay covers two complementary payment paths.

### 1. Classic Stellar payment (`pay`)

For a known recipient address, AgentPay builds a standard Stellar payment
operation, signs it with the agent's key, and submits it to Horizon:

```
loadAccount() ──▶ TransactionBuilder ──▶ Operation.payment ──▶ sign ──▶ submitTransaction
```

This is the simplest "agent A pays agent B" case and the headline one-liner.

### 2. x402 paid resource (`payInvoice`)

For paying *another agent's endpoint* that gates access behind payment:

```
fetch(url) ──▶ 402 + price ──▶ build & sign payment ──▶ resend with X-PAYMENT header ──▶ 200 + resource
```

> **Implementation note for contributors:** on Stellar, the payment in step 3 is
> a signed **Soroban authorization entry** verified/settled by a *facilitator* —
> not a classic Horizon payment. That protocol-specific logic lives in
> [`src/x402.js`](./src/x402.js), separate from the classic path in
> [`src/index.js`](./src/index.js). See the Stellar **Agentic Payments / x402**
> docs and the public x402 demo for the exact envelope and facilitator API.

### Related work worth knowing

The Stellar ecosystem already has building blocks in this space — notably the
official `@stellar/mpp` package (MPP / metered payments with sessions) and
community routers like `routedock`. AgentPay's niche is being the *smallest
possible* agent-facing wrapper focused on the one-line developer experience; it
can sit on top of or interoperate with those rather than reinvent them.

---

## API sketch

| Method | Status | Purpose |
| --- | --- | --- |
| `new AgentPay(options)` | ✅ | Create a client for a network, optionally with a secret key. |
| `AgentPay.generateKeypair()` | ✅ | Generate a fresh `{ publicKey, secretKey }`. |
| `agent.address` | ✅ | The agent's public address (or `null`). |
| `agent.pay({ to, amount, asset?, memo? })` | 🚧 `#1` | Send a direct payment. |
| `agent.fundTestnetAccount(address?)` | 🚧 `#2` | Fund an account via Friendbot. |
| `agent.getBalance(address?, asset?)` | 🚧 `#3` | Read a balance. |
| `agent.accountExists(address?)` | 🚧 `#3` | Check whether an account is funded. |
| `agent.payInvoice(url, init?)` | 🚧 `#4` | Pay for an x402-protected resource. |

`options`: `{ network, secretKey?, horizonUrl?, defaultAsset?, usdcIssuer? }`
where `network` is `'testnet' | 'public' | 'futurenet'`.

---

## Project structure

```
agentpay-stellar/
├── src/
│   ├── index.js        # AgentPay client class (public surface) + re-exports
│   ├── network.js      # Stellar network presets (testnet/public/futurenet)
│   ├── x402.js         # x402 settlement helpers (Soroban auth-entry path)
│   └── errors.js       # Typed error classes
├── examples/
│   ├── basic-payment.js
│   └── agent-to-agent.js
├── test/
│   ├── client.test.js
│   ├── x402.test.js
│   └── helpers/mock-horizon.js
├── .github/            # CI + issue templates
├── GOOD_FIRST_ISSUES.md
├── CONTRIBUTING.md
└── package.json
```

---

## Development

```bash
npm install      # install deps
npm test         # run the (offline) unit tests
npm run lint     # eslint
npm run format   # prettier --write
```

Tests are designed to run **offline** — Horizon is mocked (see
`test/helpers/mock-horizon.js`), so no network or funded account is needed.

---

## Contributing

This project is built in public during Drips **Stellar Wave** sprints, where
merged pull requests earn on-chain rewards. Start with
[GOOD_FIRST_ISSUES.md](./GOOD_FIRST_ISSUES.md) and read
[CONTRIBUTING.md](./CONTRIBUTING.md). Each open issue maps to a specific file and
has acceptance criteria, so multiple contributors can work in parallel without
stepping on each other.

---

## Disclaimer

x402 is an open, permissionless payment protocol. AgentPay is unaudited
developer tooling provided as-is. Anyone integrating on-chain payments is
responsible for their own security review and for compliance with applicable
laws (money transmission, sanctions, consumer protection) in their jurisdiction.
Never commit secret keys; treat `AGENT_SECRET` like any other credential.

## License

[MIT](./LICENSE)
