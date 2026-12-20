const {Guild, Embed} = require('../../models/')
const buildStoredEmbed = require('../../helpers/buildStoredEmbed');

module.exports = {
    name: 'guildMemberAdd',
    once: false,
    async execute(member) {
        // This function will be called whenever a member leaves a server
        console.log(`${member.user.tag} joined ${member.guild.name}`);
        const guild = await Guild.findOne({where: {serverId: await member.guild.id}});

        if (!guild) return console.log(`${member.guild.name} does not exist in the server table`);


        if (!guild.welcomeChannelId) return console.log(`${member.guild.name} does not have a welcome channel`);
        if (!guild.welcomeMessage && !guild.welcomeEmbedId) return console.log(`${member.guild.name} does not have a welcome message`);
        // Test welcome message only

        if (guild.welcomeMessage && !guild.welcomeEmbedId) {
            const welcomeChannel = await member.guild.channels.fetch(guild.welcomeChannelId)
            const formattedMessage = guild.welcomeMessage
                .replace('{user}', `<@${member.user.id}>`)
                .replace('{username}', member.user.username)
                .replace('{tag}', member.user.tag)
                .replace('{server}', member.guild.name)
                .replace('{user_avatar}', member.user.displayAvatarURL({ dynamic: true }))
                .replace('{server_avatar}', member.guild.iconURL({ dynamic: true }));
            return await welcomeChannel.send(formattedMessage);
        }

        // Test welcome embed only
        if (!guild.welcomeMessage && guild.welcomeEmbedId) {
            const welcomeChannel = await member.guild.channels.fetch(guild.welcomeChannelId)

            const welcomeEmbed = await Embed.findOne({ where: { id: guild.welcomeEmbedId } });

            if (!welcomeEmbed) {
                 console.log(`The embed associated with the welcome message in ${member.guild} no longer exists.`);
                return welcomeChannel.send("Error: The embed associated with the welcome message no longer exists.")
            }

            if (!welcomeEmbed.isActive) {
                return await welcomeChannel.send('The embed associated with the welcome message is not active.');
            }

            const embed = buildStoredEmbed(welcomeEmbed, { user: member.user, guild: member.guild });

            return await welcomeChannel.send({ embeds: [embed] });
        }

        // Test both welcome message and embed
        if (guild.welcomeMessage && guild.welcomeEmbedId) {
            const welcomeChannel = await member.guild.channels.fetch(guild.welcomeChannelId)

            const welcomeEmbed = await Embed.findOne({ where: { id: guild.welcomeEmbedId } });

            if (!welcomeEmbed) {
                console.log(`The embed associated with the welcome message in ${member.guild} no longer exists.`);
                return welcomeChannel.send("Error: The embed associated with the welcome message no longer exists.")
            }



            const formattedMessage = guild.welcomeMessage
                .replace('{user}', `<@${member.user.id}>`)
                .replace('{username}', member.user.username)
                .replace('{tag}', member.user.tag)
                .replace('{server}', member.guild.name)
                .replace('{user_avatar}', member.user.displayAvatarURL({ dynamic: true }))
                .replace('{server_avatar}', member.guild.iconURL({ dynamic: true }))
                .replace('{server_members}', member.guild.memberCount);
            const embed = buildStoredEmbed(welcomeEmbed, { user: member.user, guild: member.guild });


                if (!welcomeEmbed.isActive) {
                    await welcomeChannel.send({ content: formattedMessage + '\n(The embed associated with the welcome message is not active.)'});
                } else {
                    await welcomeChannel.send({ content: formattedMessage, embeds: [embed] });
                }

        }


    },
};