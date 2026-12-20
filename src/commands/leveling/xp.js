const { SlashCommandBuilder } = require('discord.js');
const executeXPReset = require('../../helpers/leveling/resetXPCommands');
const executeXPSettings = require('../../helpers/leveling/settingsXPCommands');
const executeXPIgnoredChannels = require('../../helpers/leveling/ignoredXPCommands');
const executeXPManagement = require('../../helpers/leveling/manageXPCommands');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('xp')
        .setDescription('Manage XP stuff in the server. (STAFF ONLY)')
        .setDMPermission(false)
        .addSubcommand(subcommand => subcommand
            .setName('add')
            .setDescription('Add XP to a user. (STAFF ONLY)')
            .addUserOption(option => option
                .setName('user')
                .setDescription('The user to add XP to')
                .setRequired(true))
            .addIntegerOption(option => option
                .setName('xp')
                .setDescription('Amount of XP to add')
                .setMinValue(0)
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('remove')
            .setDescription('Remove XP from a user. (STAFF ONLY)')
            .addUserOption(option =>
                option.setName('user')
                    .setDescription('The user to remove XP from')
                    .setRequired(true))
            .addIntegerOption(option => option
                .setName('xp')
                .setDescription('Amount of XP to remove')
                .setMinValue(0)
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('set')
            .setDescription('Set the total XP for a specific user. (STAFF ONLY)')
            .addUserOption(option =>
                option.setName('user')
                    .setDescription('The user to set the XP for')
                    .setRequired(true))
            .addIntegerOption(option =>
                option.setName('xp')
                    .setDescription('The new total XP value')
                    .setMinValue(0)
                    .setRequired(true)))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('reset')
            .setDescription('Reset a user\'s or the whole server\'s XP. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                .setName('user')
                .setDescription('Reset a user\'s XP. (STAFF ONLY)')
                .addUserOption(option => option
                    .setName('user')
                    .setDescription('The user whose XP you want to reset.')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('server')
                .setDescription('Reset XP for all users in the server. (STAFF ONLY)')))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('settings')
            .setDescription('Set or view the XP settings for the server. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                .setName('change')
                .setDescription('Set the XP settings for the server. (STAFF ONLY)')
                .addIntegerOption(option => option
                    .setName('min_xp')
                    .setDescription('Minimum XP that can be awarded')
                    .setRequired(true))
                .addIntegerOption(option => option
                    .setName('max_xp')
                    .setDescription('Maximum XP that can be awarded')
                    .setRequired(true))
                .addNumberOption(option => option
                    .setName('multiplier')
                    .setDescription('Multiplier for XP')
                    .setMinValue(0.000000000000)
                    .setRequired(true))
                .addBooleanOption(option => option
                    .setName('enabled')
                    .setDescription('Whether or not to enable leveling')
                    .setRequired(true))
                .addIntegerOption(option => option
                    .setName('cooldown')
                    .setDescription('Cooldown of earning XP in seconds')
                    .setMinValue(0)
                    .setMaxValue(2147483647)
                    .setRequired(false))
                .addBooleanOption(option => option
                    .setName('effort_booster')
                    .setDescription('Whether or not to enable the effort booster')
                    .setRequired(false))
                .addNumberOption(option => option
                    .setName('effort_booster_multiplier')
                    .setDescription('The multiplier for the effort booster (Multiplies this value by number of characters)')
                    .setRequired(false)
                    .setMinValue(0))
                .addIntegerOption(option => option
                    .setName('base_xp')
                    .setDescription('Base XP required for the first level')
                    .setRequired(false)
                    .setMinValue(1))
                .addIntegerOption(option => option
                    .setName('xp_increment')
                    .setDescription('XP increment required for each subsequent level')
                    .setRequired(false)
                    .setMinValue(0))
                .addIntegerOption(option => option
                    .setName('starting_level')
                    .setDescription('The starting level')
                    .setRequired(false))
                .addStringOption(option => option
                    .setName('level_up_message')
                    .setDescription('Message to display when a user levels up')
                    .setMaxLength(1000))
                .addChannelOption(option => option
                    .setName('level_up_channel')
                    .setDescription('The channel to send the level up message'))
                .addStringOption(option => option
                    .setName('level_up_embed')
                    .setDescription('The name of the embed to show for level up messages (leave empty to remove)'))
                .addStringOption(option => option
                    .setName('rank_message')
                    .setDescription('Message to display when using the rank command')
                    .setMaxLength(1000))
                .addStringOption(option => option
                    .setName('rank_embed')
                    .setDescription('The name of the embed to show for rank command (leave empty to remove)')))
            .addSubcommand(subcommand => subcommand
                    .setName('view')
                    .setDescription('View the XP settings for the server. (STAFF ONLY)')))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('ignored_channels')
            .setDescription('Add or remove a channel from the ignored XP channels list. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                    .setName('add')
                    .setDescription('Add a channel to the ignored XP channel list. (STAFF ONLY)')
                    .addChannelOption(option =>
                        option.setName('channel')
                            .setDescription('The channel to ignore XP in')
                            .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                    .setName('list')
                    .setDescription('View the channels in the ignored XP list. (STAFF ONLY)'))
            .addSubcommand(subcommand => subcommand
                    .setName('remove')
                    .setDescription('Remove a channel from the ignored XP list. (STAFF ONLY)')
                    .addChannelOption(option =>
                        option.setName('channel')
                            .setDescription('The channel to stop ignoring XP in')
                            .setRequired(true)))),
        category: 'leveling',
    async execute(interaction) {
        const subcommandGroup = interaction.options.getSubcommandGroup();
        const subcommand = interaction.options.getSubcommand();

        if (subcommandGroup === 'reset') return executeXPReset(interaction);
        if (subcommandGroup === 'settings') return executeXPSettings(interaction);
        if (subcommandGroup === 'ignored_channels') return executeXPIgnoredChannels(interaction);
        if (['add', 'remove', 'set'].includes(subcommand)) return executeXPManagement(interaction);
    },
};