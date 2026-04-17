const { EmbedBuilder } = require('discord.js');
const Guild = require('../utils/GuildModel');

function formatMessage(template, member, guild) {
  return template
    .replace(/{user}/g, member.toString())
    .replace(/{username}/g, member.user.username)
    .replace(/{server}/g, guild.name)
    .replace(/{count}/g, guild.memberCount);
}

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    if (!member.guild) return;

    try {
      const guildData = await Guild.findOne({ guildId: member.guild.id });
      if (!guildData) return;

      // Auto-role
      if (guildData.autoRole.enabled && guildData.autoRole.roleId) {
        const role = member.guild.roles.cache.get(guildData.autoRole.roleId);
        if (role) await member.roles.add(role).catch(() => {});
      }

      // Welcome message
      const { welcome } = guildData;
      if (welcome.enabled && welcome.channelId) {
        const channel = member.guild.channels.cache.get(welcome.channelId);
        if (!channel) return;

        if (welcome.embedEnabled) {
          const embed = new EmbedBuilder()
            .setTitle(welcome.embedTitle || 'Welcome!')
            .setDescription(formatMessage(welcome.message, member, member.guild))
            .setColor(welcome.embedColor || '#5865F2')
            .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
            .setTimestamp();
          if (welcome.embedImage) embed.setImage(welcome.embedImage);
          await channel.send({ embeds: [embed] }).catch(() => {});
        } else {
          await channel.send(formatMessage(welcome.message, member, member.guild)).catch(() => {});
        }
      }

      // DM welcome
      if (welcome.dmEnabled && welcome.dmMessage) {
        await member.send(formatMessage(welcome.dmMessage, member, member.guild)).catch(() => {});
      }
    } catch (err) {
      console.error('Error in guildMemberAdd:', err.message);
    }
  }
};
