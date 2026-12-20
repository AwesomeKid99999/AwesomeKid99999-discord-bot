const assert = require('node:assert/strict');
const test = require('node:test');
const buildStoredEmbed = require('../src/helpers/buildStoredEmbed');

function makeContext() {
	const user = {
		id: 'user-id',
		username: 'ExampleUser',
		tag: 'ExampleUser#1234',
		displayAvatarURL: () => 'https://example.com/user.png',
	};
	const guild = {
		name: 'Example Server',
		memberCount: 42,
		iconURL: () => 'https://example.com/server.png',
	};

	return { user, guild };
}

test('builds a stored embed with text, image, and leveling placeholders', () => {
	const embed = buildStoredEmbed({
		authorText: '{username} is level {level}',
		authorImage: '{user_avatar}',
		title: '{user} in {server}',
		description: '{current_xp}/{next_level_xp}, rank {rank}',
		thumbnail: '{server_avatar}',
		footerText: '{total_xp} XP',
		footerImage: 'https://example.com/footer.png',
		color: '#123456',
		image: 'https://example.com/image.png',
		timestamp: true,
	}, {
		...makeContext(),
		placeholders: {
			level: 7,
			current_xp: 25,
			total_xp: 125,
			next_level_xp: 100,
			rank: 3,
		},
	});

	const { timestamp, ...embedJSON } = embed.toJSON();

	assert.deepEqual(embedJSON, {
		author: { name: 'ExampleUser is level 7', url: undefined, icon_url: 'https://example.com/user.png' },
		title: '<@user-id> in Example Server',
		description: '25/100, rank 3',
		thumbnail: { url: 'https://example.com/server.png' },
		footer: { text: '125 XP', icon_url: 'https://example.com/footer.png' },
		color: 1193046,
		image: { url: 'https://example.com/image.png' },
	});
	assert.ok(Number.isFinite(Date.parse(timestamp)));
});

test('handles empty optional embed fields, including a missing author image', () => {
	const embed = buildStoredEmbed({
		authorText: null,
		authorImage: null,
		title: null,
		description: null,
		thumbnail: null,
		footerText: null,
		footerImage: null,
		color: null,
		image: null,
		timestamp: false,
	}, makeContext());

	assert.equal(embed.toJSON().author.icon_url, null);
	assert.equal(embed.toJSON().footer.icon_url, null);
});

test('preserves escaped placeholders and supplies a fallback author name', () => {
	const embed = buildStoredEmbed({
		authorText: '\\{username}',
		authorImage: '{user_avatar}',
		title: '{username}',
	}, {
		...makeContext(),
		skipEscapedText: true,
		fallbackAuthorName: true,
	});

	assert.equal(embed.toJSON().author.name, '\\{username}');
	assert.equal(embed.toJSON().author.icon_url, 'https://example.com/user.png');
	assert.equal(embed.toJSON().title, 'ExampleUser');
});
