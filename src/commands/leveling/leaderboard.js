const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { Level, XPSettings } = require('../../models/');
const splitMessageIntoChunks = require('../../helpers/splitMessageIntoChunks');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDMPermission(false)
        .setDescription('View the leaderboard of XP for the server.')
        .addStringOption(option => option
            .setName('type')
            .setDescription('The type of leaderboard to view')
            .setRequired(false)
            .addChoices(
                { name: 'classic (default)', value: 'classic' },
                { name: 'compact',          value: 'compact' },
                { name: 'embed',            value: 'embed' },
            ))
        .addIntegerOption(option => option
            .setName('limit')
            .setDescription('The number of users to display on the leaderboard')
            .setRequired(false)
            .setMinValue(1)
            .setMaxValue(100)),
    category: 'leveling',
    async execute(interaction) {
        const serverId = interaction.guild.id;
        const limit = interaction.options.getInteger('limit') ?? 10;
        const type = interaction.options.getString('type') ?? 'classic';

        // Fetch XP settings
        const xpSettings = await XPSettings.findOne({ where: { serverId } });
        if (!xpSettings)
            return interaction.reply('XP settings are not configured for this server.');
        if (!xpSettings.enabled)
            return interaction.reply('Leveling is not enabled.');

        await interaction.deferReply();

        // Get leaderboard
        const leaderboard = await Level.findAll({
            where: { serverId },
            order: [['totalXp', 'DESC']],
            limit,
        });

        if (leaderboard.length === 0)
            return interaction.editReply('No users have XP data in this server.');

        // Compact style
        if (type === 'compact') {
            const line = leaderboard.map(
                (e, index) => `#${index + 1} <@${e.userId}> (${e.totalXp} XP)`
            ).join(' • ');

            const chunks = splitMessageIntoChunks(`**XP Leaderboard (Top ${limit})**\n${line}`);
            for (const chunk of chunks)
                await interaction.followUp({ content: chunk, allowedMentions: { parse: [] } });
            return;
        }

        // Classic / Embed style
        const leaderboardMessage = leaderboard.map(
            (entry, index) => `${index + 1}. <@${entry.userId}> - ${entry.totalXp} XP (Level ${entry.level})`
        ).join('\n');

        if (type === 'embed') {
            try {
                const embed = new EmbedBuilder()
                    .setColor(0x00ff00)
                    .setTitle(`XP Leaderboard (Top ${limit})`)
                    .setAuthor({
                        name: interaction.guild.name,
                        iconURL: interaction.guild.iconURL({ dynamic: true })
                    })
                    .setFooter({
                        text: `Requested by ${interaction.user.username}`,
                        iconURL: interaction.user.displayAvatarURL({ dynamic: true })
                    })
                    .setTimestamp();

                // Split embed description if it exceeds 4096 chars
                const chunks = splitMessageIntoChunks(leaderboardMessage, 4096);
                embed.setDescription(chunks.shift());
                await interaction.editReply({ embeds: [embed] });

                // Send overflow chunks as follow-up embeds
                for (const chunk of chunks) {
                    const overflowEmbed = new EmbedBuilder()
                        .setColor(0x00ff00)
                        .setDescription(chunk);
                    await interaction.followUp({ embeds: [overflowEmbed] });
                }
            } catch (error) {
                console.error('Failed to create or send leaderboard embed:', error);
                return interaction.editReply('I could not display the leaderboard embed. Please try again or choose another leaderboard format.');
            }
            return;
        }

        // Classic
        const chunks = splitMessageIntoChunks(`**XP Leaderboard (Top ${limit})**\n\n${leaderboardMessage}`);
        for (const [i, chunk] of chunks.entries()) {
            if (i === 0)
                await interaction.editReply({ content: chunk, allowedMentions: { parse: [] } });
            else
                await interaction.followUp({ content: chunk, allowedMentions: { parse: [] } });
        }
    },
};