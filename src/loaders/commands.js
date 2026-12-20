const path = require('node:path');
const listJavaScriptFiles = require('../utilities/listJavaScriptFiles');

function loadCommands() {
	const commandsDirectory = path.join(__dirname, '..', 'commands');
	const commands = [];

	for (const filePath of listJavaScriptFiles(commandsDirectory)) {
		const command = require(filePath);

		if ('data' in command && 'execute' in command) {
			commands.push(command);
		} else {
			console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}

	return commands;
}

module.exports = loadCommands;
