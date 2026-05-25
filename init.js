require('../utils/env').loadEnv();
const { getDb, save, dbPath } = require('./store');

getDb();
save();
console.log('Database initialized at', dbPath);
