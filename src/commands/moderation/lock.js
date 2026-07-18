const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('lock')
        .setDescription('Blokuje kanał')
        .addChannelOption(option => option.setName('channel').setDescription('Kanał (domyślnie obecny)').addChannelTypes(ChannelType.GuildText).setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });

        const embed = new EmbedBuilder()
            .setColor('#ED4245')
            .setTitle('🔒 Kanał zablokowany')
            .setDescription(`${channel} został zablokowany.`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};