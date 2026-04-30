/**
 * Anti-Nuke Module
 * Tracks and prevents mass destructive actions:
 * - Mass channel deletions
 * - Mass role deletions
 * - Mass bans/kicks
 * - Dangerous permission grants (Admin, Ban Members, etc.)
 * - Webhook creation abuse
 */

const { PermissionFlagsBits, AuditLogEvent } = require('discord.js');

// In-memory action tracking per guild per user
const actionTracker = new Map(); // guildId -> Map<userId, { actions: [] }>

// Config thresholds (per 10 seconds window)
const THRESHOLDS = {
  channelDelete: 3,
  roleDelete: 3,
  ban: 5,
  kick: 5,
  webhookCreate: 3,
  dangerousPermGrant: 2,
};

const WINDOW_MS = 10_000; // 10 seconds

const DANGEROUS_PERMS = [
  PermissionFlagsBits.Administrator,
  PermissionFlagsBits.BanMembers,
  PermissionFlagsBits.KickMembers,
  PermissionFlagsBits.ManageGuild,
  PermissionFlagsBits.ManageChannels,
  PermissionFlagsBits.ManageRoles,
  PermissionFlagsBits.ManageWebhooks,
];

/**
 * Record an action for a user, return true if threshold is exceeded.
 */
function recordAction(guildId, userId, actionType) {
  if (!actionTracker.has(guildId)) actionTracker.set(guildId, new Map());
  const guild = actionTracker.get(guildId);

  if (!guild.has(userId)) guild.set(userId, {});
  const user = guild.get(userId);

  if (!user[actionType]) user[actionType] = [];

  const now = Date.now();
  // Prune old entries outside the window
  user[actionType] = user[actionType].filter(t => now - t < WINDOW_MS);
  user[actionType].push(now);

  return user[actionType].length >= THRESHOLDS[actionType];
}

/**
 * Punish a nuker: remove all dangerous roles, deafen, and optionally ban.
 */
async function punishNuker(guild, userId, reason, logChannel) {
  try {
    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) return;

    // Skip bots and server owner
    if (member.user.bot || member.id === guild.ownerId) return;

    // Remove all roles
    await member.roles.set([], `[AntiNuke] ${reason}`).catch(() => {});

    // Ban the nuker
    await guild.bans.create(userId, {
      reason: `[AntiNuke] Auto-ban: ${reason}`,
      deleteMessageSeconds: 86400,
    }).catch(() => {});

    if (logChannel) {
      await logChannel.send({
        embeds: [{
          color: 0xff0000,
          title: '🛡️ Anti-Nuke Action Taken',
          description: `**User:** <@${userId}> (\`${userId}\`)\n**Reason:** ${reason}\n**Action:** Banned + Roles Removed`,
          timestamp: new Date().toISOString(),
          footer: { text: 'AntiNuke System' },
        }],
      }).catch(() => {});
    }

    console.log(`[AntiNuke] Banned ${userId} in ${guild.name} for: ${reason}`);
  } catch (err) {
    console.error('[AntiNuke] Error punishing nuker:', err);
  }
}

/**
 * Fetch the responsible user from audit logs for a given event.
 */
async function getAuditUser(guild, auditEvent) {
  try {
    const logs = await guild.fetchAuditLogs({ limit: 1, type: auditEvent });
    const entry = logs.entries.first();
    if (!entry) return null;
    // Only trust if it happened within the last 5 seconds
    if (Date.now() - entry.createdTimestamp > 5000) return null;
    return entry.executor;
  } catch {
    return null;
  }
}

module.exports = {
  THRESHOLDS,
  WINDOW_MS,
  DANGEROUS_PERMS,
  recordAction,
  punishNuker,
  getAuditUser,
};
