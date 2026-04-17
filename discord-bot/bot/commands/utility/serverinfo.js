const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Get info about this server'),

  async execute(interaction) {
    const guild = interaction.guild;
    await guild.fetch();

    const channels = guild.channels.cache;
    const textCount = channels.filter(c => c.type === 0).size;
    const voiceCount = channels.filter(c => c.type === 2).size;
    const categoryCount = channels.filter(c => c.type === 4).size;

    const verificationLevels = ['None', 'Low', 'Medium', 'High', 'Very High'];
    const boostTiers = { 0: 'No Tier', 1: 'Tier 1', 2: 'Tier 2', 3: 'Tier 3' };

    const embed = new EmbedBuilder()
      .setTitle(guild.name)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .setColor('#5865F2')
      .addFields(
        { name: '🆔 Server ID', value: guild.id, inline: true },
        { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '👥 Members', value: `${guild.memberCount}`, inline: true },
        { name: '🤖 Bots', value: `${guild.members.cache.filter(m => m.user.bot).size}`, inline: true },
        { name: '📋 Roles', value: `${guild.roles.cache.size}`, inline: true },
        { name: '💬 Text Channels', value: `${textCount}`, inline: true },
        { name: '🔊 Voice Channels', value: `${voiceCount}`, inline: true },
        { name: '📁 Categories', value: `${categoryCount}`, inline: true },
        { name: '🔒 Verification', value: verificationLevels[guild.verificationLevel], inline: true },
        { name: '🚀 Boost Tier', value: boostTiers[guild.premiumTier], inline: true },
        { name: '💎 Boosts', value: `${guild.premiumSubscriptionCount}`, inline: true },
      )
      .setImage(guild.bannerURL({ size: 1024 }) ?? null)
      .setFooter({ text: `Requested by ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
