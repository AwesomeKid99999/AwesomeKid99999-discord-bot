const { PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { CustomRoles } = require('../../models');

module.exports = async function executeCustomRoleCommand(interaction) {
    if (interaction.options.getSubcommandGroup() === 'custom') {

        if (interaction.options.getSubcommand() === 'create') {
            const role = interaction.options.getRole('role');
            const [customRole] = await CustomRoles.findOrCreate({
                where: {
                    roleId: await role.id,
                    serverId: interaction.guild.id,
                    roleName: role.name
                }
            });

            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');
            }

            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the custom roles list because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the custom roles list because it is not editable.`);
                } else {
                    customRole.update({roleId: role.id, serverId: interaction.guild.id, roleName: role.name});
                    return await interaction.reply(`Successfully added the role ${role} to the custom roles list!`);
                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot add the role ${role} to the custom roles list because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the custom roles list because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the custom roles list because it is not editable.`);
                } else {
                    customRole.update({roleId: role.id, serverId: interaction.guild.id, roleName: role.name});
                    return await interaction.reply(`Successfully added the role ${role} to the custom roles list!`);
                }
            }

        }

        if (interaction.options.getSubcommand() === 'delete') {
            const role = interaction.options.getRole('role');
            const customRole = await CustomRoles.findOne({where: {roleId: await role.id}});


            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');
            }

            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }


            if (!customRole) {
                return await interaction.reply(`:warning: The role ${role} does not exist in the custom roles list.`);
            }

            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the custom roles list because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the custom roles list because it is not editable.`);
                } else {
                    customRole.destroy();
                    return await interaction.reply(`Successfully removed the role ${role} from the custom roles list!`);
                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot remove the role ${role} from the custom roles list because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the custom roles list because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the custom roles list because it is not editable.`);
                } else {
                    customRole.destroy();
                    return await interaction.reply(`Successfully removed the role ${role} from the custom roles list!`);
                }
            }
        }

        if (interaction.options.getSubcommand() === 'add') {
            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');
            const customRole = await CustomRoles.findOne({where: {roleId: await role.id}});

            if (!target) {
                target = interaction.options.getUser('target');
                if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                    await interaction.reply(':x: You do not have permission to manage roles.');

                }
                return await interaction.reply(`You cannot add roles to **${target.tag}** because they are not in the server.`);
            }
            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');

            }


            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }


            if (!customRole) {
                return await interaction.reply(`:warning: You cannot add the role ${role} to **${target.user.tag}** because it does not exist in the custom roles list.`);
            }


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the custom role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the custom role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the custom role ${role} to **${target.user.tag}**`);

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    await interaction.reply(`:warning: You cannot add the custom role ${role} to **${target.user.tag}** because your role is not high enough.`);


                } else if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the custom role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the custom role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the custom role ${role} to **${target.user.tag}**`);

                }
            }

        }

        if (interaction.options.getSubcommand() === 'remove') {
            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');
            const customRole = await CustomRoles.findOne({where: {roleId: await role.id}});

            if (!target) {
                target = interaction.options.getUser('target');
                if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                    await interaction.reply(':x: You do not have permission to manage roles.');

                }
                return await interaction.reply(`You cannot remove roles to **${target.tag}** because they are not in the server.`);
            }
            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');

            }


            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }


            if (!customRole) {
                return await interaction.reply(`:warning: You cannot remove the role ${role} from **${target.user.tag}** because it does not exist in the custom roles list.`);
            }


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot remove the custom role ${role} from **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot remove the custom role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the custom role ${role} from **${target.user.tag}**`);

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    await interaction.reply(`:warning: You cannot remove the custom role ${role} from **${target.user.tag}** because your role is not high enough.`);


                } else if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot remove the custom role ${role} from **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot remove the custom role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the custom role ${role} from **${target.user.tag}**`);

                }
            }

        }

        if (interaction.options.getSubcommand() === 'list') {
            try {
                // Fetch custom roles from the database
                const customRoles = await CustomRoles.findAll({
                    where: { serverId: interaction.guild.id },
                });

                if (!customRoles.length) {
                    await interaction.reply('There are no custom roles in this server.');
                    return;
                }

                // Format the roles into a displayable string
                let rolesList = customRoles
                    .map(role => `<@&${role.roleId}> **${role.roleName}** (ID: ${role.roleId})`)
                    .join('\n');

                // Check if the response exceeds Discord's 2000-character limit
                if (rolesList.length > 2000) {
                    const splitMessages = [];
                    let chunk = '';

                    // Split the roles into chunks
                    for (const line of rolesList.split('\n')) {
                        if ((chunk + line + '\n').length > 2000) {
                            splitMessages.push(chunk);
                            chunk = '';
                        }
                        chunk += line + '\n';
                    }
                    if (chunk) splitMessages.push(chunk);

                    // Send each chunk as a separate message
                    await interaction.reply({ content: 'The list of custom roles is too long, splitting into multiple messages:' });
                    for (const message of splitMessages) {
                        await interaction.followUp({ content: message });
                    }
                } else {
                    // Send the roles list if it fits within the character limit
                    await interaction.reply({ content: rolesList });
                }
            } catch (error) {
                console.error(error);
                await interaction.reply('An error occurred while fetching custom roles.');
            }
        }

    }
};
