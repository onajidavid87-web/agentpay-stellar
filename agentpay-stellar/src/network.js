/**
 * Stellar network presets for AgentPay.
 *
 * Note: USDC issuers differ per network. The mainnet issuer below is Circle's
 * canonical USDC issuer on Stellar; the Testnet issuer is intentionally left
 * undefined so contributors confirm a current value (issue #2) or callers can
 * pass their own via `new AgentPay({ usdcIssuer })`.
 */

import { Networks } from '@stellar/stellar-sdk';

export const NETWORKS = {
  testnet: {
    name: 'testnet',
    passphrase: Networks.TESTNET,
    horizonUrl: 'https://horizon-testnet.stellar.org',
    friendbotUrl: 'https://friendbot.stellar.org',
    // TODO(#2): confirm/add the current Testnet USDC issuer, or keep undefined.
    usdcIssuer: undefined,
  },
  public: {
    name: 'public',
    passphrase: Networks.PUBLIC,
    horizonUrl: 'https://horizon.stellar.org',
    friendbotUrl: undefined,
    // Circle's USDC issuer on Stellar mainnet (verify against current docs).
    usdcIssuer: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN',
  },
  futurenet: {
    name: 'futurenet',
    passphrase: Networks.FUTURENET,
    horizonUrl: 'https://horizon-futurenet.stellar.org',
    friendbotUrl: 'https://friendbot-futurenet.stellar.org',
    usdcIssuer: undefined,
  },
};

/**
 * Resolve a network name (or a full custom config object) into a network config.
 * @param {('testnet'|'public'|'futurenet')|object} network
 * @returns {object}
 */
export function resolveNetwork(network) {
  if (typeof network === 'object' && network !== null) {
    // Allow advanced users to pass a complete custom config.
    return network;
  }
  const config = NETWORKS[network];
  if (!config) {
    throw new Error(
      `Unknown network "${network}". Use "testnet", "public", "futurenet", or pass a config object.`,
    );
  }
  return config;
}
