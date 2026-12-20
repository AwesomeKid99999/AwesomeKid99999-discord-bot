const { ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { Level, LevelRoles, XPSettings } = require('../../models');
const addXP = require('./addXP');
const removeXP = require('./removeXP');

module.exports = async function executeXPManagement(interaction) {
    const subCommand = interaction.options.getSubcommand();
    const subCommandGroup = interaction.options.getSubcommandGroup();

    if (subCommand === "add") {
        if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
            return interaction.reply(':x: You do not have permission to manage XP.');
        }




        const user = interaction.options.getUser('user');
        const xpToAdd = interaction.options.getInteger('xp');
        const serverId = interaction.guild.id;
        let member = interaction.options.getMember('user');

        if (!member) {
            member = interaction.options.getUser('user');
            return interaction.reply({content: `Sorry, you cannot add XP to ${member} because they are not in the server.`,
                ephemeral: true,});

        }

        const isCommand = true;



        const client = interaction.client;

        // Check if the user is a bot
        if (user.bot) {
            return interaction.reply('Bots cannot gain XP.');
        }



        const xpSettings = await XPSettings.findOne({
            where: { serverId },
        });
        if (!xpSettings) {
            interaction.reply(`XP settings not found for this server.`);
            return;
        }

        if (!xpSettings.enabled) {
            interaction.reply(`Leveling not enabled.`);
            return;
        }



        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`confirm-add-xp`)
                .setLabel('Confirm')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`cancel-add-xp`)
                .setLabel('Cancel')
                .setStyle(ButtonStyle.Danger)
        );


        if (xpToAdd / xpSettings.baseXp > 1000000) {
            const response = await interaction.reply({content: `Are you sure you want to add ${xpToAdd} XP to ${user}? This may take a while.`,
                components: [row],
                withResponse: true,
                ephemeral: true,
            });

            const collectorFilter = i => i.user.id === interaction.user.id;

            try {
                const confirmation = await response.resource.message.awaitMessageComponent({ filter: collectorFilter, time: 60_000 });

                if (confirmation.customId === 'confirm-add-xp') {
                    await confirmation.update({ content: `Adding ${xpToAdd} XP to ${user}...`, components: [] })
                    const {addedXP, newLevel, currentXP} = await addXP(client, user.id, serverId, xpToAdd, null, isCommand);
                    return interaction.editReply({
                        content: `${user} has had ${addedXP} XP added. They are now at **level ${newLevel}** with **${currentXP} XP**.`,
                    });
                } else if (confirmation.customId === 'cancel-add-xp') {
                    return await confirmation.update({ content: `XP not added to ${user}`, components: [] });
                }
            } catch (err) {
                console.log(err)
                return await interaction.editReply({ content: 'Confirmation not received within 1 minute, cancelling', components: [] });
            }

        }

        await interaction.deferReply( { ephemeral: true } );



        const {addedXP, newLevel, currentXP} = await addXP(client, user.id, serverId, xpToAdd, null, isCommand);
        return interaction.editReply({
            content: `${user} has had ${addedXP} XP added. They are now at **level ${newLevel}** with **${currentXP} XP**.`,
        });

    }

    if (subCommand === "remove") {
        if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
            return interaction.reply(':x: You do not have permission to manage XP.');
        }

        const user = interaction.options.getUser('user');
        const xpToRemove = interaction.options.getInteger('xp');
        const serverId = interaction.guild.id;
        let member = interaction.options.getMember('user');

        if (!member) {
            member = interaction.options.getUser('user');
            return interaction.reply({
                content: `Sorry, you cannot remove XP from ${member} because they are not in the server.`,
                ephemeral: true,
            });

        }


        const xpSettings = await XPSettings.findOne({
            where: {serverId},
        });
        if (!xpSettings) {
            interaction.reply(`XP settings not found for this server.`);
            return;
        }
        if (!xpSettings.enabled) {
            interaction.reply(`Leveling not enabled.`);
            return;
        }

        // Check if the user is a bot
        if (user.bot) {
            return interaction.reply('Bots cannot lose XP.');
        }


        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`confirm-remove-xp`)
                .setLabel('Confirm')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`cancel-remove-xp`)
                .setLabel('Cancel')
                .setStyle(ButtonStyle.Danger)
        );


        if (xpToRemove / xpSettings.baseXp > 1000000) {
            const response = await interaction.reply({
                content: `Are you sure you want to remove ${xpToRemove} XP from ${user}? This may take a while.`,
                components: [row],
                withResponse: true,
                ephemeral: true,
            });

            const collectorFilter = i => i.user.id === interaction.user.id;

            try {
                const confirmation = await response.resource.message.awaitMessageComponent({
                    filter: collectorFilter,
                    time: 60_000
                });

                if (confirmation.customId === 'confirm-remove-xp') {
                    await confirmation.update({content: `Removing ${xpToRemove} XP from ${user}...`, components: []})
                    // Remove XP from the user
                    const {actualXPRemoved, newLevel, currentXP} = await removeXP(user.id, serverId, xpToRemove);

                    return interaction.editReply({
                        content: `${user} has had ${actualXPRemoved} XP removed. They are now at **level ${newLevel}** with **${currentXP} XP**.`,
                        ephemeral: true,
                    });
                } else if (confirmation.customId === 'cancel-remove-xp') {
                    return await confirmation.update({content: `XP not removed from ${user}`, components: []});
                }
            } catch (err) {
                console.log(err)
                return await interaction.editReply({
                    content: 'Confirmation not received within 1 minute, cancelling',
                    components: []
                });
            }


            await interaction.deferReply({ephemeral: true});

            // remove xp
            const {actualXPRemoved, newLevel, currentXP} = await removeXP(user.id, serverId, xpToRemove);

            return interaction.editReply({
                content: `${user} has had ${actualXPRemoved} XP removed. They are now at **level ${newLevel}** with **${currentXP} XP**.`,
                ephemeral: true,
            });


        }
    }

    if (subCommand === "set") {
            // Check if the user has the necessary permissions
            if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
                return interaction.reply({
                    content: 'You do not have permission to run this command.',
                    ephemeral: true,
                });
            }


            const serverId = interaction.guild.id;
            let member = interaction.options.getMember('user');

            if (!member) {
                member = interaction.options.getUser('user');
                return interaction.reply({
                    content: `Sorry, you cannot set the XP for ${member} because they are not in the server.`,
                    ephemeral: true,
                });

            }

            const newTotalXP = interaction.options.getInteger('xp');
            const userId = member.id;

            // Check if the user is a bot
            if (member.user.bot) {
                return interaction.reply('Bots cannot get their XP set.');
            }


            // Fetch XP settings
            const xpSettings = await XPSettings.findOne({where: {serverId}});

            if (!xpSettings) {
                return interaction.reply({
                    content: 'XP settings not configured for this server.',
                    ephemeral: true,
                });
            }

            if (!xpSettings.enabled) {
                return interaction.reply({
                    content: 'Leveling not enabled.',
                });
            }


        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`confirm-set-xp`)
                .setLabel('Confirm')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId(`cancel-set-xp`)
                .setLabel('Cancel')
                .setStyle(ButtonStyle.Danger)
        );


        if (newTotalXP / xpSettings.baseXp > 1000000) {
            const response = await interaction.reply({
                content: `Are you sure you want to set ${member}'s total XP to ${newTotalXP}? This may take a while.`,
                components: [row],
                withResponse: true,
                ephemeral: true,
            })

            const collectorFilter = i => i.user.id === interaction.user.id;

            try {
                const confirmation = await response.resource.message.awaitMessageComponent({
                    filter: collectorFilter,
                    time: 60_000
                });

                if (confirmation.customId === 'confirm-set-xp') {
                    await confirmation.update({content: `Setting ${member}'s total XP to ${newTotalXP}. This may take a while...`, components: []})


                    const startingLevel = xpSettings.startingLevel;
                    // Fetch the user from the database
                    const [user] = await Level.findOrCreate({
                        where: {userId, serverId},
                        defaults: {currentXp: 0, totalXp: 0, level: startingLevel},
                    });


                    const baseXp = xpSettings.baseXp;
                    const xpIncrement = xpSettings.xpIncrement;


                    // Fetch all role rewards for the server
                    const roleRewards = await LevelRoles.findAll({
                        where: {serverId: serverId},
                        attributes: ['level', 'roleId'],
                    });

                    // Convert role rewards into a map for easy lookup
                    const rewardMap = new Map(roleRewards.map((reward) => [reward.level, reward.roleId]));

                    // Track roles to assign
                    let newRoles = [];


                    // Recalculate level and current XP
                    let newLevel = startingLevel;
                    let nextLevelXP = baseXp + (xpIncrement * (newLevel - startingLevel));
                    let remainingXP = newTotalXP;


                    // loop
                    let loopCount = 0;
                    while (remainingXP >= nextLevelXP) {
                        remainingXP -= nextLevelXP;
                        newLevel++;
                        nextLevelXP = baseXp + (xpIncrement * (newLevel - startingLevel));

                        if (rewardMap.has(newLevel)) {
                            newRoles.push(rewardMap.get(newLevel));
                        }

                        // Yield to event loop every 10 iterations to prevent freezing
                        loopCount++;
                        if (loopCount % 10 === 0) {
                            await new Promise(resolve => setImmediate(resolve));
                        }
                    }

                    // Update the user record
                    user.totalXp = newTotalXP;
                    user.level = newLevel;
                    user.currentXp = remainingXP;
                    await user.save();

                    // Reply to the interaction
                    return interaction.editReply({
                        content: `User ${member} now has **${newTotalXP} total XP**, is at level **${newLevel}**, and needs **${nextLevelXP - remainingXP} XP** to reach the next level.`,
                        ephemeral: true,
                    });

                } else if (confirmation.customId === 'cancel-set-xp') {
                    return await confirmation.update({content: `${member}'s total XP has been unchanged`, components: []});
                }
            } catch (err) {
                console.log(err)
                return await interaction.editReply({
                    content: 'Confirmation not received within 1 minute, cancelling',
                    components: []
                });
            }

        }


        await interaction.deferReply({ephemeral: true});


        const startingLevel = xpSettings.startingLevel;
        // Fetch the user from the database
        const [user] = await Level.findOrCreate({
            where: {userId, serverId},
            defaults: {currentXp: 0, totalXp: 0, level: startingLevel},
        });


        const baseXp = xpSettings.baseXp;
        const xpIncrement = xpSettings.xpIncrement;


        // Fetch all role rewards for the server
        const roleRewards = await LevelRoles.findAll({
            where: {serverId: serverId},
            attributes: ['level', 'roleId'],
        });

        // Convert role rewards into a map for easy lookup
        const rewardMap = new Map(roleRewards.map((reward) => [reward.level, reward.roleId]));

        // Track roles to assign
        let newRoles = [];


        // Recalculate level and current XP
        let newLevel = startingLevel;
        let nextLevelXP = baseXp + (xpIncrement * (newLevel - startingLevel));
        let remainingXP = newTotalXP;


        // loop
        let loopCount = 0;
        while (remainingXP >= nextLevelXP) {
            remainingXP -= nextLevelXP;
            newLevel++;
            nextLevelXP = baseXp + (xpIncrement * (newLevel - startingLevel));

            if (rewardMap.has(newLevel)) {
                newRoles.push(rewardMap.get(newLevel));
            }

            // Yield to event loop every 10 iterations to prevent freezing
            loopCount++;
            if (loopCount % 10 === 0) {
                await new Promise(resolve => setImmediate(resolve));
            }
        }

        // Update the user record
        user.totalXp = newTotalXP;
        user.level = newLevel;
        user.currentXp = remainingXP;
        await user.save();

        // Reply to the interaction
        return interaction.editReply({
            content: `User ${member} now has **${newTotalXP} total XP**, is at level **${newLevel}**, and needs **${nextLevelXP - remainingXP} XP** to reach the next level.`,
            ephemeral: true,
        });


    }
};
