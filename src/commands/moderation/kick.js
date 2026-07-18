const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Wyrzuca użytkownika')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Kogo wyrzucić')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Powód')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'Brak powodu';
        const member = interaction.guild.members.cache.get(target.id);

        if (!member) {
            return interaction.reply({ content: '❌ Nie znaleziono użytkownika!', ephemeral: true });
        }

        if (!member.kickable) {
            return interaction.reply({ content: '❌ Nie mogę wyrzucić tego użytkownika!', ephemeral: true });
        }

        await member.kick(reason);
        await interaction.reply(`👢 **${target.tag}** został wyrzucony! Powód: ${reason}`);
    }
};