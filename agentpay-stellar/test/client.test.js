import { describe, it, expect } from 'vitest';
import { AgentPay, ConfigError, NotImplementedError } from '../src/index.js';

describe('AgentPay client', () => {
  it('generates a valid-looking keypair', () => {
    const { publicKey, secretKey } = AgentPay.generateKeypair();
    expect(publicKey).toMatch(/^G/);
    expect(secretKey).toMatch(/^S/);
  });

  it('exposes its address when constructed with a secret key', () => {
    const { secretKey } = AgentPay.generateKeypair();
    const agent = new AgentPay({ network: 'testnet', secretKey });
    expect(agent.address).toMatch(/^G/);
  });

  it('has a null address when constructed without a secret key', () => {
    const agent = new AgentPay({ network: 'testnet' });
    expect(agent.address).toBeNull();
  });

  it('defaults to the testnet network', () => {
    const agent = new AgentPay();
    expect(agent.networkName).toBe('testnet');
    expect(agent.horizonUrl).toContain('testnet');
  });

  it('throws on an unknown network', () => {
    expect(() => new AgentPay({ network: 'mainnet' })).toThrow();
  });

  it('refuses to pay without a secret key', async () => {
    const agent = new AgentPay({ network: 'testnet' });
    await expect(agent.pay({ to: 'GABC', amount: '1' })).rejects.toBeInstanceOf(ConfigError);
  });

  it('refuses to pay without `to`/`amount`', async () => {
    const { secretKey } = AgentPay.generateKeypair();
    const agent = new AgentPay({ network: 'testnet', secretKey });
    await expect(agent.pay({})).rejects.toBeInstanceOf(ConfigError);
  });

  it('rejects USDC payments when no issuer is configured', () => {
    const { secretKey } = AgentPay.generateKeypair();
    const agent = new AgentPay({ network: 'testnet', secretKey });
    expect(() => agent._resolveAsset('USDC')).toThrow(ConfigError);
  });

  // Documents current (unimplemented) behaviour. Replace with real assertions
  // about the submitted transaction once issue #1 lands.
  it.todo('sends a payment and returns a transaction hash (implement in #1)');

  it('pay() currently throws NotImplementedError once correctly configured', async () => {
    const { secretKey } = AgentPay.generateKeypair();
    const agent = new AgentPay({ network: 'testnet', secretKey });
    await expect(agent.pay({ to: 'GDEST', amount: '1' })).rejects.toBeInstanceOf(
      NotImplementedError,
    );
  });
});
