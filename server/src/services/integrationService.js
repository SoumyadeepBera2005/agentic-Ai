const crypto = require('crypto');
const Integration = require('../models/Integration');
const env = require('../config/env');

const ALGORITHM = 'aes-256-cbc';

// Generate 32-byte key buffer from CREDENTIAL_ENCRYPTION_KEY
const getEncryptionKey = () => {
  return crypto.createHash('sha256').update(env.CREDENTIAL_ENCRYPTION_KEY).digest();
};

const encryptTokens = (tokenData) => {
  if (!tokenData) return null;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  let encrypted = cipher.update(JSON.stringify(tokenData), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

const decryptTokens = (encryptedString) => {
  if (!encryptedString) return null;
  try {
    const textParts = encryptedString.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, getEncryptionKey(), iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('[IntegrationService] Failed to decrypt tokens:', err.message);
    return null;
  }
};

const listUserIntegrations = async (userId) => {
  const integrations = await Integration.find({ owner: userId });
  // Exclude encrypted tokens from listing response for security
  return integrations.map(i => ({
    id: i._id,
    provider: i.provider,
    isConnected: i.isConnected,
    scopes: i.scopes,
    expiresAt: i.expiresAt,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt
  }));
};

const getIntegrationStatus = async (userId) => {
  const providers = ['gmail', 'slack', 'google-sheets', 'discord', 'openrouter', 'gemini'];
  const userIntegrations = await Integration.find({ owner: userId });
  const map = new Map(userIntegrations.map(i => [i.provider, i]));

  return providers.map(provider => {
    const found = map.get(provider);
    return {
      provider,
      isConnected: found ? found.isConnected : false,
      expiresAt: found ? found.expiresAt : null,
      scopes: found ? found.scopes : []
    };
  });
};

const saveIntegrationCredentials = async (userId, provider, rawTokens, scopes = []) => {
  const encrypted = encryptTokens(rawTokens);
  const integration = await Integration.findOneAndUpdate(
    { owner: userId, provider },
    {
      owner: userId,
      provider,
      isConnected: true,
      scopes,
      encryptedTokens: encrypted,
      expiresAt: rawTokens.expiresAt ? new Date(rawTokens.expiresAt) : null
    },
    { upsert: true, new: true }
  );
  return {
    id: integration._id,
    provider: integration.provider,
    isConnected: integration.isConnected
  };
};

const getDecryptedIntegration = async (userId, provider) => {
  const integration = await Integration.findOne({ owner: userId, provider });
  if (!integration || !integration.isConnected || !integration.encryptedTokens) {
    return null;
  }
  const tokens = decryptTokens(integration.encryptedTokens);
  return {
    integrationId: integration._id,
    provider: integration.provider,
    tokens
  };
};

const disconnectIntegration = async (userId, provider) => {
  await Integration.findOneAndUpdate(
    { owner: userId, provider },
    { isConnected: false, encryptedTokens: null }
  );
  return { success: true, provider, isConnected: false };
};

module.exports = {
  encryptTokens,
  decryptTokens,
  listUserIntegrations,
  getIntegrationStatus,
  saveIntegrationCredentials,
  getDecryptedIntegration,
  disconnectIntegration
};
