const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const antiRaid = require('../modules/antiRaid');
const { loadConfig } = require('../modules/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('raidmode')
    .setDescription('Manually toggle raid mode')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(opt =>
      opt.setName('state')
        .setDescription('on or off')
        .setRequired(true)
        .addChoices(
          { name: 'on', value: 'on' },
          { name: 'off', value: 'off' }
        )
    ),

  async execute(interaction) {
    const state = interaction.options.getString('state') === 'on';
    antiRaid.setRaidMode(interaction.guild.id, state);

    const config = loadConfig(interaction.guild.id);
    const logChannel = config.logChannelId
      ? interaction.guild.channels.cache.get(config.logChannelId)
      : null;

    if (logChannel && logChannel.id !== interaction.channel.id) {
      await logChannel.send({
        embeds: [{
          color: state ? 0xff6600 : 0x00ff88,
          title: state ? '🚨 Raid Mode Manually Enabled' : '✅ Raid Mode Disabled',
          description: `By ${interaction.user.tag}`,
          timestamp: new Date().toISOString(),
        }],
      }).catch(() => {});
    }

    await interaction.reply({
      embeds: [{
        color: state ? 0xff6600 : 0x00ff88,
        title: state ? '🚨 Raid Mode ON' : '✅ Raid Mode OFF',
        description: state
          ? 'New accounts will be kicked automatically.'
          : 'Server is back to normal.',
      }],
      ephemeral: false,
    });
  },
};
