/**
 * Mock Simulation for Payment Gateways (Telebirr & CBE Birr)
 * Simulates external API calls to Ethiopian payment providers.
 */
exports.processPayment = async (amount, method, phoneNumber) => {
  return new Promise((resolve) => {
    console.log(`\n--- PAYMENT MOCK STARTED ---`);
    console.log(`Processing ${amount} Birr via ${method} for ${phoneNumber}...`);
    
    // Simulate network delay
    setTimeout(() => {
      const isSuccess = Math.random() > 0.1; // 90% success rate
      
      if (isSuccess) {
        const transactionId = `${method.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        console.log(`[SUCCESS] Payment approved. TxID: ${transactionId}`);
        console.log(`--- PAYMENT MOCK END ---\n`);
        resolve({
          success: true,
          transactionId,
          message: 'Payment processed successfully',
        });
      } else {
        console.log(`[ERROR] Payment declined (Insufficient Funds / Timeout).`);
        console.log(`--- PAYMENT MOCK END ---\n`);
        resolve({
          success: false,
          transactionId: null,
          message: 'Payment failed',
        });
      }
    }, 1500);
  });
};
