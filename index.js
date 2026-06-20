const StellarSdk = require('stellar-sdk');

class AgentPay {
    constructor(network = 'TESTNET') {
        this.network = network;
        
        // Setup Horizon Server Connection based on network
        if (this.network === 'PUBLIC') {
            this.server = new StellarSdk.Horizon.Server('https://horizon.stellar.org');
        } else {
            this.server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
        }
        
        console.log(`[AgentPay] Initialized connection to Stellar ${this.network}`);
    }

    /**
     * Executes an x402 payment
     * @param {string} destination - The recipient's Stellar public key
     * @param {string} amount - The amount of XLM to send
     * @param {string} memo - Optional memo for x402 tracking
     */
    async pay(destination, amount, memo = '') {
        console.log(`[AgentPay] Initiating payment of ${amount} XLM to ${destination}...`);
        
        // TODO: Issue #2 - Implement transaction building, signing, and submission
        // TODO: Issue #4 - Add Memo support for x402 tracking
        
        console.log(`[AgentPay] ERROR: pay() logic not yet implemented. Check GitHub Issues!`);
        return null;
    }

    /**
     * Fetches the XLM balance of an account
     * @param {string} publicKey - The account to check
     */
    async getBalance(publicKey) {
        console.log(`[AgentPay] Fetching balance for ${publicKey}...`);
        
        // TODO: Issue #5 - Implement Horizon API balance check
        
        console.log(`[AgentPay] ERROR: getBalance() logic not yet implemented. Check GitHub Issues!`);
        return 0;
    }
}

// --- Local Testing Execution ---
async function runTest() {
    console.log("=== Starting AgentPay Local Test ===");
    
    const client = new AgentPay('TESTNET');

    await client.pay(
        'GA2C5RFPE6GCKIG3EQKTCIN5V3N55H3S2RD5AXY3N2QHYY6A7D5Z6QTH',
        '10.5',
        'x402-AI-Data'
    );

    await client.getBalance('GA2C5RFPE6GCKIG3EQKTCIN5V3N55H3S2RD5AXY3N2QHYY6A7D5Z6QTH');

    console.log("=== Test Complete ===");
}

if (require.main === module) {
    runTest();
}

module.exports = AgentPay;