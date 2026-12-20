const assert = require('node:assert/strict');
const test = require('node:test');
const testAnnouncement = require('../src/helpers/testAnnouncement');

function makeInteraction(channel = null) {
	const replies = [];
	const interaction = {
		user: {
			id: 'user-id',
			username: 'ExampleUser',
			tag: 'ExampleUser#1234',
			displayAvatarURL: () => 'https://example.com/user.png',
		},
		guild: {
			name: 'Example Server',
			memberCount: 42,
			iconURL: () => 'https://example.com/server.png',
			channels: {
				fetch: async () => channel,
			},
		},
		reply: async response => {
			replies.push(response);
			return response;
		},
	};

	return { interaction, replies };
}

const fields = {
	label: 'welcome',
	messageField: 'welcomeMessage',
	embedIdField: 'welcomeEmbedId',
	channelIdField: 'welcomeChannelId',
};

test('reports when a configured announcement embed no longer exists', async () => {
	const { interaction, replies } = makeInteraction();

	await testAnnouncement(interaction, {
		...fields,
		configuration: {
			welcomeMessage: null,
			welcomeEmbedId: 'missing-embed',
			welcomeChannelId: null,
		},
	}, { findOne: async () => null });

	assert.equal(replies[0], ':x: The embed associated with the welcome message no longer exists.');
});

test('explains missing embed permissions when announcement sending fails', async () => {
	const apiError = Object.assign(new Error('Missing Permissions'), { code: 50013 });
	const { interaction, replies } = makeInteraction({
		send: async () => {
			throw apiError;
		},
	});

	const originalConsoleError = console.error;
	console.error = () => {};
	try {
		await testAnnouncement(interaction, {
			...fields,
			configuration: {
				welcomeMessage: null,
				welcomeEmbedId: 'embed-id',
				welcomeChannelId: 'channel-id',
			},
		}, {
			findOne: async () => ({
				isActive: true,
				authorText: null,
				authorImage: null,
				title: 'Welcome',
				description: null,
				thumbnail: null,
				image: null,
				footerText: null,
				footerImage: null,
				color: null,
				timestamp: false,
			}),
		});
	} finally {
		console.error = originalConsoleError;
	}

	assert.match(replies[0].content, /Embed Links permissions/);
	assert.equal(replies[0].ephemeral, true);
});
