const mongoose = require('mongoose');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`\n✅ Logged in as ${client.user.tag}`);
    console.log(`📊 Serving ${client.guilds.cache.size} servers`);
    console.log(`👥 Watching ${client.users.cache.size} users\n`);

    // Connect to MongoDB
    if (process.env.MONGODB_URI) {
      try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
      } catch (err) {
        console.error('❌ MongoDB connection failed:', err.message);
      }
    } else {
      console.warn('⚠️  MONGODB_URI not set — database features disabled.');
    }

    // Set bot status
    const statuses = [
      { name: `${client.guilds.cache.size} servers`, type: 3 }, // Watching
      { name: '/help for commands', type: 2 }, // Listening
    ];

    let i = 0;
    const updateStatus = () => {
      const s = statuses[i % statuses.length];
      client.user.setPresence({ activities: [{ name: s.name, type: s.type }], status: 'online' });
      i++;
    };

    updateStatus();
    setInterval(updateStatus, 30000);
  }
};
