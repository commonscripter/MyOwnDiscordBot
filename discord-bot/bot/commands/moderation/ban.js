const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, canModerate } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for ban').setRequired(false))
    .addIntegerOption(o => o.setName('delete_days').setDescription('Days of messages to delete (0-7)').setMinValue(0).setMaxValue(7))
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const deleteDays = interaction.options.getInteger('delete_days') ?? 0;

    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found in this server.')], ephemeral: true });

    const err = canModerate(interaction, target);
    if (err) return interaction.reply({ embeds: [errorEmbed(err)], ephemeral: true });

    if (!target.bannable) return interaction.reply({ embeds: [errorEmbed('I cannot ban this user.')], ephemeral: true });

    try {
      await target.send({ embeds: [errorEmbed(`You have been **banned** from **${interaction.guild.name}**.\n**Reason:** ${reason}`, 'Banned')] }).catch(() => {});
      await target.ban({ reason: `${interaction.user.tag}: ${reason}`, deleteMessageSeconds: deleteDays * 86400 });
      await interaction.reply({ embeds: [successEmbed(`**${target.user.tag}** has been banned.\n**Reason:** ${reason}`)] });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed to ban: ${err.message}`)], ephemeral: true });
    }
  }
};
