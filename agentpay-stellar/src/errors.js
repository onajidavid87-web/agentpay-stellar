/**
 * Custom error types for AgentPay.
 *
 * Named error classes make it easy for callers (and AI agents) to branch on
 * failure modes programmatically, e.g. `catch (e) { if (e instanceof PaymentError) ... }`.
 */

export class AgentPayError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = 'AgentPayError';
  }
}

/** Thrown when the SDK is misconfigured (missing key, unsupported asset, etc.). */
export class ConfigError extends AgentPayError {
  constructor(message, options = {}) {
    super(message, options);
    this.name = 'ConfigError';
  }
}

/** Thrown when a Stellar/Horizon transaction is rejected. */
export class PaymentError extends AgentPayError {
  /**
   * @param {string} message
   * @param {object} [details] Raw Horizon result_codes / response, for debugging.
   */
  constructor(message, details = {}) {
    super(message);
    this.name = 'PaymentError';
    this.details = details;
  }
}

/** Thrown when the x402 handshake fails (bad 402 payload, facilitator error, ...). */
export class X402Error extends AgentPayError {
  /**
   * @param {string} message
   * @param {object} [details]
   */
  constructor(message, details = {}) {
    super(message);
    this.name = 'X402Error';
    this.details = details;
  }
}

/** Placeholder thrown by not-yet-implemented methods during the sprint. */
export class NotImplementedError extends AgentPayError {
  constructor(message = 'Not implemented yet.') {
    super(message);
    this.name = 'NotImplementedError';
  }
}
