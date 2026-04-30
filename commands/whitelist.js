const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { loadConfig, saveConfig } = require('../modules/config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('whitelist')
    .setDescription('Manage whitelisted users/roles (bypass anti-nuke/raid)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub =>
      sub.setName('adduser')
        .setDescription('Add a user to the whitelist')
        .addUserOption(opt => opt.setName('user').setDescription('User to whitelist').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('removeuser')
        .setDescription('Remove a user from the whitelist')
        .addUserOption(opt => opt.setName('user').setDescription('User to remove').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('addrole')
        .setDescription('Add a role to the whitelist')
        .addRoleOption(opt => opt.setName('role').setDescription('Role to whitelist').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('removerole')
        .setDescription('Remove a role from the whitelist')
        .addRoleOption(opt => opt.setName('role').setDescription('Role to remove').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('List all whitelisted users and roles')
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const config = loadConfig(interaction.guild.id);

    if (sub === 'adduser') {
      const user = interaction.options.getUser('user');
      if (!config.whitelistedUserIds.includes(user.id)) {
        config.whitelistedUserIds.push(user.id);
        saveConfig(interaction.guild.id, config);
      }
      return interaction.reply({ content: `✅ <@${user.id}> added to whitelist.`, ephemeral: true });
    }

    if (sub === 'removeuser') {
      const user = interaction.options.getUser('user');
      config.whitelistedUserIds = config.whitelistedUserIds.filter(id => id !== user.id);
      saveConfig(interaction.guild.id, config);
      return interaction.reply({ content: `✅ <@${user.id}> removed from whitelist.`, ephemeral: true });
    }

    if (sub === 'addrole') {
      const role = interaction.options.getRole('role');
      if (!config.whitelistedRoleIds.includes(role.id)) {
        config.whitelistedRoleIds.push(role.id);
        saveConfig(interaction.guild.id, config);
      }
      return interaction.reply({ content: `✅ <@&${role.id}> added to whitelist.`, ephemeral: true });
    }

    if (sub === 'removerole') {
      const role = interaction.options.getRole('role');
      config.whitelistedRoleIds = config.whitelistedRoleIds.filter(id => id !== role.id);
      saveConfig(interaction.guild.id, config);
      return interaction.reply({ content: `✅ <@&${role.id}> removed from whitelist.`, ephemeral: true });
    }

    if (sub === 'list') {
      const users = config.whitelistedUserIds.map(id => `<@${id}>`).join(', ') || 'None';
      const roles = config.whitelistedRoleIds.map(id => `<@&${id}>`).join(', ') || 'None';
      return interaction.reply({
        embeds: [{
          color: 0x5865f2,
          title: '📋 Whitelist',
          fields: [
            { name: 'Users', value: users },
            { name: 'Roles', value: roles },
          ],
        }],
        ephemeral: true,
      });
    }
  },
};
