const assert = require('node:assert/strict');
const test = require('node:test');
const { Guild, Embed } = require('../src/models');
const { setAnnouncementMessage, setAnnouncementChannel } = require('../src/helpers/announcementSettings');

function makeInteraction({ channel = null, message = null, embed = null } = {}) {
	const replies = [];
	return {
		replies,
		interaction: {
			guild: { id: 'guild-id' },
			options: {
				getChannel: () => channel,
				getString: name => name === 'message' ? message : embed,
			},
			reply: async response => {
				replies.push(response);
				return response;
			},
		},
	};
}

test('sets an announcement message while preserving escaped newlines', async () => {
	const updates = [];
	const originalFindOrCreate = Guild.findOrCreate;
	Guild.findOrCreate = async () => [{ update: async fields => updates.push(fields) }];
	const { interaction, replies } = makeInteraction({ message: 'Hello\\nthere' });

	try {
		await setAnnouncementMessage(interaction, 'welcome', 'welcomeMessage', 'welcomeEmbedId');
	} finally {
		Guild.findOrCreate = originalFindOrCreate;
	}

	assert.deepEqual(updates, [{ welcomeMessage: 'Hello\nthere' }]);
	assert.deepEqual(replies, [{ content: 'Welcome message has been set to:\n`Hello\nthere`' }]);
});

test('clears the announcement channel when none is selected', async () => {
	const updates = [];
	const originalFindOrCreate = Guild.findOrCreate;
	Guild.findOrCreate = async () => [{ update: async fields => updates.push(fields) }];
	const { interaction, replies } = makeInteraction();

	try {
		await setAnnouncementChannel(interaction, 'leave', 'leaveChannelId');
	} finally {
		Guild.findOrCreate = originalFindOrCreate;
	}

	assert.deepEqual(updates, [{ leaveChannelId: null }]);
	assert.deepEqual(replies, ['Leave channel has been set to **none**.']);
});

test('reports a missing embed while keeping the entered announcement message', async () => {
	const updates = [];
	const originalFindOrCreate = Guild.findOrCreate;
	const originalFindOne = Embed.findOne;
	Guild.findOrCreate = async () => [{ update: async fields => updates.push(fields) }];
	Embed.findOne = async () => null;
	const { interaction, replies } = makeInteraction({ message: 'Welcome', embed: 'missing' });

	try {
		await setAnnouncementMessage(interaction, 'welcome', 'welcomeMessage', 'welcomeEmbedId');
	} finally {
		Guild.findOrCreate = originalFindOrCreate;
		Embed.findOne = originalFindOne;
	}

	assert.deepEqual(updates, [{ welcomeMessage: 'Welcome' }]);
	assert.deepEqual(replies, [{
		content: 'The embed **missing** does not exist, but the welcome message has been set to:\n`Welcome`.',
		ephemeral: true,
	}]);
});
