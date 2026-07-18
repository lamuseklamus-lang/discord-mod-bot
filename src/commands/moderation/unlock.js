const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unlock')
        .setDescription('Odblokowuje kanał')
        .addChannelOption(option => option.setName('channel').setDescription('Kanał (domyślnie obecny)').addChannelTypes(ChannelType.GuildText).setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel') || interaction.channel;
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });

        const embed = new EmbedBuilder()
            .setColor('#57F287')
            .setTitle('🔓 Kanał odblokowany')
            .setDescription(`${channel} został odblokowany.`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};