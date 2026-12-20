function replaceAnnouncementMessage(text, interaction) {
	return text
		.replace('{user}', `<@${interaction.user.id}>`)
		.replace('{username}', interaction.user.username)
		.replace('{tag}', interaction.user.tag)
		.replace('{server}', interaction.guild.name)
		.replace('{user_avatar}', interaction.user.displayAvatarURL({ dynamic: true }))
		.replace('{server_avatar}', interaction.guild.iconURL({ dynamic: true }))
		.replace('{server_members}', interaction.guild.memberCount);
}

module.exports = { replaceAnnouncementMessage };
