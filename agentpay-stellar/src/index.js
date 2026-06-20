/**
 * AgentPay-Stellar
 * ----------------
 * A lightweight SDK that lets AI agents send x402 micropayments to one another
 * on the Stellar network — ideally in a single line of code.
 *
 * This file defines the PUBLIC client surface. The transaction-building,
 * signing, and x402 handshake logic is intentionally left as `// TODO` so that
 * Stellar Wave contributors can implement it during the one-week sprint.
 *
 * Each TODO is tagged with the GitHub issue (e.g. `TODO(#1)`) that tracks it.
 * See GOOD_FIRST_ISSUES.md or the repo's Issues tab.
 */

import { Horizon, Keypair, Asset } from '@stellar/stellar-sdk';

import { resolveNetwork } from './network.js';
import { ConfigError, NotImplementedError } from './errors.js';

/**
 * @typedef {Object} AgentPayOptions
 * @property {'testnet'|'public'|'futurenet'} [network='testnet'] Which Stellar network to use.
 * @property {string} [secretKey] The agent's Stellar secret seed (starts with "S"). Required to *send*.
 * @property {string} [horizonUrl] Override the default Horizon endpoint for the chosen network.
 * @property {string} [defaultAsset='XLM'] Asset code used when none is supplied. "XLM" means native.
 * @property {string} [usdcIssuer] Issuer public key for USDC on the chosen network.
 */

/**
 * @typedef {Object} PaymentResult
 * @property {string} hash The Stellar transaction hash.
 * @property {boolean} successful Whether the transaction was applied to the ledger.
 * @property {number|string} ledger The ledger the transaction landed in.
 */

export class AgentPay {
  /**
   * @param {AgentPayOptions} [options]
   */
  constructor(options = {}) {
    const network = resolveNetwork(options.network ?? 'testnet');

    /** @type {string} */
    this.networkName = network.name;
    /** @type {string} */
    this.networkPassphrase = network.passphrase;
    /** @type {string} */
    this.horizonUrl = options.horizonUrl ?? network.horizonUrl;
    /** @type {string | undefined} */
    this.friendbotUrl = network.friendbotUrl;
    /** @type {string} */
    this.defaultAsset = options.defaultAsset ?? 'XLM';
    /** @type {string | undefined} */
    this.usdcIssuer = options.usdcIssuer ?? network.usdcIssuer;

    // Horizon.Server is just a client object; constructing it makes no network call.
    /** @type {Horizon.Server} */
    this.server = new Horizon.Server(this.horizonUrl);

    // The keypair is only needed for *sending*. Read-only operations
    // (getBalance, accountExists) work fine without it.
    /** @type {Keypair | null} */
    this.keypair = options.secretKey ? Keypair.fromSecret(options.secretKey) : null;
  }

  /** The public Stellar address of this agent, or null if no secret key was provided. */
  get address() {
    return this.keypair ? this.keypair.publicKey() : null;
  }

  /**
   * Resolve an asset code into a Stellar `Asset`.
   * "XLM"/"NATIVE"/undefined => native asset. "USDC" => requires `usdcIssuer`.
   * @param {string} [code]
   * @returns {Asset}
   */
  _resolveAsset(code = this.defaultAsset) {
    const upper = (code ?? 'XLM').toUpperCase();
    if (upper === 'XLM' || upper === 'NATIVE') {
      return Asset.native();
    }
    if (upper === 'USDC') {
      if (!this.usdcIssuer) {
        throw new ConfigError(
          'USDC payments require a `usdcIssuer` to be configured for this network.',
        );
      }
      return new Asset('USDC', this.usdcIssuer);
    }
    // TODO(#1): support arbitrary `{ code, issuer }` assets passed by the caller.
    throw new ConfigError(`Unsupported asset "${code}". Use "XLM" or "USDC" for now.`);
  }

  /**
   * Send a direct payment from this agent to another Stellar address.
   * This is the headline "single line of code" micropayment primitive.
   *
   * @param {Object} params
   * @param {string} params.to Destination Stellar address (starts with "G").
   * @param {string|number} params.amount Amount to send (string recommended to avoid float issues).
   * @param {string} [params.asset] Asset code, e.g. "XLM" or "USDC". Defaults to `defaultAsset`.
   * @param {string} [params.memo] Optional text memo (e.g. an invoice id).
   * @returns {Promise<PaymentResult>}
   */
  async pay({ to, amount, asset, memo } = {}) {
    if (!this.keypair) {
      throw new ConfigError('A `secretKey` is required to send payments.');
    }
    if (!to || amount === undefined) {
      throw new ConfigError('`pay()` requires both `to` and `amount`.');
    }

    // Helpers you'll want here:
    //   const source = await this.server.loadAccount(this.address);
    //   const sendAsset = this._resolveAsset(asset);

    // TODO(#1): Build the payment transaction.
    //   1. Load the source account from Horizon: this.server.loadAccount(this.address).
    //   2. new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: this.networkPassphrase })
    //   3. .addOperation(Operation.payment({ destination: to, asset: sendAsset, amount: String(amount) }))
    //   4. if (memo) .addMemo(Memo.text(memo))
    //   5. .setTimeout(30).build()
    //   (Import TransactionBuilder, Operation, Memo, BASE_FEE from '@stellar/stellar-sdk'.)

    // TODO(#1): Sign the transaction with this.keypair: transaction.sign(this.keypair).

    // TODO(#1): Submit it: const res = await this.server.submitTransaction(transaction).
    //   Map `res` into a PaymentResult ({ hash, successful, ledger }).
    //   Wrap Horizon failures in a PaymentError (see src/errors.js) so callers
    //   get the result_codes instead of a raw axios error.

    throw new NotImplementedError('AgentPay.pay() is not implemented yet — see issue #1.');
  }

