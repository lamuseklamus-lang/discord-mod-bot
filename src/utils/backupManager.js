const { EmbedBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const fs = require('fs');
const path = require('path');

class BackupManager {
    constructor() {
        this.backupsPath = path.join(__dirname, '..', '..', 'backups');
        if (!fs.existsSync(this.backupsPath)) fs.mkdirSync(this.backupsPath, { recursive: true });
    }

    async createBackup(guild, authorId) {
        const backupId = `backup_${Date.now()}`;
        const backupData = {
            id: backupId,
            guildName: guild.name,
            guildId: guild.id,
            createdAt: Date.now(),
            createdBy: authorId,
            icon: guild.iconURL(),
            banner: guild.bannerURL(),
            verificationLevel: guild.verificationLevel,
            explicitContentFilter: guild.explicitContentFilter,
            defaultMessageNotifications: guild.defaultMessageNotifications,
            afkChannelId: guild.afkChannelId,
            afkTimeout: guild.afkTimeout,
            systemChannelId: guild.systemChannelId,
            roles: [],
            channels: [],
            emojis: [],
            stickers: []
        };

        // Zapisz role
        const roles = guild.roles.cache
            .filter(r => !r.managed && r.name !== '@everyone')
            .sort((a, b) => b.position - a.position);

        for (const [, role] of roles) {
            backupData.roles.push({
                name: role.name,
                color: role.hexColor,
                hoist: role.hoist,
                mentionable: role.mentionable,
                permissions: role.permissions.bitfield.toString(),
                position: role.position
            });
        }

        // Zapisz kanały
        const channels = guild.channels.cache.sort((a, b) => a.position - b.position);

        for (const [, channel] of channels) {
            const channelData = {
                name: channel.name,
                type: channel.type,
                position: channel.position,
                parentId: channel.parentId,
                topic: channel.topic || null,
                nsfw: channel.nsfw || false,
                rateLimitPerUser: channel.rateLimitPerUser || 0,
                bitrate: channel.bitrate || null,
                userLimit: channel.userLimit || null,
                permissions: []
            };

            // Zapisz uprawnienia kanału
            for (const [, perm] of channel.permissionOverwrites.cache) {
                channelData.permissions.push({
                    id: perm.id,
                    type: perm.type,
                    allow: perm.allow.bitfield.toString(),
                    deny: perm.deny.bitfield.toString()
                });
            }

            backupData.channels.push(channelData);
        }

        // Zapisz emoji
        for (const [, emoji] of guild.emojis.cache) {
            backupData.emojis.push({
                name: emoji.name,
                animated: emoji.animated,
                url: emoji.url
            });
        }

        // Zapisz do pliku
        const filePath = path.join(this.backupsPath, `${backupId}.json`);
        fs.writeFileSync(filePath, JSON.stringify(backupData, null, 2));

        return backupId;
    }

    listBackups() {
        const files = fs.readdirSync(this.backupsPath).filter(f => f.endsWith('.json'));
        return files.map(f => {
            const data = JSON.parse(fs.readFileSync(path.join(this.backupsPath, f), 'utf8'));
            return {
                id: data.id,
                guildName: data.guildName,
                createdAt: data.createdAt,
                createdBy: data.createdBy
            };
        }).sort((a, b) => b.createdAt - a.createdAt);
    }

    getBackup(backupId) {
        const filePath = path.join(this.backupsPath, `${backupId}.json`);
        if (!fs.existsSync(filePath)) return null;
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }

    async restoreBackup(guild, backupId, interaction) {
        const backup = this.getBackup(backupId);
        if (!backup) return false;

        // Przywróć role
        for (const roleData of backup.roles) {
            try {
                await guild.roles.create({
                    name: roleData.name,
                    color: roleData.color,
                    hoist: roleData.hoist,
                    mentionable: roleData.mentionable,
                    permissions: BigInt(roleData.permissions),
                    reason: 'Backup restore'
                });
            } catch (e) {
                console.log(`Nie udało się przywrócić roli ${roleData.name}:`, e.message);
            }
        }

        // Przywróć kanały
        const categoryMap = new Map();

        // Najpierw kategorie
        for (const channelData of backup.channels.filter(c => c.type === ChannelType.GuildCategory)) {
            try {
                const category = await guild.channels.create({
                    name: channelData.name,
                    type: ChannelType.GuildCategory,
                    position: channelData.position,
                    permissionOverwrites: channelData.permissions.map(p => ({
                        id: p.id,
                        type: p.type,
                        allow: BigInt(p.allow),
                        deny: BigInt(p.deny)
                    }))
                });
                categoryMap.set(channelData.name, category.id);
            } catch (e) {
                console.log(`Nie udało się przywrócić kategorii ${channelData.name}:`, e.message);
            }
        }

        // Potem reszta kanałów
        for (const channelData of backup.channels.filter(c => c.type !== ChannelType.GuildCategory)) {
            try {
                const parentId = channelData.parentId ? categoryMap.get(backup.channels.find(c => c.id === channelData.parentId)?.name) : null;

                await guild.channels.create({
                    name: channelData.name,
                    type: channelData.type,
                    position: channelData.position,
                    parent: parentId,
                    topic: channelData.topic,
                    nsfw: channelData.nsfw,
                    rateLimitPerUser: channelData.rateLimitPerUser,
                    bitrate: channelData.bitrate,
                    userLimit: channelData.userLimit,
                    permissionOverwrites: channelData.permissions.map(p => ({
                        id: p.id,
                        type: p.type,
                        allow: BigInt(p.allow),
                        deny: BigInt(p.deny)
                    }))
                });
            } catch (e) {
                console.log(`Nie udało się przywrócić kanału ${channelData.name}:`, e.message);
            }
        }

        return true;
    }

    deleteBackup(backupId) {
        const filePath = path.join(this.backupsPath, `${backupId}.json`);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
        return false;
    }

    formatSize(bytes) {
        const sizes = ['B', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 B';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    getBackupSize(backupId) {
        const filePath = path.join(this.backupsPath, `${backupId}.json`);
        if (!fs.existsSync(filePath)) return '0 B';
        return this.formatSize(fs.statSync(filePath).size);
    }
}

module.exports = new BackupManager();