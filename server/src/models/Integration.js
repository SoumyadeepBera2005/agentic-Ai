const mongoose = require('mongoose');

const IntegrationSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider: {
    type: String,
    enum: ['gmail', 'slack', 'google-sheets', 'discord', 'openrouter', 'gemini'],
    required: true
  },
  isConnected: {
    type: Boolean,
    default: false
  },
  scopes: [{
    type: String
  }],
  encryptedTokens: {
    type: String, // Encrypted payload containing accessToken, refreshToken, apiKey, etc.
    default: null
  },
  expiresAt: {
    type: Date
  }
}, { timestamps: true });

// Ensure owner + provider uniqueness
IntegrationSchema.index({ owner: 1, provider: 1 }, { unique: true });

module.exports = mongoose.model('Integration', IntegrationSchema);
