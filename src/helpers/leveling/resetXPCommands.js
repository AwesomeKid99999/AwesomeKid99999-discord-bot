const { ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../permissions');
const { Level, XPSettings } = require('../../models');

module.exports = async function executeXPReset(interaction) {
    const subCommand = interaction.options.getSubcommand();
    const subCommandGroup = interaction.options.getSubcommandGroup();

    if (subCommandGroup === "reset") {
       if (subCommand === "user") {
           const user = interaction.options.getUser('user');
           const serverId = interaction.guild.id;

           if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
               return interaction.reply(':x: You do not have permission to run this command.');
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



           if (user.bot) {
               return interaction.reply({ content: `Bots cannot get their XP reset.`, ephemeral: true });
           }



           // Check if the user has an XP record
           const userXP = await Level.findOne({
               where: { userId: user.id, serverId }
           });


           if (!userXP) {
               return interaction.reply({ content: `${user.username} does not have any XP data.`, ephemeral: true });
           }


           const row = new ActionRowBuilder().addComponents(
               new ButtonBuilder()
                   .setCustomId(`confirm-reset-xp`)
                   .setLabel('Confirm')
                   .setStyle(ButtonStyle.Danger),
               new ButtonBuilder()
                   .setCustomId(`cancel-reset-xp`)
                   .setLabel('Cancel')
                   .setStyle(ButtonStyle.Success)
           );


               const response = await interaction.reply({content: `Are you sure you want to reset ${user.username}'s XP to 0?`,
                   components: [row],
                   withResponse: true,
                   ephemeral: true
               });

           const collectorFilter = i => i.user.id === interaction.user.id;

           try {
               const confirmation = await response.resource.message.awaitMessageComponent({ filter: collectorFilter, time: 60_000 });

               if (confirmation.customId === 'confirm-reset-xp') {
                   await confirmation.update({ content: `Resetting ${user.username}'s XP...`, components: [] })
                   // Reset XP to 0
                   userXP.currentXp = 0;
                   userXP.totalXp = 0;
                   userXP.level = xpSettings.startingLevel;  // Reset to starting level

                   await userXP.save();

                   return interaction.editReply({ content: `${user.username}'s XP has been reset to 0!`, ephemeral: true });

               } else if (confirmation.customId === 'cancel-reset-xp') {
                   return await confirmation.update({ content: `${user.username}'s XP has not been reset!`, components: [] });
               }
           } catch (err) {
               console.log(err)
               return await interaction.editReply({ content: 'Confirmation not received within 1 minute, cancelling', components: [] });
           }




       }

       if (subCommand === "server") {
           const serverId = interaction.guild.id;

           // Check if the user has permission (for example, admin or staff role check)
           if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.ManageGuild)) {
               return interaction.reply({ content: 'You do not have permission to reset XP for all users.', ephemeral: true });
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

           // Find all user XP records in the server and reset them
           const allUsersXP = await Level.findAll({ where: { serverId } });

           if (allUsersXP.length === 0) {
               return interaction.reply({ content: 'There are no XP records to reset.', ephemeral: true });
           }

           const row = new ActionRowBuilder().addComponents(
               new ButtonBuilder()
                   .setCustomId(`confirm-reset-xp`)
                   .setLabel('Confirm')
                   .setStyle(ButtonStyle.Danger),
               new ButtonBuilder()
                   .setCustomId(`cancel-reset-xp`)
                   .setLabel('Cancel')
                   .setStyle(ButtonStyle.Success)
           );

           const response = await interaction.reply({content: `Are you sure you want to reset everyone's XP to 0?`,
               components: [row],
               withResponse: true,
               ephemeral: true
           });

           const collectorFilter = i => i.user.id === interaction.user.id;

           try {
               const confirmation = await response.resource.message.awaitMessageComponent({ filter: collectorFilter, time: 60_000 });

               if (confirmation.customId === 'confirm-reset-xp') {
                   await confirmation.update({ content: `Resetting everyone's XP...`, components: [] })
                   // Reset each user's XP
                   for (const userXP of allUsersXP) {
                       userXP.currentXp = 0;
                       userXP.totalXp = 0;
                       userXP.level = xpSettings.startingLevel;  // Reset all users to level 1
                       await userXP.save();
                   }

                   return interaction.editReply({ content: 'XP has been reset for all users in the server.', ephemeral: true });

               } else if (confirmation.customId === 'cancel-reset-xp') {
                   return await confirmation.update({ content: `Everyone's XP has not been reset!`, components: [] });
               }
           } catch (err) {
               console.log(err)
               return await interaction.editReply({ content: 'Confirmation not received within 1 minute, cancelling', components: [] });
           }


       }

    }
};
