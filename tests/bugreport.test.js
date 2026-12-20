const assert = require('node:assert/strict');
const test = require('node:test');
const bugReportCommand = require('../src/commands/info/bugreport');

function makeInteraction(channel, values = {}) {
	const replies = [];
	return {
		replies,
		interaction: {
			client: { channels: { fetch: async () => channel } },
			guild: { id: 'guild-id', name: 'Example Server' },
			user: { id: 'user-id', tag: 'ExampleUser#1234' },
			options: { getString: name => values[name] ?? null },
			deferReply: async response => replies.push({ defer: response }),
			reply: async response => replies.push(response),
			editReply: async response => replies.push(response),
		},
	};
}

function restoreBugReportChannelId(previous) {
	if (previous === undefined) {
		delete process.env.BUG_REPORT_CHANNEL_ID;
	} else {
		process.env.BUG_REPORT_CHANNEL_ID = previous;
	}
}

test('replies privately when bug reports are not configured', async () => {
	const previous = process.env.BUG_REPORT_CHANNEL_ID;
	delete process.env.BUG_REPORT_CHANNEL_ID;
	const { interaction, replies } = makeInteraction(null);

	try {
		await bugReportCommand.execute(interaction);
	} finally {
		restoreBugReportChannelId(previous);
	}

	assert.deepEqual(replies, [{
		content: 'Bug reports are not configured. Please contact the bot staff.',
		ephemeral: true,
	}]);
});

test('sends a report to the configured channel and confirms privately', async () => {
	const previous = process.env.BUG_REPORT_CHANNEL_ID;
	process.env.BUG_REPORT_CHANNEL_ID = 'report-channel-id';
	const sent = [];
	const { interaction, replies } = makeInteraction({
		send: async report => sent.push(report),
	}, {
		summary: 'Command fails',
		description: 'The command returns an error.',
		steps: 'Run /example.',
	});

	try {
		await bugReportCommand.execute(interaction);
	} finally {
		restoreBugReportChannelId(previous);
	}

	assert.equal(sent.length, 1);
	assert.deepEqual(sent[0].allowedMentions, { parse: [] });
	const embed = sent[0].embeds[0].toJSON();
	assert.equal(embed.title, 'Command fails');
	assert.equal(embed.description, 'The command returns an error.');
	assert.equal(embed.fields[0].value, 'Run /example.');
	assert.match(replies.at(-1), /submitted to the bot developers/);
});

test('explains missing permissions when the report channel rejects the send', async () => {
	const previous = process.env.BUG_REPORT_CHANNEL_ID;
	process.env.BUG_REPORT_CHANNEL_ID = 'report-channel-id';
	const apiError = Object.assign(new Error('Missing Permissions'), { code: 50013 });
	const { interaction, replies } = makeInteraction({
		send: async () => {
			throw apiError;
		},
	}, {
		summary: 'Command fails',
		description: 'The command returns an error.',
	});
	const originalConsoleError = console.error;
	console.error = () => {};

	try {
		await bugReportCommand.execute(interaction);
	} finally {
		console.error = originalConsoleError;
		restoreBugReportChannelId(previous);
	}

	assert.match(replies.at(-1), /Embed Links permissions/);
});
