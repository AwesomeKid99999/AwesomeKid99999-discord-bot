const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { hasPermissions } = require('../../helpers/permissions');

module.exports = {
	data: new SlashCommandBuilder()
		.setName('kick')
		.setDMPermission(false)
		.setDescription('Kick a user from the server. (STAFF ONLY)')
		.addUserOption(option => option.setName('target')
        	.setDescription('The user to kick')
	        .setRequired(true))
			.setDMPermission(false)
		.addStringOption(option => option.setName('reason').setDescription('The reason for kicking the user')),
		category: 'moderation',
		async execute(interaction) {
			let target =  interaction.options.getMember('target');
			const value = interaction.options.getString('reason') ?? 'No reason provided';
			

			if (!target) {
				
				if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.KickMembers)) {
					 await interaction.reply({ content: ':x: You do not have permission to kick members.'});
				}
				 return interaction.reply(`${target.user.tag} is not in the server, so you cannot kick them.`);
				}
			if (!hasPermissions(interaction.member.permissions, PermissionsBitField.Flags.KickMembers)) {
				return interaction.reply({ content: ':x: You do not have permission to kick members.',  });
				
			}

			if (target.id === interaction.user.id) {
				return interaction.reply({ content: ':warning: Please do not try to kick yourself.'});
			}

			if (target.id === interaction.client.user.id) {
				return interaction.reply({ content: `Please don't kick me :sob:` })
			}

			const botMember = interaction.guild.members.cache.get(interaction.client.user.id);
			if (!hasPermissions(botMember.permissions, PermissionsBitField.Flags.KickMembers)) {
				return interaction.reply(':warning: I do not have permission to kick members.');
				
			}			
			const highestRole = botMember.roles.highest;
			const ownerPromise = interaction.guild.fetchOwner();
			const owner = await ownerPromise;


			if (interaction.member === owner) {
				if (target.roles.highest.comparePositionTo(highestRole) >= 0) {
					await interaction.reply({content: `:warning: I don't have permission to kick ${target.user.tag} because my role is not high enough.` });

				} else {
					if (!target.user.bot) {
						target.send(`You were kicked from **${interaction.guild.name}** by **${interaction.user.tag}**.\n**Reason:** ${value}`)
							.catch(async (err) => {
							console.log(err)
							return await interaction.reply(`Successfully kicked **${target.user.tag}**\n**Reason:** ${value}\nI was unable to DM them.`)
								.catch((err) =>{
								console.log(err)
							})
						})
					}
					await interaction.guild.members.kick(target, {reason: `${value} - ${interaction.user.tag}`} );
					await interaction.reply(`Successfully kicked **${target.user.tag}**\n**Reason:** ${value}`);
				}
			} else if (target.roles.highest.comparePositionTo(interaction.member.roles.highest) >= 0) {
				  interaction.reply({content: `:warning: You don't have permission to kick ${target.user.tag} because your role is not high enough.` });


				} else if (target.roles.highest.comparePositionTo(highestRole) >= 0) {
					await interaction.reply({content: `:warning: I don't have permission to kick ${target.user.tag} because my role is not high enough.` });
					
				  } else {

				if (!target.user.bot) {
					target.send(`You were kicked from **${interaction.guild.name}** by **${interaction.user.tag}**.\n**Reason:** ${value}`).catch(async (err) => {
						console.log(err)
						return await interaction.reply(`Successfully kicked **${target.user.tag}**\n**Reason:** ${value}\nI was unable to DM them`).catch((err) => {
							console.log(err)
						})
					})
				}
				await interaction.guild.members.kick(target, {reason: `${value} - ${interaction.user.tag}`} );
				 await interaction.reply(`Successfully kicked **${target.user.tag}**\n**Reason:** ${value}`);

			}
			

	},
};