const { Guild, Embed } = require('../models');

async function setAnnouncementChannel(interaction, label, channelField) {
	const channel = interaction.options.getChannel('channel');
	const [guild] = await Guild.findOrCreate({ where: { serverId: interaction.guild.id } });
	const title = `${label[0].toUpperCase()}${label.slice(1)}`;

	if (!channel) {
		await guild.update({ [channelField]: null });
		return interaction.reply(`${title} channel has been set to **none**.`);
	}

	await guild.update({ [channelField]: channel.id });
	return interaction.reply(`${title} channel has been set to **${channel}**`);
}

async function setAnnouncementMessage(interaction, label, messageField, embedIdField) {
	const message = interaction.options.getString('message');
	const embedName = interaction.options.getString('embed');
	const [guild] = await Guild.findOrCreate({ where: { serverId: interaction.guild.id } });
	const title = `${label[0].toUpperCase()}${label.slice(1)}`;

	if (!message && !embedName) {
		await guild.update({ [messageField]: null, [embedIdField]: null });
		return interaction.reply(`Removed the ${label} message and embed.`);
	}

	const formattedMessage = message?.replace(/\\n/g, '\n');
	if (message && !embedName) {
		await guild.update({ [messageField]: formattedMessage });
		return interaction.reply({ content: `${title} message has been set to:\n\`${formattedMessage}\`` });
	}

	if (message) await guild.update({ [messageField]: formattedMessage });

	const existingEmbed = await Embed.findOne({
		where: { serverId: interaction.guild.id, embedName },
	});

	if (!existingEmbed) {
		const suffix = message
			? `, but the ${label} message has been set to:\n\`${formattedMessage}\`.`
			: '.';
		return interaction.reply({
			content: `The embed **${embedName}** does not exist${suffix}`,
			ephemeral: true,
		});
	}

	await guild.update({ [embedIdField]: existingEmbed.id });
	if (!message) {
		return interaction.reply(`${title} embed has been set to embed name: **${existingEmbed.embedName}**`);
	}

	return interaction.reply(
		`${title} message has been set to:\n\`${formattedMessage}\`\n\n${title} embed has been set to embed name: **${existingEmbed.embedName}**`,
	);
}

module.exports = { setAnnouncementChannel, setAnnouncementMessage };
