const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { infoEmbed, errorEmbed, successEmbed } = require('../../utils/helpers');
const Guild = require('../../utils/GuildModel');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View or clear warnings for a user')
    .addSubcommand(sub => sub.setName('list').setDescription('List warnings').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(sub => sub.setName('clear').setDescription('Clear all warnings').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove').setDescription('Remove specific warning').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)).addIntegerOption(o => o.setName('index').setDescription('Warning number').setRequired(true).setMinValue(1)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('user');

    let guildData = await Guild.findOne({ guildId: interaction.guild.id });
    if (!guildData) guildData = new Guild({ guildId: interaction.guild.id });

    const userWarnings = guildData.warnings.filter(w => w.userId === target.id);

    if (sub === 'list') {
      if (!userWarnings.length) return interaction.reply({ embeds: [infoEmbed(`**${target.tag}** has no warnings.`)] });

      const warnList = userWarnings.map((w, i) => {
        const mod = interaction.guild.members.cache.get(w.moderatorId)?.user.tag ?? 'Unknown';
        const date = new Date(w.timestamp).toLocaleDateString();
        return `**#${i + 1}** - ${w.reason}\n↳ By: ${mod} | ${date}`;
      }).join('\n\n');

      await interaction.reply({ embeds: [infoEmbed(warnList, `Warnings for ${target.tag} (${userWarnings.length})`)] });

    } else if (sub === 'clear') {
      guildData.warnings = guildData.warnings.filter(w => w.userId !== target.id);
      await guildData.save();
      await interaction.reply({ embeds: [successEmbed(`Cleared all warnings for **${target.tag}**.`)] });

    } else if (sub === 'remove') {
      const idx = interaction.options.getInteger('index') - 1;
      if (idx >= userWarnings.length || idx < 0) return interaction.reply({ embeds: [errorEmbed('Invalid warning number.')], ephemeral: true });

      const warnToRemove = userWarnings[idx];
      guildData.warnings = guildData.warnings.filter(w => w !== warnToRemove);
      await guildData.save();
      await interaction.reply({ embeds: [successEmbed(`Removed warning #${idx + 1} for **${target.tag}**.`)] });
    }
  }
};
