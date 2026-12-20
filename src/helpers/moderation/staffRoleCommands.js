const { PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { StaffRoles } = require('../../models');

module.exports = async function executeStaffRoleCommand(interaction) {
    if (interaction.options.getSubcommandGroup() === 'staff') {

        if (interaction.options.getSubcommand() === 'create') {
            const role = interaction.options.getRole('role');
            const [staffRole] = await StaffRoles.findOrCreate({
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
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the staff roles list because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the staff roles list because it is not editable.`);
                } else {
                    staffRole.update({roleId: role.id, serverId: interaction.guild.id, roleName: role.name});
                    return await interaction.reply(`Successfully added the role ${role} to the staff roles list!`);
                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot add the role ${role} to the staff roles list because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the staff roles list because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot add the role ${role} to the staff roles list because it is not editable.`);
                } else {
                    staffRole.update({roleId: role.id, serverId: interaction.guild.id, roleName: role.name});
                    return await interaction.reply(`Successfully added the role ${role} to the staff roles list!`);
                }
            }

        }

        if (interaction.options.getSubcommand() === 'delete') {
            const role = interaction.options.getRole('role');
            const staffRole = await StaffRoles.findOne({where: {roleId: await role.id}});


            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');
            }

            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }


            if (!staffRole) {
                return await interaction.reply(`:warning: The role ${role} does not exist in the staff roles list.`);
            }

            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the staff roles list because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the staff roles list because it is not editable.`);
                } else {
                    staffRole.destroy();
                    return await interaction.reply(`Successfully removed the role ${role} from the staff roles list!`);
                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot remove the role ${role} from the staff roles list because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the staff roles list because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from the staff roles list because it is not editable.`);
                } else {
                    staffRole.destroy();
                    return await interaction.reply(`Successfully removed the role ${role} from the staff roles list!`);
                }
            }
        }

        if (interaction.options.getSubcommand() === 'add') {
            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');
            const staffRole = await StaffRoles.findOne({where: {roleId: await role.id}});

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


            if (!staffRole) {
                return await interaction.reply(`:warning: You cannot add the role ${role} to **${target.user.tag}** because it does not exist in the staff roles list.`);
            }


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the staff role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the staff role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the staff role ${role} to **${target.user.tag}**`);

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    await interaction.reply(`:warning: You cannot add the staff role ${role} to **${target.user.tag}** because your role is not high enough.`);


                } else if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the staff role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the staff role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the staff role ${role} to **${target.user.tag}**`);

                }
            }

        }

        if (interaction.options.getSubcommand() === 'remove') {
            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');
            const staffRole = await StaffRoles.findOne({where: {roleId: await role.id}});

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


            if (!staffRole) {
                return await interaction.reply(`:warning: You cannot remove the role ${role} from **${target.user.tag}** because it does not exist in the staff roles list.`);
            }


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot remove the staff role ${role} from **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot remove the staff role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the staff role ${role} from **${target.user.tag}**`);

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    await interaction.reply(`:warning: You cannot remove the staff role ${role} from **${target.user.tag}** because your role is not high enough.`);


                } else if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot remove the staff role ${role} from **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot remove the staff role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the staff role ${role} from **${target.user.tag}**`);

                }
            }

        }

        if (interaction.options.getSubcommand() === 'list') {

            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: Sorry, you do not have permission to run this command.');

            }

            try {
                // Fetch staff roles from the database
                const staffRoles = await StaffRoles.findAll({
                    where: { serverId: interaction.guild.id },
                });

                if (!staffRoles.length) {
                    await interaction.reply('There are no staff roles in this server.');
                    return;
                }

                // Format the roles into a displayable string
                let rolesList = staffRoles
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
                    await interaction.reply({ content: 'The list of staff roles is too long, splitting into multiple messages:' });
                    for (const message of splitMessages) {
                        await interaction.followUp({ content: message });
                    }
                } else {
                    // Send the roles list if it fits within the character limit
                    await interaction.reply({ content: rolesList });
                }
            } catch (error) {
                console.error(error);
                await interaction.reply('An error occurred while fetching staff roles.');
            }
        }
    }
};
