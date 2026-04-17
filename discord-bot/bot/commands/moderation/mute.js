const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, warnEmbed, canModerate, parseDuration, formatDuration } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout (mute) a member')
    .addUserOption(o => o.setName('user').setDescription('User to mute').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 10m, 1h, 7d) — max 28d').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for mute'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const durationStr = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found.')], ephemeral: true });

    const err = canModerate(interaction, target);
    if (err) return interaction.reply({ embeds: [errorEmbed(err)], ephemeral: true });

    const ms = parseDuration(durationStr);
    if (!ms) return interaction.reply({ embeds: [errorEmbed('Invalid duration. Use format like `10m`, `1h`, `7d`.')], ephemeral: true });

    const maxMs = 28 * 24 * 60 * 60 * 1000;
    if (ms > maxMs) return interaction.reply({ embeds: [errorEmbed('Max timeout duration is 28 days.')], ephemeral: true });

    try {
      await target.timeout(ms, `${interaction.user.tag}: ${reason}`);
      await interaction.reply({ embeds: [successEmbed(`**${target.user.tag}** has been muted for **${formatDuration(ms)}**.\n**Reason:** ${reason}`)] });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed to mute: ${err.message}`)], ephemeral: true });
    }
  }
};
