const { AuditLogEvent } = require('discord.js');
const { loadConfig, isWhitelisted } = require('../modules/config');
const { recordAction, punishNuker, getAuditUser } = require('../modules/antiNuke');

module.exports = {
  name: 'channelDelete',
  async execute(channel, client) {
    const { guild } = channel;
    if (!guild) return;

    const config = loadConfig(guild.id);
    if (!config.antiNukeEnabled) return;

    const executor = await getAuditUser(guild, AuditLogEvent.ChannelDelete);
    if (!executor || executor.id === client.user.id) return;

    const member = await guild.members.fetch(executor.id).catch(() => null);
    if (isWhitelisted(config, member)) return;

    const exceeded = recordAction(guild.id, executor.id, 'channelDelete');
    if (exceeded) {
      const logChannel = config.logChannelId
        ? guild.channels.cache.get(config.logChannelId)
        : null;
      await punishNuker(guild, executor.id, 'Mass channel deletion', logChannel);
    }
  },
};
