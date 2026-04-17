const express = require('express');
const router = express.Router();
const Guild = require('../../bot/utils/GuildModel');

function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

async function getOrCreateGuild(guildId) {
  let g = await Guild.findOne({ guildId });
  if (!g) { g = new Guild({ guildId }); await g.save(); }
  return g;
}

// Save welcome settings
router.post('/guild/:guildId/welcome', requireAuth, async (req, res) => {
  try {
    const g = await getOrCreateGuild(req.params.guildId);
    g.welcome = { ...g.welcome, ...req.body };
    await g.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save goodbye settings
router.post('/guild/:guildId/goodbye', requireAuth, async (req, res) => {
  try {
    const g = await getOrCreateGuild(req.params.guildId);
    g.goodbye = { ...g.goodbye, ...req.body };
    await g.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save moderation settings
router.post('/guild/:guildId/moderation', requireAuth, async (req, res) => {
  try {
    const g = await getOrCreateGuild(req.params.guildId);
    g.moderation = { ...g.moderation, ...req.body };
    await g.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save auto-role settings
router.post('/guild/:guildId/autorole', requireAuth, async (req, res) => {
  try {
    const g = await getOrCreateGuild(req.params.guildId);
    g.autoRole = { ...g.autoRole, ...req.body };
    await g.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get guild data
router.get('/guild/:guildId', requireAuth, async (req, res) => {
  try {
    const g = await getOrCreateGuild(req.params.guildId);
    res.json(g);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
