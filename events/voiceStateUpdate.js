const { loadConfig, isWhitelisted } = require('../modules/config');
const antiRaid = require('../modules/antiRaid');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState, client) {
    const { guild } = newState;
    const config = loadConfig(guild.id);
    if (!config.antiRaidEnabled) return;

    const member = newState.member;
    if (!member || member.user.bot) return;
    if (isWhitelisted(config, member)) return;

    // Detect rapid VC channel hopping (joining a new VC)
    const joinedVC = !oldState.channelId && newState.channelId;
    const switchedVC = oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId;

    if (joinedVC || switchedVC) {
      const exceeded = antiRaid.recordVcJoin(guild.id, member.id);
      if (exceeded) {
        const logChannel = config.logChannelId
          ? guild.channels.cache.get(config.logChannelId)
          : null;

        // Disconnect the user from VC
        await member.voice.disconnect('[AntiRaid] VC raiding detected').catch(() => {});

        // Timeout for 10 minutes
        await member.timeout(10 * 60 * 1000, '[AntiRaid] Rapid VC switching').catch(() => {});

        if (logChannel) {
          await logChannel.send({
            embeds: [{
              color: 0xff6600,
              title: '🎙️ VC Raider Detected',
              description: `**User:** ${member.user.tag} (\`${member.id}\`)\n**Action:** Disconnected from VC + 10min timeout\n**Reason:** Rapid VC channel hopping`,
              timestamp: new Date().toISOString(),
              footer: { text: 'AntiRaid — VC Protection' },
            }],
          }).catch(() => {});
        }
      }
    }
  },
};
