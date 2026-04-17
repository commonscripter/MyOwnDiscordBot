const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove timeout from a member')
    .addUserOption(o => o.setName('user').setDescription('User to unmute').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found.')], ephemeral: true });
    if (!target.isCommunicationDisabled()) return interaction.reply({ embeds: [errorEmbed('This user is not muted.')], ephemeral: true });

    try {
      await target.timeout(null, `${interaction.user.tag}: ${reason}`);
      await interaction.reply({ embeds: [successEmbed(`**${target.user.tag}** has been unmuted.`)] });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed to unmute: ${err.message}`)], ephemeral: true });
    }
  }
};
