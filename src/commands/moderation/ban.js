const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Banuje użytkownika')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('Kogo zbanować')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('Powód')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') || 'Brak powodu';
        const member = interaction.guild.members.cache.get(target.id);

        if (!member) {
            return interaction.reply({ content: '❌ Nie znaleziono użytkownika!', ephemeral: true });
        }

        if (!member.bannable) {
            return interaction.reply({ content: '❌ Nie mogę zbanować tego użytkownika!', ephemeral: true });
        }

        await member.ban({ reason });
        await interaction.reply(`🔨 **${target.tag}** został zbanowany! Powód: ${reason}`);
    }
};