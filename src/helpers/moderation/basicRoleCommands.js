const { PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { Guild } = require('../../models');

module.exports = async function executeBasicRoleCommand(interaction) {
    if (interaction.options.getSubcommand() === 'add') {
            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');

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


            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the role ${role} to **${target.user.tag}**`);

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    await interaction.reply(`:warning: You cannot add the role ${role} to **${target.user.tag}** because your role is not high enough.`);


                } else if (role.comparePositionTo(highestRole) >= 0) {
                    await interaction.reply(`:warning: I cannot add the role ${role} to **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return interaction.reply(`:warning: You cannot add the role ${role} to **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.add(role);
                    return await interaction.reply(`Successfully added the role ${role} to **${target.user.tag}**`);

                }
            }

        }

    if (interaction.options.getSubcommand() === 'remove') {

            let target = interaction.options.getMember('target');
            const role = interaction.options.getRole('role');


            if (!target) {
                target = interaction.options.getUser('target');
                if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                    return await interaction.reply(':x: You do not have permission to manage roles.');

                }
                return await interaction.reply(`You cannot remove roles from **${target.tag}** because they are not in the server.`);
            }
            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return await interaction.reply(':x: You do not have permission to manage roles.');

            }


            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return await interaction.reply(':warning: I do not have permission to manage roles.');

            }
            const highestRole = botMember.roles.highest;

            const ownerPromise = interaction.guild.fetchOwner();
            const owner = await ownerPromise;

            if (interaction.member === owner) {
                if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from **${target.user.tag}** because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: You cannot remove the role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {
                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the role ${role} from **${target.user.tag}**`);
                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot remove the role ${role} from **${target.user.tag}** because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot remove the role ${role} from **${target.user.tag}** because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: You cannot remove the role ${role} from **${target.user.tag}** because it is not editable.`);
                } else {

                    await target.roles.remove(role);
                    return await interaction.reply(`Successfully removed the role ${role} from **${target.user.tag}**`);

                }
            }

        }

    if (interaction.options.getSubcommand() === 'create') {
            const name = interaction.options.getString('name');
            const color = interaction.options.getString('color') || '#000000';  // Default to black if no color is provided
            const hoisted = interaction.options.getBoolean('hoisted') || false;  // Default to false if no hoisted option is provided

            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');
            }

            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');
            }

            try {
                const role = await interaction.guild.roles.create({
                    name: name,
                    color: color,
                    hoist: hoisted,
                    reason: 'Role created via bot command',
                });

                return interaction.reply({
                    content: `Successfully created the role **${role.name}** with color **${color}**!`,
                });
            } catch (error) {
                console.error('Error creating role:', error);
                return interaction.reply({
                    content: 'There was an error trying to create the role. Please try again later.',
                    ephemeral: true,
                });
            }

        }

    if (interaction.options.getSubcommand() === 'delete') {
            const role = interaction.options.getRole('role');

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
                    return await interaction.reply(`:warning: I cannot delete the role ${role} because my role is not high enough.`);

                } else if (!role.editable) {
                    return await interaction.reply(`:warning: You cannot delete the role ${role} because it is not editable.`);
                } else {
                    try {
                        await role.delete();
                        return await interaction.reply(`Successfully deleted the role **${role.name}**`);

                    } catch (error) {
                        console.error(error);
                        return await interaction.reply(`There was a problem deleting the role **${role.name}**. Please try again later.`);
                    }

                }
            } else {
                if (role.comparePositionTo(interaction.member.roles.highest) >= 0) {
                    return await interaction.reply(`:warning: You cannot delete the role **${role.name}** because your role is not high enough.`);
                } else if (role.comparePositionTo(highestRole) >= 0) {
                    return await interaction.reply(`:warning: I cannot delete the role **${role.name}** because my role is not high enough.`);
                } else if (!role.editable) {
                    return await interaction.reply(`:warning: I cannot delete the role **${role.name}** because it is not editable.`);
                } else {

                    try {
                        await role.delete();
                        return await interaction.reply(`Successfully deleted the role **${role.name}**`);

                    } catch (error) {
                        console.error(error);
                        return await interaction.reply(`There was a problem deleting the role **${role.name}**. Please try again later.`);
                    }

                }
            }


        }

    if (interaction.options.getSubcommand() === 'mute') {
            const role = interaction.options.getRole('role');
            const [guild] = await Guild.findOrCreate({where: {serverId: await interaction.guild.id}});


            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');

            }

            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles.');

            }


            const highestRole = botMember.roles.highest;

            if (!role) {
                await guild.update({muteRoleId: null});
                return await interaction.reply('Mute role has been set to **none**.');


            } else if (role.comparePositionTo(highestRole) >= 0) {
                await interaction.reply(`:warning: I cannot set the mute role to **${role}** because my role is not high enough. (I cannot mute people with it later)`);
            } else if (!role.editable) {
                return interaction.reply(`:warning: You cannot set the mute role to **${role}** because it is not editable.`);
            } else {
                await guild.update({muteRoleId: role.id});
                return await interaction.reply(`Mute role has been set to **${role}**`);
            }

        }
};
