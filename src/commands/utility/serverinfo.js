const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Informacje o serwerze'),

    async execute(interaction) {
        const { guild } = interaction;

        const embed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`📊 ${guild.name}`)
            .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
            .addFields(
                { name: 'ID', value: guild.id, inline: true },
                { name: 'Właściciel', value: `<@${guild.ownerId}>`, inline: true },
                { name: 'Utworzony', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'Członków', value: `${guild.memberCount}`, inline: true },
                { name: 'Kanały', value: `${guild.channels.cache.size}`, inline: true },
                { name: 'Ról', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'Boosty', value: `${guild.premiumSubscriptionCount || 0} (Tier ${guild.premiumTier})`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};