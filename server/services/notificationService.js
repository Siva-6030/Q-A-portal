const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

async function notify({ userId, type, message, link = '' }) {
  const notification = await Notification.create({ userId, type, message, link });

  try {
    getIO().to(`user:${userId}`).emit('notification', notification);
  } catch {
    // socket not initialized — notification is still persisted, just not pushed live
  }

  return notification;
}

module.exports = { notify };
