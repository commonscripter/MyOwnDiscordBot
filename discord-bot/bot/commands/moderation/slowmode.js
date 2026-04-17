const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, parseDuration } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set channel slowmode')
    .addStringOption(o => o.setName('duration').setDescription('Slowmode duration (e.g. 5s, 1m) or 0 to disable').setRequired(true))
    .addChannelOption(o => o.setName('channel').setDescription('Channel (defaults to current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const durationStr = interaction.options.getString('duration');
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;

    let seconds = 0;
    if (durationStr !== '0') {
      const ms = parseDuration(durationStr);
      if (!ms) return interaction.reply({ embeds: [errorEmbed('Invalid duration.')], ephemeral: true });
      seconds = Math.floor(ms / 1000);
      if (seconds > 21600) return interaction.reply({ embeds: [errorEmbed('Max slowmode is 6 hours (21600s).')], ephemeral: true });
    }

    try {
      await channel.setRateLimitPerUser(seconds);
      if (seconds === 0) {
        await interaction.reply({ embeds: [successEmbed(`Slowmode disabled in ${channel}.`)] });
      } else {
        await interaction.reply({ embeds: [successEmbed(`Slowmode set to **${durationStr}** in ${channel}.`)] });
      }
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed: ${err.message}`)], ephemeral: true });
    }
  }
};
