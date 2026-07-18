const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('massnick')
        .setDescription('Masowo zmienia nicki użytkowników')
        .addStringOption(option => option.setName('pattern').setDescription('Wzorzec: {username}, {id}, {tag}, {count}').setRequired(true))
        .addRoleOption(option => option.setName('role').setDescription('Tylko dla tej roli').setRequired(false))
        .addStringOption(option => option.setName('reason').setDescription('Powód').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames),

    async execute(interaction) {
        await interaction.deferReply();

        const pattern = interaction.options.getString('pattern');
        const role = interaction.options.getRole('role');
        const reason = interaction.options.getString('reason') || 'Mass nickname change';

        const members = role 
            ? interaction.guild.members.cache.filter(m => m.roles.cache.has(role.id))
            : interaction.guild.members.cache;

        let changed = 0;
        let failed = 0;

        for (const [, member] of members) {
            if (!member.manageable) { failed++; continue; }

            try {
                let newNick = pattern
                    .replace(/{username}/g, member.user.username)
                    .replace(/{id}/g, member.id)
                    .replace(/{tag}/g, member.user.tag)
                    .replace(/{count}/g, changed + 1)
                    .replace(/{guild}/g, interaction.guild.name);

                newNick = newNick.slice(0, 32); // Limit 32 znaków

                await member.setNickname(newNick, reason);
                changed++;

                // Rate limit protection
                if (changed % 5 === 0) await new Promise(r => setTimeout(r, 1000));

            } catch (e) { failed++; }
        }

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🏷️ Masowa zmiana nicków')
            .setDescription(`Zmieniono **${changed}** nicków, niepowodzeń: **${failed}**`)
            .addFields(
                { name: 'Wzorzec', value: pattern },
                { name: 'Rola', value: role ? role.name : 'Wszyscy' }
            )
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};