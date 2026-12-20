const buildStoredEmbed = require('./buildStoredEmbed');
const { replaceAnnouncementMessage } = require('./announcementPlaceholders');
const { Embed } = require('../models');

async function replyWithEmbedError(interaction, label, error) {
	console.error(`Failed to display the ${label} announcement embed:`, error);
	const content = error?.code === 50013
		? 'I do not have permission to send embeds in the configured channel. Please ensure I have View Channel, Send Messages, and Embed Links permissions.'
		: `The ${label} announcement embed could not be displayed. Please check the embed configuration and try again.`;
	return interaction.reply({ content, ephemeral: true });
}

async function testAnnouncement(interaction, {
	configuration,
	label,
	messageField,
	embedIdField,
	channelIdField,
}, embedModel = Embed) {
	if (!configuration) return interaction.reply(':x: No guild configuration found.');

	const message = configuration[messageField];
	const embedId = configuration[embedIdField];
	const channelId = configuration[channelIdField];

	if (!message && !embedId) {
		return interaction.reply(`:x: No ${label} message or embed has been set.`);
	}

	const channel = channelId ? await interaction.guild.channels.fetch(channelId) : null;
	const content = message ? replaceAnnouncementMessage(message, interaction) : undefined;

	if (!embedId) {
		if (!channel) return interaction.reply(content);
		await channel.send(content);
		return interaction.reply(`Tested the ${label} message.`);
	}

	let storedEmbed;
	try {
		storedEmbed = await embedModel.findOne({ where: { id: embedId } });
	} catch (error) {
		return replyWithEmbedError(interaction, label, error);
	}

	if (!storedEmbed) {
		return interaction.reply(`:x: The embed associated with the ${label} message no longer exists.`);
	}

	if (!storedEmbed.isActive) {
		const inactiveMessage = `(The embed associated with the ${label} message is not active.)`;
		if (message && channel) {
			await channel.send(`${content}\n${inactiveMessage}`);
			return interaction.reply(`Tested the ${label} message.`);
		}
		if (message) return interaction.reply(`${content}\n${inactiveMessage}`);
		return interaction.reply(`:x: The embed associated with the ${label} message is not active.`);
	}

	try {
		const embed = buildStoredEmbed(storedEmbed, { user: interaction.user, guild: interaction.guild });
		if (!channel) return interaction.reply({ content, embeds: [embed] });

		await channel.send({ content, embeds: [embed] });
		return interaction.reply(`Tested the ${label} message.`);
	} catch (error) {
		return replyWithEmbedError(interaction, label, error);
	}
}

module.exports = testAnnouncement;
