const { SlashCommandBuilder } = require('discord.js');
const executeCustomRoleCommand = require('../../helpers/moderation/customRoleCommands');
const executeStaffRoleCommand = require('../../helpers/moderation/staffRoleCommands');
const executeLevelRoleCommand = require('../../helpers/moderation/levelRoleCommands');
const executeBasicRoleCommand = require('../../helpers/moderation/basicRoleCommands');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('role')
        .setDescription('Do stuff with roles in the server. (STAFF ONLY)')
        .setDMPermission(false)
        .addSubcommand(subcommand => subcommand
            .setName('add')
            .setDescription('Add a role to a member in the server. (STAFF ONLY)')
            .addUserOption(option => option.setName('target')
                .setDescription('The user to add the role to')
                .setRequired(true))
            .addRoleOption(option => option.setName('role')
                .setDescription('The role to add')
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('remove')
            .setDescription('Remove a role from a member in the server. (STAFF ONLY)')
            .addUserOption(option => option.setName('target')
                .setDescription('The user to remove the role from')
                .setRequired(true))
            .addRoleOption(option => option.setName('role')
                .setDescription('The role to remove')
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('create')
            .setDescription('Create a (normal) role in the server. (STAFF ONLY)')
            .addStringOption(option => option
                .setName('name')
                .setDescription('The name of the role to create')
                .setMaxLength(100)
                .setRequired(true))
            .addStringOption(option => option
                .setName('color')
                .setDescription('The color of the new role (hex code, e.g., #ff0000)')
                .setRequired(false))
            .addBooleanOption(option => option
                .setName('hoisted')
                .setDescription('Whether the role should be displayed separately in the member list')
                .setRequired(false)))
        .addSubcommand(subcommand => subcommand
            .setName('delete')
            .setDescription('Delete a (normal) role in the server. (STAFF ONLY)')
            .addRoleOption(option => option
                .setName('role')
                .setDescription('The role to delete')
                .setRequired(true)))
        .addSubcommand(subcommand => subcommand
            .setName('mute')
            .setDescription('Add, change, or remove the mute role in the server. (STAFF ONLY)')
            .addRoleOption(option => option
                .setName('role')
                .setDescription('The role to set')))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('custom')
            .setDescription('Manage custom roles in the server. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                .setName('create')
                .setDescription('Create a custom role in the database for this server. (STAFF ONLY)')
                .addRoleOption(option => option.setName('role')
                    .setDescription('The custom role to add to the database')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('delete')
                .setDescription('Delete a custom role in the database for this server. (STAFF ONLY)')
                .addRoleOption(option => option.setName('role')
                    .setDescription('The custom role to remove in the database')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('list')
                .setDescription('List the custom roles for this server.'))
            .addSubcommand(subcommand => subcommand
                .setName('add')
                .setDescription('Add a custom role to a member in the server. (STAFF ONLY)')
                .addUserOption(option => option.setName('target')
                    .setDescription('The user to add the custom role to')
                    .setRequired(true))
                .addRoleOption(option => option.setName('role')
                    .setDescription('The custom role to add')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('remove')
                .setDescription('Remove a custom role from a member in the server. (STAFF ONLY)')
                .addUserOption(option => option.setName('target')
                    .setDescription('The user to remove the custom role from')
                    .setRequired(true))
                .addRoleOption(option => option.setName('role')
                    .setDescription('The custom role to remove')
                    .setRequired(true))))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('staff')
            .setDescription('Manage staff roles in the server. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                .setName('create')
                .setDescription('Create a staff role in the database for this server. (STAFF ONLY)')
                .addRoleOption(option => option.setName('role')
                    .setDescription('The staff role to add to the database')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('delete')
                .setDescription('Delete a staff role in the database for this server. (STAFF ONLY)')
                .addRoleOption(option => option.setName('role')
                    .setDescription('The staff role to remove in the database')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('list')
                .setDescription('List the staff roles for this server. (STAFF ONLY)'))
            .addSubcommand(subcommand => subcommand
                .setName('add')
                .setDescription('Add a staff role to a member in the server. (STAFF ONLY)')
                .addUserOption(option => option.setName('target')
                    .setDescription('The user to add the staff role to')
                    .setRequired(true))
                .addRoleOption(option => option.setName('role')
                    .setDescription('The staff role to add')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('remove')
                .setDescription('Remove a staff role from a member in the server. (STAFF ONLY)')
                .addUserOption(option => option.setName('target')
                    .setDescription('The user to remove the staff role from')
                    .setRequired(true))
                .addRoleOption(option => option.setName('role')
                    .setDescription('The staff role to remove')
                    .setRequired(true))))
        .addSubcommandGroup(subcommandGroup => subcommandGroup
            .setName('level')
            .setDescription('Manage level roles in the server. (STAFF ONLY)')
            .addSubcommand(subcommand => subcommand
                .setName('create')
                .setDescription('Add a level reward role to the database. (STAFF ONLY)')
                .addRoleOption(option => option
                    .setName('role')
                    .setDescription('The level role to add to the database')
                    .setRequired(true))
                .addIntegerOption(option => option.setName('level')
                    .setDescription('The level required to obtain the role')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('delete')
                .setDescription('Remove a level reward role from the database. (STAFF ONLY)')
                .addIntegerOption(option => option
                    .setName('level')
                    .setDescription('The level of the role to delete from the database')
                    .setRequired(true)))
            .addSubcommand(subcommand => subcommand
                .setName('list')
                .setDescription('List all level role rewards for the server.'))),

    category: 'moderation',
    async execute(interaction) {
        const group = interaction.options.getSubcommandGroup();
        if (group === 'custom') return executeCustomRoleCommand(interaction);
        if (group === 'staff') return executeStaffRoleCommand(interaction);
        if (group === 'level') return executeLevelRoleCommand(interaction);
        return executeBasicRoleCommand(interaction);
    },
}