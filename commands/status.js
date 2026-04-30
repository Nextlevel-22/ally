const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { loadConfig } = require('../modules/config');
const antiRaid = require('../modules/antiRaid');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('View the current security bot status')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const config = loadConfig(interaction.guild.id);
    const raidMode = antiRaid.isRaidMode(interaction.guild.id);

    await interaction.reply({
      embeds: [{
        color: 0x5865f2,
        title: '🛡️ Security Bot Status',
        fields: [
          { name: 'Anti-Nuke', value: config.antiNukeEnabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Anti-Raid', value: config.antiRaidEnabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Raid Mode', value: raidMode ? '🚨 ACTIVE' : '✅ Inactive', inline: true },
          { name: 'Log Channel', value: config.logChannelId ? `<#${config.logChannelId}>` : 'Not set', inline: true },
          { name: 'Whitelisted Users', value: `${config.whitelistedUserIds.length}`, inline: true },
          { name: 'Whitelisted Roles', value: `${config.whitelistedRoleIds.length}`, inline: true },
        ],
        timestamp: new Date().toISOString(),
        footer: { text: 'Use /setup to configure' },
      }],
      ephemeral: true,
    });
  },
};
