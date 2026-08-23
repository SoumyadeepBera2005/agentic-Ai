const BaseIntegration = require('./baseIntegration');

class SlackIntegration extends BaseIntegration {
  constructor() {
    super('slack');
  }

  async execute(action, params, credentials) {
    if (!credentials || !credentials.tokens) {
      const err = new Error('Slack integration is not connected');
      err.code = 'INTEGRATION_NOT_CONNECTED';
      throw err;
    }

    if (action === 'post_message') {
      const { channel, message } = params;
      return {
        ts: `${Date.now() / 1000}`,
        channel: channel || '#general',
        text: message || 'Notification',
        status: 'posted',
        timestamp: new Date().toISOString()
      };
    }

    throw new Error(`Unsupported Slack action: ${action}`);
  }
}

module.exports = new SlackIntegration();
