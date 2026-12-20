const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('bugreport')
		.setDMPermission(false)
		.setDescription('Submit a bug report to the bot developers.')
		.addStringOption(option => option
			.setName('summary')
			.setDescription('A short title describing the bug.')
			.setMaxLength(100)
			.setRequired(true))
		.addStringOption(option => option
			.setName('description')
			.setDescription('Describe what happened and what you expected.')
			.setMaxLength(1000)
			.setRequired(true))
		.addStringOption(option => option
			.setName('steps')
			.setDescription('Optional steps to reproduce the bug.')
			.setMaxLength(1000)
			.setRequired(false)),
	category: 'info',
	async execute(interaction) {
		const channelId = process.env.BUG_REPORT_CHANNEL_ID?.trim();
		if (!channelId) {
			return interaction.reply({
				content: 'Bug reports are not configured. Please contact the bot staff.',
				ephemeral: true,
			});
		}

		await interaction.deferReply({ ephemeral: true });

		try {
			const channel = await interaction.client.channels.fetch(channelId);
			if (!channel || typeof channel.send !== 'function') {
				return interaction.editReply('The configured bug-report channel cannot receive messages.');
			}

			const report = new EmbedBuilder()
				.setColor(0xE74C3C)
				.setTitle(interaction.options.getString('summary'))
				.setDescription(interaction.options.getString('description'))
				.addFields({
					name: 'Steps to reproduce',
					value: interaction.options.getString('steps') || 'Not provided',
				}, {
					name: 'Reporter',
					value: `${interaction.user.tag} (${interaction.user.id})`,
					inline: true,
				}, {
					name: 'Server',
					value: `${interaction.guild.name} (${interaction.guild.id})`,
					inline: true,
				})
				.setTimestamp();

			await channel.send({
				embeds: [report],
				allowedMentions: { parse: [] },
			});

			return interaction.editReply('Thanks for the report. It was submitted to the bot developers.');
		} catch (error) {
			console.error('Failed to submit a bug report:', error);
			const content = error?.code === 50013
				? 'I cannot post bug reports in the configured channel. Please ensure I have View Channel, Send Messages, and Embed Links permissions.'
				: 'The bug report could not be submitted. Please try again later or contact the bot staff.';
			return interaction.editReply(content);
		}
	},
};
