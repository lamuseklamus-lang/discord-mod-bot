const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Informacje o użytkowniku')
        .addUserOption(option => option.setName('user').setDescription('Kogo sprawdzić').setRequired(false)),

    async execute(interaction) {
        const target = interaction.options.getUser('user') || interaction.user;
        const member = interaction.guild.members.cache.get(target.id);

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`👤 ${target.tag}`)
            .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: 'ID', value: target.id, inline: true },
                { name: 'Bot', value: target.bot ? 'Tak' : 'Nie', inline: true },
                { name: 'Konto utworzone', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true }
            );

        if (member) {
            embed.addFields(
                { name: 'Dołączył', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: 'Najwyższa rola', value: `${member.roles.highest}`, inline: true },
                { name: 'Liczba ról', value: `${member.roles.cache.size - 1}`, inline: true }
            );
        }

        await interaction.reply({ embeds: [embed] });
    }
};