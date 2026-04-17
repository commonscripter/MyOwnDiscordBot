const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { errorEmbed } = require('../../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Send a custom embed message')
    .addStringOption(o => o.setName('title').setDescription('Embed title'))
    .addStringOption(o => o.setName('description').setDescription('Embed description').setRequired(true))
    .addStringOption(o => o.setName('color').setDescription('Hex color (e.g. #FF0000)'))
    .addStringOption(o => o.setName('footer').setDescription('Footer text'))
    .addStringOption(o => o.setName('image').setDescription('Image URL'))
    .addStringOption(o => o.setName('thumbnail').setDescription('Thumbnail URL'))
    .addChannelOption(o => o.setName('channel').setDescription('Channel to send to (defaults to current)'))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const description = interaction.options.getString('description');
    const colorStr = interaction.options.getString('color') ?? '#5865F2';
    const footer = interaction.options.getString('footer');
    const image = interaction.options.getString('image');
    const thumbnail = interaction.options.getString('thumbnail');
    const channel = interaction.options.getChannel('channel') ?? interaction.channel;

    const hexRegex = /^#?([A-Fa-f0-9]{6})$/;
    if (!hexRegex.test(colorStr)) {
      return interaction.reply({ embeds: [errorEmbed('Invalid hex color. Use format like `#FF0000`.')], ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setDescription(description)
      .setColor(colorStr);

    if (title) embed.setTitle(title);
    if (footer) embed.setFooter({ text: footer });
    if (image) embed.setImage(image);
    if (thumbnail) embed.setThumbnail(thumbnail);

    try {
      await channel.send({ embeds: [embed] });
      await interaction.reply({ content: `✅ Embed sent to ${channel}!`, ephemeral: true });
    } catch (err) {
      await interaction.reply({ embeds: [errorEmbed(`Failed to send: ${err.message}`)], ephemeral: true });
    }
  }
};
