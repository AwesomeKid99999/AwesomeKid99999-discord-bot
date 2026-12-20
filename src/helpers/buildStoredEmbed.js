const { EmbedBuilder } = require('discord.js');

const TEXT_PLACEHOLDERS = [
	'user',
	'username',
	'tag',
	'server',
	'server_members',
	'level',
	'current_xp',
	'total_xp',
	'next_level_xp',
	'rank',
];

function formatEmbedText(value, replacements, skipEscapedText) {
	if (!value) return null;
	if (skipEscapedText && value.startsWith('\\')) return value;

	let formatted = value;
	for (const placeholder of TEXT_PLACEHOLDERS) {
		if (Object.hasOwn(replacements, placeholder)) {
			formatted = formatted.replace(`{${placeholder}}`, replacements[placeholder]);
		}
	}

	return formatted;
}

function resolveEmbedImage(value, userAvatar, serverAvatar) {
	if (value === '{user_avatar}') return userAvatar;
	if (value === '{server_avatar}') return serverAvatar;
	return value || null;
}

function replaceAuthorImagePlaceholders(value, userAvatar, serverAvatar) {
	if (!value) return null;

	return value
		.replace('{user_avatar}', userAvatar)
		.replace('{server_avatar}', serverAvatar);
}

function buildStoredEmbed(embedData, {
	user,
	guild,
	placeholders = {},
	skipEscapedText = false,
	fallbackAuthorName = false,
}) {
	const replacements = {
		user: `<@${user.id}>`,
		username: user.username,
		tag: user.tag,
		server: guild.name,
		server_members: guild.memberCount,
		...placeholders,
	};
	const userAvatar = user.displayAvatarURL({ dynamic: true });
	const serverAvatar = guild.iconURL({ dynamic: true });
	let authorName = formatEmbedText(embedData.authorText, replacements, skipEscapedText);

	if (fallbackAuthorName && !authorName) {
		if (embedData.authorImage === '{user_avatar}') authorName = user.username;
		if (embedData.authorImage === '{server_avatar}') authorName = guild.name;
	}

	const embed = new EmbedBuilder()
		.setAuthor({
			name: authorName,
			iconURL: replaceAuthorImagePlaceholders(embedData.authorImage, userAvatar, serverAvatar),
		})
		.setTitle(formatEmbedText(embedData.title, replacements, skipEscapedText))
		.setDescription(formatEmbedText(embedData.description, replacements, skipEscapedText))
		.setThumbnail(resolveEmbedImage(embedData.thumbnail, userAvatar, serverAvatar))
		.setFooter({
			text: formatEmbedText(embedData.footerText, replacements, skipEscapedText),
			iconURL: resolveEmbedImage(embedData.footerImage, userAvatar, serverAvatar),
		})
		.setColor(embedData.color || null)
		.setImage(resolveEmbedImage(embedData.image, userAvatar, serverAvatar));

	if (embedData.timestamp) embed.setTimestamp();

	return embed;
}

module.exports = buildStoredEmbed;
