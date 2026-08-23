const BaseIntegration = require('./baseIntegration');

class GmailIntegration extends BaseIntegration {
  constructor() {
    super('gmail');
  }

  async execute(action, params, credentials) {
    if (!credentials || !credentials.tokens) {
      const err = new Error('Gmail integration is not connected');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    if (action === 'send_email') {
      const { to, subject, body } = params;
      // Simulated/actual Gmail API dispatcher
      return {
        messageId: `gmail_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        status: 'sent',
        to: to || 'user@example.com',
        subject: subject || 'No Subject',
        timestamp: new Date().toISOString()
      };
    } else if (action === 'read_emails') {
      return {
        emails: [
          { id: 'msg_1', subject: 'Invoice #1092', from: 'billing@vendor.com', snippet: 'Attached invoice for services' }
        ]
      };
    }

    throw new Error(`Unsupported Gmail action: ${action}`);
  }
}

module.exports = new GmailIntegration();
