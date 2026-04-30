const { loadConfig, isWhitelisted } = require('../modules/config');
const antiRaid = require('../modules/antiRaid');

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (!message.guild || message.author.bot) return;

    // -------------------------
    // ✅ COMMAND HANDLER (PREFIX)
    // -------------------------
    const prefix = '!';

    if (message.content.startsWith(prefix)) {
      const args = message.content.slice(prefix.length).trim().split(/ +/);
      const commandName = args.shift().toLowerCase();

      const command = client.commands.get(commandName);
      if (!command) return;

      try {
        await command.execute(message, args, client);
      } catch (err) {
        console.error(err);
        message.reply('❌ Error running command.');
      }

      return; // stop after command
    }

    // -------------------------
    // ✅ ANTI-RAID LOGIC
    // -------------------------
    const config = loadConfig(message.guild.id);
    if (!config.antiRaidEnabled) return;

    const member = message.member;
    if (!member || isWhitelisted(config, member)) return;

    const mentionCount =
      message.mentions.users.size +
      message.mentions.roles.size +
      (message.mentions.everyone ? 2 : 0);

    if (mentionCount === 0) return;

    const exceeded = antiRaid.recordMentions(
      message.guild.id,
      member.id,
      mentionCount
    );

    if (exceeded) {
      await message.delete().catch(() => {});
      await member.timeout(30 * 60 * 1000, '[AntiRaid] Mass mention spam').catch(() => {});

      const logChannel = config.logChannelId
        ? message.guild.channels.cache.get(config.logChannelId)
        : null;

      if (logChannel) {
        await logChannel.send({
          embeds: [{
            color: 0xff4444,
            title: '📢 Mass Mention Spam Detected',
            description: `**User:** ${message.author.tag} (\`${member.id}\`)
**Channel:** <#${message.channel.id}>
**Mentions:** ${mentionCount}
**Action:** Message deleted + 30min timeout`,
            timestamp: new Date().toISOString(),
            footer: { text: 'AntiRaid — Mention Guard' },
          }],
        }).catch(() => {});
      }
    }
  },
};