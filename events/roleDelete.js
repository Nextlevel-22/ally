const { AuditLogEvent } = require('discord.js');
const { loadConfig, isWhitelisted } = require('../modules/config');
const { recordAction, punishNuker, getAuditUser } = require('../modules/antiNuke');

module.exports = {
  name: 'roleDelete',
  async execute(role, client) {
    const { guild } = role;
    const config = loadConfig(guild.id);
    if (!config.antiNukeEnabled) return;

    const executor = await getAuditUser(guild, AuditLogEvent.RoleDelete);
    if (!executor || executor.id === client.user.id) return;

    const member = await guild.members.fetch(executor.id).catch(() => null);
    if (isWhitelisted(config, member)) return;

    const exceeded = recordAction(guild.id, executor.id, 'roleDelete');
    if (exceeded) {
      const logChannel = config.logChannelId
        ? guild.channels.cache.get(config.logChannelId)
        : null;
      await punishNuker(guild, executor.id, 'Mass role deletion', logChannel);
    }
  },
};
