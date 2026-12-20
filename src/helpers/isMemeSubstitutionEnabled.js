const { Guild } = require('../models');

async function isMemeSubstitutionEnabled(serverId) {
	const guild = await Guild.findOne({ where: { serverId } });
	return guild ? Boolean(guild.memesEnabled) : true;
}

module.exports = isMemeSubstitutionEnabled;
