const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');

class TicketManager {
    constructor(client) {
        this.client = client;
        this.tickets = new Map(); // ticketChannelId -> { creator, category, closed }
    }

    async createPanel(channel) {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🎫 Support Ticket System')
            .setDescription('Kliknij przycisk poniżej, aby utworzyć ticket.\nNasz zespół odpowie jak najszybciej!')
            .addFields(
                { name: '⚠️ Zgłoszenie użytkownika', value: 'Naruszenie regulaminu, toksyczne zachowanie', inline: true },
                { name: '❓ Pytanie/Ogólne', value: 'Pytania, prośby, sugestie', inline: true },
                { name: '💰 Zakupy', value: 'Problemy z płatnościami, zwroty', inline: true }
            )
            .setFooter({ text: 'Kliknij przycisk, aby rozpocząć' });

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('ticket_report')
                    .setLabel('Zgłoszenie')
                    .setEmoji('⚠️')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId('ticket_general')
                    .setLabel('Pytanie')
                    .setEmoji('❓')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId('ticket_purchase')
                    .setLabel('Zakupy')
                    .setEmoji('💰')
                    .setStyle(ButtonStyle.Success)
            );

        await channel.send({ embeds: [embed], components: [row] });
    }

    async createTicket(interaction, type) {
        const guild = interaction.guild;
        const user = interaction.user;

        // Sprawdź czy użytkownik już ma otwarty ticket
        for (const [channelId, data] of this.tickets) {
            if (data.creator === user.id && !data.closed) {
                return interaction.reply({ content: '❌ Masz już otwarty ticket!', ephemeral: true });
            }
        }

        const categoryName = {
            'ticket_report': 'Zgłoszenia',
            'ticket_general': 'Pytania',
            'ticket_purchase': 'Zakupy'
        }[type] || 'Ticket';

        // Utwórz kanał
        const channel = await guild.channels.create({
            name: `ticket-${user.username}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: user.id,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                },
                {
                    id: this.client.user.id,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
                }
            ]
        });

        this.tickets.set(channel.id, { creator: user.id, type: categoryName, closed: false });

        // Wiadomość powitalna w ticket
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle(`🎫 Ticket: ${categoryName}`)
            .setDescription(`Cześć ${user}! Nasz zespół wkrótce się z Tobą skontaktuje.\nOpisz swój problem jak najdokładniej.`)
            .addFields(
                { name: 'Użytkownik', value: `${user.tag}`, inline: true },
                { name: 'Typ', value: categoryName, inline: true },
                { name: 'Utworzono', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true }
            );

        const closeRow = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('ticket_close')
                    .setLabel('Zamknij ticket')
                    .setEmoji('🔒')
                    .setStyle(ButtonStyle.Danger)
            );

        await channel.send({ content: `${user}`, embeds: [embed], components: [closeRow] });

        await interaction.reply({ content: `✅ Ticket utworzony! ${channel}`, ephemeral: true });
    }

    async closeTicket(interaction) {
        const channel = interaction.channel;
        const ticketData = this.tickets.get(channel.id);

        if (!ticketData) {
            return interaction.reply({ content: '❌ To nie jest ticket!', ephemeral: true });
        }

        if (ticketData.closed) {
            return interaction.reply({ content: '❌ Ticket jest już zamknięty!', ephemeral: true });
        }

        ticketData.closed = true;

        // Transkrypcja (prosta)
        const messages = await channel.messages.fetch({ limit: 100 });
        const transcript = messages.reverse().map(m => `[${m.createdAt.toLocaleString()}] ${m.author.tag}: ${m.content}`).join('\n');

        // Zapisz do pliku (opcjonalnie)
        const fs = require('fs');
        const path = `./logs/ticket-${channel.id}.txt`;
        fs.writeFileSync(path, transcript);

        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🔒 Ticket zamknięty')
            .setDescription(`Ticket zamknięty przez ${interaction.user.tag}`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });

        // Usuń kanał po 10 sekundach
        setTimeout(() => channel.delete().catch(() => {}), 10000);
    }
}

module.exports = TicketManager;