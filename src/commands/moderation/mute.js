const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Wycisza użytkownika (timeout)')
        .addUserOption(option => option.setName('user').setDescription('Kogo wyciszyć').setRequired(true))
        .addStringOption(option => option.setName('time').setDescription('Czas (np. 1h, 30m, 1d)').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Powód').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const timeString = interaction.options.getString('time');
        const reason = interaction.options.getString('reason') || 'Brak powodu';
        const member = interaction.guild.members.cache.get(target.id);

        if (!member) return interaction.reply({ content: '❌ Nie znaleziono użytkownika!', ephemeral: true });
        if (!member.moderatable) return interaction.reply({ content: '❌ Nie mogę wyciszyć tego użytkownika!', ephemeral: true });

        const duration = ms(timeString);
        if (!duration || duration < 1000 || duration > 2419200000) {
            return interaction.reply({ content: '❌ Nieprawidłowy czas! Użyj: 1h, 30m, 1d, 7d (max 28 dni)', ephemeral: true });
        }

        await member.timeout(duration, `${interaction.user.tag}: ${reason}`);

        const embed = new EmbedBuilder()
            .setColor('#FEE75C')
            .setTitle('🔇 Użytkownik wyciszony')
            .addFields(
                { name: 'Użytkownik', value: `${target.tag}`, inline: true },
                { name: 'Czas', value: timeString, inline: true },
                { name: 'Powód', value: reason, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};