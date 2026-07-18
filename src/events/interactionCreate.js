const TicketManager = require('../utils/ticketManager');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        // Slash commands
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) {
                console.log(`❌ Nie znaleziono komendy: ${interaction.commandName}`);
                return;
            }

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(`❌ Błąd w komendzie ${interaction.commandName}:`, error);
                await interaction.reply({ content: '❌ Wystąpił błąd!', ephemeral: true }).catch(() => {});
            }
        }

        // Buttons
        if (interaction.isButton()) {
            const manager = new TicketManager(client);

            if (interaction.customId.startsWith('ticket_')) {
                if (interaction.customId === 'ticket_close') {
                    await manager.closeTicket(interaction);
                } else {
                    await manager.createTicket(interaction, interaction.customId);
                }
            }
        }
    }
};