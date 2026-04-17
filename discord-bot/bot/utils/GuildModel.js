const mongoose = require('mongoose');

const guildSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  
  // Welcome system
  welcome: {
    enabled: { type: Boolean, default: false },
    channelId: { type: String, default: null },
    message: { type: String, default: 'Welcome {user} to {server}! You are member #{count}.' },
    embedEnabled: { type: Boolean, default: false },
    embedColor: { type: String, default: '#5865F2' },
    embedTitle: { type: String, default: 'Welcome!' },
    embedImage: { type: String, default: null },
    dmEnabled: { type: Boolean, default: false },
    dmMessage: { type: String, default: 'Welcome to {server}!' },
  },

  // Goodbye system
  goodbye: {
    enabled: { type: Boolean, default: false },
    channelId: { type: String, default: null },
    message: { type: String, default: '{user} has left the server.' },
  },

  // Moderation
  moderation: {
    logChannelId: { type: String, default: null },
    muteRoleId: { type: String, default: null },
    automod: { type: Boolean, default: false },
    antiSpam: { type: Boolean, default: false },
    antiInvite: { type: Boolean, default: false },
  },

  // Auto-role
  autoRole: {
    enabled: { type: Boolean, default: false },
    roleId: { type: String, default: null },
  },

  // Prefix (for legacy prefix commands)
  prefix: { type: String, default: '!' },

  // Warnings
  warnings: [{
    userId: String,
    reason: String,
    moderatorId: String,
    timestamp: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Guild', guildSchema);
