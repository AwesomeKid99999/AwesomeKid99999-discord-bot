const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../../helpers/permissions');
const { Guild } = require('../../models/');
const testAnnouncement = require('../../helpers/testAnnouncement');
const { setAnnouncementChannel, setAnnouncementMessage } = require('../../helpers/announcementSettings');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leave')
        .setDescription('Configure stuff for when a member leaves the server. (STAFF ONLY)')
        .setDMPermission(false)
        .addSubcommand(subcommand => subcommand
            .setName('channel')
            .setDescription('Add, change, or remove the leave channel in the server. (STAFF ONLY)')
            .addChannelOption(option => option
                .setName('channel')
                .setDescription('The channel to set')))
        .addSubcommand(subcommand => subcommand
            .setName('message')
            .setDescription('Add, change, or remove the leave message in the server. (STAFF ONLY)')
            .addStringOption(option => option
                .setName('message')
                .setDescription('The message to set. Use /placeholders for a list of available placeholders.')
                .setMaxLength(1000))
            .addStringOption(option => option
                .setName('embed')
                .setDescription('The name of the embed to show (leave empty to remove)')
                .setMaxLength(100)))
        .addSubcommand(subcommand => subcommand
            .setName('test')
            .setDescription('Test the leave message. (STAFF ONLY)')),

    category: 'server announcements',
    async execute(interaction) {

        if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild))
            return interaction.reply(':x: Sorry, you do not have permission to run this command.');

        if (interaction.options.getSubcommand() === 'channel') {
            return setAnnouncementChannel(interaction, 'leave', 'leaveChannelId');
        }

        if (interaction.options.getSubcommand() === 'message') {
            return setAnnouncementMessage(interaction, 'leave', 'leaveMessage', 'leaveEmbedId');
        }

        if (interaction.options.getSubcommand() === 'test') {
            const configuration = await Guild.findOne({ where: { serverId: interaction.guild.id } });
            return testAnnouncement(interaction, {
                configuration,
                label: 'leave',
                messageField: 'leaveMessage',
                embedIdField: 'leaveEmbedId',
                channelIdField: 'leaveChannelId',
            });
        }

    },
};