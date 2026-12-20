const { EmbedBuilder } = require('discord.js');

function resolveImage(value, userAvatar, serverAvatar) {
	if (value === '{user_avatar}') return userAvatar;
	if (value === '{server_avatar}') return serverAvatar;
	return value;
}

function buildPreviewEmbed(embedData, { user, guild }) {
	const userAvatar = user.displayAvatarURL({ dynamic: true });
	const serverAvatar = guild.iconURL({ dynamic: true });
	const authorImage = resolveImage(embedData.authorImage, userAvatar, serverAvatar);
	let authorName = embedData.authorText || null;

	if (embedData.authorImage === '{user_avatar}') authorName = authorName || user.username;
	if (embedData.authorImage === '{server_avatar}') authorName = authorName || guild.name;

	const embed = new EmbedBuilder()
		.setColor(embedData.color)
		.setTitle(embedData.title)
		.setDescription(embedData.description)
		.setAuthor({ name: authorName, iconURL: authorImage || null })
		.setThumbnail(resolveImage(embedData.thumbnail, userAvatar, serverAvatar))
		.setImage(resolveImage(embedData.image, userAvatar, serverAvatar));

	if (embedData.footerImage === '{user_avatar}') {
		embed.setFooter({
			text: embedData.footerText || '',
			iconURL: userAvatar,
		});
	} else if (embedData.footerImage === '{server_avatar}') {
		embed.setFooter({
			text: embedData.footerText,
			iconURL: serverAvatar,
		});
	} else {
		embed.setFooter({
			text: embedData.footerText,
			iconURL: embedData.footerImage || undefined,
		});
	}

	if (embedData.timestamp) embed.setTimestamp();
	return embed;
}

module.exports = buildPreviewEmbed;
