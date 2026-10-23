/**
 * One-off script to promote a user to admin.
 * Run: node scripts/setAdmin.js user@example.com
 *
 * There's intentionally no API endpoint or UI for this — granting admin
 * access should require direct database/server access, not be reachable
 * over HTTP even behind auth checks.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/setAdmin.js <email>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });

  if (!user) {
    console.error(`No user found with email ${email}. They must log in at least once first.`);
  } else {
    console.log(`${user.name} (${user.email}) is now an admin.`);
  }

  await mongoose.disconnect();
}

main();
