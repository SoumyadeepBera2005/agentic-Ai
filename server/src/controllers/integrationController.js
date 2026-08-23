const integrationService = require('../services/integrationService');

const listIntegrations = async (req, res, next) => {
  try {
    const integrations = await integrationService.listUserIntegrations(req.user.id);
    res.status(200).json({ success: true, integrations });
  } catch (err) {
    next(err);
  }
};

const getStatus = async (req, res, next) => {
  try {
    const status = await integrationService.getIntegrationStatus(req.user.id);
    res.status(200).json({ success: true, status });
  } catch (err) {
    next(err);
  }
};

const startOAuth = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const redirectUrl = `/api/integrations/oauth/${provider}/callback?code=mock_oauth_code_12345`;
    res.status(200).json({
      success: true,
      provider,
      authUrl: redirectUrl,
      message: `Initiate OAuth connection flow for ${provider}`
    });
  } catch (err) {
    next(err);
  }
};

const handleOAuthCallback = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const { code } = req.query;

    if (!code) {
      return res.redirect('/integrations?error=OAUTH_CANCELLED');
    }

    // Save tokens encrypted at rest
    await integrationService.saveIntegrationCredentials(
      req.user.id,
      provider,
      {
        accessToken: `access_token_${provider}_${Date.now()}`,
        refreshToken: `refresh_token_${provider}_${Date.now()}`,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      },
      ['read', 'write']
    );

    res.redirect('/integrations?success=CONNECTED');
  } catch (err) {
    next(err);
  }
};

const setupManualCredentials = async (req, res, next) => {
  try {
    const { provider, credentials, scopes } = req.body;
    if (!provider || !credentials) {
      return res.status(400).json({ success: false, message: 'Provider and credentials are required' });
    }

    const saved = await integrationService.saveIntegrationCredentials(
      req.user.id,
      provider,
      credentials,
      scopes || []
    );

    res.status(200).json({ success: true, integration: saved });
  } catch (err) {
    next(err);
  }
};

const disconnect = async (req, res, next) => {
  try {
    const { provider } = req.params;
    const result = await integrationService.disconnectIntegration(req.user.id, provider);
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listIntegrations,
  getStatus,
  startOAuth,
  handleOAuthCallback,
  setupManualCredentials,
  disconnect
};
