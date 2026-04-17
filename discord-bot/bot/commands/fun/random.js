const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('random')
    .setDescription('Random fun commands')
    .addSubcommand(sub => sub.setName('coinflip').setDescription('Flip a coin'))
    .addSubcommand(sub => sub.setName('dice').setDescription('Roll dice')
      .addIntegerOption(o => o.setName('sides').setDescription('Number of sides (default 6)').setMinValue(2).setMaxValue(100))
      .addIntegerOption(o => o.setName('count').setDescription('Number of dice (default 1)').setMinValue(1).setMaxValue(10)))
    .addSubcommand(sub => sub.setName('number').setDescription('Pick a random number')
      .addIntegerOption(o => o.setName('min').setDescription('Minimum').setRequired(true))
      .addIntegerOption(o => o.setName('max').setDescription('Maximum').setRequired(true)))
    .addSubcommand(sub => sub.setName('choose').setDescription('Choose between options')
      .addStringOption(o => o.setName('options').setDescription('Options separated by | (e.g. pizza|sushi|tacos)').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const embed = new EmbedBuilder().setColor('#5865F2').setFooter({ text: `Used by ${interaction.user.tag}` }).setTimestamp();

    if (sub === 'coinflip') {
      const result = Math.random() < 0.5 ? '🪙 Heads!' : '🪙 Tails!';
      embed.setTitle('Coin Flip').setDescription(result);

    } else if (sub === 'dice') {
      const sides = interaction.options.getInteger('sides') ?? 6;
      const count = interaction.options.getInteger('count') ?? 1;
      const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
      const total = rolls.reduce((a, b) => a + b, 0);
      embed.setTitle(`🎲 Dice Roll (${count}d${sides})`)
        .setDescription(`Rolls: **${rolls.join(', ')}**\nTotal: **${total}**`);

    } else if (sub === 'number') {
      const min = interaction.options.getInteger('min');
      const max = interaction.options.getInteger('max');
      if (min >= max) return interaction.reply({ content: '❌ Min must be less than max.', ephemeral: true });
      const result = Math.floor(Math.random() * (max - min + 1)) + min;
      embed.setTitle('🔢 Random Number').setDescription(`**${result}** (between ${min} and ${max})`);

    } else if (sub === 'choose') {
      const options = interaction.options.getString('options').split('|').map(o => o.trim()).filter(Boolean);
      if (options.length < 2) return interaction.reply({ content: '❌ Provide at least 2 options.', ephemeral: true });
      const chosen = options[Math.floor(Math.random() * options.length)];
      embed.setTitle('🤔 I Choose...').setDescription(`**${chosen}**`).addFields({ name: 'Options', value: options.join(', ') });
    }

    await interaction.reply({ embeds: [embed] });
  }
};
