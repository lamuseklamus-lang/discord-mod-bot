const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildInvites
    ],
    partials: [Partials.Channel, Partials.Message, Partials.Reaction]
});

client.commands = new Collection();

// === ŁADOWANIE KOMEND Z FOLDERÓW ===
const commandsPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(commandsPath);

for (const folder of commandFolders) {
    const folderPath = path.join(commandsPath, folder);
    const commandFiles = fs.readdirSync(folderPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(folderPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            console.log(`✅ Załadowano: ${command.data.name}`);
        } else {
            console.log(`⚠️ Pominięto: ${file}`);
        }
    }
}

// === ŁADOWANIE EVENTÓW Z FOLDERÓW ===
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event = require(filePath);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
    console.log(`📡 Załadowano event: ${event.name}`);
}

// === DASHBOARD ===
const Dashboard = require('./dashboard/server');

client.once('clientReady', () => {
    console.log(`✅ Bot ${client.user.tag} jest online!`);
    console.log(`📊 Obsługuje ${client.guilds.cache.size} serwerów`);
    console.log(`📋 Załadowano ${client.commands.size} komend`);

    // Uruchom dashboard
    const dashboard = new Dashboard(client);
    dashboard.start();
});

// === LOGOWANIE ===
client.login(process.env.TOKEN);