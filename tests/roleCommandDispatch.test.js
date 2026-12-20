const assert = require('node:assert/strict');
const test = require('node:test');
const { CustomRoles } = require('../src/models');
const roleCommand = require('../src/commands/moderation/role');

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
				getInteger: () => 1,
				getRole: () => ({ id: 'role-id', name: 'Role' }),
				getString: () => 'Role',
				getBoolean: () => false,
			},
			reply: async response => {
				replies.push(response);
				return response;
			},
		},
	};
}

for (const [group, subcommand] of [
	['custom', 'list'],
	['staff', 'list'],
	['level', 'create'],
	[null, 'create'],
]) {
	test(`dispatches ${group ?? 'basic'} role handler`, async () => {
		const { interaction, replies } = makeInteraction(group, subcommand);
		const originalFindAll = CustomRoles.findAll;
		if (group === 'custom') CustomRoles.findAll = async () => [];
		try {
			await roleCommand.execute(interaction);
		} finally {
			CustomRoles.findAll = originalFindAll;
		}
		assert.ok(replies.length > 0);
	});
}
