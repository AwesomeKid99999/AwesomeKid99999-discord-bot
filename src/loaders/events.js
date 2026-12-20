const path = require('node:path');
const listJavaScriptFiles = require('../utilities/listJavaScriptFiles');

function registerEvents(client) {
	const eventsDirectory = path.join(__dirname, '..', 'events');

	for (const filePath of listJavaScriptFiles(eventsDirectory)) {
		const event = require(filePath);
		const handler = (...args) => event.execute(...args);

		if (event.once) {
			client.once(event.name, handler);
		} else {
			client.on(event.name, handler);
		}
	}
}

module.exports = registerEvents;
