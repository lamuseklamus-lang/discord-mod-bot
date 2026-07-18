module.exports = {
    name: 'guildMemberAdd',
    async execute(member, client) {
        console.log(`👋 ${member.user.tag} dołączył do ${member.guild.name}`);
    }
};