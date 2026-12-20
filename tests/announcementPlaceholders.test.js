const assert = require('node:assert/strict');
const test = require('node:test');
const { replaceAnnouncementMessage } = require('../src/helpers/announcementPlaceholders');

const interaction = {
	user: {
		id: 'user-id',
		username: 'ExampleUser',
		tag: 'ExampleUser#1234',
		displayAvatarURL: () => 'user-avatar-url',
	},
	guild: {
		name: 'Example Server',
		memberCount: 42,
		iconURL: () => 'server-avatar-url',
	},
};

test('replaces announcement message placeholders including avatar URLs', () => {
	assert.equal(
		replaceAnnouncementMessage(
			'{user} {username} {tag} {server} {user_avatar} {server_avatar} {server_members}',
			interaction,
		),
		'<@user-id> ExampleUser ExampleUser#1234 Example Server user-avatar-url server-avatar-url 42',
	);
});
