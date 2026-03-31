/**
 * Mock Simulation for SMS Fallback Notifications
 * Used when push notifications fail, or offline support is needed.
 */
exports.sendSMS = async (phoneNumber, message) => {
  return new Promise((resolve) => {
    console.log(`\n=== 📱 SMS FALLBACK SYSTEM TRIGGERED ===`);
    console.log(`To: ${phoneNumber}`);
    console.log(`Message Length: ${message.length} chars`);
    console.log(`Content: "${message}"`);
    console.log(`Status: Sent via Mock Gateway (Simulating offline delivery)`);
    console.log(`==========================================\n`);
    
    // Immediate mock resolution
    resolve({
      success: true,
      deliveredAt: new Date().toISOString(),
      providerResponse: 'OK_MOCK_API'
    });
  });
};
