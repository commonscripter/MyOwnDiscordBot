const { SlashCommandBuilder, PermissionFlagsBits, PermissionsBitField } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Lock or unlock a channel')
    .addSubcommand(sub => sub.setName('channel').setDescription('Lock a channel').addChannelOption(o => o.setName('channel').setDescription('Channel to lock')).addStringOption(o => o.setName('reason').setDescription('Reason')))
    .addSubcommand(sub => sub.setName('unlock').setDescription('Unlock a channel').addChannelOption(o => o.setName('channel').setDescription('Channel to unlock')))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    try {
      if (sub === 'channel') {
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
          SendMessages: false,
          AddReactions: false,
        });
        await interaction.reply({ embeds: [successEmbed(`🔒 ${channel} has been locked.\n**Reason:** ${reason}`)] });
      } else {
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
          SendMessages: null,
          AddReactions: null,
        });
        await interaction.reply({ embeds: [successEmbed(`🔓 ${channel} has been unlocked.`)] });
      }
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed: ${err.message}`)], ephemeral: true });
    }
  }
};
