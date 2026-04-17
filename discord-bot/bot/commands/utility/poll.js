const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const EMOJI_NUMS = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Create a poll')
    .addStringOption(o => o.setName('question').setDescription('Poll question').setRequired(true))
    .addStringOption(o => o.setName('options').setDescription('Options separated by | (e.g. Yes|No|Maybe). Leave empty for Yes/No poll.'))
    .addIntegerOption(o => o.setName('duration').setDescription('Poll duration in minutes (optional)')),

  async execute(interaction) {
    const question = interaction.options.getString('question');
    const optionsStr = interaction.options.getString('options');
    const duration = interaction.options.getInteger('duration');

    let options = optionsStr ? optionsStr.split('|').map(o => o.trim()).filter(Boolean) : ['✅ Yes', '❌ No'];

    if (options.length > 10) return interaction.reply({ content: '❌ Maximum 10 options allowed.', ephemeral: true });

    const optionText = options.map((opt, i) => `${EMOJI_NUMS[i]} ${opt}`).join('\n');

    const embed = new EmbedBuilder()
      .setTitle('📊 ' + question)
      .setDescription(optionText)
      .setColor('#5865F2')
      .setFooter({ text: `Poll by ${interaction.user.tag}${duration ? ` • Ends in ${duration}m` : ''}` })
      .setTimestamp();

    const msg = await interaction.reply({ embeds: [embed], fetchReply: true });

    for (let i = 0; i < options.length; i++) {
      await msg.react(EMOJI_NUMS[i]);
    }

    if (duration) {
      setTimeout(async () => {
        const updated = await msg.fetch();
        const results = options.map((opt, i) => {
          const reaction = updated.reactions.cache.get(EMOJI_NUMS[i]);
          const count = (reaction?.count ?? 1) - 1;
          return `${EMOJI_NUMS[i]} **${opt}** — ${count} vote(s)`;
        });

        const resultEmbed = new EmbedBuilder()
          .setTitle('📊 Poll Results: ' + question)
          .setDescription(results.join('\n'))
          .setColor('#57F287')
          .setFooter({ text: 'Poll ended' })
          .setTimestamp();

        await msg.reply({ embeds: [resultEmbed] });
      }, duration * 60 * 1000);
    }
  }
};
