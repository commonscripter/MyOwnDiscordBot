const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed, warnEmbed, canModerate } = require('../../utils/helpers');
const Guild = require('../../utils/GuildModel');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for warning').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason');

    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found.')], ephemeral: true });

    const err = canModerate(interaction, target);
    if (err) return interaction.reply({ embeds: [errorEmbed(err)], ephemeral: true });

    try {
      let guildData = await Guild.findOne({ guildId: interaction.guild.id });
      if (!guildData) guildData = new Guild({ guildId: interaction.guild.id });

      guildData.warnings.push({
        userId: target.id,
        reason,
        moderatorId: interaction.user.id,
      });
      await guildData.save();

      const userWarnings = guildData.warnings.filter(w => w.userId === target.id);

      await target.send({ embeds: [warnEmbed(`You have been warned in **${interaction.guild.name}**.\n**Reason:** ${reason}\n**Total warnings:** ${userWarnings.length}`, 'Warning')] }).catch(() => {});

      await interaction.reply({ embeds: [successEmbed(`**${target.user.tag}** has been warned.\n**Reason:** ${reason}\n**Total warnings:** ${userWarnings.length}`)] });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed to warn: ${err.message}`)], ephemeral: true });
    }
  }
};
