const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [
    { name: 'ping', description: 'Sprawdź czy bot działa' },
    { name: 'userinfo', description: 'Informacje o użytkowniku', options: [{ name: 'user', description: 'Kogo sprawdzić', type: 6, required: false }] },
    { name: 'serverinfo', description: 'Informacje o serwerze' },
    { name: 'ban', description: 'Banuje użytkownika', options: [{ name: 'user', description: 'Kogo zbanować', type: 6, required: true }, { name: 'reason', description: 'Powód', type: 3, required: false }], default_member_permissions: '4' },
    { name: 'kick', description: 'Wyrzuca użytkownika', options: [{ name: 'user', description: 'Kogo wyrzucić', type: 6, required: true }, { name: 'reason', description: 'Powód', type: 3, required: false }], default_member_permissions: '2' },
    { name: 'mute', description: 'Wycisza użytkownika', options: [{ name: 'user', description: 'Kogo wyciszyć', type: 6, required: true }, { name: 'time', description: 'Czas (np. 1h, 30m)', type: 3, required: true }, { name: 'reason', description: 'Powód', type: 3, required: false }], default_member_permissions: '1024' },
    { name: 'warn', description: 'Ostrzega użytkownika', options: [{ name: 'user', description: 'Kogo ostrzec', type: 6, required: true }, { name: 'reason', description: 'Powód', type: 3, required: true }], default_member_permissions: '1024' },
    { name: 'purge', description: 'Usuwa wiadomości', options: [{ name: 'amount', description: 'Ile (1-100)', type: 4, required: true }], default_member_permissions: '8192' },
    { name: 'lock', description: 'Blokuje kanał', options: [{ name: 'channel', description: 'Kanał', type: 7, required: false }], default_member_permissions: '16' },
    { name: 'unlock', description: 'Odblokowuje kanał', options: [{ name: 'channel', description: 'Kanał', type: 7, required: false }], default_member_permissions: '16' },
    { name: 'slowmode', description: 'Ustawia tryb wolny', options: [{ name: 'time', description: 'Czas (np. 5s, 1m, off)', type: 3, required: true }], default_member_permissions: '16' },
    { name: 'ticket-panel', description: 'Wysyła panel ticketów', options: [{ name: 'channel', description: 'Kanał', type: 7, required: false }], default_member_permissions: '8' },
    { name: 'nickname', description: 'Zmienia nickname użytkownika', options: [
        { name: 'user', description: 'Kogo', type: 6, required: true },
        { name: 'nick', description: 'Nowy nick (puste = reset)', type: 3, required: false },
        { name: 'reason', description: 'Powód', type: 3, required: false }
    ], default_member_permissions: '134217728' },
    { name: 'massnick', description: 'Masowo zmienia nicki', options: [
        { name: 'pattern', description: 'Wzorzec: {username}, {id}, {tag}, {count}', type: 3, required: true },
        { name: 'role', description: 'Tylko dla tej roli', type: 8, required: false },
        { name: 'reason', description: 'Powód', type: 3, required: false }
    ], default_member_permissions: '134217728' },
    { name: 'invites', description: 'Zarządza zaproszeniami', options: [
        { name: 'info', description: 'Info o zaproszeniu', type: 1, options: [{ name: 'code', description: 'Kod', type: 3, required: true }] },
        { name: 'leaderboard', description: 'Top zapraszających', type: 1 },
        { name: 'user', description: 'Statystyki użytkownika', type: 1, options: [{ name: 'user', description: 'Kogo', type: 6, required: false }] },
        { name: 'create', description: 'Tworzy zaproszenie', type: 1, options: [
            { name: 'channel', description: 'Kanał', type: 7, required: false },
            { name: 'max_uses', description: 'Max użycia', type: 4, required: false },
            { name: 'max_age', description: 'Wygasa (sekundy)', type: 4, required: false }
        ] },
        { name: 'delete', description: 'Usuwa zaproszenie', type: 1, options: [{ name: 'code', description: 'Kod', type: 3, required: true }] },
        { name: 'clear', description: 'Czyści wszystkie', type: 1 }
    ], default_member_permissions: '32' },
    { name: 'backup', description: 'Zarządza backupami serwera', options: [
        { name: 'create', description: 'Tworzy backup', type: 1 },
        { name: 'list', description: 'Lista backupów', type: 1 },
        { name: 'info', description: 'Info o backupie', type: 1, options: [{ name: 'id', description: 'ID', type: 3, required: true }] },
        { name: 'restore', description: 'Przywraca backup', type: 1, options: [{ name: 'id', description: 'ID', type: 3, required: true }] },
        { name: 'delete', description: 'Usuwa backup', type: 1, options: [{ name: 'id', description: 'ID', type: 3, required: true }] }
    ], default_member_permissions: '8' }
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log('🔄 Rejestrowanie komend...');
        await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
        console.log('✅ Komendy zarejestrowane!');
    } catch (error) {
        console.error('❌ Błąd:', error);
    }
})();