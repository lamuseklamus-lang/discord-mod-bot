const { Collection } = require('discord.js');

class InviteTracker {
    constructor(client) {
        this.client = client;
        this.invites = new Collection(); // guildId -> Collection(code, invite)
        this.joins = new Map(); // guildId -> Map(userId, { inviter, code })
    }

    async initGuild(guild) {
        const invites = await guild.invites.fetch().catch(() => new Collection());
        this.invites.set(guild.id, new Collection(invites.map(i => [i.code, i])));
        console.log(`📨 Załadowano ${invites.size} zaproszeń dla ${guild.name}`);
    }

    async handleMemberAdd(member) {
        const guild = member.guild;
        const newInvites = await guild.invites.fetch().catch(() => new Collection());
        const oldInvites = this.invites.get(guild.id) || new Collection();

        // Znajdź które zaproszenie się zmieniło
        const usedInvite = newInvites.find((newInv, code) => {
            const oldInv = oldInvites.get(code);
            return oldInv && newInv.uses > oldInv.uses;
        });

        if (usedInvite) {
            this.joins.set(member.id, {
                inviter: usedInvite.inviter?.id,
                code: usedInvite.code,
                guildId: guild.id
            });
        }

        this.invites.set(guild.id, new Collection(newInvites.map(i => [i.code, i])));
        return usedInvite;
    }

    getUserStats(guildId, userId) {
        const guildInvites = this.invites.get(guildId);
        if (!guildInvites) return { regular: 0, leaves: 0, fake: 0, bonus: 0, total: 0, valid: 0 };

        const userInvites = guildInvites.filter(inv => inv.inviter?.id === userId);
        let regular = 0, leaves = 0, fake = 0;

        for (const [, inv] of userInvites) {
            regular += inv.uses || 0;
        }

        // Policz leaves (osoby które wyszły)
        for (const [, joinData] of this.joins) {
            if (joinData.inviter === userId && joinData.guildId === guildId) {
                // Sprawdź czy użytkownik jest na serwerze
                const guild = this.client.guilds.cache.get(guildId);
                if (guild && !guild.members.cache.has(joinData.userId)) {
                    leaves++;
                }
            }
        }

        const total = regular;
        const valid = total - leaves;

        return { regular, leaves, fake, bonus: 0, total, valid };
    }

    getLeaderboard(guildId, limit = 10) {
        const guild = this.client.guilds.cache.get(guildId);
        if (!guild) return [];

        const stats = [];
        for (const [, member] of guild.members.cache) {
            const userStats = this.getUserStats(guildId, member.id);
            if (userStats.total > 0) {
                stats.push({ userId: member.id, ...userStats });
            }
        }

        return stats.sort((a, b) => b.valid - a.valid).slice(0, limit);
    }
}

module.exports = InviteTracker;