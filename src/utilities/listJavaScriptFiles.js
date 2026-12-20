const fs = require('node:fs');
const path = require('node:path');

function listJavaScriptFiles(directory) {
	const files = [];

	for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
		const entryPath = path.join(directory, entry.name);

		if (entry.isDirectory()) {
			files.push(...listJavaScriptFiles(entryPath));
		} else if (entry.isFile() && entry.name.endsWith('.js')) {
			files.push(entryPath);
		}
	}

	return files;
}

module.exports = listJavaScriptFiles;
