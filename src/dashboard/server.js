const express = require('express');
const path = require('path');

class Dashboard {
    constructor(client) {
        this.client = client;
        this.app = express();
        this.port = process.env.DASHBOARD_PORT || 3000;
        this.setupRoutes();
    }

    setupRoutes() {
        this.app.use(express.static(path.join(__dirname, 'public')));
        this.app.use(express.json());

        // Strona główna
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'public', 'index.html'));
        });

        // API - status bota
        this.app.get('/api/status', (req, res) => {
            res.json({
                online: this.client.user?.presence?.status !== 'offline',
                username: this.client.user?.tag,
                guilds: this.client.guilds.cache.size,
                users: this.client.users.cache.size,
                commands: this.client.commands.size,
                uptime: process.uptime()
            });
        });

        // API - serwery
        this.app.get('/api/guilds', (req, res) => {
            const guilds = this.client.guilds.cache.map(g => ({
                id: g.id,
                name: g.name,
                icon: g.iconURL(),
                members: g.memberCount,
                channels: g.channels.cache.size
            }));
            res.json(guilds);
        });

        // API - komendy
        this.app.get('/api/commands', (req, res) => {
            const commands = Array.from(this.client.commands.values()).map(cmd => ({
                name: cmd.data.name,
                description: cmd.data.description
            }));
            res.json(commands);
        });

        // API - logi
        this.app.get('/api/logs', (req, res) => {
            res.json({ message: 'Logi dostępne w terminalu bota' });
        });
    }

    start() {
        this.app.listen(this.port, () => {
            console.log(`🌐 Dashboard działa na http://localhost:${this.port}`);
        });
    }
}

module.exports = Dashboard;