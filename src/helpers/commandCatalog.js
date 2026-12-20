function isSubcommand(option) {
	return option?.type === 1 || String(option?.type).toUpperCase() === 'SUB_COMMAND';
}

function isSubcommandGroup(option) {
	return option?.type === 2 || String(option?.type).toUpperCase() === 'SUB_COMMAND_GROUP';
}

function getCommandEntries(commandModules, excludedNames = []) {
	const excluded = new Set(excludedNames);
	const entries = [];

	for (const command of commandModules) {
		const { data } = command;
		if (!data?.name || excluded.has(data.name)) continue;

		const json = data.toJSON();
		const options = Array.isArray(json.options) ? json.options : [];
		const category = command.category || 'other';
		const hasSubcommands = options.some(option => isSubcommand(option) || isSubcommandGroup(option));

		if (!hasSubcommands) {
			entries.push({
				name: data.name,
				description: data.description || 'No description',
				category,
			});
		}

		for (const option of options) {
			if (isSubcommand(option) && option.name) {
				entries.push({
					name: `${data.name} ${option.name}`,
					description: option.description || `${data.name} ${option.name}`,
					category,
				});
			}

			if (isSubcommandGroup(option) && option.name && Array.isArray(option.options)) {
				for (const child of option.options) {
					if (!isSubcommand(child) || !child.name) continue;

					entries.push({
						name: `${data.name} ${option.name} ${child.name}`,
						description: child.description || `${data.name} ${option.name} ${child.name}`,
						category,
					});
				}
			}
		}
	}

	return entries;
}

function groupCommandsByCategory(commands) {
	const grouped = new Map();

	for (const command of commands) {
		const category = command.category || 'other';
		if (!grouped.has(category)) grouped.set(category, []);
		grouped.get(category).push(command);
	}

	return grouped;
}

module.exports = { getCommandEntries, groupCommandsByCategory };
