const assert = require('node:assert/strict');
const test = require('node:test');
const buildPreviewEmbed = require('../src/helpers/buildPreviewEmbed');

const user = {
	username: 'ExampleUser',
	displayAvatarURL: () => 'https://example.com/user.png',
};
const guild = {
	name: 'Example Server',
	iconURL: () => 'https://example.com/server.png',
};

test('builds a preview embed and resolves avatar placeholders', () => {
	const embed = buildPreviewEmbed({
		authorImage: '{user_avatar}',
		title: 'Preview',
		description: 'Embed contents',
		thumbnail: '{server_avatar}',
		image: 'https://example.com/image.png',
		footerText: 'Footer',
		footerImage: '{server_avatar}',
		color: '#123456',
		timestamp: false,
	}, { user, guild }).toJSON();

	assert.equal(embed.author.name, 'ExampleUser');
	assert.equal(embed.author.icon_url, 'https://example.com/user.png');
	assert.equal(embed.thumbnail.url, 'https://example.com/server.png');
	assert.equal(embed.image.url, 'https://example.com/image.png');
	assert.equal(embed.footer.icon_url, 'https://example.com/server.png');
});
