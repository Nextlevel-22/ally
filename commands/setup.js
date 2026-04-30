const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { loadConfig, saveConfig } = require('../modules/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Configure the security bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(opt =>
      opt.setName('log_channel')
        .setDescription('Channel to send security alerts')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true)
    ),

  async execute(interaction) {
    const channel = interaction.options.getChannel('log_channel');
    const config = loadConfig(interaction.guild.id);

    config.logChannelId = channel.id;
    saveConfig(interaction.guild.id, config);

    await interaction.reply({
      embeds: [{
        color: 0x00ff88,
        title: '✅ Setup Complete',
        description: `Security alerts will be sent to <#${channel.id}>.\n\n**Anti-Nuke:** ${config.antiNukeEnabled ? '✅ Enabled' : '❌ Disabled'}\n**Anti-Raid:** ${config.antiRaidEnabled ? '✅ Enabled' : '❌ Disabled'}`,
        footer: { text: 'Use /whitelist to add trusted users/roles' },
      }],
      ephemeral: true,
    });
  },
};
