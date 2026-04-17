const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete multiple messages at once')
    .addIntegerOption(o => o.setName('amount').setDescription('Number of messages to delete (1-100)').setRequired(true).setMinValue(1).setMaxValue(100))
    .addUserOption(o => o.setName('user').setDescription('Only delete messages from this user'))
    .addStringOption(o => o.setName('filter').setDescription('Filter by content keyword'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const amount = interaction.options.getInteger('amount');
    const filterUser = interaction.options.getUser('user');
    const filterKeyword = interaction.options.getString('filter');

    let messages = await interaction.channel.messages.fetch({ limit: 100 });

    // Filter out messages older than 14 days (Discord API limitation)
    const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
    messages = messages.filter(m => m.createdTimestamp > twoWeeksAgo);

    if (filterUser) messages = messages.filter(m => m.author.id === filterUser.id);
    if (filterKeyword) messages = messages.filter(m => m.content.toLowerCase().includes(filterKeyword.toLowerCase()));

    messages = messages.first(amount);

    if (!messages.length) {
      return interaction.editReply({ embeds: [errorEmbed('No messages found to delete (messages older than 14 days cannot be bulk deleted).')] });
    }

    try {
      const deleted = await interaction.channel.bulkDelete(messages, true);
      await interaction.editReply({ embeds: [successEmbed(`Deleted **${deleted.size}** message(s).`)] });
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed(`Failed to delete messages: ${err.message}`)] });
    }
  }
};
