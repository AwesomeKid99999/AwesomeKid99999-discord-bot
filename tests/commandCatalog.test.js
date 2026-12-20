const assert = require('node:assert/strict');
const test = require('node:test');
const { getCommandEntries, groupCommandsByCategory } = require('../src/helpers/commandCatalog');

function command(name, category, options = []) {
	return {
		category,
		data: {
			name,
			description: `${name} description`,
			toJSON: () => ({ options }),
		},
	};
}

test('flattens commands, subcommands, and subcommand groups', () => {
	const commands = [
		command('hello', 'fun'),
		command('embed', 'utility', [
			{ type: 1, name: 'show', description: 'Show an embed' },
			{
				type: 2,
				name: 'admin',
				options: [{ type: 1, name: 'delete', description: 'Delete an embed' }],
			},
		]),
	];

	assert.deepEqual(getCommandEntries(commands), [
		{ name: 'hello', description: 'hello description', category: 'fun' },
		{ name: 'embed show', description: 'Show an embed', category: 'utility' },
		{ name: 'embed admin delete', description: 'Delete an embed', category: 'utility' },
	]);
});

test('excludes configured commands and groups entries by category', () => {
	const entries = getCommandEntries([
		command('hidden', 'internal'),
		command('ping', 'utility'),
	], ['hidden']);

	assert.deepEqual(Array.from(groupCommandsByCategory(entries)), [
		['utility', [{ name: 'ping', description: 'ping description', category: 'utility' }]],
	]);
});
