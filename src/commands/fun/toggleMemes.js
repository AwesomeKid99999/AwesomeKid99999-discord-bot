const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../../helpers/permissions');
const { Guild } = require('../../models');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('toggle_memes')
		.setDescription('Enable or disable the memes (six seven, 9+10=21, etc.) in this server. (STAFF ONLY)')
		.setDMPermission(false)
		.addBooleanOption(option => option
			.setName('enabled')
			.setDescription('Set to true to enable, false/empty to disable')),
	category: 'fun',
	async execute(interaction) {
		if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
			return interaction.reply({ content: 'You do not have permission to run this command.', ephemeral: true });
		}

		const serverId = interaction.guild.id;
		const enabled = interaction.options.getBoolean('enabled');

		const [guild] = await Guild.findOrCreate({ where: { serverId } });

		await guild.update({ memesEnabled: enabled });

		return interaction.reply({ content: `Memes have been ${enabled ? 'enabled' : 'disabled'} for this server.`, ephemeral: true });
	}
};


