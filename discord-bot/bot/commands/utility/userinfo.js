const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get info about a user')
    .addUserOption(o => o.setName('user').setDescription('User to lookup')),

  async execute(interaction) {
    const target = interaction.options.getMember('user') ?? interaction.member;
    const user = target.user;

    const badges = {
      ActiveDeveloper: '👨‍💻',
      BugHunterLevel1: '🐛',
      BugHunterLevel2: '🐛🐛',
      CertifiedModerator: '🛡️',
      HypeSquadOnlineHouse1: '🏠',
      HypeSquadOnlineHouse2: '🏠',
      HypeSquadOnlineHouse3: '🏠',
      Hypesquad: '🏅',
      Partner: '🤝',
      PremiumEarlySupporter: '⭐',
      Staff: '👷',
      VerifiedBot: '✅',
      VerifiedDeveloper: '💎',
    };

    const userFlags = user.flags?.toArray() ?? [];
    const badgeList = userFlags.map(f => badges[f] ?? f).join(' ') || 'None';

    const roles = target.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => r.toString())
      .slice(0, 10);

    const embed = new EmbedBuilder()
      .setTitle(`${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setColor(target.displayHexColor || '#5865F2')
      .addFields(
        { name: '🆔 User ID', value: user.id, inline: true },
        { name: '🤖 Bot', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: '🏅 Badges', value: badgeList, inline: true },
        { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '📥 Joined Server', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:R>`, inline: true },
        { name: '🎨 Display Color', value: target.displayHexColor, inline: true },
        { name: `📋 Roles (${roles.length})`, value: roles.join(', ') || 'None' },
      )
      .setFooter({ text: `Requested by ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
