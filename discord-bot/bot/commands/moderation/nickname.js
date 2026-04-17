const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Change a member\'s nickname')
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('nickname').setDescription('New nickname (leave empty to reset)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const nickname = interaction.options.getString('nickname') ?? null;

    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found.')], ephemeral: true });
    if (!target.manageable) return interaction.reply({ embeds: [errorEmbed('I cannot manage this member.')], ephemeral: true });

    try {
      await target.setNickname(nickname);
      await interaction.reply({
        embeds: [successEmbed(nickname
          ? `Nickname for **${target.user.tag}** set to **${nickname}**.`
          : `Nickname for **${target.user.tag}** has been reset.`
        )]
      });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed: ${err.message}`)], ephemeral: true });
    }
  }
};
