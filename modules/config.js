/**
 * Simple file-based config store per guild.
 * Stores: logChannelId, whitelistedUserIds, whitelistedRoleIds
 */

const fs = require('fs');
const path = require('path');

const CONFIG_DIR = path.join(__dirname, '../data');

if (!fs.existsSync(CONFIG_DIR)) fs.mkdirSync(CONFIG_DIR, { recursive: true });

function getConfigPath(guildId) {
  return path.join(CONFIG_DIR, `${guildId}.json`);
}

function loadConfig(guildId) {
  const p = getConfigPath(guildId);
  if (!fs.existsSync(p)) return defaultConfig();
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return defaultConfig();
  }
}

function saveConfig(guildId, config) {
  fs.writeFileSync(getConfigPath(guildId), JSON.stringify(config, null, 2));
}

function defaultConfig() {
  return {
    logChannelId: null,
    whitelistedUserIds: [],
    whitelistedRoleIds: [],
    antiNukeEnabled: true,
    antiRaidEnabled: true,
  };
}

function isWhitelisted(config, member) {
  if (!member) return false;
  if (config.whitelistedUserIds.includes(member.id)) return true;
  if (member.roles && member.roles.cache) {
    return member.roles.cache.some(r => config.whitelistedRoleIds.includes(r.id));
  }
  return false;
}

module.exports = { loadConfig, saveConfig, defaultConfig, isWhitelisted };
