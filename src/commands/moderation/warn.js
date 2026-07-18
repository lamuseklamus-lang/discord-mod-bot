const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const warnings = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Ostrzega użytkownika')
        .addUserOption(option => option.setName('user').setDescription('Kogo ostrzec').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('Powód').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason');

        if (!warnings.has(target.id)) warnings.set(target.id, []);
        const userWarnings = warnings.get(target.id);
        userWarnings.push({ reason, moderator: interaction.user.id, time: Date.now() });

        const embed = new EmbedBuilder()
            .setColor('#FEE75C')
            .setTitle('⚠️ Ostrzeżenie')
            .addFields(
                { name: 'Użytkownik', value: `${target.tag}`, inline: true },
                { name: 'Powód', value: reason, inline: true },
                { name: 'Liczba ostrzeżeń', value: `${userWarnings.length}`, inline: true }
            )
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        // Auto-action: 3 warny = timeout 1h, 5 warnów = kick
        const member = interaction.guild.members.cache.get(target.id);
        if (userWarnings.length >= 5 && member?.kickable) {
            await member.kick('Automatyczne wyrzucenie: 5 ostrzeżeń');
            await interaction.followUp(`🚨 **${target.tag}** został automatycznie wyrzucony za 5 ostrzeżeń!`);
        } else if (userWarnings.length >= 3 && member?.moderatable) {
            await member.timeout(3600000, 'Automatyczne wyciszenie: 3 ostrzeżenia');
            await interaction.followUp(`🔇 **${target.tag}** został automatycznie wyciszony na 1h za 3 ostrzeżenia!`);
        }
    }
};

module.exports.warnings = warnings;