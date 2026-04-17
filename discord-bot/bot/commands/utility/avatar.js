const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Get a user\'s avatar')
    .addUserOption(o => o.setName('user').setDescription('User')),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const member = interaction.guild.members.cache.get(user.id);

    const globalAvatar = user.displayAvatarURL({ size: 1024, extension: 'png' });
    const serverAvatar = member?.displayAvatarURL({ size: 1024, extension: 'png' });

    const embed = new EmbedBuilder()
      .setTitle(`${user.tag}'s Avatar`)
      .setImage(serverAvatar ?? globalAvatar)
      .setColor('#5865F2')
      .setFooter({ text: serverAvatar && serverAvatar !== globalAvatar ? 'Showing server avatar' : 'Showing global avatar' });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('PNG').setStyle(ButtonStyle.Link).setURL(globalAvatar),
      new ButtonBuilder().setLabel('Open in Browser').setStyle(ButtonStyle.Link).setURL(user.displayAvatarURL({ size: 4096 })),
    );

    if (serverAvatar && serverAvatar !== globalAvatar) {
      row.addComponents(new ButtonBuilder().setLabel('Global Avatar').setStyle(ButtonStyle.Link).setURL(globalAvatar));
    }

    await interaction.reply({ embeds: [embed], components: [row] });
  }
};
