/**
 * x402 settlement helpers for Stellar.
 *
 * On Stellar, x402 payments settle using signed Soroban *authorization entries*
 * that a facilitator verifies and submits — this is different from a classic
 * Horizon payment. Keep that protocol-specific logic here so the main client
 * (src/index.js) stays small and readable.
 *
 * Reference: Stellar "Agentic Payments / x402" docs.
 */

import { X402Error } from './errors.js';

/**
 * @typedef {Object} PaymentRequirement
 * @property {string} network        Network identifier from the 402 response (e.g. a CAIP-2 string).
 * @property {string} asset          Asset to pay in (e.g. "USDC").
 * @property {string} amount         Amount required.
 * @property {string} payTo          Destination address or contract id.
 * @property {string} [nonce]        Replay-protection nonce.
 * @property {string} [facilitator]  Facilitator URL used to verify/settle the payment.
 * @property {object} [raw]          The raw parsed 402 payload, for debugging.
 */

/**
 * Parse an HTTP 402 response into a structured PaymentRequirement.
 * @param {Response} response A fetch Response with status 402.
 * @returns {Promise<PaymentRequirement>}
 */
export async function parsePaymentRequired(response) {
  // TODO(#4): Read the 402 response. x402 typically carries the requirement in
  //   the response body as a JSON object with an `accepts` array (each entry
  //   describing a scheme/network/asset/amount/payTo). Pick the Stellar entry,
  //   normalise it into a PaymentRequirement, and throw X402Error if the payload
  //   can't be understood.
  throw new X402Error('parsePaymentRequired() is not implemented yet — see issue #4.', {
    status: response?.status,
  });
}

/**
 * Produce a signed x402 payment payload for Stellar from a PaymentRequirement.
 * The returned string is the value to send back in the `X-PAYMENT` header.
 *
 * @param {object} params
 * @param {PaymentRequirement} params.requirement The parsed 402 requirement.
 * @param {import('@stellar/stellar-sdk').Keypair} params.keypair The paying agent's keypair.
 * @param {string} params.networkPassphrase The active network passphrase.
 * @returns {Promise<string>} The `X-PAYMENT` header value.
 */
export async function settleX402Payment({ requirement, keypair, networkPassphrase } = {}) {
  if (!requirement || !keypair) {
    throw new X402Error('settleX402Payment() needs both a `requirement` and a `keypair`.');
  }

  // TODO(#4): Build and sign the Soroban authorization entry that authorises the
  //   transfer described by `requirement`, then encode it into the base64
  //   `X-PAYMENT` value the resource server expects.
  //   - Use a Soroban RPC server: `import { rpc } from '@stellar/stellar-sdk'`.
  //   - Sign the auth entry with `keypair`.
  //   - If `requirement.facilitator` is present, you may verify against it first.
  //
  //   MVP shortcut (optional): settle a classic payment via the AgentPay client
  //   and return a simplified proof. The production path is auth-entry signing.

  throw new X402Error('settleX402Payment() is not implemented yet — see issue #4.', {
    network: networkPassphrase,
  });
}
