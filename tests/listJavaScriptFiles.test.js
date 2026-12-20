const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const listJavaScriptFiles = require('../src/utilities/listJavaScriptFiles');

test('lists JavaScript files recursively and ignores other files', (t) => {
	const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'awesomebot-files-'));
	t.after(() => fs.rmSync(directory, { recursive: true, force: true }));

	fs.mkdirSync(path.join(directory, 'nested'));
	fs.writeFileSync(path.join(directory, 'root.js'), '');
	fs.writeFileSync(path.join(directory, 'readme.md'), '');
	fs.writeFileSync(path.join(directory, 'nested', 'command.js'), '');
	fs.writeFileSync(path.join(directory, 'nested', 'data.json'), '');

	const files = listJavaScriptFiles(directory)
		.map(filePath => path.relative(directory, filePath))
		.sort();

	assert.deepEqual(files, ['nested/command.js', 'root.js']);
});
