const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const backupManager = require('../../utils/backupManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('backup')
        .setDescription('Zarządza backupami serwera')
        .addSubcommand(sub => sub.setName('create').setDescription('Tworzy backup'))
        .addSubcommand(sub => sub.setName('list').setDescription('Lista backupów'))
        .addSubcommand(sub => sub.setName('info').setDescription('Info o backupie').addStringOption(opt => opt.setName('id').setDescription('ID backupu').setRequired(true)))
        .addSubcommand(sub => sub.setName('restore').setDescription('Przywraca backup').addStringOption(opt => opt.setName('id').setDescription('ID backupu').setRequired(true)))
        .addSubcommand(sub => sub.setName('delete').setDescription('Usuwa backup').addStringOption(opt => opt.setName('id').setDescription('ID backupu').setRequired(true)))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guild = interaction.guild;

        if (sub === 'create') {
            await interaction.deferReply();

            const backupId = await backupManager.createBackup(guild, interaction.user.id);

            const embed = new EmbedBuilder()
                .setColor('#57F287')
                .setTitle('💾 Backup utworzony')
                .setDescription(`ID: \`${backupId}\``)
                .addFields(
                    { name: 'Serwer', value: guild.name, inline: true },
                    { name: 'Ról', value: `${guild.roles.cache.size}`, inline: true },
                    { name: 'Kanałów', value: `${guild.channels.cache.size}`, inline: true },
                    { name: 'Rozmiar', value: backupManager.getBackupSize(backupId), inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        }

        else if (sub === 'list') {
            const backups = backupManager.listBackups();

            const description = backups.length
                ? backups.map((b, i) => `${i + 1}. \`${b.id}\` — ${b.guildName} — <t:${Math.floor(b.createdAt / 1000)}:R>`).join('\n')
                : 'Brak backupów!';

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('💾 Lista Backupów')
                .setDescription(description)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }

        else if (sub === 'info') {
            const id = interaction.options.getString('id');
            const backup = backupManager.getBackup(id);

            if (!backup) return interaction.reply({ content: '❌ Nie znaleziono backupu!', ephemeral: true });

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle(`💾 Backup: ${id}`)
                .addFields(
                    { name: 'Serwer', value: backup.guildName, inline: true },
                    { name: 'Utworzono', value: `<t:${Math.floor(backup.createdAt / 1000)}:R>`, inline: true },
                    { name: 'Ról', value: `${backup.roles.length}`, inline: true },
                    { name: 'Kanałów', value: `${backup.channels.length}`, inline: true },
                    { name: 'Emoji', value: `${backup.emojis.length}`, inline: true },
                    { name: 'Rozmiar', value: backupManager.getBackupSize(id), inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }

        else if (sub === 'restore') {
            const id = interaction.options.getString('id');
            const backup = backupManager.getBackup(id);

            if (!backup) return interaction.reply({ content: '❌ Nie znaleziono backupu!', ephemeral: true });

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder().setCustomId('confirm_restore').setLabel('TAK, przywróć').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('cancel_restore').setLabel('Anuluj').setStyle(ButtonStyle.Secondary)
                );

            const msg = await interaction.reply({
                content: `⚠️ **UWAGA!** Przywrócenie backupu usunie obecne kanały i role!\nBackup: \`${id}\` z serwera **${backup.guildName}**`,
                components: [row],
                fetchReply: true
            });

            const collector = msg.createMessageComponentCollector({ time: 60000 });

            collector.on('collect', async (i) => {
                if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ To nie twoja decyzja!', ephemeral: true });

                if (i.customId === 'confirm_restore') {
                    await i.update({ content: '🔄 Przywracanie backupu...', components: [] });

                    const success = await backupManager.restoreBackup(guild, id, interaction);

                    if (success) {
                        await i.editReply({ content: '✅ Backup przywrócony!' });
                    } else {
                        await i.editReply({ content: '❌ Błąd podczas przywracania!' });
                    }
                } else {
                    await i.update({ content: '❌ Anulowano.', components: [] });
                }
            });
        }

        else if (sub === 'delete') {
            const id = interaction.options.getString('id');

            if (!backupManager.getBackup(id)) {
                return interaction.reply({ content: '❌ Nie znaleziono backupu!', ephemeral: true });
            }

            backupManager.deleteBackup(id);
            await interaction.reply({ content: `✅ Backup \`${id}\` usunięty!`, ephemeral: true });
        }
    }
};