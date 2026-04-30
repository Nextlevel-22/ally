const { loadConfig, isWhitelisted } = require('../modules/config');
const antiRaid = require('../modules/antiRaid');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const { guild } = member;
    const config = loadConfig(guild.id);
    if (!config.antiRaidEnabled) return;

    const logChannel = config.logChannelId
      ? guild.channels.cache.get(config.logChannelId)
      : null;

    const isRaidDetected = antiRaid.recordJoin(guild.id);

    // Activate raid mode
    if (isRaidDetected && !antiRaid.isRaidMode(guild.id)) {
      antiRaid.setRaidMode(guild.id, true);

      if (logChannel) {
        await logChannel.send({
          embeds: [{
            color: 0xff6600,
            title: '🚨 RAID DETECTED — Raid Mode Activated',
            description: `Mass join detected. New accounts will be **kicked** automatically.\n\nRun \`/raidmode off\` to disable.`,
            timestamp: new Date().toISOString(),
            footer: { text: 'AntiRaid System' },
          }],
        }).catch(() => {});
      }

      // Auto-disable raid mode after 5 minutes
      setTimeout(() => {
        antiRaid.setRaidMode(guild.id, false);
        logChannel?.send({
          embeds: [{
            color: 0x00ff00,
            title: '✅ Raid Mode Auto-Disabled',
            description: 'No further unusual activity detected. Raid mode has been turned off.',
          }],
        }).catch(() => {});
      }, 5 * 60 * 1000);
    }

    // During raid mode, kick new/suspicious accounts
    if (antiRaid.isRaidMode(guild.id)) {
      if (isWhitelisted(config, member)) return;

      if (antiRaid.isNewAccount(member.user)) {
        await member.kick('[AntiRaid] Raid mode active — new account').catch(() => {});

        if (logChannel) {
          await logChannel.send({
            embeds: [{
              color: 0xff4444,
              title: '👢 Member Kicked (Raid Mode)',
              description: `**User:** ${member.user.tag} (\`${member.id}\`)\n**Account Age:** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>\n**Reason:** New account during raid`,
              timestamp: new Date().toISOString(),
            }],
          }).catch(() => {});
        }
      }
    }
  },
};
