const Guild = require('../utils/GuildModel');

function formatMessage(template, user, guild) {
  return template
    .replace(/{user}/g, user.tag)
    .replace(/{username}/g, user.username)
    .replace(/{server}/g, guild.name);
}

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    try {
      const guildData = await Guild.findOne({ guildId: member.guild.id });
      if (!guildData) return;

      const { goodbye } = guildData;
      if (goodbye.enabled && goodbye.channelId) {
        const channel = member.guild.channels.cache.get(goodbye.channelId);
        if (channel) {
          await channel.send(formatMessage(goodbye.message, member.user, member.guild)).catch(() => {});
        }
      }
    } catch (err) {
      console.error('Error in guildMemberRemove:', err.message);
    }
  }
};
