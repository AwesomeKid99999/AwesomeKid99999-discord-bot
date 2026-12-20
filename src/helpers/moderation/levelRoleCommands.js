const { PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { LevelRoles } = require('../../models');

module.exports = async function executeLevelRoleCommand(interaction) {
    if (interaction.options.getSubcommandGroup() === 'level') {

        if (interaction.options.getSubcommand() === 'create') {
            const level = interaction.options.getInteger('level');
            const role = interaction.options.getRole('role');


            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');

            }


            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles, so I cannot assign level roles.');
            }

            // Check if a reward for this level already exists
            const existingReward = await LevelRoles.findOne({ where: { serverId: interaction.guild.id, level: level } });

            if (existingReward) {
                return interaction.reply({
                    content: `A role reward for level ${level} already exists.`,
                    ephemeral: true,
                });
            }

            // Add the role reward to the database
            await LevelRoles.create({
                serverId: interaction.guild.id,
                level: level,
                roleId: role.id,
                roleName: role.name,
            });

            return interaction.reply({
                content: `Role reward added: Level ${level} -> ${role.name}`,
            });
        }

        if (interaction.options.getSubcommand() === 'delete') {
            const level = interaction.options.getInteger('level');


            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':x: You do not have permission to manage roles.');

            }


            const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
            if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.ManageRoles)) {
                return interaction.reply(':warning: I do not have permission to manage roles, so I cannot assign level roles.');
            }

            // Check if a reward for this level already exists
            const existingReward = await LevelRoles.findOne({ where: { serverId: interaction.guild.id, level: level } });

            if (!existingReward) {
                return interaction.reply({
                    content: `No role reward exists for level ${level}.`,
                    ephemeral: true,
                });
            }

            // Add the role reward to the database
            await existingReward.destroy();

            return interaction.reply({
                content: `Role reward for level ${level} has been removed.`,
                ephemeral: true,
            });
        }

        if (interaction.options.getSubcommand() === 'list') {
            try {
                // Fetch custom roles from the database
                const rewards = await LevelRoles.findAll({
                    where: { serverId: interaction.guild.id },
                });

                if (!rewards.length) {
                    await interaction.reply('There are no level role rewards in this server.');
                    return;
                }

                // Format the roles into a displayable string
                let rolesList = rewards
                    .map(role => `**Level ${role.level}**: <@&${role.roleId}> ${role.roleName} (ID: ${role.roleId})`)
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
