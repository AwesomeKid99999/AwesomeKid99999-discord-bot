const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../../helpers/permissions');
const { CommandToggle } = require('../../models');
const loadCommands = require('../../loaders/commands');
const { getCommandEntries, groupCommandsByCategory } = require('../../helpers/commandCatalog');
const splitMessageIntoChunks = require('../../helpers/splitMessageIntoChunks');

const excludedCommands = [
	'toggle',
	'toggle_memes',
	'commands',
	'help',
	'info',
	'repository',
	'setup',
	'website',
	'avatar',
	'ping',
	'time',
	'placeholders',
];

function getAllCommands() {
	return getCommandEntries(loadCommands(), excludedCommands);
}

function getCommandGroupNames(allCommands) {
	const groups = new Set();
	for (const command of allCommands) {
		const [base, ...subcommands] = String(command.name).split(' ');
		if (subcommands.length) groups.add(base);
	}
	return Array.from(groups).sort();
}

function getSubcommandGroupNames(allCommands) {
	const groups = new Set();
	for (const command of allCommands) {
		const parts = String(command.name).split(' ');
		if (parts.length >= 3) groups.add(`${parts[0]} ${parts[1]}`);
	}
	return Array.from(groups).sort();
}

module.exports = {
	data: new SlashCommandBuilder()
		.setName('toggle')
		.setDMPermission(false)
		.setDescription('Toggle commands or features on/off for this server. (STAFF ONLY)')
		.addSubcommand(subcommand =>
			subcommand
				.setName('command')
				.setDescription('Toggle a specific command. (STAFF ONLY)')
				.addStringOption(option =>
					option
						.setName('command')
						.setDescription('The command to toggle')
						.setRequired(true)
						.setAutocomplete(true))
				.addBooleanOption(option =>
					option
						.setName('enabled')
						.setDescription('Whether the command should be enabled')
						.setRequired(false)))
		.addSubcommand(subcommand =>
			subcommand
				.setName('module')
				.setDescription('Toggle an entire module on/off. (STAFF ONLY)')
				.addStringOption(option =>
					option
						.setName('module')
						.setDescription('The module to toggle')
						.setRequired(true)
						.addChoices(
							{ name: 'Application', value: 'application' },
							{ name: 'Leveling', value: 'leveling' },
							{ name: 'Moderation', value: 'moderation' }
						))
				.addBooleanOption(option =>
					option
						.setName('enabled')
						.setDescription('Whether the module should be enabled')
						.setRequired(false)))
		.addSubcommand(subcommand =>
			subcommand
				.setName('command-group')
				.setDescription('Toggle ALL subcommands of a command. (STAFF ONLY)')
				.addStringOption(option =>
					option
						.setName('command')
						.setDescription('The top-level command (e.g. embed)')
						.setRequired(true)
						.setAutocomplete(true))
				.addBooleanOption(option =>
					option
						.setName('enabled')
						.setDescription('Whether the command group should be enabled')
						.setRequired(false)))
		.addSubcommand(subcommand =>
			subcommand
				.setName('subcommand-group')
				.setDescription('Toggle ALL subcommands inside a subcommand group. (STAFF ONLY)')
				.addStringOption(option =>
					option
						.setName('group')
						.setDescription('The subcommand group (e.g. admin role)')
						.setRequired(true)
						.setAutocomplete(true))
				.addBooleanOption(option =>
					option
						.setName('enabled')
						.setDescription('Whether the subcommand group should be enabled')
						.setRequired(false)))
		.addSubcommand(subcommand =>
			subcommand
				.setName('list')
				.setDescription('Show all commands and their toggle status. (STAFF ONLY)'))
		.addSubcommand(subcommand =>
			subcommand
				.setName('enable-all')
				.setDescription('Enable all commands. (STAFF ONLY)'))
		.addSubcommand(subcommand =>
			subcommand
				.setName('disable-all')
				.setDescription('Disable all commands. (STAFF ONLY)')),
	category: 'utility',
	async autocomplete(interaction) {
		const focused = interaction.options.getFocused(true);
		const focusedValue = focused?.value ?? '';
		const sub = interaction.options.getSubcommand();
		const commands = getAllCommands();

		let choices = [];
		if (sub === 'command' && focused?.name === 'command') {
			choices = commands.map(c => c.name);
		} else if (sub === 'command-group' && focused?.name === 'command') {
			choices = getCommandGroupNames(commands);
		} else if (sub === 'subcommand-group' && focused?.name === 'group') {
			choices = getSubcommandGroupNames(commands);
		} else {
			choices = commands.map(c => c.name);
		}

		const filtered = choices
			.filter(name => name.toLowerCase().startsWith(String(focusedValue).toLowerCase()))
			.slice(0, 25);

		await interaction.respond(filtered.map(name => ({ name, value: name })));
	},
	async execute(interaction) {
		const subcommand = interaction.options.getSubcommand();
		const serverId = interaction.guild.id;
		const allCommands = getAllCommands();

		if (subcommand === 'command') {
			const commandNameInput = interaction.options.getString('command');
			const commandName = commandNameInput ? commandNameInput.toLowerCase() : '';
			const command = allCommands.find(cmd => cmd.name.toLowerCase() === commandName);

			if (!command) {
				return await interaction.reply({ content: '❌ Command not found!', ephemeral: true });
			}

			if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
				return await interaction.reply({ content: 'Sorry, you need the Manage Server permission to use this command.', ephemeral: true });
			}

			const desiredState = interaction.options.getBoolean('enabled');

			let toggle = await CommandToggle.findOne({ where: { serverId, commandName } });
			if (!toggle) {
				toggle = await CommandToggle.create({
					serverId,
					commandName: command.name.toLowerCase(),
					enabled: desiredState !== null ? desiredState : false
				});
			} else {
				toggle.enabled = desiredState !== null ? desiredState : false;
				await toggle.save();
			}

			const status = toggle.enabled ? 'enabled' : 'disabled';
			await interaction.reply({ content: `\`${command.name}\` is now **${status}**` });
			return;
		}

		if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
			return await interaction.reply({ content: 'Sorry, you need the Manage Server permission to use this command.', ephemeral: true });
		}

		if (subcommand === 'module') {
			const moduleName = interaction.options.getString('module').toLowerCase();
			const validModules = ['application', 'leveling', 'moderation'];
			if (!validModules.includes(moduleName)) {
				return await interaction.reply({ content: '❌ Invalid module!', ephemeral: true });
			}

			await interaction.deferReply({ ephemeral: true });

			const moduleCommands = allCommands.filter(cmd => cmd.category === moduleName);
			if (moduleCommands.length === 0) {
				return await interaction.editReply({ content: `❌ No commands found in the **${moduleName}** module!` });
			}

			const desiredState = interaction.options.getBoolean('enabled');
			const newState = desiredState !== null ? desiredState : false;
			for (const cmd of moduleCommands) {
				await CommandToggle.upsert({
					serverId,
					commandName: cmd.name.toLowerCase(),
					enabled: newState
				});
			}

			const status = newState ? 'enabled' : 'disabled';
			const commandList = moduleCommands.map(c => `\`${c.name}\``).join(', ');
			const message = `**${moduleName}** module is now **${status}**\n${commandList}`;
			const chunks = splitMessageIntoChunks(message, 2000);
			await interaction.editReply({ content: chunks[0] || 'No commands found.' });
			for (let i = 1; i < chunks.length; i++) {
				await interaction.followUp({ content: chunks[i], ephemeral: true });
			}
			return;
		}

		if (subcommand === 'command-group') {
			const base = interaction.options.getString('command');
			const baseLower = String(base).toLowerCase();
			const desiredState = interaction.options.getBoolean('enabled');
			const newState = desiredState !== null ? desiredState : false;

			await interaction.deferReply({ ephemeral: true });

			const children = allCommands.filter(c => String(c.name).toLowerCase().startsWith(`${baseLower} `));
			if (children.length === 0) {
				return await interaction.editReply({ content: `❌ No subcommands found under \`${base}\`.` });
			}

			for (const child of children) {
				await CommandToggle.upsert({
					serverId,
					commandName: String(child.name).toLowerCase(),
					enabled: newState
				});
			}

			const status = newState ? 'enabled' : 'disabled';
			const commandList = children.map(c => `\`${c.name}\``).join(', ');
			const message = `\`${base}\` subcommands are now **${status}**.\n${commandList}`;
			const chunks = splitMessageIntoChunks(message, 2000);
			await interaction.editReply({ content: chunks[0] || 'Done.' });
			for (let i = 1; i < chunks.length; i++) {
				await interaction.followUp({ content: chunks[i], ephemeral: true });
			}
			return;
		}

		if (subcommand === 'subcommand-group') {
			const group = interaction.options.getString('group');
			const groupLower = String(group).toLowerCase();
			const desiredState = interaction.options.getBoolean('enabled');
			const newState = desiredState !== null ? desiredState : false;

			await interaction.deferReply({ ephemeral: true });

			const children = allCommands.filter(c => String(c.name).toLowerCase().startsWith(`${groupLower} `));
			if (children.length === 0) {
				return await interaction.editReply({ content: `❌ No subcommands found under \`${group}\`.` });
			}

			for (const child of children) {
				await CommandToggle.upsert({
					serverId,
					commandName: String(child.name).toLowerCase(),
					enabled: newState
				});
			}

			const status = newState ? 'enabled' : 'disabled';
			const commandList = children.map(c => `\`${c.name}\``).join(', ');
			const message = `\`${group}\` subcommands are now **${status}**.\n${commandList}`;
			const chunks = splitMessageIntoChunks(message, 2000);
			await interaction.editReply({ content: chunks[0] || 'Done.' });
			for (let i = 1; i < chunks.length; i++) {
				await interaction.followUp({ content: chunks[i], ephemeral: true });
			}
			return;
		}

		if (subcommand === 'list') {
			await interaction.deferReply({ ephemeral: true });

			const toggles = await CommandToggle.findAll({ where: { serverId } });
			const toggleMap = new Map(toggles.map(t => [String(t.commandName).toLowerCase(), t.enabled]));

			const commandsByCategory = groupCommandsByCategory(allCommands);

			let message = '**Command Toggle Status**\n\n';
			for (const [category, commands] of commandsByCategory) {
				const commandList = commands
					.map(cmd => {
						const isEnabled = toggleMap.get(cmd.name.toLowerCase()) !== false;
						const status = isEnabled ? '✅' : '❌';
						return `${status} \`${cmd.name}\``;
					})
					.join('\n');
				if (commandList) message += `**${category}**\n${commandList}\n\n`;
			}

			const chunks = splitMessageIntoChunks(message, 2000);
			await interaction.editReply({ content: chunks[0] || 'No commands found.' });
			for (let i = 1; i < chunks.length; i++) {
				await interaction.followUp({ content: chunks[i], ephemeral: true });
			}
			return;
		}

		if (subcommand === 'enable-all') {
			await interaction.deferReply({ ephemeral: true });
			for (const cmd of allCommands) {
				await CommandToggle.upsert({
					serverId,
					commandName: cmd.name.toLowerCase(),
					enabled: true
				});
			}
			await interaction.editReply({ content: 'All commands have been **enabled** for this server.' });
			return;
		}

		if (subcommand === 'disable-all') {
			await interaction.deferReply({ ephemeral: true });
			for (const cmd of allCommands) {
				await CommandToggle.upsert({
					serverId,
					commandName: cmd.name.toLowerCase(),
					enabled: false
				});
			}
			await interaction.editReply({ content: 'All commands have been **disabled** for this server.' });
			return;
		}
	},
};
