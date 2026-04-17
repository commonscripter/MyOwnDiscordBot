const express = require('express');
const router = express.Router();
const Guild = require('../../bot/utils/GuildModel');

function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/auth/discord');
}

function getBotGuilds(userGuilds) {
  // Filter to guilds where user has MANAGE_GUILD (0x20) permission
  return userGuilds.filter(g => (BigInt(g.permissions) & BigInt(0x20)) === BigInt(0x20));
}

// Home / landing page
router.get('/', (req, res) => {
  res.render('index', { user: req.user });
});

// Server selector
router.get('/dashboard', requireAuth, (req, res) => {
  const manageableGuilds = getBotGuilds(req.user.guilds || []);
  res.render('dashboard', { user: req.user, guilds: manageableGuilds });
});

// Server settings page
router.get('/dashboard/:guildId', requireAuth, async (req, res) => {
  const { guildId } = req.params;
  const guild = (req.user.guilds || []).find(g => g.id === guildId);
  const canManage = guild && (BigInt(guild.permissions) & BigInt(0x20)) === BigInt(0x20);

  if (!canManage) return res.render('error', { message: 'You do not have permission to manage this server.', user: req.user });

  let guildData = await Guild.findOne({ guildId });
  if (!guildData) guildData = new Guild({ guildId });

  res.render('server', { user: req.user, guild, guildData });
});

module.exports = router;
