const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('nickname')
        .setDescription('Zmienia nickname użytkownika')
        .addUserOption(option => option.setName('user').setDescription('Kogo').setRequired(true))
        .addStringOption(option => option.setName('nick').setDescription('Nowy nick (puste = reset)').setRequired(false))
        .addStringOption(option => option.setName('reason').setDescription('Powód').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const nick = interaction.options.getString('nick');
        const reason = interaction.options.getString('reason') || 'Brak powodu';
        const member = interaction.guild.members.cache.get(target.id);

        if (!member) return interaction.reply({ content: '❌ Nie znaleziono użytkownika!', ephemeral: true });
        if (!member.manageable) return interaction.reply({ content: '❌ Nie mogę zmienić nicku tego użytkownika!', ephemeral: true });

        const oldNick = member.nickname || member.user.username;
        await member.setNickname(nick || null, `${interaction.user.tag}: ${reason}`);

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🏷️ Nickname zmieniony')
            .addFields(
                { name: 'Użytkownik', value: `${target.tag}`, inline: true },
                { name: 'Stary nick', value: oldNick, inline: true },
                { name: 'Nowy nick', value: nick || member.user.username, inline: true },
                { name: 'Moderator', value: interaction.user.tag, inline: true },
                { name: 'Powód', value: reason, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};