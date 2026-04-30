/**
 * Anti-Raid Module
 * Protects against:
 * - Mass joins (join raid)
 * - VC mass join/disconnect abuse
 * - New account joins during a raid
 * - Mass mention spam
 */

// Join tracking per guild
const joinTracker = new Map();     // guildId -> [timestamps]
const vcJoinTracker = new Map();   // guildId -> Map<userId, [timestamps]>
const mentionTracker = new Map();  // guildId -> Map<userId, [timestamps]>

// Config
const RAID_CONFIG = {
  joinThreshold: 10,      // joins within window = raid
  joinWindowMs: 10_000,
  newAccountAgeDays: 7,   // accounts newer than this are suspicious during raid
  vcJoinThreshold: 5,     // rapid vc joins per user
  vcWindowMs: 8_000,
  mentionThreshold: 8,    // @mentions per message window
  mentionWindowMs: 10_000,
};

let raidMode = new Map(); // guildId -> boolean

/**
 * Record a join. Returns true if raid threshold is exceeded.
 */
function recordJoin(guildId) {
  if (!joinTracker.has(guildId)) joinTracker.set(guildId, []);
  const times = joinTracker.get(guildId);
  const now = Date.now();
  const pruned = times.filter(t => now - t < RAID_CONFIG.joinWindowMs);
  pruned.push(now);
  joinTracker.set(guildId, pruned);
  return pruned.length >= RAID_CONFIG.joinThreshold;
}

/**
 * Enable or disable raid mode for a guild.
 */
function setRaidMode(guildId, enabled) {
  raidMode.set(guildId, enabled);
}

function isRaidMode(guildId) {
  return raidMode.get(guildId) === true;
}

/**
 * Check if account is suspiciously new.
 */
function isNewAccount(user) {
  const ageMs = Date.now() - user.createdTimestamp;
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  return ageDays < RAID_CONFIG.newAccountAgeDays;
}

/**
 * Record a VC join. Returns true if threshold exceeded (VC raid).
 */
function recordVcJoin(guildId, userId) {
  if (!vcJoinTracker.has(guildId)) vcJoinTracker.set(guildId, new Map());
  const guild = vcJoinTracker.get(guildId);
  if (!guild.has(userId)) guild.set(userId, []);
  const times = guild.get(userId);
  const now = Date.now();
  const pruned = times.filter(t => now - t < RAID_CONFIG.vcWindowMs);
  pruned.push(now);
  guild.set(userId, pruned);
  return pruned.length >= RAID_CONFIG.vcJoinThreshold;
}

/**
 * Record mentions in a message. Returns true if threshold exceeded.
 */
function recordMentions(guildId, userId, mentionCount) {
  if (!mentionTracker.has(guildId)) mentionTracker.set(guildId, new Map());
  const guild = mentionTracker.get(guildId);
  if (!guild.has(userId)) guild.set(userId, []);
  const times = guild.get(userId);
  const now = Date.now();
  // Each mention counts as one entry
  const entries = times.filter(t => now - t < RAID_CONFIG.mentionWindowMs);
  for (let i = 0; i < mentionCount; i++) entries.push(now);
  guild.set(userId, entries);
  return entries.length >= RAID_CONFIG.mentionThreshold;
}

module.exports = {
  RAID_CONFIG,
  recordJoin,
  setRaidMode,
  isRaidMode,
  isNewAccount,
  recordVcJoin,
  recordMentions,
};
