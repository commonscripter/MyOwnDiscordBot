const { EmbedBuilder } = require('discord.js');

/**
 * Create a standard response embed
 */
function createEmbed(options = {}) {
  const embed = new EmbedBuilder();
  if (options.title) embed.setTitle(options.title);
  if (options.description) embed.setDescription(options.description);
  if (options.color) embed.setColor(options.color);
  if (options.fields) embed.addFields(options.fields);
  if (options.thumbnail) embed.setThumbnail(options.thumbnail);
  if (options.footer) embed.setFooter(options.footer);
  embed.setTimestamp();
  return embed;
}

function successEmbed(description, title = 'Success') {
  return createEmbed({ title: `✅ ${title}`, description, color: 0x57F287 });
}

function errorEmbed(description, title = 'Error') {
  return createEmbed({ title: `❌ ${title}`, description, color: 0xED4245 });
}

function warnEmbed(description, title = 'Warning') {
  return createEmbed({ title: `⚠️ ${title}`, description, color: 0xFEE75C });
}

function infoEmbed(description, title = 'Info') {
  return createEmbed({ title: `ℹ️ ${title}`, description, color: 0x5865F2 });
}

/**
 * Parse duration string like "1d", "2h", "30m" into milliseconds
 */
function parseDuration(str) {
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 };
  const match = str.match(/^(\d+)([smhdw])$/);
  if (!match) return null;
  return parseInt(match[1]) * units[match[2]];
}

/**
 * Format ms duration into readable string
 */
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const parts = [];
  if (d) parts.push(`${d}d`);
  if (h) parts.push(`${h}h`);
  if (m) parts.push(`${m}m`);
  if (s) parts.push(`${s}s`);
  return parts.join(' ') || '0s';
}

/**
 * Check if the bot can perform an action on a target member
 */
function canModerate(interaction, target) {
  if (target.id === interaction.user.id) return 'You cannot moderate yourself.';
  if (target.id === interaction.guild.ownerId) return 'You cannot moderate the server owner.';
  if (target.roles.highest.position >= interaction.member.roles.highest.position) {
    return 'You cannot moderate someone with equal or higher roles.';
  }
  if (target.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
    return 'I cannot moderate someone with a higher role than me.';
  }
  return null;
}

module.exports = { createEmbed, successEmbed, errorEmbed, warnEmbed, infoEmbed, parseDuration, formatDuration, canModerate };
