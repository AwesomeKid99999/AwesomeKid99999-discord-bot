const assert = require('node:assert/strict');
const test = require('node:test');
const xpCommand = require('../src/commands/leveling/xp');

function makeInteraction(group, subcommand) {
	const replies = [];
	return {
		replies,
		interaction: {
			guild: { id: 'guild-id' },
			member: { permissions: { has: () => false } },
			options: {
				getSubcommandGroup: () => group,
				getSubcommand: () => subcommand,
				getUser: () => ({ bot: false }),
				getChannel: () => ({ id: 'channel-id', name: 'channel' }),
			},
			reply: async response => {
				replies.push(response);
				return response;
			},
		},
	};
}

for (const [group, subcommand] of [
	['reset', 'user'],
	['settings', 'view'],
	['ignored_channels', 'add'],
	[null, 'add'],
]) {
	test(`dispatches XP ${group ?? 'management'} handler without missing command scope`, async () => {
		const { interaction, replies } = makeInteraction(group, subcommand);
		await xpCommand.execute(interaction);
		assert.ok(replies.length > 0);
	});
}
