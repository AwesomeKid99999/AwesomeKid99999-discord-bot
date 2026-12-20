require('dotenv').config();
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const loadCommands = require('./loaders/commands');
const registerEvents = require('./loaders/events');

const client = new Client({
	intents: [
		GatewayIntentBits.Guilds,
		GatewayIntentBits.GuildVoiceStates,
		GatewayIntentBits.GuildMembers,
		GatewayIntentBits.GuildMessages,
		GatewayIntentBits.MessageContent,
		GatewayIntentBits.GuildMessageReactions,
		GatewayIntentBits.GuildModeration,
	],
	partials: [Partials.Message],
});

client.commands = new Collection();
for (const command of loadCommands()) {
	client.commands.set(command.data.name, command);
}

registerEvents(client);

client.login(process.env.DISCORD_BOT_TOKEN);