  /**
   * Pay for a resource that responded with HTTP 402 ("Payment Required"),
   * following the x402 flow. This is what lets one agent autonomously pay
   * another agent's paid endpoint.
   *
   * @param {string} url The x402-protected resource URL.
   * @param {RequestInit} [requestInit] Optional fetch init (method, headers, body, ...).
   * @returns {Promise<Response>} The fulfilled response, after payment.
   */
  async payInvoice(url, requestInit = {}) {
    if (!this.keypair) {
      throw new ConfigError('A `secretKey` is required to pay x402 invoices.');
    }

    // TODO(#4): Implement the x402 client handshake. High level:
    //   1. const res = await fetch(url, requestInit).
    //   2. if (res.status !== 402) return res;   // nothing to pay for.
    //   3. const requirement = await parsePaymentRequired(res);   // from ./x402.js
    //   4. const header = await settleX402Payment({ requirement, keypair: this.keypair,
    //                                                networkPassphrase: this.networkPassphrase });
    //   5. re-send the original request with the `X-PAYMENT` header attached.
    //   6. return the now-fulfilled response.
    //
    // IMPORTANT for implementers: on Stellar, x402 settles via signed Soroban
    // *authorization entries* verified by a facilitator — NOT by submitting a
    // classic Horizon payment. Keep that logic in src/x402.js, not here.

    throw new NotImplementedError('AgentPay.payInvoice() is not implemented yet — see issue #4.');
  }

  /**
   * Look up an account's balance for a given asset.
   * @param {string} [address] Defaults to this agent's own address.
   * @param {string} [asset='XLM'] Asset code to report.
   * @returns {Promise<string>} Balance as a string, e.g. "12.5000000". "0" if none held.
   */
  async getBalance(address = this.address, asset = 'XLM') {
    if (!address) {
      throw new ConfigError('No address provided and no secret key configured.');
    }

    // TODO(#3): Load the account (this.server.loadAccount(address)) and return the
    //   balance for `asset`. Native balances have asset_type === 'native'; others
    //   match on asset_code (+ asset_issuer). Return "0" when not held.

    throw new NotImplementedError('AgentPay.getBalance() is not implemented yet — see issue #3.');
  }

  /**
   * Check whether an account exists / is funded on the current network.
   * @param {string} [address] Defaults to this agent's own address.
   * @returns {Promise<boolean>}
   */
  async accountExists(address = this.address) {
    if (!address) {
      throw new ConfigError('No address provided and no secret key configured.');
    }

    // TODO(#3): Try this.server.loadAccount(address). Return true on success,
    //   false on a 404 (Horizon NotFoundError), and re-throw anything else.

    throw new NotImplementedError(
      'AgentPay.accountExists() is not implemented yet — see issue #3.',
    );
  }

  /**
   * Fund an account on Testnet/Futurenet using Friendbot (free test XLM).
   * @param {string} [address] Defaults to this agent's own address.
   * @returns {Promise<void>}
   */
  async fundTestnetAccount(address = this.address) {
    if (!this.friendbotUrl) {
      throw new ConfigError('Friendbot funding is only available on Testnet/Futurenet.');
    }
    if (!address) {
      throw new ConfigError('No address provided and no secret key configured.');
    }

    // TODO(#2): GET `${this.friendbotUrl}?addr=${encodeURIComponent(address)}` and
    //   await the response. Throw a useful ConfigError/PaymentError if it fails
    //   (e.g. the account is already funded).

    throw new NotImplementedError(
      'AgentPay.fundTestnetAccount() is not implemented yet — see issue #2.',
    );
  }

  /**
   * Generate a brand-new random Stellar keypair — handy for spinning up a fresh
   * agent identity. (Implemented: a working reference for contributors.)
   * @returns {{ publicKey: string, secretKey: string }}
   */
  static generateKeypair() {
    const kp = Keypair.random();
    return { publicKey: kp.publicKey(), secretKey: kp.secret() };
  }
}

export { NETWORKS } from './network.js';
export * from './errors.js';
export default AgentPay;
