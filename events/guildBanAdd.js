const { AuditLogEvent } = require('discord.js');
const { loadConfig, isWhitelisted } = require('../modules/config');
const { recordAction, punishNuker, getAuditUser } = require('../modules/antiNuke');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban, client) {
    const { guild } = ban;
    const config = loadConfig(guild.id);
    if (!config.antiNukeEnabled) return;

    const executor = await getAuditUser(guild, AuditLogEvent.MemberBanAdd);
    if (!executor || executor.id === client.user.id) return;

    const member = await guild.members.fetch(executor.id).catch(() => null);
    if (isWhitelisted(config, member)) return;

    const exceeded = recordAction(guild.id, executor.id, 'ban');
    if (exceeded) {
      const logChannel = config.logChannelId
        ? guild.channels.cache.get(config.logChannelId)
        : null;
      await punishNuker(guild, executor.id, 'Mass banning members', logChannel);
    }
  },
};
