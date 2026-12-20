const { Guild } = require('../../models/');

module.exports = {
    name: 'messageUpdate',
    once: false,
    async execute(oldMessage, newMessage) {
        let updatedMessage = newMessage;
        if (updatedMessage.partial) {
            try {
                updatedMessage = await updatedMessage.fetch();
            } catch (error) {
                console.error('Unable to fetch an updated message for edit logging:', error);
                return;
            }
        }

        if (updatedMessage.author?.bot || !updatedMessage.guild) return;

        const guild = await Guild.findOne({ where: { serverId: updatedMessage.guild.id } });
        if (!guild) {
            return console.log(`${updatedMessage.guild.name} does not exist in the database`);
        }
        if (!guild.messageLogChannelId) {
            return console.log(`${updatedMessage.guild.name} does not have a message log channel set`);
        }

        const logChannel = await updatedMessage.guild.channels.fetch(guild.messageLogChannelId);
        if (!logChannel) {
            return console.log(`${updatedMessage.guild.name} has an invalid log channel`);
        }

        if (updatedMessage.system) {
            await logChannel.send(`System message updated in <#${updatedMessage.channelId}>`);
            return;
        }

        const authorName = updatedMessage.author.tag
            || updatedMessage.author.username
            || updatedMessage.author.id;
        const previousContent = oldMessage.partial
            ? '[Previous content unavailable: message was not cached]'
            : oldMessage.content ?? '';
        const attachmentNotice = updatedMessage.attachments.size > 0 ? ' with an attachment' : '';

        await logChannel.send({
            content: `A message by **${authorName}**${attachmentNotice} was updated in <#${updatedMessage.channelId}>.\nOld: ${previousContent}\nNew: ${updatedMessage.content ?? ''}`,
            allowedMentions: { parse: [] },
        });

        for (const attachment of updatedMessage.attachments.values()) {
            await logChannel.send(attachment.url);
        }
    },
};