const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('purge')
        .setDescription('Usuwa wiadomości')
        .addIntegerOption(option => option.setName('amount').setDescription('Ile wiadomości (1-100)').setMinValue(1).setMaxValue(100).setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');
        await interaction.channel.bulkDelete(amount, true);

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🗑️ Wiadomości usunięte')
            .setDescription(`Usunięto **${amount}** wiadomości.`)
            .setTimestamp();

        const msg = await interaction.reply({ embeds: [embed], fetchReply: true });
        setTimeout(() => msg.delete(), 5000);
    }
};