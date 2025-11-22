const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbFile = process.env.DB_FILE || path.resolve(__dirname, '../../data.db');

const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite DB:', err.message);
  } else {
    console.log('Connected to SQLite DB:', dbFile);
  }
});

module.exports = db;
