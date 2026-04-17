const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Add or remove roles from members')
    .addSubcommand(sub => sub.setName('add').setDescription('Add role to member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role to add').setRequired(true)))
    .addSubcommand(sub => sub.setName('remove').setDescription('Remove role from member')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role to remove').setRequired(true)))
    .addSubcommand(sub => sub.setName('info').setDescription('Get info about a role')
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const role = interaction.options.getRole('role');

    if (sub === 'info') {
      const { infoEmbed } = require('../../utils/helpers');
      return interaction.reply({ embeds: [infoEmbed(
        `**Name:** ${role.name}\n**ID:** ${role.id}\n**Color:** ${role.hexColor}\n**Members:** ${role.members.size}\n**Position:** ${role.position}\n**Mentionable:** ${role.mentionable}\n**Hoisted:** ${role.hoist}`,
        `Role Info: ${role.name}`
      )] });
    }

    const target = interaction.options.getMember('user');
    if (!target) return interaction.reply({ embeds: [errorEmbed('User not found.')], ephemeral: true });

    if (role.position >= interaction.guild.members.me.roles.highest.position) {
      return interaction.reply({ embeds: [errorEmbed('I cannot manage a role higher than my own.')], ephemeral: true });
    }
    if (role.position >= interaction.member.roles.highest.position) {
      return interaction.reply({ embeds: [errorEmbed('You cannot manage a role equal to or higher than yours.')], ephemeral: true });
    }

    try {
      if (sub === 'add') {
        await target.roles.add(role);
        await interaction.reply({ embeds: [successEmbed(`Added ${role} to **${target.user.tag}**.`)] });
      } else {
        await target.roles.remove(role);
        await interaction.reply({ embeds: [successEmbed(`Removed ${role} from **${target.user.tag}**.`)] });
      }
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed: ${err.message}`)], ephemeral: true });
    }
  }
};
