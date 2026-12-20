const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../../helpers/permissions');
const { Guild } = require('../../models/');
const testAnnouncement = require('../../helpers/testAnnouncement');
const { setAnnouncementChannel, setAnnouncementMessage } = require('../../helpers/announcementSettings');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('welcome')
        .setDescription('Configure stuff for when a member joins the server. (STAFF ONLY)')
        .setDMPermission(false)
        .addSubcommand(subcommand => subcommand
            .setName('channel')
            .setDescription('Add, change, or remove the welcome channel in the server. (STAFF ONLY)')
            .addChannelOption(option => option
                .setName('channel')
                .setDescription('The channel to set')))
        .addSubcommand(subcommand => subcommand
            .setName('message')
            .setDescription('Add, change, or remove the welcome message in the server. (STAFF ONLY)')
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
            .setDescription('Test the welcome message. (STAFF ONLY)')),

    category: 'server announcements',
    async execute(interaction) {

        if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild))
            return interaction.reply(':x: Sorry, you do not have permission to run this command.');

        if (interaction.options.getSubcommand() === 'channel') {
            return setAnnouncementChannel(interaction, 'welcome', 'welcomeChannelId');
        }

        if (interaction.options.getSubcommand() === 'message') {
            return setAnnouncementMessage(interaction, 'welcome', 'welcomeMessage', 'welcomeEmbedId');
        }

        if (interaction.options.getSubcommand() === 'test') {
            const configuration = await Guild.findOne({ where: { serverId: interaction.guild.id } });
            return testAnnouncement(interaction, {
                configuration,
                label: 'welcome',
                messageField: 'welcomeMessage',
                embedIdField: 'welcomeEmbedId',
                channelIdField: 'welcomeChannelId',
            });
        }

    },
};