const assert = require('node:assert/strict');
const test = require('node:test');
const { Guild } = require('../src/models');
const messageUpdate = require('../src/events/messages/messageUpdate');

test('logs edits to uncached messages when the old content is unavailable', async () => {
	const sent = [];
	const originalFindOne = Guild.findOne;
	const logChannel = { send: async payload => sent.push(payload) };
	const guild = {
		id: 'guild-id',
		name: 'Example Server',
		channels: { fetch: async () => logChannel },
	};
	const oldMessage = { partial: true };
	const newMessage = {
		partial: false,
		author: { bot: false, id: 'user-id', tag: 'ExampleUser#1234' },
		system: false,
		guild,
		channelId: 'source-channel-id',
		content: 'Updated message',
		attachments: { size: 0, values: () => [][Symbol.iterator]() },
	};

	Guild.findOne = async () => ({ messageLogChannelId: 'log-channel-id' });
	try {
		await messageUpdate.execute(oldMessage, newMessage);
	} finally {
		Guild.findOne = originalFindOne;
	}

	assert.equal(sent.length, 1);
	assert.match(sent[0].content, /Previous content unavailable: message was not cached/);
	assert.match(sent[0].content, /New: Updated message/);
	assert.deepEqual(sent[0].allowedMentions, { parse: [] });
});
