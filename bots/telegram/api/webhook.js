const { webhookCallback } = require('grammy');
const bot = require('../index');

// Enable Vercel HTTP webhook
module.exports = webhookCallback(bot, 'http');
