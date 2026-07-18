const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const TicketManager = require('../../utils/ticketManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-panel')
        .setDescription('Wysyła panel ticketów')
        .addChannelOption(option => option.setName('channel').setDescription('Kanał').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        const manager = new TicketManager(interaction.client);

        await manager.createPanel(channel);
        await interaction.reply({ content: '✅ Panel ticketów wysłany!', ephemeral: true });
    }
};