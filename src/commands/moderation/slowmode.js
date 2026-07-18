const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('slowmode')
        .setDescription('Ustawia tryb wolny')
        .addStringOption(option => option.setName('time').setDescription('Czas (np. 5s, 1m, 1h, off)').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const timeString = interaction.options.getString('time');

        if (timeString.toLowerCase() === 'off' || timeString === '0') {
            await interaction.channel.setRateLimitPerUser(0);
            return interaction.reply('✅ Tryb wolny wyłączony.');
        }

        const duration = ms(timeString);
        if (!duration || duration < 1000 || duration > 21600000) {
            return interaction.reply({ content: '❌ Nieprawidłowy czas! Użyj: 5s, 10s, 1m, 5m, 1h, off', ephemeral: true });
        }

        const seconds = Math.floor(duration / 1000);
        await interaction.channel.setRateLimitPerUser(seconds);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle('🐌 Tryb wolny')
            .setDescription(`Cooldown ustawiony na **${timeString}**`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};