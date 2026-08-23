/**
 * Base Integration Class
 * Standardized interface for third-party service connections
 */
class BaseIntegration {
  constructor(providerName) {
    this.providerName = providerName;
  }

  async execute(action, params, credentials) {
    throw new Error(`Method execute() must be implemented by ${this.providerName}`);
  }

  async validateCredentials(credentials) {
    if (!credentials) return false;
    return true;
  }
}

module.exports = BaseIntegration;
