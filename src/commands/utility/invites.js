const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('invites')
        .setDescription('Zarządza zaproszeniami')
        .addSubcommand(sub => sub.setName('info').setDescription('Info o zaproszeniu').addStringOption(opt => opt.setName('code').setDescription('Kod').setRequired(true)))
        .addSubcommand(sub => sub.setName('leaderboard').setDescription('Top zapraszających'))
        .addSubcommand(sub => sub.setName('user').setDescription('Statystyki użytkownika').addUserOption(opt => opt.setName('user').setDescription('Kogo').setRequired(false)))
        .addSubcommand(sub => sub.setName('create').setDescription('Tworzy zaproszenie').addChannelOption(opt => opt.setName('channel').setDescription('Kanał').setRequired(false)).addIntegerOption(opt => opt.setName('max_uses').setDescription('Max użycia').setRequired(false)).addIntegerOption(opt => opt.setName('max_age').setDescription('Wygasa po (sekundy)').setRequired(false)))
        .addSubcommand(sub => sub.setName('delete').setDescription('Usuwa zaproszenie').addStringOption(opt => opt.setName('code').setDescription('Kod').setRequired(true)))
        .addSubcommand(sub => sub.setName('clear').setDescription('Czyści wszystkie zaproszenia'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guild = interaction.guild;

        if (sub === 'info') {
            const code = interaction.options.getString('code');
            const invite = await guild.invites.fetch().then(invites => invites.find(i => i.code === code)).catch(() => null);

            if (!invite) return interaction.reply({ content: '❌ Nie znaleziono zaproszenia!', ephemeral: true });

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle(`📨 Zaproszenie: ${code}`)
                .addFields(
                    { name: 'Użycia', value: `${invite.uses}`, inline: true },
                    { name: 'Max użycia', value: `${invite.maxUses || '∞'}`, inline: true },
                    { name: 'Twórca', value: `${invite.inviter?.tag || 'Nieznany'}`, inline: true },
                    { name: 'Kanał', value: `${invite.channel}`, inline: true }
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }

        else if (sub === 'leaderboard') {
            const invites = await guild.invites.fetch().catch(() => new Map());
            const stats = new Map();

            for (const [, inv] of invites) {
                if (!inv.inviter) continue;
                const id = inv.inviter.id;
                if (!stats.has(id)) stats.set(id, 0);
                stats.set(id, stats.get(id) + inv.uses);
            }

            const sorted = Array.from(stats.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);

            const description = sorted.length
                ? sorted.map(([id, count], i) => `${i + 1}. <@${id}> — **${count}** zaproszeń`).join('\n')
                : 'Brak danych!';

            const embed = new EmbedBuilder()
                .setColor('#57F287')
                .setTitle('🏆 Top Zapraszających')
                .setDescription(description)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }

        else if (sub === 'user') {
            const target = interaction.options.getUser('user') || interaction.user;
            const invites = await guild.invites.fetch().catch(() => new Map());

            let total = 0;
            for (const [, inv] of invites) {
                if (inv.inviter?.id === target.id) total += inv.uses;
            }

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle(`📊 Statystyki: ${target.tag}`)
                .setDescription(`Łącznie zaproszeń: **${total}**`)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }

        else if (sub === 'create') {
            const channel = interaction.options.getChannel('channel') || interaction.channel;
            const maxUses = interaction.options.getInteger('max_uses') || 0;
            const maxAge = interaction.options.getInteger('max_age') || 86400;

            const invite = await channel.createInvite({ maxUses, maxAge, unique: true });

            const embed = new EmbedBuilder()
                .setColor('#57F287')
                .setTitle('✅ Zaproszenie utworzone')
                .addFields(
                    { name: 'Link', value: `https://discord.gg/${invite.code}` },
                    { name: 'Kod', value: invite.code, inline: true },
                    { name: 'Max użycia', value: `${maxUses || '∞'}`, inline: true },
                    { name: 'Wygasa', value: `<t:${Math.floor(Date.now() / 1000 + maxAge)}:R>`, inline: true }
                );

            await interaction.reply({ embeds: [embed], ephemeral: true });
        }

        else if (sub === 'delete') {
            const code = interaction.options.getString('code');

            const invite = await guild.invites.fetch().then(invites => invites.find(i => i.code === code)).catch(() => null);
            if (!invite) return interaction.reply({ content: '❌ Nie znaleziono!', ephemeral: true });

            await invite.delete();

            await interaction.reply({ content: `✅ Zaproszenie \`${code}\` usunięte!`, ephemeral: true });
        }

        else if (sub === 'clear') {
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder().setCustomId('confirm_clear_invites').setLabel('TAK, usuń wszystkie').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('cancel_clear_invites').setLabel('Anuluj').setStyle(ButtonStyle.Secondary)
                );

            const msg = await interaction.reply({ content: '⚠️ Czy na pewno chcesz usunąć WSZYSTKIE zaproszenia?', components: [row], fetchReply: true });

            const collector = msg.createMessageComponentCollector({ time: 30000 });

            collector.on('collect', async (i) => {
                if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ To nie twoja decyzja!', ephemeral: true });

                if (i.customId === 'confirm_clear_invites') {
                    const invites = await guild.invites.fetch().catch(() => new Map());
                    let deleted = 0;
                    for (const [, inv] of invites) {
                        await inv.delete().catch(() => {});
                        deleted++;
                    }
                    await i.update({ content: `✅ Usunięto ${deleted} zaproszeń!`, components: [] });
                } else {
                    await i.update({ content: '❌ Anulowano.', components: [] });
                }
            });
        }
    }
};