const { AuditLogEvent, PermissionFlagsBits } = require('discord.js');
const { loadConfig, isWhitelisted } = require('../modules/config');
const { recordAction, punishNuker, getAuditUser, DANGEROUS_PERMS } = require('../modules/antiNuke');

module.exports = {
  name: 'roleUpdate',
  async execute(oldRole, newRole, client) {
    const { guild } = newRole;
    const config = loadConfig(guild.id);
    if (!config.antiNukeEnabled) return;

    // Check if dangerous permissions were ADDED
    const addedPerms = newRole.permissions.bitfield & ~oldRole.permissions.bitfield;
    const isDangerous = DANGEROUS_PERMS.some(p => (addedPerms & p) === p);
    if (!isDangerous) return;

    const executor = await getAuditUser(guild, AuditLogEvent.RoleUpdate);
    if (!executor || executor.id === client.user.id) return;

    const member = await guild.members.fetch(executor.id).catch(() => null);
    if (isWhitelisted(config, member)) return;

    const exceeded = recordAction(guild.id, executor.id, 'dangerousPermGrant');

    const logChannel = config.logChannelId
      ? guild.channels.cache.get(config.logChannelId)
      : null;

    // Always log dangerous perm grants
    if (logChannel) {
      await logChannel.send({
        embeds: [{
          color: 0xff9900,
          title: '⚠️ Dangerous Permission Granted',
          description: `**Role:** ${newRole.name}\n**By:** <@${executor.id}>\n**Action:** Dangerous permissions added to role`,
          timestamp: new Date().toISOString(),
          footer: { text: 'AntiNuke — Perm Monitor' },
        }],
      }).catch(() => {});
    }

    if (exceeded) {
      await punishNuker(guild, executor.id, 'Mass dangerous permission grants', logChannel);
    }
  },
};
